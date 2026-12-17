import * as THREE from "three";
import {PointerLockControls} from "three/addons/controls/PointerLockControls.js";
import {SCENE_SPEC} from "./scene-data.js";
import {createMaterials} from "./materials.js";
import {buildArchitecture} from "./build-room.js";
import {addFixtures} from "./fixtures.js";
import {currentRoom,normalizeInput,resolveMovement,isPositionValid,clamp} from "./movement.js";
import {createUI} from "./ui.js";
import {setupBuyerTools} from './buyer-tools.js';

const mount=document.getElementById("scene");
let renderer,scene,camera,controls,ui,active=false,hasStarted=false,roomId="living",lastTime=performance.now(),guidedMode=false,guidedStarted=0;
let quality="standard",dragLook=null,lookPointer=null,joystickPointer=null,buyerTools;
const keys=new Set(),touchInput={x:0,z:0},turnState={left:false,right:false};

function clearInputs(){keys.clear();touchInput.x=touchInput.z=0;turnState.left=turnState.right=false;dragLook=null;lookPointer=null;joystickPointer=null;const knob=document.getElementById("joystick-knob");if(knob)knob.style.transform="translate(0,0)"}
function pause(reason="pause"){
  active=false;guidedMode=false;clearInputs();if(controls?.isLocked)controls.unlock();
  if(hasStarted&&reason!=="dialog")ui?.showPaused(true);
}
function dialogClosed(){if(hasStarted)ui.showPaused(true)}
function isTouchMode(){return matchMedia("(pointer: coarse)").matches||navigator.maxTouchPoints>0}
function enter(){
  hasStarted=true;guidedMode=false;active=true;ui.started();mount.focus();
  if(!isTouchMode()&&controls?.lock){try{Promise.resolve(controls.lock()).catch(()=>ui.announce("Drag to look and use WASD or the joystick to walk."))}catch{ui.announce("Drag to look and use WASD or the joystick to walk.")}}
}
const guidedPath=new THREE.CatmullRomCurve3([
  new THREE.Vector3(1.7,1.62,1.8),new THREE.Vector3(1.45,1.62,3.7),new THREE.Vector3(1.15,1.62,6.35),
  new THREE.Vector3(2.15,1.62,5.55),new THREE.Vector3(3.75,1.62,5.1),new THREE.Vector3(4.7,1.62,5.1),
  new THREE.Vector3(5.55,1.62,5.15),new THREE.Vector3(6.15,1.62,6.35)
],false,"catmullrom",.2);
function startGuided(){setSpawn('living');hasStarted=true;active=false;guidedMode=true;guidedStarted=performance.now();clearInputs();if(controls?.isLocked)controls.unlock();ui.started();ui.announce("Guided walkthrough started")}
function setSpawn(id){
  const room=SCENE_SPEC.rooms.find(item=>item.id===id)||SCENE_SPEC.rooms[0];clearInputs();camera.position.set(...room.spawn);camera.lookAt(camera.position.x+room.lookDirection[0],camera.position.y+room.lookDirection[1],camera.position.z+room.lookDirection[2]);roomId=room.id;ui.setRoom(roomId);ui.announce(`Position reset in ${room.name}`);
}
function setQuality(value){quality=value;const low=value==="low";renderer.setPixelRatio(Math.min(devicePixelRatio||1,low?1:1.5));renderer.shadowMap.enabled=!low;renderer.setSize(mount.clientWidth,mount.clientHeight,false);ui.announce(`${low?"Low":"Standard"} quality selected`)}

