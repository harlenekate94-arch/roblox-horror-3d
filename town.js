import * as THREE from 'three';
import {Reflector} from 'addons/objects/Reflector.js';

export default function({scene,camera,renderer,boy,key,floor,add,group,mat}){
floor.visible = false;
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));

// Place him on the sidewalk, facing the street (model unchanged)
const stand = group(scene);
stand.add(boy);
stand.rotation.y = Math.PI-0.25;

const unit = new THREE.BoxGeometry(1,1,1);
function cube(p,w,h,d,m,x,y,z,shadow=true){
  const o = add(p,unit,m,x,y,z);
  o.scale.set(w,h,d); o.castShadow = shadow; return o;
}
const road = mat(0x2c2b31,0.95), walk = mat(0x8b8790,0.9), grass = mat(0x34452f,1);
const paint = mat(0xd8d2c0), wood = mat(0x5a4032), dark = mat(0x25252c,0.6);
const white = mat(0xd9d4cc), leaf = mat(0x2f4a36,1), far = mat(0x302a45,1);
const glow = c => new THREE.MeshStandardMaterial({color:0x222222,emissive:c});
const windowGlow = glow(0xffb45a), lamp = glow(0xffd9a0), sign = glow(0x55ddcc);

// Ground, road, sidewalks
cube(scene,200,0.2,200,grass,0,-0.3,0,false);
cube(scene,120,0.2,9,road,0,-0.2,-7,false);
for(const z of [0,-13.8]) cube(scene,120,0.25,4.8,walk,0,-0.125,z,false);
for(let x=-58;x<60;x+=5) cube(scene,2.2,0.02,0.2,paint,x,-0.09,-7,false);

// Houses
const roofGeo = new THREE.ConeGeometry(0.72,1,4);
roofGeo.rotateY(Math.PI/4);
function house(x,z,turn,w,h,wall,roof,style){
  const g = group(scene,x,0,z); g.rotation.y = turn;
  const wm = mat(wall), rm = mat(roof);
  cube(g,w,h,6,wm,0,h/2,0);
  if(style===2) cube(g,w+0.6,0.5,6.6,rm,0,h+0.25,0);
  else add(g,roofGeo,rm,0,h+1.4,0).scale.set(w+0.8,2.8,6.8);
  cube(g,1.8,3.8,0.15,wood,style?-w/4:0,1.9,3.05);
  const wx = style ? [w/4] : [-w/3,w/3];
  for(const px of wx) for(const py of h>7?[2.6,6]:[2.8]){
    cube(g,2,1.7,0.1,white,px,py,3.04,false);
    cube(g,1.7,1.4,0.1,Math.random()<0.6?windowGlow:dark,px,py,3.08,false);
    cube(g,0.1,1.4,0.1,white,px,py,3.14,false);
  }
  if(style===1){
    cube(g,w,0.25,2,rm,0,4.3,4);
    for(const s of [-1,1]) cube(g,0.25,4.3,0.25,white,s*(w/2-0.3),2.15,4.8);
  } else cube(g,0.9,2.4,0.9,wood,w/4,h+1.8,-1);
}
house(-24,-22,0,10,8,0x8c6f7d,0x3b2b3a,0);
house(-11,-22,0,9,5,0x6f8190,0x532f2f,1);
house(2,-23,0,8,8,0xb5a58c,0x2c3447,2);
house(26,-22,0,10,6,0x7b8a6d,0x3a2b25,1);
house(-17,13,Math.PI,9,6,0x9a7a68,0x2f2a3a,0);
house(-2,15,Math.PI,10,8,0x74758f,0x45262c,1);
house(14,13,Math.PI,9,5,0xa89a9a,0x26333a,2);

// Fences
for(const z of [-17,4]) for(let x=-30;x<=30;x+=0.8){
  if(z<0 && x>5 && x<19) continue;
  if(Math.abs(x%10)<1.5) continue;
  cube(scene,0.18,1.4,0.12,white,x,0.7,z,false);
  cube(scene,0.8,0.12,0.08,white,x,1,z,false);
}

// Trees
const ball = new THREE.IcosahedronGeometry(1,1);
for(const [x,z] of [[-31,-17],[-17,-19],[-4,-19],[19,-20],[33,-18],[-10,7],[7,8],[23,7]]){
  cube(scene,0.6,4,0.6,wood,x,2,z);
  add(scene,ball,leaf,x,5,z).scale.setScalar(2.1);
  add(scene,ball,leaf,x+0.9,6.2,z).scale.setScalar(1.4);
}

// Streetlights
const pool = new THREE.MeshBasicMaterial({color:0xffc477,transparent:true,opacity:0,depthWrite:false});
const circle = new THREE.CircleGeometry(2.8,24);
circle.rotateX(-Math.PI/2);
for(const x of [-24,-8,8,24]){
  cube(scene,0.22,8,0.22,dark,x,4,-1.9);
  cube(scene,0.18,0.18,1.8,dark,x,8,-2.7);
  cube(scene,0.7,0.25,0.9,lamp,x,7.85,-3.6,false);
  add(scene,circle,pool,x,0.02,-3.6).castShadow = false;
}
const lights = [-8,8].map(x=>{
  const l = new THREE.PointLight(0xffb866,0,20,1.6);
  l.position.set(x,7.5,-3.4); scene.add(l); return l;
});

// Electric poles and wires
const wire = new THREE.LineBasicMaterial({color:0x111116});
for(let x=-32;x<=32;x+=16){
  cube(scene,0.3,11,0.3,wood,x,5.5,-15.6);
  cube(scene,0.2,0.2,2,wood,x,10.4,-15.6);
  for(const dz of [-0.8,0.8]){
    const pts = [[x,10.5],[x+8,9.8],[x+16,10.5]]
      .map(p=>new THREE.Vector3(p[0],p[1],-15.6+dz));
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),wire));
  }
}

