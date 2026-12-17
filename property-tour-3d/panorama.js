import * as THREE from 'three';
import { PHOTO_DATA } from './scene-data.js';
import { setupBuyerTools } from './buyer-tools.js';

const $ = id => document.getElementById(id);
const viewer = $('viewer');
const rooms = {
  living: {name:'Living area', image:'./assets/panoramas/living.png', target:'bedroom', hotspotU:.81, hotspotV:.65},
  bedroom: {name:'Bedroom', image:'./assets/panoramas/bedroom.png', target:'living', hotspotU:.11, hotspotV:.65}
};
let renderer, camera, sphere, scene, roomId='living', requestedRoom='living', token=0;
let longitude=Math.PI, latitude=0, fov=72, loading=true, photoIndex=0, returnFocus=null,dirty=true;
const buyerTools=setupBuyerTools({mode:'photo',getRoom:()=>roomId});
const textures=new Map(), pointers=new Map();
const ray=new THREE.Vector3(), marker=new THREE.Vector3(), forward=new THREE.Vector3();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const radians=d=>d*Math.PI/180;
function say(message){$('announcement').textContent=message;}
function reset(){longitude=Math.PI;latitude=0;fov=72;updateCamera();}
function updateCamera(){
  dirty=true;
  if(!camera)return;
  camera.fov=fov;camera.updateProjectionMatrix();
  ray.set(Math.cos(latitude)*Math.cos(longitude),Math.sin(latitude),Math.cos(latitude)*Math.sin(longitude));
  camera.lookAt(ray);camera.updateMatrixWorld();
}
function resize(){
  if(!renderer)return;
  const w=Math.max(1,viewer.clientWidth),h=Math.max(1,viewer.clientHeight);
  renderer.setSize(w,h,false);camera.aspect=w/h;updateCamera();
}
function zoom(delta){fov=clamp(fov+delta,68,90);updateCamera();$('zoom-in').disabled=fov<=68;$('zoom-out').disabled=fov>=90;}
function render(){
  if(document.hidden||!dirty)return;
  dirty=false;
  renderer.render(scene,camera);
  const room=rooms[roomId];
  const phi=2*Math.PI*(1-room.hotspotU),theta=Math.PI*room.hotspotV;
  marker.set(Math.sin(theta)*Math.cos(phi),Math.cos(theta),Math.sin(theta)*Math.sin(phi));
  camera.getWorldDirection(forward);
  const inFront=marker.dot(forward)>.05;
  marker.project(camera);
  const x=(marker.x+1)*viewer.clientWidth/2,y=(1-marker.y)*viewer.clientHeight/2;
  const visible=!loading&&inFront&&Math.abs(marker.x)<.82&&Math.abs(marker.y)<.75&&y>145&&y<viewer.clientHeight-200;
  $('hotspot').hidden=!visible;
  if(visible){$('hotspot').style.left=x+'px';$('hotspot').style.top=y+'px';}
}
async function chooseRoom(id){
  if(!rooms[id])return;
  requestedRoom=id;const request=++token;loading=true;pointers.clear();
  $('load-panel').hidden=false;$('load-panel').textContent='Opening '+rooms[id].name.toLowerCase()+'…';$('retry').hidden=true;$('hotspot').hidden=true;
  try{
    let texture=textures.get(id);
    if(!texture){
      texture=await Promise.race([
        new THREE.TextureLoader().loadAsync(rooms[id].image),
        new Promise((_,reject)=>setTimeout(()=>reject(new Error('Panorama loading timed out.')),20000))
      ]);
      texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;
      texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      textures.set(id,texture);
    }
    if(request!==token)return;
    sphere.material.map=texture;sphere.material.needsUpdate=true;
    roomId=id;reset();loading=false;$('load-panel').hidden=true;
    buyerTools.update();
    $('room-title').textContent=rooms[id].name;
    $('hotspot-label').textContent='Explore '+rooms[rooms[id].target].name.toLowerCase();
    document.querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.room===id)));
    say(rooms[id].name+' panorama loaded. Drag to look around.');
  }catch(error){
    if(request!==token)return;
    loading=false;$('load-panel').textContent='This panorama could not load. '+error.message;$('retry').hidden=false;
  }
}
function openDialog(id,trigger){
  pointers.clear();viewer.classList.remove('dragging');returnFocus=trigger;$(id).showModal();
}
function photo(){
  const list=PHOTO_DATA[roomId],item=list[photoIndex];
  $('photo-title').textContent=rooms[roomId].name;
  $('source-image').src='./assets/reference/'+item[0];$('source-image').alt=item[2];
  $('source-caption').textContent=item[1]+' — '+item[2];$('photo-count').textContent=(photoIndex+1)+' / '+list.length;
}
document.querySelectorAll('[data-room]').forEach(b=>b.addEventListener('click',()=>chooseRoom(b.dataset.room)));
$('hotspot').onclick=()=>chooseRoom(rooms[roomId].target);
$('retry').onclick=()=>chooseRoom(requestedRoom);
$('left').onclick=()=>{longitude+=radians(20);updateCamera();};
$('right').onclick=()=>{longitude-=radians(20);updateCamera();};
$('zoom-in').onclick=()=>zoom(-7);$('zoom-out').onclick=()=>zoom(7);$('reset').onclick=reset;
$('help').onclick=e=>openDialog('help-dialog',e.currentTarget);
$('references').onclick=e=>{photoIndex=0;photo();openDialog('photo-dialog',e.currentTarget);};
$('prev-photo').onclick=()=>{photoIndex=(photoIndex-1+PHOTO_DATA[roomId].length)%PHOTO_DATA[roomId].length;photo();};
$('next-photo').onclick=()=>{photoIndex=(photoIndex+1)%PHOTO_DATA[roomId].length;photo();};
$('source-image').onerror=()=>{$('source-caption').textContent='Original photo could not load. Try another photo.';};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',()=>returnFocus?.focus()));
if(!document.fullscreenEnabled)$('fullscreen').hidden=true;
$('fullscreen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}
  catch{say('Fullscreen is unavailable in this browser.');}
};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'Exit fullscreen':'Fullscreen';resize();});
viewer.addEventListener('pointerdown',e=>{
  if(loading||e.button>0)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});viewer.setPointerCapture(e.pointerId);viewer.focus();viewer.classList.add('dragging');
});
viewer.addEventListener('pointermove',e=>{
  const old=pointers.get(e.pointerId);if(!old)return;
  if(pointers.size===2){
    const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)[1];
    const before=Math.hypot(old.x-other.x,old.y-other.y),after=Math.hypot(e.clientX-other.x,e.clientY-other.y);
    zoom((before-after)*.15);
  }else{
    longitude+=radians((e.clientX-old.x)*.12*fov/72);
    latitude=clamp(latitude+radians((e.clientY-old.y)*.12*fov/72),radians(-85),radians(85));
    updateCamera();
  }
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])viewer.addEventListener(type,e=>{pointers.delete(e.pointerId);if(!pointers.size)viewer.classList.remove('dragging');});
viewer.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY*.025);},{passive:false});
viewer.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','0'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='ArrowLeft')longitude+=radians(8);if(e.key==='ArrowRight')longitude-=radians(8);
  if(e.key==='ArrowUp')latitude=clamp(latitude+radians(8),radians(-85),radians(85));
  if(e.key==='ArrowDown')latitude=clamp(latitude-radians(8),radians(-85),radians(85));
  if(e.key==='+'||e.key==='=')zoom(-5);if(e.key==='-')zoom(5);if(e.key==='0')reset();updateCamera();
});
addEventListener('blur',()=>{pointers.clear();viewer.classList.remove('dragging');});
addEventListener('resize',resize);
try{
  renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  viewer.appendChild(renderer.domElement);
  scene=new THREE.Scene();scene.background=new THREE.Color('#18221f');
  camera=new THREE.PerspectiveCamera(fov,1,.1,100);
  const geometry=new THREE.SphereGeometry(10,96,64);geometry.scale(-1,1,1);
  sphere=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0xffffff}));scene.add(sphere);
  renderer.domElement.addEventListener('webglcontextlost',e=>{
    e.preventDefault();renderer.setAnimationLoop(null);$('load-panel').hidden=false;
    $('load-panel').textContent='The graphics connection was lost. Reload to continue.';$('retry').hidden=false;$('retry').onclick=()=>location.reload();
  });
  resize();renderer.setAnimationLoop(render);
  chooseRoom(new URLSearchParams(location.search).get('room')==='bedroom'?'bedroom':'living');
}catch(error){
  $('load-panel').textContent='Panoramic viewing needs WebGL. Original photos remain available.';
  document.querySelectorAll('[data-room],.view-controls button').forEach(b=>b.disabled=true);
  console.error(error);
}