function addLighting(){
  scene.add(new THREE.AmbientLight(0xffffff,.58));
  scene.add(new THREE.HemisphereLight(0xf3f0df,0x52604d,1.65));
  const sun=new THREE.DirectionalLight(0xfff5da,3.1);sun.position.set(-2,7,12);sun.target.position.set(3,0,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-8;sun.shadow.camera.right=8;sun.shadow.camera.top=8;sun.shadow.camera.bottom=-8;sun.shadow.camera.near=.5;sun.shadow.camera.far=25;sun.shadow.bias=-.0004;scene.add(sun,sun.target);
  const livingFill=new THREE.PointLight(0xfff2d0,7,7,2);livingFill.position.set(1.1,2.25,7.2);scene.add(livingFill);
  const bedroomFill=new THREE.PointLight(0xfff3d8,5,6,2);bedroomFill.position.set(5.9,2.1,7.1);scene.add(bedroomFill);
}

function setupTouchControls(){
  const joystick=document.getElementById("joystick"),knob=document.getElementById("joystick-knob"),max=31;
  const updateJoystick=event=>{const r=joystick.getBoundingClientRect(),dx=event.clientX-(r.left+r.width/2),dy=event.clientY-(r.top+r.height/2),length=Math.hypot(dx,dy)||1,scale=Math.min(1,max/length),x=dx*scale,y=dy*scale;knob.style.transform=`translate(${x}px,${y}px)`;touchInput.x=x/max;touchInput.z=-y/max};
  joystick.addEventListener("pointerdown",e=>{joystickPointer=e.pointerId;joystick.setPointerCapture(e.pointerId);updateJoystick(e);e.preventDefault()});
  joystick.addEventListener("pointermove",e=>{if(e.pointerId===joystickPointer)updateJoystick(e)});
  const endJoystick=e=>{if(e.pointerId!==joystickPointer)return;joystickPointer=null;touchInput.x=touchInput.z=0;knob.style.transform="translate(0,0)"};
  joystick.addEventListener("pointerup",endJoystick);joystick.addEventListener("pointercancel",endJoystick);joystick.addEventListener("lostpointercapture",endJoystick);
  document.querySelectorAll("[data-turn]").forEach(button=>{const side=button.dataset.turn;button.addEventListener("pointerdown",e=>{turnState[side]=true;button.setPointerCapture(e.pointerId)});for(const type of ["pointerup","pointercancel","lostpointercapture"])button.addEventListener(type,()=>turnState[side]=false)});
}

function setupLookControls(){
  mount.addEventListener("pointerdown",e=>{if(!active||controls.isLocked||e.button!==0||e.target!==renderer.domElement)return;if(isTouchMode()&&e.clientX<innerWidth*.4)return;lookPointer=e.pointerId;dragLook={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)});
  mount.addEventListener("pointermove",e=>{if(e.pointerId!==lookPointer||!dragLook)return;const dx=e.clientX-dragLook.x,dy=e.clientY-dragLook.y;camera.rotation.order="YXZ";camera.rotation.y-=dx*.003;camera.rotation.x=clamp(camera.rotation.x-dy*.003,-Math.PI*.48,Math.PI*.48);dragLook={x:e.clientX,y:e.clientY}});
  const end=e=>{if(e.pointerId===lookPointer){lookPointer=null;dragLook=null}};mount.addEventListener("pointerup",end);mount.addEventListener("pointercancel",end);mount.addEventListener("lostpointercapture",end);
}

function bindLifecycle(){
  addEventListener("keydown",e=>{if(!active||e.repeat||e.target.closest("dialog,select,button"))return;const key=e.key.toLowerCase();if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(key)){keys.add(key);e.preventDefault()}});
  addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));addEventListener("blur",clearInputs);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause("visibility")});
  controls.addEventListener("lock",()=>{active=true;ui.started()});controls.addEventListener("unlock",()=>{if(active)pause("unlock")});
  renderer.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();pause("context");ui.fail("The WebGL context was lost. Retry to restart the 3D preview.")});
  addEventListener("resize",resize);
}

function resize(){const width=Math.max(1,mount.clientWidth),height=Math.max(1,mount.clientHeight);camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false)}

