import * as T from 'three';
import {obj,mesh,mat,grain,box,oval,cyl,ring,rod,path,lathe,bake,canvas,black,patina,gold,ivory,pi,tau} from './craft.mjs';
import {candles} from './night-wick.mjs';
import {hitbox} from './focus.mjs';
import {engage,stopped,X,TOP} from './rules319.mjs';

export {X,TOP,stairHeight,stairBlock} from './rules319.mjs';
export function bellRoom(scene){
 const room=obj(scene,X,0,0);room.visible=false;
 let built=false,devices,clock=0,pendulum,api,weights,angles=[1,1,2],spin=0,hold=0,done=false;
 function build(){
  if(built)return;built=true;
  const fixed=obj(room),oak=grain('noce-220',0x945630),stone=grain('conci-220',0xbbafa4),steel=grain('metallo_arrugginito',0x664c39,.51,.5);
  for(const m of [stone,oak,steel]){m.emissiveMap=m.map;m.emissive.setHex(0x885d42)}
  for(const d of [-1,1]){
   box(fixed,stone,d*2.59,7.36,0,.2,15.2,7.42);
   box(fixed,stone,0,7.36,d*3.59,5.23,15.2,.22);
   for(let z of [-3.23,0,3.23])box(fixed,oak,d*2.386,7,z,.165,14,.187);
   for(let y of [0,3.3,6.6,9.9,13.87])box(fixed,oak,d*2.38,y,0,.182,.194,7.19);
  }
  box(fixed,oak,0,14.4,0,5.13,.22,7.3);
  for(let i=0;i<4;i++){
   const h=i*3.3,dir=i%2?-1:1;
   for(let j=0;j<7;j++)box(fixed,oak,0,h-.088,dir*(2.045+j*.228),4.97,.176,.223);
   box(fixed,steel,0,h-.19,dir*2.03,4.92,.17,.176);
   box(fixed,oak,0,h-.32,dir*2.68,4.92,.344,.268)
  }
  const bank=[];
  for(let i=0;i<3;i++){
   const d=i%2?-1:1,xx=-1.42*d;
   for(let j=0;j<18;j++){
    const y=i*3.3+(j+1)*3.3/18,z=d*(1.94-(j+.5)*3.88/18);
    box(fixed,oak,xx,y-.093,z,1.81,.184,.217);
    box(fixed,patina,xx,y+.002,z+d*.096,1.79,.019,.016);
    for(let side of [-1,1]){
     const x=xx+.817*side;
     cyl(fixed,steel,x,y+.51,z,.025,1.025,.028,9);oval(fixed,patina,x,y+.75,z,.049);
     if(!j||j===17){cyl(fixed,oak,x,y+.59,z,.084,1.215,.096);oval(fixed,gold,x,y+1.22,z,.112)}
    }
    if(j%6===3){
     box(fixed,steel,-d*2.17,y+1,z,.46,.05,.22);
     bank.push({x:-2.116*d,y:y+1.027,z,h:.323,r:.046})
    }
   }
   for(let side of [-1,1])rod(fixed,oak,[xx+side*.817,i*3.3+1.02,1.94*d],[xx+side*.817,i*3.3+4.32,-1.94*d],.072);
   box(fixed,oak,0,i*3.3+1.72,-3.412*d,1.26,2.77,.091);
   const slit=mat(0x394d65,.1,.25,0x354e74);
   for(let u of [-.22,.22])box(fixed,slit,u,i*3.3+1.75,-3.345*d,.32,1.96,.07);
   for(let u of [-.65,0,.65])box(fixed,steel,0,i*3.3+1.72+u,-3.3*d,.97,.033,.036)
  }
  for(let i=0;i<24;i++)box(fixed,oak,1.047,TOP-.083,-1.92+.224*i,2.84,.166,.22);
  for(let i=0;i<15;i++)cyl(fixed,steel,-.366,TOP+.47,-1.82+i*.27,.032,.97);
  box(fixed,oak,-.37,TOP+.957,.133,.107,.095,4.28);
  const hatch=box(fixed,oak,-1.45,1.39,3.32,1.73,2.76,.112);ring(fixed,patina,-.928,1.32,3.245,.09,.019);
  const upper=obj(room,.91,TOP,3.16);upper.rotation.y=pi;const trim=obj(upper);
  const dial=canvas(1024,1024,(a,W)=>{
   a.translate(512,512);a.scale(-1,1);const g=a.createRadialGradient(61,74,14,0,0,521);g.addColorStop(0,'#fffae4');g.addColorStop(.71,'#ffdda0');g.addColorStop(1,'#b37739');a.fillStyle=g;a.fillRect(-512,-512,1024,1024);
   for(let k=0;k<20000;k++){a.fillStyle=k%2?'#86451021':'#fffbea38';a.fillRect(Math.random()*1024-512,Math.random()*1024-512,4,3)}
   a.fillStyle=a.strokeStyle='#372116';a.textAlign='center';a.font='bold 102px Georgia';
   for(let i=0;i<60;i++){
    a.fillRect(-3,-493,6,i%5?21:53);
    if(!(i%5)){a.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-333);a.fillRect(-2,-321,4,305)}
    a.rotate(pi/30)
   }
  });
  mesh(trim,new T.CircleGeometry(1.502,96),new T.MeshBasicMaterial({map:dial}),0,2.21,0);
  for(let r of [1.01,1.32,1.52,1.582])ring(trim,r>1.5?patina:steel,0,2.21,.016,r,r>1.5?.046:.016,80);
  box(trim,oak,0,.771,.39,3.026,.31,.628);
  for(let d of [-1,1]){
   box(trim,oak,d*1.374,.433,.39,.166,.9,.279);
   box(trim,steel,d*1.205,1.571,.456,.067,1.36,.096);
   for(let i=0;i<24;i++)ring(trim,patina,d*1.286,2.75-i*.068,.66,.041,.008,10).rotation.y=(i%2)*pi/2;
   cyl(trim,patina,d*1.286,1.04,.66,.096,.346);
   bank.push({x:.91+d*1.065,y:TOP+.948,z:2.55,h:.286,r:.05})
  }
  pendulum=obj(upper,0,2.62,.212);
  cyl(pendulum,patina,0,-1.076,0,.028,2.162);oval(pendulum,gold,0,-2.163,0,.19,.208,.073,24);
  bake(pendulum);
  devices=[];weights=[];
  for(let i=0;i<3;i++){
   const x=(i-1)*.674,y=1.521,g=obj(upper,x,y,.813);
   for(let r of [.292,.225,.086])ring(g,r>.25?gold:patina,0,0,0,r,.028,44);
   for(let j=0;j<24;j++){
    const a=j*tau/24;
    box(g,patina,.329*Math.sin(a),.329*Math.cos(a),0,.047,.061,.079).rotation.z=-a;
    if(j%4===0)rod(g,patina,[0,0,0],[.27*Math.sin(a),.27*Math.cos(a),0],.023)
   }
   oval(g,steel,0,0,.032,.074,.074,.039);
   for(let j=0;j<4;j++)oval(g,gold,.046*Math.sin(j*pi/2),.046*Math.cos(j*pi/2),.072,.009);
   const mark=mat(0x20bb85,.36,.19,0x19b378);
   box(g,mark,0,.245,.052,.044,.143,.024);
   oval(trim,mark,x,y+.435,.83,.043,.073,.043);
   rod(trim,steel,[x,y,0],[x,y,.8],.044);
   bake(g);devices.push(g);weights.push(hitbox(upper,x,y,.849,.655,.671,.124))
  }
  lathe(trim,patina,-.86,0,.84,[[0,0],[.187,.01],[.184,.08],[.10,.12],[.073,.82],[.129,.89],[.172,.92],[.172,.957],[0,.957]],32);
  for(const h of [.085,.915,.958])ring(trim,gold,-.86,h,.84,.17,.009,30).rotation.x=pi/2;
  bake(trim);bake(fixed);candles(room,bank)
 }
 const spec={world:true,eye:[X+.91,TOP+1.71,.653],at:[X+.91,TOP+1.586,2.39],span:1.946,ratio:1.38,
  reset(){angles=[1,1,2];hold=spin=0;done=false},
  begin(a){api=a;a.bind(weights);api.say('Allinea le tre tacche verdi in alto. Ogni ruota trascina la successiva al contrario.')},
  select(i){if(done||spin>0)return;angles=engage(angles,i);spin=.27;if(stopped(angles)){done=true;hold=2.45;api.say('Il tempo si è fermato…');api.fx('drop')}},
  tick(dt){if(done&&(hold-=dt)<=0){api.finish()}},
  exit(){if(done&&hold>0){angles=[1,1,2];done=false}}
 };
 function tick(dt,solved){
  if(!room.visible)return;
  spin=Math.max(0,spin-dt);
  if(!done||hold<=0)clock+=dt;
  pendulum.rotation.z=Math.sin(clock*2.3)*.286;
  devices.forEach((g,i)=>{let diff=-(solved?0:angles[i])*pi/2-g.rotation.z;
   g.rotation.z+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*12))})
 }
 return {room,build,tick,spec,get frozen(){return done&&hold>0}}
}
