import * as THREE from 'three';

export default function({scene,camera,renderer,key,add,group,mat}){
const unit = new THREE.BoxGeometry(1,1,1);
function cube(p,w,h,d,m,x,y,z){
  const o = add(p,unit,m,x,y,z);
  o.scale.set(w,h,d); o.castShadow = false; return o;
}
const trim = mat(0xcfc6d6), dark = mat(0x23222a,0.5), wood = mat(0x4a3328);
const brass = mat(0xc9a35b,0.3), red = mat(0x8f3b55), stone = mat(0x77727e);
const yellow = mat(0xc9a84a), stripe = mat(0xd8d2dc);
const porch = new THREE.MeshStandardMaterial({color:0x332211,emissive:0xffc070});

function text(lines,w,h,bg,fg,x,y,z){
  const c = document.createElement('canvas');
  c.width = 512; c.height = Math.round(512*h/w);
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0,0,c.width,c.height);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `bold ${Math.min(70,c.height/lines.length*0.65)}px sans-serif`;
  lines.forEach((l,i)=>g.fillText(l,256,c.height*(i+0.5)/lines.length,490));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const o = add(scene,new THREE.PlaneGeometry(w,h),
    new THREE.MeshBasicMaterial({map:t}),x,y,z);
  o.castShadow = false; return o;
}

// House details (same positions as the existing houses)
[[-24,-22,0,10,8,0],[-11,-22,0,9,5,1],[2,-23,0,8,8,2],[26,-22,0,10,6,1],
 [-17,13,Math.PI,9,6,0],[-2,15,Math.PI,10,8,1],[14,13,Math.PI,9,5,2]]
.forEach(([x,z,turn,w,h,style])=>{
  const g = group(scene,x,0,z); g.rotation.y = turn;
  const door = style ? -w/4 : 0;
  for(const s of [-1,1]) cube(g,0.2,4,0.2,trim,door+s,2,3.12);
  cube(g,2.3,0.22,0.25,trim,door,4,3.12);
  cube(g,0.18,0.18,0.12,brass,door+0.55,1.9,3.2);
  cube(g,2.6,0.25,1,stone,door,0.12,3.6);
  cube(g,0.28,0.4,0.25,porch,door+1.35,3.2,3.2);
  cube(g,1.8,0.03,4,stone,door,0.02,5.8);
  cube(g,w+0.2,0.25,6.2,trim,0,h,0);
  cube(g,w+0.15,0.5,6.15,stone,0,0.25,0);
  for(const px of style?[w/4]:[-w/3,w/3]) for(const py of h>7?[2.6,6]:[2.8]){
    cube(g,2.3,0.18,0.35,trim,px,py-0.95,3.15);
    cube(g,2.3,0.14,0.25,trim,px,py+0.95,3.12);
  }
  for(const s of [-1,1]){
    cube(g,0.12,1.5,1.5,trim,s*(w/2+0.02),2.8,0);
    cube(g,0.14,1.25,1.25,dark,s*(w/2+0.05),2.8,0);
  }
  cube(g,0.12,1.1,0.12,wood,door+1.7,0.55,7.4);
  cube(g,0.5,0.4,0.7,red,door+1.7,1.2,7.4);
});

// Convenience store (front at z = -18)
for(let i=0;i<14;i++)
  cube(scene,0.8,0.15,1.2,i%2?red:stripe,6.8+i*0.8,4.35,-17.5).rotation.x = 0.3;
text(['24 HOUR MART'],7.6,0.75,'#123b42','#bffcf2',12,5,-17.73);
text(['OPEN'],1.3,0.5,'#2a0f1c','#ff7aa8',12,3.2,-17.82);
cube(scene,0.08,3.6,0.08,trim,12,1.9,-17.86);
for(const s of [-1,1]) cube(scene,0.08,0.8,0.08,brass,12+s*0.3,1.9,-17.82);
cube(scene,1.3,2.8,0.9,red,18.7,1.4,-17.4);
text(['COLD','DRINKS'],1,1,'#dff6ff','#203050',18.7,1.9,-16.94);
cube(scene,2.6,0.2,0.8,wood,6.8,0.9,-15);
for(const s of [-1,1]) cube(scene,0.2,0.9,0.7,dark,6.8+s,0.45,-15);

// Signs
cube(scene,0.15,3.4,0.15,dark,-5,1.7,-13);
text(['MIRROR ST.'],2.6,0.6,'#1d4a3a','#ffffff',-5,3.6,-12.9);
cube(scene,0.15,2.6,0.15,wood,4.5,1.3,-12.6);
text(['NOTICE','COVER ALL MIRRORS','AFTER SUNSET'],2.8,1.7,'#e8dfc8','#5a1220',4.5,3,-12.5);

// Road markings, curbs, drains
for(let i=0;i<8;i++) cube(scene,3,0.02,0.6,stripe,3,-0.08,-3.1-i*1.11);
for(const z of [-3,-11]) cube(scene,120,0.02,0.12,yellow,0,-0.088,z);
cube(scene,0.4,0.02,3.8,stripe,6,-0.07,-4.8);
for(const z of [-2.45,-11.45]) cube(scene,120,0.12,0.2,trim,0,-0.04,z);
const hole = new THREE.CylinderGeometry(0.7,0.7,0.03,20);
for(const x of [-13,11,27]) add(scene,hole,dark,x,-0.085,-8.8);

