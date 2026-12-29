import {casting} from './fonderia322.mjs';
import {antique} from './craft.mjs?v=323';
import * as T from 'three';
import {obj,mesh,mat,grain,box,oval,cyl,ring,rod,path,lathe,bake,canvas,black,patina,gold,ivory,pi,tau} from './craft.mjs?v=323';
import {candles} from './night-wick.mjs';
export const church=[33.6,0,-15.07];
export const belfry=[church[0],16.87,church[2]];
export function tower({scene}){
 const root=obj(scene,...church),m=obj(root),arm=obj(root,0,18,0),details=obj(root);
 const stone=grain('pietra_muschio',0xffffff,.97,0),mould=grain('calcare-220',0xd1c4ab),damp=grain('pietra_muschio',0xaaa897,.97,0);
 stone.normalScale.setScalar(.7);damp.normalScale.setScalar(.7);
 for(const m of [stone,mould]){m.emissiveMap=m.map;m.emissive.setHex(0x706256)}
 const slates=grain('tegole_v8',0x586677,.83,.14),oak=grain('legno_porta_verticale',0x92603e),alloy=antique(0xe4c79e);
 // Soft baked bounce, kept on the same PBR maps. No local shadow lights.
 for(const [surface,tint] of [[oak,0xcc9b70],[damp,0x897f72],[slates,0x564f4b]]){
  surface.emissiveMap=surface.map;surface.emissive.setHex(tint)
 }
 const wrought=grain('metallo_arrugginito',0x907b69,.73,.4);
 wrought.emissiveMap=wrought.map;wrought.emissive.setHex(0xc3a080);
 const pull=antique(0xffda99);
 pull.roughness=.39;pull.emissiveMap=pull.map;pull.emissive.setHex(0xa67240);
 const bead=mat(0xb78d57,.48,.5,0x503217);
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
   if(trim===timber){
    box(u,trim,X,k/2,.058,r*1.64,k,.257);
    for(const y of [.23,k-.08]){
     box(u,wrought,X,y,.058,r*1.83,.146,.279);
     for(const side of [-1,1])oval(u,pull,X+side*.094,y,.2,.019,.019,.012)
    }
    const curve=new T.CubicBezierCurve3(new T.Vector3(X,k,.058),new T.Vector3(X,k+w*.31,.058),new T.Vector3(.23*w*d,h-w*.16,.058),new T.Vector3(0,h,.058));
    const g=new T.TubeGeometry(curve,24,.154,12,false),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*curve.getLength()/1.45,uv.getY(i)*.67);
    mesh(u,g,trim);
    if(d===1){
     box(u,wrought,0,h,.056,.21,.21,.325).rotation.z=pi/4;
     oval(u,pull,0,h,.224,.036,.036,.019)
    }
    continue
   }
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
 for(const [y,w,h] of [[.26,5.28,.6],[.63,5.14,.16],[5.98,5.12,.155],[9.84,5.02,.16],[10.02,5.21,.17],[14.13,5.09,.17],[14.34,5.44,.22],[14.56,5.23,.16],[19.65,5.42,.28],[19.9,5.62,.21]]){
  if(y<1){
   box(m,damp,0,y,-.235,w,h,w-.47);
   for(const d of [-1,1])box(m,damp,d*(w/4+.68),y,w/2-.234,w/2-1.36,h,.47)
  }else box(m,mould,0,y,0,w,h,w)
 }
 // Footings terminate at each jamb, never across the doorway.
 // One solid timber cap per corner. Both slopes share the same diagonal edge.
 const timber=grain('legno_vecchio',0xe8c59f,.83);
 timber.emissiveMap=timber.map;timber.emissive.setHex(0xb08861);
 for(let i=0;i<4;i++){
  const corner=obj(m);corner.rotation.y=i*pi/2;
  box(corner,timber,2.411,3.745,2.411,1.282,.114,1.282);
  const cap=box(corner,timber,2.41,4.412,2.41,1.2,1.24,1.2);
  const pos=cap.geometry.attributes.position;
  for(let j=0;j<pos.count;j++)if(pos.getY(j)>0){
   if(pos.getX(j)>0)pos.setX(j,.34);
   if(pos.getZ(j)>0)pos.setZ(j,.34);
  }
  cap.geometry.computeVertexNormals();
  box(corner,timber,2.28,5.059,2.28,1.012,.076,1.012);
  for(const [y,end] of [[3.92,2.984],[4.9,2.778]]){
   const span=end-1.81,mid=end-span/2;
   box(corner,wrought,mid,y,end,span,.06,.03).rotation.x=-.207;
   box(corner,wrought,end,y,mid,.03,.06,span).rotation.z=.207;
   for(const a of [1.92,end-.11]){
    oval(corner,bead,a,y,end+.016,.021,.021,.012,8);
    oval(corner,bead,end+.016,y,a,.012,.021,.021,8)
   }
  }
 }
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
 const dialM=new T.MeshBasicMaterial({map:dial,color:0xdbc699,fog:true});
 const hands=obj(root);
 for(let i=0;i<4;i++){
  const w=obj(m);w.rotation.y=i*pi/2;
  for(let d of [-1,1]){
   const x=d*2.235;
   box(w,stone,x,7.38,2.38,.575,14.47,.646);
   for(let k=0;k<8;k++){
    const width=.826-.009*k;
    box(w,k<2?damp:stone,x,.236+k*.475,2.51,width,.469,.91-.008*k);
   }
   for(const [h,r,v] of [[.11,.977,.21],[.29,.91,.144],[.417,.851,.088]])box(w,h<.35?damp:mould,x,h,2.513,r,v,r+.04);

   for(let y of [5.96,9.96,14.35])box(w,mould,x,y,2.49,.85,.138,.895);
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
   arch(w,0,.15,2.411,2.27,5.14,oak,timber,.182);
   arch(w,0,.15,2.572,2.53,5.45,null,stone,.105);
   // Recessed plank seams, forged iron, edging and studs.
   for(let n=-4;n<=4;n++){
    const X=n*.218,H=5.093-1.29*Math.abs(X)**1.39;
    box(w,black,X,.15+H/2,2.416,n===0?.025:.009,H,.014)
   }
   for(let d of [-1,1]){
    for(let y of [1.01,3.21]){
     box(w,wrought,.559*d,y,2.446,.946,.082,.043);
     box(w,wrought,.95*d,y,2.456,.104,.34,.059);
     cyl(w,wrought,.984*d,y,2.504,.039,.249,.039,12);
     for(const q of [-1,1]){
      path(w,wrought,.019,[[.88*d,y,2.464],[.715*d,y+.042*q,2.476],[.571*d,y+.192*q,2.477],[.445*d,y+.192*q,2.48],[.425*d,y+.141*q,2.479],[.487*d,y+.123*q,2.476]],12,5);
      oval(w,bead,.487*d,y+.123*q,2.48,.027,.027,.027,8)
     }
     for(const q of [-1,1])ring(w,wrought,.284*d,y+q*.087,2.48,.094,.021,16);
     for(let j=0;j<4;j++)oval(w,bead,d*(.27+.21*j),y,2.474,.018,.018,.018,8)
    }
    cyl(w,wrought,d*.19,1.817,2.451,.113,.052,.113,24).rotation.x=pi/2;
    ring(w,pull,d*.19,1.817,2.48,.093,.011,32);
    oval(w,pull,d*.19,1.817,2.514,.052,.052,.074,20);
    for(const dy of [-1,1])oval(w,pull,d*.19,1.817+dy*.066,2.478,.012);
    mesh(w,new T.TorusGeometry(.114,.023,12,48),pull,d*.19,1.703,2.544);
    for(let k=0;k<4;k++)box(w,wrought,d*.558,.528+k*.128,2.433,1.04,.022,.021);
    for(let k=0;k<3;k++)box(w,oak,d*.56,.42+.14*k,2.426,1.011,.108,.018);
    oval(w,gold,d*.19,1.817,2.537,.049)
   }
   for(let i=0;i<3;i++){
    box(w,i?stone:damp,0,.036+i*.063,2.903-.183*i,3.16-i*.21,.086,1.36-i*.334);
    box(w,mould,0,.075+i*.063,3.572-.35*i,3.192-i*.21,.032,.069)
   }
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
 // A-frame on two sleepers. Fixed trunnions run on Z, the clapper has its own pivot.
 const frame=obj(root,0,14.64,0),tongue=obj(arm,0,-.353,0);
 for(const d of [-1,1]){
  const z=d*1.434;
  box(frame,oak,0,.126,z,4.2,.252,.36);
  box(frame,oak,0,3.119,z,2.19,.248,.291);
  for(const q of [-1,1]){
   const x=q*1.688;
   box(frame,wrought,x,.258,z,.421,.092,.424);
   rod(frame,oak,[x,.255,z],[q*.436,3.129,z],.184,.152,8);
   box(frame,wrought,.681*q,3.126,z,.101,.31,.351);
   for(const y of [.61,2.61])cyl(frame,wrought,q*(1.688-(y-.255)*.435),y,z,.198,.117,.198,8).rotation.z=q*.411
  }
  box(frame,wrought,0,3.291,z,.498,.14,.395);
  cyl(frame,wrought,0,3.36,z,.203,.347,.203,24).rotation.x=pi/2;
  cyl(frame,bead,0,3.36,z+.174*d,.132,.066,.132,20).rotation.x=pi/2;
  cyl(frame,wrought,0,3.36,d*.701,.089,1.29,.089,16).rotation.x=pi/2;
  box(frame,oak,1.75*d,.23,0,.23,.22,3.15);
 }
 bake(frame);
 
 box(arm,oak,0,0,0,1.696,.324,.41);
 cyl(arm,wrought,0,-.179,0,.187,.178,.249,24);
 const bell=mesh(arm,casting('Ambrosiana'),alloy);
 alloy.side=T.DoubleSide;alloy.roughness=.49;
 for(let j=0;j<20;j++){
  const a=j*tau/20;const x=Math.sin(a),z=Math.cos(a);
  oval(arm,bead,.559*x,-.571,.559*z,.024,.044,.024,8)
 }
 for(const a of [0,pi/2,pi,pi*1.5]){
  const plaque=obj(arm,.596*Math.sin(a),-1.016,.596*Math.cos(a));plaque.rotation.y=a;
  plaque.rotation.x=-.19;box(plaque,bead,0,0,0,.044,.47,.031);box(plaque,bead,0,.082,0,.265,.042,.032)
 }
 bell.material.emissive.setHex(0x332014);
 for(const d of [-1,1]){
  box(arm,wrought,.593*d,0,0,.103,.371,.435);
  cyl(arm,bead,.593*d,0,.225,.037,.021,.037,10).rotation.x=pi/2;
  for(const z of [-.179,.179])box(arm,patina,d*.47,0,z,.113,.382,.036)
 }
 for(let [y,r] of [[-.417,.526],[-.496,.531],[-.658,.55],[-1.387,.744],[-1.572,.891],[-1.723,1.049]])ring(arm,bead,0,y,0,r,.014,44).rotation.x=pi/2;
 cyl(tongue,wrought,0,-.987,0,.052,1.998);
 oval(tongue,bead,0,-1.766,0,.182,.237,.182,20);
 ring(tongue,wrought,0,-1.77,0,.177,.017,20).rotation.x=pi/2;
 cyl(tongue,bead,0,-2.059,0,.06,.231,.083,14);bake(tongue);
 const lights=[];for(let d of [-1,1]){lights.push({x:d*.586,y:6.571,z:2.51,h:.332})}
 candles(root,lights);
 for(let i=0;i<3;i++){
  arch(m,-4.59-i*3.79,.2,-.54,3.61,5.43-i*.61,null,damp,.257);
  box(m,stone,-2.712-i*3.79,1.68,-.54,.82,3.47-i*.32,.94)
 }
 for(let i=0;i<42;i++){
  const scale=.62+.46*Math.cos(i*13.7);
  const piece=box(details,i%2?stone:damp,-2.84-(i*1.862)%11,.055,-.92+Math.cos(i*25.63)*1.41,.51*scale,.214+.127*Math.sin(i),.42*scale+.117);
  const v=piece.geometry.attributes.position;
  for(let n=0;n<v.count;n++)v.setY(n,v.getY(n)+.053*Math.sin(i+v.getX(n)*13+v.getZ(n)*5));
  piece.geometry.computeVertexNormals();piece.rotation.set(i*.3,i,i*2.816)
 }
 tongue.name='Battaglio';arm.remove(tongue);bake(m);bake(details);bake(arm);arm.add(tongue);bake(hands);
 // Bell detail can be culled inside the tower or behind the roof line.
 root.userData.frame=frame;
 // Keep the tower silhouette readable through the cemetery fog.
 for(const material of [stone,mould,timber,damp,slates,oak,alloy,light,shadow,lead,wrought,bead,pull]){
  material.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <fog_vertex>',[
    '#include <fog_vertex>','#ifdef USE_FOG','vFogDepth *= 0.39;','#endif'
   ].join('\n'));
  };
 }
 return {root,arm,tongue,details,frame}
}
