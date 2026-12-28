import * as T from 'three';
import {obj,mesh,mat,grain,box,oval,cyl,ring,rod,bake,canvas,pi} from './craft.mjs?v=323';
import {projectBox} from './surfaces.mjs';

// Keep the entrance, animated barricade and the cut-scene origin in the V319 frame.
export function pithead(root){
 const frame=obj(root),rocks=obj(root);
 const wood=grain('legno_vecchio',0xe8c599,.92),iron=grain('metallo_arrugginito',0xacaa9b,.69,.38);
 const stone=grain('pietra_muschio',0xbdc1c6,.98),edge=mat(0x736448,.45,.52);
 const black=new T.MeshBasicMaterial({color:0x07090b});
 for(const m of [wood,iron,stone]){
  m.emissiveMap=m.map;m.emissive.setHex(m===stone?0x5c626c:0x764d2d)
 }
 let seed=171;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // Split bedrock along shallow, almost horizontal seams. Project UV per
 // triangle across the dominant plane instead of wrapping a sphere around a cliff.
 function outcrop(x,y,z,w,h,d){
  const g=new T.IcosahedronGeometry(1,1);
  const {position:p,uv,normal:n}=g.attributes;
  const phase=21*random(),slant=.12*random()-.06;
  for(let i=0;i<p.count;i++){
   const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);
   const v=1+.088*Math.sin(phase+X*11+Z*6+Y*4)+.065*Math.cos(Y*21-X*6);
   const facet=q=>Math.sign(q)*Math.pow(Math.abs(q),.59)*v;
   p.setXYZ(i,facet(X)*w,(facet(Y)+slant*X)*h,facet(Z)*d)
  }
  g.computeVertexNormals();
  for(let i=0;i<p.count;i++){
   const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));
   const u=a>c&&a>b?-p.getZ(i)*Math.sign(n.getX(i)):p.getX(i);
   const v=b>a&&b>c?-p.getZ(i)*Math.sign(n.getY(i)):p.getY(i);
   uv.setXY(i,u/1.76+phase,v/1.76+phase*.62)
  }
  mesh(rocks,g,stone,x,y,z)
 }
 for(const s of [-1,1]){
  for(let i=0;i<5;i++){
   const r=.2+random()*.13;
   outcrop(s*(2.28+.18*random()),i*.568+.21,-.97,1.05,.44+r,1.17);
   outcrop(s*(3.46+.33*random()),i*.42-.1,-1.47,1.12,.52,1.18)
  }
  for(let j=0;j<20;j++){
   const a=random(),r=(.53-.36*a)*(.42+.72*random());
   outcrop(s*(1.72+random()*2.58),.14*r,.26+1.3*a-.16*random(),r,r*(.5+random()*.53),r*.85)
  }
  for(let j=0;j<4;j++)outcrop(s*(1.9+random()*1.7),.12,-2.36,.88,.79,1.18);
  for(let j=0;j<3;j++){
   const z=.03-j*.81,x=s*1.25;
   box(frame,wood,x,1.348,z,.323,2.85,.485);
   box(frame,wood,s*.9,2.154,z,.18,1.04,.295).rotation.z=-s*.75;
   for(let y of [.24,2.256]){
    box(frame,iron,x,y,z,.356,.173,.526);
    for(let d of [-1,1])oval(frame,edge,x+.087*d,y,z+.277,.027,.027,.018,8)
   }
  }
  for(let j=0;j<12;j++)box(frame,wood,1.34*s,.12+j*.209,-.95,.094,.2,1.934);
  for(let i=0;i<2;i++)box(frame,iron,s*.46,.075+i*.06,.623,i?.062:.104,.053,5.1);
  for(let j=0;j<9;j++)for(let d of [-1,1])cyl(frame,iron,s*.46+d*.069,.079,-1.57+j*.545,.02,.061,.021,7);
  for(let j=0;j<2;j++){
   const x=s*(1.29+j*.263);
   box(frame,iron,x,2.726,.055,.103,.461,.873);
   for(let y of [2.611,2.824])oval(frame,edge,x,y,.502,.031,.031,.022,10)
  }
  ring(frame,iron,s*1.248,2.096,.328,.085,.014,18);
  rod(frame,iron,[s*1.25,2.21,.323],[s*1.25,2.13,.323],.018)
 }
 for(let j=0;j<9;j++)box(frame,wood,0,.027,-1.57+j*.545,1.46,.074,.168).rotation.y=(random()-.5)*.032;
 outcrop(0,3.073,-1.31,2.46,.717,1.38);
 for(let i=-1;i<2;i++)outcrop(i*1.22,3.568,-1.9,.989,.502,1.224);
 // Nested shoring bays taper towards the unlit bend.
 box(frame,black,0,1.34,-5.62,3.1,3.1,.17);
 for(let i=0;i<3;i++){
  const z=-2.25-1.36*i,u=1.07-.113*i;
  for(const d of [-1,1]){
   box(frame,wood,d*u,1.24,z,.162,2.56,.145);
   rod(frame,wood,[d*u,1.75,z],[d*(u-.42),2.45,z],.081);
   box(frame,stone,d*1.32,1.34,z, .34,2.85,1.49);
   box(frame,iron,d*.421,.115,z,.065,.09,1.38)
  }
  box(frame,wood,0,2.48,z,2.25,.182,.162);
  box(frame,wood,0,.032,z,1.37,.083,.192);
  box(frame,stone,0,2.74,z,2.67,.27,1.45)
 }
 for(let z of [.04,-.81,-1.66])box(frame,wood,0,2.72,z,3.32,.42,.85);
 box(frame,iron,0,2.72,.505,2.47,.412,.088);
 bake(rocks);bake(frame);
 const map=canvas(1024,176,(c,w,h)=>{
  const wash=c.createLinearGradient(0,0,0,h);
  wash.addColorStop(0,'#514333');wash.addColorStop(.21,'#2a2520');wash.addColorStop(1,'#0e1114');
  c.fillStyle=wash;c.fillRect(0,0,w,h);
  for(let i=0;i<5100;i++){c.fillStyle=i%2?'#e4a85727':'#05040640';c.fillRect(random()*w,random()*h,random()*8+1,2)}
  c.strokeStyle='#c69c61';c.lineWidth=5;c.strokeRect(8,8,1008,160);c.lineWidth=1.6;c.strokeRect(18,18,988,140);
  c.textAlign='center';c.textBaseline='middle';c.font='bold 108px Georgia';
  c.fillStyle='#070807';c.fillText('POZZO  XVII',512,102);c.fillStyle='#e2c589';c.fillText('POZZO  XVII',512,98);
  for(let x of [68,956]){
   c.fillStyle='#b68745';c.beginPath();c.arc(x,88,13,0,pi*2);c.fill();
   c.strokeStyle='#221306';c.lineWidth=5;c.beginPath();c.moveTo(x-7,94);c.lineTo(x+7,82);c.stroke()
  }
 });
 mesh(root,new T.PlaneGeometry(2.435,.396),new T.MeshBasicMaterial({map}),0,2.72,.552);
 return new T.InstancedMesh(projectBox(new T.BoxGeometry(2.42,.25,.115),2.42,.25,.115,0,0,0,1.27,'u'),wood,5)
}
