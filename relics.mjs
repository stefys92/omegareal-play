import {chessTable} from './chess.mjs';
import {candles,flameMaterial,WAX} from './night-wick.mjs';
import {loadCaretakerTexture} from './devlan-caretaker-quality.mjs?v=259';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {hall} from './hall.mjs';
import {colors} from './vows.mjs';
import {tower} from './tower.mjs';
export function buildWorld({T,scene,mode,rig,graves,renderer},sites){
 const low=mode!=='pc',loader=new T.TextureLoader(),pi=Math.PI;
 function tex(name,srgb=false){
  return loadCaretakerTexture(T,'assets/devlan-materials/'+name+'.webp',()=>{},low?2:4,{data:!srgb})
 }
 function pbr(name,color,metalness=0){
  return new T.MeshStandardMaterial({map:tex(name,true),roughnessMap:mode==='cel'?null:tex(name+'-rough'),normalMap:tex(name+'-normal'),normalScale:new T.Vector2(.72,.72),color,metalness,roughness:.93})
 }
 const mat=(color,opt)=>new T.MeshStandardMaterial({color,...opt});
 const stone=pbr('conci-220',0xbbaea2),oak=pbr('noce-220',0xb7987d),bronze=pbr('metallo_arrugginito',0xffc882,.44);
 const gilt=mat(0xe4ae56,{metalness:.54,roughness:.32,emissive:0x492807}),dark=mat(0x261d1e),linen=mat(0xf8dfb2),glass=mat(0x3e5967,{metalness:.53,roughness:.27,emissive:0x0d2931});
 const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a};
 function mesh(p,g,m,x=0,y=0,z=0){const a=new T.Mesh(g,m);p.add(a);a.position.set(x,y,z);return a}
 function box(p,m,x,y,z,w,h,d){
  const geo=new T.BoxGeometry(w,h,d);
  if(m.map){
   const uv=geo.attributes.uv;
   for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*(j<8?d:w)*.7,uv.getY(j)*(j>=8&&j<16?d:h)*.7)
  }
  return mesh(p,geo,m,x,y,z)
 }
 function ball(p,m,x,y,z,a,b=a,d=a){let o=mesh(p,new T.SphereGeometry(1,12,8),m,x,y,z);o.scale.set(a,b,d);return o}
 function rod(p,m,x,y,z,r,h,r2=r,n=16){return mesh(p,new T.CylinderGeometry(r,r2,h,n),m,x,y,z)}
 // Bake immutable parts by material, keeping articulated objects separate.
 function batch(p){
  let map=new Map();
  for(const a of [...p.children]){
   if(!a.isMesh)continue;
   a.updateMatrix();const g=a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone();g.applyMatrix4(a.matrix);
   if(!map.has(a.material))map.set(a.material,[]);map.get(a.material).push(g);p.remove(a)
  }
  for(const [m,gs] of map){mesh(p,mergeGeometries(gs,false),m);gs.forEach(g=>g.dispose())}
  return p
 }
 function plate(p,x,y,z,w,h,write){
  const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const a=c.getContext('2d');write(a,c);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.3}),x,y,z)
 }
 const built=tower({T,scene,box,ball,rod,group,mesh,batch,plate,stone,oak,bronze,gilt,dark,mat,pi});
 const {room,door,maze,build}=hall(scene,low);
 const points=sites.map(([x,y,z])=>group(scene,x,y,z));
 const board=chessTable(points[0]);
 let safe=points[1];safe.rotation.y=-pi/2;
 box(safe,bronze,0,.1,0,.68,.47,.45);box(safe,dark,0,.1,.231,.57,.38,.04);rod(safe,gilt,.09,.1,.278,.113,.055).rotation.x=pi/2;
 box(safe,oak,-.09,.37,0,.43,.075,.36);box(safe,linen,-.09,.412,0,.41,.014,.32);batch(safe);
 const velvet=mat(0x9f1737);for(let j=0;j<6;j++)ball(points[2],velvet,.12*Math.sin(j),0,.1*Math.cos(j),.068,.022,.037).rotation.y=j;batch(points[2]);
 for(let j=0;j<4;j++){rod(points[4],gilt,-.08+j*.107,-.186,-.38,.043,.012);rod(points[4],bronze,-.08+j*.107,-.117,-.38,.037,.13,.014)}
 batch(points[4]);

 const base=group(scene),garden=[];

 for(const grave of graves){
  const {x,z,storyPortraitId:id}=grave,i=id-21;
  const petals=group(scene,x+.431,.535,z+1.566);
  const petalMat=mat(0xff6981,{emissive:0x531823}),leaf=mat(0x589850);
  for(let k=0;k<6;k++){
   let a=k*2.399,X=.106*Math.sin(a),Z=.102*Math.cos(a),Y=.25+.038*Math.cos(k*5);
   rod(petals,leaf,X*.55,Y*.5,Z*.55,.008,Y,.009,5).rotation.set(Z/Y,0,-X/Y);
   for(let j=0;j<5;j++)ball(petals,petalMat,X+.029*Math.sin(j*1.257),Y,Z+.029*Math.cos(j*1.257),.035,.022,.031);
   ball(petals,gilt,X,Y+.016,Z,.022)
  }
  batch(petals);
  const coords=[-1,1].map(d=>({x:x+d*.505,y:.582,z:z+1.87,h:.18,r:.054}));
  for(const p of coords)rod(base,bronze,p.x,.552,p.z,.089,.059,.105,24);
  const {bank,tips:flame,wax}=candles(scene,coords);
  garden[i]={petals,flame,leaf,petalMat,x,z,bank,wax}
 }
 batch(base);
 const halo=document.createElement('canvas');halo.width=halo.height=96;
 const a=halo.getContext('2d'),grad=a.createRadialGradient(48,48,1,48,48,48);grad.addColorStop(0,'#fff');grad.addColorStop(.21,'#ffd7a186');grad.addColorStop(1,'#ff994400');a.fillStyle=grad;a.fillRect(0,0,96,96);
 const soft=new T.CanvasTexture(halo);
 const lamp=new T.PointLight(0xff943b,0,4.2,1.65);scene.add(lamp);
 const signal=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));scene.add(signal);
 const tint=new T.Color(),dry=new T.Color(0x583625);
 function update(t,s,cin){
  flameMaterial.uniforms.uTime.value=t*.001;
  const p=rig.position;
  built.root.visible=cin.kind==='bell'||p.y>=0&&p.x<60&&p.distanceToSquared(built.root.position)<2500;
  built.details.visible=p.distanceToSquared(built.root.position)<625;
  door.visible=p.y>2&&p.distanceToSquared(door.position)<81;
  signal.visible=false;
  for(let i=0;i<points.length;i++){
   const o=points[i],b=1<<i,dist=p.distanceToSquared(o.position);
   o.visible=dist<100&&(i===0?p.y< -2:p.y>=0);
   if(i!==0&&dist<85&&s.asked&b&&!(s.taken&b)&&o.visible){
    signal.position.copy(o.position);signal.position.y+=i===0?.146:.46;signal.scale.setScalar(.55+.16*Math.sin(.003*t));signal.material.color.setHex(colors[i]);signal.visible=true
   }
  }
  let best=72;lamp.intensity=0;
  for(let i=0;i<7;i++){
   const {petals,flame,leaf,petalMat,x,z}=garden[i],d=(x-p.x)**2+(z-p.z)**2;
   const f=s.mask&(1<<i)?1:cin.fading(i);
   petals.visible=d<225&&p.y>=0;
   if(petals.visible){petals.scale.y=1-f*.68;petals.rotation.z=-f*.82;leaf.color.setHex(0x589850).lerp(dry,f);petalMat.color.setHex(0xff6981).lerp(dry,f);petalMat.emissiveIntensity=1-f}
   garden[i].bank.visible=d<1024&&p.y>=0;garden[i].wax.material=f?linen:WAX.aged;
   flame.visible=!f&&p.y>=0&&(d<625||cin.kind==='bell');if(!flame.visible)continue;

   if(d<best){best=d;lamp.position.set(x,1.02,z+1.66);lamp.intensity=1.65*flame.scale.y*Math.min(1,(72-d)/36);lamp.color.setHex(0xff9842)}
  }
  if(room.visible){lamp.position.set(p.x,2.44,p.z);lamp.color.setHex(0xdcf8c5);lamp.intensity=4.2;lamp.distance=5.8}
  else lamp.distance=4.2;
  if(!cin.active)built.arm.rotation.z=0;
 }
 return {...built,room,update,soft,lamp,board,maze,build}
}
