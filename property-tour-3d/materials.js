import * as THREE from "three";

function seeded(seed){let value=seed>>>0;return()=>{value=(value*1664525+1013904223)>>>0;return value/4294967296}}

function createFloorTexture(seed,renderer){
  const size=1024,canvas=document.createElement("canvas");canvas.width=canvas.height=size;
  const ctx=canvas.getContext("2d"),random=seeded(seed);ctx.fillStyle="#4d3326";ctx.fillRect(0,0,size,size);
  const plankWidth=92;
  for(let x=0;x<size;x+=plankWidth){
    const offset=(Math.floor(x/plankWidth)%2)*170;
    for(let z=-offset;z<size;z+=340){
      const light=Math.floor(random()*24-12),r=73+light,g=47+Math.floor(light*.65),b=34+Math.floor(light*.4);
      ctx.fillStyle=`rgb(${r},${g},${b})`;ctx.fillRect(x+2,z+2,plankWidth-4,336);
      ctx.strokeStyle="rgba(25,13,8,.32)";ctx.lineWidth=2;ctx.strokeRect(x+1,z+1,plankWidth-2,338);
      for(let i=0;i<15;i++){
        const gx=x+6+random()*(plankWidth-12),gz=z+10+random()*315;
        ctx.strokeStyle=`rgba(${random()>.5?255:10},${random()>.5?210:8},${random()>.5?160:5},${.018+random()*.035})`;
        ctx.lineWidth=.7+random();ctx.beginPath();ctx.moveTo(gx,gz);ctx.bezierCurveTo(gx+8,gz+40,gx-8,gz+90,gx+4,gz+145);ctx.stroke();
      }
    }
  }
  const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(4,4);
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return texture;
}

function createSurfaceNoise(seed,renderer){
  const size=256,canvas=document.createElement("canvas");canvas.width=canvas.height=size;
  const ctx=canvas.getContext("2d"),image=ctx.createImageData(size,size),random=seeded(seed+19);
  for(let i=0;i<image.data.length;i+=4){const value=118+Math.floor(random()*20);image.data[i]=image.data[i+1]=image.data[i+2]=value;image.data[i+3]=255}
  ctx.putImageData(image,0,0);const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(8,8);texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return texture;
}

function createBacksplash(renderer){
  const canvas=document.createElement("canvas");canvas.width=512;canvas.height=256;const ctx=canvas.getContext("2d");
  ctx.fillStyle="#b7b1a8";ctx.fillRect(0,0,512,256);
  for(let row=0;row<8;row++)for(let col=-1;col<9;col++){
    const x=col*68+(row%2?34:0),y=row*32,shade=170+((row*17+col*11)%18);
    ctx.fillStyle=`rgb(${shade},${shade-3},${shade-8})`;ctx.fillRect(x+2,y+2,64,28);
    ctx.strokeStyle="rgba(82,78,72,.45)";ctx.strokeRect(x+2,y+2,64,28);
  }
  const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(2.2,1.6);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return texture;
}

function createExteriorView(renderer){
  const canvas=document.createElement("canvas");canvas.width=1024;canvas.height=512;const ctx=canvas.getContext("2d");
  const sky=ctx.createLinearGradient(0,0,0,330);sky.addColorStop(0,"#b9d9e8");sky.addColorStop(1,"#edf1e8");ctx.fillStyle=sky;ctx.fillRect(0,0,1024,512);
  ctx.fillStyle="#80926c";ctx.fillRect(0,330,1024,182);ctx.fillStyle="#d8d2c3";ctx.fillRect(80,250,380,170);ctx.fillRect(620,285,320,135);
  ctx.fillStyle="#9b5d45";ctx.beginPath();ctx.moveTo(45,250);ctx.lineTo(275,145);ctx.lineTo(500,250);ctx.fill();ctx.beginPath();ctx.moveTo(580,285);ctx.lineTo(780,205);ctx.lineTo(980,285);ctx.fill();
  ctx.fillStyle="#70847a";for(const [x,y] of [[135,290],[245,290],[350,290],[680,320],[810,320]])ctx.fillRect(x,y,58,78);
  ctx.fillStyle="rgba(53,86,48,.78)";for(let i=0;i<22;i++){const x=(i*83)%1040,r=30+(i%4)*8;ctx.beginPath();ctx.arc(x,365+(i%3)*18,r,0,Math.PI*2);ctx.fill()}
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return texture;
}

export function createMaterials(renderer,seed){
  const floorMap=createFloorTexture(seed,renderer),surfaceNoise=createSurfaceNoise(seed,renderer),backsplashMap=createBacksplash(renderer),exteriorMap=createExteriorView(renderer);
  return {
    floor:new THREE.MeshStandardMaterial({map:floorMap,color:0xffffff,roughness:.46,metalness:0}),
    wall:new THREE.MeshStandardMaterial({color:0xe5e2d8,roughness:.92,metalness:0,bumpMap:surfaceNoise,bumpScale:.0015}),
    ceiling:new THREE.MeshStandardMaterial({color:0xefeee8,roughness:.97,metalness:0,bumpMap:surfaceNoise,bumpScale:.002,emissive:0x272721,emissiveIntensity:.38,side:THREE.DoubleSide}),
    trim:new THREE.MeshStandardMaterial({color:0xf5f3ec,roughness:.68,metalness:0}),
    glass:new THREE.MeshStandardMaterial({color:0xc8e5e8,roughness:.18,metalness:.05,transparent:true,opacity:.38,side:THREE.DoubleSide}),
    exterior:new THREE.MeshBasicMaterial({map:exteriorMap,color:0xffffff,side:THREE.DoubleSide}),
    cabinet:new THREE.MeshStandardMaterial({color:0x61341f,roughness:.55}),
    counter:new THREE.MeshStandardMaterial({color:0xb39b72,roughness:.66}),
    backsplash:new THREE.MeshStandardMaterial({map:backsplashMap,color:0xffffff,roughness:.58}),
    stainless:new THREE.MeshStandardMaterial({color:0xaeb3b0,roughness:.28,metalness:.82}),
    blackGlass:new THREE.MeshStandardMaterial({color:0x090b0b,roughness:.14,metalness:.38}),
    dark:new THREE.MeshStandardMaterial({color:0x171a18,roughness:.4,metalness:.2}),
    metal:new THREE.MeshStandardMaterial({color:0xc8c9c5,roughness:.32,metalness:.7})
  };
}
