import * as T from 'three';
import {obj,mesh,mat,grain,box,oval,cyl,ring,rod,path,lathe,bake,canvas,black,patina,gold,ivory,pi,tau} from './craft.mjs';
import {seated} from './arthur.mjs';
import {candles} from './night-wick.mjs';
const tile=.081,coord=i=>tile*(i-3.5);
export function chessTable(group){
 group.rotation.y=-pi/2;
 const stand=obj(group),walnut=grain('noce-220',0x994523,.51),ebony=mat(0x291716,.23,.26,0x0d0502);
 const plate=canvas(1536,1536,(a,w)=>{
  a.fillStyle='#65301e';a.fillRect(0,0,w,w);
  const wood=(x,z,d,shade)=>{
   const g=a.createLinearGradient(x,z,x+d,z+d);g.addColorStop(0,shade[0]);g.addColorStop(.59,shade[1]);g.addColorStop(1,shade[0]);a.fillStyle=g;a.fillRect(x,z,d,d);
   a.save();a.beginPath();a.rect(x,z,d,d);a.clip();
   for(let j=0;j<d*1.7;j++){
    const u=j*.59,amp=1+3*Math.sin(j/29);
    a.strokeStyle=j%3?'#1f070813':'#ffb4691d';a.lineWidth=.2+Math.random()*1.8;
    a.beginPath();a.moveTo(x,z+u);for(let k=0;k<=d;k+=15)a.lineTo(x+k,z+u+amp*Math.sin(k*.07+j*.037)+7*Math.cos(k*.011+j*.019));a.stroke()
   }
   a.restore()
  };
  wood(0,0,1536,['#4f200d','#a74e1d']);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   a.save();a.translate(236+i*152,236+j*152);a.rotate((i+j)%2*pi/2);
   wood(-76,-76,152,(i+j)%2?['#26100a','#492316']:['#e1ba86','#fff2c7']);a.restore()
  }
  for(const d of [14,22,126,133,147,153]){a.strokeStyle=d%2?'#ffcd72':'#321810';a.lineWidth=5;a.strokeRect(d,d,w-d*2,w-d*2)}
  a.translate(768,768);
  for(let i=0;i<4;i++){a.rotate(pi/2);a.save();a.translate(-680,-680);a.strokeStyle='#e6ac58';a.lineWidth=4;
   for(let j=0;j<2;j++){a.scale(-1,1);a.beginPath();a.moveTo(0,0);a.bezierCurveTo(25,34,42,-55,19,-37);a.bezierCurveTo(7,-31,39,-6,57,-38);a.stroke()}
   a.restore()}
 });
 const m=new T.MeshStandardMaterial({map:plate,roughness:.29,emissiveMap:plate,emissive:0x432813,bumpMap:plate,bumpScale:.0018});
 const width=.648*1536/1216;
 const plane=mesh(stand,new T.PlaneGeometry(width,width),m,0,.001,0);plane.rotation.x=-pi/2;
 for(const [w,y,h,material] of [[.829,-.02,.04,walnut],[.818,-.043,.009,gold],[.795,-.072,.05,walnut],[.776,-.104,.015,ebony],[.753,-.122,.023,walnut],[.352,-.734,.046,walnut],[.401,-.761,.012,gold],[.434,-.802,.068,walnut],[.481,-.843,.022,ebony],[.501,-.87,.043,walnut]])box(stand,material,0,y,0,w,h,w);
 lathe(stand,walnut,0,0,0,[[.146,-.717],[.161,-.696],[.152,-.678],[.114,-.658],[.115,-.63],[.092,-.606],[.13,-.559],[.147,-.501],[.143,-.457],[.123,-.414],[.092,-.381],[.07,-.359],[.062,-.297],[.079,-.235],[.115,-.205],[.137,-.188],[.128,-.163],[.19,-.144],[.197,-.117]],56);
 for(const [r,y] of [[.144,-.687],[.109,-.625],[.084,-.368],[.123,-.176]])ring(stand,patina,0,y,0,r,.008).rotation.x=pi/2;
 for(let j=0;j<32;j++){
  const a=j*pi/16;oval(stand,patina,.137*Math.cos(a),-.675,.137*Math.sin(a),.013);
  if(j%2===0)path(stand,patina,.004,[[.1,-.595],[.145,-.521],[.144,-.465],[.11,-.406]].map(([r,y])=>[r*Math.sin(a),y,r*Math.cos(a)]))
 }
 for(let i=0;i<4;i++){
  const c=obj(stand);c.rotation.y=i*pi/2;
  for(let j=0;j<3;j++)oval(c,patina,.228+.022*j,-.936,.264-.022*j,.025,.044,.026);
  oval(c,patina,.224,-.902,.224,.056,.046,.057);
  for(let j=0;j<8;j++){const a=j*pi/4;oval(c,gold,.361+.017*Math.sin(a),.005,.361+.017*Math.cos(a),.005,.004,.013).rotation.y=a}
  oval(c,gold,.361,.006,.361,.01,.006,.01);
  for(let side of [0,1]){
   const flourish=pts=>pts.map(([x,z])=>side?[z,.005,x]:[x,.005,z]);
   path(c,gold,.0022,flourish([[.35,.373],[.288,.336],[.234,.383],[.247,.389],[.26,.381],[.248,.367]]),28);
   for(let j=0;j<5;j++)oval(c,gold,...flourish([[.322-j*.012,.37+.008*Math.cos(j)]])[0],.004,.003,.012).rotation.y=side?.8:-.67
  }
  box(c,gold,0,-.013,.415,.811,.003,.003)
 }
 bake(stand);
 const token=(x,z,kind)=>{
  const o=obj(group,coord(x),.003,coord(z)),finish=kind===0?ivory:black;
  const scale=kind===2?.71:1;
  lathe(o,finish,0,0,0,[[.001,0],[.033,0],[.035,.005],[.034,.009],[.029,.013],[.03,.017],[.026,.022],[.021,.025],[.015,.034],[.013,.043],[.011,.052],[.01,.067],[.015,.071],[.022,.074],[.022,.077],[.015,.08],[.012,.084],[0,.084]],40);
  ring(o,gold,0,.012,0,.031,.001).rotation.x=pi/2;
  if(kind===1){
   lathe(o,finish,0,.08,0,[[.012,0],[.018,.01],[.018,.023],[.022,.027],[.023,.031],[.014,.033],[0,.033]]);
   box(o,gold,0,.125,0,.006,.032,.006);box(o,gold,0,.129,0,.022,.006,.006)
  }else if(kind===2)oval(o,finish,0,.096,0,.021,.022,.021,24);
  else{
   const h=new T.Shape();h.moveTo(-.029,0);h.bezierCurveTo(-.027,.058,-.014,.078,.013,.07);h.lineTo(.018,.079);h.lineTo(.022,.064);h.lineTo(.046,.036);h.lineTo(.04,.023);h.lineTo(.033,.023);h.lineTo(.011,.036);h.lineTo(.023,.002);
   mesh(o,new T.ExtrudeGeometry(h,{depth:.014,bevelSize:.004,bevelThickness:.004,bevelSegments:4}),ivory,0,.078,-.007);
   for(const d of [-1,1]){
    oval(o,patina,.017,.131,d*.011,.0036);oval(o,patina,.037,.111,d*.011,.0021);
    for(let k=0;k<8;k++)path(o,gold,.0017,[[-.024+k*.0015,.087+.008*k,0],[-.029+k*.0019,.095+.007*k,d*.008],[-.017+k*.002,.092+.007*k,d*.012]],8)
   }
  }
  o.scale.setScalar(scale);bake(o);
  const shadow=mesh(o,new T.CircleGeometry(.039,32),new T.MeshBasicMaterial({color:0x200f08,transparent:true,opacity:.46}),0,.0001,0);shadow.rotation.x=-pi/2;
  return o
 };
 const horse=token(1,5,0),king=token(5,3,1),pawn=token(6,6,2);
 const seat=obj(group,0,-.98,-.643);
 seat.rotation.y=.048;
 seated(seat).catch(e=>console.error('Cella',e));
 const chair=obj(seat);
 box(chair,walnut,0,.492,0,.47,.072,.46);box(chair,walnut,0,.876,-.207,.472,.76,.048);
 for(let d of [-1,1])for(let q of [-1,1])cyl(chair,walnut,d*.178,.25,q*.182,.027,.49);
 bake(chair);
 candles(group,[{x:-.373,y:.007,z:-.267,h:.194,r:.029},{x:-.374,y:.007,z:-.194,h:.135,r:.025}]);
 const cursor=mesh(group,new T.PlaneGeometry(.079,.079),new T.MeshBasicMaterial({color:0xffbe4c,transparent:true,opacity:.46,depthWrite:false}),0,.005,0);cursor.rotation.x=-pi/2;cursor.visible=false;
 return {group,horse,king,cursor}
}
export function gameChess(ctx,b,win){
 const eye=new T.PerspectiveCamera(51,1,.04,50),ray=new T.Raycaster(),v=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0),2.619);
 const label=document.createElement('div');label.style.cssText='position:fixed;z-index:19990;bottom:2%;left:50%;transform:translateX(-50%);width:max-content;max-width:94vw;background:#150d08ee;color:#fce0a7;border:1px solid #ba8f50;padding:12px 20px;font:clamp(14px,2.4vw,20px) Georgia;cursor:pointer';document.body.append(label);label.hidden=true;
 let active=false,x=1,z=5,i=1,j=5;
 function say(s){label.textContent=s+'　·　Esci ×';if(ctx.renderer.xr.isPresenting)ctx.notify(s)}
 function mark(){b.cursor.visible=true;b.cursor.position.set(coord(i),.006,coord(j))}
 function open(){
  active=true;ctx.reset();x=i=1;z=j=5;b.horse.position.set(coord(x),.003,coord(z));b.king.visible=true;mark();
  say('Il cavallo bianco cattura il re in due salti. Scegli la casella di arrivo.');label.hidden=ctx.renderer.xr.isPresenting
 }
 function close(){
  if(!active)return;active=false;label.hidden=true;b.cursor.visible=false;ctx.reset()
 }
 function move(){
  if((x-i)**2+(z-j)**2!==5||i===6&&j===6){say('Il cavallo si muove a L. Due caselle in una direzione e una di lato.');return}
  if(x===1&&z===5){x=i;z=j;say('Un ultimo salto per raggiungere il re.')}
  else if(i===5&&j===3){b.king.visible=false;close();win();x=i;z=j}
  else{x=i=1;z=j=5;say('Il re è salvo. Riparti dal cavallo.')}
  b.horse.position.set(coord(x),.003,coord(z));ctx.fx('click');if(active)mark()
 }
 function hit(){
  if(!ray.ray.intersectPlane(plane,v))return false;
  b.group.worldToLocal(v);
  let u=Math.floor(v.x/tile+4),w=Math.floor(v.z/tile+4);
  if(u<0||w<0||u>=8||w>=8)return false;i=u;j=w;mark();return true
 }
 function press(e){if(!active||!ctx.renderer.xr.isPresenting||!e?.target)return;ray.setFromXRController(e.target);if(hit())move();else close()}
 for(const type of ['keydown','pointerdown','pointermove','mousedown','mousemove','touchstart','touchmove','click']){
  window.addEventListener(type,e=>{
   if(!active)return;
   e.stopImmediatePropagation();
   if(type==='keydown'){
    if(e.code==='Escape')return close();
    if(e.code==='Enter'||e.code==='KeyE')return move();
    i=T.MathUtils.clamp(i+Number(e.code==='ArrowRight')-Number(e.code==='ArrowLeft'),0,7);
    j=T.MathUtils.clamp(j+Number(e.code==='ArrowDown')-Number(e.code==='ArrowUp'),0,7);mark()
   }
   if(e.target===label){if(type==='click')close();return}
   if(type!=='click'&&type!=='pointermove')return;
   const r=ctx.renderer.domElement.getBoundingClientRect();
   ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},eye);
   if(hit()&&type==='click')move()
  },true)
 }
 function render(){
  if(!active||ctx.renderer.xr.isPresenting)return false;
  eye.aspect=ctx.camera.aspect;eye.fov=2*Math.atan(.474/Math.min(1,eye.aspect))*180/pi;eye.updateProjectionMatrix();eye.layers.mask=ctx.camera.layers.mask;
  eye.position.set(42.246,-1.62,-5.51);eye.lookAt(42.73,-2.62,-5.51);
  const l=ctx.caretaker.carriedLantern,visible=l.visible;l.visible=false;try{ctx.renderer.render(ctx.scene,eye)}finally{l.visible=visible}return true
 }
 return {get active(){return active},open,close,render,press}
}
