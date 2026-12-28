import * as T from 'three';
import {obj,mesh,box,cyl,ring,grain,bake,antique} from './craft.mjs?v=323';

// The same measurements cut the two holes in the painting and set the camera.
export const pupils=[[218,110],[270,106]].map(([u,v])=>[(u/480-.5)*.79,(.5-v/600)*.9875]);
export const eyeLine=-1.15+(pupils[0][1]+pupils[1][1])*.5;
const midX=1.25+(pupils[0][0]+pupils[1][0])*.5;
const boardZ=-34.126,paintZ=-33.80+.106;
const ease=n=>T.MathUtils.smoothstep(n,0,1);
export function observationZone(p,forward){
 return p.z> -34.99&&p.z< -34.11&&Math.abs(p.x-midX)<.57&&forward.z>.57;
}
function peepholes(scene){
 const rear=obj(scene,midX,eyeLine,boardZ);
 const wood=grain('legno_porta_verticale',0x825c40),brass=antique(0xdcb57e);
 wood.emissiveMap=wood.map;wood.emissive.setHex(0x946749);
 brass.emissiveMap=brass.map;brass.emissive.setHex(0xb18a52);
 const s=new T.Shape();
 s.moveTo(-.302,-.125);s.lineTo(.302,-.125);s.lineTo(.302,.125);s.lineTo(-.302,.125);s.closePath();
 for(const [x,y] of pupils){
  const u=x+1.25-midX,v=y-1.15-eyeLine;
  const hole=new T.Path();hole.absarc(u,v,.021,0,Math.PI*2,true);s.holes.push(hole);
  ring(rear,brass,u,v,-.009,.024,.0035,24);
  ring(rear,brass,u,v,-.005,.03,.0017,24);
  const throat=mesh(rear,new T.CylinderGeometry(.02,.021,.23,24,1,true),new T.MeshBasicMaterial({color:0x0b0704,side:T.DoubleSide}),u,v,.112);
  throat.rotation.x=Math.PI/2
 }
 const cut=new T.ShapeGeometry(s,14);cut.rotateY(Math.PI);
 const uv=cut.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,.51+1.57*uv.getX(i),.48+uv.getY(i)*2.1);
 mesh(rear,cut,wood);
 for(const d of [-1,1]){
  box(rear,wood,0,.133*d,-.006,.647,.028,.03);
  box(rear,wood,.312*d,0,-.006,.026,.267,.026);
  for(const e of [-1,1])cyl(rear,brass,.273*d,.096*e,-.005,.009,.009,.009,12).rotation.x=Math.PI/2
 }
 bake(rear);return rear
}
function plaque(scene){
 // Solid brass is always present in the room. The inscription belongs only to the eye camera.
 const plate=obj(scene,.16,-1.30,-29.055);plate.rotation.y=Math.PI;
 const brass=antique(0xc8a271),rim=antique(0xeac88d);
 for(const m of [brass,rim]){m.emissiveMap=m.map;m.emissive.setHex(m===rim?0xbd9b62:0x795b36)}
 box(plate,brass,0,0,0,1.52,.434,.062);
 for(const d of [-1,1]){
  box(plate,rim,0,.205*d,.033,1.516,.018,.017);
  box(plate,rim,.746*d,0,.033,.019,.399,.017);
  for(const e of [-1,1])cyl(plate,rim,.695*d,.152*e,.04,.019,.018,.016,16).rotation.x=Math.PI/2
 }
 bake(plate);
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;
 const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,1024,60);
 for(const [n,col] of [[0,'#805528'],[.25,'#dca95e'],[.48,'#ecce8c'],[.7,'#d4a557'],[1,'#835629']])g.addColorStop(n,col);
 c.fillStyle=g;c.fillRect(0,0,1024,256);
 for(let i=0;i<5100;i++){c.fillStyle=i%2?'#361b0b17':'#fcebb319';c.fillRect((i*877)%1024,(i*i*3+i*11)%257,1+(i%11),1)}
 c.strokeStyle='#583515';c.lineWidth=4;c.strokeRect(17,15,990,226);c.lineWidth=2;c.strokeRect(24,22,976,212);
 c.font='bold 92px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
 const label='GALLERIA  —  · · ·';
 c.fillStyle='#ffdc96';c.fillText(label,513,138,805);
 c.fillStyle='#241304';c.fillText(label,512,134,805);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const ink=mesh(plate,new T.PlaneGeometry(1.462,.383),new T.MeshBasicMaterial({map,toneMapped:false}),0,0,.033);
 ink.visible=false;return {plate,ink}
}
export function portraitView({scene,camera,renderer,rig,head,lantern,hand,onSeen}){
 const rear=peepholes(scene),{plate,ink}=plaque(scene);
 const view=new T.PerspectiveCamera(54,1,.012,15);
 const eye=new T.Vector3(midX,eyeLine,paintZ),base=new T.Vector3(),forward=new T.Vector3();
 const target=new T.Vector3(.33,-2.22,-30.98),atWall=new T.Vector3(midX,eyeLine,boardZ);
 const initial=new T.Quaternion(),aim=new T.Quaternion();
 const css=document.createElement('style');css.textContent=`
 body.looking323 > :not(canvas):not(script):not(style):not(audio):not(#touchpad):not(#return323){visibility:hidden!important}
 body.looking323 #touchpad{opacity:0!important}
 body.looking323 canvas{cursor:zoom-out}
 body.looking323::after{content:'';position:fixed;inset:0;background:#090604;opacity:var(--eye-cut,0);pointer-events:none;z-index:1100}
 #return323{position:fixed;left:50%;bottom:max(15px,env(safe-area-inset-bottom));transform:translateX(-50%);border:1px solid #bc996a80;background:#100d0bcb;color:#ecd9b9;padding:7px 15px;font:15px Georgia;z-index:1000;pointer-events:none;transition:opacity .35s}
 `;document.head.append(css);
 const tip=document.createElement('div');tip.id='return323';tip.hidden=true;document.body.append(tip);
 let elapsed=-1,armed=true,marked=false,inXR=false,rt,screen,lastXR=-1;
 const active=()=>elapsed>=0;
 function leave(){
  if(!active())return;
  elapsed=-1;armed=false;ink.visible=false;tip.hidden=true;document.body.classList.remove('looking323');
  document.body.style.removeProperty('--eye-cut');
  if(screen)screen.visible=false
 }
 function reset(){leave();armed=true}
 function update(dt,under,available){
  const p=rig.position;
  rear.visible=under&&p.z< -33&&p.x<6;
  plate.visible=p.y<-.3&&p.z< -27&&p.x<6;
  const xr=renderer.xr.isPresenting;
  if(!under||p.z< -35.29||p.z>=-34.11||Math.abs(p.x-midX)>.89){reset();return}
  if(!available||active()&&xr!==inXR){leave();return}
  if(!active()){
   if(!armed)return;
   const source=xr?head:camera;
   source.getWorldDirection(forward);
   if(xr&&!source.isCamera)forward.negate();
   if(!observationZone(p,forward))return;
   source.getWorldPosition(base);source.getWorldQuaternion(initial);
   view.position.copy(base);view.lookAt(atWall);aim.copy(view.quaternion);
   elapsed=0;marked=false;inXR=xr;lastXR=-1;
   if(!xr){
    document.body.classList.add('looking323');
    tip.textContent=matchMedia('(pointer:coarse)').matches?'Tocca per allontanarti':'Indietro o E per allontanarti';
    tip.style.opacity='1';tip.hidden=false
   }
  }
  const previous=elapsed;
  elapsed+=dt;
  if(!xr&&previous<.395){
   const fade=elapsed<.225?ease((elapsed-.112)/.113):1-ease((elapsed-.225)/.17);
   document.body.style.setProperty('--eye-cut',String(fade))
  }
  if(elapsed>1.92&&!tip.hidden)tip.style.opacity='0';
  if(elapsed>.75&&!marked){marked=true;onSeen()}
 }
 function render(){
  if(!active())return false;
  const align=!inXR&&elapsed<.225;
  const aspect=inXR?16/9:camera.aspect;
  view.aspect=aspect;
  if(align){
   view.position.copy(base);view.quaternion.copy(initial).slerp(aim,ease(elapsed/.225));
   view.fov=T.MathUtils.lerp(camera.fov,28,ease(elapsed/.225))
  }else{
   view.position.copy(eye);view.lookAt(target);
   const fit=aspect<1?Math.max(58,2*Math.atan(.316/aspect)*180/Math.PI):58;
   view.fov=fit+13*(1-ease((elapsed-(inXR?0:.225))/.39))
  }
  view.updateProjectionMatrix();view.layers.mask=camera.layers.mask;
  const carried=lantern.visible,held=hand.visible;
  lantern.visible=false;hand.visible=false;ink.visible=!align;
  try{
   if(!inXR){renderer.render(scene,view);return true}
   // A screen in XR avoids moving the headset's tracking origin.
   if(!rt){
    rt=new T.WebGLRenderTarget(1280,720);
    screen=mesh(head,new T.PlaneGeometry(2.64,1.485),new T.MeshBasicMaterial({map:rt.texture,depthTest:false,depthWrite:false,toneMapped:false}),0,0,-1.79);
    screen.renderOrder=9980
   }
   if(lastXR<0||elapsed-lastXR>1/24){
    const old=renderer.getRenderTarget(),before=renderer.xr.enabled;
    try{screen.visible=false;renderer.xr.enabled=false;renderer.setRenderTarget(rt);renderer.render(scene,view);lastXR=elapsed}
    finally{renderer.setRenderTarget(old);renderer.xr.enabled=before;screen.visible=true}
   }
   return false
  }finally{ink.visible=false;lantern.visible=carried;hand.visible=held}
 }
 return {get active(){return active()},get view(){return view},get plate(){return plate},get ink(){return ink},update,render,leave,reset}
}

