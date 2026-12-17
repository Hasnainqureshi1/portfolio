import * as THREE from "three";

const box=(group,size,pos,material,cast=true)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.position.set(...pos);m.castShadow=cast;m.receiveShadow=true;group.add(m);return m};

function addDoor(group,{x,z,width=.9,height=2.05,insideOffset=.03},materials){
  box(group,[width,height,.055],[x,height/2,z],materials.trim);
  const panelWidth=width*.72;
  for(const [y,h] of [[1.48,.7],[.58,.55]]) box(group,[panelWidth,h,.025],[x,y,z+insideOffset],materials.trim);
  const knob=new THREE.Mesh(new THREE.SphereGeometry(.035,16,10),materials.metal);knob.position.set(x+width*.36,1.02,z+insideOffset+.025);group.add(knob);
}

function addHandle(group,x,y,z,material,length=.22,horizontal=false){
  const handle=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,length,10),material);handle.position.set(x,y,z);if(horizontal)handle.rotation.z=Math.PI/2;group.add(handle);
}

export function addFixtures(scene,materials){
  const group=new THREE.Group();group.name="Fixed details";scene.add(group);const colliders=[];
  // Paneled entry and closet doors, based on the white doors in the references.
  addDoor(group,{x:.8,z:.085},materials);addDoor(group,{x:6.875,z:3.285,width:.85},materials);

  // Full-depth kitchen backdrop: base units, stone counter, tile, appliances and peninsula.
  box(group,[1.28,.88,.58],[2.89,.44,.43],materials.cabinet);
  box(group,[1.34,.075,.64],[2.89,.92,.43],materials.counter);
  box(group,[1.34,.62,.035],[2.89,1.27,.115],materials.backsplash,false);
  for(let i=0;i<2;i++){
    const x=2.58+i*.62;box(group,[.56,.7,.34],[x,1.72,.31],materials.cabinet);box(group,[.48,.6,.025],[x,1.72,.493],materials.cabinet);addHandle(group,x+.18,1.72,.515,materials.metal,.18);
    box(group,[.55,.73,.025],[x,.47,.735],materials.cabinet);addHandle(group,x+.18,.5,.755,materials.metal,.18);
  }
  const oven=box(group,[.52,.67,.045],[3.2,.43,.755],materials.blackGlass);box(group,[.43,.07,.02],[3.2,.63,.785],materials.stainless);addHandle(group,3.2,.69,.81,materials.metal,.36,true);
  const microwave=box(group,[.52,.34,.18],[3.2,1.65,.44],materials.blackGlass);box(group,[.36,.025,.025],[3.15,1.73,.545],materials.stainless);addHandle(group,3.4,1.65,.55,materials.metal,.22);
  const fridge=box(group,[.58,1.92,.6],[3.7,.96,.44],materials.blackGlass);box(group,[.52,.035,.025],[3.7,.96,.755],materials.stainless);addHandle(group,3.49,1.25,.77,materials.metal,.48);
  // The photographed white half-wall and granite breakfast ledge.
  box(group,[1.45,.86,.12],[2.97,.43,.87],materials.trim);box(group,[1.58,.075,.28],[2.97,.91,.87],materials.counter);box(group,[.08,.08,.18],[2.35,.95,.87],materials.stainless);
  colliders.push({minX:2.22,maxX:4.02,minZ:.12,maxZ:1.01});
  // Dining pendant.
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.42,8),materials.dark);stem.position.set(3.25,2.36,1.7);group.add(stem);
  const shade=new THREE.Mesh(new THREE.ConeGeometry(.16,.18,24,1,true),materials.trim);shade.position.set(3.25,2.12,1.7);shade.rotation.x=Math.PI;group.add(shade);
  // Five-blade bedroom fan.
  const fan=new THREE.Group();fan.position.set(6.05,2.3,5.55);group.add(fan);
  const downrod=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.2,12),materials.trim);downrod.position.y=.12;fan.add(downrod);
  const motor=new THREE.Mesh(new THREE.CylinderGeometry(.115,.14,.18,24),materials.trim);fan.add(motor);
  for(let i=0;i<5;i++){const pivot=new THREE.Group();pivot.rotation.y=i*Math.PI*2/5;const blade=box(pivot,[.42,.025,.11],[.31,0,0],materials.trim);blade.rotation.y=-.08;fan.add(pivot)}
  // Small outlet plates.
  for(const [x,z,ry] of [[1.4,.08,0],[.08,3.2,Math.PI/2],[7.67,5.1,Math.PI/2]]){const plate=box(group,[.09,.13,.015],[x,.28,z],materials.trim,false);plate.rotation.y=ry}
  // Small recessed ceiling lights add the clean listing-photo brightness.
  for(const [x,y,z] of [[1.15,2.68,3.2],[3.45,2.75,3.8],[5.25,2.525,4.35]]){
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.018,20),materials.trim);rim.position.set(x,y,z);group.add(rim);
    const glow=new THREE.PointLight(0xfff2d1,1.5,3.2,2);glow.position.set(x,y-.08,z);group.add(glow);
  }
  return {group,colliders};
}
