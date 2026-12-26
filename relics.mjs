import {loadCaretakerTexture} from './devlan-caretaker-quality.mjs?v=259';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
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
 const silverMap=loader.load('./assets/devlan-materials/specchio-argentato.png');
 silverMap.colorSpace=T.SRGBColorSpace;
 silverMap.wrapS=silverMap.wrapT=T.RepeatWrapping;glass.map=silverMap;glass.roughnessMap=loader.load('./assets/devlan-materials/specchio-argentato-rough.png');
 glass.roughnessMap.wrapS=glass.roughnessMap.wrapT=T.RepeatWrapping;glass.color.setHex(0xb8c9cd);glass.emissive.setHex(0x051215);
 const room=group(scene,78,0,0);room.visible=false;
 const roomShell=group(room);
 box(roomShell,stone,0,-.12,0,7,.24,7);box(roomShell,oak,0,4.2,0,7,.25,7);
 function mirror(p,w,h){
  box(p,glass,0,0,0,w,h,.08);
  for(const s of [-1,1]){
   box(p,gilt,s*w/2,0,.03,.095,h+.14,.12);
   box(p,bronze,0,s*h/2,.01,w+.14,.12,.17);
   box(p,gilt,0,s*(h/2-.09),.052,w,.025,.02);
   ball(p,gilt,s*w*.42,h*.5+.1,.02,.1,.18,.09)
  }
  ball(p,gilt,0,h*.5+.1,0,.15,.23,.09);
  return batch(p)
 }
 for(let k=0;k<4;k++){
  const w=group(room);w.rotation.y=k*pi/2;
  box(w,stone,0,2,-3.45,7,4.3,.24);
  for(let j=-1;j<=1;j++){
   mirror(group(w,2.13*j,1.94,-3.25),1.53,2.58);
   box(w,oak,2.13*j,.34,-3.19,1.77,.68,.26);
   box(w,gilt,2.13*j,.69,-3.14,1.85,.06,.36)
  }
  batch(w)
 }
 // One real reflection inside the closed chamber, off on mobile and stereo.
 if(!low){
  const silver=new Reflector(new T.PlaneGeometry(1.38,2.27),{textureWidth:384,textureHeight:512,multisample:0,color:0x85beb7,clipBias:.004});
  silver.position.set(0,1.93,-3.183);room.add(silver)
 }
 for(let k=0;k<5;k++)rod(roomShell,k%2?gilt:dark,0,.012+k*.004,0,2.49-.12*k,.006,2.49-.12*k,48);
 for(let j=0;j<8;j++){const a=j*pi/4;box(roomShell,gilt,1.28*Math.sin(a),.04,1.28*Math.cos(a),.052,.012,1.56).rotation.y=a}
 batch(roomShell);
 const door=mirror(group(scene,44.6,4.34,20.44),1.18,2.15);door.rotation.y=pi;
 const points=sites.map(([x,y,z])=>group(scene,x,y,z));
 const chess=points[0];chess.rotation.y=-pi/2;
 box(chess,oak,0,-.08,0,.87,.13,.87);rod(chess,oak,0,-.54,0,.14,.95,.27);
 for(let j=0;j<16;j++)box(chess,(j+Math.floor(j/4))%2?dark:linen,.184*(j%4-1.5),-.009,.184*((j>>2)-1.5),.185,.018,.185);
 for(let d of [-1,1]){rod(chess,d>0?gilt:bronze,d*.28,.076,-d*.28,.028,.16,.069);ball(chess,gilt,d*.28,.17,-d*.28,.049)}
 // The prisoner's silhouette is lit from the board.
 const cloak=pbr('lino_trama_v8',0x373439),skin=mat(0x79513d),shadow=mat(0x09090d);
 const robe=[[.28,-.85],[.31,-.48],[.27,-.28],[.235,-.04],[.295,.087],[.249,.137],[.19,.166],[.148,.225],[.124,.365],[.068,.43],[0,.46]].map(p=>new T.Vector2(...p));
 mesh(chess,new T.LatheGeometry(robe,28),cloak,0,0,-.8).scale.z=.81;
 ball(chess,shadow,0,.245,-.663,.134,.159,.079);
 const trim=mesh(chess,new T.TorusGeometry(.144,.024,8,28),cloak,0,.25,-.632);
 trim.scale.y=1.15;trim.rotation.x=-.26;
 for(const d of [-1,1]){
  ball(chess,bronze,.047*d,.258,-.589,.013,.004,.006);
  ball(chess,cloak,.24*d,.02,-.58,.086,.102,.3).rotation.y=-d*.24;
  ball(chess,skin,.18*d,.042,-.334,.066,.037,.081);
  for(let f=0;f<4;f++)ball(chess,skin,d*(.138+.026*f),.034,-.261,.014,.017,.068-.006*f);
  const cuff=mesh(chess,new T.TorusGeometry(.078,.021,7,18),bronze,d*.201,.031,-.399);
  cuff.rotation.y=-d*.24;
  for(let j=0;j<7;j++){
   const chain=mesh(chess,new T.TorusGeometry(.034,.009,5,12),bronze,d*(.19-j*.028),.045+.018*Math.sin(j*.93),-.34+.18*Math.sin(j*.222));
   chain.rotation.y=-d*.22*j;chain.rotation.z=j%2*1.35;chain.scale.y=1.15
  }
  ball(chess,cloak,.16*d,-.61,-.58,.144,.35,.15)
 }
 batch(chess);
 let safe=points[1];safe.rotation.y=-pi/2;
 box(safe,bronze,0,.1,0,.68,.47,.45);box(safe,dark,0,.1,.231,.57,.38,.04);rod(safe,gilt,.09,.1,.278,.113,.055).rotation.x=pi/2;
 box(safe,oak,-.09,.37,0,.43,.075,.36);box(safe,linen,-.09,.412,0,.41,.014,.32);batch(safe);
 const velvet=mat(0x9f1737);for(let j=0;j<6;j++)ball(points[2],velvet,.12*Math.sin(j),0,.1*Math.cos(j),.068,.022,.037).rotation.y=j;batch(points[2]);
 for(let j=0;j<4;j++){rod(points[4],gilt,-.08+j*.107,-.186,-.38,.043,.012);rod(points[4],bronze,-.08+j*.107,-.117,-.38,.037,.13,.014)}
 batch(points[4]);
 const flameMat=new T.MeshBasicMaterial({color:0xffe6a3,toneMapped:false});
 const base=group(scene),garden=[];
 const wax=group(scene);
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
  const flame=group(scene,x,.76,z+1.87);
  for(let d of [-1,1]){
   rod(base,bronze,x+d*.505,.552,z+1.87,.099,.063,.104);
   rod(wax,linen,x+d*.505,.655,z+1.87,.063,.167);
   ball(flame,flameMat,d*.505,.041,0,.029,.081,.029)
  }
  batch(flame);garden[i]={petals,flame,leaf,petalMat,x,z}
 }
 batch(base);batch(wax);
 const halo=document.createElement('canvas');halo.width=halo.height=96;
 const a=halo.getContext('2d'),grad=a.createRadialGradient(48,48,1,48,48,48);grad.addColorStop(0,'#fff');grad.addColorStop(.21,'#ffd7a186');grad.addColorStop(1,'#ff994400');a.fillStyle=grad;a.fillRect(0,0,96,96);
 const soft=new T.CanvasTexture(halo),lit=new T.SpriteMaterial({map:soft,color:0xff9a32,blending:T.AdditiveBlending,depthWrite:false,transparent:true});
 for(const {flame} of garden)for(const d of [-1,1]){let sp=new T.Sprite(lit);sp.scale.setScalar(.68);sp.position.set(d*.505,.05,0);flame.add(sp)}
 const lamp=new T.PointLight(0xff943b,0,4.2,1.65);scene.add(lamp);
 const signal=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));scene.add(signal);
 const tint=new T.Color(),dry=new T.Color(0x583625);
 function update(t,s,cin){
  const p=rig.position;
  built.root.visible=cin.kind==='bell'||p.y>=0&&p.x<60&&p.distanceToSquared(built.root.position)<2500;
  door.visible=p.y>2&&p.distanceToSquared(door.position)<81;
  signal.visible=false;
  for(let i=0;i<points.length;i++){
   const o=points[i],b=1<<i,dist=p.distanceToSquared(o.position);
   o.visible=dist<100&&(i===0?p.y< -2:p.y>=0);
   if(dist<85&&s.asked&b&&!(s.taken&b)&&o.visible){
    signal.position.copy(o.position);signal.position.y+=.46;signal.scale.setScalar(.55+.16*Math.sin(.003*t));signal.material.color.setHex(colors[i]);signal.visible=true
   }
  }
  let best=72;lamp.intensity=0;
  for(let i=0;i<7;i++){
   const {petals,flame,leaf,petalMat,x,z}=garden[i],d=(x-p.x)**2+(z-p.z)**2;
   const f=s.mask&(1<<i)?1:cin.fading(i);
   petals.visible=d<225&&p.y>=0;
   if(petals.visible){petals.scale.y=1-f*.68;petals.rotation.z=-f*.82;leaf.color.setHex(0x589850).lerp(dry,f);petalMat.color.setHex(0xff6981).lerp(dry,f);petalMat.emissiveIntensity=1-f}
   flame.visible=!f&&p.y>=0&&(d<625||cin.kind==='bell');if(!flame.visible)continue;
   flame.scale.y=.94+.15*Math.sin(.013*t+i*2);
   if(d<best){best=d;lamp.position.set(x,1.02,z+1.66);lamp.intensity=1.65*flame.scale.y*Math.min(1,(72-d)/36);lamp.color.setHex(0xff9842)}
  }
  if(room.visible){lamp.position.set(78,2.5,0);lamp.color.setHex(0x72ffd6);lamp.intensity=12;lamp.distance=7}
  else lamp.distance=4.2;
  if(!cin.active)built.arm.rotation.z=0;
 }
 return {...built,room,update,soft,lamp}
}
