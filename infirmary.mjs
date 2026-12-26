import * as T from 'three';
import {obj,mesh,mat,grain,box,oval,cyl,ring,rod,path,lathe,bake,canvas,black,patina,gold,ivory,pi,tau} from './craft.mjs';
import {candles} from './night-wick.mjs';
const oak=grain('noce-220',0x896650),enamel=mat(0xc9c9b4,.12,.43),iron=mat(0x47483e,.46,.54),cloth=grain('lino_trama_v8',0xd6c6ab),glass=mat(0x402619,.24,.14,0x250e04);
export function article(p,i){
 if(i===0){
  const m=cloth;
  for(let j=0;j<2;j++){
   let x=.07*(j-.5);
   cyl(p,m,x,.051,j*.07,.056,.113).rotation.x=pi/2;
   for(let k=1;k<7;k++)ring(p,m,x,.051,.056+j*.07,.008*k,.0027);
   cyl(p,black,x,.051,.057+j*.07,.008,.003).rotation.x=pi/2
  }
  box(p,m,.109,.004,.046,.183,.007,.117)
 }else if(i===1){
  const watch=obj(p,0,.088,.022);watch.rotation.x=-.48;
  const dial=canvas(256,256,g=>{g.fillStyle='#ffedcd';g.fillRect(0,0,256,256);g.translate(128,128);g.textAlign='center';g.fillStyle='#21160c';g.font='23px Georgia';
   for(let k=0;k<12;k++){g.fillText(k||12,0,-80);g.rotate(pi/6)}g.rotate(.15);g.fillRect(-3,-74,6,75);g.rotate(2.42);g.fillRect(-4,-49,8,50)});
  cyl(watch,patina,0,0,0,.086,.027,.086,40).rotation.x=pi/2;
  mesh(watch,new T.CircleGeometry(.078,40),new T.MeshBasicMaterial({map:dial}),0,0,.015);ring(watch,gold,0,0,.016,.079,.006);
  cyl(watch,gold,0,.089,0,.012,.014);ring(watch,gold,0,.106,0,.015,.003);
  for(let j=0;j<19;j++){let a=j*.18;ring(p,patina,.097*Math.sin(a),.007,.086-.091*Math.cos(a),.011,.002,10).rotation.x=pi/2}
 }else{
  lathe(p,glass,0,0,0,[[0,0],[.054,0],[.058,.01],[.058,.128],[.052,.137],[.024,.149],[.023,.18],[.03,.181],[.03,.2],[0,.2]]);
  cyl(p,oak,0,.208,0,.022,.031);cyl(p,enamel,0,.075,0,.059,.073);
  box(p,patina,0,.075,.059,.011,.04,.003);box(p,patina,0,.075,.059,.04,.011,.003)
 }
 bake(p)
}
export function infirmary(parent){
 const set=obj(parent,6,0,-15);
 for(let d of [-1,1]){
  const rack=obj(set,d*1.14,0,.47);rack.rotation.y=-d*1.57;
  box(rack,oak,0,.88,0,1.29,1.72,.092);
  for(let y of [.15,.89,1.22,1.53,1.77])box(rack,oak,0,y,.102,1.31,.064,.305);
  for(let x of [-.61,.61])box(rack,oak,x,.85,.1,.086,1.79,.275);
  for(let x of [-.31,.31]){
   box(rack,oak,x,.502,.207,.536,.691,.1);box(rack,iron,x,.502,.259,.414,.52,.021);oval(rack,gold,x+.16,.5,.287,.032)
  }
  for(let j=0;j<12;j++){
   const h=.116+.069*Math.sin(j*3.71)**2,x=(j%6-2.5)*.167,y=j<6?.928:1.26;
   lathe(rack,j%3===0?enamel:glass,x,y,.137,[[0,0],[.046,0],[.049,.01],[.049,h*.78],[.047,h*.87],[.021,h],[.021,h+.027],[.026,h+.03],[.026,h+.037],[0,h+.037]],12);
   cyl(rack,cloth,x,y+h*.54,.137,.05,.058,.05,12);
   cyl(rack,oak,x,y+h+.046,.137,.019,.022,.017,10)
  }
 }
 const cot=obj(set,-.058,0,-.724);
 box(cot,iron,0,.554,0,2.13,.052,.656);
 box(cot,cloth,0,.64,0,2.05,.136,.627);
 oval(cot,cloth,-.76,.736,-.05,.252,.071,.237);
 for(let s of [-1,1]){
  for(let d of [-1,1]){cyl(cot,iron,s*1.031,.54,.31*d,.024,1.06);oval(cot,patina,s*1.031,1.08,.31*d,.043)}
  rod(cot,iron,[s*1.031,1,-.31],[s*1.031,1,.31],.019)
 }
 bake(set);
 candles(parent,[{x:5.09,y:1.801,z:-14.33,h:.22},{x:6.9,y:1.801,z:-14.47,h:.31}])
}
