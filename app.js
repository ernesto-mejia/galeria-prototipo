import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const $=id=>document.getElementById(id), V=(x,y,z)=>new THREE.Vector3(x,y,z);
const cars=[
 {id:'ev9',name:'EV9',trim:'H860',desc:'SUV eléctrico de gran formato',color:'#204971',x:-5.1,z:7,len:4.3,front:1},
 {id:'ev9',name:'EV9',trim:'H860',desc:'SUV eléctrico de gran formato',color:'#204971',color:'#022a69',x:5.1,z:7,len:4.7,front:-1},
 {id:'ev9',name:'EV9',trim:'H860',desc:'SUV eléctrico de gran formato',color:'#204971',x:-5.1,z:0,len:4.6,front:-1},
 {id:'ev9',name:'EV9',trim:'H860',desc:'SUV eléctrico de gran formato',color:'#204971',x:5.1,z:0,len:5.05,front:1},
//  {id:'pv5',name:'PV5',trim:'ZT654',desc:'Movilidad modular',color:'#c4c4c4',x:-5.1,z:-7,len:4.7,front:1},
//  {id:'seltos',name:'Seltos',trim:'X-Line',desc:'SUV urbano',color:'#715a3f',x:5.1,z:-7,len:4.4,front:1}
];
const canvas=$('view');
let renderer;try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});}catch(e){$('error').hidden=false;$('loading').hidden=true;throw e;}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const scene=new THREE.Scene();scene.background=new THREE.Color('#a7b8c1');scene.fog=new THREE.Fog('#a7b8c1',45,100);
const camera=new THREE.PerspectiveCamera(58,1,.09,120);camera.position.set(0,11.5,22);
const controls=new OrbitControls(camera,canvas);controls.target.set(0,.5,-1);controls.enableDamping=true;controls.dampingFactor=.09;controls.maxPolarAngle=Math.PI*.485;controls.minDistance=2.6;controls.maxDistance=31;controls.enablePan=true;
const pmrem=new THREE.PMREMGenerator(renderer);
const studio=new THREE.Scene();studio.background=new THREE.Color('#17222e');
function reflector(x,y,z,w,h,d,rx=0,ry=0){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(d,d,d),side:THREE.DoubleSide}));
 m.position.set(x,y,z);m.rotation.set(rx,ry,0);studio.add(m);
}
// Narrow, high-energy highlights and dark gaps reproduce automotive studio reflections.
reflector(0,6,0,8,1.0,5,-Math.PI/2);reflector(0,6,2.8,8,.45,3.3,-Math.PI/2);reflector(0,6,-3,8,.75,4.0,-Math.PI/2);
reflector(-7,2.2,0,12,3.4,2.2,0,Math.PI/2);reflector(7,3,0,12,1.8,3.6,0,-Math.PI/2);
reflector(0,2,-8,8,2,1.1,0,0);reflector(0,-2,0,24,24,.22,Math.PI/2);
const env=pmrem.fromScene(studio,.035);scene.environment=env.texture;scene.environmentIntensity=1.0;
studio.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});pmrem.dispose();
const hemi=new THREE.HemisphereLight(0xf4f7ff,0x7b6b5b,1.05);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff2d9,2.0);sun.position.set(9,10,7);scene.add(sun);
const fill=new THREE.DirectionalLight(0xbcd7ff,.65);fill.position.set(-8,5,-7);scene.add(fill);
const M=(color,roughness=.5,metalness=0,more={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...more});
const concrete=M('#b7b7b2',.42,.08),graphite=M('#262e34',.38,.27),wood=M('#a7754e',.5),white=M('#e0ddd4',.38),black=M('#1d252b',.66),glass=new THREE.MeshPhysicalMaterial({color:'#9fb9c9',roughness:.11,metalness:.1,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide}),led=new THREE.MeshBasicMaterial({color:'#fff3d2'});
function box(parent,x,y,z,w,h,d,mat){let o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);parent.add(o);return o;}
function texture(type){
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');let rng=19;const rand=()=>((rng=(rng*1664525+1013904223)>>>0)/4294967296);
 if(type==='floor'){g.fillStyle='#b5b4ae';g.fillRect(0,0,512,512);for(let i=0;i<22000;i++){const a=rand();g.fillStyle=a>.5?'#c2c0b9':'#a4a39e';g.globalAlpha=.14;g.fillRect(rand()*512,rand()*512,1+rand()*2,1+rand()*2);}g.globalAlpha=1;g.strokeStyle='#969894';g.lineWidth=2;g.strokeRect(0,0,512,512);}
 else{g.fillStyle='#ae825d';g.fillRect(0,0,512,512);for(let i=0;i<350;i++){const x=rand()*512;g.strokeStyle=rand()>.45?'#b78a67':'#8c6348';g.globalAlpha=.2;g.lineWidth=.5+rand()*2;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rand()*5,170,x-rand()*9,340,x+rand()*5,512);g.stroke();}g.globalAlpha=1;}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t;
}
const ft=texture('floor');ft.repeat.set(22,29);concrete.map=ft;concrete.color.set('#d6d6d2');const wt=texture('wood');wt.repeat.set(1,1);wood.map=wt;wood.color.set('#ffffff');
box(scene,0,-.15,0,23,.3,30,concrete);
box(scene,0,3.0,-14.8,23,6,.3,wood);
box(scene,-11.5,2.8,0,.28,5.6,29.5,wood);
for(let z=-14;z<=14;z+=1.4){box(scene,-11.33,2.78,z,.05,5.55,.06,graphite);}
for(let z=-12;z<=12;z+=4)box(scene,-11.27,2.8,z,.035,5.4,.05,led);
const ceiling=new THREE.Group();scene.add(ceiling);
box(ceiling,0,5.9,0,23,.18,29,graphite);
for(let z=-13;z<=13;z+=2.6){box(ceiling,0,5.71,z,20.5,.055,.085,led);box(ceiling,0,5.82,z+.24,21,.08,.12,black);}
for(let z=-14;z<=14;z+=3.5){box(scene,11.4,2.82,z,.12,5.65,.12,graphite);box(scene,11.4,2.82,z+1.75,.05,5.62,3.4,glass);}
for(let y of [1.9,3.8,5.65])box(scene,11.4,y,0,.1,.07,29,graphite);
const grass=M('#637a55',.9);box(scene,19,-.18,0,16,.2,37,grass);
for(let i=0;i<10;i++){let z=-15+i*3.5;box(scene,15,.17,z,2,.45,2.6,graphite);box(scene,15,.43,z,1.9,.2,2.5,grass);}
box(scene,0,.65,-12.8,5,1.3,1.3,white);box(scene,0,.63,-12.1,4.8,1.1,.06,wood);
for(let x of [-7,-5,5,7]){box(scene,x,.4,-11.9,1.45,.65,1.2,graphite);box(scene,x,.93,-12.4,1.45,.45,.25,graphite);}
function label(text,color='#22292c',bg=null){const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,512,128);}ctx.fillStyle=color;ctx.font='500 62px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,64);let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.Mesh(new THREE.PlaneGeometry(3.5,.875),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));}
let sign=label('KC / GALLERY','#fff');sign.scale.multiplyScalar(1.4);sign.position.set(0,3.5,-14.62);scene.add(sign);
const pickable=[],materials=new Set(),keys=new Set();let selected=null,mode='overview',anim=null,autoOrbit=false,high=true,loaded=0,failed=0,introStart=0,lastFrame=performance.now(),drag=null,walkingYaw=0,walkingPitch=0,ready=false;
for(const c of cars){
 box(scene,c.x,.04,c.z,5.15,.09,3.6,white);
 const plate=label(c.name,'#343b3d');plate.rotation.x=-Math.PI/2;plate.position.set(c.x,.091,c.z+1.58);plate.scale.setScalar(.63);scene.add(plate);
 const shadow=document.createElement('canvas');shadow.width=shadow.height=128;const g=shadow.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#00000088');gr.addColorStop(.55,'#00000055');gr.addColorStop(1,'#00000000');g.fillStyle=gr;g.fillRect(0,0,128,128);let st=new THREE.CanvasTexture(shadow),sm=new THREE.MeshBasicMaterial({map:st,transparent:true,depthWrite:false});let sh=new THREE.Mesh(new THREE.PlaneGeometry(c.len+1.1,3.3),sm);sh.rotation.x=-Math.PI/2;sh.position.set(c.x,.095,c.z);scene.add(sh);
 const b=document.createElement('button');b.innerHTML='<span class="swatch" style="background:'+c.color+'"></span>'+c.name+'<span class="car-state">···</span>';b.onclick=()=>select(c);$('cars').append(b);c.button=b;
 const tag=document.createElement('button');tag.className='tag';tag.textContent=c.name;tag.onclick=()=>select(c);$('labels').append(tag);c.tag=tag;
 const a=document.createElement('a');a.href='../'+c.id+'/index.html';a.textContent=c.name;$('fallback').append(a);
}
const draco=new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.172.0/examples/jsm/libs/draco/gltf/');draco.setWorkerLimit(2);const loader=new GLTFLoader().setDRACOLoader(draco);
async function load(c){
 try{
 const gltf=await loader.loadAsync('assets/'+c.id+'.glb');const model=gltf.scene;model.updateMatrixWorld(true);let bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(V(0,0,0)),center=bounds.getCenter(V(0,0,0));const s=c.len/Math.max(size.x,size.z);
 model.scale.setScalar(s);model.position.set(-center.x*s,-bounds.min.y*s+.1,-center.z*s);
 const pivot=new THREE.Group();pivot.position.set(c.x,0,c.z);pivot.rotation.y=(c.x<0?1:-1)*c.front===1?0:Math.PI;pivot.add(model);scene.add(pivot);c.model=pivot;
 model.traverse(o=>{if(o.isMesh){o.userData.car=c;pickable.push(o);for(const m of Array.isArray(o.material)?o.material:[o.material]){materials.add(m);if(m.isMeshStandardMaterial){m.envMapIntensity=1.15;if(m.map)m.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());}}}});
 c.button.querySelector('.car-state').textContent='✓';loaded++;
 }catch(e){console.error(c.id,e);c.button.querySelector('.car-state').textContent='!';failed++;}
 $('progress').style.width=(100*(loaded+failed)/cars.length)+'%';$('loadtext').textContent=loaded+' de '+cars.length+' vehículos listos';
 $('status').textContent=loaded+' / 6 vehículos · 3D en tiempo real';
}
function updateUI(){for(const c of cars){c.button.classList.toggle('active',c===selected);c.tag.classList.toggle('active',c===selected);}for(const m of ['overview','walk','reception'])$(m).classList.toggle('active',mode===m);$('name').textContent=selected?selected.name:mode==='reception'?'Recepción':'Explora la colección';$('description').textContent=selected?selected.desc+' · '+selected.trim:'Selecciona un modelo para acercarte y girar a su alrededor.';$('carActions').hidden=!selected;if(selected)$('config').href='../'+selected.id+'/index.html';}
function travel(end,look,duration=1650,via=null){autoOrbit=false;anim={start:performance.now(),duration,from:camera.position.clone(),target:controls.target.clone(),end,look,via};controls.enabled=false;};
function select(c,frontal=false){if(mode==='intro')endIntro(false);selected=c;mode='vehicle';ceiling.visible=true;updateUI();const side=c.x<0?1:-1;const end=V(c.x+side*(frontal?5.85:4.6),frontal?1.75:2.25,c.z+(frontal?0:3.1));const look=V(c.x,.95,c.z);const via=V(0,Math.max(2.8,Math.min(4.5,camera.position.y)),(camera.position.z+c.z)/2);travel(end,look,1800,via);}
function overview(){if(mode==='intro')endIntro(false);selected=null;mode='overview';ceiling.visible=false;updateUI();travel(V(0,13,20.8),V(0,.55,-1),1800);}
function enterWalk(){if(mode==='intro')endIntro(false);selected=null;mode='walk';ceiling.visible=true;updateUI();travel(V(0,1.67,11.8),V(0,1.67,-6),1400);}
function reception(){if(mode==='intro')endIntro(false);selected=null;mode='reception';ceiling.visible=true;updateUI();travel(V(0,2.0,-7.3),V(0,1.5,-13),1650,V(0,2.9,-1));}
const path=[{p:V(0,3.15,13.9),t:V(0,1.6,-10)},{p:V(-1.5,2.2,8),t:V(-5.1,1,7)},{p:V(1.2,2.1,1.5),t:V(5.1,1,0)},{p:V(0,2.7,-9.5),t:V(0,1.5,-13)},{p:V(0,13,20.8),t:V(0,.55,-1)}];
function startIntro(){if(!ready)return;if(matchMedia('(prefers-reduced-motion: reduce)').matches){overview();return;}mode='intro';selected=null;anim=null;autoOrbit=false;introStart=performance.now();controls.enabled=false;$('hero').style.display='block';$('catalog').hidden=$('details').hidden=$('navigation').hidden=$('modes').hidden=true;ceiling.visible=true;}
function endIntro(go=true){$('hero').style.display='none';$('catalog').hidden=$('details').hidden=$('navigation').hidden=$('modes').hidden=false;mode='overview';controls.enabled=true;if(go)overview();}
$('intro').onclick=startIntro;$('skip').onclick=()=>endIntro();$('overview').onclick=overview;$('walk').onclick=enterWalk;$('reception').onclick=reception;
$('front').onclick=()=>selected&&select(selected,true);$('orbit').onclick=()=>{if(!selected)return;autoOrbit=!autoOrbit;anim=null;controls.enabled=true;$('orbit').textContent=autoOrbit?'Pausar giro':'Girar 360°';};
$('quality').onclick=()=>{high=!high;renderer.setPixelRatio(high?Math.min(devicePixelRatio,1.6):1);$('quality').textContent=high?'Alta calidad':'Modo ligero';resize();};
$('fullscreen').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else $('stage').requestFullscreen?.().catch(()=>{});};
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}window.addEventListener('resize',resize);resize();
document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){if(e.target.tagName==='INPUT')return;e.preventDefault();keys.add(k);}});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
for(const b of document.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys.delete(b.dataset.key));}
const ray=new THREE.Raycaster();canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY};if(mode==='intro')endIntro();autoOrbit=false;});
canvas.addEventListener('pointermove',e=>{if(!drag||mode!=='walk'||anim)return;const dx=e.clientX-drag.lastX,dy=e.clientY-drag.lastY;drag.lastX=e.clientX;drag.lastY=e.clientY;const direction=controls.target.clone().sub(camera.position).normalize();const yaw=Math.atan2(direction.x,direction.z)-dx*.004,pitch=THREE.MathUtils.clamp(Math.asin(direction.y)-dy*.004,-1.15,1.15);controls.target.copy(camera.position).add(V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(5));});
canvas.addEventListener('pointercancel',()=>drag=null);
canvas.addEventListener('pointerup',e=>{if(!drag||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5){drag=null;return;}drag=null;const r=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hit=ray.intersectObjects(pickable,false)[0];if(hit)select(hit.object.userData.car);});
function move(dt){if(!keys.size||mode==='intro')return;if(mode!=='walk'){anim=null;selected=null;mode='walk';ceiling.visible=true;camera.position.y=1.67;camera.position.x=THREE.MathUtils.clamp(camera.position.x,-9,9);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-12,12);controls.target.set(camera.position.x,1.67,camera.position.z-3);controls.enabled=false;updateUI();}const f=controls.target.clone().sub(camera.position);f.y=0;f.normalize();const right=V(-f.z,0,f.x),d=V(0,0,0);if(keys.has('w')||keys.has('arrowup'))d.add(f);if(keys.has('s')||keys.has('arrowdown'))d.sub(f);if(keys.has('d')||keys.has('arrowright'))d.add(right);if(keys.has('a')||keys.has('arrowleft'))d.sub(right);if(d.lengthSq()){d.normalize().multiplyScalar(dt*3.6);let p=camera.position.clone().add(d);p.x=THREE.MathUtils.clamp(p.x,-10.4,10.4);p.z=THREE.MathUtils.clamp(p.z,-11.5,13);p.y=1.67;for(const c of cars){if(Math.abs(p.x-c.x)<c.len/2+.45&&Math.abs(p.z-c.z)<1.45)return;}d.copy(p).sub(camera.position);camera.position.add(d);controls.target.add(d);}}
const project=V(0,0,0);function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-lastFrame)/1000);lastFrame=now;
 if(mode==='intro'){const t=(now-introStart)/3200,i=Math.min(path.length-2,Math.floor(t)),p=Math.min(1,t-i),s=p*p*(3-2*p);ceiling.visible=i<3||p<.2;camera.position.copy(path[i].p).lerp(path[i+1].p,s);controls.target.copy(path[i].t).lerp(path[i+1].t,s);if(t>=path.length-1)endIntro();}
 if(anim){const t=Math.min(1,(now-anim.start)/anim.duration),s=t*t*(3-2*t);if(anim.via){const a=anim.from.clone().lerp(anim.via,s),b=anim.via.clone().lerp(anim.end,s);camera.position.copy(a).lerp(b,s);}else camera.position.copy(anim.from).lerp(anim.end,s);controls.target.copy(anim.target).lerp(anim.look,s);if(t===1){anim=null;controls.enabled=mode!=='walk';}}
 if(autoOrbit&&!anim&&selected){const offset=camera.position.clone().sub(controls.target);offset.applyAxisAngle(V(0,1,0),dt*.3);camera.position.copy(controls.target).add(offset);}
 move(dt);camera.lookAt(controls.target);if(!anim&&mode!=='intro'&&mode!=='walk')controls.update();
 for(const c of cars){project.set(c.x,2.27,c.z).project(camera);const visible=mode!=='intro'&&project.z<1&&Math.abs(project.x)<.96&&Math.abs(project.y)<.92&&(!selected||selected===c);c.tag.style.display=visible?'block':'none';if(visible){c.tag.style.left=(project.x*.5+.5)*canvas.clientWidth+'px';c.tag.style.top=(-project.y*.5+.5)*canvas.clientHeight+'px';}}
 if(mode==='vehicle'||mode==='walk'||mode==='reception')ceiling.visible=camera.position.y<5.5;renderer.render(scene,camera);
}
requestAnimationFrame(frame);ceiling.visible=false;updateUI();
(async()=>{for(const c of cars)await load(c);ready=true;$('loading').hidden=true;if(!loaded){$('error').hidden=false;return;}if(failed)$('status').textContent=loaded+' listos · '+failed+' no disponibles';startIntro();})();
window.addEventListener('webglcontextlost',e=>{e.preventDefault();$('error').hidden=false;});

