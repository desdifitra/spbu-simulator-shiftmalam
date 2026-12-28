import * as THREE from 'three';
import {scene,solids,buildWorld,loadModels,makeVehicle,sun} from './world.js';
const $=id=>document.getElementById(id),V=THREE.Vector3,rp=n=>'Rp'+Math.round(n).toLocaleString('id-ID');
const FUEL={Pertalite:10000,Pertamax:12500,Solar:6800}; // harga contoh
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
const cam=new THREE.PerspectiveCamera(70,1,.1,150);cam.rotation.order='YXZ';
buildWorld();
{const e=new THREE.Scene();e.background=new THREE.Color(0x18243f);for(const[x,c]of[[-6,0xfff0d0],[0,0xff5544],[6,0xffffff]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(4,2),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,6,0);m.rotation.x=Math.PI/2;e.add(m)}scene.environment=new THREE.PMREMGenerator(R).fromScene(e).texture}
const resize=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',resize);
function quality(q){R.setPixelRatio(Math.min(devicePixelRatio,[.8,1.25,2][q]));R.shadowMap.enabled=q>0;sun.castShadow=q>0;sun.shadow.mapSize.setScalar(q>1?2048:1024);sun.shadow.map?.dispose();sun.shadow.map=null;scene.traverse(o=>o.material&&(o.material.needsUpdate=true));resize();document.querySelectorAll('[data-q]').forEach(b=>b.style.opacity=b.dataset.q==q?1:.45)}
quality(1);
// suara sintetis
let ac,pumpGain,engGain;
function audio(){if(ac)return ac.resume();ac=new AudioContext();
 const loop=(type,f,vol)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.value=vol;o.connect(g).connect(ac.destination);o.start();return g};
 engGain=loop('sawtooth',48,0);pumpGain=loop('square',90,0);
 setInterval(()=>{if(running){beep(4300,.04,.012);setTimeout(()=>beep(4300,.04,.012),90)}},900)}
function beep(f,d=.15,v=.1){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}

const P=new V(0,1.65,7);let yaw=0,pitch=-.15,running=false,time,money,served,sat,n,cars,job,spawnT,holding=false,runHeld=false,joy=[0,0],keys={};
const hose=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:0x111111}));hose.frustumCulled=false;scene.add(hose);
const dot=new THREE.Mesh(new THREE.SphereGeometry(.1),new THREE.MeshBasicMaterial({color:0xffdd00,depthTest:false}));scene.add(dot);
function reset(){cars?.forEach(c=>scene.remove(c.m));cars=[];job=null;time=360;money=served=n=0;sat=100;spawnT=0;P.set(0,1.65,7);yaw=0;$('panel').hidden=true}
function spawn(){const lane=Math.random()<.5?0:1;if(cars.filter(c=>c.lane===lane&&!c.leave).length>2)return;
 const type=lane?(Math.random()<.35?'bus':'mobil'):(Math.random()<.6?'motor':'mobil'),m=makeVehicle(type);
 const fuel=type==='bus'?'Solar':Math.random()<.65?'Pertalite':'Pertamax';
 const nom={motor:[15000,20000,30000],mobil:[50000,100000,150000],bus:[150000,200000,300000]}[type][Math.random()*3|0];
 m.position.set(lane?6:-6,0,45);cars.push({m,lane,type,fuel,nom,pat:100,filled:0,step:0,leave:false})}
function tankPos(c){const[x,y,z]=c.m.userData.tank;return new V(c.m.position.x+(c.lane?-x:x),y,c.m.position.z+z)}
const nozzleHome=l=>new V(l?3.75:-3.75,1.3,0);
function target(){const near=(v,d=2.4)=>Math.hypot(P.x-v.x,P.z-v.z)<d;
 if(!job){const c=cars.find(c=>c.front&&near(c.m.position,c.m.userData.half+1.8));return c&&{c,text:'Tanya pesanan'}}
 const c=job;
 if(c.step===1&&near(nozzleHome(c.lane)))return{c,text:'Ambil nozzle '+c.fuel};
 if(c.step===2&&near(tankPos(c),2))return{c,text:'Pasang nozzle'};
 if(c.step===3&&near(tankPos(c),2.4))return{c,text:c.filled>=c.nom*.97?'Cabut nozzle (atau tahan untuk lanjut)':'Tahan untuk mengisi'};
 if(c.step===4&&near(nozzleHome(c.lane)))return{c,text:'Kembalikan nozzle'};
 if(c.step===5&&near(c.m.position,c.m.userData.half+1.8))return{c,text:'Terima pembayaran'};
 return{text:['','Ambil nozzle di pompa '+(c.lane+1),'Pasang di titik kuning','Kembali ke tangki','Kembalikan nozzle ke pompa '+(c.lane+1),'Tagih pelanggan'][c.step]}}