// Convenience store with mirror-like windows
const store = group(scene,12,0,-21);
cube(store,12,6,6,mat(0x4a5568),0,3,0);
cube(store,12.4,0.4,7,dark,0,5.9,0.4);
cube(store,8,0.8,0.2,sign,0,5,3.15,false);
for(const x of [-3.6,3.6]){
  const glass = new Reflector(new THREE.PlaneGeometry(3.8,3.6),
    {textureWidth:512,textureHeight:512,color:0x8a93a8});
  glass.position.set(x,2.3,3.03); store.add(glass);
  cube(store,4,0.15,0.15,white,x,4.15,3.08,false);
  cube(store,4,0.3,0.15,white,x,0.4,3.08,false);
}
cube(store,2.2,3.8,0.15,dark,0,1.9,3.05);

// Distant buildings
for(let i=0;i<22;i++){
  const x = -66+i*6, h = 8+(i*7)%13;
  for(const z of [-48,42]){
    cube(scene,5,h,5,far,x,h/2,z,false);
    cube(scene,0.7,0.9,0.1,windowGlow,x,h-2,z+(z<0?2.55:-2.55),false);
  }
}

// Sky
const sky = new THREE.ShaderMaterial({
  side:THREE.BackSide, fog:false,
  uniforms:{top:{value:new THREE.Color()},low:{value:new THREE.Color()}},
  vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 top;uniform vec3 low;varying float h;void main(){gl_FragColor=vec4(mix(low,top,smoothstep(0.0,0.5,h)),1.0);\n#include <colorspace_fragment>\n}'
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(150,24,12),sky));

// Shadows
key.position.set(-14,18,10);
Object.assign(key.shadow.camera,{left:-25,right:25,top:25,bottom:-25,far:80});
key.shadow.camera.updateProjectionMatrix();

// Cameras and exploring
const views = [
  ['Story',[3,6.5,11],[-0.5,3,-8]],
  ['Face',[-2,4,-9],[0,3.3,0]],
  ['Store',[9,4,-5],[12,3,-21]],
  ['Town',[-30,19,17],[2,2,-12]]
];
let view = 0, exploring = false, night = true, mix = 0, last = null;
const eye = new THREE.Vector3();
let yaw = 0;
function setView(){
  const [,p,t] = views[view];
  camera.fov = 55; camera.far = 300;
  camera.position.set(...p); camera.lookAt(...t);
  camera.updateProjectionMatrix();
}
setView();
addEventListener('resize',setView);

const el = renderer.domElement;
const swipe = [el.onpointerdown,el.onpointermove,el.onpointerup];
function explore(on){
  exploring = on;
  if(!on){
    [el.onpointerdown,el.onpointermove,el.onpointerup] = swipe;
    el.onpointercancel = swipe[2];
    return setView();
  }
  camera.getWorldDirection(eye);
  yaw = Math.atan2(-eye.x,-eye.z);
  camera.position.y = 4.5;
  camera.rotation.set(-0.05,yaw,0,'YXZ');
  el.onpointerdown = e => last = [e.clientX,e.clientY];
  el.onpointermove = e => {
    if(!last) return;
    yaw += (e.clientX-last[0])*0.006;
    const step = (last[1]-e.clientY)*0.06;
    camera.position.x -= Math.sin(yaw)*step;
    camera.position.z -= Math.cos(yaw)*step;
    camera.rotation.set(-0.05,yaw,0,'YXZ');
    last = [e.clientX,e.clientY];
  };
  el.onpointerup = el.onpointercancel = () => last = null;
}

const bar = document.createElement('div');
bar.style.cssText = 'position:fixed;top:10px;width:100%;display:flex;gap:8px;justify-content:center';
document.body.appendChild(bar);
function button(text,fn){
  const b = document.createElement('button');
  b.textContent = text; b.onclick = () => fn(b); bar.appendChild(b);
}
button('Camera',()=>{ view = (view+1)%views.length; explore(false); });
button('Explore',b=>{ explore(!exploring); b.textContent = exploring?'Stop':'Explore'; });
button('Sky',()=>night = !night);

// Sunset to night (about 30 seconds)
const C = c => new THREE.Color(c);
const day = [C(0x4b3b86),C(0xff8fab),C(0x9a6a92),C(0xffb08a)];
const dusk = [C(0x070a1c),C(0x2b2450),C(0x1d1c36),C(0x9fb4ff)];
let before = performance.now();
(function tick(now){
  const dt = Math.min((now-before)/1000,0.05); before = now;
  mix = THREE.MathUtils.clamp(mix+(night?dt:-dt)/30,0,1);
  sky.uniforms.top.value.lerpColors(day[0],dusk[0],mix);
  sky.uniforms.low.value.lerpColors(day[1],dusk[1],mix);
  scene.fog.color.lerpColors(day[2],dusk[2],mix);
  scene.fog.near = 22; scene.fog.far = 95;
  scene.background = scene.fog.color;
  key.color.lerpColors(day[3],dusk[3],mix);
  key.intensity = 2.8-mix*1.2;
  windowGlow.emissiveIntensity = 0.2+mix*1.3;
  lamp.emissiveIntensity = 0.1+mix*2.5;
  lights.forEach(l=>l.intensity = mix*45);
  pool.opacity = mix*0.16;
  requestAnimationFrame(tick);
})(before);
}
