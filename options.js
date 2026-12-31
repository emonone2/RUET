import {settings,save,reset,levels} from './settings.js'
// The settings panel. Every control writes one value and reports its name.
const quality=[['auto','AUTO'],...levels.map(l=>[l,l.toUpperCase()])]
const onOff=[['off','OFF'],['on','ON']]
export const times=[['morning','MORNING'],['day','DAY'],['evening','EVENING'],['night','NIGHT'],['cycle','CYCLE']]
export const weathers=[['clear','CLEAR'],['mist','MIST'],['rain','RAIN']]
const tabs={
 graphics:['GRAPHICS',[
  ['quality','Quality','গ্রাফিক্স কোয়ালিটি',quality],
  ['scale','Render scale','ছবির সূক্ষ্মতা',[50,150,5,'%']],
  ['distance','View distance','কত দূর দেখা যাবে',[60,200,10,'%']],
  ['shadows','Sun shadows','রোদের ছায়া',onOff],
  ['ao','Contact shading','কোণের নরম ছায়া',onOff],
  ['effects','Glow and sun rays','আলোর আভা ও রশ্মি',onOff],
  ['particles','Dust, birds and rain','ধুলো, পাখি ও বৃষ্টি',onOff],
  ['fps','Frame counter','FPS দেখাও',onOff]]],
 world:['WORLD',[
  ['time','Time of day','দিনের সময়',times],
  ['weather','Weather','আবহাওয়া',weathers],
  ['cinematic','Menu camera tour','মেনুতে ক্যামেরা ঘুরবে',onOff]]],
 controls:['CONTROLS',[
  ['ammo','Ammo','গুলির পরিমাণ',[['magazine','MAGAZINE + RELOAD'],['unlimited','UNLIMITED']]],
  ['shake','Shake when firing','গুলিতে স্ক্রিন কাঁপবে',onOff],
  ['sensitivity','Look speed','তাকানোর গতি',[30,250,5,'%']],
  ['fov','Field of view','দেখার চওড়া',[-12,20,1,'°']],
  ['invert','Invert up and down','ওপর-নিচ উল্টো',onOff]]],
 audio:['SOUND',[
  ['volume','Effects','গুলি, খোসা ও পায়ের শব্দ',[0,100,5,'%']],
  ['music','Music and nature','সুর ও প্রকৃতির শব্দ',[0,100,5,'%']]]]
}
// Line icons, drawn on the same 24 unit grid as the rest of the page.
const icons={
 graphics:'M3 5h18v12H3zM8 21h8M12 17v4',world:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3q-8 9 0 18 8-9 0-18',controls:'M4 18q-3 1-2-4l1-5q1-4 5-3h8q4-1 5 3l1 5q1 5-2 4l-4-3H8zM6 11h4m-2-2v4m8-2h.1',audio:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 quality:'M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.300l7-.8z',scale:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',distance:'M2 12q10-13 20 0-10 13-20 0M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',shadows:'M12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.500 1.500m11 11L19 19M19 5l-1.500 1.500m-11 11L5 19',
 ao:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',effects:'M12 2l2.200 7.800L22 12l-7.800 2.200L12 22l-2.200-7.800L2 12l7.800-2.200z',particles:'M7 15a4.500 4.500 0 1 1 1-8.900A6 6 0 0 1 19.500 9 3.200 3.200 0 0 1 18 15M8 18l-1 3m6-3-1 3m6-3-1 3',fps:'M3 18a9.500 9.500 0 1 1 18 0M12 15l4.500-5.500',
 time:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3.500 2.500',weather:'M7 18a4.500 4.500 0 1 1 1-8.900A6 6 0 0 1 19.500 12 3 3 0 0 1 18 18z',cinematic:'M2 7h13v11H2zM15 11l7-4v11l-7-4',ammo:'M6 21V9q0-5 2.500-7Q11 4 11 9v12zM6 17h5m3 4V9q0-5 2.500-7Q19 4 19 9v12zm0-4h5',
 shake:'M8 4h8v16H8zM4 8v8m16-8v8M1 10v4m22-4v4',sensitivity:'M6 3l13 8-6 1.500L10 19z',fov:'M12 20L2 6m10 14L22 6M5 9.500q7-4.500 14 0',invert:'M8 20V4M4 8l4-4 4 4m4-4v16m-4-4 4 4 4-4',volume:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8',music:'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3m11-2a3 3 0 1 1-3-3 3 3 0 0 1 3 3',
 reset:'M4 4v6h6M4.500 10A8.500 8.500 0 1 1 4 14'
}
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'
// Restart a short CSS animation.
const flash=(e,name)=>{e.classList.remove(name);void e.offsetWidth;e.classList.add(name)}
export function options(changed,describe){
 const $=id=>document.getElementById(id),box=$('optionRows'),bar=$('optionTabs'),controls=[]
 function set(name,value){
  settings[name]=value;changed(name);save();refresh()
 }
 function refresh(){for(const update of controls)update()}
 for(const [id,[title,rows]] of Object.entries(tabs)){
  const tab=document.createElement('button'),page=document.createElement('div')
  tab.innerHTML=icon(id)+title;tab.dataset.tab=id;page.className='page';page.hidden=true
  tab.setAttribute('role','tab');page.setAttribute('role','tabpanel')
  tab.onclick=()=>open(id)
  bar.append(tab);box.append(page)
  for(const [i,[name,label,bangla,kind]] of rows.entries()){
   const row=document.createElement('div'),text=document.createElement('label'),field=document.createElement('div')
   row.className='option';row.style.setProperty('--i',i);row.innerHTML=icon(name);row.dataset.name=name;field.className='field'
   const small=document.createElement('small');small.lang='bn';small.textContent=bangla
   text.append(label,small);row.append(text,field);page.append(row)
   if(typeof kind[0]==='number'){
    const [min,max,step,unit]=kind,input=document.createElement('input'),out=document.createElement('output')
    Object.assign(input,{type:'range',min,max,step,id:'set-'+name});text.htmlFor=input.id
    input.oninput=()=>{set(name,+input.value);flash(out,'pop')}
    field.append(input,out)
    controls.push(()=>{
     input.value=settings[name];out.textContent=(name==='fov'&&settings.fov>0?'+':'')+settings[name]+unit
     input.style.setProperty('--fill',(settings[name]-min)/(max-min)*100+'%')
    })
   }else{
    field.classList.add('choice');field.setAttribute('role','group');field.setAttribute('aria-label',label)
    const buttons=kind.map(([value,word])=>{
     const b=document.createElement('button');b.textContent=word;b.dataset.value=value
     b.style.setProperty('--lv',levels.indexOf(value)<0?5:levels.indexOf(value)+1);b.onclick=()=>{set(name,value);flash(field,'hit')};field.append(b);return b
    })
    field.style.setProperty('--n',kind.length)
    controls.push(()=>{
     buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===settings[name]))
     field.style.setProperty('--at',Math.max(0,kind.findIndex(([value])=>value===settings[name])));row.classList.toggle('off',settings[name]==='off')
    })
   }
  }
 }
 const note=document.createElement('p');note.id='qualityNote'
 box.querySelector('[data-name=quality]').after(note)
 controls.push(()=>{note.textContent=describe()})
 let shown=0
 function open(id){
  // Rows come from the side of the tab that was pressed.
  const at=Object.keys(tabs).indexOf(id);box.style.setProperty('--from',at<shown?-1:1);bar.style.setProperty('--at',at);shown=at
  ;[...bar.children].forEach((b,i)=>{
   const on=b.dataset.tab===id
   b.setAttribute('aria-selected',on);box.children[i].hidden=!on
  })
  box.scrollTop=0
 }
 $('resetOptions').innerHTML=icon('reset')+'RESET ALL'
 $('resetOptions').onclick=()=>{reset();changed('reset');save();refresh()}
 open('graphics');refresh()
 return {set,refresh,open}
}
