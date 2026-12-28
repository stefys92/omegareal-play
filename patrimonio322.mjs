import * as T from 'three';
import {casting} from './fonderia322.mjs';
import {obj,mesh,mat,grain,box,oval,cyl,ring,rod,path,lathe,bake,antique,patina,black,pi,tau} from './craft.mjs?v=323';
function bounce(m,color){m.emissiveMap=m.map;m.emissive.setHex(color);return m}
const gold=antique(0xc9a269),bronze=bounce(grain('metallo_arrugginito',0xac8c6b,.71,.37),0x926949);
const oxidation=bounce(grain('metallo_arrugginito',0x58463a,.83,.49),0x584336);
const limestone=bounce(grain('calcare-220',0xb6aea7),0x716757);
const marble=bounce(grain('conci-220',0x938675),0x716153);
const rivet=(p,x,y,z,s=.01)=>oval(p,gold,x,y,z,s,s,s*.71,8);
export function padlock(g,sh){
 const core=obj(g);
 const hole=new T.Path();hole.absarc(0,.026,.023,-pi*.37,pi*1.37,false);
 hole.lineTo(-.014,-.028);hole.lineTo(.014,-.028);hole.closePath();sh.holes.push(hole);
 const raw=new T.ExtrudeGeometry(sh,{depth:.085,bevelEnabled:true,bevelSize:.006,bevelThickness:.008,bevelSegments:3,curveSegments:18});
 const uv=raw.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,.51+uv.getX(i)*1.79,.49+uv.getY(i)*1.94);
 mesh(core,raw,bronze);
 const edge=sh.getSpacedPoints(72);edge.pop();
 for(const [scale,width,m] of [[.989,.005,gold],[.916,.003,oxidation],[.861,.0018,gold]]){
  const curve=new T.CatmullRomCurve3(edge.map(v=>new T.Vector3(v.x*scale,v.y*scale,.093)),true);
  mesh(core,new T.TubeGeometry(curve,74,width,5,true),m)
 }
 for(const d of [-1,1]){
  const scroll=[[.042,.059],[.076,.12],[.121,.122],[.144,.093],[.128,.074],[.109,.089],[.118,.1]];
  path(core,gold,.004,scroll.map(([x,y])=>[d*x,y,.098]),19,5);
  path(core,oxidation,.005,[[.114*d,.051,.097],[.101*d,.018,.097],[.045*d,-.059,.097],[0,-.116,.097]]);
  for(let n=0;n<3;n++)rivet(core,d*(.07+.019*n),-.023+.023*n,.098,.006);
  cyl(core,oxidation,d*.105,.171,.04,.034,.033,.036,16);
  cyl(core,gold,d*.105,.19,.04,.035,.005,.035,16)
 }
 rivet(core,0,-.093,.1,.011);bake(core);
}
export function escutcheon(p){
 p.position.set(0,.015,.096);
 const plate=new T.Shape();plate.absarc(0,0,.066,0,tau);
 const slot=new T.Path();slot.absarc(0,.011,.021,-pi*.37,pi*1.37,false);slot.lineTo(-.014,-.042);slot.lineTo(.014,-.042);slot.closePath();plate.holes.push(slot);
 mesh(p,new T.ExtrudeGeometry(plate,{depth:.01,bevelSize:.002,bevelThickness:.002,bevelSegments:1}),gold);
 mesh(p,new T.CircleGeometry(.051,32),new T.MeshBasicMaterial({color:0x100807}),0,0,-.016);
 ring(p,oxidation,0,0,.011,.059,.004);
 for(const d of [-1,1])rivet(p,d*.045,0,.014,.006);bake(p)
}
export function gateEyes(p,side){
 const a=obj(p,side*.055-p.position.x,1.373,.017);
 box(a,oxidation,0,-.012,.02,.081,.187,.041);
 box(a,bronze,0,0,.054,.04,.035,.085);
 ring(a,bronze,0,0,.094,.038,.009,20).rotation.y=pi/2;
 for(const d of [-1,1])rivet(a,0,d*.068,.044,.008);bake(a)
}
export function votiveHall(scene,lid,x,z){
 const trim=obj(scene,x,0,z),relief=obj(lid);
 for(const d of [-1,1]){
  box(trim,limestone,0,d<0?.248:.729,-1.05,1.536,.113,2.104);
  box(trim,bronze,0,d<0?.319:.663,-1.05,1.505,.025,2.06);
  for(const a of [-1,1]){
   const X=.676*d,Z=-1.05+a*.948;
   cyl(trim,limestone,X,.486,Z,.079,.341,.093,10);
   for(const y of [.349,.619])cyl(trim,gold,X,y,Z,.095,.028,.095,12)
  }
  path(relief,gold,.009,[[.02*d,.178,.882],[.54*d,.178,.882],[.68*d,.178,.671],[.504*d,.178,-.89],[0,.178,-.89]],24,5);
  const a=obj(relief,.348*d,.188,.522);a.rotation.x=-pi/2;
  for(let j=0;j<2;j++){const h=j?gold:bronze;ring(a,h,0,0,.006,.097-j*.016,j?.009:.016,20)}
  for(const y of [-.57,.48]){const k=obj(relief,0,.19,y);k.rotation.x=-pi/2;ring(k,gold,0,0,0,.071,.011,18)}
  for(let j=0;j<5;j++)box(trim,marble,d*1.87,1.21+j*.2,-2.208,.19,.192,.163)
 }
 box(relief,gold,0,.199,0,.047,.021,1.16);box(relief,gold,0,.202,-.24,.552,.019,.042);
 const rose=obj(trim,0,.493,.001);
 for(let i=0;i<3;i++)ring(rose,i===1?bronze:gold,0,0,.014,.126-.019*i,.008,20);
 for(let k=0;k<8;k++){const a=tau*k/8;oval(rose,gold,.045*Math.sin(a),.045*Math.cos(a),.017,.017,.041,.013,8).rotation.z=-a}
 for(const d of [-1,1])for(let n=0;n<2;n++)path(rose,bronze,.013,[[d*.126,0,0],[d*.328,n?.109:-.109,0],[d*.56,0,0],[d*.49,n?-.061:.061,0],[d*.43,0,0]],15,5);
 bake(relief)
}
export function stand(g){
 const s=obj(g);mesh(s,casting('Candeliere'),bronze,0,-.109,0);
 for(const [r,h] of [[.125,.089],[.067,-.019],[.114,-.081]])ring(s,gold,0,h,0,r,.005,20).rotation.x=pi/2;
 cyl(s,oxidation,0,.101,0,.067,.015,.081,20)
}
export function urn(scene,x,z){
 const a=obj(scene,x,.85,z);mesh(a,casting('Urna'),limestone);
 for(const [y,r] of [[.059,.156],[.135,.099],[.392,.251],[.582,.185]])ring(a,bronze,0,y,0,r,.009,32).rotation.x=pi/2;
 cyl(a,oxidation,0,.556,0,.133,.039,.127,24)
}
export function carvedTomb(scene,x,z){
 const a=obj(scene,x,-1.98,z);
 for(const d of [-1,1]){
  for(const y of [-.358,-.099,-.041]){
   box(a,y===-.099?bronze:limestone,d*.842,y,0,.089,.041,2.876);
   box(a,y===-.099?bronze:limestone,0,y,d*1.425,1.712,.041,.081)
  }
  for(const e of [-1,1]){const k=obj(a,.86*d,-.21,1.405*e);cyl(k,marble,0,-.022,0,.077,.438,.092,12);for(const h of [.169,-.193])cyl(k,bronze,0,h,0,.093,.027,.093,12)}
  for(let k=-2;k<=2;k++){const p=obj(a,.859*d,-.234,k*.488);p.rotation.y=d*pi/2;ring(p,bronze,0,0,0,.087,.013,16);box(p,gold,0,0,.01,.014,.119,.022);box(p,gold,0,.019,.01,.074,.014,.022)}
 }
 bake(a);return a
}
export {bake as combine};
export function brocade(){
 const c=document.createElement('canvas');c.width=512;c.height=768;
 const p=c.getContext('2d');
 p.fillStyle='#e3daca';p.fillRect(0,0,512,768);
 function bud(x,y,s){
  p.save();p.translate(x,y);p.scale(s,s);
  for(let n=0;n<6;n++){
   p.rotate(pi/3);p.beginPath();p.moveTo(0,-2);p.bezierCurveTo(-8,-9,-5,-16,0,-19);
   p.bezierCurveTo(5,-16,8,-9,0,-2);p.stroke()
  }
  p.restore()
 }
 p.strokeStyle='#c2b299';p.lineWidth=1.6;
 for(let j=0;j<12;j++)for(let i=0;i<7;i++)bud(i*80+(j%2)*40,j*64,1);
 p.strokeStyle='#866949';p.lineWidth=2;
 for(let k of [14,19,58,66,472,494])p.strokeRect(k,0,512-2*k,768-k);
 for(let i=0;i<17;i++){bud(38,34+i*40,.95);bud(474,34+i*40,.95)}
 for(let i=0;i<11;i++)bud(56+40*i,729,1.08);
 p.strokeStyle='#fff7e2';p.lineWidth=1.8;
 for(let j=0;j<24;j++)for(const d of [33,479]){p.beginPath();p.arc(d,32*j,16,0,tau);p.stroke()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}

