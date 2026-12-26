import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {loadCaretakerTexture} from './devlan-caretaker-quality.mjs?v=259';
import {bindNightlow} from './devlan-nightlow.mjs?v=307';

// The first UV set follows each timber. UV1 stores offline lamp irradiance and visibility.
// Keep the original Three lighting chunks for the moving lantern and the DevLAN environment.
export function bakedWorkshopLight(mat){
 mat.customProgramCacheKey=()=>'capanno-218';
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 shedBake; varying vec2 vShedBake;\n'+shader.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvShedBake=shedBake;');
  shader.fragmentShader='varying vec2 vShedBake;\n'+shader.fragmentShader
   .replace('#include <opaque_fragment>',`
    outgoingLight *= mix(.33,1.,vShedBake.y);
    outgoingLight += diffuseColor.rgb * vec3(1.,.594,.313) * vShedBake.x;
    #include <opaque_fragment>`);
 };
}

function workshopMaterials(T,mode,aniso){
 const mats={};
 function surface(tag,file,gain,roughness,metalness=0,normal=0){
  const m=new T.MeshStandardMaterial({roughness,metalness,vertexColors:true});
  m.name='Capanno · '+tag;
  m.color.setRGB(gain,gain,gain);
  if(file){
   const channel=(slot,name)=>loadCaretakerTexture(T,'assets/devlan-materials/'+name,map=>{
    if(map){m[slot]=map;if(tag==='Glass'&&slot==='map')m.bumpMap=map;m.needsUpdate=true;}
   },aniso,{data:slot!=='map'});
   channel('map',file);
   if(normal){
    channel('normalMap',file.replace(/(-color)?\./,'-normal.'));
    m.normalScale.setScalar(normal);
   }
   if(normal&&mode!=='cel'){
    channel('roughnessMap',file.replace(/(-color)?\./,'-rough.'));
   }
  }
  if(tag==='Glass'){
   Object.assign(m,{side:T.DoubleSide,transparent:true,opacity:.235,depthWrite:false,forceSinglePass:true});
   m.userData.dlGlass=true;m.userData.dlWindow=true;
   m.bumpScale=.0024;
  }else if(tag==='Lamp'){
   m.emissive.setRGB(1,.54,.2);m.emissiveIntensity=4.2;
  }else{
   bakedWorkshopLight(m);
   if(tag==='Mixed')m.side=T.DoubleSide;
  }
  mats[tag]=m;
 }
 surface('Masonry','pietra_muschio.webp',1.24,.92,0,.62);
 surface('Slate','stone-color.jpg',1.91,.73,0,.51);
 surface('Oak','legno_porta_verticale.webp',2.55,.76,0,.58);
 surface('Plaster','intonaco_umido.webp',1.31,.91,0,.48);
 surface('Roof','tegole_v8.webp',1.16,.85,0,.71);
 surface('Iron','metallo_arrugginito.webp',2.23,.8,.56,.47);
 surface('Brass',null,1.5,.74,.58);
 bindNightlow(T,loadCaretakerTexture,mats.Brass,'ch2-antique-brass',aniso);
 surface('Mixed',null,1,.676);
 surface('Glass','vetro_sporco.webp',1,.15,.08);
 surface('Lamp',null,1,.21);
 return mats;
}

