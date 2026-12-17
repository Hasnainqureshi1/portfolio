export const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

export function pointInFloorUnion(x,z,radius,floors){
  // Boundary walls provide the radius clearance. Testing the circle centre
  // against the union lets it cross the intentionally short doorway bridge.
  return floors.some(({bounds:[minX,maxX,minZ,maxZ]})=>x>=minX&&x<=maxX&&z>=minZ&&z<=maxZ);
}

export function circleIntersectsAABB(x,z,radius,box){
  const nearestX=clamp(x,box.minX,box.maxX);
  const nearestZ=clamp(z,box.minZ,box.maxZ);
  const dx=x-nearestX,dz=z-nearestZ;
  return dx*dx+dz*dz<radius*radius-1e-8;
}

export function isPositionValid(x,z,radius,floors,colliders){
  if(!pointInFloorUnion(x,z,radius,floors)) return false;
  return !colliders.some(box=>circleIntersectsAABB(x,z,radius,box));
}

export function resolveMovement(position,dx,dz,config){
  const distance=Math.hypot(dx,dz);
  const steps=Math.max(1,Math.ceil(distance/config.maxSubstep));
  const sx=dx/steps,sz=dz/steps;
  let x=position.x,z=position.z;
  for(let i=0;i<steps;i++){
    if(isPositionValid(x+sx,z,config.radius,config.floors,config.colliders)) x+=sx;
    if(isPositionValid(x,z+sz,config.radius,config.floors,config.colliders)) z+=sz;
  }
  return {x,z};
}

export function normalizeInput(x,z){
  const length=Math.hypot(x,z);
  return length>1?{x:x/length,z:z/length}:{x,z};
}

export function currentRoom(x,z,previous="living"){
  if(x>=4.35&&x<=7.75&&z>=3.2&&z<=7.6) return "bedroom";
  if(x>=0&&x<=4.2&&z>=0&&z<=7.6) return "living";
  return previous;
}
