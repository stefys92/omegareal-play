import * as T from 'three';
import {obj,mesh,mat,grain,box,oval,rod,path,ring,bake,canvas,pi,tau} from './craft.mjs';
let contact;
export function shade(parent,x,y,z,w,d){
 if(!contact){
  const map=canvas(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64);
   for(const [t,s] of [[0,'#100803e0'],[.47,'#130704b5'],[.76,'#15080045'],[1,'#180b0400']])g.addColorStop(t,s);
   c.fillStyle=g;c.fillRect(0,0,128,128)
  });
  contact=new T.MeshBasicMaterial({map,transparent:true,opacity:.8,depthWrite:false})
 }
 const a=mesh(parent,new T.PlaneGeometry(w,d),contact,x,y,z);a.rotation.x=-pi/2;return a
}
// Brushwork in a shared underglaze. Symbols for the oven are separate from the ornament.
let plateInk;
export function china(parent,x,y,z,scale=1){
 if(!plateInk){
  const map=canvas(384,384,(g,W,H)=>{
   g.translate(W/2,H/2);
   for(let r of [131,136,157,174,177]){
    g.strokeStyle=r===157?'#896124':'#183638';g.lineWidth=r===157?2:3;
    g.beginPath();g.arc(0,0,r,0,tau);g.stroke()
   }
   for(let j=0;j<32;j++){
    g.rotate(tau/32);
    g.fillStyle=j%4?'#153b40':'#884722';
    for(let d of [-1,1]){
     g.beginPath();g.ellipse(d*6,151,3.8,10,d*.88,0,tau);g.fill()
    }
    g.beginPath();g.arc(0,165,3.6,0,tau);g.fill()
   }
  });
  plateInk=new T.MeshBasicMaterial({map,transparent:true,opacity:.92,depthWrite:false,alphaTest:.14})
 }
 const a=mesh(parent,new T.RingGeometry(.105*scale,.162*scale,64),plateInk,x,y,z);
 const {position:p,uv}=a.geometry.attributes;
 for(let i=0;i<p.count;i++){
  const r=Math.hypot(p.getX(i),p.getY(i))/scale;
  p.setZ(i,(r-.096)*.487*scale);
  uv.setXY(i,.5+p.getX(i)/(.324*scale),.5+p.getY(i)/(.324*scale))
 }
 a.rotation.x=-pi/2;
}
export function dressKitchen(house,x,y,z,brass){
 const set=obj(house,x,y,z),linen=grain('lino_trama_v8',0xbaac94),stripe=mat(0x632a24);
 const utensil=mat(0x827667,.54,.42);
 for(const [a,b,w,d] of [[-.22,.23,.339,.339],[-.22,-.16,.411,.409],[.37,-.14,.186,.186],[.22,.25,.396,.27]])shade(set,a,.003,b,w,d);
 china(set,-.24,.026,.23,.846);
 // Folded napkin and spoon on the free end of the actual tabletop.
 const place=obj(set,.085,0,-.153);place.rotation.y=.088;
 box(place,linen,0,.009,0,.211,.014,.316);
 box(place,linen,-.049,.019,.004,.103,.007,.32);
 for(let d of [-.118,-.108,.109,.12])box(place,stripe,0,.024,d,.21,.001,.004);
 const spoon=obj(place,0,.032,0);spoon.rotation.y=-.24;
 oval(spoon,utensil,0,0,-.099,.028,.009,.042,20);
 rod(spoon,utensil,[0,0,-.069],[0,.002,.088],.005,.007);
 oval(spoon,utensil,0,.002,.095,.013,.004,.025);
 for(let d of [-1,1]){
  const rail=obj(set,d*.558,-.062,0);rail.rotation.z=pi/2;
  for(let k of [-.305,.31])oval(rail,brass,0,0,k,.009,.009,.009)
 }
 bake(set)
}
export function border(set,metal,x,y,z,w,d,r=.004){
 for(let side of [-1,1]){
  box(set,metal,x+side*w/2,y,z,r,.004,d);
  box(set,metal,x,y,z+side*d/2,w,.004,r)
 }
}
export function fleuron(parent,m,x,y,z,scale,angle){
 const a=obj(parent,x,y,z);a.rotation.y=angle;a.scale.setScalar(scale);
 for(let side of [-1,1]){
  path(a,m,.019,[[0,0,0],[.47*side,0,.12],[.72*side,0,.55],[.45*side,0,.68],[.34*side,0,.4],[.51*side,0,.39]],11,4);
  oval(a,m,side*.174,0,.337,.072,.037,.225,7).rotation.y=side*.51
 }
 oval(a,m,0,0,.63,.096,.041,.283,8)
}
export function corners(set,m,w,d,y,q){
 for(let i=0;i<4;i++){
  const a=pi*.25+i*pi*.5;
  fleuron(set,m,-Math.sign(Math.sin(a))*w*.5,y,-Math.sign(Math.cos(a))*d*.5,q,a)
 }
}
