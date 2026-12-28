import * as THREE from 'three';
import {GLTFLoader} from './GLTFLoader.js';
const V=THREE.Vector3;
export const scene=new THREE.Scene(); scene.background=new THREE.Color(0x0a1530); scene.fog=new THREE.Fog(0x0a1530,35,90);
export const solids=[]; // [x,z,setengahLebar,setengahPanjang]
const mat=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.6,...o});
const glow=c=>new THREE.MeshBasicMaterial({color:c});
function add(g,m,x,y,z,p=scene){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const box=(w,h,d,m,x,y,z,p)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function sign(text,w,h,bg,fg,x,y,z,ry=0,p){const t=canvasTex(512,Math.round(512*h/w),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.font=`bold ${Math.min(H*.6,W/text.length*1.6)}px sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2)});const o=add(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}),x,y,z,p);o.rotation.y=ry;o.castShadow=false;return o}
const noise=(base,rep)=>{const t=canvasTex(256,256,(g)=>{g.fillStyle=base;g.fillRect(0,0,256,256);for(let i=0;i<5000;i++){g.fillStyle=Math.random()<.5?'#0003':'#fff1';g.fillRect(Math.random()*256,Math.random()*256,2,2)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);return t};

export let sun;
export function buildWorld(){
 scene.add(new THREE.HemisphereLight(0x6f86c8,0x2a2018,.8));
 sun=new THREE.DirectionalLight(0xbcd0ff,.8);sun.position.set(10,22,8);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20});scene.add(sun);
 for(const x of[-6,6]){const l=new THREE.PointLight(0xfff0d0,70,22,1.8);l.position.set(x,4.4,0);scene.add(l)}
 const ground=add(new THREE.PlaneGeometry(34,120),mat(0xffffff,{map:noise('#3c3e42',14),roughness:.45,metalness:.15}),0,0,0);ground.rotation.x=-Math.PI/2;
 for(const x of[-24,24]){const s=add(new THREE.PlaneGeometry(14,120),mat(0xffffff,{map:noise('#2b2d31',10)}),x,0,0);s.rotation.x=-Math.PI/2;
  box(.8,.2,120,mat(0x9a958c),x<0?-17:17,.1,0);for(let z=-55;z<60;z+=6)box(.15,.02,3,glow(0xddddcc),x,.02,z)}
 for(const x of[-8.2,-4.6,4.6,8.2])box(.1,.02,18,glow(0xd8c24a),x,.02,0);
 // kanopi
 box(20,.5,11,mat(0xeeeeee),0,5,0);box(20.1,.2,11.1,glow(0xc8202f),0,4.85,0);
 for(const x of[-6,0,6])for(const z of[-3,3]){box(1.6,.05,.6,glow(0xfff6dd),x,4.73,z)}
 sign('PASTI PAS  •  SPBU 44.555.07 YOGYAKARTA',14,.8,'#c8202f','#fff',0,5,5.57);
 for(const x of[-3.4,3.4]){ // pulau pompa
  box(1.4,.25,6,mat(0xb8b2a6),x,.12,0);solids.push([x,0,.8,3.1]);
  for(const z of[-2.6,2.6])add(new THREE.CylinderGeometry(.18,.18,4.8,12),mat(0xdddddd,{metalness:.6,roughness:.3}),x,2.4,z);
  box(.7,1.7,1,mat(0xc8202f,{metalness:.4,roughness:.3}),x,1.1,0);
  for(const s of[-1,1])sign(x<0?'POMPA 1':'POMPA 2',.8,.4,'#071020','#6f6',x+s*.36,1.55,0,s*Math.PI/2)}
 // minimarket & bangunan
 box(5,3.6,10,mat(0xe8e2d4),-14,1.8,-9);solids.push([-14,-9,2.6,5.1]);
 box(.1,2,8,mat(0x99ddff,{emissive:0x88bbcc,emissiveIntensity:.7,metalness:.5,roughness:.1}),-11.45,1.2,-9);
 for(let z=-13;z<-4;z+=2)box(.15,2,.08,mat(0x333333),-11.4,1.2,z);
 sign('WARUNG MART 24 JAM',8,.8,'#1b5fa8','#fff',-11.4,2.9,-9,Math.PI/2);
 sign('← MALIOBORO 3 km',4,1,'#0b6b3a','#fff',13,3,-14);
 for(let i=0;i<14;i++){const x=(i%2?1:-1)*33,z=-48+Math.floor(i/2)*16,h=4+(i*7%5);box(6,h,9,mat([0x6b5a4c,0x4d5b66,0x75695a][i%3]),x,h/2,z);
  for(let k=-3;k<4;k+=2)box(.1,1,1,glow(i%3?0xffcf7a:0x35404f),x-Math.sign(x)*3.05,2,z+k)}
}

export const loader=new GLTFLoader();
export const models={};
export async function loadModels(){
 for(const n of['sedan','suv','van','hatchback-sports'])models[n]=(await loader.loadAsync(`./${n}.glb`)).scene;
 for(const n of['tree-large','tree-small']){const t=(await loader.loadAsync(`./${n}.glb`)).scene;
  for(let z=-36;z<40;z+=9){const c=t.clone();c.scale.setScalar(4.5);c.position.set((n==='tree-large'?-1:1)*15.5,0,z+(n==='tree-large'?3:0));scene.add(c)}}
}
const plate=(g,z,ry,y)=>sign(`AB ${1000+Math.random()*8999|0} ${'QXZKHF'[Math.random()*6|0]}${'ABDEJ'[Math.random()*5|0]}`,.62,.19,'#f4f4f4','#111',0,y,z,ry,g);
function wheel(g,x,y,z,r,w){const t=add(new THREE.TorusGeometry(r*.75,r*.27,10,24),mat(0x111111,{roughness:.9}),x,y,z,g);t.rotation.y=Math.PI/2;t.scale.z=w;
 const v=add(new THREE.CylinderGeometry(r*.5,r*.5,w*r*.4,10),mat(0xbbbbbb,{metalness:.9,roughness:.25}),x,y,z,g);v.rotation.z=Math.PI/2}
// bentuk samping (z,y) diekstrusi dengan tepi membulat
function shell(pts,width,m,g){const s=new THREE.Shape();s.moveTo(...pts[0]);for(const p of pts.slice(1))p.length>2?s.quadraticCurveTo(...p):s.lineTo(...p);
 const e=new THREE.ExtrudeGeometry(s,{depth:width,bevelThickness:.06,bevelSize:.06,bevelSegments:3,curveSegments:10});e.translate(0,0,-width/2);e.rotateY(-Math.PI/2);return add(e,m,0,0,0,g)}
const tube=(pts,r,m,g)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),20,r,8),m,0,0,0,g);
// Semua kendaraan menghadap +z
export function makeVehicle(type){
 const g=new THREE.Group(),dark=mat(0x15161a),lamp=glow(0xfff4c8),tail=glow(0xff2222),glass=mat(0x18283a,{metalness:.9,roughness:.08});
 if(type==='motor'){const beat=Math.random()<.5,paint=mat([0xc81e28,0x1f4fa8,0xdddddd,0x222228][Math.random()*4|0],{metalness:.5,roughness:.25});
  wheel(g,0,.32,.68,.32,.8);wheel(g,0,.32,-.64,.32,1);
  shell([[-.9,.62],[-.2,.45],[.05,.42,.05,.8],[-.45,.82],[-.95,.86,-.9,.62]],.28,paint,g);
  shell([[.38,.4],[.62,.45],[.72,.8,.48,1.12],[.38,1.05],[.25,.7,.38,.4]],beat?.22:.32,paint,g);
  box(.3,.08,.7,dark,0,.4,.1,g);shell([[-.75,.86],[-.1,.84],[-.2,.98,-.7,.95]],.24,dark,g);
  for(const x of[-.08,.08])tube([[x,.32,.68],[x,.75,.56],[x*.5,1.15,.44]],.03,dark,g);
  tube([[-.35,1.14,.38],[0,1.18,.46],[.35,1.14,.38]],.025,dark,g);
  for(const x of[-.3,.3]){tube([[x,1.15,.4],[x*1.15,1.33,.37]],.012,dark,g);add(new THREE.SphereGeometry(.05,8,8),glass,x*1.15,1.34,.37,g)}
  add(new THREE.SphereGeometry(.09,12,8),lamp,0,1.05,.55,g);box(.14,.06,.04,tail,0,.76,-.96,g);plate(g,-.98,Math.PI,.62).scale.setScalar(.6);
  // pengendara
  const jk=mat(0x3b4658);tube([[0,.98,-.35],[0,1.45,-.22]],.17,jk,g);add(new THREE.SphereGeometry(.17,16,12),paint,0,1.72,-.17,g);
  for(const x of[-.13,.13]){tube([[x,.98,-.3],[x,.9,.12],[x,.45,.25]],.07,dark,g);tube([[x*1.4,1.38,-.22],[x*2,1.18,.1],[x*2,1.16,.38]],.05,jk,g)}
  g.userData={name:beat?'Motor matic (gaya Beat)':'Motor matic (gaya Vario)',half:1.1,tank:[.3,.95,-.35]};
 }else if(type==='bus'){const green=mat(0x128a45,{metalness:.45,roughness:.3});
  shell([[-4,.6],[3.9,.6],[4.15,1.2,4,2.6],[3.85,3.1,3.3,3.1],[-3.8,3.1],[-4.1,3.1,-4.05,2.7]],2.3,green,g);
  for(let z=-3;z<3;z+=1.2)box(2.46,.9,1.05,glass,0,2.15,z,g);
  box(2.47,.18,7.6,mat(0xf2c230),0,1.45,-.1,g);box(2.47,2,.9,glass,0,1.65,2.9,g);
  const w=box(2.05,1.35,.08,glass,0,2,4.11,g);w.rotation.x=-.05;
  for(const x of[-1.15,1.15]){for(const z of[2,-2.6])wheel(g,x,.55,z,.55,1.2);box(.14,.4,.1,dark,x*1.18,2.2,3.95,g);box(.3,.16,.06,lamp,x*.7,1,4.17,g);box(.2,.3,.06,tail,x*.7,1.1,-4.13,g)}
  sign('TRANS JOGJA',2,.35,'#0b5e2e','#fff',0,2.88,4.05,0,g);for(const s of[-1,1])sign('TRANS JOGJA',3,.4,'#128a45','#fff',s*1.24,1.1,-.3,s*Math.PI/2,g);
  plate(g,4.2,0,.75);plate(g,-4.18,Math.PI,.75);g.userData={name:'Bus Trans Jogja',half:4.2,tank:[1.28,1,-.9]};
 }else{const n=Object.keys(models)[Math.random()*4|0],m=models[n].clone();const b=new THREE.Box3().setFromObject(m),len=b.max.z-b.min.z,s=4.2/len;m.scale.setScalar(s);
  m.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.roughness=.35;o.material.metalness=.25}});g.add(m);
  plate(g,2.14,0,.55);plate(g,-2.14,Math.PI,.65);const half=(b.max.x-b.min.x)*s/2;
  g.userData={name:{suv:'Mobil MPV (mirip Avanza)',van:'Mobil van keluarga',sedan:'Sedan','hatchback-sports':'Hatchback'}[n],half:2.2,tank:[half+.03,.95,-1.2]};
 }
 g.userData.type=type;scene.add(g);return g}