function animate(time){
  requestAnimationFrame(animate);const dt=Math.min((time-lastTime)/1000,SCENE_SPEC.player.maxDeltaSeconds);lastTime=time;
  if(guidedMode){
    const progress=Math.min(1,(time-guidedStarted)/18000),eased=progress<.5?2*progress*progress:1-Math.pow(-2*progress+2,2)/2;
    const desired=guidedPath.getPoint(eased),next=resolveMovement({x:camera.position.x,z:camera.position.z},desired.x-camera.position.x,desired.z-camera.position.z,collisionConfig);camera.position.set(next.x,SCENE_SPEC.player.eyeHeight,next.z);
    const tangent=guidedPath.getTangent(eased);camera.lookAt(camera.position.x+tangent.x,camera.position.y,camera.position.z+tangent.z);
    const nextRoom=currentRoom(camera.position.x,camera.position.z,roomId);if(nextRoom!==roomId){roomId=nextRoom;ui.setRoom(roomId)}
    if(progress>=1){guidedMode=false;ui.showPaused(true);ui.announce("Guided walkthrough complete")}
  }else if(active){
    let ix=(keys.has("d")||keys.has("arrowright")?1:0)-(keys.has("a")||keys.has("arrowleft")?1:0)+touchInput.x;
    let iz=(keys.has("w")||keys.has("arrowup")?1:0)-(keys.has("s")||keys.has("arrowdown")?1:0)+touchInput.z;
    ({x:ix,z:iz}=normalizeInput(ix,iz));
    if(turnState.left)camera.rotation.y+=1.5*dt;if(turnState.right)camera.rotation.y-=1.5*dt;
    if(ix||iz){
      const forward=new THREE.Vector3();camera.getWorldDirection(forward);forward.y=0;forward.normalize();const right=new THREE.Vector3().crossVectors(forward,camera.up).normalize();
      const move=new THREE.Vector3().addScaledVector(forward,iz).addScaledVector(right,ix).multiplyScalar(SCENE_SPEC.player.speed*dt);
      const next=resolveMovement({x:camera.position.x,z:camera.position.z},move.x,move.z,collisionConfig);camera.position.x=next.x;camera.position.z=next.z;camera.position.y=SCENE_SPEC.player.eyeHeight;
    }
    const nextRoom=currentRoom(camera.position.x,camera.position.z,roomId);if(nextRoom!==roomId){roomId=nextRoom;ui.setRoom(roomId)}
  }
  buyerTools?.update(camera.position,camera.rotation.y);
  renderer.render(scene,camera);
}

let collisionConfig;
function boot(){
  try{
    renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setClearColor(0xc8d4c1);mount.appendChild(renderer.domElement);
    scene=new THREE.Scene();scene.background=new THREE.Color(0xc9d7c4);scene.fog=new THREE.Fog(0xc9d7c4,18,42);
    camera=new THREE.PerspectiveCamera(SCENE_SPEC.player.fov,1,SCENE_SPEC.player.near,SCENE_SPEC.player.far);camera.rotation.order="YXZ";controls=new PointerLockControls(camera,renderer.domElement);
    const materials=createMaterials(renderer,SCENE_SPEC.seed),architecture=buildArchitecture(scene,SCENE_SPEC,materials),fixtures=addFixtures(scene,materials);collisionConfig={radius:SCENE_SPEC.player.radius,maxSubstep:SCENE_SPEC.player.maxSubstep,floors:SCENE_SPEC.floors,colliders:[...architecture.colliders,...fixtures.colliders]};
    addLighting();ui=createUI({enter,guided:startGuided,pause,reset:setSpawn,setQuality,getRoom:()=>roomId,dialogClosed});
    buyerTools=setupBuyerTools({mode:'walk',getRoom:()=>roomId,pause:()=>pause('dialog'),onClose:dialogClosed,wallMaterials:architecture.wallMaterials});
    const query=new URLSearchParams(location.search),requestedRoom=query.get("room");setSpawn(requestedRoom==="bedroom"?"bedroom":"living");
    if(query.get("view")==="kitchen"){camera.position.set(1.55,SCENE_SPEC.player.eyeHeight,1.9);camera.lookAt(3.05,1.25,.45)}
    resize();setupTouchControls();setupLookControls();bindLifecycle();
    if(!isPositionValid(camera.position.x,camera.position.z,SCENE_SPEC.player.radius,SCENE_SPEC.floors,collisionConfig.colliders))throw new Error("The living-room start position intersects the reconstructed geometry.");
    ui.ready();animate(performance.now());
  }catch(error){console.error(error);if(!ui)ui=createUI({enter(){},guided(){},pause(){},reset(){},setQuality(){},getRoom:()=>"living",dialogClosed(){}});ui.fail(error?.message||"This browser could not initialize the 3D preview.")}
}

boot();
