import * as THREE from 'three';

export default function({scene,camera,renderer,boy}){
const stand = boy.parent;
const head = boy.children[0].children.find(c=>c.isGroup && Math.abs(c.position.y-4.02)<0.1);
const V = (x,y,z) => new THREE.Vector3(x,y,z);

const followers = [], lamps = [], halos = [], mats = new Set();
scene.traverse(o=>{
  if((o.isPointLight && (o.distance===9||o.distance===7)) ||
     o.geometry?.parameters?.width===2.6 && o.geometry.parameters.height===2)
    followers.push([o,o.position.clone()]);
  if(o.isPointLight && o.distance===20) lamps.push(o);
  if(o.isSprite && o.material.color.getHex()===0xffd090) halos.push(o.material);
  if(o.material?.emissive?.getHex()===0xffd9a0) mats.add(o.material);
});

// time, x, z
  const path = [[0,-1,0],[2,3,-1],[7,3,-11],[10,3,-11],[13,8.9,-13],[40,8.9,-13]];
function where(t){
  let i = 0;
  while(i<path.length-2 && t>path[i+1][0]) i++;
  const [a,x1,z1] = path[i], [b,x2,z2] = path[i+1];
  const k = THREE.MathUtils.clamp((t-a)/(b-a),0,1);
  return {p:V(x1+(x2-x1)*k,0,z1+(z2-z1)*k), dx:x2-x1, dz:z2-z1};
}

const press = m => document.querySelector(`[data-m="${m}"]`).click();
const end = document.createElement('div');
end.style.cssText = 'position:fixed;inset:0;background:#000;color:#e8dfe8;display:flex;align-items:center;justify-content:center;text-align:center;padding:30px;font:22px serif;opacity:0;pointer-events:none';
end.textContent = 'IN THIS TOWN, NO ONE LOOKS AT THE MIRROR BUT ME.';
document.body.appendChild(end);

let playing = false, start = 0, t = 0, heading = 0, walking = false, last = 0;
const show = v => new Set([...document.querySelectorAll('button')].map(b=>b.parentNode))
  .forEach(d=>d.style.visibility = v?'visible':'hidden');

function stop(){
  playing = false; end.style.opacity = 0; press('idle'); show(true);
  stand.position.set(0,0,0); stand.rotation.y = Math.PI-0.25;
  followers.forEach(([o,p])=>o.position.copy(p));
  dispatchEvent(new Event('resize'));
}
function play(){
  [...document.querySelectorAll('button')].find(b=>b.textContent==='Stop')?.click();
  playing = true; start = last = performance.now();
  heading = Math.PI/2; walking = false; show(false);
}

function update(){
  const now = performance.now(), dt = Math.min((now-last)/1000,0.05);
  last = now; t = (now-start)/1000;
  const {p,dx,dz} = where(t);
  const move = t<7 || (t>10 && t<13);
  if(move!==walking){ walking = move; press(move?'walk':'idle'); }
  let want = move ? Math.atan2(dx,dz)
    : t<10 ? Math.atan2(1.5,-1.5)   // reads the notice
    : t<18 ? Math.PI                // faces the window
    : 0.3;                          // turns away
  const turn = Math.atan2(Math.sin(want-heading),Math.cos(want-heading));
  heading += turn*Math.min(1,dt*(t>18?2.2:6));
  stand.position.copy(p);
  stand.rotation.y = heading-boy.rotation.y;
  followers.forEach(([o,base])=>o.position.copy(base).add(p));

  let pos, look;
  if(t<7){ pos = p.clone().add(V(-3.5,4.2,8)); look = p.clone().add(V(0,3,-2)); }
  else if(t<10){ pos = V(5,3.2,-4.5); look = V(3.8,3,-12); }
  else if(t<13){ pos = p.clone().add(V(-1,3.8,8)); look = p.clone().add(V(0.5,3,-2)); }
  else {
    const k = THREE.MathUtils.smoothstep(t,13,25);
    pos = V(5.6,1.8,-10-k*0.5); look = V(9.2,3.2,-16);,-10-k*0.5); look = V(8.6,3.2,-16);
  }
  camera.fov = t>13 ? 70 : 60; camera.position.copy(pos); camera.lookAt(look);
  camera.updateProjectionMatrix();
  stand.updateMatrixWorld(true);
  end.style.opacity = THREE.MathUtils.smoothstep(t,25,27);
}

const draw = renderer.render.bind(renderer);
renderer.render = (s,c)=>{
  if(!playing) return draw(s,c);
  if(c!==camera){
    // Mirror pass: after he turns away, the reflection keeps staring
    if(t<18) return draw(s,c);
    const a = stand.rotation.y, h = head.rotation.clone();
    stand.rotation.y = Math.PI-boy.rotation.y;
    head.rotation.set(0.1,0,t>22?0.28:0);   // slow head tilt
    stand.updateMatrixWorld(true);
    draw(s,c);
    stand.rotation.y = a; head.rotation.copy(h);
    stand.updateMatrixWorld(true);
    return;
  }
  update();
  const f = t<10 ? 1 : t<13 ? (Math.sin(t*41)+Math.sin(t*17)>0.3?1:0.05) : 0.35;
  const saved = [];
  const dim = (o,key)=>{ saved.push([o,key,o[key]]); o[key] *= f; };
  lamps.forEach(l=>dim(l,'intensity'));
  halos.forEach(m=>dim(m,'opacity'));
  mats.forEach(m=>dim(m,'emissiveIntensity'));
  draw(s,c);
  saved.forEach(([o,key,v])=>o[key] = v);
};

const bar = document.createElement('div');
bar.style.cssText = 'position:fixed;top:134px;width:100%;display:flex;justify-content:center';
const b = document.createElement('button');
b.textContent = '▶ Play Horror'; b.onclick = play;
bar.appendChild(b); document.body.appendChild(bar);
renderer.domElement.addEventListener('pointerdown',()=>{ if(playing && t>1) stop(); });
}
