import * as T from 'three';
import {mesh,canvas} from './craft.mjs';
// All interactions use the same camera rays on a flat screen and on the virtual easel.
export function inspection(ctx,done){
 const {scene,renderer,head}=ctx,eye=new T.PerspectiveCamera(48,1,.005,120),ray=new T.Raycaster(),stage=new T.Scene();
 // A single reusable backdrop for close-ups, with edge falloff and a faint damask weave.
 const ground=canvas(768,512,(g,w,h)=>{
  const wash=g.createRadialGradient(265,129,20,381,215,462);
  wash.addColorStop(0,'#614635');wash.addColorStop(.58,'#291d19');wash.addColorStop(.86,'#110e0e');wash.addColorStop(1,'#08080a');
  g.fillStyle=wash;g.fillRect(0,0,w,h);
  g.lineWidth=1.6;g.strokeStyle='#c9854c12';
  for(let i=-1;i<17;i++)for(let j=-1;j<12;j++){
   g.save();g.translate(i*48+(j%2)*24,j*48);
   for(let d of [-1,1]){
    g.scale(-1,1);g.beginPath();g.moveTo(0,-23);g.bezierCurveTo(22,-6,32,1,7,18);g.bezierCurveTo(1,23,9,-14,14,2);g.stroke();
    g.beginPath();g.ellipse(0,-2,3,9,0,0,Math.PI*2);g.stroke()
   }
   g.restore()
  }
  for(let i=0;i<5000;i++){g.fillStyle=i%2?'#ffffff08':'#03020526';g.fillRect(i*71%769,i*i*47%513,2,1)}
 });
 stage.background=ground;stage.add(new T.HemisphereLight(0xffeddb,0x453747,1.15));
 const sun=new T.DirectionalLight(0xffddb4,2.1);sun.position.set(-2,3,2);stage.add(sun);
 const rim=new T.DirectionalLight(0xc8e1ff,1.56);rim.position.set(1,.8,-1);stage.add(rim);
 // Small reflection card only for the inspection scene. It needs no cubemap rendering in the game loop.
 const reflection=canvas(256,128,(g,W,H)=>{
  const ramp=g.createLinearGradient(0,0,0,H);
  for(const [a,b] of [[0,'#97816c'],[.32,'#675445'],[.48,'#150f12'],[.7,'#523d2d'],[1,'#160d08']])ramp.addColorStop(a,b);
  g.fillStyle=ramp;g.fillRect(0,0,W,H);
  for(let j of [6,84,89,95,141,196,230]){g.fillStyle=j%2?'#ffe5ae':'#c6def9';g.fillRect(j,17,j===141?16:4,51)}
 });
 reflection.mapping=T.EquirectangularReflectionMapping;stage.environment=reflection;stage.environmentIntensity=.69;
 const hud=document.createElement('div'),line=document.createElement('div'),closeButton=document.createElement('button');
 hud.style.cssText='position:fixed;bottom:2.4%;left:50%;transform:translateX(-50%);z-index:2147483645;width:max-content;max-width:94vw;background:#150d08f2;color:#fff4d6;border:1px solid #aa7949;padding:9px 16px;font:clamp(14px,2.3vw,20px)/1.4 Georgia;text-align:center;pointer-events:none';
 line.setAttribute('role','status');
 closeButton.type='button';closeButton.title='Esci dall’enigma (Esc)';
 closeButton.textContent='Esci ×';closeButton.style.cssText='position:fixed;left:auto;top:max(10px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));bottom:auto;transform:none;width:auto;height:auto;min-height:44px;touch-action:manipulation;pointer-events:auto;color:#f5dec0;font:17px Georgia;background:#1f150eeb;padding:10px 18px;border:1px solid #ab8452;z-index:2147483646';
 hud.append(line);document.body.append(hud,closeButton);hud.hidden=closeButton.hidden=true;
 const focusRing=new T.Mesh(new T.RingGeometry(.87,1,44),new T.MeshBasicMaterial({color:0xf9d177,transparent:true,opacity:.8,depthTest:false,depthWrite:false,side:T.DoubleSide}));
 focusRing.renderOrder=30000;
 let p=null,index=-1,objects=[],cursor=0,start=0,last=0,mode='',old,screen,exitXR,rt;
 function say(text){if(line.textContent!==text){line.textContent=text;if(renderer.xr.isPresenting){
   ctx.notify(text);
   if(caption){
    const c=caption.material.map.image,g=c.getContext('2d');
    g.fillStyle='#2d1c13';g.fillRect(0,0,c.width,c.height);g.fillStyle='#ffeaca';g.font='bold 23px Georgia';
    g.textAlign='center';g.textBaseline='middle';g.fillText(text,c.width/2,c.height/2,c.width-14);caption.material.map.needsUpdate=true
   }
  }}}
 function bind(items){objects=items;cursor=0;focusRing.visible=false}
 function close(){
  if(!p)return;
  p.exit?.();focusRing.removeFromParent();if(old){old.add(p.root);old=null}
  if(screen){
   for(const o of [...pointers,...buttons,caption].filter(Boolean)){
    o.geometry.dispose();o.material.map?.dispose();o.material.dispose()
   }
   pointers.length=buttons.length=0;caption=null;aHeld=true;
   exitXR.geometry.dispose();exitXR.material.map.dispose();exitXR.material.dispose();exitXR=null;
   screen.removeFromParent();screen.geometry.dispose();screen.material.dispose();rt.dispose();screen=rt=null}
  p=null;objects=[];ctx.reset();hud.hidden=closeButton.hidden=true;line.textContent='';document.body.classList.remove('spirit308')
 }
 function finish(){const i=index;close();done(i)}
 function open(i,spec){
  if(p)return;ctx.reset();p=spec;index=i;mode=p.world?'world':'stage';
  if(!p.world){old=p.root.parent;stage.add(p.root)}
  const xr=renderer.xr.isPresenting;
  hud.hidden=closeButton.hidden=xr;document.body.classList.add('spirit308');
  start=last=performance.now();(p.world?scene:stage).add(focusRing);focusRing.visible=false;
  p.begin({say,bind,finish,close,fx:ctx.fx});
 }
 function pressIndex(j){if(!p||j<0||!objects[j]||objects[j].userData.disabled)return;ctx.fx('touch');p.select(j)}
 function hit(x,y,click){
  ray.setFromCamera({x,y},eye);let best=Infinity,idx=-1;
  objects.forEach((o,j)=>{if(o.userData.disabled)return;o.updateWorldMatrix(true,true);const h=ray.intersectObject(o,true)[0];if(h&&h.distance<best){best=h.distance;idx=j}});
  if(idx>=0){cursor=idx;if(click)pressIndex(idx)}
 }
 function mark(){
  const o=objects[cursor];if(!o)return;
  const b=new T.Box3().setFromObject(o);b.getCenter(focusRing.position);
  focusRing.scale.setScalar(Math.max(.02,b.getSize(new T.Vector3()).length()*.37));
  focusRing.quaternion.copy(eye.quaternion);focusRing.visible=true
 }
 const pointers=[],buttons=[];
 for(let i=0;i<2;i++){
  const c=renderer.xr.getController(i);
  c.addEventListener('connected',e=>c.userData.focusHand=e.data.handedness);
  c.addEventListener('disconnected',()=>delete c.userData.focusHand)
 }
 let caption,aHeld=true;
 function overlay(o,order){
  Object.assign(o.material,{transparent:true,depthWrite:false,depthTest:false,toneMapped:false,fog:false});
  o.renderOrder=order;return o
 }
 function prepareVR(){
  for(let i=0;i<2;i++){
   const dot=overlay(mesh(screen,new T.CircleGeometry(.011,16),new T.MeshBasicMaterial({color:i?0xffdd73:0x78edff}),0,0,.012),29004);
   dot.visible=false;pointers.push(dot)
  }
  if(index===4)
  for(let i=0;i<4;i++)buttons.push(overlay(plaque(screen,String(i+1),.19,.084,(i-1.5)*.244,-.447,.005),29002));
  caption=overlay(plaque(screen,line.textContent,1.31,.085,-.092,.574,.005),29002);
 }
 function trace(c){
  c.updateWorldMatrix(true,false);screen.updateWorldMatrix(true,true);
  ray.setFromXRController(c);
  const h=ray.intersectObject(screen,false)[0];
  if(!h)return null;
  const x=h.uv.x*2-1,y=h.uv.y*2-1;
  const px=x*.825,py=y*.5155;
  const exit=Math.abs(px-.69)<.114&&Math.abs(py-.447)<.048;
  const button=buttons.findIndex(o=>Math.abs(o.position.x-px)<.112&&Math.abs(o.position.y-py)<.062);
  return {x,y,px,py,exit,button}
 }
 function aimVR(){
  pointers.forEach((dot,i)=>{
   const c=renderer.xr.getController(i),h=c.visible?trace(c):null;
   dot.visible=!!h;if(h)dot.position.set(h.px,h.py,.012)
  })
 }
 function press(e){
  if(!p||!screen||!e?.target)return;
  const h=trace(e.target);
  if(!h)return;
  if(h.exit)return close();
  if(h.button>=0)return pressIndex(h.button);
  hit(h.x,h.y,true)
 }
 for(const type of ['keydown','pointerdown','pointermove','mousedown','mousemove','touchstart','touchmove','click','wheel']){
  window.addEventListener(type,e=>{
   if(!p)return;e.stopImmediatePropagation();
   if(type==='keydown'){
    e.preventDefault();if(e.repeat)return;
    const k=e.code;
    if(k==='Escape')return close();
    if(k==='Enter'||k==='KeyE'||k==='Space')return pressIndex(cursor);
    if(k.startsWith('Digit')&&objects.length<=9)return pressIndex(+k.slice(-1)-1);
    const n=objects.length,w=n===64?8:1;
    if(n){const j={ArrowRight:1,ArrowLeft:-1,ArrowUp:-w,ArrowDown:w,Tab:1}[k];if(j){cursor=(cursor+n+j)%n;mark()}}
   }
   if(type!=='click'&&type!=='pointermove')return;
   if(e.target===closeButton){if(type==='click')close();return}
   const r=renderer.domElement.getBoundingClientRect();focusRing.visible=false;
   hit((e.clientX-r.left)*2/r.width-1,1-2*(e.clientY-r.top)/r.height,type==='click')
  },true)
 }
 function render(){
  if(!p)return false;const xr=renderer.xr.isPresenting,a=xr?1.6:ctx.camera.aspect;
  eye.aspect=a;eye.position.fromArray(p.eye);eye.lookAt(...p.at);
  eye.fov=Math.atan(p.span/2/eye.position.distanceTo(new T.Vector3(...p.at))/Math.min(a/(p.ratio||1.05),1))*360/Math.PI;
  eye.layers.mask=ctx.camera.layers.mask;eye.updateProjectionMatrix();eye.updateMatrixWorld();
  const view=p.world?scene:stage,lantern=ctx.caretaker.carriedLantern,visible=lantern.visible;lantern.visible=false;
  try{
   if(!xr){renderer.render(view,eye);return true}
   if(!screen){rt=new T.WebGLRenderTarget(1152,720);screen=mesh(head,new T.PlaneGeometry(1.65,1.031),new T.MeshBasicMaterial({map:rt.texture,transparent:true,depthTest:false,toneMapped:false}),0,0,-1.43);screen.renderOrder=29000;
    exitXR=plaque(screen,'Esci ×',.208,.072,.69,.447,.004);
    Object.assign(exitXR.material,{depthTest:false,depthWrite:false,toneMapped:false,transparent:true});
    exitXR.renderOrder=screen.renderOrder+1;prepareVR()
   }
   aimVR();
   const right=Array.from(renderer.xr.getSession?.()?.inputSources||[]).find(s=>s.handedness==='right');
   const aDown=!!right?.gamepad?.buttons[4]?.pressed;
   const tap=aDown&&!aHeld;aHeld=aDown;
   if(tap){
    const c=[0,1].map(i=>renderer.xr.getController(i)).find(c=>c.visible&&c.userData.focusHand==='right');
    if(c)press({target:c});
    if(!p||!screen)return false
   }
   const dst=renderer.getRenderTarget();renderer.xr.enabled=false;screen.visible=false;
   try{renderer.setRenderTarget(rt);renderer.render(view,eye)}finally{renderer.setRenderTarget(dst);renderer.xr.enabled=true;screen.visible=true}
   return false
  }finally{lantern.visible=visible}
 }
 return {get active(){return !!p},open,render,close,press,tick(t){if(!p)return;const dt=Math.min(.18,Math.max(0,(t-last)*.001));last=t;p.tick?.(dt,(t-start)*.001)}}
}
export const invis=new T.MeshBasicMaterial({visible:false,side:T.DoubleSide});
export function hitbox(p,x,y,z,w,h,d){
 const a=mesh(p,new T.BoxGeometry(w,h,d),invis,x,y,z);a.visible=false;return a
}
export function plaque(parent,text,w,h,x,y,z,flat=false){
 const map=canvas(512,Math.max(72,Math.round(512*h/w)),(c,W,H)=>{
  c.fillStyle='#2d1c13';c.fillRect(0,0,W,H);c.strokeStyle='#e3ba76';c.lineWidth=5;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#ffeaca';c.font='bold '+Math.floor(H*.54)+'px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(text,W/2,H*.53,W-28)
 });
 const a=mesh(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}),x,y,z);
 if(flat)a.rotation.x=-Math.PI/2;return a
}
