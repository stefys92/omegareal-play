import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const rand=i=>{const x=Math.sin(47.713*i+12.02)*35971.13;return x-Math.floor(x)};
// One contiguous floor batch. Laying joints on the grid keeps the passage edges aligned.
export function paving(m,parts){
 const texture=new T.TextureLoader().load('assets/devlan-materials/calcare-220.webp');
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 m.map=texture;m.vertexColors=true;m.color.setHex(0xb4aea6);m.bumpScale=.009;m.roughness=.91;
 const positions=[],colors=[],tex=[],idx=[];
 let stone=0;
 function tile(l,r,t,b,edge){
  const k=++stone,joint=edge?.0035:.005,moist=l>6.05&&r<7.7;
  const shade=(.53+.31*rand(k))*(moist?.67:1);
  const x1=l+joint,x2=r-joint,z1=t+joint,z2=b-joint;
  let p=positions.length/3;
  for(let n=1;n<3;n++)for(const [i,j] of [[0,0],[0,1],[1,1],[1,0]]){
   const bevel=n===2?.013:0;
   const x=(i?x2-bevel:x1+bevel),z=(j?z2-bevel:z1+bevel);
   const v=shade*(n===1?.36:.88+.21*rand(k*51+j+i*2));
   positions.push(x,n===1?-.026:edge?.009:0,z);
   colors.push(v,v*.975,v*.94);tex.push(x/1.94+rand(k+25),z/1.94+rand(k+41));
  }
  for(let i=0;i<4;i++){const a=p+i,c=p+(i+1)%4;idx.push(a,c,a+4,c,c+4,a+4)}
  p+=4;idx.push(p,p+1,p+2,p,p+2,p+3)
 }
 for(const g of parts){
  g.computeBoundingBox();const {min:a,max:b}=g.boundingBox;
  const drain=b.x>6&&b.x<6.6,right=a.x>7,lo=a.x+(right?.146:0),hi=b.x-(drain?.146:0);
  for(let j=0;j<5;j++){
   const z=a.z+j*.6;
   if(drain||right)tile(drain?hi:a.x,drain?b.x:lo,z,z+.6,true);
   const cols=Math.max(1,Math.round((hi-lo)/.758)),w=(hi-lo)/cols;
   const offset=(Math.round(a.z*5/3)+j)%2!==0&&cols>1?w*.5:0;
   for(let x=lo-offset;x<hi-.02;x+=w)tile(Math.max(lo,x),Math.min(x+w,hi),z,z+.6,false)
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,v,n] of [['position',positions,3],['uv',tex,2],['color',colors,3]])g.setAttribute(name,new T.Float32BufferAttribute(v,n));
 g.setIndex(idx);g.computeVertexNormals();
 const under=mergeGeometries(parts);under.translate(0,-.025,0);
 const dark=new T.MeshStandardMaterial({color:0x211c18,roughness:.99});
 const floor=new T.Mesh(g,m);floor.add(new T.Mesh(under,dark));return floor
}
export function vignette(camera,register){
 const plane=new T.Mesh(new T.PlaneGeometry(10,8),new T.MeshBasicMaterial({transparent:true,opacity:.81,color:0x070605,depthWrite:false,depthTest:false,toneMapped:false}));
 plane.position.z=-1.05;plane.renderOrder=1049;camera.add(plane);
 plane.visible=false;return plane
}
function paper(c,w,h){
 const gradient=c.createLinearGradient(0,0,w,.17*h);
 for(const [u,color] of [[0,'#805532'],[.047,'#ac8253'],[.073,'#c7a670'],[.14,'#dbc191'],[.485,'#ead5aa'],[.496,'#d7ba87'],[.501,'#f3d9a7'],[.52,'#e4cb97'],[.95,'#dbc294'],[1,'#986d46']])gradient.addColorStop(u,color);
 c.fillStyle=gradient;c.fillRect(0,0,w,h);
 for(let i=0;i<83;i++){
  const x=rand(i)*w,y=rand(i+882)*h,r=(1+rand(370+i)**3*105);
  const s=c.createRadialGradient(x,y,0,x,y,r);s.addColorStop(0,'#71442020');s.addColorStop(.84,'#74421a0a');s.addColorStop(.9,'#74421a17');s.addColorStop(1,'#7c3e2000');c.fillStyle=s;c.fillRect(x-r,y-r,2*r,2*r)
 }
 for(let i=0;i<24300;i++){
  const x=rand(4000+i)*w,y=rand(90120+i)*h;
  c.fillStyle=i%2?'#4e290f24':'#faf2d321';c.fillRect(x,y,1+i%4,1.6);
 }
 c.strokeStyle='#5e382893';c.lineWidth=2;
 for(let i of [25,31])c.strokeRect(i,i,w-2*i,h-2*i);
 for(let i=0;i<13;i++){const y=65+75*i;c.fillStyle='#552e18';c.beginPath();c.ellipse(39,y,6,9,0,0,6.29);c.fill();c.fillStyle='#dfcaa3';c.fillRect(12,y-2,28,4)}
}
export function ledger(c,found,spent){
 c.save();paper(c,1000,1060);
 const text=(s,x,y,style,color='#382717',w=865)=>{c.fillStyle=color;c.font=style;c.fillText(s,x,y,w)};
 const ink='#28303f',red='#712d20',hand='italic 43px Georgia';
 c.textAlign='center';
 text('DIREZIONE DELLE MINIERE    •    POZZO XVII',510,94,'bold 26px Georgia');
 text('Registro delle medaglie',510,164,'bold 61px Georgia');
 c.textAlign='left';text('17 ottobre 1897',88,222,'italic 36px Georgia');
 text('Foglio  08',734,222,'italic 32px Georgia');
 c.strokeStyle='#836042';c.lineWidth=2;
 const rule=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
 for(const x of [78,244,545,949])rule(x,246,x,739);
 for(let n=0;n<9;n++)rule(78,246+61*n,949,246+61*n);
 for(const [s,x] of [['MED.',100],['NOMINATIVO',260],['PRESENZE',577]])text(s,x,286,'bold 26px Georgia');
 const names=['Cesare','Vittorio','Raffaele','Silvio','Domenico','Pietro','Arthur'];
 for(const [j,name] of names.entries()){
  const y=353+61*j,col=j===6?red:ink;
  text(String(j+11),134,y,hand,col);text(name,263,y+3*rand(j),hand,col);
  text(j===6?'Scavo III · disperso':'Ingresso   05.30',565,y,'italic 36px Georgia',col,357)
 }
 c.strokeStyle='#802c22ae';c.lineWidth=3;c.beginPath();c.ellipse(156,705,48,25,-.16,0,6.29);c.stroke();
 text('Ottavo turno   —   nessuna firma',91,800,'italic bold 40px Georgia',red);
 const notes=spent?['Tre voci, una sola testimonianza.','Al bivio, anche il legno ha un segreto.']:['La frana ha fermato l’ultimo turno.',found?'La dinamo riconosce le piastrine.':'La piastrina è rimasta con lui.'];
 notes.forEach((s,j)=>text(s,92,865+53*j,'italic 36px Georgia',ink,800));
 text('Il capoturno',112,992,'italic 36px Georgia');
 c.translate(841,937);c.rotate(-.196);c.lineWidth=4;c.globalAlpha=.78;
 for(let r of [69,79]){c.beginPath();c.arc(0,0,r,0,6.29);c.stroke()}
 c.textAlign='center';text('POZZO',0,-22,'bold 22px Georgia',red);text('XVII',0,19,'bold 41px Georgia',red);text('1897',0,49,'bold 21px Georgia',red);c.restore()
}
export function damagedPlate(c,subject){
 // Exposure fixed on the lily and lapels. Only the emulsion over the face is lost.
 c.save();c.beginPath();c.rect(124,210,752,598);c.clip();
 if(subject.naturalWidth){
  c.translate(885,210);c.scale(-1,1);c.filter='sepia(80%) saturate(56%) brightness(82%)';
  c.drawImage(subject,69,32,118,245,0,0,297,614);c.filter='none';
  const edge=c.createLinearGradient(206,0,298,0);edge.addColorStop(0,'#16131000');edge.addColorStop(1,'#171715');c.fillStyle=edge;c.fillRect(205,0,96,610)
 }
 c.restore();c.save();c.translate(699,407);c.rotate(-.28);
 c.beginPath();for(let i=0;i<=140;i++){let a=i*2*Math.PI/140,f=.9+.21*rand(i);c.lineTo(112*f*Math.cos(a),144*f*Math.sin(a))}c.closePath();
 const r=c.createRadialGradient(0,0,24,0,0,149);r.addColorStop(0,'#938269');r.addColorStop(.69,'#635a4d');r.addColorStop(1,'#1b1815');
 c.fillStyle=r;c.fill();c.clip();
 for(let i=0;i<3900;i++){
  c.fillStyle=i%3?'#1f1b1766':'#eee6c16b';c.fillRect(rand(i)*228-114,rand(i+3892)*294-147,rand(i+919)*5,1+rand(i+4000)*3)
 }
 for(let i=0;i<285;i++){
  const x=rand(i+500)*216-110,y=rand(i+960)*282-141;
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-3+rand(i)*7,y+16,x-6+rand(i+861)*15,y+rand(i+30)*77);
  c.lineWidth=.25+rand(i+2200)*2;c.strokeStyle=i%3?'#261c145e':'#ffeebc6f';c.stroke()
 }
 c.restore()
}

