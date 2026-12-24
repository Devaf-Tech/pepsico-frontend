import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const host=document.querySelector('#scene');
const names=['Pepsi Original','Diet Pepsi','Pepsi Zero Sugar'];
const colors=['#0046be','#b71932','#171717'];
const assets=['img/pepsi001.png','img/pepsi002.png','img/pepsi003.png'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let selected=0, renderer;
try { renderer=new THREE.WebGLRenderer({alpha:true,antialias:true}); } catch(e) { console.warn('WebGL unavailable',e); }
const buttons=[...document.querySelectorAll('[data-product]')];
const title=document.querySelector('#product-name');
const fallback=document.querySelector('#fallback');
function select(index){
 selected=(index+3)%3;
 title.textContent=names[selected];
 fallback.src=assets[selected]; fallback.alt=names[selected]+' can';
 document.documentElement.style.setProperty('--glow',colors[selected]);
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
}
buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
document.querySelector('#prev').addEventListener('click',()=>select(selected-1));
document.querySelector('#next').addEventListener('click',()=>select(selected+1));
host.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(selected+(e.key==='ArrowRight'?1:-1));}});
if(renderer){
 const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(36,1,.1,100);
 camera.position.set(0,0,10);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75)); host.append(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xffffff,0x151526,2));
 for(const [x,y,z,p] of [[-4,5,4,35],[4,2,2,25],[0,-3,-4,40]]){const l=new THREE.PointLight(0xffffff,p);l.position.set(x,y,z);scene.add(l);}
 const metal=new THREE.MeshStandardMaterial({color:0xc9d1da,metalness:.8,roughness:.27});
 const profile=[[0,-1.23],[.46,-1.23],[.53,-1.15],[.59,-1.03],[.59,1.03],[.53,1.15],[.46,1.23],[0,1.23]].map(p=>new THREE.Vector2(...p));
 const bodyGeometry=new THREE.LatheGeometry(profile,64);
 const loader=new THREE.TextureLoader();
 const cans=colors.map((color,i)=>{
 const group=new THREE.Group();
 group.add(new THREE.Mesh(bodyGeometry,new THREE.MeshStandardMaterial({color,metalness:.45,roughness:.35})));
 for(const y of [-1.22,1.22]){const rim=new THREE.Mesh(new THREE.TorusGeometry(.47,.035,12,64),metal);rim.rotation.x=Math.PI/2;rim.position.y=y;group.add(rim);}
 // Existing product PNG is a front-facing reference, not a production UV label.
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,1024,512);ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 92px Arial';ctx.fillText('PEPSI',768,270);ctx.font='bold 30px Arial';ctx.fillText(names[i].toUpperCase(),768,320);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const label=new THREE.Mesh(new THREE.CylinderGeometry(.593,.593,2.06,64,1,true),new THREE.MeshStandardMaterial({map:texture,metalness:.25,roughness:.4}));group.add(label);
 scene.add(group);return group;
 });
 const platform=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.15,.15,64),metal);platform.position.y=-1.85;scene.add(platform);
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.position.z=w/h<1?13:10;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
 new ResizeObserver(resize).observe(host);resize();
 let start=null,rotation=0;
 host.addEventListener('pointerdown',e=>{start=e.clientX;host.setPointerCapture(e.pointerId);});
 host.addEventListener('pointermove',e=>{if(start!==null)rotation=(e.clientX-start)*.012;});
 host.addEventListener('pointerup',e=>{if(start!==null&&Math.abs(e.clientX-start)>70)select(selected+(e.clientX<start?1:-1));start=null;rotation=0;});
 host.addEventListener('pointercancel',()=>{start=null;rotation=0;});
 renderer.setAnimationLoop(time=>{
 const t=time*.001;
 cans.forEach((can,i)=>{const offset=(i-selected+4)%3-1;const active=offset===0;const k=reduced?1:.075;
 can.position.x+=(offset*2.35-can.position.x)*k;
 can.position.z+=((active?1:-.7)-can.position.z)*k;
 can.position.y=reduced?0:Math.sin(t*1.5+i)*.12;
 can.rotation.z+=((active?.16:-offset*.13)-can.rotation.z)*k;
 can.rotation.y+=((active?rotation:offset*.65)-can.rotation.y)*k;
 const s=active?1:.78;can.scale.lerp(new THREE.Vector3(s,s,s),k);
 });
 renderer.render(scene,camera);
 });
 fallback.hidden=true;
}
select(0);
