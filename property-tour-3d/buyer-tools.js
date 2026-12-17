import {PHOTO_DATA} from './scene-data.js';

const names={living:'Living area',bedroom:'Bedroom'};
const palette=[['Original','#e5e2d8'],['Warm white','#f3eee3'],['Sand','#cbb99d'],['Sage','#a8b39b'],['Coastal blue','#9eafb9']];
const store={read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}},write(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}};

export function setupBuyerTools({mode,getRoom,pause=()=>{},onClose=()=>{},wallMaterials}){
  const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='./buyer-tools.css';document.head.append(sheet);
  const tools=document.createElement('aside');tools.className='buyer-tools';tools.setAttribute('aria-label','Explore and personalize');
  tools.innerHTML=`<a id="switch-mode" class="tool-primary"></a>${mode==='walk'?'<button id="paint-toggle" aria-expanded="false">Wall colors</button>':''}<button id="buyer-open">Viewing notes</button>`;
  document.body.append(tools);
  const link=tools.querySelector('a');link.textContent=mode==='walk'?'Photo view':'Walk & paint';
  const details=document.createElement('dialog');details.className='buyer-dialog';
  details.innerHTML=`<form method="dialog"><div class="dialog-head"><h2>Your property visit</h2><button aria-label="Close viewing notes">Close</button></div></form>
    <p class="buyer-label">TWO-ROOM DEMO · DETAILS TO VERIFY WITH THE AGENT</p><h3 id="buyer-room"></h3><ul id="buyer-features"></ul>
    <p>Address, asking price, measured floor area and the full floor plan have not been supplied. Only these two rooms are available. The connecting doorway and model dimensions are estimates.</p>
    <h3>Questions for your viewing</h3><div id="buyer-checklist"></div>
    <label for="buyer-notes">Your notes and questions</label><textarea id="buyer-notes" rows="4" maxlength="5000" placeholder="What would you like the agent to show or confirm?"></textarea>
    <p id="paint-summary"></p><button id="brief-download" type="button">Download viewing brief</button><p class="buyer-label">Saved in this browser only. Download and share with your agent; nothing is sent automatically.</p>`;
  document.body.append(details);
  const questions=['Confirm dimensions and furniture fit','Confirm the actual connection between rooms','Inspect flooring, walls and window condition','Ask about storage and areas outside this demo','Request a complete property viewing'];
  const checked=store.read('property-a-checklist',[]);
  const checks=questions.map((question,i)=>{
    const label=document.createElement('label');label.className='buyer-check';const input=document.createElement('input');input.type='checkbox';input.checked=Array.isArray(checked)&&checked.includes(i);label.append(input,document.createTextNode(question));details.querySelector('#buyer-checklist').append(label);return input;
  });
  for(const input of checks)input.onchange=()=>store.write('property-a-checklist',checks.flatMap((c,i)=>c.checked?[i]:[]));
  const notes=details.querySelector('textarea');const savedNotes=store.read('property-a-notes','');notes.value=typeof savedNotes==='string'?savedNotes:'';notes.oninput=()=>store.write('property-a-notes',notes.value);
  const colors=store.read('property-a-colors',{}),originals={};
  if(wallMaterials)for(const [id,material] of Object.entries(wallMaterials)){originals[id]='#'+material.color.getHexString();if(/^#[0-9a-f]{6}$/i.test(colors?.[id]))material.color.set(colors[id]);}
  const colorSummary=()=>Object.entries(store.read('property-a-colors',{})||{}).filter(([id,color])=>names[id]&&/^#[0-9a-f]{6}$/i.test(color)).map(([id,color])=>`${names[id]}: ${color}`).join('; ')||'Original model wall colors';
  tools.querySelector('#buyer-open').onclick=()=>{
    pause();details.querySelector('#buyer-room').textContent=names[getRoom()]+' · visible in original photos';
    const list=details.querySelector('#buyer-features');list.replaceChildren();
    for(const item of PHOTO_DATA[getRoom()].slice(0,3)){const li=document.createElement('li');li.textContent=item[2];list.append(li);}
    details.querySelector('#paint-summary').textContent='Paint preview preferences: '+colorSummary();details.showModal();
  };
  details.addEventListener('close',()=>{tools.querySelector('#buyer-open').focus();onClose();});
  details.querySelector('#brief-download').onclick=()=>{
    const content=['PROPERTY A — VIEWING BRIEF','Two-room demo. Layout, dimensions and generated views are unverified.','',...questions.map((q,i)=>`${checks[i].checked?'[x]':'[ ]'} ${q}`),'','Paint preview: '+colorSummary(),'','My notes:',notes.value].join('\n');
    const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='property-a-viewing-brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  let map,dot,paint,select,input,status;
  if(mode==='walk'){
    map=document.createElement('aside');map.className='tour-map';map.setAttribute('aria-label','Estimated layout and your position');
    map.innerHTML=`<strong>Estimated layout</strong><svg viewBox="-15 -15 185 185" role="img" aria-label="Living area on left; bedroom on right. Connecting doorway highlighted."><path d="M0 0H84V124H48V152H0Z M87 64H155V152H87Z" fill="#32483e" stroke="#c5d6c6" stroke-width="2"/><path d="M84 92V112M87 92V112" stroke="#e5c380" stroke-width="5"/><text x="12" y="65">Living</text><text x="94" y="130">Bedroom</text><circle id="map-position" r="5" fill="#fff" stroke="#18221f" stroke-width="2"/></svg><small>White dot: you<br>Gold gap: walk-through doorway</small>`;
    document.body.append(map);dot=map.querySelector('circle');
    paint=document.createElement('section');paint.className='paint-panel';paint.hidden=true;
    paint.innerHTML=`<div class="dialog-head"><strong>Try a wall color</strong><button id="paint-close" aria-label="Close wall colors">Close</button></div><label>Room <select id="paint-room"><option value="living">Living area</option><option value="bedroom">Bedroom</option></select></label><div class="paint-palette"></div><label>Custom color <input id="paint-custom" type="color"></label><button id="paint-reset">Restore original</button><p id="paint-status" aria-live="polite"></p><small>Model preview only. Actual paint appearance depends on light and finish. Photos stay unchanged.</small>`;
    document.body.append(paint);select=paint.querySelector('select');input=paint.querySelector('input');status=paint.querySelector('#paint-status');
    const sync=()=>{input.value='#'+wallMaterials[select.value].color.getHexString();status.textContent=names[select.value]+' · '+input.value;};
    const apply=color=>{wallMaterials[select.value].color.set(color);const saved=store.read('property-a-colors',{})||{};saved[select.value]=color;store.write('property-a-colors',saved);sync();};
    for(const [name,color] of palette){const b=document.createElement('button');b.textContent=name;b.style.borderLeft=`12px solid ${color}`;b.onclick=()=>apply(color);paint.querySelector('.paint-palette').append(b);}
    select.onchange=sync;input.oninput=()=>apply(input.value);paint.querySelector('#paint-reset').onclick=()=>apply(originals[select.value]);
    const toggle=()=>{paint.hidden=!paint.hidden;tools.querySelector('#paint-toggle').setAttribute('aria-expanded',String(!paint.hidden));if(!paint.hidden){pause();document.getElementById('pause-panel').hidden=true;select.value=getRoom();sync();}else onClose();};
    tools.querySelector('#paint-toggle').onclick=toggle;paint.querySelector('#paint-close').onclick=toggle;
  }
  let lastRoom;
  return {update(position){const room=getRoom();if(room!==lastRoom){link.href=`./${mode==='walk'?'index.html':'walkable-prototype.html'}?room=${room}`;lastRoom=room;}if(dot&&position){dot.setAttribute('cx',String(position.x*20));dot.setAttribute('cy',String(position.z*20));}}};
}
