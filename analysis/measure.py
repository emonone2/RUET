"""Rebuild per-frame measurements and camera residuals from the seven local clips.

Usage: python3 analysis/measure.py /path/to/media /path/to/output
Dependencies: ffprobe, opencv-python-headless, numpy. No audio or images are saved.
"""
import csv
import json
from pathlib import Path
import subprocess
import sys

import cv2 as cv
import numpy as np


def track(previous, current):
    fallback = (0, 0, 1, 0)
    points = cv.goodFeaturesToTrack(previous, 84, 0.018, 15)
    if points is None or len(points) <= 8:
        return fallback
    tracked, found, error = cv.calcOpticalFlowPyrLK(
        previous, current, points, None, winSize=(15, 15), maxLevel=2
    )
    keep = (found.flatten() > 0) & (error.flatten() < 28)
    if keep.sum() <= 6:
        return fallback
    transform, mask = cv.estimateAffinePartial2D(
        points[keep], tracked[keep], ransacReprojThreshold=1.95
    )
    if transform is None:
        return fallback
    dx, dy = transform @ [160.0, 90.0, 1.0] - [160, 90]
    return dx, dy, np.linalg.norm(transform[0, :2]), mask.sum() / len(points)


def measure(path, sections):
    frames = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
        'frame=best_effort_timestamp_time', '-of', 'json', str(path)
    ]))['frames']
    cap = cv.VideoCapture(str(path))
    rows, previous, gray = [], None, None
    try:
        for i, frame in enumerate(frames):
            ok, img = cap.read()
            if not ok:
                raise ValueError(f'Cannot read {path} frame {i}')
            bgr = cv.resize(img, (320, 180), interpolation=cv.INTER_AREA)
            current = cv.cvtColor(bgr, cv.COLOR_BGR2GRAY)
            rgb = cv.mean(bgr)[:3][::-1]
            delta = sum(cv.mean(cv.absdiff(bgr, previous))[:3]) / 3 if i else 0
            edge = cv.mean(cv.Canny(current, 60, 125))[0] / 2.55
            motion = track(gray, current) if i else (0, 0, 1, 0)
            values = (*rgb, delta, edge, *motion)
            pts = round(float(frame['best_effort_timestamp_time']), 6)
            if str(i) in sections:
                section = sections[str(i)]
            rows.append([i, pts, section, *(round(float(k), 3) for k in values)])
            previous, gray = bgr, current
        if cap.read()[0] or not rows:
            raise ValueError(f'Timestamp and image count differ for {path}')
    finally:
        cap.release()
    return rows


def camera_motion(rows):
    """Keep only small deviations from the hand-fitted view directions."""
    samples = np.array([row[-4:] for row in rows])
    flow = np.clip(samples[:, :2], -9, 9) * np.clip((samples[:, 3:] - .25) * 2, 0, 1)

    def blur(y, n):
        return np.convolve(np.pad(y, n // 2, mode='edge'), np.ones(n) / n, 'valid')

    def residual(axis):
        y = np.cumsum(axis)
        return np.clip((blur(y, 7) - blur(y, 23)) * 11, -80, 80).round().astype(int)

    return np.column_stack([residual(axis) for axis in flow.T])[::5].tolist()


def main(source, dest):
    cv.setNumThreads(1)
    sections = json.loads(Path(__file__).with_name('sections.json').read_text())
    paths, data = {}, []
    for clip, labels in sections.items():
        path = source / ('4 - Trim.mp4' if clip == '4' else f'{clip}.mp4')
        rows = measure(path, labels)
        print(path.name, len(rows), flush=True)
        paths[clip.replace('.', '')] = camera_motion(rows)
        data.extend([clip, *row] for row in rows)
    dest.mkdir(parents=True, exist_ok=True)
    with (dest / 'walk-frames.csv').open('w', newline='') as file:
        writer = csv.writer(file, lineterminator='\n')
        writer.writerow(['clip', 'frame', 'seconds', 'section', 'mean_r', 'mean_g',
                         'mean_b', 'change', 'edge_pct', 'shift_x', 'shift_y',
                         'scale', 'inlier_fraction'])
        writer.writerows(data)
    (dest / 'pans.json').write_text(json.dumps(paths, separators=(',', ':')))


if __name__ == '__main__':
    main(Path(sys.argv[1]), Path(sys.argv[2]))