let pressAt=0,fillStart=0;
function press(){if(!running)return;holding=true;const t=target();if(!t?.c)return;const c=t.c;pressAt=performance.now();fillStart=c.filled;
 if(!job)return ask(c);
 if(c.step===1||c.step===2||c.step===4){c.step++;beep(500)}
 else if(c.step===5)pay(c)}
function release(){const c=job;if(running&&holding&&c?.step===3&&performance.now()-pressAt<250&&c.filled>=c.nom*.97&&target()?.c){c.filled=fillStart;c.step=4;beep(350)}holding=false}
function ask(c){holding=false;document.exitPointerLock?.();running=false;let f;const p=$('panel');p.hidden=false;
 const show=(title,opts,cb)=>{p.innerHTML=`<p>“${c.fuel}, ${rp(c.nom)}, Mas.”</p><b>${title}</b><br>`;for(const[label,v]of opts){const b=document.createElement('button');b.textContent=label;b.onclick=()=>cb(v);p.append(b)}};
 show('Pilih BBM',Object.keys(FUEL).map(k=>[k,k]),v=>{f=v;show('Pilih nominal',[15000,20000,30000,50000,100000,150000,200000,300000].map(x=>[rp(x),x]),x=>{
  if(f!==c.fuel||x!==c.nom){c.pat-=15;beep(150,.3);show('Pesanan salah. Ulangi',[['Ulangi',0]],()=>{p.hidden=true;running=true;ask(c)})}
  else{p.hidden=true;running=true;job=c;c.step=1;beep(700)}})})}
function pay(c){const err=Math.abs(c.filled-c.nom)/c.nom,score=Math.max(0,c.pat*.5+50-err*300);
 money+=c.nom-Math.max(0,c.filled-c.nom);served++;sat=(sat*n+score)/++n;c.leave=true;job=null;beep(880);setTimeout(()=>beep(1320,.3),120)}
function end(title){running=false;document.exitPointerLock?.();const p=$('panel');p.hidden=false;
 p.innerHTML=`<h2>${title}</h2><p>Dilayani ${served} • ${rp(money)} • Kepuasan ${sat|0}%</p>`;
 const add=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;p.append(b)};
 if(title==='Pause')add('Lanjut',()=>{p.hidden=true;running=true});
 add('Menu utama',()=>{p.hidden=true;$('hud').hidden=true;$('menu').hidden=false})}
// kontrol
$('start').onclick=()=>{audio();reset();running=true;$('menu').hidden=true;$('hud').hidden=false;document.documentElement.requestFullscreen?.().then(()=>screen.orientation.lock?.('landscape')).catch(()=>{})};
$('set').onclick=()=>$('pSet').hidden^=1;$('how').onclick=()=>$('pHow').hidden^=1;
document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>quality(+b.dataset.q));
$('pause').onclick=()=>running&&end('Pause');
const holdBtn=(el,down,up)=>{el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);down()};el.onpointerup=el.onpointercancel=up};
holdBtn($('act'),press,release);holdBtn($('run'),()=>runHeld=true,()=>runHeld=false);
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code==='KeyE'&&!e.repeat)press();if(e.code==='Escape'&&running)end('Pause')});
addEventListener('keyup',e=>{keys[e.code]=0;if(e.code==='KeyE')release()});
addEventListener('blur',()=>{keys={};holding=false});
const look=(dx,dy,k)=>{yaw-=dx*k;pitch=Math.max(-1.2,Math.min(1,pitch-dy*k))};
let lookId=null,lx,ly,joyId=null;
$('c').onpointerdown=e=>{if(e.pointerType==='mouse'){running&&$('c').requestPointerLock?.();return}lookId=e.pointerId;lx=e.clientX;ly=e.clientY};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){if(document.pointerLockElement)look(e.movementX,e.movementY,.0025);return}
 if(e.pointerId===lookId){look(e.clientX-lx,e.clientY-ly,.006);lx=e.clientX;ly=e.clientY}
 if(e.pointerId===joyId)moveJoy(e)});
