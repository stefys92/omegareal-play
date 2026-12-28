import * as T from 'three';
import {obj,mesh,mat,grain,box,oval,cyl,ring,rod,path,lathe,bake,canvas,black,patina,gold,ivory,pi,tau} from './craft.mjs?v=323';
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
  const tail=new T.PlaneGeometry(.17,.117,16,6),v=tail.attributes.position;
  for(let k=0;k<v.count;k++){
   const x=v.getX(k)+.085,y=v.getY(k);
   v.setXYZ(k,x,.006+.017*Math.exp(-32*x)+.004*Math.sin(62*x+y*13),y+.013*Math.sin(20*x))
  }
  tail.computeVertexNormals();m.side=T.DoubleSide;mesh(p,tail,m,.028,.002,.048);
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
  ring(p,glass,0,.185,0,.027,.005,24).rotation.x=pi/2;
  cyl(p,oak,0,.208,0,.022,.031);cyl(p,enamel,0,.075,0,.059,.073);
  box(p,patina,0,.075,.059,.011,.04,.003);box(p,patina,0,.075,.059,.04,.011,.003)
 }
 bake(p)
}
export function infirmary(parent){
 const set=obj(parent,6,0,-15);
 const bottleLabels=canvas(768,384,(g,W,H)=>{
  for(let i=0;i<6;i++){
   const x=i%3*256,y=Math.floor(i/3)*192;
   g.fillStyle='#c8ad7b';g.fillRect(x,y,256,192);
   for(let j=0;j<600;j++){g.fillStyle=j%3?'#7a3a111c':'#f6efdb36';g.fillRect(x+j*93%252,y+j*j*17%190,3,2)}
   g.save();g.translate(x+128,y+96);g.strokeStyle=g.fillStyle=i%3===0?'#34483c':'#582a1e';
   g.lineWidth=5;g.strokeRect(-117,-84,234,168);g.lineWidth=2;g.strokeRect(-108,-75,216,150);
   g.textAlign='center';g.fillRect(-6,-64,12,39);g.fillRect(-20,-51,40,12);
   g.font='bold 31px Georgia';g.fillText(['TINTURA','CANFORA','BALSAMO','ALCOLE','IODO','ARNICA'][i],0,18,184);
   g.font='italic 22px Georgia';g.fillText('Pozzo XVII',0,53);g.restore()
  }
 });
 const label=new T.MeshStandardMaterial({map:bottleLabels,roughness:.85});
 const lining=grain('lino_trama_v8',0x6a8079,.95);
 const trim=grain('noce-220',0xbba681,.84);

 for(let d of [-1,1]){
  const rack=obj(set,-1.14,.045,d>0?2.28:.47);rack.rotation.y=Math.PI/2;
  box(rack,oak,0,.88,0,1.29,1.72,.092);
  box(rack,trim,0,1.759,.092,1.349,.055,.352);
  for(const y of [.178,.907,1.228,1.544,1.787]){
   box(rack,patina,0,y,.256,1.305,.009,.009);
   for(let x of [-.61,.61])oval(rack,gold,x,y,.265,.009)
  }
  for(let y of [.15,.89,1.22,1.53,1.77])box(rack,oak,0,y,.102,1.31,.064,.305);
  for(let x of [-.61,.61])box(rack,oak,x,.85,.1,.086,1.79,.275);
  for(let x of [-.31,.31]){
   box(rack,oak,x,.502,.207,.536,.691,.1);box(rack,trim,x,.502,.259,.414,.52,.021);box(rack,oak,x,.502,.272,.361,.474,.021);oval(rack,patina,x+.16,.5,.299,.028);ring(rack,gold,x+.16,.475,.314,.028,.004,16)
  }
  for(let j=0;j<12;j++){
   if((j+3*d+9)%5===0)continue;
   const h=.11+.081*Math.sin(j*3.71+d)**2,x=(j%6-2.5)*.167+.023*Math.sin(7*j+d),y=j<6?.928:1.26;
   lathe(rack,j%3===0?enamel:glass,x,y,.137,[[0,0],[.046,0],[.049,.01],[.049,h*.78],[.047,h*.87],[.021,h],[.021,h+.027],[.026,h+.03],[.026,h+.037],[0,h+.037]],12);
   const k=(j*5+(j<6?0:3)+(d>0?2:0))%6;
   const page=new T.CylinderGeometry(.0505,.0505,.062,10,1,true,-.94,1.88);
   const v=page.attributes.uv;
   for(let a=0;a<v.count;a++)v.setXY(a,(k%3+.025+.95*v.getX(a))/3,(1-Math.floor(k/3)+.025+.95*v.getY(a))/2);
   mesh(rack,page,label,x,y+h*.51,.137).rotation.y=Math.sin(j*31+d)*.47;
   ring(rack,patina,x,y+h+.031,.137,.026,.004,12).rotation.x=pi/2;
   cyl(rack,oak,x,y+h+.046,.137,.019,.022,.017,10)
  }
 }
 const cot=obj(set,-.058,0,-.724);
 box(cot,iron,0,.554,0,2.13,.052,.656);
 const ticking=new T.BoxGeometry(2.05,.146,.627,24,4,8),corners=ticking.attributes.position;
 for(let j=0;j<corners.count;j++){
   const x=corners.getX(j),y=corners.getY(j),z=corners.getZ(j);
   const roll=Math.max(Math.abs(x)-.97,Math.abs(z)-.26,0);
   corners.setXYZ(j,x*(1-.013*(y/.073)**2),y*(1-roll*5.2)+.004*Math.sin(x*16+z*13),z*(1-.053*(y/.073)**2))
 }
 ticking.computeVertexNormals();mesh(cot,ticking,cloth,0,.641,0);
 for(let d of [-1,1])path(cot,cloth,.006,[[-.99,.656,d*.308],[-.39,.66,d*.316],[.43,.661,d*.315],[.986,.654,d*.308]]);
 oval(cot,cloth,-.76,.736,-.05,.252,.071,.237);
 const blanket=new T.PlaneGeometry(1,1,18,20),p=blanket.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getY(i),drop=Math.max(0,Math.abs(z)-.31);
  p.setXYZ(i,.478+x*.942+.037*Math.sin(7*z),.738-drop*1.14+.012*Math.sin(28*x+6*z)+.008*Math.cos(21*z+3*x),T.MathUtils.clamp(z,-.324,.324)+Math.sign(z)*drop*(.097+.081*Math.sin(39*x)))
 }
 blanket.computeVertexNormals();lining.side=T.DoubleSide;mesh(cot,blanket,lining);
 for(let s of [-1,1]){
  for(let d of [-1,1]){cyl(cot,iron,s*1.031,.54,.31*d,.024,1.06);oval(cot,patina,s*1.031,1.08,.31*d,.043)}
  rod(cot,iron,[s*1.031,1,-.31],[s*1.031,1,.31],.019)
 }
 bake(set);
 candles(parent,[{x:5.02,y:1.8315,z:-14.33,h:.22},{x:5.02,y:1.8315,z:-12.72,h:.31}])
}