// Local +Z faces the avenue. Local X follows the cemetery wall.
export function makeGardenShed(T,root,mats,brass,mode,asset,aniso){
 const house=new T.Group(),interior=new T.Group(),nearShell=new T.Group(),farShell=new T.Group();
 house.name='Capanno del custode';house.position.set(25.1,0,10.8);house.rotation.y=-Math.PI/2;
 root.add(house);house.add(interior,nearShell,farShell);
 const surfaces=workshopMaterials(T,mode,aniso);
 const drawers=Array.from({length:5},(_,i)=>{
  const g=new T.Group();g.name='Cassetto banco '+(i+1);interior.add(g);return g;
 });
 const opened=drawers.map(()=>false);
 const parts=[];
 asset.traverse(o=>{if(o.isMesh)parts.push(o);});
 for(const mesh of parts){
  const [layer,tag]=mesh.name.split('_');
  const geo=mesh.geometry;
  if(!surfaces[tag]||!geo.attributes.uv1)throw Error('Capanno · dati mancanti per '+mesh.name);
  geo.setAttribute('shedBake',geo.attributes.uv1);
  geo.deleteAttribute('uv1');
  mesh.material=surfaces[tag];
  mesh.receiveShadow=false;mesh.castShadow=false;
  const parent=layer[0]==='C'?drawers[Number(layer[1])]:layer==='I'?interior:
   layer==='F'?farShell:layer==='H'&&tag!=='Glass'?nearShell:house;
  parent.add(mesh);
 }
 farShell.visible=false;
 // Painted enamel nameboard with a thin brass border and four fixings.
 const sign=document.createElement('canvas');sign.width=768;sign.height=160;
 const ctx=sign.getContext('2d');
 ctx.fillStyle='#24342b';ctx.fillRect(0,0,768,160);
 ctx.strokeStyle='#c19c60';ctx.lineWidth=5;ctx.strokeRect(10,10,748,140);
 ctx.lineWidth=2;ctx.strokeRect(18,18,732,124);
 
 const enamel=new T.CanvasTexture(sign);function redrawSign(){ctx.fillStyle='#24342b';ctx.fillRect(24,25,720,110);ctx.textAlign='center';ctx.fillStyle='#eddbac';ctx.font='bold 82px Georgia,serif';ctx.fillText(document.documentElement.lang==='en'?'T O O L S':'A T T R E Z Z I',384,108,628);enamel.needsUpdate=true;}redrawSign();window.addEventListener('villa-language',redrawSign);enamel.colorSpace=T.SRGBColorSpace;enamel.anisotropy=4;
 const signMat=new T.MeshStandardMaterial({map:enamel,roughness:.5,emissiveMap:enamel,emissive:0x9d7033,emissiveIntensity:.48});
 const nameplate=new T.Mesh(new T.PlaneGeometry(1.433,.304),signMat);
 nameplate.position.set(0,3.245,2.978);house.add(nameplate);

 // The pickup must remain a separate object so the inventory can share its geometry.
 const {iron}=mats,wood=new T.MeshStandardMaterial({color:0xf4d49d,roughness:.71});
 loadCaretakerTexture(T,'assets/devlan-materials/legno_porta_verticale.webp',map=>{
  if(map){wood.map=map;wood.needsUpdate=true;}
 },aniso);
 const shovel=new T.Group();shovel.name='Pala';house.add(shovel);
 shovel.position.set(-2.56,.011,1.60);shovel.rotation.set(-.316,1.15,0,'YXZ');
 const batches=new Map();
 function put(m,g,x,y,z,rx=0,ry=0,rz=0){
  const t=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz));
  t.setPosition(x,y,z);g.applyMatrix4(t);
  if(!batches.has(m))batches.set(m,[]);
  batches.get(m).push(g.index?g.toNonIndexed():g);
 }
 function C(m,x,y,z,r,h,bot=r,rx=0,rz=0){
  const geo=new T.CylinderGeometry(r,bot,h,12),uv=geo.attributes.uv;
  if(m===wood)for(let i=0;i<uv.count;i++)uv.setXY(i,.284+.067*uv.getX(i),.19+h/1.94*uv.getY(i));
  put(m,geo,x,y,z,rx,0,rz);
 }
 function beam(m,a,b,w,d=w){
  const from=new T.Vector3(...a),to=new T.Vector3(...b),v=to.clone().sub(from);
  const mid=from.add(to).multiplyScalar(.5);
  const g=new T.BoxGeometry(w,v.length(),d);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
  put(m,g,mid.x,mid.y,mid.z);
 }
 const profile=new T.Shape();
 profile.moveTo(-.148,.331);profile.lineTo(.148,.331);profile.lineTo(.138,.14);
 profile.quadraticCurveTo(.121,.06,0,.004);profile.quadraticCurveTo(-.121,.06,-.138,.14);profile.closePath();
 put(iron,new T.ExtrudeGeometry(profile,{depth:.019,bevelEnabled:true,bevelSegments:2,bevelSize:.004,bevelThickness:.004}),0,0,0);
 put(iron,new T.BoxGeometry(.302,.026,.046),0,.329,.017);
 C(iron,0,.336,.032,.029,.279,.013);
 C(wood,0,.827,.032,.024,.754);
 for(const side of [-1,1])beam(iron,[0,1.18,.032],[side*.088,1.319,.032],.022);
 C(wood,0,1.324,.032,.023,.20,.023,0,Math.PI/2);
 for(const h of [.415,1.177])C(brass,0,h,.032,.030,.023);
 for(const [mat,parts] of batches){
  const geo=mergeGeometries(parts,false);
  geo.computeBoundingSphere();
  shovel.add(new T.Mesh(geo,mat));
 }
 const travel=.406;
 function blocked(x,z){
  const u=z-10.8,v=25.1-x,abs=Math.abs(u);
  if(abs>3.64||Math.abs(v)>3.71)return false;
  if(abs>2.832&&abs<3.51&&Math.abs(v)<3.05||
     Math.abs(v+2.73)<.31&&abs<3.4||
     v>2.42&&v<3.32&&abs>.735&&abs<3.46||
     v>2.9&&v<3.65&&abs>1.92&&abs<3.18||
     v> -2.72&&v< -1.55&&abs<2.7||
     u>2.12&&u<3.2&&v> -1.55&&v<1.78||
     u< -2.40&&u> -3.2&&Math.abs(v)<2.44||
     Math.hypot(u+2.536,v-2.243)<.405||
     Math.hypot(u-2.157,v-2.082)<.59||
     abs<1.116&&v>-.35&&v<1.09)return true;
  if(v< -1.14&&v>=-1.55){
   for(let i=0;i<5;i++)if(Math.abs(u-(i-2)*.86)<.65&&v< -1.55+drawers[i].position.z)return true;
  }
  return false;
 }
 function drawerTarget(pos,aim,dirty,onCue){
  const u=pos.z-10.8,v=25.1-pos.x;
  if(!interior.visible||pos.y<-.3||pos.y>1.55||Math.abs(u)>2.83||v< -1.56||v>.39||
    (Math.abs(u)<1.12&&v>-.34))return null;
  const hit=aim(drawers,2.42);
  if(!hit)return null;
  const i=drawers.indexOf(hit.object.parent);
  if(i<0)return null;
  return {object:drawers[i],shedDrawer:true,
   label:(opened[i]?'Chiudi':'Apri')+' cassetto '+(i+1)+' del banco — E / tocca / grilletto VR',
   action:()=>{opened[i]=!opened[i];onCue?.('click');dirty();}};
 }
 // Leave a margin for the player. A partly obstructed drawer finishes sliding
 // when the player steps back. Keep the saved state independent of animation time.
 function update(pos,owned,show,dt=0){
  const u=pos.z-10.8,v=25.1-pos.x,d2=u*u+v*v;
  house.visible=show;
  if(!show)return;
  const limit=mode==='pc'?20:mode==='vr'?15:11;
  nearShell.visible=d2<(nearShell.visible?limit+2:limit)**2;
  farShell.visible=!nearShell.visible;
  interior.visible=d2<(mode==='pc'?17:13)**2;
  shovel.visible=!owned&&interior.visible;
  if(!interior.visible)return;
  for(let i=0;i<5;i++){
   const g=drawers[i],gap=Math.abs(u-(i-2)*.86)<.65?Math.max(0,v+1.548):travel;
   const goal=opened[i]?Math.min(travel,gap):0;
   g.position.z=Math.abs(g.position.z-goal)<.0008||dt===0?goal:T.MathUtils.damp(g.position.z,goal,10.2,dt);
  }
 }
 function restore(saved){
  for(let i=0;i<5;i++)opened[i]=saved?.[i]===true;
 }
 return {shovel,blocked,update,drawerTarget,snapshot:()=>opened.slice(),restore};
}