const knob=$('joy').firstChild;
function moveJoy(e){const r=$('joy').getBoundingClientRect();let x=(e.clientX-r.x-55)/45,y=(e.clientY-r.y-55)/45;const l=Math.max(1,Math.hypot(x,y));joy=[x/l,y/l];knob.style.transform=`translate(${joy[0]*35}px,${joy[1]*35}px)`}
$('joy').onpointerdown=e=>{joyId=e.pointerId;moveJoy(e)};
const endPtr=e=>{if(e.pointerId===joyId){joyId=null;joy=[0,0];knob.style.transform=''}if(e.pointerId===lookId)lookId=null};
addEventListener('pointerup',endPtr);addEventListener('pointercancel',endPtr);

function update(dt){
 time-=dt;if(time<=0)return end('Shift selesai');
 if((spawnT-=dt)<0){spawn();spawnT=7+Math.random()*7}
 let ix=joy[0]+(keys.KeyD|0)-(keys.KeyA|0),iz=joy[1]+(keys.KeyS|0)-(keys.KeyW|0);const l=Math.max(1,Math.hypot(ix,iz)),sp=(runHeld||keys.ShiftLeft?6.5:3.5)*dt/l;
 const obs=solids.concat(cars.map(c=>[c.m.position.x,c.m.position.z,c.type==='motor'?.35:c.type==='bus'?1.25:1,c.m.userData.half]));
 const free=(x,z)=>Math.abs(x)<16&&Math.abs(z)<22&&!obs.some(o=>Math.abs(x-o[0])<o[2]+.3&&Math.abs(z-o[1])<o[3]+.3);
 const nx=P.x+(ix*Math.cos(yaw)+iz*Math.sin(yaw))*sp,nz=P.z+(iz*Math.cos(yaw)-ix*Math.sin(yaw))*sp,stuck=!free(P.x,P.z);
 if(stuck||free(nx,P.z))P.x=nx;if(stuck||free(P.x,nz))P.z=nz;
 let engine=0;
 for(const lane of[0,1]){let limit=null;
  for(const c of cars.filter(c=>c.lane===lane)){const z=c.m.position.z,h=c.m.userData.half;
   const stop=c.leave?-60:limit===null?0:limit+h+1.5;const nz2=Math.max(stop,z-(c.leave?9:Math.min(9,2+(z-stop)))*dt);
   if(z-nz2>.005){c.m.position.z=nz2;engine=.012}
   c.front=!c.leave&&limit===null&&Math.abs(c.m.position.z)<.1;
   if(!c.leave){limit=c.m.position.z+h;c.pat-=dt*(c===job?.25:c.front?1:.5);
    if(c.pat<=0){c.leave=true;sat=(sat*n)/++n;beep(120,.6,.2);if(c===job)job=null}}}}
 cars=cars.filter(c=>c.m.position.z>-55||(scene.remove(c.m),false));
 const t=target(),filling=holding&&job?.step===3&&!!t?.c&&performance.now()-pressAt>250;
 if(filling)job.filled+=job.nom/6*dt;
 if(ac){pumpGain.gain.value=filling?.035:0;engGain.gain.value=engine}
 hose.visible=!!job&&job.step>1&&job.step<5;
 if(hose.visible){const a=nozzleHome(job.lane),b=job.step===2?new V(.25,-.35,-.6).applyEuler(cam.rotation).add(P):job.step===3?tankPos(job):a;
  hose.geometry.dispose();hose.geometry=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).setY(.3),b),16,.035,6)}
 dot.visible=job?.step===2;if(dot.visible)dot.position.copy(tankPos(job));
 $('stat').textContent=`⏱ ${time/60|0}:${String(time%60|0).padStart(2,'0')}  Antrean ${cars.filter(c=>!c.leave).length}  Dilayani ${served}  ${rp(money)}  😊 ${sat|0}%`;
 $('order').textContent=job?`${job.fuel} ${rp(job.nom)} | Terisi ${rp(job.filled)} (${(job.filled/FUEL[job.fuel]).toFixed(2)} L) ${Math.round(job.filled/job.nom*100)}% | Sabar ${job.pat|0}`:'';
 $('hint').textContent=t?(t.c?'[E / Aksi] ':'')+t.text:'Dekati kendaraan terdepan';}
let last=performance.now();
R.setAnimationLoop(now=>{const dt=Math.min(.05,(now-last)/1000);last=now;if(running)update(dt);else if(ac){pumpGain.gain.value=engGain.gain.value=0}
 if($('menu').hidden){cam.position.copy(P);cam.rotation.set(pitch,yaw,0)}else{cam.position.set(12,5,15);cam.lookAt(0,1.5,0)}R.render(scene,cam)});
loadModels().then(()=>{$('load').textContent='Siap dimainkan';$('start').disabled=false}).catch(e=>$('load').textContent='Gagal memuat model: '+e.message+'. Jalankan lewat GitHub Pages, bukan buka file langsung.');
