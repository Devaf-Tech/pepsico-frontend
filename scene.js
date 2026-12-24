import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const host=document.querySelector('#scene');
const names=['Pepsi Original','Diet Pepsi','Pepsi Zero Sugar'];
const colors=['#0046be','#c51c39','#171717'];
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(36,1,.1,100);
camera.position.set(0,0,13);
const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
host.append(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0xaaaaaa,3));
const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(-3,4,8);scene.add(key);
const fill=new THREE.DirectionalLight(0xffffff,1.8);fill.position.set(4,0,6);scene.add(fill);
const envCanvas=document.createElement('canvas');envCanvas.width=1024;envCanvas.height=512;const ec=envCanvas.getContext('2d');ec.fillStyle='#777';ec.fillRect(0,0,1024,512);ec.fillStyle='#fff';ec.fillRect(90,20,110,460);ec.fillRect(610,30,160,450);ec.fillStyle='#bbb';ec.fillRect(0,0,1024,70);const env=new THREE.CanvasTexture(envCanvas);env.mapping=THREE.EquirectangularReflectionMapping;env.colorSpace=THREE.SRGBColorSpace;scene.environment=env;
for(const [x,y,z,p] of [[-5,5,5,65],[5,2,2,45],[0,5,-4,80]]){const l=new THREE.PointLight(0xffffff,p);l.position.set(x,y,z);scene.add(l);}
const metal=new THREE.MeshStandardMaterial({color:0xbfc4cc,metalness:.75,roughness:.27});
const profile=[[0,-1.55],[.62,-1.55],[.72,-1.48],[.76,-1.35],[.76,1.25],[.69,1.43],[.63,1.49],[0,1.49]].map(([x,y])=>new THREE.Vector2(x,y));
const cans=colors.map((color,i)=>{
 const g=new THREE.Group(), c=document.createElement('canvas');c.width=1024;c.height=1024;
 const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,1024,1024);
 for(const x of [256,768]){
 ctx.fillStyle='white';ctx.beginPath();ctx.arc(x,370,145,0,Math.PI*2);ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(x,370,132,0,Math.PI*2);ctx.clip();ctx.fillStyle='#ed1835';ctx.fillRect(x-140,230,280,130);ctx.fillStyle='#0046be';ctx.fillRect(x-140,390,280,120);ctx.restore();
 ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 92px Arial';ctx.fillText('PEPSI',x,610);ctx.font='bold 35px Arial';ctx.fillText(['ORIGINAL','DIET','ZERO SUGAR'][i],x,670);}
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=renderer.capabilities.getMaxAnisotropy();
 const logo=new Image();logo.onload=()=>{for(const x of [256,768]){ctx.fillStyle=color;ctx.fillRect(x-180,190,360,360);ctx.drawImage(logo,x-145,225,290,290);}map.needsUpdate=true;};logo.src='img/logo.png';
 g.add(new THREE.Mesh(new THREE.LatheGeometry(profile,64),new THREE.MeshStandardMaterial({map,metalness:.25,roughness:.29})));
 for(const y of [-1.48,1.48]){const rim=new THREE.Mesh(new THREE.TorusGeometry(.64,.045,12,64),metal);rim.rotation.x=Math.PI/2;rim.position.y=y;g.add(rim);}
 const tab=new THREE.Mesh(new THREE.TorusGeometry(.17,.045,12,32),metal);tab.rotation.x=Math.PI/2;tab.scale.y=1.5;tab.position.set(0,1.54,.12);g.add(tab);scene.add(g);return g;
});
let active=0, angle=0, start=null,lastWheel=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function select(i){active=(i+3)%3;document.querySelector('#flavour').textContent=names[active];document.querySelector('.experience').style.setProperty('--glow',colors[active]);document.querySelectorAll('[data-slide]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===active))); }
document.querySelectorAll('[data-slide]').forEach(b=>b.addEventListener('click',()=>select(Number(b.dataset.slide))));
document.querySelector('#prev').onclick=()=>select(active-1);document.querySelector('#next').onclick=()=>select(active+1);
host.addEventListener('pointerdown',e=>{start=e.clientX;host.setPointerCapture(e.pointerId)});
host.addEventListener('pointerup',e=>{if(start!==null&&Math.abs(e.clientX-start)>35)select(active+(e.clientX<start?1:-1));start=null});
host.addEventListener('pointercancel',()=>start=null);
host.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)+Math.abs(e.deltaX)>20&&performance.now()-lastWheel>550){lastWheel=performance.now();select(active+(e.deltaY+e.deltaX>0?1:-1));}},{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='ArrowRight')select(active+1);if(e.key==='ArrowLeft')select(active-1)});
function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.position.z=w<600?16:13;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(host);resize();select(0);
renderer.setAnimationLoop(t=>{const f=reduced?1:.075;angle+=reduced?0:.009;cans.forEach((g,i)=>{const d=((i-active+4)%3)-1;const spacing=camera.aspect<1?2.2:3.3;g.position.x=THREE.MathUtils.lerp(g.position.x,d*spacing,f);g.position.z=THREE.MathUtils.lerp(g.position.z,d===0?1:-2,f);g.position.y=reduced?0:Math.sin(t*.0015+i)*.12;g.rotation.z=THREE.MathUtils.lerp(g.rotation.z,d===0?.18:-.12*d,f);g.rotation.y=d===0?Math.sin(angle)*.48: d*.45;const s=d===0?1.2:.85;g.scale.lerp(new THREE.Vector3(s,s,s),f);});renderer.render(scene,camera);});
document.querySelector('#fallback').hidden=true;