// Soft glow texture
const c = document.createElement('canvas'); c.width = c.height = 64;
const g = c.getContext('2d');
const grad = g.createRadialGradient(32,32,0,32,32,32);
grad.addColorStop(0,'rgba(255,255,255,1)');
grad.addColorStop(1,'rgba(255,255,255,0)');
g.fillStyle = grad; g.fillRect(0,0,64,64);
const soft = new THREE.CanvasTexture(c);
function puff(color,sx,sy,x,y,z,additive=true){
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map:soft,color,transparent:true,
    depthWrite:false,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending}));
  s.scale.set(sx,sy,1); s.position.set(x,y,z); scene.add(s); return s;
}

// Lamp halos, light cones, window glow
const halos = [], cones = [], windows = [];
const coneMat = new THREE.MeshBasicMaterial({color:0xffc477,transparent:true,opacity:0,
  depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
const coneGeo = new THREE.ConeGeometry(2.6,7.7,24,1,true);
for(const x of [-24,-8,8,24]){
  halos.push(puff(0xffd090,3,3,x,7.8,-3.6));
  const o = new THREE.Mesh(coneGeo,coneMat); o.position.set(x,3.9,-3.6);
  scene.add(o); cones.push(o);
}
let lampMat;
scene.updateMatrixWorld(true);
const found = [];
scene.traverse(o=>{
  const hex = o.material?.emissive?.getHex();
  if(hex===0xffd9a0) lampMat = o.material;
  if(hex===0xffb45a) found.push(o.getWorldPosition(new THREE.Vector3()));
});
for(const p of found) if(Math.abs(p.z)<30)
  windows.push(puff(0xff9a45,3.6,3,p.x,p.y,p.z+(p.z<0?0.3:-0.3)));

// Ground mist
const mist = [];
for(let i=0;i<14;i++)
  mist.push(puff(0x9a86b8,14,2.6,-40+i*6,0.9,-4-(i*5)%14,false));

// Make him stand out (light and shadow only, model unchanged)
const fill = new THREE.PointLight(0xc8d4ff,14,9,1.5);
fill.position.set(-2,5,-3.5); scene.add(fill);
const rim = new THREE.PointLight(0xff7aa8,12,7,1.5);
rim.position.set(2,4.5,2); scene.add(rim);
const blob = new THREE.Mesh(new THREE.PlaneGeometry(2.6,2),
  new THREE.MeshBasicMaterial({map:soft,color:0x000000,transparent:true,opacity:0.7,depthWrite:false}));
blob.rotation.x = -Math.PI/2; blob.position.y = 0.04; scene.add(blob);
Object.assign(key.shadow.camera,{left:-18,right:18,top:18,bottom:-18});
key.shadow.camera.updateProjectionMatrix();

// Cinematic camera and recording mode
let cine = false, start = 0;
const main = [...document.querySelectorAll('button')];
const find = name => main.find(b=>b.textContent===name);
for(const n of ['Camera','Explore']) find(n).addEventListener('click',()=>cine=false);
const bar = document.createElement('div');
bar.style.cssText = 'position:fixed;top:72px;width:100%;display:flex;gap:8px;justify-content:center';
document.body.appendChild(bar);
function button(name,fn){
  const b = document.createElement('button');
  b.textContent = name; b.onclick = fn; bar.appendChild(b);
}
button('Cinema',()=>{
  const stop = find('Stop'); if(stop) stop.click();
  cine = true; start = performance.now();
});
let hidden = false;
function ui(show){
  hidden = !show;
  new Set([...document.querySelectorAll('button')].map(b=>b.parentNode))
    .forEach(d=>d.style.visibility = show?'visible':'hidden');
}
button('Hide UI',()=>ui(false));
renderer.domElement.addEventListener('pointerdown',()=>{ if(hidden) ui(true); });

(function tick(now){
  const mix = lampMat ? THREE.MathUtils.clamp((lampMat.emissiveIntensity-0.1)/2.5,0,1) : 1;
  scene.fog.near = 14; scene.fog.far = 82;
  halos.forEach(h=>h.material.opacity = 0.15+mix*0.75);
  windows.forEach(w=>w.material.opacity = 0.08+mix*0.3);
  coneMat.opacity = mix*0.07;
  porch.emissiveIntensity = 0.3+mix*1.5;
  mist.forEach((m,i)=>{
    m.material.opacity = 0.14;
    m.position.x = ((i*6+now*0.0004)%84)-42;
  });
  if(cine){
    const k = Math.min((now-start)/12000,1), e = k*k*(3-2*k);
    camera.fov = 45; camera.updateProjectionMatrix();
    camera.position.set(-7+e*1.5,2.6+e*0.4,-11.5+e*1.5);
    camera.lookAt(0,3.3,0);
  }
  requestAnimationFrame(tick);
})(performance.now());
}
