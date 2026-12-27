import * as T from 'three';
import {obj,mesh,mat,grain,box,oval,cyl,ring,rod,path,lathe,bake,canvas,black,patina,gold,ivory,pi,tau} from './craft.mjs';
import {candles} from './night-wick.mjs';
export const church=[33.6,0,-15.07];
export const belfry=[church[0],16.87,church[2]];
export function tower({scene}){
 const root=obj(scene,...church),m=obj(root),arm=obj(root,0,18,0),details=obj(root);
 const stone=grain('conci-220',0xb4ada4),mould=grain('calcare-220',0xd1c4ab),damp=grain('pietra_muschio',0x827d68);
 for(const m of [stone,mould]){m.emissiveMap=m.map;m.emissive.setHex(0x706256)}
 const slates=grain('tegole_v8',0x586677,.83,.14),oak=grain('legno_porta_verticale',0x92603e),alloy=grain('metallo_arrugginito',0xe8c992,.45,.61);
 const light=mat(0x110d09,.2,.3,0x6f3a12),shadow=mat(0x110e0a),lead=mat(0x2d312f,.33,.68);
 function arch(parent,x,y,z,w,h,finish,trim=mould,r=.12){
  const u=obj(parent,x,y,z),k=h-w*.68;
  if(finish){
   let s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(-w/2,k);s.bezierCurveTo(-w/2,k+w*.31,-.23*w,h-w*.16,0,h);s.bezierCurveTo(.23*w,h-w*.16,w/2,k+w*.31,w/2,k);s.lineTo(w/2,0);s.closePath();
   const g=new T.ShapeGeometry(s),v=g.attributes.uv;for(let i=0;i<v.count;i++)v.setXY(i,.5+v.getX(i)/w,v.getY(i)/h);
   mesh(u,g,finish)
  }
  for(const d of [-1,1]){
   const X=w*d/2;
   cyl(u,trim,X,k/2,.01,r,k,r*1.14,10);
   cyl(u,trim,X,k,.01,r*1.61,r*1.68,r*1.3,10);
   cyl(u,trim,X,.18,.01,r*1.32,.37,r*1.56,10);
   path(u,trim,r,[[X,k,0],[.468*w*d,k+w*.2,0],[.323*w*d,k+w*.417,0],[.144*w*d,h-w*.102,0],[0,h,0]],14,9)
  }
  return u
 }
 function cross(p,x,y,z,r){
  box(p,lead,x,y,z,r*.065,r*1.28,r*.074);box(p,lead,x,y+.16*r,z,r*.88,.06*r,r*.073);
  for(let d of [-1,1]){oval(p,patina,x+d*r*.428,y+.16*r,z,.071*r);ring(p,lead,x+d*.134*r,y+.024*r,z,.112*r,.018*r,16)}
  oval(p,patina,x,y+.655*r,z,r*.078)
 }
 box(m,stone,0,7.14,0,4.76,14.61,4.76);
 for(const [y,w,h] of [[.26,5.28,.6],[.63,5.14,.16],[5.98,5.12,.155],[9.84,5.02,.16],[10.02,5.21,.17],[14.13,5.09,.17],[14.34,5.44,.22],[14.56,5.23,.16],[19.65,5.42,.28],[19.9,5.62,.21]])box(m,y<1?damp:mould,0,y,0,w,h,w);
 const dial=canvas(1024,1024,(a,W)=>{
  a.translate(512,512);const bg=a.createRadialGradient(0,0,32,0,0,512);
  bg.addColorStop(0,'#fff7d2');bg.addColorStop(.79,'#f3d9ac');bg.addColorStop(1,'#b59268');a.fillStyle=bg;a.fillRect(-512,-512,W,W);
  for(let i=0;i<46000;i++){a.fillStyle=i%2?'#54321119':'#fff9e627';a.fillRect(Math.random()*W-512,Math.random()*W-512,Math.random()*5+1,2)}
  a.strokeStyle=a.fillStyle='#1f1810';a.lineWidth=5;
  for(let r of [45,341,458,493]){a.beginPath();a.arc(0,0,r,0,tau);a.stroke()}
  a.textAlign='center';a.font='bold 102px Georgia';
  for(let i=0;i<60;i++){
   a.fillRect(-3,-488,6,i%5?18:32);if(i%5===0)a.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-364,185);a.rotate(tau/60)
  }
  a.fillStyle='#966731';a.font='38px Georgia';a.fillText('A · D   1 7 8 9',0,225);
  for(let j=0;j<12;j++){a.strokeStyle='#6b46253d';a.lineWidth=1.6;a.beginPath();a.moveTo(0,-503);a.lineTo(-17,-362);a.lineTo(22,-312);a.lineTo(-15,-160);a.stroke();a.rotate(3.12+j*.7)}
 });
 const dialM=new T.MeshBasicMaterial({map:dial,color:0xffe6c6,fog:false});
 const hands=obj(root);
 for(let i=0;i<4;i++){
  const w=obj(m);w.rotation.y=i*pi/2;
  for(let d of [-1,1]){
   const x=d*2.235;
   box(w,stone,x,7.38,2.38,.575,14.47,.646);
   box(w,damp,x,1.9,2.51,.79,3.8,.896);
   box(w,mould,x,4.39,2.75,.744,1.33,.24).rotation.x=-.26;
   for(let y of [.42,3.81,5.96,9.96,14.35])box(w,mould,x,y,2.49,.85,.138,.895);
   const win=arch(w,.598*d,6.53,2.392,.73,2.87,light,mould,.092);
   for(let j=0;j<4;j++)box(win,lead,0,.39+j*.562,.033,.69,.038,.045);
   for(let j=-1;j<2;j++)box(win,lead,j*.171,1.144,.029,.03,2.246,.04);
   box(w,mould,.598*d,6.51,2.48,1.063,.104,.33);
   box(w,stone,x,17.26,2.202,.796,5.47,.811);
   for(let y of [14.77,17.12,19.69,20.05])box(w,mould,x,y,2.195,.902,.186,.926)
  }
  arch(w,0,14.62,2.33,3.19,4.8,null,mould,.174);arch(w,0,14.62,2.15,2.95,4.55,null,stone,.115);
  for(const d of [-1,1])rod(w,mould,[d*2.21,17.39,2.51],[0,20.01,2.51],.157,.13);
  ring(w,patina,0,19.62,2.629,.177,.045,16);
  mesh(w,new T.CircleGeometry(1.855,80),dialM,0,12.08,2.404);
  for(const [r,t,mt] of [[1.86,.084,patina],[1.954,.059,mould],[1.77,.028,gold]])ring(w,mt,0,12.08,2.432,r,t,64);
  for(let d of [-1,1])for(let q of [-1,1]){
   ring(w,mould,1.61*d,12.08+q*1.58,2.431,.236,.036,16);
   for(let k=0;k<4;k++)oval(w,mould,1.61*d+.097*Math.sin(k*pi/2),12.08+q*1.58+.097*Math.cos(k*pi/2),2.449,.061)
  }
  const clock=obj(hands);clock.rotation.y=i*pi/2;
  for(let j=0;j<2;j++){
   const h=obj(clock,0,12.08,2.471+j*.037);h.rotation.z=j?pi*.86:pi*.61;
   box(h,black,0,.51,0,.079,j?1.99:1.55,.033);oval(h,lead,0,j?1.27:.984,0,.087,.211,.041)
  }
  oval(clock,patina,0,12.08,2.536,.151,.151,.06);
  if(!i){
   arch(w,0,.15,2.411,2.27,5.14,oak,mould,.182);
   arch(w,0,.15,2.572,2.53,5.45,null,stone,.105);
   box(w,black,0,2.695,2.435,.035,5.054,.067);
   for(let d of [-1,1]){
    for(let y of [1.01,3.21]){
     box(w,lead,.661*d,y,2.47,.851,.096,.053);
     for(const q of [-1,1])ring(w,lead,.284*d,y+q*.087,2.48,.094,.021,16);
     for(let j=0;j<4;j++)oval(w,patina,d*(.441+.17*j),y,2.505,.025)
    }
    ring(w,patina,d*.19,1.716,2.54,.114,.024);oval(w,gold,d*.19,1.817,2.537,.049)
   }
   for(let i=0;i<3;i++)box(w,stone,0,.045+i*.054,2.85-.193*i,3.1-i*.167,.107,1.45-i*.29)
  }
 }
 for(const x of [-2.204,2.204])for(const z of [-2.204,2.204]){
  box(m,stone,x,20.58,z,.71,1.67,.71);
  cyl(m,mould,x,21.82,z,0,1.68,.74,4).rotation.y=pi/4;
  cross(m,x,22.94,z,.52)
 }
 const spire=cyl(m,slates,0,24.316,0,.071,8.85,3.12,8);spire.rotation.y=pi/8;
 const uv=spire.geometry.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*9,uv.getY(j)*7);
 for(let i=0;i<8;i++){const a=i*pi/4+pi/8;rod(m,lead,[3.127*Math.sin(a),19.94,3.127*Math.cos(a)],[0,28.76,0],.059,.024)}
 oval(m,patina,0,28.72,0,.219);cross(m,0,29.88,0,1.79);
 box(m,oak,0,18.16,0,.436,.364,4.918);
 box(arm,oak,0,0,0,2.61,.326,.33);
 const bell=lathe(arm,alloy,0,0,0,[[0,-.165],[.354,-.19],[.481,-.275],[.548,-.448],[.578,-.74],[.63,-1.126],[.752,-1.452],[1.018,-1.729],[1.056,-1.83],[.961,-1.882],[.679,-1.551],[.55,-1.143],[.471,-.536],[0,-.34]],52);
 bell.material.emissive.setHex(0x532e13);
 for(let [y,r] of [[-.43,.55],[-.512,.566],[-1.309,.703],[-1.451,.765],[-1.752,1.043]])ring(arm,patina,0,y,0,r,.032,44).rotation.x=pi/2;
 cyl(arm,lead,0,-1.141,0,.055,1.736);oval(arm,patina,0,-1.996,0,.166,.231,.166);
 const lights=[];for(let d of [-1,1]){lights.push({x:d*.586,y:6.571,z:2.564,h:.332},{x:d*1.246,y:14.656,z:2.445,h:.413})}
 candles(root,lights);
 for(let i=0;i<3;i++){
  arch(m,-4.59-i*3.79,.2,-.54,3.61,5.43-i*.61,null,damp,.257);
  box(m,stone,-2.712-i*3.79,1.68,-.54,.82,3.47-i*.32,.94)
 }
 for(let i=0;i<42;i++)box(details,i%2?stone:damp,-2.84-(i*1.862)%11,.096,-.92+Math.cos(i*25.63)*1.41,.4,.32,.54).rotation.set(i*.3,i,i*2.816);
 bake(m);bake(details);bake(arm);bake(hands);
 // Keep the tower silhouette readable through the cemetery fog.
 for(const material of [stone,mould,damp,slates,oak,alloy,light,shadow,lead]){
  material.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <fog_vertex>',[
    '#include <fog_vertex>','#ifdef USE_FOG','vFogDepth *= 0.39;','#endif'
   ].join('\n'));
  };
 }
 return {root,arm,details}
}
