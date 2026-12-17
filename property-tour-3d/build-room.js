import * as THREE from "three";

const EPS=.002;
const addBox=(group,size,pos,material,cast=true)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),material);mesh.position.set(...pos);mesh.castShadow=cast;mesh.receiveShadow=true;group.add(mesh);return mesh};

function wallPoint(wall,distance){const dx=wall.end[0]-wall.start[0],dz=wall.end[1]-wall.start[1],len=Math.hypot(dx,dz);return [wall.start[0]+dx/len*distance,wall.start[1]+dz/len*distance]}
function heightAt(wall,distance){const len=Math.hypot(wall.end[0]-wall.start[0],wall.end[1]-wall.start[1]);return wall.topHeights[0]+(wall.topHeights[1]-wall.topHeights[0])*(distance/len)}

function addWallBox(group,wall,from,to,bottom,top,material){
  if(to-from<=EPS||top-bottom<=EPS)return;
  const a=wallPoint(wall,from),b=wallPoint(wall,to),dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  const mesh=addBox(group,[len,top-bottom,wall.thickness],[(a[0]+b[0])/2,(bottom+top)/2,(a[1]+b[1])/2],material);
  mesh.rotation.y=-Math.atan2(dz,dx);return mesh;
}

function addWindow(group,wall,opening,materials){
  const a=wallPoint(wall,opening.from),b=wallPoint(wall,opening.to),dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx);
  const center=[(a[0]+b[0])/2,(opening.sill+opening.head)/2,(a[1]+b[1])/2];
  const normalX=-dz/len,normalZ=dx/len;
  const exterior=addBox(group,[len-.11,opening.head-opening.sill-.11,.018],[center[0]+normalX*.055,center[1],center[2]+normalZ*.055],materials.exterior,false);exterior.rotation.y=angle;
  const glass=addBox(group,[len-.08,opening.head-opening.sill-.08,.025],center,materials.glass,false);glass.rotation.y=angle;
  const frame=(width,height,x,y)=>{const p=wallPoint(wall,opening.from+x);const m=addBox(group,[width,height,.08],[p[0],y,p[1]],materials.trim);m.rotation.y=angle;return m};
  frame(.055,opening.head-opening.sill+.12,.03,(opening.head+opening.sill)/2);frame(.055,opening.head-opening.sill+.12,len-.03,(opening.head+opening.sill)/2);
  for(const y of [opening.sill-.025,opening.head+.025]){const p=wallPoint(wall,(opening.from+opening.to)/2);const m=addBox(group,[len+.07,.055,.09],[p[0],y,p[1]],materials.trim);m.rotation.y=angle}
  for(let i=0;i<14;i++){const y=opening.sill+.08+i*(opening.head-opening.sill-.16)/13;const p=wallPoint(wall,(opening.from+opening.to)/2);const slat=addBox(group,[len-.1,.018,.035],[p[0],y,p[1]],materials.trim,false);slat.rotation.y=angle}
}

function wallCollider(wall,from,to){
  const a=wallPoint(wall,from),b=wallPoint(wall,to),half=wall.thickness/2,vertical=Math.abs(a[0]-b[0])<Math.abs(a[1]-b[1]);
  return vertical?{minX:a[0]-half,maxX:a[0]+half,minZ:Math.min(a[1],b[1]),maxZ:Math.max(a[1],b[1])}:{minX:Math.min(a[0],b[0]),maxX:Math.max(a[0],b[0]),minZ:a[1]-half,maxZ:a[1]+half};
}

function buildWall(group,wall,materials,colliders){
  const len=Math.hypot(wall.end[0]-wall.start[0],wall.end[1]-wall.start[1]),top=Math.max(...wall.topHeights),o=wall.opening;
  if(!o){addWallBox(group,wall,0,len,0,top,materials.wall);colliders.push(wallCollider(wall,0,len));}
  else{
    addWallBox(group,wall,0,o.from,0,Math.max(heightAt(wall,0),heightAt(wall,o.from)),materials.wall);
    addWallBox(group,wall,o.to,len,0,Math.max(heightAt(wall,o.to),heightAt(wall,len)),materials.wall);
    addWallBox(group,wall,o.from,o.to,0,o.sill,materials.wall);addWallBox(group,wall,o.from,o.to,o.head,top,materials.wall);
    colliders.push(wallCollider(wall,0,o.from),wallCollider(wall,o.to,len));if(o.collideAcross)colliders.push(wallCollider(wall,o.from,o.to));
    if(o.kind==="window")addWindow(group,wall,o,materials);
  }
  const solids=o?[[0,o.from],[o.to,len]]:[[0,len]];
  for(const [from,to] of solids){if(to-from<.08)continue;const a=wallPoint(wall,from),b=wallPoint(wall,to),m=addBox(group,[to-from,.09,.025],[(a[0]+b[0])/2,.045,(a[1]+b[1])/2],materials.trim);m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);}
  if(o?.kind==="door"){
    for(const distance of [o.from,o.to]){const p=wallPoint(wall,distance),j=addBox(group,[.075,o.head,.12],[p[0],o.head/2,p[1]],materials.trim);j.rotation.y=-Math.atan2(wall.end[1]-wall.start[1],wall.end[0]-wall.start[0]);}
    const p=wallPoint(wall,(o.from+o.to)/2),h=addBox(group,[o.to-o.from+.12,.075,.12],[p[0],o.head,p[1]],materials.trim);h.rotation.y=-Math.atan2(wall.end[1]-wall.start[1],wall.end[0]-wall.start[0]);
  }
}

function ceilingGeometry(floor){
  const [minX,maxX,minZ,maxZ]=floor.bounds,c=floor.ceiling;
  const h0=c.type==="flat"?c.height:c.atMinZ,h1=c.type==="flat"?c.height:c.atMaxZ;
  const positions=new Float32Array([minX,h0,minZ,maxX,h0,minZ,maxX,h1,maxZ,minX,h1,maxZ]);
  const geometry=new THREE.BufferGeometry();geometry.setAttribute("position",new THREE.BufferAttribute(positions,3));geometry.setIndex([0,2,1,0,3,2]);geometry.computeVertexNormals();return geometry;
}

export function buildArchitecture(scene,spec,materials){
  const group=new THREE.Group();group.name="Property architecture";scene.add(group);const colliders=[];
  const wallMaterials={living:materials.wall.clone(),bedroom:materials.wall.clone()};
  for(const floor of spec.floors){const [minX,maxX,minZ,maxZ]=floor.bounds,w=maxX-minX,d=maxZ-minZ;addBox(group,[w,.05,d],[(minX+maxX)/2,-.025,(minZ+maxZ)/2],materials.floor,false);const ceiling=new THREE.Mesh(ceilingGeometry(floor),materials.ceiling);ceiling.receiveShadow=true;group.add(ceiling)}
  for(const wall of spec.walls)buildWall(group,wall,{...materials,wall:wallMaterials[wall.id.startsWith('bedroom')?'bedroom':'living']},colliders);
  addBox(group,[2.4,.5,.12],[1.2,2.8,6.2],wallMaterials.living);
  return {group,colliders,wallMaterials};
}
