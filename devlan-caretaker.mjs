import {layerPlaster} from './devlan-plaster.mjs?v=336';
import {cellarStorage} from './cantina329.mjs?v=330';
import {projectBox} from './surfaces.mjs';
import {dressKitchen,shade} from './villa-details.mjs';
import {fire as nightFire} from './night-wick.mjs';
import {bowlWater,bridgeBlocked,bridgeFloor} from './devlan-ambienti.mjs?v=307';
import {bindNightlow} from './devlan-nightlow.mjs?v=307';
import salaBake from './devlan-sala.mjs?v=220';
import {buildSparks,moveSparks} from './devlan-actions.mjs?v=212';
import {makeGardenShed,bakedWorkshopLight} from './devlan-shed.mjs?v=307';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {boltCutters,matchbox} from './devlan-pickups.mjs?v=307';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {projectGroundMaterial} from './devlan-cemetery.mjs?v=307';

import {applyMaterialRelief} from './devlan-relief.mjs?v=259';
import {applyCaretakerSurface,loadCaretakerTexture,configureCaretakerMaterial,createCaretakerFacadeMaterial,createCaretakerIvyTexture} from './devlan-caretaker-quality.mjs?v=259';
// DevLAN: external woodland and two-storey caretaker house.
// Nightlow / La Villa del Sangue, GreatHallScene. Shared flame and coal programs.
function buildHallFire(T,hearth){
 const clock={value:0},uniforms={uTime:clock,uBlue:{value:0},uPower:{value:1}};
 const noise=`
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<4;i++){ s+=vn(p)*a; p*=2.03; a*=0.5; } return s; }`;
 const flames=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
  blending:T.AdditiveBlending,toneMapped:false,
  vertexShader:`varying vec2 vUv; varying float vSeed; attribute float seed;
    void main(){ vUv = uv; vSeed = seed; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader:`uniform float uTime; uniform float uBlue; uniform float uPower; varying vec2 vUv; varying float vSeed; ${noise}
    void main(){
      vec2 uv = vUv; float t = uTime*1.6 + vSeed*7.0;
      // turbolenza che sale: le lingue si piegano e si staccano
      float n = fbm(vec2(uv.x*3.0 + vSeed*3.0, uv.y*2.2 - t*1.5));
      float n2 = fbm(vec2(uv.x*6.0 - vSeed, uv.y*4.0 - t*2.4));
      float x = (uv.x - 0.5) * 2.0 + (n - 0.5) * 0.9 * uv.y;
      float shape = 1.0 - abs(x) / max(0.05, (1.0 - uv.y) * 0.95);
      float body = clamp(shape, 0.0, 1.0) * smoothstep(0.0, 0.08, uv.y);
      float heat = body * (0.55 + n2 * 0.9) - uv.y * 0.55;
      heat = clamp(heat * 1.7, 0.0, 1.0) * uPower;
      vec3 deep = vec3(0.55, 0.06, 0.01), orange = vec3(1.0, 0.38, 0.06), core = vec3(1.0, 0.76, 0.36);
      deep = mix(deep, vec3(.09,.025,.5), uBlue);
      orange = mix(orange, vec3(.015,.29,.95), uBlue);
      core = mix(core, vec3(.12,.77,1.), uBlue);
      vec3 col = mix(deep, orange, smoothstep(0.1, 0.5, heat));
      col = mix(col, core, smoothstep(0.62, 0.95, heat));
      float a = smoothstep(0.02, 0.35, heat);
      if (a < 0.01) discard;
      gl_FragColor = vec4(col * (0.48 + heat * .81) * a, a);
    }`
 });
 const embers=new T.ShaderMaterial({
  uniforms,vertexShader:`varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader:`uniform float uTime; uniform float uBlue; uniform float uPower; varying vec2 vUv; varying vec3 vN; ${noise}
    void main(){
      vec2 p = vUv * vec2(9.0, 5.0);
      float cells = fbm(p * 1.4);
      float crack = 1.0 - smoothstep(0.0, 0.09, abs(cells - 0.5));
      float breath = 0.65 + 0.35 * sin(uTime * 1.3 + fbm(p * 0.6 + uTime * 0.15) * 9.0);
      float glow = crack * breath * uPower;
      vec3 ash = mix(vec3(0.05,0.045,0.04), vec3(0.22,0.2,0.18), fbm(p * 3.0));
      vec3 hot = mix(vec3(0.7,0.08,0.01), vec3(1.0,0.55,0.15), crack * breath);
      hot = mix(hot, mix(vec3(.02,.13,.65),vec3(.11,.72,1.),crack*breath),uBlue);
      gl_FragColor = vec4(ash * (0.5 + 0.5 * vN.y) + hot * glow * 2.2, 1.0);
    }`
 });
 const fire=new T.Group();hearth.add(fire);fire.position.set(0,.146,.066);
 const width=.58,height=.62;
 const coal=new T.Mesh(new T.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2),embers);
 coal.scale.set(width*.5,.087,width*.28);coal.position.y=.04;fire.add(coal);
 // Merge all five crossed flames into a single draw. Keep the hall's three
 // directions and per-plane seed, including in stereo.
 const xyz=[],uv=[],seed=[],indices=[];
 for(const [j,[x,h,w]] of [[-.32,.75,.9],[0,1,1.15],[.3,.8,.95],[-.12,.6,.7],[.15,.55,.65]].entries()){
  const z=(j%2)*.078-.025;
  for(let i=0;i<3;i++){
   const k=seed.length,a=i*Math.PI/3;
   for(const [u,v] of [[0,0],[1,0],[0,1],[1,1]]){
    const dx=(u-.5)*w*width*.68;
    xyz.push(x*width+dx*Math.cos(a),.122+v*h*height,z-dx*Math.sin(a));
    uv.push(u,v);seed.push(i*.37+.1)
   }
   indices.push(k,k+1,k+2,k+2,k+1,k+3)
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,values,n] of [['position',xyz,3],['uv',uv,2],['seed',seed,1]])g.setAttribute(name,new T.Float32BufferAttribute(values,n));
 g.setIndex(indices);
 const tongues=new T.Mesh(g,flames);tongues.renderOrder=10;fire.add(tongues);
 const sparks=new T.InstancedMesh(new T.SphereGeometry(.008,4,3),new T.MeshBasicMaterial({
  color:0xffb060,toneMapped:false,transparent:true,blending:T.AdditiveBlending,depthWrite:false
 }),18);
 sparks.frustumCulled=false;fire.add(sparks);
 const pose=new T.Object3D();
 const light=new T.PointLight(0xff6a24,0,2.2,2.2);light.position.set(0,.55,.44);hearth.add(light);
 const warm=new T.Color(0xff6a24),cold=new T.Color(0x298aff);
 const gold=new T.Color(0xffb060),ice=new T.Color(0x70dcff);
 return (time,active)=>{
  fire.visible=active;
  if(!active){light.intensity=0;return}
  const t=clock.value=time*.001;
  // Twelve seconds per cycle, with a pause at each colour.
  const blue=uniforms.uBlue.value=T.MathUtils.smoothstep(6-Math.abs(t%12-6),1.5,4.5);
  light.color.lerpColors(warm,cold,blue);
  sparks.material.color.lerpColors(gold,ice,blue);
  light.intensity=(12+Math.sin(t*5.3)*1.6+Math.sin(t*11.1)*.8)*.14;
  for(let i=0;i<18;i++){
   const a=(t*(.35+i*7%5*.08)+i*.618)%1;
   pose.position.set(Math.sin(i*12.9)*width*.3+Math.sin(a*9+i)*.06,.1+a*.82,Math.cos(a*7+i)*.06);
   pose.scale.setScalar(1-a);pose.updateMatrix();sparks.setMatrixAt(i,pose.matrix)
  }
  sparks.instanceMatrix.needsUpdate=true
 }
}

export function createCaretaker({T,scene,rig,mode,tvCursor,shedAsset,lanternAsset,salaAsset,decor221,worldBlocked,getViewCamera,maxAnisotropy=8,treeGeos,treeBark,leafMap,leafGeo,treeClock,materials,dirty,onCutter,onCue}){
 const root=new T.Group(),outside=new T.Group(),house=new T.Group(),upper=new T.Group();scene.add(root);root.add(outside,house,upper);
 const state={pala:false,lanterna:false,fiammiferi:false,tenaglie:false,straccio:false,innaffiatoio:false,lit:false,water:false,waterAmount:0,gate:false,drawer:false,lensDrawer:false,bathCandlesLit:false,lente:false,coachOpen:false};
 const hx=40,hz=17,level=3.0, stairX=1.48;let seed=8871;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,10),wheel=new T.TorusGeometry(1,.085,6,24),dummy=new T.Object3D();
 const staticBark=treeBark.clone();staticBark.onBeforeCompile=()=>{};
 materials.floor.userData.dlFloor=true;
 materials.floor.roughness=.92;
 if(materials.floor.normalScale)materials.floor.normalScale.multiplyScalar(.64);
 materials.glass.userData.dlGlass=true;
 const mats=materials, colliders=[],trees=[],batches=new Map(),items={}, cellarSolids=[]; const playerRadius=.22;
 // Metric UVs: preserve texel scale on each face instead of stretching a unit cube.
 const metricCache=new Map(),metricGeometries=new WeakSet(),treeLods=[],occlusionStatic=[];let treeSlice=3,lastTreeLod=-Infinity;const lodCenter=new T.Vector3();
 const tileSizes=new Map([[mats.wall,18],[mats.damp,18],[mats.floor,1.92],[mats.wood,.95],[mats.stone,1.25],[mats.roof,1.5],[mats.iron,.65],[mats.cloth,.85],[mats.carriage,1.4],[mats.velvet,.85]]);
 function metricBox(w,h,d,tile,x=0,y=0,z=0,layout=''){const key=[w,h,d,tile,x,y,z,layout].join('/');if(metricCache.has(key))return metricCache.get(key);const divisions=v=>layout==='lime'?Math.max(1,Math.round(v*5)):1;
 const g=new T.BoxGeometry(w,h,d,divisions(w),divisions(h),divisions(d)),uv=g.attributes.uv,n=g.attributes.normal;if(layout!=='lime')projectBox(g,w,h,d,x,y,z,tile,layout==='rail'?'u':'');
 else for(let i=0;i<uv.count;i++){const pos=g.attributes.position,px=pos.getX(i)+x,py=pos.getY(i)+y,pz=pos.getZ(i)+z;
 const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
 // Follow the BoxGeometry face axes while keeping neighbouring slabs in phase.
 const u=nx?-nx*pz:nz?nz*px:px;
 const v=ny?-ny*pz:py;
 // One 18 x 6.75 m sheet. Phase follows the wall plane, including lintels.
  const shift=nx ? (Math.abs(x)>5?3.9:1.28)*nx : nz*.94;
  uv.setXY(i,.5+(u+shift)/18,ny?.5+v/18:(py+.375)/6.75);
 }metricCache.set(key,g);metricGeometries.add(g);return g;}
 const anisotropy=Math.min(8,maxAnisotropy);
 // Maps are shared by the exterior wall backing and the internal partitions.
 // The existing outward facade has its own material and projection.
 const smallLime=mode==='cel'||(mode==='vr'&&/Android|Quest|OculusBrowser/i.test(navigator.userAgent));
 const limeFile='assets/devlan-materials/calce-220'+(smallLime?'-lite':'');
 for(const [suffix,slot] of [['','map'],['-normal','normalMap'],['-rough','roughnessMap']]){
  loadCaretakerTexture(T,limeFile+suffix+'.webp',map=>{
   if(!map)return;
   for(const m of [mats.wall,mats.damp]){
    m[slot]=map;m.normalScale.setScalar(1.05);m.needsUpdate=true;
   }
  },anisotropy,{data:!!suffix,clamp:true});
 }
 // Eight projected surfaces, 8 samples per metre. Sample once at construction.
 const atlas=atob(salaBake);
 function bakeWall(g){
  const p=g.attributes.position,n=g.attributes.normal,data=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)-hx,z=p.getZ(i)-hz,nx=n.getX(i),nz=n.getZ(i);
   const id=nx?(Math.abs(x)>5?(nx>0?2:3):x<0?(nx>0?4:6):(nx<0?5:7)):(nz>0?0:1);
   const u=T.MathUtils.clamp(((nx?z:x)+7)*8,0,112),v=T.MathUtils.clamp(p.getY(i)*8,0,48);
   const a=Math.min(111,Math.floor(u)),b=Math.min(47,Math.floor(v)),start=2*((id*49+b)*113+a);
   for(let j=0;j<2;j++){
    const offset=start+j;
    const lo=T.MathUtils.lerp(atlas.charCodeAt(offset),atlas.charCodeAt(offset+2),u-a);
    const hi=T.MathUtils.lerp(atlas.charCodeAt(offset+226),atlas.charCodeAt(offset+228),u-a);
    data[2*i+j]=T.MathUtils.lerp(lo,hi,v-b)*(j?1:4.32)/255;
   }
  }
  g.setAttribute('shedBake',new T.BufferAttribute(data,2));
 }
 for(const m of [mats.wall,mats.damp])bakedWorkshopLight(m);
 // Keep the large plaster sheet for stains. Use square 25 cm detail tiles near the viewer.
 if(mode==='vr'||mode==='pc'){
  const read=(file,clamp,data=true)=>new Promise(resolve=>loadCaretakerTexture(T,file,resolve,anisotropy,{data,clamp}));
  Promise.all([
   read(limeFile+'.webp',true,false),
   read(limeFile+'-normal.webp',true),
   read('assets/devlan-materials/micro-normal.webp',false),
   ...(mode==='pc'?[read('assets/devlan-materials/intonaco_umido.webp',false,false),read('assets/devlan-materials/intonaco_umido-normal.webp',false)]:[])
  ]).then(([color,normal,micro,plaster,slope])=>{
   if(!color||!normal||!micro)return;
   for(const material of [mats.wall,mats.damp]){
    if(!material.map)continue;
    if(plaster&&slope)layerPlaster(T,material,plaster,slope);
    applyCaretakerSurface(T,material,{micro,microScale:72,microScaleY:27,microStrength:.29,relief:false,bump:0});
   }
  });
 }
 const facadeTile=1.55;
 const ivyCanvas=document.createElement('canvas');ivyCanvas.width=1024;ivyCanvas.height=448;
 const ivyShadow=ivyCanvas.getContext('2d');
 const ivyContact=new T.CanvasTexture(ivyCanvas);
 const facadeMaterial=createCaretakerFacadeMaterial(T,anisotropy,ivyContact);
 Object.assign(facadeMaterial,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 // Give each outward face the same metric UV phase as its neighbouring wall sections.
 function facadeFace(parent,x,y,z,w,h,d){
  const px=x-hx,pz=z-hz;
  const frontBack=Math.abs(pz)===4;
  if(!frontBack&&Math.abs(px)!==7)return;
  const sign=Math.sign(frontBack?pz:px);
  const g=new T.PlaneGeometry(frontBack?w:d,h),uv=g.attributes.uv,pos=g.attributes.position;
  const offset=frontBack?sign*px:-sign*pz;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(pos.getX(i)+offset)/facadeTile+(frontBack&&sign>0?64:0),(pos.getY(i)+y)/facadeTile);
  metricGeometries.add(g);
  part(parent,g,facadeMaterial,x+(frontBack?0:sign*(w/2+.001)),y,z+(frontBack?sign*(d/2+.001):0),
    1,1,1,0,frontBack?(sign>0?0:Math.PI):sign*Math.PI/2);
 }
 function fabric(color,roughness=.95){const m=new T.MeshStandardMaterial({color,roughness});return finish(m,'lino_trama_v8',.85,{bump:.002,relief:false});}
 const curtainMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.98,side:T.DoubleSide});
 const seatMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.72});
 const rugMat=new T.MeshStandardMaterial({color:0x69473c,roughness:1});
 const entranceMat=new T.MeshStandardMaterial({color:0xc2ad93,roughness:.84});
 // Keep a small wood grain on both leaves even when the network is unavailable.
 const grain292=new Uint8Array(64*64*4);
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const i=4*(64*y+x),u=x+.58*Math.sin(Math.PI*y/32+x*.16),f=x%16===0?.52:.87+.11*Math.sin(u*2.7)+.09*Math.sin(u*.75);
  grain292.set([90*f,60*f,42*f,255],i);
 }
 const draft292=new T.DataTexture(grain292,64,64);
 draft292.colorSpace=T.SRGBColorSpace;draft292.wrapS=draft292.wrapT=T.RepeatWrapping;
 draft292.magFilter=T.LinearFilter;draft292.minFilter=T.LinearMipmapLinearFilter;draft292.generateMipmaps=true;draft292.needsUpdate=true;
 entranceMat.map=draft292;
 const install292=map=>{
  if(!map||entranceMat.map!==draft292)return;
  entranceMat.map=map;entranceMat.needsUpdate=true;draft292.dispose();
 };
 loadCaretakerTexture(T,'assets/devlan-materials/legno_porta_verticale.webp',map=>{
  if(map)install292(map);
  else loadCaretakerTexture(T,'textures/casa_custode/legno_porta_verticale.webp',install292,anisotropy);
 },anisotropy);
 curtainMat.color.set(0xa89889);finish(curtainMat,'velluto_damasco_v9',1.0,{bump:.0015,relief:false});finish(seatMat,'sedile_pelle',.60,{bump:.002,relief:false});/* Restore the original damask colour directly, without waiting for optional PBR channels. */
 // V185: install an immediate patterned fallback and load the original independently of the shared cache.
 const rugCanvas=document.createElement('canvas');rugCanvas.width=256;rugCanvas.height=384;
 const rc=rugCanvas.getContext('2d');rc.fillStyle='#653a32';rc.fillRect(0,0,256,384);
 rc.strokeStyle='#c19a60';rc.lineWidth=5;rc.strokeRect(9,9,238,366);rc.lineWidth=2;rc.strokeRect(19,19,218,346);
 for(let y=48;y<370;y+=48)for(let x=40;x<240;x+=44){rc.strokeStyle='#ad8559';rc.beginPath();rc.moveTo(x,y-17);rc.quadraticCurveTo(x+20,y,x,y+17);rc.quadraticCurveTo(x-20,y,x,y-17);rc.stroke();}
 const fallbackRug=new T.CanvasTexture(rugCanvas);fallbackRug.colorSpace=T.SRGBColorSpace;fallbackRug.anisotropy=anisotropy;
 rugMat.map=fallbackRug;rugMat.color.setHex(0xffffff);rugMat.needsUpdate=true;
 function restoreRug(path,backup){
  loadCaretakerTexture(T,path,t=>{
   if(t){rugMat.map=t;rugMat.needsUpdate=true;fallbackRug.dispose();}
   else if(backup)restoreRug(backup,null);
  },anisotropy,{clamp:true});
 }
 restoreRug('assets/devlan-materials/tappeto_damasco_v10.webp','textures/casa_custode/tappeto_damasco_v10.webp');
 // Keep the fallback and clamp all rug channels to the same border.
 if(mode!=='cel'){
  for(const [suffix,slot] of [['normal','normalMap'],['rough','roughnessMap']]){
   loadCaretakerTexture(T,'assets/devlan-materials/tappeto_damasco_v10-'+suffix+'.webp',map=>{
    if(!map)return;
    rugMat[slot]=map;rugMat.normalScale.setScalar(.68);rugMat.needsUpdate=true;
   },anisotropy,{data:true,clamp:true});
  }
 }
 rugMat.roughness=1;finish(entranceMat,'legno_porta_verticale',1.0,{bump:.006,strength:.009});mats.roof.color.setHex(mode==='pc'?0xc5b6b0:0xc2b1ad);
 finish(mats.roof,mode==='cel'?'tegole-rosse-vr':'tegole_v8',2.1,{bump:0,variation:0,relief:false});
 const linen=fabric(0xc9c0aa),pillow=fabric(0xe0d6bf),blankets=[fabric(0x68776c),fabric(0x79504b)];
 const bedIron=new T.MeshStandardMaterial({color:0x302d29,metalness:.65,roughness:.65});
 const ceramic=new T.MeshStandardMaterial({color:0xc2bdb0,roughness:.42});
 // Shared metric material library. No parallax pass on small moving parts.
 function heritage(name,tint=0xffffff,roughness=.97,strength=.62,colors=false){
  const mat=new T.MeshStandardMaterial({color:tint,roughness,vertexColors:colors});
  mat.name='Custode '+name;
  for(const [suffix,slot] of [['','map'],['-normal','normalMap'],['-rough','roughnessMap']]){
   if(mode==='cel'&&suffix==='-rough')continue;
   loadCaretakerTexture(T,'assets/devlan-materials/'+name+'-220'+suffix+'.webp',map=>{
    if(map){mat[slot]=map;mat.normalScale.setScalar(strength);mat.needsUpdate=true;}
   },anisotropy,{data:!!suffix});
  }
  return mat;
 }
 const timber=heritage('noce',0xe8ded1),cabinetPaint=heritage('salvia'),paleEdge=heritage('salvia',0xcfc7b9);
 const limestone=heritage('calcare',0xcac1ab,.95,.8);
 const workStone=heritage('calcare',0xfff9f1,.72,.36);
 tileSizes.set(limestone,1.35);tileSizes.set(mats.cellarPaving,1.9);tileSizes.set(cabinetPaint,1.55);tileSizes.set(timber,1.41);tileSizes.set(workStone,1.22);

 const wornTrim=new T.MeshStandardMaterial({color:0xd9b995,roughness:.78});
 function projectSurfaceUV(g,scale){
  if(g.attributes.uv)return; // 210: preserve offline seams
  const pos=g.attributes.position,n=g.attributes.normal,uv=[];
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
   uv.push((ax>az&&ax>ay?z:x)/scale,(ay>ax&&ay>az?z:y)/scale);
  }
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 }
 function finish(m,file,tile,profile={}){tileSizes.set(m,tile);return configureCaretakerMaterial(T,m,'assets/devlan-materials/'+file+'.webp',anisotropy,profile);}
 finish(wornTrim,'legno_vecchio',1.2);finish(bedIron,'metallo_arrugginito',.8);
 const waterMat=new T.MeshStandardMaterial({color:0x38504a,roughness:.33,metalness:.09,transparent:true,opacity:.62,depthWrite:false});
 let deskLetter=null,deskDrawer=null;
 const moving=[],movingTargets=[]; const ray=new T.Raycaster(),aimCenter=new T.Vector2(),aimObjectPos=new T.Vector3();
 function aimed(objects,max=3,controller){
  const camera=getViewCamera();
  if(controller){controller.updateWorldMatrix(true,false);ray.setFromXRController(controller);}
  else{if(!camera.isArrayCamera)camera.updateWorldMatrix(true,false);if(camera.isArrayCamera){ray.set(camera.getWorldPosition(new T.Vector3()),camera.getWorldDirection(new T.Vector3()));}else ray.setFromCamera(aimCenter,camera);}
  const nearby=objects.filter(object=>{for(let p=object;p;p=p.parent)if(!p.visible)return false;object.getWorldPosition(aimObjectPos);return aimObjectPos.distanceToSquared(ray.ray.origin)<(max+2.5)**2;});for(const object of nearby)object.updateWorldMatrix(true,true);
  ray.far=max;
  return ray.intersectObjects(nearby,true)[0]||null;
 }
 function panel(parent,mat,x,y,z,w,h,d,label,slide=false){const g=new T.Group();g.position.set(x-w/2,y,z);parent.add(g);const face=mesh(g,metricBox(w,h,d,tileSizes.get(mat)||1.2),mat,w/2,0,0);mesh(g,new T.BoxGeometry(.09,.045,.055),mats.iron,w-.13,0,d/2+.025);const a={g,x,y,z,w,h,d,label,slide,open:false};if(['armadio','pensile','anta cucina','anta inferiore'].includes(label))a.openRotation=-Math.PI*.94;
 moving.push(a);movingTargets.push(g);return a;}
 function lp(parent,mat,x,y,z,w,h,d,label,slide=false){return panel(parent,mat,hx+x,y,hz+z,w,h,d,label,slide);}
 function cabinet(parent,x,y,z,w,h,d,facing=1){
  // Mirror the axis-aligned carcass when it faces into the room from the opposite wall.
  const place=(parent,mat,px,py,pz,ww,hh,dd)=>local(parent,mat,x+facing*(px-x),py,z+facing*(pz-z),ww,hh,dd);
  const t=.045,body=parent===upper?timber:cabinetPaint;
  for(const sign of [-1,1])place(parent,body,x+sign*(w-t)/2,y+h/2,z,t,h,d);
  for(const yy of [t/2,h-t/2])place(parent,body,x,y+yy,z,w-2*t,t,d);
  place(parent,body,x,y+h/2,z-d/2+t/2,w-2*t,h-2*t,t);
  colliders.push({x:hx+x,z:hz+z,w:w/2,d:d/2,floor:y});
  const dh=Math.min(.30,h*.38),dw=w-2*t-.016,dd=d-.09;
  const frontZ=z+d/2,caseH=h-dh-.027;
  place(parent,body,x,y+caseH/2,frontZ+.009,w-.035,caseH-.018,.04);
  place(parent,timber,x,y+h-dh-.04,z,w-2*t,.026,d-.09);
  // Recessed lower panel with raised stiles, plinth and lip.
  for(const side of [-1,1]){
   place(parent,body,x+side*(w*.5-.057),y+caseH/2,frontZ+.036,.055,caseH-.039,.026);
   place(parent,body,x,y+caseH/2+side*(caseH*.5-.058),frontZ+.037,w-.171,.069,.023);
  }
  place(parent,timber,x,y+.047,frontZ+.032,w+.01,.079,.081);
  place(parent,timber,x,y+h-.032,frontZ+.032,w+.032,.046,.069);
  const g=new T.Group();g.position.set(hx+x,y+h-dh/2-.025,hz+z);g.rotation.y=facing===-1?Math.PI:0;parent.add(g);
  const tray=new T.Group();g.add(tray);
  const piece=(px,py,pz,ww,hh,depth)=>mesh(tray,metricBox(ww,hh,depth,1.26,x+px,y+py,z+pz,'rail'),timber,px,py,pz);
  piece(0,-dh/2+.021,.017,dw,.031,dd+.034);
  for(const side of [-1,1])piece(side*(dw-.031)/2,.001,.017,.031,dh-.077,dd+.033);
  piece(0,.001,-dd/2+.016,dw-.062,dh-.077,.031);
  batchBathAsset(tray);
  mesh(g,metricBox(w-.035,dh-.059,.034,1.35),body,0,0,d/2+.02);
  mesh(g,new T.BoxGeometry(Math.min(.18,w*.36),.035,.06),brass,0,0,d/2+.065);
  const a={g,x:hx+x,y:g.position.y,z:hz+z,w,d,h:dh,label:'cassetto del mobile',slide:true,travel:facing*Math.min(.36,dd*.69),open:false};
  moving.push(a);movingTargets.push(g);
 }
 const canopyLeaf=leafGeo.clone().translate(0,.5,0);
 canopyLeaf.name='caretaker-canopy-leaf';
 function part(parent,geo,mat,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){if(geo===box&&tileSizes.has(mat)){const rail=mat===mats.wood||mat===mats.carriage||mat===timber||mat===cabinetPaint;
 geo=rail?metricBox(sx,sy,sz,1.64,x-hx,y,z-hz,'rail'):metricBox(sx,sy,sz,tileSizes.get(mat));sx=sy=sz=1;}const forestDetail=geo===canopyLeaf||geo===leafGeo||treeGeos.includes(geo);const cell=parent===outside&&forestDetail?`${Math.floor(x/10)},${Math.floor(z/10)}`:parent.name==='DevLAN-cellar'?`${Math.floor(x/8)},${Math.floor(z/8)}`:(parent===house||parent===upper)&&mat!==facadeMaterial&&mat!==mats.wall&&mat!==mats.damp?`room:${x<hx-2.65?'L':x>hx+2.65?'R':'C'}:${z<hz-2?'back':'front'}`:'';const key=parent.uuid+geo.uuid+mat.uuid+cell;let b=batches.get(key);if(!b){b={parent,geo,mat,cell,matrices:[]};batches.set(key,b);}dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();b.matrices.push(dummy.matrix.clone());}
 // Index the actual architectural boxes before they are merged for rendering.
 const lampCells=new Map(),cellSize=2;
 function registerLampBox(parent,x,y,z,w,h,d){
  if(parent.name==='DevLAN-carriage')z=2*cz-z;
  const bounds=new T.Box3(new T.Vector3(x-w/2-.14,y-h/2-.29,z-d/2-.14),new T.Vector3(x+w/2+.14,y+h/2+.18,z+d/2+.14));
  for(let ix=Math.floor(bounds.min.x/cellSize);ix<=Math.floor(bounds.max.x/cellSize);ix++)
   for(let iz=Math.floor(bounds.min.z/cellSize);iz<=Math.floor(bounds.max.z/cellSize);iz++){
    const key=ix+','+iz;if(!lampCells.has(key))lampCells.set(key,[]);lampCells.get(key).push(bounds);
   }
 }
 function B(parent,mat,x,y,z,w,h,d,solid=false,floor=0){/* V200: keep lower masonry top faces below the upper walking surface. */if(parent===house&&(mat===mats.wall||mat===mats.damp)&&Math.abs(y+h/2-level)<1e-6){h-=.012;y-=.006;}registerLampBox(parent,x,y,z,w,h,d);if(tileSizes.has(mat)){
  const lime=mat===mats.wall||mat===mats.damp;
  const lumber=mat===mats.wood||mat===mats.carriage||mat===timber||mat===cabinetPaint;
  const tile=lumber?(w>7?2.16:1.64):tileSizes.get(mat);
  const geo=metricBox(w,h,d,tile,x-hx,y,z-hz,lime?'lime':lumber?'rail':'');
  part(parent,geo,mat,x,y,z,1,1,1);
 }else part(parent,box,mat,x,y,z,w,h,d);if(mat===mats.wall&&(parent===house||parent===upper))facadeFace(parent,x,y,z,w,h,d);if(solid)colliders.push({x,z,w:w/2,d:d/2,floor});}
 function local(parent,mat,x,y,z,w,h,d,solid=false,floor=0){B(parent,mat,hx+x,y,hz+z,w,h,d,solid,floor);}
 function wall(parent,x,z,w,d,y=0){local(parent,Math.abs(x)===2.65?mats.damp:mats.wall,x,y+1.5,z,w,3,d,true,y);}
 function mesh(parent,geo,mat,x,y,z,sx=1,sy=1,sz=1){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
 // A continuous path around the enclosure and an external woodland floor.
 // Match the channel cut in the main terrain west of x=50.
 B(outside,mats.ground,54,-.18,-24.125,8,.32,51.75);
 B(outside,mats.ground,54,-.18,27.925,8,.32,44.15);
 mats.ground.userData.dlGround=true;projectGroundMaterial(mats.ground,4.2);
 Object.assign(mats.path,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 // Single planar union. Every intersection uses the same gravel coordinates,
 // a shared outside edge mask and one surface height. Keep the crypt stair void.
 const paths=[
  [0,.775,4,66.55],[0,-5,50,2.4],
  [19,33,40,2.1],[39,28.5,2.1,11.1],[35.45,24,10.8,2.2],[40,23,2.1,4],
  [31.1,16.5,2.1,17.2],[34.415,9,8.73,2.2],
  [11.2,10.8,22.4,1.8]
 ];
 // Both approaches share the gravel union but leave the bridge deck clear.
 paths.push([36.85,8.0,1.72,2.0],[36.85,-1.7,1.72,4.6],[39.24,-2.26,4.92,1.55]);
 const bounds=paths.map(([x,z,w,d])=>[x-w/2,x+w/2,z-d/2,z+d/2]);
 const voidRect=[1.18,3.12,-29.25,-23.1];
 const cuts=axis=>[...new Set([...bounds,voidRect].flatMap(rect=>rect.slice(axis,axis+2)).map(v=>Math.round(v*1000)/1000))].sort((a,b)=>a-b);
 const xs=cuts(0),zs=cuts(2),pathPositions=[],pathUvs=[],pathIndices=[];
 for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
  const [left,right]=[xs[i-1],xs[i]], [back,front]=[zs[j-1],zs[j]];
  const x=(left+right)/2,z=(back+front)/2;
  const contains=([a,b,c,d])=>x>a&&x<b&&z>c&&z<d;
  if(contains(voidRect)||!bounds.some(contains))continue;
  const first=pathPositions.length/3;
  for(const [px,pz] of [[left,back],[left,front],[right,front],[right,back]]){
   pathPositions.push(px,-.013,pz);pathUvs.push(px,pz);
  }
  pathIndices.push(first,first+1,first+2,first,first+2,first+3);
 }
 const pathGeometry=new T.BufferGeometry();
 pathGeometry.setAttribute('position',new T.Float32BufferAttribute(pathPositions,3));
 pathGeometry.setAttribute('uv',new T.Float32BufferAttribute(pathUvs,2));
 pathGeometry.setIndex(pathIndices);
 pathGeometry.computeVertexNormals();
 const approach=new T.Mesh(pathGeometry,mats.path);
 approach.name='DevLAN-viali-unificati';
 mats.path.userData.dlGround=true;
 approach.receiveShadow=mode==='pc';
 root.add(approach);
 projectGroundMaterial(mats.path,2.8,{map:mats.ground.map,tint:mats.ground.color,paths});
 applyMaterialRelief(mats.path,{strength:.028,chunks:T.ShaderChunk});
 const foliage=new T.MeshStandardMaterial({map:leafMap,color:0x526d3b,side:T.DoubleSide,roughness:.94});
 foliage.onBeforeCompile=s=>{s.uniforms.treeClock=treeClock;s.vertexShader='uniform float treeClock;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=.045*sin(treeClock*2.0+position.y*4.0)*position.y;');};
 // Consume the same anchor sequence in every profile so trunks and
 // collision volumes stay at the same authored locations in PC and XR.
 const count=95;
 const lightTrees=mode==='cel'||(mode==='vr'&&/Android|Quest|OculusBrowser/i.test(navigator.userAgent));
 const leafLimit=lightTrees?108:mode==='vr'?220:420;
 for(let i=0;i<count;i++){let x=31+rand()*23;const z=-20+rand()*61;if(Math.hypot(x-40,z-9)<3||Math.abs(x-34)<3.6&&Math.abs(z-25.7)<3.2||Math.abs(x-hx)<11.5&&Math.abs(z-hz)<9.5||Math.abs(z-24)<2.1&&x<43||Math.abs(x-40)<2&&z>21||Math.abs(z-33)<2)continue;const k=.75+rand()*.65,green=i%3!==0;const close=z>5&&z<32&&x<49;const bark=treeGeos[i%treeGeos.length],angle=rand()*6.28,baseY=-.06;
 if(!close||z<6.56||Math.abs(x-36.85)<1.9&&z<8.24)continue;
 if((x<32.88&&z>6&&z<26)||(x<39&&z>6&&z<11.1))x+=19;
 const millSite=Math.abs(x-44.75)<4.1&&Math.abs(z+1.6)<3.55;
  if(!millSite)trees.push({x,z,k,angle,type:i%treeGeos.length,r:.45*k});
 const trunk=lightTrees&&(x>41||z<11||x<34)?bark.userData.lowGeometry:bark;
 if(!millSite)part(outside,trunk,staticBark,x,baseY,z,k,k,k,0,angle);
 if(!green)continue;
 const anchors=bark.userData.leafAnchors,cos=Math.cos(angle),sin=Math.sin(angle);
 for(let j=0;j<420;j++){
  if(j>=leafLimit||trunk!==bark){for(let q=0;q<5;q++)rand();continue;}
  const anchor=anchors[Math.floor(rand()*anchors.length)],roll=rand()*3;
  const px=x+k*(cos*anchor.x+sin*anchor.z),pz=z+k*(cos*anchor.z-sin*anchor.x);
  const rx=rand()*3,ry=rand()*6.28,rz=rand()*3+roll;if(!millSite)part(outside,canopyLeaf,foliage,px,baseY+k*anchor.y,pz,.16*k,.21*k,.16*k,rx,ry,rz);
 }
 }
 // Ground and first floor: door openings, hall, kitchen and bathroom.
 const entranceHeight=2.24,entranceWidth=1.94;
 local(house,mats.floor,-4.1,.03,0,5.8,.12,8);local(house,mats.floor,3.9,.03,0,6.2,.12,8);local(house,mats.floor,-.2,.03,2.25,2,.12,3.5);local(house,mats.floor,-.2,.03,-3.5,2,.12,1);
 for(const y of [0,level]){const p=y?upper:house;wall(p,-7,0,.22,8,y);wall(p,7,0,.22,8,y);wall(p,0,-4,14,.22,y);if(y){for(const x of [-4.9,0,4.9]){local(p,mats.wall,x,y+.48,4,1.55,.96,.22,true,y);local(p,mats.wall,x,y+2.67,4,1.55,.66,.22,true,y);colliders.push({x:hx+x,z:hz+4,w:.775,d:.15,floor:y});}for(const [x,w] of [[-6.3375,1.325],[-2.45,3.35],[2.45,3.35],[6.3375,1.325]])wall(p,x,4,w,.22,y);}else{for(const x of [-4.9,4.9]){local(p,mats.wall,x,y+.43,4,1.55,.86,.22,true,y);local(p,mats.wall,x,y+2.67,4,1.55,.66,.22,true,y);colliders.push({x:hx+x,z:hz+4,w:.775,d:.15,floor:y});}for(const [x,w] of [[-6.3375,1.325],[-2.5625,3.125],[2.5625,3.125],[6.3375,1.325]])wall(p,x,4,w,.22,y);}}
 // Close the masonry above the entrance leaf and the bathroom frame.
 const entranceLintelBase=entranceHeight+.01;
 local(house,mats.wall,0,(level+entranceLintelBase)/2,4,1.998,level-entranceLintelBase,.22);
 local(house,mats.damp,2.65,2.663,3.295,.16,.674,1.19);
 // Lower partitions with door openings.
 wall(house,-2.65,-1.705,.16,4.59);wall(house,-2.65,3.15,.16,1.70);wall(house,2.65,-.65,.16,6.7);
 // Kitchen doorway: complete the DevLAN damp-plaster partition around the existing timber frame.
 local(house,mats.damp,-2.65,2.66,1.445,.16,.68,1.71);
 // Central freestanding staircase: 16 risers, clear landing, continuous U-shaped hall.
 local(upper,mats.floor,-3.31,level-.09,0,7.38,.18,8);
 local(upper,mats.floor,4.79,level-.09,0,4.42,.18,8);
 local(upper,mats.floor,stairX,level-.09,-2.925,2.2,.18,2.15);
 local(upper,mats.floor,stairX,level-.09,3.325,2.2,.18,1.35);
 // Bedroom doors open directly from the wide rear landing.
 for(const x of [-2.65,2.65]){wall(upper,x,.9,.18,5.9,level);wall(upper,x,-3.85,.18,.3,level);local(upper,mats.damp,x,level+2.65,-2.875,.18,.7,1.65);}
 // Static Blender details stay grouped by room and material.
 const walnut220=heritage('noce',0xa29082,.95,.53,true);
 const bronze220=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.68});
 const opal220=new T.MeshStandardMaterial({color:0xffe6bc,emissive:0xffb664,emissiveIntensity:2.1});
 function enamelDetail(m){
  if(mode==='cel')return;
  for(const [suffix,slot] of [['normal','normalMap'],['rough','roughnessMap']]){
   loadCaretakerTexture(T,'assets/devlan-materials/smalto-fine-'+suffix+'.webp',map=>{
    if(!map)return;
    m[slot]=map;m.normalScale.setScalar(.72);m.needsUpdate=true;
   },anisotropy,{data:true});
  }
 }
 const glazeFile=mode==='cel'?'smalto_anticato.png':'smalto-fine.webp';
 const joinMaterials={Oak:walnut220,Brass:bronze220,Glow:opal220};
 bindNightlow(T,loadCaretakerTexture,bronze220,'ch2-antique-brass',anisotropy);
 for(const [key,file,roughness,metalness] of [
  ['Enamel',glazeFile,.31,.04],
  ['Iron','metallo_arrugginito.webp',.6,.48],['Felt','tessuto_polveroso.webp',.94,0]]){
  const m=joinMaterials[key]??new T.MeshStandardMaterial({roughness,metalness,vertexColors:true});
  if(key==='Felt'){m.side=T.DoubleSide;m.color.setRGB(1.7,1.6,1.5);}
  joinMaterials[key]=m;
  if(key==='Enamel')enamelDetail(m);
  else if(mode!=='cel'){
   for(const [suffix,slot] of [['-normal','normalMap'],['-rough','roughnessMap']]){
    loadCaretakerTexture(T,'assets/devlan-materials/'+file.replace('.',suffix+'.'),map=>{
     if(map){m[slot]=map;m.normalScale.setScalar(key==='Iron'?.64:.42);m.needsUpdate=true;}
    },anisotropy,{data:true});
   }
  }
  loadCaretakerTexture(T,'assets/devlan-materials/'+file,t=>{if(t){m.map=t;m.needsUpdate=true;}},anisotropy);
 }
 for(const m of Object.values(joinMaterials))if(m!==opal220)bakedWorkshopLight(m);
 // V229: restrict the baked warmth to the ground floor; the staircase and
 // upper rooms are dark until the player's physical lantern is lit and held.
 const stairLantern={value:0},darkMaterials=new WeakSet();
 function darkenUpperMaterial(mat){
  // The facade, roofing and glazing have independent exterior lighting and must never receive the interior mask.
  if(!mat?.isMeshStandardMaterial||mat===facadeMaterial||mat===mats.roof||mat.userData.dlWindow||darkMaterials.has(mat))return;
  darkMaterials.add(mat);
  const oldCompile=mat.onBeforeCompile,oldKey=mat.customProgramCacheKey();
  const stairGeometryFlag=mat===joinMaterials.Oak||mat===joinMaterials.Brass||mat===walnut220||mat===mats.wood?1:0;
  mat.customProgramCacheKey=()=>oldKey+'|stair-dark-236-'+stairGeometryFlag;
  mat.onBeforeCompile=function(shader,renderer){
   oldCompile.call(this,shader,renderer);
   if(!shader.vertexShader.includes('#include <project_vertex>')||!shader.fragmentShader.includes('#include <opaque_fragment>'))return;
   shader.uniforms.stairLantern=stairLantern;shader.uniforms.stairGeometry={value:stairGeometryFlag};
   shader.vertexShader='varying vec3 vStairWorld; varying float vStairFaceY;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvStairWorld=(modelMatrix*vec4(transformed,1.0)).xyz;\nvStairFaceY=normalize(mat3(modelMatrix)*objectNormal).y;');
   shader.fragmentShader='varying vec3 vStairWorld; varying float vStairFaceY; uniform float stairLantern; uniform float stairGeometry;\n'+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('outgoingLight += diffuseColor.rgb * vec3(1.,.594,.313) * vShedBake.x;', 'outgoingLight += diffuseColor.rgb * vec3(1.,.594,.313) * vShedBake.x * (1.0-smoothstep(2.95,3.10,vStairWorld.y)*(1.0-smoothstep(6.91,7.0,abs(vStairWorld.x-40.0)))*(1.0-smoothstep(3.91,4.0,abs(vStairWorld.z-17.0)))*(1.0-smoothstep(6.0,6.12,vStairWorld.y)));');
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    // Both wall inner faces lie at 6.89 / 3.89 m; all outward faces are beyond 7 / 4 m.
    float dlInside=(1.0-smoothstep(6.91,7.0,abs(vStairWorld.x-40.0)))*(1.0-smoothstep(3.91,4.0,abs(vStairWorld.z-17.0)))*(1.0-smoothstep(6.0,6.12,vStairWorld.y));
    float dlUpper=smoothstep(2.95,2.995,vStairWorld.y);
    // Only the physical staircase is shaded below the upper floor. Never darken a rectangular region on the ground-floor walls.
    // The faces seen from the ground floor must retain their normal lighting.
    float dlDownFace=smoothstep(.15,.55,-vStairFaceY)*(1.0-smoothstep(2.98,3.08,vStairWorld.y));
    float dlRampY=clamp((19.65-vStairWorld.z)*(.6666667),0.0,3.0);
    float dlStepWidth=1.0-smoothstep(1.02,1.20,abs(vStairWorld.x-41.48));
    float dlStepRun=smoothstep(15.08,15.25,vStairWorld.z)*(1.0-smoothstep(19.55,19.70,vStairWorld.z));
    float dlStepSurface=smoothstep(dlRampY-.20,dlRampY-.06,vStairWorld.y)*(1.0-smoothstep(dlRampY+1.24,dlRampY+1.40,vStairWorld.y));
    float dlStairs=stairGeometry*dlStepWidth*dlStepRun*dlStepSurface*smoothstep(.55,1.50,dlRampY);
    float dlUnderRamp=(1.0-smoothstep(1.37,1.65,abs(vStairWorld.x-41.48)))*smoothstep(15.05,15.25,vStairWorld.z)*(1.0-smoothstep(19.65,19.85,vStairWorld.z))*(1.0-smoothstep(dlRampY-.22,dlRampY-.06,vStairWorld.y));
    float dlProtected=max(dlDownFace,dlUnderRamp);
    float dlDark=dlInside*max(dlUpper,dlStairs)*(1.0-dlProtected);
    // The ceiling and high beams should disappear completely without a held lantern.
    float dlCeiling=dlInside*smoothstep(4.90,5.75,vStairWorld.y);
    outgoingLight*=mix(1.0,mix(.004,.80,stairLantern),dlDark);
    outgoingLight*=mix(1.0,mix(.015,1.0,stairLantern),dlCeiling);
    #include <opaque_fragment>`);
  };
  mat.needsUpdate=true;
 }
 for(const m of [...Object.values(mats),...Object.values(joinMaterials),timber,walnut220])darkenUpperMaterial(m);
 const joinery=[];
 salaAsset.traverse(o=>{if(o.isMesh)joinery.push(o);});
 for(const o of joinery){
  const [zone,tag]=o.name.split('_');
  o.material=joinMaterials[tag];
  if(tag==='Oak'){
   const uv=o.geometry.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),-uv.getX(i));
  }
  o.geometry.setAttribute('shedBake',o.geometry.attributes.uv1);
  o.geometry.deleteAttribute('uv1');
  o.position.set(hx,0,hz);
  // Keep the kitchen ray target near the basin despite the shared Blender origin.
  if(zone==='K'){o.geometry.translate(5.45,0,2.9);o.position.set(hx-5.45,0,hz-2.9);}
  (zone==='H'?upper:house).add(o);
  registerOcclusion(o);
 }
 const basinTarget=joinery.filter(m=>m.name==='K_Enamel');
 // Keep the handheld lantern clear of the stair treads.
 for(let i=0;i<16;i++)registerLampBox(house,hx+stairX,(i+.5)*3/16,hz+2.65-(i+.5)*4.5/16,1.8,3/16,4.5/16);
 local(upper,mats.wood,stairX,level-.095,2.622,2.18,.166,.05);
 local(upper,mats.wood,0,level+3.05,0,14,.16,8);
 for(let z=-3.5;z<4;z+=1.1)local(upper,mats.wood,0,level+2.86,z,13.7,.20,.14);
 const pane=mats.glass.clone();pane.roughness=.24;pane.opacity=.214;
 pane.userData.dlGlass=true;pane.color.setHex(0xb7c9ce);
 loadCaretakerTexture(T,'assets/devlan-materials/vetro_sporco.webp',map=>{
  if(!map)return;
  pane.map=map;pane.bumpMap=map;pane.bumpScale=.0018;
  pane.emissiveMap=map;pane.emissive.setHex(0x7193a3);pane.emissiveIntensity=.19;pane.needsUpdate=true;
 },anisotropy);
 pane.userData.dlWindow=true;pane.side=T.DoubleSide;pane.depthWrite=false;pane.forceSinglePass=true;
 // Pitched roof, eaves, chimney and shutter frames.
 // Mirror the tile laps so both slopes read downhill from the ridge.
 const roofSlope=metricBox(8.0,.18,8.8,tileSizes.get(mats.roof)).clone();
 metricGeometries.add(roofSlope);
 // The PC slate sheet has horizontal courses, the light clay sheet has vertical laps.
 if(mode==='pc'){
  const uv=roofSlope.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),-uv.getX(i))
 }
 const roofSlopeMirrored=roofSlope.clone();
 const roofUv=roofSlopeMirrored.attributes.uv;
 for(let i=0;i<roofUv.count;i++){
  if(mode==='pc')roofUv.setY(i,-roofUv.getY(i));else roofUv.setX(i,-roofUv.getX(i))
 }
 metricGeometries.add(roofSlopeMirrored);
 for(const side of [-1,1])part(house,side<0?roofSlopeMirrored:roofSlope,mats.roof,
  hx+side*3.7,7.44,hz,1,1,1,0,0,-side*.37);
 local(house,mats.stone,2,7.25,-2,.75,2,.75);
 for(const base of [0,level])for(const x of (base?[-4.9,0,4.9]:[-4.9,4.9])){
  const q=base?upper:house,lo=base+(base?1.10:1),hi=base+2.34;
  const center=(lo+hi)*.5,clear=hi-lo-.18;
  for(const dir of [-1,1]){
   local(q,timber,x+dir*.72,center,3.994,.11,hi-lo,.236);
   local(q,timber,x,center+dir*(hi-lo-.09)*.5,3.994,1.33,.09,.216);
   local(q,timber,x+dir*.346,center,4,.638,.054,.15);
   local(q,mats.stone,x+dir*.837,center,4.156,.128,hi-lo,.134);
   if(base&&x)for(let k=0;k<3;k++)local(q,entranceMat,x+dir*(.973+k*.116),center,4.187,.11,hi-lo,.100);
  }
  local(q,timber,x,center,4,.054,clear,.174);
  // Masonry ends 14 cm below the frame. One sill spans the reveal and
  // projects 6 cm into the room. Frame, grille and plaster terminate at its faces.
  local(q,mats.stone,x,lo-.070,4.055,1.55,.140,.45);
  local(q,mats.stone,x,lo-.094,4.297,1.79,.084,.034);
  local(q,mats.stone,x,hi+.069,4.154,1.866,.138,.152);
  const lights=[];
  for(const dx of [-1,1])for(const dy of [-1,1]){
   const g=new T.PlaneGeometry(.648,(clear-.054)*.5+.010);
   const uv=g.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+(dx>0?1:0))*.5+x*.093,(uv.getY(i)+(dy>0?1:0))*.5+base*.16);
   lights.push(g.translate(dx*.346,dy*(clear+.054)*.25,0));
  }
  const glass=mesh(q,mergeGeometries(lights,false),pane,hx+x,center,hz+4.018);
  glass.name='Vetri incassati';glass.renderOrder=1;
  for(const k of [-2,-1,1,2])local(q,bedIron,x+k*.235,center,4.148,.026,hi-lo,.025);
 }
 // Furniture: kitchen left, downstairs bathroom right, bedrooms upstairs.
 // Cabinet shell: actual empty drawer bay, solid collision footprint.
 colliders.push({x:hx-5.45,z:hz-2.9,w:1.05,d:.375,floor:0});
 for(const dx of [-1.025,1.025,-.36,.36])local(house,cabinetPaint,-5.45+dx,.46,-2.9,.05,.92,.75);
 local(house,cabinetPaint,-5.45,.05,-2.9,2.1,.10,.75);local(house,cabinetPaint,-5.45,.46,-3.292,2.08,.90,.04);
 local(house,cabinetPaint,-5.45,.57,-2.9,.72,.045,.70);for(const dx of [-.319,.319])local(house,mats.iron,-5.45+dx,.646,-2.9,.024,.029,.68);
 local(house,cabinetPaint,-5.45,.602,-2.534,.665,.103,.059);
 local(house,cabinetPaint,-5.45,.902,-2.549,2.104,.022,.069);
 for(const side of [-1,1])local(house,cabinetPaint,-5.45+side*.344,2.05,-3.527,.044,.748,.336);
 local(house,cabinetPaint,-5.45,.062,-2.537,2.122,.132,.093);
 for(const sign of [-1,1])local(house,timber,-5.45+sign*.714,.452,-2.9,.609,.035,.61);
 for(const dx of [-.70,.70])lp(house,cabinetPaint,-5.45+dx,.512,-2.505,.681,.749,.045,"anta cucina");
 lp(house,cabinetPaint,-5.45,.34,-2.505,.66,.409,.045,"anta inferiore");
 // Split the countertop around the recessed sink opening.
 for(const side of [-1,1]){
  local(house,workStone,-5.45+side*.7375,.97,-2.9,.675,.12,.8);
  local(house,workStone,-5.45,.97,-2.9+side*.335,.8,.12,.13);
 }
 const brass=new T.MeshStandardMaterial({roughness:.72,metalness:.63});
 bindNightlow(T,loadCaretakerTexture,brass,'ch2-antique-brass',anisotropy);
 darkenUpperMaterial(brass);
 function applyFixtureBrass(piece){
  if(!/ottone/i.test(piece.material.name))return;
  if(!piece.geometry.attributes.uv)projectSurfaceUV(piece.geometry,.20);
  piece.material=brass;
 }
 const sinkGlaze=agedFixture('lavabo-calce',.06);
 function agedFixture(name,metalness){
  const m=new T.MeshStandardMaterial({metalness,roughness:1});
  for(const [suffix,slot] of [['','map'],['-rough','roughnessMap']]){
   loadCaretakerTexture(T,'assets/devlan-materials/'+name+suffix+'.png',map=>{
    if(map){m[slot]=map;m.needsUpdate=true;}
   },anisotropy,{data:!!suffix});
  }
  return m;
 }
 // The Blender sink clears the full drawer envelope. Retain the solid countertop surround.
 for(const side of [-1,1])local(house,brass,-5.45+side*1.057,.981,-2.9,.017,.024,.783);
 local(house,brass,-5.45,.954,-2.497,2.152,.019,.012);
 local(house,cabinetPaint,-5.45,2.514,-3.501,2.259,.083,.46);
 local(house,timber,-5.45,2.572,-3.504,2.307,.043,.492);
 for(const dx of [-.69,0,.69])local(house,cabinetPaint,-5.45+dx,2.03,-3.532,.63,.03,.297);
 // Enamel strip above the basin corresponds to the offline task lighting.
 local(house,timber,-5.45,1.605,-3.415,.637,.043,.062);
 // V227: taller cabinet to the viewer's left of the kitchen window.
 cabinet(house,-3.24,0,3.53,.76,1.14,.42,-1);
 colliders.push({x:hx+4.84,z:hz-3.10,w:.958,d:.594,floor:0});
 colliders.push({x:hx+6.50,z:hz-1.60,w:.28,d:.38,floor:0});
 // Abandoned interior: framed doors, skirting, beams, worn furniture and clutter.
 for(const y of [0,level]){const q=y?upper:house;for(const x of [-6.78,6.78])local(q,mats.wood,x,y+.17,0,.12,.28,7.6);local(q,mats.wood,0,y+.17,-3.78,13.5,.28,.12);for(const x of [-2.65,2.65]){if(!y&&x>0){// Separate reveals, jambs and casing. No shared exterior faces at the corners.
    for(const z of [2.715,3.835])local(q,timber,x,1.153,z,.244,2.126,.11);
    local(q,timber,x,2.271,3.275,.264,.11,1.23);
    for(const side of [-1,1]){
     for(const z of [2.715,3.835])local(q,timber,x+side*.135,1.16,z,.026,2.14,.073);
     local(q,timber,x+side*.149,2.276,3.275,.034,.092,1.224);
    }
    local(q,limestone,x,.097,3.275,.303,.014,1.009);continue;}for(const z of (y?[-3.65,-2.15]:[.63,2.25]))local(q,mats.wood,x,y+1.12,z,.24,2.24,.11);local(q,mats.wood,x,y+2.25,y?-2.9:1.44,.24,.14,y?1.65:1.7);}}
 for(let z=-3;z<=3;z+=1.5)local(house,mats.wood,-5.02,2.82,z,3.05,.18,.17);
 // Kitchen table and chairs, cupboards, shelves, old dishes, pots and jars.
 const kitchenTable=new T.Group();
 kitchenTable.position.set(hx-5.65,0,hz-.35);house.add(kitchenTable);
 colliders.push({x:hx-5.65,z:hz-.35,w:.575,d:.425,floor:0});
 mesh(kitchenTable,metricBox(1.15,.13,.85,1),mats.wood,0,.84,0);
 for(const x of [-.46,.46])for(const z of [-.35,.35])
  mesh(kitchenTable,metricBox(.10,.82,.10,1),mats.wood,x,.41,z);
 for(const z of [-1,1])colliders.push({x:hx-5.45,z:hz+z,w:.25,d:.284,floor:0});
 // One pantry atlas for both rows. Labels face the aisle on the +X side.
 const pantryNames=['SALE','ORZO','CAFFÈ','RISO','SALVIA','PEPE','TÈ','FARINA','ANICE','ALLORO'];
 const pantryColors=['#c2af8c','#56685b','#824b39','#9aabb0','#b9ac8e','#73624c','#667862','#cebda1','#925f46','#889999'];
 const pantryCanvas=document.createElement('canvas');
 pantryCanvas.width=1024;pantryCanvas.height=1024;
 const pantryInk=pantryCanvas.getContext('2d');
 let patinaSeed=173;
 function pantryRandom(){patinaSeed=(Math.imul(patinaSeed,1664525)+1013904223)>>>0;return patinaSeed/4294967296;}
 const pantryShapes=pantryNames.map((name,id)=>{
  const left=(id%2)*512,top=Math.floor(id/2)*200;
  pantryInk.save();pantryInk.translate(left,top);
  pantryInk.beginPath();pantryInk.rect(0,0,512,200);pantryInk.clip();
  pantryInk.fillStyle=pantryColors[id];pantryInk.fillRect(0,0,512,200);
  for(let n=0;n<1450;n++){
   pantryInk.fillStyle=n%3?'rgba(58,38,25,.15)':'rgba(249,231,192,.27)';
   pantryInk.fillRect(pantryRandom()*512,pantryRandom()*200,1+pantryRandom()*3,1+pantryRandom()*2);
  }
  for(const stripe of [15,19,175,180]){
   pantryInk.fillStyle=id%2?'#544d3d':'#54665a';pantryInk.fillRect(0,stripe,512,2);
  }
  pantryInk.fillStyle='#c9b68e';pantryInk.fillRect(66,62,124,70);
  pantryInk.strokeStyle='#776248';pantryInk.strokeRect(70,66,116,62);
  pantryInk.fillStyle='#4b3929';pantryInk.textAlign='center';
  pantryInk.font='bold 22px Georgia';pantryInk.fillText(name,128,104,108);
  pantryInk.restore();
  const topH=id%2?.103:.109;
  const g=new T.LatheGeometry([[0,-.11],[.091,-.11],[.1,-.104],[.105,-.095],[.103,-.088],[.102,.069],[.105,.077],[.101,.086],[.086,.096],[.085,topH],[0,topH]].map(t=>new T.Vector2(...t)),24);
  const uv=g.attributes.uv,normals=g.attributes.normal;
  for(let n=0;n<uv.count;n++){
   const side=Math.abs(normals.getY(n))<.97;
   uv.setXY(n,(left+(side?2+uv.getX(n)*508:240))/1024,
    1-(top+(side?T.MathUtils.clamp(80-g.attributes.position.getY(n)*1050,3,196):30))/1024);
  }
  return g;
 });
 const pantryMap=new T.CanvasTexture(pantryCanvas);const pantryEnglish=['SALT','BARLEY','COFFEE','RICE','SAGE','PEPPER','TEA','FLOUR','ANISE','BAY LEAF'];function redrawPantryLabels(){const en=document.documentElement.lang==='en';pantryNames.forEach((name,id)=>{pantryInk.save();pantryInk.translate((id%2)*512,Math.floor(id/2)*200);pantryInk.fillStyle='#c9b68e';pantryInk.fillRect(72,69,112,59);pantryInk.fillStyle='#4b3929';pantryInk.textAlign='center';pantryInk.font='bold 22px Georgia';pantryInk.fillText(en?pantryEnglish[id]:name,128,104,108);pantryInk.restore();});pantryMap.needsUpdate=true;}redrawPantryLabels();window.addEventListener('villa-language',redrawPantryLabels);pantryMap.colorSpace=T.SRGBColorSpace;pantryMap.anisotropy=anisotropy;
 const pantryGlaze=new T.MeshStandardMaterial({map:pantryMap,roughness:.48});
 const pantryTin=new T.MeshStandardMaterial({map:pantryMap,roughness:.69,metalness:.28});
 const pantryLid=new T.LatheGeometry([[0,-.016],[.088,-.016],[.094,-.013],[.094,-.008],[.09,-.006],[.09,.006],[.081,.013],[.043,.017],[.02,.022],[.016,.031],[.023,.04],[.018,.049],[0,.05]].map(t=>new T.Vector2(...t)),24);
 const lidFinish=finish(new T.MeshStandardMaterial({color:0xbdb093,metalness:.48,roughness:.66}),'metallo_arrugginito',.55,{bump:.001});
 const jarShelfHeights=[1.65,2.15];
 for(const y of jarShelfHeights){
  // Both shelves and their jars share one footprint for player movement.
  local(house,mats.wood,-6.45,y,-1.65,.48,.10,1.4,y===jarShelfHeights[0]);
  for(let i=0;i<5;i++){
   const x=hx-6.45,z=hz-2.19+i*.27;
   const id=jarShelfHeights.indexOf(y)*5+i;
   part(house,pantryShapes[id],id%2?pantryTin:pantryGlaze,x,y+.16,z,1,1,1,0,(id%3-1)*.09);
   part(house,pantryLid,lidFinish,x,y+.281,z,1,1,1);
   registerLampBox(house,x,y+.17,z,.22,.25,.22);
  }
 }

 // Overlay fronts close against a continuous face frame. The right leaf hinges to the right.
 for(const y of [1.65,2.45])local(house,cabinetPaint,-5.45,y,-3.52,2.15,.05,.35);
 for(const x of [-6.5,-4.4])local(house,cabinetPaint,x,2.05,-3.52,.05,.75,.35);
 local(house,cabinetPaint,-5.45,2.05,-3.715,2.15,.85,.04);
 for(const dx of [-1.038,-.348,.348,1.038])local(house,cabinetPaint,-5.45+dx,2.05,-3.36,.068,.75,.04);
 for(let i=0;i<3;i++)lp(house,cabinetPaint,-6.146+i*.696,2.05,-3.322,.683,.796,.045,"pensile");
 // Entry coat rack and crooked pictures, dusty rug and boxes.
 new GLTFLoader().load(new URL('assets/models/scrittoio-custode.glb?v=220',import.meta.url).href,({scene:desk})=>{
  const walnut=timber;
  const hide=finish(new T.MeshStandardMaterial({color:0x9d6450,roughness:.72}),'sedile_pelle',.6,{relief:false});
  const paper=new T.MeshStandardMaterial({color:0xecdcb9,roughness:.94});
  loadCaretakerTexture(T,'assets/devlan-materials/lino_trama_v8.webp',t=>{if(t){paper.map=t;paper.needsUpdate=true;}},anisotropy);
  desk.traverse(node=>{
   if(!node.isMesh)return;
   if(/Ottone/.test(node.material.name))node.material=brass;
   else if(/Cuoio/.test(node.material.name))node.material=hide;
   else if(/Carta/.test(node.material.name))node.material=paper;
   if(node.isMesh&&/Noce|Bordi/.test(node.material.name)){
    projectSurfaceUV(node.geometry,.8);node.material=walnut;
   }
  });
  const slide=desk.getObjectByName('CassettoScrittoio');
  if(!slide)return;
  const x=hx-1.80,z=hz-3.68;
  desk.position.set(x,.04,z);house.add(desk);
  house.updateWorldMatrix(true,true);
  house.attach(slide);batchBathAsset(desk);registerOcclusion(desk);
  moving.push({g:slide,x:slide.position.x,y:slide.position.y,z:slide.position.z,
   w:.92,h:.14,d:.31,label:'cassetto dello scrittoio',slide:true,travel:.26,open:false});
  movingTargets.push(slide);deskDrawer=moving[moving.length-1];
  // The open notebook in the writing desk model lies 90.5 cm above the floor.
  const bundle=new T.Group();bundle.name='Lettere di Emily e Arthur';
  bundle.position.set(x-.14,.911,z+.035);house.add(bundle);deskLetter=bundle;
  const border=new T.MeshStandardMaterial({color:0xe9d5a5,roughness:.92});
  for(const [i,url] of ['assets/photos/portrait-sposa.webp','minatore283.png'].entries()){
   const print=new T.Group();bundle.add(print);print.rotation.y=i?-.13:.08;print.position.x=i?.11:-.09;
   mesh(print,new T.BoxGeometry(.111,.003,.15),border,0,0,0);
   const stock=new T.MeshStandardMaterial({color:0xc2a27d,roughness:.86});
   const photo=mesh(print,new T.PlaneGeometry(.099,.129),stock,0,.0028,-.003);photo.rotation.x=-Math.PI/2;
   new T.TextureLoader().load(url,map=>{map.colorSpace=T.SRGBColorSpace;stock.map=map;stock.needsUpdate=true})
  }
  colliders.push({x,z,w:.55,d:.23,floor:0});
 });
 function familyPortrait(id,x,y,z,width,angle){
  const h=width*1.25,side=angle!==0;
  local(house,mats.wood,x,y,z,side?.063:width+.056,h+.056,side?width+.056:.063);
  const m=new T.MeshStandardMaterial({color:0xc2aa85,roughness:.72});
  loadCaretakerTexture(T,'assets/photos/tombs/portrait-'+id+'.webp',map=>{
   if(map){m.map=map;m.needsUpdate=true;}
  },anisotropy,{clamp:true});
  const photo=mesh(house,new T.PlaneGeometry(width,h),m,hx+x+(side?.034:0),y,hz+z+(side?0:.034));
  photo.rotation.y=angle;
 }
 familyPortrait(1,-.85,1.72,-3.858,.606,0);
 familyPortrait(3,-2.537,1.827,-1.89,.486,Math.PI/2);
 familyPortrait(5,-2.537,1.692,-1.132,.324,Math.PI/2);
 // Bathroom: enamel tub, plumbing, towel rail and broken mirror.
 local(house,mats.wood,4.84,1.85,-3.78,.72,.95,.24);const mirrorSilver=agedFixture('specchio-argentato',.48);
 local(house,mirrorSilver,4.84,1.85,-3.654,.67,.91,.025);
 // Bedroom desks, bedside lamps (off), headboards and wardrobes.
 for(const x of [-5.25,5.25]){cabinet(upper,x+Math.sign(x)*1.044,level,-1.7,.45,.84,.45);for(const dx of [-.675,.675])local(upper,timber,x+dx,level+1.14,-3.46,.05,2.28,.65);for(const y of [.05,1.15,2.25])local(upper,timber,x,level+y,-3.435,1.3,.05,.60);local(upper,timber,x,level+1.14,-3.76,1.3,2.28,.05);colliders.push({x:hx+x,z:hz-3.46,w:.7,d:.325,floor:level});local(upper,mats.cloth,x,level+.006,.15,1.3,.018,1.75);}
 // Wall damp patches and scattered litter, batched and non-colliding.
 for(let i=0;i<16;i++){
  const x=-4.5+rand()*8.8,z=-3.4+rand()*6.8,width=.10+rand()*.16,angle=rand()*6.28;
  if(x>-1.45&&x<2.8&&z<1.6)continue;
  part(house,box,mats.rag,hx+x,.106,hz+z,width,.015,.15,0,angle);
 }
 for(const x of [-5.25,5.25]){
 // Open iron frame, mattress, sheet and separate blanket. Preserve original collision footprint.
 colliders.push({x:hx+x,z:hz-.65,w:.725,d:1.05,floor:level});
 cabinet(upper,x+(x<0?-.55:.55),level,1.8,1.05,1.24,.48);
 }
 // Local architectural detail pass: shared geometries and instanced materials.
 const enamel=new T.MeshStandardMaterial({color:0xb7b2a1,roughness:.48,metalness:.08});
 const darkMetal=new T.MeshStandardMaterial({color:0x34312d,roughness:.65,metalness:.65});

 const soft=new T.SphereGeometry(1,16,10);
 const L=(q,g,m,x,y,z,a,b,c,rx=0,ry=0,rz=0)=>part(q,g,m,hx+x,y,hz+z,a,b,c,rx,ry,rz);
 // Stone plinth and framed exterior corners, clear of the doorway.
 for(const x of [-7.06,7.06]){local(house,mats.stone,x,.27,0,.16,.54,8.1);for(const z of [-3.88,3.88])local(house,mats.wood,x,3,z,.18,6,.22);}
 local(house,mats.stone,0,.27,-4.08,14.2,.54,.16);
 for(const x of [-4,4])local(house,mats.stone,x,.27,4.08,6,.54,.16);
 // Continue the exterior masonry into both gables; the loft retains its wood infill.
 const gablePeak=7.44+3.7*Math.tan(.37)-.10;
 const gableEave=gablePeak-7*Math.tan(.37);
 for(const side of [-1,1]){
  const gable=new T.BufferGeometry();
  const corners=[[-7,6],[7,6],[7,gableEave],[0,gablePeak],[-7,gableEave]];
  gable.setAttribute('position',new T.Float32BufferAttribute(corners.flatMap(([x,y])=>[x,y,0]),3));
  gable.setAttribute('uv',new T.Float32BufferAttribute(corners.flatMap(([x,y])=>
   [side*x/facadeTile+(side>0?64:0),y/facadeTile]),2));
  gable.setIndex(side>0?[0,1,2,0,2,3,0,3,4]:[0,2,1,0,3,2,0,4,3]);
  gable.computeVertexNormals();
  metricGeometries.add(gable);
  part(house,gable,facadeMaterial,hx,0,hz+side*4.111,1,1,1);
 }
 // Roof courses and gable infill; no new light sources.
 for(const side of [-1,1]){for(let i=0;i<12;i++){const x=side*(i+.5)*7/12;const top=7.44+(3.7-Math.abs(x))*Math.tan(.37)-.10;for(const z of [-4,4])local(house,mats.wood,x,(6+top)/2,z,7/12+.006,top-6,.16);}}
 // Kitchen: raised cabinet panels, handles, crockery and cookware.
 for(let i=0;i<3;i++){const x=-6.14+i*.69;}
 // V192: recognizable period cookware, scored bread and textured crockery.
 function kitchenSurface(kind){
  const cv=document.createElement('canvas');cv.width=cv.height=256;const ctx=cv.getContext('2d');let n=193;const r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  ctx.fillStyle=kind==='wood'?'#806044':kind==='bread'?'#ad7438':kind==='iron'?'#77736c':'#b8a78a';ctx.fillRect(0,0,256,256);
  if(kind==='wood'){for(let i=0;i<380;i++){const y=r()*256;ctx.strokeStyle=i%3?'rgba(42,23,12,.23)':'rgba(220,173,110,.25)';ctx.lineWidth=.4+r()*2;ctx.beginPath();ctx.moveTo(-2,y);ctx.bezierCurveTo(70,y+8*r(),175,y-9*r(),258,y+4*r());ctx.stroke();}}
  else {for(let i=0;i<11000;i++){const x=r()*256,y=r()*256;ctx.fillStyle=i%3?'rgba(45,28,15,.14)':'rgba(255,230,180,.21)';const a=.5+r()*(kind==='bread'?3:1.6);ctx.fillRect(x,y,a,a);}}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=anisotropy;return t;
 }
 const tableGrain=kitchenSurface('wood'),breadGrain=kitchenSurface('bread'),ironGrain=kitchenSurface('iron'),clayGrain=kitchenSurface('clay');
 tableGrain.wrapS=tableGrain.wrapT=T.RepeatWrapping;
 const tableFinish=new T.MeshStandardMaterial({color:0xb59372,map:tableGrain,bumpMap:tableGrain,bumpScale:.0035,roughness:.89});
 const crockery=new T.MeshStandardMaterial({map:clayGrain,roughness:.71,metalness:0});
 const rimClay=new T.MeshStandardMaterial({color:0x655343,roughness:.78});
 const pewter=new T.MeshStandardMaterial({map:ironGrain,color:0xb8b3a5,metalness:.22,roughness:.65,bumpMap:ironGrain,bumpScale:.0005});
 const potIron=finish(new T.MeshStandardMaterial({color:0x867a6b,metalness:.36,roughness:.87}),'metallo_arrugginito',.47,{relief:false});
 const crust=new T.MeshStandardMaterial({color:0xbca080,map:breadGrain,bumpMap:breadGrain,bumpScale:.008,roughness:1});
 const flour=new T.MeshStandardMaterial({color:0x885230,roughness:1});
 const kitchenLathe=(p)=>new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r,y)),32);
 const plateProfile=kitchenLathe([[0,.008],[.075,.008],[.112,.018],[.136,.032],[.139,.043],[.133,.049],[.119,.038],[.102,.024],[.072,.018],[0,.018]]);
 const mugProfile=kitchenLathe([[0,0],[.052,0],[.065,.009],[.065,.105],[.061,.12],[.054,.122],[.051,.114],[.052,.017],[0,.017]]);
 kitchenTable.traverse(o=>{if(o.isMesh)o.material=tableFinish;});
 const topY=.905;
 const contactGroup=new T.Group();house.add(contactGroup);contactGroup.position.set(hx,0,hz);
 for(const [x,z,r,y] of [[-5.89,-.12,.34,.002],[-5.28,-.49,.18,.002],[-5.43,-.10,.28,.027]]){
  const shadow=shade(contactGroup,x,topY+y,z,r,r*.79);
  if(y>.01){shadow.removeFromParent();shadow.position.add(contactGroup.position);shadow.name='crosta';contactGroup.userData.loafShadow=shadow}
 }
 for(const dz of [-1,1])shade(contactGroup,-5.45,.105,dz,.85,.85);
 shade(contactGroup,-5.65,.105,-.35,1.91,1.54);
 L(house,new T.CircleGeometry(.051,24),new T.MeshStandardMaterial({color:0x261206,roughness:.24}),-5.28,topY+.075,-.49,1,1,1,-Math.PI/2);

 L(house,plateProfile,crockery,-5.89,topY+.004,-.12,1,1,1);
 L(house,new T.TorusGeometry(.129,.0025,6,32),rimClay,-5.89,topY+.045,-.12,1,1,1,Math.PI/2);
 L(house,mugProfile,pewter,-5.28,topY+.004,-.49,1,1,1);
 L(house,new T.TorusGeometry(.044,.007,8,24),pewter,-5.207,topY+.067,-.49,.77,1,1);
 // Chestnut cutting board and irregular, flattened loaf.
 L(house,new T.ExtrudeGeometry(new T.Shape().moveTo(-.137,-.1).lineTo(.137,-.1).quadraticCurveTo(.15,-.1,.15,-.087).lineTo(.15,.087).quadraticCurveTo(.15,.1,.137,.1).lineTo(-.137,.1).quadraticCurveTo(-.15,.1,-.15,.087).lineTo(-.15,-.087).quadraticCurveTo(-.15,-.1,-.137,-.1),{depth:.018,bevelSize:.003,bevelThickness:.003,bevelSegments:2,curveSegments:4}).translate(0,0,-.009).rotateX(-Math.PI/2),tableFinish,-5.43,topY+.014,-.10,1,1,1);
 const loaf=new T.SphereGeometry(1,32,20),lpv=loaf.attributes.position;
 for(let j=0;j<lpv.count;j++){let x=lpv.getX(j),y=lpv.getY(j),z=lpv.getZ(j);const k=1+.031*Math.sin(x*13+z*9)*Math.cos(y*11);
  const slit=Math.max(0,1-Math.abs(x-.221*z-Math.round((x-.221*z)/.48)*.48)*9)*Math.max(0,1-z*z*2.35);
  lpv.setXYZ(j,x*.125*k,Math.max(-.030,y*.065*k-(y>0?slit*.009:0)),z*.079*k);}
 loaf.computeVertexNormals();
 const bread=new T.Group();scene.add(bread);bread.add(contactGroup.userData.loafShadow);delete contactGroup.userData.loafShadow;const breadY=topY+.059;L(bread,loaf,crust,-5.43,breadY,-.10,1,1,1);
 for(const dx of [-.060,0,.060]){const pts=[];for(let j=0;j<=12;j++){const t=j/12,z=(t-.5)*.090,x=dx+z*.35;const y=.065*Math.sqrt(Math.max(0,1-(x/.125)**2-(z/.079)**2))-.004;pts.push(new T.Vector3(x,y,z));}L(bread,new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,.0034,6,false),flour,-5.43,breadY,-.10,1,1,1);}
 // Rounded cast-iron stockpot with a distinct lid, knob, two open handles and raised rim.
 const px=-5.87,pz=-.51,py=topY+.004;
 const potBody=kitchenLathe([[0,0],[.098,0],[.126,.018],[.143,.047],[.147,.116],[.14,.167],[.153,.177],[.153,.187],[.141,.189],[.133,.171],[.132,.047],[.10,.015],[0,.015]]);
 const potLid=kitchenLathe([[0,.028],[.035,.030],[.080,.025],[.125,.012],[.153,.003],[.155,0],[.149,-.005],[0,-.005]]);
 L(house,potBody,potIron,px,py,pz,1,1,1);
 L(house,potLid,potIron,px,py+.194,pz,1,1,1);
 L(house,new T.TorusGeometry(.149,.004,6,32),pewter,px,py+.183,pz,1,1,1,Math.PI/2);
 L(house,new T.CylinderGeometry(.010,.014,.025,16),potIron,px,py+.235,pz,1,1,1);
 L(house,new T.SphereGeometry(.025,16,10),potIron,px,py+.251,pz,1,.48,1);
 const handleGeo=new T.TorusGeometry(.037,.008,8,24);
 for(const side of [-1,1]){L(house,handleGeo,potIron,px+side*.165,py+.145,pz,1,.83,1,Math.PI/2);for(const dz of [-.029,.029])L(house,new T.SphereGeometry(.012,10,8),pewter,px+side*.137,py+.145,pz+dz,1,1,1);}
 dressKitchen(house,hx-5.65,topY,hz-.35,brass);
 // DevLAN: merge static imported fixtures by shared material, preserving UVs, normals and transforms.
 function batchBathAsset(root){
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert(),bins=new Map(),sources=[];
  root.traverse(o=>{
   if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.visible||o.morphTargetInfluences?.length||Array.isArray(o.material)||o.material.transparent||o.material.transmission>0)return;
   const g=o.geometry;if(!g.attributes.position||!g.attributes.normal)return;
   const key=o.material.uuid+'|'+Object.keys(g.attributes).sort().join(',')+'|'+o.castShadow+'|'+o.receiveShadow;
   if(!bins.has(key))bins.set(key,[]);bins.get(key).push(o);
  });
  let before=0,after=0;
  for(const list of bins.values()){
   if(list.length<2)continue;
   const copies=list.map(o=>{const g=o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld));return g;});
   let mergedGeo;try{mergedGeo=mergeGeometries(copies,false);}catch(e){console.warn('DevLAN bagno: batch skipped',e);}
   copies.forEach(g=>g.dispose());if(!mergedGeo)continue;
   mergedGeo.computeBoundingBox();mergedGeo.computeBoundingSphere();
   const m=new T.Mesh(mergedGeo,list[0].material);m.name='DevLAN-bagno-'+list[0].material.name;m.castShadow=list[0].castShadow;m.receiveShadow=list[0].receiveShadow;m.matrixAutoUpdate=false;m.updateMatrix();root.add(m);
   for(const o of list){o.removeFromParent();}before+=list.length;after++;
  }
  console.info('DevLAN bagno: mesh statiche raggruppate',before,'→',after,root.name);
 }
 // Bathroom: rounded enamel rim, claw feet and exposed pipework.
 // Revolved enamel profiles give the fixtures a continuous lip and a hollow interior.
 function bathProfile(profile,material,x,y,z,width,depth){
  const geometry=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),32);
  return mesh(house,geometry,material,hx+x,y,hz+z,width,1,depth);
 }
  const glaze=ceramic.clone();glaze.color.set(0xffffff);glaze.roughness=.49;
  loadCaretakerTexture(T,'assets/devlan-materials/'+glazeFile,map=>{
   if(map){
    glaze.map=map;
    enamelDetail(glaze);
    glaze.needsUpdate=true;
   }
  },anisotropy);
 const patinatedIron=finish(new T.MeshStandardMaterial({color:0x938375,metalness:.48,roughness:.72}),'metallo_arrugginito',.65,{bump:.001});
 const fallbackTub=bathProfile([[.02,.16],[.58,.16],[.78,.27],[.95,.66],[1,.77],[1.035,.79],[1.03,.82],[.96,.83],[.92,.78],[.82,.51],[.55,.29],[.001,.28]],enamel,4.84,0,-3.10,.57,.91);
 fallbackTub.material=glaze;fallbackTub.rotation.y=Math.PI/2;
 const bathWater=new T.CircleGeometry(1,32);
 bathWater.rotateX(-Math.PI/2);
 mesh(house,bathWater,waterMat,hx+4.84,.404,hz-3.10,.39,1,.635).rotation.y=Math.PI/2;
 new GLTFLoader().load(new URL('assets/models/vasca-vittoriana.glb?v=220',import.meta.url).href,({scene:tub})=>{
  tub.position.set(hx+4.84,0,hz-3.10);
  tub.rotation.y=Math.PI/2;
  tub.traverse(piece=>{
   if(!piece.isMesh)return;
   if(/Smalto/i.test(piece.material.name)){
    projectSurfaceUV(piece.geometry,.45);piece.material=glaze;
   }else if(/Ottone/i.test(piece.material.name)){
    applyFixtureBrass(piece);
   }else if(/Ghisa/i.test(piece.material.name)){
    projectSurfaceUV(piece.geometry,.65);piece.material=patinatedIron;
   }
  });
  house.add(tub);
  batchBathAsset(tub);registerOcclusion(tub);
  fallbackTub.visible=false;
 },undefined,()=>console.warn('Vasca Blender indisponibile'));
 // Panelling and moulding stop at the edge of the rear and side walls.
 for(const h of [.20,.60,.99])local(house,wornTrim,4.84,h,-3.85,4.07,h===.60?.75:.08,h===.99?.12:.07);
 for(const h of [.20,.60,.99])local(house,wornTrim,6.85,h,-1.85,h===.99?.12:.07,h===.60?.75:.08,4.05);
 for(let i=0;i<12;i++){
  local(house,wornTrim,2.95+i*.33,.60,-3.80,.025,.70,.025);
  local(house,wornTrim,6.80,.60,-3.74+i*.33,.025,.70,.025);
 }
 for(const s of [-1,1]){
  local(house,brass,4.84+s*.36,1.85,-3.646,.055,.992,.060);
  local(house,brass,4.84,1.85+s*.47,-3.645,.665,.045,.062);
 }
 const wax=new T.MeshStandardMaterial({color:0xe9ce99,roughness:.8});
 const bathCandles=[];
 const smokeCanvas=document.createElement('canvas');smokeCanvas.width=smokeCanvas.height=64;const smokeCtx=smokeCanvas.getContext('2d');const smokeGradient=smokeCtx.createRadialGradient(32,32,1,32,32,30);smokeGradient.addColorStop(0,'rgba(180,180,180,.55)');smokeGradient.addColorStop(.45,'rgba(160,160,160,.23)');smokeGradient.addColorStop(1,'rgba(140,140,140,0)');smokeCtx.fillStyle=smokeGradient;smokeCtx.fillRect(0,0,64,64);const bathSmokeMap=new T.CanvasTexture(smokeCanvas);
 function bathFlameGeo(radius,height){return new T.LatheGeometry([[0,0],[radius,.012],[radius*.8,height*.45],[radius*.3,height*.82],[0,height]].map(p=>new T.Vector2(...p)),12);}
 for(const x of [4.11,5.57]){
  L(house,soft,brass,x,1.67,-3.76,.10,.14,.05);
  local(house,brass,x,1.65,-3.65,.045,.045,.24);
  L(house,cyl,brass,x,1.69,-3.55,.085,.035,.085);
  L(house,cyl,wax,x,1.79,-3.55,.034,.18,.034);
  const g=new T.Group();g.position.set(hx+x,1.88,hz-3.55);house.add(g);
 const f=nightFire(g,0,0,0),core=new T.Group();
 const smoke=Array.from({length:5},()=>{const p=new T.Sprite(new T.SpriteMaterial({map:bathSmokeMap,transparent:true,opacity:0,depthWrite:false}));g.add(p);return p;});g.visible=false;bathCandles.push({g,f,core,smoke});
 }
 // Antique wrought iron chandelier: five real wax candles, only one lit.
 const bathChandelier=new T.Group();bathChandelier.name='Lampadario antico bagno';bathChandelier.position.set(hx+4.82,2.80,hz-.65);house.add(bathChandelier);
 const antiqueBronze=new T.MeshStandardMaterial({color:0x493729,metalness:.65,roughness:.76});
 const darkWick=new T.MeshStandardMaterial({color:0x211710,roughness:1});
 const oldWax=new T.MeshStandardMaterial({color:0xe6d6b1,roughness:.88});
 let pendantDrop=0;
 finish(antiqueBronze,'metallo_arrugginito',.4,{bump:.001});antiqueBronze.color.set(0xb49b77);
 const chandelierPart=(geo,mat,x,y,z)=>mesh(bathChandelier,geo,mat,x,y-pendantDrop,z);
 chandelierPart(new T.CylinderGeometry(.13,.16,.045,24),antiqueBronze,0,0,0);
 for(let i=0;i<11;i++){const link=chandelierPart(new T.TorusGeometry(.026,.006,6,12),antiqueBronze,0,-.045-i*.035,0);link.rotation.y=i%2?Math.PI/2:0;}
 pendantDrop=.21;
 chandelierPart(new T.LatheGeometry([[0,-.22],[.055,-.22],[.095,-.17],[.065,-.10],[.035,.04],[.075,.09],[0,.09]].map(p=>new T.Vector2(...p)),16),antiqueBronze,0,-.30,0);
 let litCandleTop=0;
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5,c=Math.cos(a),d=Math.sin(a),x=c*.36,z=d*.36;
 const curve=new T.CatmullRomCurve3([new T.Vector3(c*.05,-.42,d*.05),new T.Vector3(c*.17,-.50,d*.17),new T.Vector3(c*.31,-.48,d*.31),new T.Vector3(x,-.31,z)]);
 chandelierPart(new T.TubeGeometry(curve,16,.014,8,false),antiqueBronze,0,0,0);
 chandelierPart(new T.CylinderGeometry(.069,.035,.025,20),antiqueBronze,x,-.30,z);
 const h=[.13,.18,.15,.20,.16][i],base=-.285,top=base+h;
 chandelierPart(new T.LatheGeometry([[0,0],[.029,0],[.030,h*.65],[.027,h-.008],[.022,h],[.012,h-.005],[0,h-.006]].map(p=>new T.Vector2(...p)),16),oldWax,x,base,z);
 for(let j=0;j<3;j++){const b=a+j*2.1,dx=Math.cos(b)*.026,dz=Math.sin(b)*.026;const len=.025+.012*((i+j)%3);const drip=chandelierPart(new T.SphereGeometry(1,8,6),oldWax,x+dx,top-len*.55,z+dz);drip.scale.set(.006,len,.006);}
 chandelierPart(new T.CylinderGeometry(.0025,.003,.014,6),darkWick,x,top+.004,z);
 if(i===0)litCandleTop=top;
 }
 batchBathAsset(bathChandelier);
 const chandelierFlame=new T.Group();chandelierFlame.position.set(.36,litCandleTop+.01-pendantDrop,0);bathChandelier.add(chandelierFlame);
 const chandelierOuter=nightFire(chandelierFlame,0,0,0),chandelierCore=new T.Group();
 const bathLight=new T.PointLight(0xffad59,0,4.5,2);
 bathLight.position.set(hx+4.82+.36,2.80+litCandleTop+.04-pendantDrop,hz-.65);house.add(bathLight);
 const bathFill=new T.PointLight(0xffbd78,0,5,2);bathFill.position.set(hx+4.8,1.75,hz-2.9);house.add(bathFill);
 mesh(house,new T.BoxGeometry(1.42,.015,2.35),rugMat,hx+4.84,.115,hz-.75);
 colliders.push({x:hx+6.30,z:hz+.35,w:.44,d:.308,floor:0});
 new GLTFLoader().load(new URL('assets/models/sanitari-vittoriani.glb?v=220',import.meta.url).href,({scene:fittings})=>{
  // GLB vertices are baked in house-local coordinates. Move each fixture about its own pivot.
  const groups={};
  function fixtureGroup(id,oldX,oldZ,newX,newZ,angle){
   const root=new T.Group();root.name=id;root.position.set(newX,0,newZ);root.rotation.y=angle;
   fittings.add(root);groups[id]={root,oldX,oldZ};
  }
  fixtureGroup('Lavabo',4.45,0,6.50,-1.60,-Math.PI/2);
  fixtureGroup('WC',6.30,-.59,6.30,.35,-Math.PI/2);
  // The tub tap stays against the rear wall, centered on the transverse tub.
  fixtureGroup('RubinetteriaVasca',4.50,-2.80,4.84,-3.10,0);
  const names={
   Lavabo:['Collodicigno','Colonnamodanata','Lavaboincavato','Manopolaacroce','Manopolaacroce001','Manopolaacroce002','Manopolaacroce003','Piletta','Valvola','Valvola001'],
   WC:['Cassettaecoperchio','Levadiscarico','Scaricocassetta','Sedileinnoce','WCporcellana'],
   RubinetteriaVasca:['Collodicigno001','Mandatavasca','Manopolaacroce004','Manopolaacroce005','Manopolaacroce006','Manopolaacroce007','Valvola002','Valvola003']
  };
  for(const node of [...fittings.children]){
   if(!node.isMesh)continue;
   applyFixtureBrass(node);
   if(/Noce/i.test(node.material.name))node.material=mats.wood;
   if(/Porcellana/i.test(node.material.name)){projectSurfaceUV(node.geometry,.32);node.material=/Lavabo|Colonna/i.test(node.name)?sinkGlaze:glaze;}
   const key=node.name.replace(/[^a-zA-Z0-9]/g,'');
   const id=Object.keys(names).find(id=>names[id].includes(key));
   if(id){const {root,oldX,oldZ}=groups[id];root.add(node);node.position.x-=oldX;node.position.z-=oldZ;}
   else if(/^(Cornicesagomata|Volutadellacimasa|Braccioricurvodelcandeliere|Piattellotornito)/.test(key))node.position.x+=.34;
  }
  bowlWater(T,groups.WC.root);
  fittings.position.set(hx,0,hz);
  house.add(fittings);batchBathAsset(fittings);registerOcclusion(fittings);
 });

 // Bedrooms: rounded pillows, bedposts, wardrobe moulding and hardware.
 // Fixed jambs and hinge pins remain on the carcass as each front swings.
 for(const a of moving.filter(v=>['anta cucina','anta inferiore','pensile'].includes(v.label))){
  a.reverse=a.x>hx-5.21;
  const left=a.x+(a.reverse?1:-1)*a.w/2;
  if(a.reverse){a.g.position.x=left;a.g.scale.x=-1;a.openRotation=Math.PI*.46;}
  for(const sign of [-1,1]){
   const y=a.y+sign*a.h*.34;
   B(house,cabinetPaint,left,y,a.z-.047,.031,.067,.054);
   part(house,cyl,brass,left+(a.reverse?1:-1)*.004,y,a.z,.006,.071,.006);
  }
 }
 for(const x of [-5.25,5.25]){
  local(upper,mats.wood,x,level+1.135,-3.165,.052,2.19,.078);
  for(const dx of [-.34,.34]){
   for(const h of [.30,1.98]){
    local(upper,brass,x+dx+(dx>0?.325:-.325),level+h,-3.125,.038,.080,.067);
    part(upper,cyl,brass,hx+x+dx+(dx>0?.325:-.325),level+h,hz-3.095,.016,.100,.016);
   }
   const leaf=lp(upper,timber,x+dx,level+1.15,-3.095,.65,2.12,.055,"armadio");
   if(dx>0){leaf.reverse=true;leaf.g.scale.x=-1;leaf.g.position.x+=leaf.w;leaf.openRotation=Math.PI*.46;}}}
 new GLTFLoader().load(new URL('assets/models/camera-custode.glb?v=220',import.meta.url).href,({scene:kit})=>{
  const bed=kit.getObjectByName('LettoCustode'),door=kit.getObjectByName('AntaArmadio');
  if(!bed||!door)return;
// Keep the frame, mattress, bedside tables and inventory coordinates.
for(const part of [...bed.children])if(/^(Coperta|Guanciale)/i.test(part.name))bed.remove(part);
const rightBed=bed.clone(true);
  // Share the villa's existing maps across beds and cupboard fronts in both rooms.
  const surfaces=new Set();
  for(const root of [bed,rightBed,door])root.traverse(part=>{
   if(!part.isMesh)return;
   const mat=part.material,name=mat.name;
   const wood=name.startsWith('Noce'),wool=name==='Lana verde muschio';
   if(wood){part.material=timber;return;}
   const linen=name==='Lino antico'||name==='Orlo in lino';
   if(!wood&&!wool&&!linen){
    if(/Ottone/i.test(name))part.material=brass;
    else if(/Ferro/i.test(name))part.material=bedIron;
    return;
   }
   if(surfaces.has(mat))return;
   surfaces.add(mat);
   const textureName=wood?'legno_porta_verticale':wool?'tessuto_polveroso':'lino_trama_v8';
   const read=(suffix,data)=>new Promise(resolve=>loadCaretakerTexture(T,
    'assets/devlan-materials/'+textureName+suffix+'.webp',resolve,anisotropy,{data}));
   Promise.all([read('',false),read('-normal',true),read('-rough',true)]).then(([color,normal,rough])=>{
    if(!color)return;
    const rightWool=wool&&root===rightBed;
    mat.color.setHex(wood?(name.startsWith('Noce cerato')?0xcfaa82:0xb89675):
     wool?(rightWool?0x996965:0x859472):name==='Orlo in lino'?0xb8a98c:0xe7dabe);
    mat.map=color;mat.normalMap=normal;mat.roughnessMap=rough;
    mat.normalScale.setScalar(wood?.50:.31);
    mat.roughness=rough?1:mat.roughness;mat.needsUpdate=true;
   });
  });
  bed.add(decor221.group('Bed'));
  rightBed.add(decor221.group('Bed',true));
  bed.position.set(hx-5.25,level,hz-.65);
  rightBed.position.set(hx+5.25,level,hz-.65);
  upper.add(bed,rightBed);batchBathAsset(bed);batchBathAsset(rightBed);registerOcclusion(bed);registerOcclusion(rightBed);
  for(const a of moving){
   if(a.g.parent!==upper||a.label!=='armadio')continue;
   const face=door.clone(true);face.position.set(0,0,0);
   face.traverse(p=>{
    if(!p.isMesh||p.material!==timber)return;
    const uv=(p.geometry=p.geometry.clone()).attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)+a.x*.37,uv.getY(j)+a.x*.23);
   });
   a.g.clear();a.g.add(face);batchBathAsset(face);a.openRotation=(a.reverse?1:-1)*Math.PI*.46;
  }
 });
 // Interior finish: shallow wall-mounted details and folded curtains, away from doors.
 for(const x of [-4.9,4.9])for(const y of [0,level]){const q=y?upper:house;const fabricMat=curtainMat;for(const d of [-1,1]){
  const fabric=new T.PlaneGeometry(.49,1.46,36,12),points=fabric.attributes.position;
  for(let i=0;i<points.count;i++){
   const u=points.getX(i)/.49+.5,v=.5-points.getY(i)/1.46;
   const wave=u*Math.PI*8+.4*Math.sin(v*2.7+d);
   points.setXYZ(i,points.getX(i)*(.95-.46*Math.exp(-((v-.52)**2)/.022)+.25*v)+d*.095*Math.sin(Math.PI*v),
    points.getY(i)+.035*v*v*Math.cos(wave)+.038*v*v*(u-.5),(.060+.022*v)*Math.sin(wave)-.025*Math.sin(Math.PI*v));
  }
  // Gather the curtain beside the bedroom mirror clear of its walnut frame.
  const besideMirror=y===level&&x>0&&d<0;
  if(besideMirror)fabric.scale(.69,1,1);
  fabric.computeVertexNormals();mesh(q,fabric,fabricMat,hx+x+d*(besideMirror?.595:.70),y+1.71,hz+3.73);
 }local(q,bedIron,x,y+2.45,3.76,1.85,.035,.035);
  for(const offset of [-.855,.855])local(q,bedIron,x+offset,y+2.45,3.83,.038,.048,.17);
 }
 // V103: drawer front and handle are attached to the sliding drawer, not the fixed cabinet.
 // Enclosed Victorian carriage with side doorway, step and interior bench.
 const cx=34,cz=25.7;
 let seated=false,seatBlend=0;
 const inCoach=(x,z)=>state.coachOpen&&Math.abs(x-cx)<.72&&Math.abs(z-cz)<1.12;
 function seatView(dt,enabled){
  const {x,z}=rig.position;
  if(!enabled||!inCoach(x,z)){seated=false;seatBlend=0;}
  seatBlend=T.MathUtils.damp(seatBlend,seated?1:0,7,dt);
  return seatBlend;
 }
 const carriage=new T.Group();carriage.name="DevLAN-carriage";carriage.scale.z=-1;carriage.position.z=2*cz;outside.add(carriage);
 const trim=mats.iron;
 const coachFabric=finish(new T.MeshStandardMaterial({color:0xffffff,roughness:.96}),'velluto_damasco_v9',1.0,{bump:.0015,relief:false});
 B(carriage,mats.carriage,cx,.98,cz,3.2,.28,1.8);
 B(carriage,mats.carriage,cx,1.45,cz-.84,3.2,.66,.14);
 B(carriage,mats.carriage,cx-1.53,1.83,cz,.14,1.72,1.8);
 B(carriage,mats.carriage,cx+1.53,1.83,cz,.14,1.72,1.8);
 B(carriage,mats.carriage,cx-1.18,1.45,cz+.84,.82,.66,.14);
 B(carriage,mats.carriage,cx+1.18,1.45,cz+.84,.82,.66,.14);
 B(carriage,mats.carriage,cx,2.78,cz,3.35,.20,1.98);
 for(const d of [-1,1]){B(carriage,mats.wood,cx+d*1.49,2.05,cz-.84,.12,1.65,.16);B(carriage,mats.wood,cx+d*1.49,2.05,cz+.84,.12,1.65,.16);B(carriage,mats.wood,cx+d*.78,2.05,cz+.84,.10,1.65,.16);}
 B(carriage,mats.glass,cx,2.13,cz-.84,2.9,.80,.035);
 for(const d of [-1,1])B(carriage,mats.glass,cx+d*1.15,2.13,cz+.84,.62,.80,.035);
 B(carriage,seatMat,cx,1.20,cz-.43,2.6,.14,.65);
 B(carriage,coachFabric,cx,1.202,cz-.102,2.595,.117,.012);
 for(let d of [-1,1]){
  B(carriage,brass,cx,1.204+d*.053,cz-.094,2.574,.008,.01);
  for(let i=0;i<6;i++)part(carriage,soft,brass,cx+d*(.112+i*.203),1.205,cz-.09,.013,.013,.008);
 }
 B(carriage,seatMat,cx,1.38,cz-.72,2.6,.24,.22);
 B(carriage,coachFabric,cx,1.48,cz-.755,2.85,.54,.035);
 for(let i=0;i<7;i++){
  part(carriage,soft,coachFabric,cx-1.1+i*.36,1.432,cz-.596,.209,.154,.064);
  part(carriage,soft,brass,cx-1.1+i*.36,1.435,cz-.533,.015,.015,.009)
 }
 B(carriage,mats.iron,cx,.42,cz+1.17,1.35,.12,.43);
 B(carriage,mats.wood,cx,.73,cz+1.04,1.35,.12,.35);
 for(const d of [-1,1]){B(carriage,trim,cx+d*.55,.60,cz+1.07,.05,.48,.06);}
 for(const dx of [-1,1])for(const dz of [-1.03,1.03]){part(carriage,wheel,trim,cx+dx*1.15,.66,cz+dz,.66,.66,.66);part(carriage,cyl,trim,cx+dx*1.15,.66,cz+dz,.12,.23,.12,Math.PI/2);for(let i=0;i<10;i++)part(carriage,box,mats.wood,cx+dx*1.15,.66,cz+dz,.055,1.22,.055,0,0,i*Math.PI/5);}
 // A real hinged carriage door, with glass and handle.
 const coachDoor=new T.Group();coachDoor.position.set(cx-.75,1.13,cz-.92);coachDoor.scale.z=-1;outside.add(coachDoor);
 function doorPart(mat,x,y,z,w,h,d){return tileSizes.has(mat)?mesh(coachDoor,metricBox(w,h,d,tileSizes.get(mat),x,y,z),mat,x,y,z):mesh(coachDoor,box,mat,x,y,z,w,h,d);}
 doorPart(mats.carriage,.75,.35,0,1.48,.70,.11);doorPart(mats.glass,.75,1.07,0,1.26,.66,.035);
 for(const x of [.06,1.44])doorPart(mats.wood,x,.94,0,.12,1.52,.12);doorPart(mats.wood,.75,1.43,0,1.5,.12,.12);doorPart(trim,1.24,.65,.085,.16,.06,.10);
 // Collision, boarding steps and interaction continue to use the original hinge and footprint.
 new GLTFLoader().load(new URL('assets/models/carrozza-custode.glb?v=216',import.meta.url).href,({scene:coach})=>{
  const shell=coach.getObjectByName('Cassa'),leaf=coach.getObjectByName('Sportello');
  if(!shell||!leaf)return;
  const lacquer=finish(new T.MeshStandardMaterial({color:0x8c827d,metalness:.1,roughness:.64,emissive:0x0d0703}),'legno_vecchio',.95,{relief:false});
  const coachPane=new T.MeshStandardMaterial({
    color:0xb8c6c7,roughness:.29,metalness:.06,transparent:true,opacity:.27,
    depthWrite:false,side:T.DoubleSide
  });
  coachPane.name='Cristallo • carrozza';
  coachPane.forceSinglePass=true;coachPane.userData.dlGlass=true;coachPane.userData.dlWindow=true;
  loadCaretakerTexture(T,'assets/devlan-materials/vetro_sporco.webp',tex=>{
    if(!tex)return;
    coachPane.map=tex;coachPane.bumpMap=tex;coachPane.bumpScale=.0024;
    coachPane.emissiveMap=tex;coachPane.emissive.setHex(0x687a80);coachPane.emissiveIntensity=.22;
    coachPane.needsUpdate=true;
  },anisotropy);
  coach.traverse(piece=>{
   if(!piece.isMesh)return;
   for(const material of Array.isArray(piece.material)?piece.material:[piece.material]){
    if(material.map){
     material.map.anisotropy=anisotropy;
     material.map.wrapS=material.map.wrapT=T.RepeatWrapping;
     material.map.needsUpdate=true;
    }
    if(/Ottone/.test(material.name))piece.material=brass;
    if(/Lacca/.test(material.name))piece.material=lacquer;
    if(/Vetro/.test(material.name))piece.material=coachPane;
    if(/Noce vissuto/.test(material.name)){
     material.roughness=.68;material.color.setHex(0xbca48e);material.emissive?.setHex(0x0b0603);
    }
    if(/Ferro patinato/.test(material.name))material.roughness=.46;
    if(/Ferro_e_bronzo_216|Stemma_e_maniglia_216/.test(material.name)){
     material.envMapIntensity=1.12;material.emissive?.setHex(0x301b09);
     material.roughness=.39;
    }
   }
  });
  shell.position.set(cx,0,cz);outside.add(shell);
  carriage.visible=false;
  coachDoor.clear();coachDoor.scale.z=1;
  // Pivot outside the face of the stile. Retain the original leaf plane at z=-.920.
  coachDoor.position.set(cx-.75,1.13,cz-.972);
  leaf.position.set(0,0,.052);coachDoor.add(leaf);
  // The hinge plates, metalwork, threshold and fixed sills are already
  // included in the GLB. The door pivots outside the wooden post.
  // Walnut headliner, shaded in texture space. One opaque draw for boards and ribs.
 const canvas=document.createElement("canvas");canvas.width=1024;canvas.height=512;
 const ctx=canvas.getContext("2d"),im=ctx.createImageData(1024,512);
 let seed=264;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let y=0;y<512;y++){const row=y>>6,v=y%64,grain=rnd()*8;
  for(let x=0;x<1024;x++){
   const k=(y*1024+x)*4,d=Math.min(x,1023-x,y,511-y);
   const w=v+2*Math.sin(x*.014+row)+1.4*Math.sin(x*.029+row*.7+v*.08);
   const l=(72+row*2+grain+9*Math.sin(w*.72)+6*Math.sin(w*2.7+x*.035)+rnd()*8)*(v<2?.36:v===2?1.32:1)*(.51+.49*Math.min(1,d/65))*(.67+.33*Math.min(1,Math.abs((x+128)%256-128)/39));
   im.data[k]=l*1.35;im.data[k+1]=l*.84;im.data[k+2]=l*.48;im.data[k+3]=255;
  }
 }
 ctx.putImageData(im,0,0);const walnut=new T.CanvasTexture(canvas);walnut.colorSpace=T.SRGBColorSpace;walnut.anisotropy=4;
 const lining=new T.MeshBasicMaterial({map:walnut,vertexColors:true});
 const pieces=[];function board(x,y,z,w,h,d,c){const g=new T.BoxGeometry(w,h,d).translate(x,y,z);const tint=new T.Color(c);const a=[];for(let i=0;i<g.attributes.position.count;i++)a.push(tint.r,tint.g,tint.b);g.setAttribute("color",new T.Float32BufferAttribute(a,3));pieces.push(g)}
 board(0,2.608,0,3.04,.04,1.66,0xffffff);
 for(const x of [-1.46,-.76,0,.76,1.46]){board(x,2.567,0,.071,.044,1.62,0xb59579);board(x,2.544,0,.046,.01,1.61,0xe7cdac)}
 for(const z of [-.78,.78])board(0,2.56,z,3,.06,.062,0xbfa28c);
 const roof=new T.Mesh(mergeGeometries(pieces),lining);roof.name="Cielo in noce";shell.add(roof);
 // The rounded deck leaves openings under the square side walls.
 // Keep the backing below the boards (y=1.095) and clear of the doorway.
 const skirtParts=[];
 function skirtPiece(x,y,z,w,h,d){
  skirtParts.push(new T.BoxGeometry(w,h,d).translate(x,y,z));
 }
 skirtPiece(0,1.068,0,3.04,.04,1.66);
 for(const side of [-1,1]){
  skirtPiece(side*1.485,1.118,0,.038,.083,1.63);
  skirtPiece(side*1.126,1.116,-.802,.735,.079,.044);
 }
 const skirt=new T.Mesh(mergeGeometries(skirtParts),new T.MeshStandardMaterial({color:0x271810,roughness:1}));
 skirt.name='Zoccolo interno carrozza';
 shell.add(skirt);
 skirtParts.forEach(g=>g.dispose());
 batchBathAsset(shell);batchBathAsset(leaf);
 },undefined,error=>console.warn('Carrozza Blender non caricata',error));
 // Interactive 3D props (not billboards).
 function item(id,x,y,z,build){const g=new T.Group();g.position.set(x,y,z);root.add(g);build(g);items[id]={g,x,y,z};}
 function p(g,geo,mat,x,y,z,sx,sy,sz,rx=0,rz=0){const m=mesh(g,geo,mat,x,y,z,sx,sy,sz);m.rotation.set(rx,0,rz);return m;}
 // Lantern is a fully three-dimensional candle lantern with open cage and clear glass.
 const lanternGlass=new T.MeshPhysicalMaterial({color:0xb8c1be,transparent:true,opacity:.14,roughness:.16,metalness:0,depthWrite:false,side:T.DoubleSide,emissive:0xffae55,emissiveIntensity:0});
 const candleWax=new T.MeshStandardMaterial({color:0xe4cfa1,roughness:.83});
 const flames=[];
 const lathe=(pts)=>new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),24);
 // A single Blender asset shared between the pickup and the hand. Both hinge
 // origins are authored in the same frame and must move as a rigid unit.
 lanternGlass.userData.dlGlass=true;lanternGlass.forceSinglePass=true;
 const lanternIron=finish(new T.MeshStandardMaterial({color:0xe9e3da,roughness:.65,metalness:.51}),'metallo_arrugginito',.65,{relief:false});
 // Subscribe the lamp itself. Clones of the uninitialised brass never receive the cached maps.
 const lampBrass=new T.MeshStandardMaterial({color:0xb28b56,metalness:.59,roughness:.72,envMapIntensity:.42});
 bindNightlow(T,loadCaretakerTexture,lampBrass,'ch2-antique-brass',anisotropy)
  .then(()=>{if(lampBrass.map)lampBrass.color.setHex(0xf4debd)});
 for(const mat of [lampBrass,lanternIron,candleWax,lanternGlass]){
  const before=mat.onBeforeCompile;
  mat.onBeforeCompile=function(shader,renderer){
   before.call(this,shader,renderer);
   const chunk=T.ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );','getPointLightInfo( pointLight, geometryPosition, directLight ); directLight.color *= 2.45/(2.45+max(max(directLight.color.r,directLight.color.g),directLight.color.b));');
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',chunk);
  };
  mat.customProgramCacheKey=()=> 'lantern-brass-320';
 }
 const lanternParts={Ferro:lanternIron,Ottone:lampBrass,Sportello:lampBrass,Cera:candleWax,VetroFisso:lanternGlass,VetroMobile:lanternGlass};
 lanternAsset.traverse(piece=>{if(piece.isMesh)piece.material=lanternParts[piece.name];});
 const lanternPivot=lanternAsset.getObjectByName('Sportello');
 const mobileGlass=lanternAsset.getObjectByName('VetroMobile');
 lanternPivot.add(mobileGlass);mobileGlass.position.set(0,0,0);
 function buildLantern(g){
  const body=lanternAsset.clone(true),hatch=body.getObjectByName('Sportello');
  g.add(body);
 const flame=nightFire(g,0,.055,.001),core=new T.Group();flame.visible=core.visible=false;flames.push({g,flame,core,hatch});}
 item('lanterna',cx-.68,1.346,cz-.05,buildLantern);
 const carriedLantern=new T.Group();rig.add(carriedLantern);buildLantern(carriedLantern);carriedLantern.scale.setScalar(.68);carriedLantern.position.set(.37,1.08,-.78);carriedLantern.visible=false;
 let refineCutter=null;
 item('tenaglie',hx-5.25,level+1.175,hz-3.46,g=>{
  let low=null;
  const preview=new GLTFLoader().loadAsync(new URL('assets/models/tenaglie-lod.glb',import.meta.url).href)
   .then(({scene})=>{
    scene.traverse(o=>{if(o.isMesh)low=o});
    if(!low)return;
    const steel=mats.iron.clone();steel.color.setHex(0x674331);
    low.material=steel;low.scale.setScalar(.48/1.899);low.position.y=.021;
    g.add(low);onCutter?.(low.geometry,steel)
   }).catch(()=>console.warn('Tenaglie · anteprima non disponibile'));
  refineCutter=async()=>{
   try{
    const [model]=await Promise.all([boltCutters(T),preview]);
    model.scale.multiplyScalar(.48);model.updateMatrixWorld(true);
    model.position.y-=new T.Box3().setFromObject(model).min.y;
    let full;model.traverse(o=>{if(o.isMesh)full=o});
    if(!full)return;
    if(low){
     low.removeFromParent();low.material.dispose();
     const parent=full.parent,lod=new T.LOD();
     lod.position.copy(full.position);lod.rotation.copy(full.rotation);lod.scale.copy(full.scale);
     full.position.set(0,0,0);full.rotation.set(0,0,0);full.scale.set(1,1,1);
     const proxy=new T.Mesh(low.geometry,full.material);
     parent.add(lod);lod.addLevel(full,0);lod.addLevel(proxy,.79,.13);proxy.visible=false
    }
    onCutter?.(low?.geometry||full.geometry,full.material);g.add(model)
   }catch(e){console.warn('Tenaglie · mantenuto il modello leggero',e.message)}
  }
 });
 item('straccio',hx+5.64,level+.816,hz-.15,g=>{
  g.name='Spugna e panno';const set=decor221.group('Tools');
  set.rotation.set(-Math.PI/2,.01,.32);set.getObjectByName('Tools_Rag').position.set(.029,-.014,.016);
  g.add(set);
 });
 // The tall end of the cast-iron tub rises above the old bath board.
 // Keep the watering can dry on a separate washstand, clear of the rim and tap.
 const washX=3.43,washZ=-3.07;
 local(house,timber,washX,.63,washZ,.56,.056,.48,true);
 for(const side of [-1,1]){
  local(house,timber,washX,.557,washZ+side*.17,.42,.09,.04);
  local(house,timber,washX+side*.21,.557,washZ,.04,.09,.31);
  local(house,timber,washX+side*.21,.256,washZ,.038,.045,.32);
  for(const z of [-.17,.17])local(house,timber,washX+side*.21,.346,washZ+z,.052,.512,.052)
 }
 local(house,timber,washX,.256,washZ,.42,.046,.048);
 item('innaffiatoio',hx+washX-.04,.659,hz+washZ,g=>{
  const shell=agedFixture('latta-zincata',.5);shell.side=T.DoubleSide;
  mesh(g,lathe([[0,0],[.112,0],[.128,.016],[.147,.17],[.125,.23],[.086,.246],[.083,.235]]),shell,0,0,0);
  for(const [radius,y] of [[.123,.013],[.143,.165],[.086,.245]]){
   mesh(g,new T.TorusGeometry(radius,.004,6,32),shell,0,y,0).rotation.x=Math.PI/2;
  }
  const handle=new T.CatmullRomCurve3([[-.09,.206,0],[-.095,.318,0],[.01,.36,0],[.115,.31,0],[.12,.195,0]].map(v=>new T.Vector3(...v)));
  mesh(g,new T.TubeGeometry(handle,20,.009,8,false),shell,0,0,0);
  const start=new T.Vector3(.096,.048,0),tip=new T.Vector3(.30,.249,0);
  const axis=tip.clone().sub(start).normalize(),mid=start.clone().lerp(tip,.5);
  const spout=mesh(g,new T.CylinderGeometry(.016,.039,start.distanceTo(tip),16),shell,mid.x,mid.y,0);
  spout.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis);
  const rose=mesh(g,new T.CylinderGeometry(.044,.014,.036,20),shell,tip.x,tip.y,0);
  rose.quaternion.copy(spout.quaternion);
  const holes=new T.InstancedMesh(new T.CircleGeometry(.0025,6),mats.iron,13);
  const stamp=new T.Object3D();stamp.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),axis);
  for(let i=0;i<13;i++){
   const angle=i*Math.PI/6,r=i?.030:0;
   stamp.position.set(r*Math.cos(angle),r*Math.sin(angle),.0186).applyQuaternion(stamp.quaternion).add(tip);
   stamp.updateMatrix();holes.setMatrixAt(i,stamp.matrix);
  }
  g.add(holes);batchBathAsset(g);
 });
 // V5: independent entrance, rug and trapdoor.
 finish(darkMetal,'metallo_arrugginito',.8,{bump:.006,strength:.012}); // brass and enamel retain their own physical materials
 const leafWidth=entranceWidth/2-.004;
 const front=lp(house,entranceMat,-entranceWidth/2+leafWidth/2,entranceHeight/2,4.02,leafWidth,entranceHeight,.12,'porta di ingresso');
 front.g.clear();
 const rightLeaf=new T.Group();rightLeaf.position.copy(front.g.position);rightLeaf.position.x+=entranceWidth;
 house.add(rightLeaf);movingTargets.push(rightLeaf);
 function syncEntrance(){rightLeaf.rotation.y=Math.PI-front.g.rotation.y;}
 syncEntrance();
 for(const z of [3.86,4.16]){
  for(const x of [-1.025,1.025])local(house,mats.wood,x,1.185,z,.105,2.15,.075);
  local(house,mats.wood,0,entranceHeight+.064,z,2.16,.124,.075);
 }
 // V190: rails terminate between the vertical stiles; no shared visible faces.
 const entranceRail=metricBox(leafWidth-.22,.16,.045,.75).clone();
 const railUvs=entranceRail.attributes.uv,railNormals=entranceRail.attributes.normal;
 for(let i=0;i<railUvs.count;i++){
  if(Math.abs(railNormals.getX(i))<.5)railUvs.setXY(i,-railUvs.getY(i),railUvs.getX(i));
 }
 for(const leaf of [front.g,rightLeaf]){
  mesh(leaf,metricBox(leafWidth,entranceHeight,.12,.95),entranceMat,leafWidth/2,0,0);
  for(const zz of [-.074,.074]){
   for(const xx of [.055,leafWidth-.055])mesh(leaf,metricBox(.11,2.18,.038,.75),entranceMat,xx,0,zz);
   for(const yy of [-1,0,1])mesh(leaf,entranceRail,entranceMat,leafWidth/2,yy,zz);
   for(const yy of [-.51,.51])mesh(leaf,metricBox(leafWidth-.27,.78,.024,.75),entranceMat,leafWidth/2,yy,zz);
   mesh(leaf,new T.SphereGeometry(.044,12,8),brass,leafWidth-.13,-.08,Math.sign(zz)*.118);
  }
  batchBathAsset(leaf);
 }

 // Dressed stone, shuttered upper windows and ivy on the external face.
 for(const side of [-1,1]){
  local(house,mats.stone,side*4,.25,4.13,5.92,.50,.16);
  for(let i=0;i<12;i++)local(house,mats.stone,side*6.82,.25+i*.50,4.12,i%2?.40:.58,.485,.18);
  local(house,mats.stone,side*1.10,entranceHeight/2,4.16,.22,entranceHeight,.24);
 }
 const arch=new T.Shape();arch.absarc(0,0,1.21,0,Math.PI,false);arch.absarc(0,0,.98,Math.PI,0,true);arch.closePath();
 mesh(house,new T.ExtrudeGeometry(arch,{depth:.16,bevelEnabled:false}),mats.stone,hx,entranceHeight,hz+4.13);
 const fan=new T.Shape();fan.absarc(0,0,.98,0,Math.PI,false);fan.closePath();
 mesh(house,new T.ShapeGeometry(fan),entranceMat,hx,entranceHeight,hz+4.13);
 const ivy=new T.MeshStandardMaterial({map:createCaretakerIvyTexture(T,anisotropy),color:0xffffff,vertexColors:true,roughness:.76,side:T.DoubleSide});
 const blade=new T.Shape();blade.moveTo(0,0);blade.lineTo(-.08,.055);blade.lineTo(-.10,.14);blade.lineTo(-.04,.12);blade.lineTo(0,.19);blade.lineTo(.05,.12);blade.lineTo(.10,.14);blade.lineTo(.08,.055);blade.closePath();
 const ivyLeaf=new T.BufferGeometry();
 const outline=blade.getPoints();
 const leafPositions=[0,.088,.035],leafColors=[.84,.85,.77],leafUvs=[.5,.088/.19],leafIndices=[];
 for(let i=0;i<outline.length-1;i++){
  const p=outline[i];
  leafPositions.push(p.x,p.y,-.014*Math.abs(p.x)/.10);
  const tone=.74+.20*Math.sin(i*2.4);
  leafColors.push(tone,tone,tone*.93);
  leafUvs.push(.5+p.x/.20,p.y/.19);
  leafIndices.push(0,i+1,(i+1)%(outline.length-1)+1);
 }
 ivyLeaf.setAttribute('position',new T.Float32BufferAttribute(leafPositions,3));
 ivyLeaf.setAttribute('uv',new T.Float32BufferAttribute(leafUvs,2));
 ivyLeaf.setAttribute('color',new T.Float32BufferAttribute(leafColors,3));
 ivyLeaf.setIndex(leafIndices);
 ivyLeaf.computeVertexNormals();
 for(let stem=0;stem<9;stem++){
  let lastX=-6.5+stem*.48,lastY=.12,lastZ=hz+4.18;
  for(let j=1;j<=18+stem%4*3;j++){
   const y=.12+j*.14,x=-6.5+stem*.48+Math.sin(j*.24+stem)*.27;
   if(Math.abs(x+4.9)<.86&&Math.abs(y-1.65)<.81)break;
   const z=hz+4.17+.115*(.5+.5*Math.sin(j*.46+stem));
   const dx=x-lastX,dy=y-lastY,dz=z-lastZ;
   const branchLength=Math.hypot(dx,dy,dz);
   const branchRotation=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(
     new T.Vector3(0,1,0),new T.Vector3(dx,dy,dz).divideScalar(branchLength)));
   part(house,cyl,mats.wood,hx+(lastX+x)/2,(lastY+y)/2,(lastZ+z)/2,.012,branchLength+.01,.012,
     branchRotation.x,branchRotation.y,branchRotation.z);
   for(const side of [-1,1]){
    const wave=Math.sin(stem*2.31+j*1.79+side),scale=.69+.26*(wave+1);
    part(house,ivyLeaf,ivy,hx+x+side*.041,y,z+.03+.035*(wave+1),scale,scale,scale,
      .26+wave*.38,side*(.35+wave*.36),side*(.57+.32*Math.sin(j)));
   }
   const sx=(x+7)/14*ivyCanvas.width,sy=(1-(y+.05)/6)*ivyCanvas.height;
   const radius=7+5*Math.sin(j*.54+stem)**2;
   const shadow=ivyShadow.createRadialGradient(sx,sy,0,sx,sy,radius);
   shadow.addColorStop(0,'#ffffff8c');shadow.addColorStop(1,'#ffffff00');
   ivyShadow.fillStyle=shadow;
   ivyShadow.fillRect(sx-radius,sy-radius,radius*2,radius*2);
   lastX=x;lastY=y;lastZ=z;
  }
 }
 ivyContact.needsUpdate=true;
 const rugWidth=2.06,rugLength=3.54,rugBack=hz-1.25-rugLength/2;
 const rug=mesh(house,new T.BoxGeometry(rugWidth,.008,rugLength),rugMat,hx-.2,.097,hz-1.25);
 rug.name='DevLAN-tappeto';
 const rugRollEnd=fabric(0x795948);
 const rugRoll=mesh(house,new T.CylinderGeometry(.13,.13,rugWidth,18),[rugMat,rugRollEnd,rugRollEnd],hx-.2,.19,rugBack);
 rugRoll.name='DevLAN-tappeto-arrotolato';
 rugRoll.rotation.z=Math.PI/2;
 // Crop the visible fabric instead of compressing the pattern as it rolls up.
 const rugUV=rug.geometry.attributes.uv,originalV=Array.from({length:rugUV.count},(_,i)=>rugUV.getY(i));
 let rugProgress=0;
 function setRugProgress(progress){
  rugProgress=progress;

  const roll=T.MathUtils.clamp(progress/.75,0,1);
  const move=T.MathUtils.smoothstep(progress,.75,1);
  const remaining=1-roll;
  rug.visible=remaining>.015;
  rug.scale.z=Math.max(.015,remaining);
  const top=rug.geometry.groups[2];
  if(rug.userData.lastRoll!==roll){
   for(let j=top.start;j<top.start+top.count;j++){
    const i=rug.geometry.index.getX(j);
    rugUV.setY(i,originalV[i]*remaining);
   }
   rugUV.needsUpdate=true;rug.userData.lastRoll=roll;
  }
  rug.position.z=rugBack+rugLength*(roll+remaining/2);
  const radius=T.MathUtils.lerp(.025,.13,roll);
  rugRoll.visible=progress>.015;
  rugRoll.scale.set(radius/.13,1,radius/.13);
  rugRoll.position.set(hx-.2,.094+radius,rugBack+rugLength*roll+.24*move);
  rugRoll.rotation.x=roll*Math.PI*4;
 }

 const hatchWood=finish(new T.MeshStandardMaterial({color:0x857162,roughness:.94}),'legno_porta_verticale',1.45,{bump:.007,strength:.012,variation:.08});
 const cellarWall=finish(new T.MeshStandardMaterial({color:0x978981,roughness:.96}),'pietra_muschio',1.64,{relief:false,bump:.009,variation:.18});
 const cellarFloor=mats.cellarPaving||finish(new T.MeshStandardMaterial({color:0xb0a99a,roughness:.96}),'pietra_muschio',1.8,{bump:.012,strength:.019,variation:.10});tileSizes.set(cellarFloor,1.5);
 const grateMat=mats.gateIron||mats.iron;tileSizes.set(grateMat,.70);
 // Long-side hinge: the open lid stays inside the ground-floor volume.
 const hatch=new T.Group();hatch.rotation.order='YXZ';hatch.rotation.y=Math.PI/2;
 hatch.position.set(hx-1.191,.03,hz-1.225);house.add(hatch);
 mesh(hatch,metricBox(3.415,.12,1.982,1.2),hatchWood,0,0,.991);
 const hatchRing=mesh(hatch,new T.TorusGeometry(.09,.014,8,24),brass,0,.073,1.79);
 hatchRing.rotation.x=-Math.PI/2;
 for(const d of [-1,1]){
  mesh(hatch,metricBox(.085,.012,1.89,.8),grateMat,d*1.41,.066,.991);
  for(const z of [.22,1.04,1.77])mesh(hatch,new T.CylinderGeometry(.025,.025,.014,6),grateMat,d*1.41,.076,z);
 }
 mesh(hatch,new T.CylinderGeometry(.129,.136,.011,24),grateMat,0,.066,1.79);

 setRugProgress(0);
 let rugOpen=false,hatchOpen=false,below=false;
 const hatchOpenAngle=-1.48;
 function hatchClear(){return hatchOpen&&hatch.rotation.x<=-1.42;}
 const ramp={left:hx-1.2,right:hx+.8,foot:hz-3,lip:hz+.5};
 const withinRamp=(x,z)=>x>=ramp.left&&x<=ramp.right&&z>=ramp.foot&&z<=ramp.lip;
 const nearRamp=x=>x>=ramp.left+playerRadius&&x<=ramp.right-playerRadius;
 const cellar=new T.Group();cellar.name='DevLAN-cellar';cellar.visible=false;root.add(cellar);const fy=-3.6;
 // A continuous L-shaped underground route to the observation chamber behind the portrait.
 // The tunnel goes around the crypt, never through its occupied volume.
 const zones=[[ramp.left,ramp.right,ramp.foot,ramp.lip],[ramp.left,ramp.right,-38,ramp.foot],[.1,38.8,-38,-35.6],[.1,2.5,-35.6,-34.11],[40.8,45,-8,-3],[34.5,38.8,-17,-12],[40.8,45,2,7]];
 const inZone=(x,z)=>zones.some(([a,b,c,d])=>x>=a-1e-5&&x<=b+1e-5&&z>=c-1e-5&&z<=d+1e-5);
 const eyeY=-1.15+(.5-108/600)*.9875, viewingFloor=eyeY-1.65;
 const observationFloor=(x,z)=>z<=-35.6?fy+(viewingFloor-fy)*T.MathUtils.clamp((10-x)/7,0,1):(z<-34.11&&z>=-35.6&&x>=.1&&x<=2.5?viewingFloor:fy);
 function slabs(mat,a,b,c,d,y,h){const nx=Math.ceil((b-a)/7),nz=Math.ceil((d-c)/7),dx=(b-a)/nx,dz=(d-c)/nz;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)B(cellar,mat,a+(i+.5)*dx,y,c+(j+.5)*dz,dx,h,dz);}
 const cellarRoofY=-.52;
 function room(a,b,c,d){
  if(c===ramp.foot){
   // Bring the stone a little into the opening so it covers the terrain cut.
   const linerInset=.015;
   for(const x of [a-.09+linerInset,b+.09-linerInset])B(cellar,cellarWall,x,(-.032+fy-.24)/2,(c+d)/2,.18,-.032-fy+.24,d-c);
   // Close the shaft down to the tunnel ceiling at the foot and down to
   // the foundation at the lip. The passage underneath the lintel stays open.
   const wallTop=-.032, tunnelCeiling=cellarRoofY-.09;
   for(const [z,bottom] of [[c-.09+linerInset,tunnelCeiling],[d+.09-linerInset,fy-.24]]){
    B(cellar,cellarWall,(a+b)/2,(wallTop+bottom)/2,z,b-a-2*linerInset,wallTop-bottom,.18);
   }
   return;
  }
  // Raise the last stretch by a physical stairway and keep its ceiling below grade.
  if(c===-38&&a<3){const sections=[[.1,3],[3,10],[10,b]];for(const [lo,hi] of sections){if(hi<=lo)continue;if(lo===3){for(let i=0;i<12;i++){const dx=(hi-lo)/12,x=lo+(i+.5)*dx,y=observationFloor(x,(c+d)/2);B(cellar,cellarFloor,x,y-.12,(c+d)/2,dx,.24,d-c);}}else slabs(cellarFloor,lo,hi,c,d,observationFloor((lo+hi)/2,(c+d)/2)-.12,.24);}}
  else slabs(cellarFloor,a,b,c,d,observationFloor((a+b)/2,(c+d)/2)-.12,.24);
  const roofY=cellarRoofY;
  const shaftLintel=c===-38&&d===ramp.foot;
  slabs(cellarWall,a,b,c,shaftLintel?d-.165:d,roofY,.18);
  for(const [x,z,w,l] of [[a,(c+d)/2,.18,d-c],[b,(c+d)/2,.18,d-c],[(a+b)/2,c,b-a,.18],[(a+b)/2,d,b-a,.18]]){
   const along=w>l,n=Math.ceil((along?w:l)/.4);
   for(let i=0;i<n;i++){const xx=x+(along?((i+.5)/n-.5)*w:0),zz=z+(!along?((i+.5)/n-.5)*l:0);if(inZone(xx+(along?0:.22),zz+(along?.22:0))&&inZone(xx-(along?0:.22),zz-(along?.22:0)))continue;
    if(c===-35.6&&along&&Math.abs(z-d)<.01)continue; // existing crypt wall is the terminal wall, with eye apertures only.
    const bottom=observationFloor(xx,zz)-.15,top=roofY-.09;B(cellar,cellarWall,xx,(top+bottom)/2,zz,along?w/n:.18,top-bottom,along?.18:l/n);
   }
  }
 }
 zones.forEach(z=>room(...z));
 const cellarStepRise=3.70/16,cellarStepDepth=(ramp.lip-ramp.foot)/16;
 // Exposed treads and risers form one surface with no overlapping box faces.
 const stepVertices=[],stepUvs=[],stepIndices=[];
 function cellarTreadHeight(z){
  const step=Math.min(15,Math.max(0,Math.floor((ramp.lip-z)/cellarStepDepth)));
  return .10-(step+1)*cellarStepRise;
 }
 function stepFace(z1,y1,z2,y2){
  const first=stepVertices.length/3;
  for(const [x,y,z] of [[ramp.left,y1,z1],[ramp.right,y1,z1],[ramp.left,y2,z2],[ramp.right,y2,z2]]){
   stepVertices.push(x,y,z);stepUvs.push((x-ramp.left)/.90,((z-ramp.lip)+(y-.10))/.90);
  }
  stepIndices.push(first,first+1,first+2,first+1,first+3,first+2);
 }
 for(let i=0;i<16;i++){
  const frontZ=ramp.lip-i*cellarStepDepth, backZ=frontZ-cellarStepDepth;
  const top=cellarTreadHeight((frontZ+backZ)/2);
  stepFace(frontZ,top,backZ,top);
  // Each riser faces downhill.
  if(i<15)stepFace(backZ,top,backZ,top-cellarStepRise);
 }
 const stairSurface=new T.BufferGeometry();
 stairSurface.setAttribute('position',new T.Float32BufferAttribute(stepVertices,3));
 stairSurface.setAttribute('uv',new T.Float32BufferAttribute(stepUvs,2));
 stairSurface.setIndex(stepIndices);stairSurface.computeVertexNormals();
 cellar.add(new T.Mesh(stairSurface,cellarFloor));
 // Grates span the cell frontage, with a hinged 1.25 m opening and masonry jambs.
 function cellGate(x,z){const width=5,opening=1.25,half=opening/2,bar=.045;
  const solid=(zz,len)=>{cellarSolids.push({x,z:zz,w:.065,d:len/2});};
  for(const side of [-1,1]){const lo=side<0?-width/2:half,hi=side<0?-half:width/2;for(let i=0;i<=Math.ceil((hi-lo)/.16);i++){const zz=z+lo+(hi-lo)*i/Math.ceil((hi-lo)/.16);B(cellar,grateMat,x,fy+1.35,zz,bar,2.7,bar);}for(const y of [.12,1.25,2.55])B(cellar,grateMat,x,fy+y,z+(lo+hi)/2,.065,.065,hi-lo);solid(z+(lo+hi)/2,hi-lo);}
  const g=new T.Group();g.position.set(x,fy+1.35,z+half);g.rotation.y=Math.PI/2;cellar.add(g);
  for(let i=0;i<=8;i++)mesh(g,metricBox(.045,2.68,.045,.7),grateMat,i*opening/8,-.01,0);
  for(const y of [-1.27,0,1.25])mesh(g,metricBox(opening,.06,.06,.7),grateMat,half,y,0);
  const a={g,x,y:fy+1.35,z:z+half,w:opening,h:2.7,d:.07,label:'grata della cella',open:false,baseRotation:Math.PI/2,openRotation:x>39.8?0:Math.PI,cellar:true};moving.push(a);movingTargets.push(g);
 }
 cellGate(41.2,-5.5);cellGate(38.4,-14.5);
 for(const [x,z] of [[43,-4.15],[36.5,-15.8]]){B(cellar,hatchWood,x,fy+.35,z,1.5,.65,.65);cellarSolids.push({x,z,w:.75,d:.325});}
 cellarStorage(T,cellar,fy,cellarSolids,{mesh,metricBox,heritage,finish,batch:batchBathAsset,timber,iron:grateMat,brass});
 const cellarAnchors=[[42.47,4.41],[39.8,16],[39.8,12],[39.8,0],[39.8,-12],[39.8,-24],[39.8,-36.8],[30,-36.8],[18,-36.8],[6,-36.8],[1.3,-35]].map(([x,z])=>new T.Vector3(x,(z===16?-1.49:observationFloor(x,z))+2.05,z));const cellarLights=Array.from({length:2},()=>{const l=new T.PointLight(0xffc48a,0,8,2);scene.add(l);return l;});let lastCellarLight=-Infinity;const lanternWorld=new T.Vector3();function updateCellarLights(time){if(time-lastCellarLight<90)return;lastCellarLight=time;const nearest=cellarAnchors.map(p=>({p,d:p.distanceTo(rig.position)})).sort((a,b)=>a.d-b.d);cellarLights.forEach((l,i)=>{const a=nearest[i];l.position.copy(a.p);l.intensity=(below||hatchOpen)?13*(1-T.MathUtils.smoothstep(a.d,6,9)):0;});}
 const shed=makeGardenShed(T,root,mats,brass,mode,shedAsset,anisotropy);
 // Static decorative groups, one material and one mesh per room or outdoor cluster.
 const dressing=[];
 const maxDetail=mode==='cel'?6:mode==='vr'?8:10;
 let lastDetail=-Infinity;
 new GLTFLoader().load(new URL('assets/models/dettagli-212.glb',import.meta.url).href,({scene:details})=>{
  details.name='Oggetti del custode';root.add(details);
  details.traverse(obj=>{
   if(!obj.isMesh)return;
   // The new bench has its own contents. Keep the floor tools in the side aisle.
   if(obj.name==='Pozzo'){obj.position.x=38.46;obj.position.z=7.74;}
   if(obj.name==='Banco'){obj.visible=false;return;}
   obj.castShadow=false;obj.receiveShadow=false;
   obj.updateMatrix();obj.matrixAutoUpdate=false;
   const near=obj.position.y< -1?6:maxDetail;
   dressing.push({obj,on:near*near,off:(near+1.5)**2});
   obj.visible=false;
  });
  lastDetail=-Infinity;
 },undefined,()=>console.warn('Dettagli decorativi indisponibili'));
 function detailVisibility(time){
  if(time-lastDetail<140&&time>=lastDetail)return;
  lastDetail=time;
  const p=rig.position;
  for(const d of dressing){
   const o=d.obj,q=o.position;
   const floorOK=q.y< -1 ? p.y<-.65 : q.y>2.7 ? p.y>1.3 : p.y>-.6&&p.y<2.8;
   o.visible=floorOK&&p.distanceToSquared(q)<(o.visible?d.off:d.on);
  }
 }
 const wellScale=.645,wellPos=new T.Vector3(40,-.041,9),wellRadius=2.24*wellScale,wellReach=3.1;
 const wellModel=new T.Group();
 wellModel.name='DevLAN-pozzo-gotico';
 wellModel.position.copy(wellPos);wellModel.scale.setScalar(wellScale);
 outside.add(wellModel);
 const wellWater=new T.MeshStandardMaterial({color:0x435f60,roughness:.23,metalness:.08});
 const wellRope=finish(new T.MeshStandardMaterial({color:0x92816a,roughness:.95}),'tessuto_polveroso',.5,{relief:false});
 let wellBucket,wellMixer,wellAction,wellPlaying=false,fillNoticeUntil=0,pourTime=-1,bucketWater;
 const dropMat=new T.MeshBasicMaterial({color:0x9ac4d2,transparent:true,opacity:.8});const splash=new T.InstancedMesh(new T.SphereGeometry(.025,5,4),dropMat,12),splashDummy=new T.Object3D();splash.instanceMatrix.setUsage(T.DynamicDrawUsage);splash.frustumCulled=false;scene.add(splash);splash.visible=false;
 new GLTFLoader().load('assets/models/pozzo-custode.glb?v=220',gltf=>{
  const staticStone=new T.Group(),wheelAxes=new Set(),fixed=[];
  const bankStone=finish(new T.MeshStandardMaterial({roughness:.97}),'pietra_muschio',1.36,{relief:false});
  gltf.scene.traverse(object=>{
   if(!object.isMesh)return;
   const name=object.material.name;
   if(/acqua/i.test(name)){
    object.material=wellWater;if(/secchio/i.test(name))bucketWater=object;
    if(/vano/i.test(object.name))object.position.y=.932;
   }else if(/canapa/i.test(name))object.material=wellRope;
   else if(/doghe/i.test(name)){object.material=timber;wellBucket=object;}
   else if(/ferro/i.test(name)){
    object.material=/mozzo|manico/i.test(object.name)?brass:mats.iron;
    if(/puleggia/i.test(object.parent.name))wheelAxes.add(object.parent);
   }else object.material=bankStone;
   if(object.parent===gltf.scene&&!object.morphTargetInfluences)fixed.push(object);
  });
  // Only siblings that share a rigid transform can be merged. Keep both rope morphs and the bucket rig.
  gltf.scene.add(staticStone);for(const obj of fixed)staticStone.add(obj);
  batchBathAsset(staticStone);for(const axis of wheelAxes)batchBathAsset(axis);
  if(wellBucket){
   const bands=[];
   for(const [y,r] of [[1.958,.308],[2.337,.359]]){
    bands.push(new T.CylinderGeometry(r+.003,r-.001,.041,24,1,true).translate(.291,y,.378));
   }
   wellBucket.add(new T.Mesh(mergeGeometries(bands,false),mats.iron));
  }
  wellModel.add(gltf.scene);
  const clip=gltf.animations[0];
  if(!clip)return;
  wellMixer=new T.AnimationMixer(gltf.scene);
  wellAction=wellMixer.clipAction(clip).setLoop(T.LoopOnce,1);
  wellAction.clampWhenFinished=true;
  wellMixer.addEventListener('finished',startPour);
 },undefined,error=>console.warn('Pozzo non caricato',error));
  // Keep the pulley and handle anchored. Pivot only the staves at the top hoop.
 const pourGroup=new T.Group(),toward=new T.Vector3(),pivot=new T.Vector3(.291,2.38,.378);
 const axisPour=new T.Vector3(),rim=new T.Vector3(),mouth=new T.Vector3(),anchor=new T.Vector3(),rest=new T.Vector3();
 let vessel,levelDisk,jet,pool,startAmount=0,displayAmount=0;
 pourGroup.visible=false;scene.add(pourGroup);
 function startPour(){
  if(!wellPlaying)return;
  if(!vessel){
   pool=new T.Mesh(new T.CircleGeometry(1,36),new T.MeshBasicMaterial({color:0x507684,side:T.DoubleSide}));
   pool.geometry.attributes.position.setUsage(T.DynamicDrawUsage);pool.frustumCulled=false;pourGroup.add(pool);
   vessel=items.innaffiatoio.g.clone(true);vessel.visible=true;
   pourGroup.add(vessel);
   levelDisk=new T.Mesh(new T.CircleGeometry(.081,24),new T.MeshBasicMaterial({color:0x639fac,side:T.DoubleSide}));
   levelDisk.rotation.x=-Math.PI/2;vessel.add(levelDisk);
   const geo=new T.CylinderGeometry(1,1,1,8,12,true);
   geo.userData.original=geo.attributes.position.array.slice();
   jet=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x94d1e1,transparent:true,opacity:.78,side:T.DoubleSide,depthWrite:false}));
   jet.material.forceSinglePass=true;jet.frustumCulled=false;pourGroup.add(jet);
  }
  rest.copy(wellBucket.position);
  wellBucket.localToWorld(anchor.copy(pivot));
  toward.subVectors(rig.position,anchor);toward.y=0;toward.normalize();
  axisPour.set(toward.z,0,-toward.x);
  vessel.rotation.y=Math.atan2(toward.x,toward.z);
  displayAmount=startAmount=state.waterAmount;pourTime=0;pourGroup.visible=true;updatePour(0);
 }
 function resetPour(){
  if(pourTime>=0&&wellBucket){wellBucket.quaternion.identity();wellBucket.position.copy(rest);}
  pourTime=-1;pourGroup.visible=splash.visible=false;
  if(bucketWater)bucketWater.visible=true;
 }
 function updatePour(dt){
  const t=pourTime+=Math.min(.06,dt),smooth=T.MathUtils.smoothstep;
  const raise=smooth(t,0,.62)*(1-smooth(t,2.98,3.55));
  const tilt=smooth(t,.36,1.08)*(1-smooth(t,2.48,3.03));
  const fill=smooth(t,.68,2.56),flow=smooth(t,.62,.9)*(1-smooth(t,2.34,2.61));
  wellBucket.quaternion.setFromAxisAngle(axisPour,1.13*tilt);
  wellBucket.position.copy(rest).add(pivot).sub(rim.copy(pivot).applyQuaternion(wellBucket.quaternion));
  if(bucketWater){
   bucketWater.visible=false;
   bucketWater.position.y=.383-.14*tilt;
  }
  // Intersect the horizontal water plane with the tilted interior of the pail.
  const angle=tilt*1.13,sn=Math.sin(angle),cs=Math.cos(angle);
  const height=Math.min(-.075,-.32*sn)-.16*smooth(t,2.1,2.52);
  const radius=.306,lo=Math.max(-radius,(-.438*cs-height)/Math.max(sn,.0001));
  const high=Math.min(radius,-height/Math.max(.0001,sn));
  pool.visible=lo<high&&t<2.52;
  if(pool.visible){
   pool.position.copy(anchor);pool.position.y+=height*wellScale;
   const v=pool.geometry.attributes.position;
   for(let i=0;i<v.count;i++){
    const a=2*Math.PI*(i-1)/36,x=(high+lo)*.5+(i?Math.cos(a)*(high-lo)*.5:0);
    const z=i?Math.sign(Math.sin(a))*Math.sqrt(Math.max(0,radius*radius-x*x)):0;
    const u=(x+sn*height)/cs;
    v.setXYZ(i,wellScale*(toward.x*u+toward.z*z),.001*Math.sin(t*17+i),wellScale*(toward.z*u-toward.x*z));
   }v.needsUpdate=true;
  }
  wellBucket.localToWorld(rim.copy(pivot).addScaledVector(toward,.35));rim.y+=.008;
  vessel.position.copy(anchor).addScaledVector(toward,.56+.22*(1-raise));
  vessel.position.y=anchor.y-.632-.48*(1-raise);
  vessel.scale.setScalar(.05+.95*raise);
  displayAmount=Math.round(startAmount+(100-startAmount)*fill);
  levelDisk.position.y=.035+.198*displayAmount/100;
  mouth.copy(vessel.position);mouth.y+=.246;
  jet.visible=splash.visible=flow>.001;
  if(jet.visible){
   const p=jet.geometry.attributes.position,src=jet.geometry.userData.original;
   jet.position.copy(rim);
   for(let i=0;i<p.count;i++){
    const u=.5-src[i*3+1],r=.021*flow*(1-.38*u+.075*Math.sin(22*u-31*t));
    const a=1.09*u-.09*u*u;
    p.setXYZ(i,(mouth.x-rim.x)*a+r*src[3*i],(mouth.y-rim.y-.025)*u*u,(mouth.z-rim.z)*a+r*src[3*i+2]);
   }
   p.needsUpdate=true;
   splash.position.copy(mouth);splash.scale.setScalar(1);
   for(let i=0;i<splash.count;i++){
    const f=(t*3.4+i*.618)%1,a=i*2.399;
    splashDummy.position.set(Math.cos(a)*f*.071,.055*4*f*(1-f),Math.sin(a)*f*.071);
    splashDummy.scale.setScalar(.20*flow*(1-.52*f));splashDummy.updateMatrix();splash.setMatrixAt(i,splashDummy.matrix);
   }
   splash.instanceMatrix.needsUpdate=true;
  }
  if(t>=2.61&&state.waterAmount<100){state.waterAmount=100;state.water=true;dirty();}
  if(t>=3.55){resetPour();if(bucketWater)bucketWater.visible=false;wellPlaying=false;fillNoticeUntil=performance.now()+2400;}
 }

 function playWell(){
  if(!wellAction||wellPlaying||!state.innaffiatoio||state.waterAmount>=100)return;
  wellPlaying=true;if(bucketWater)bucketWater.visible=true;
  wellAction.reset().play();
 }
 function panelBlocked(a,x,z){
  if(a===front&&leafBlocked(a,2*hx-x,z))return true;
  return leafBlocked(a,x,z);
 }
 function leafBlocked(a,x,z){const angle=a.g.rotation.y,dx=x-a.g.position.x,dz=z-a.g.position.z,lx=(a.reverse?-1:1)*(Math.cos(angle)*dx-Math.sin(angle)*dz),lz=Math.sin(angle)*dx+Math.cos(angle)*dz;const gapX=lx-T.MathUtils.clamp(lx,a.slide?-a.w/2:0,a.slide?a.w/2:a.w),gapZ=Math.max(0,Math.abs(lz)-a.d/2);return gapX*gapX+gapZ*gapZ<(playerRadius+.045)**2&&rig.position.y<a.y+a.h/2&&rig.position.y+1.6>a.y-a.h/2;}
 function undergroundBlocked(x,z){if(nearRamp(x)&&z>=ramp.lip-playerRadius&&z<=ramp.lip+playerRadius)return false;const r=playerRadius;return ![[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.707,r*.707],[-r*.707,r*.707],[r*.707,-r*.707],[-r*.707,-r*.707]].every(([a,b])=>inZone(x+a,z+b))||cellarSolids.some(c=>Math.abs(x-c.x)<c.w+r&&Math.abs(z-c.z)<c.d+r)||moving.some(a=>a.cellar&&panelBlocked(a,x,z));}

 // DevLAN conservative room occlusion: an entire static object's AABB must lie
 // behind the same opaque wall segment. Never hide partial door/window views.
 function registerOcclusion(object){
  object.updateWorldMatrix(true,true);
  const bounds=new T.Box3().setFromObject(object);
  if(bounds.isEmpty())return;
  const min=bounds.min,max=bounds.max,corners=[];
  for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z])corners.push([x,y,z]);
  occlusionStatic.push({object,corners,bounds});
 }
 const occluders=[];
 function wallOccluder(axis,plane,u0,u1,v0,v1){
  const u=(axis+1)%3,v=(axis+2)%3;occluders.push({axis,plane,u,v,u0:u0+.08,u1:u1-.08,v0:v0+.08,v1:v1-.08});
 }
 // X planes: u=Y, v=Z. Ground partitions and upstairs bedroom walls.
 wallOccluder(0,hx-2.65,0,3,hz-4,hz+.59);
 wallOccluder(0,hx-2.65,0,3,hz+2.30,hz+4);
 wallOccluder(0,hx-2.65,2.32,3,hz+.59,hz+2.30);
 wallOccluder(0,hx+2.65,0,3,hz-4,hz+2.70);
 for(const x of [hx-2.65,hx+2.65])wallOccluder(0,x,3,6,hz-2.05,hz+3.85);
 // Exterior side walls and back wall have no openings in their main spans.
 for(const x of [hx-7,hx+7])wallOccluder(0,x,0,6,hz-3.85,hz+3.85);
 // Z plane: u=X, v=Y. Rear wall and solid front piers between openings.
 wallOccluder(2,hz-4,hx-6.85,hx+6.85,0,6);
 for(const [lo,hi] of [[-6.85,-5.75],[-4.05,-1.15],[1.15,4.05],[5.75,6.85]])wallOccluder(2,hz+4,hx+lo,hx+hi,0,6);
 // Y plane: u=Z, v=X. The upper floor has a real stair opening.
 for(const [lo,hi] of [[-7,.38],[2.58,7]])wallOccluder(1,level-.09,hz-3.95,hz+3.95,hx+lo,hx+hi);
 wallOccluder(1,level-.09,hz-4,hz-1.85,hx+.38,hx+2.58);
 wallOccluder(1,level-.09,hz+2.65,hz+4,hx+.38,hx+2.58);
 const occlusionEye=new T.Vector3(),occlusionLast=new T.Vector3(Infinity,Infinity,Infinity);
 let occlusionAt=-Infinity,occlusionHidden=0;
 function updateRoomOcclusion(time){
  const view=getViewCamera();if(!view)return;view.getWorldPosition(occlusionEye);
  if(time-occlusionAt<100&&occlusionEye.distanceToSquared(occlusionLast)<.0225)return;
  occlusionAt=time;occlusionLast.copy(occlusionEye);
  const eye=[occlusionEye.x,occlusionEye.y,occlusionEye.z];
  const near=eye[0]>hx-27&&eye[0]<hx+27&&eye[2]>hz-24&&eye[2]<hz+24;
  occlusionHidden=0;
  for(const e of occlusionStatic){
   let hidden=false;
   if(near)for(const w of occluders){
    const from=eye[w.axis]-w.plane;if(Math.abs(from)<.18)continue;
    const edge=from>0?e.bounds.max.getComponent(w.axis):e.bounds.min.getComponent(w.axis);
    if((edge-w.plane)*Math.sign(from)>-.18)continue;
    let covered=true;
    for(const c of e.corners){const t=from/(eye[w.axis]-c[w.axis]);if(t<=0||t>=1){covered=false;break;}const u=eye[w.u]+(c[w.u]-eye[w.u])*t,v=eye[w.v]+(c[w.v]-eye[w.v])*t;if(u<w.u0||u>w.u1||v<w.v0||v>w.v1){covered=false;break;}}
    if(covered){hidden=true;break;}
   }
   e.object.visible=!hidden;if(hidden)occlusionHidden++;
  }
 }

 // DevLAN static batching: retain normals and UVs, index vertices, bound each exterior/cellar sector separately.
 const merged=new Map();const v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3();
 for(const [key,b] of batches){if(!metricGeometries.has(b.geo))continue;const k=b.parent.uuid+b.mat.uuid+b.cell;let out=merged.get(k);if(!out){out={parent:b.parent,mat:b.mat,cell:b.cell,pos:[],norm:[],uv:[],index:[]};merged.set(k,out);}const g=b.geo;for(const matrix of b.matrices){const base=out.pos.length/3;nm.getNormalMatrix(matrix);for(let i=0;i<g.attributes.position.count;i++){v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(matrix);n.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(nm).normalize();out.pos.push(v.x,v.y,v.z);out.norm.push(n.x,n.y,n.z);out.uv.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i));}for(let i=0;i<g.index.count;i++)out.index.push(base+g.index.getX(i));}batches.delete(key);}
 for(const b of merged.values()){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.norm,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.setIndex(b.index);if(b.mat===mats.wall||b.mat===mats.damp)bakeWall(g);g.computeBoundingBox();g.computeBoundingSphere();const m=new T.Mesh(g,b.mat);m.receiveShadow=b.mat===facadeMaterial&&mode==='pc';m.matrixAutoUpdate=false;m.updateMatrix();m.name='DevLAN '+(b.parent===upper?'upper':b.parent===house?'house':'static')+' '+(b.cell||'shell')+' '+(b.mat.name||b.mat.id);b.parent.add(m);if(b.parent===house||b.parent===upper||b.parent===outside)registerOcclusion(m);}
 for(const b of batches.values()){const m=new T.InstancedMesh(b.geo,b.mat,b.matrices.length);b.matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;if(b.mat===ivy&&mode==='pc'){m.castShadow=true;m.receiveShadow=true;}m.computeBoundingBox();m.computeBoundingSphere();m.matrixAutoUpdate=false;m.updateMatrix();m.name='DevLAN '+(b.parent===upper?'upper':b.parent===house?'house':'static')+' '+(b.cell||'shell')+' '+(b.mat.name||b.mat.id);b.parent.add(m);if(b.parent===house||b.parent===upper||b.parent===outside)registerOcclusion(m);if(b.geo.userData.lowGeometry){m.name='DevLAN caretaker tree batch';treeLods.push({m,high:b.geo,low:b.geo.userData.lowGeometry,center:m.boundingSphere.center.clone()});}}
 merged.clear();batches.clear();
 // DevLan portable light: reuse a single shadow-free point light across PC, mobile and VR.
 const cinematicLantern=new URLSearchParams(location.search).get('lighting')!=='classic';
 function wick(time){
   if(!cinematicLantern)return Math.sin(time*.008);
   return .58*Math.sin(time*.008)+.31*Math.sin(time*.0173+1.6)+.19*Math.sin(time*.0271+.7);
 }
 const lanternLightProfile={intensity:mode==='vr'?11:8.8,range:mode==='vr'?11:mode==='pc'?8.99:9,flicker:.115};
 const light=new T.PointLight(0xffbd73,0,lanternLightProfile.range,2);light.castShadow=false;light.userData.lightBudgetPriority=true;scene.add(light);
 const drawer=new T.Group();drawer.position.set(hx-5.45,.68,hz-2.68);house.add(drawer);
 const tray220=new T.Group();drawer.add(tray220);
 function dp(mat,x,y,z,w,h,d){return mesh(tray220,metricBox(w,h,d,1.28,x,y,z,'rail'),mat,x,y,z);}
 dp(timber,0,0,-.116,.62,.034,.59);
 for(const d of [-1,1])dp(timber,d*.294,.092,-.116,.032,.15,.586);
 dp(timber,0,.092,-.392,.556,.15,.034);
 batchBathAsset(tray220);
 mesh(drawer,metricBox(.68,.218,.026,1.48),cabinetPaint,0,.10,.19);
 mesh(drawer,new T.BoxGeometry(.145,.027,.059),brass,0,.11,.235);
 item('fiammiferi',hx-5.45,.75,hz-2.68,g=>g.add(matchbox(T)));
 drawer.add(items.fiammiferi.g);items.fiammiferi.g.position.set(0,.046,-.036);
 // Reuse the game's existing hinges, slides, ray targets and pickup drawers.
 new GLTFLoader().load(new URL('assets/models/cucina-vittoriana.glb?v=220',import.meta.url).href,({scene:kit})=>{
  const table=kit.getObjectByName('TavoloCastagno');
  const door=kit.getObjectByName('AntaBugnata');
  const drawerFace=kit.getObjectByName('FronteCassetto');
  if(!table||!door||!drawerFace)return;
  // The Blender top runs along X; its turned legs run along Y.
  table.position.set(0,0,0);
  const oldOak=heritage('noce',0x907b68,.88,.57);
  table.traverse(piece=>{
   if(!piece.isMesh)return;
   piece.material=oldOak;
  });
  kitchenTable.clear();kitchenTable.add(table);batchBathAsset(kitchenTable);registerOcclusion(kitchenTable);
  for(const front of [door,drawerFace])front.traverse(piece=>{
   if(!piece.isMesh)return;
   if(/ottone/i.test(piece.material.name))piece.material=brass;
   else piece.material=/Pannello/i.test(piece.material.name)?paleEdge:cabinetPaint;
  });
  let phase=0;
  function applyFront(parent,prototype,x,y,z,w,h,depth=1){
   const face=prototype.clone(true);
   // Independent texture phase and metric size, same PBR samplers for every panel.
   const du=(++phase*.61803398875)%1,dv=(phase*.41421356)%1;
   face.traverse(piece=>{
    if(!piece.isMesh||piece.material===brass)return;
    const geo=piece.geometry=piece.geometry.clone(),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,du+uv.getX(i)*w/.62,dv+uv.getY(i)*h/(prototype===door?.82:.26));
   });
   face.position.set(x,y,z);face.scale.set(w/.62,h/(prototype===door?.82:.26),depth);
   parent.add(face);batchBathAsset(face);
  }
  for(const a of moving){
   if(['anta cucina','anta inferiore','pensile'].includes(a.label)){
    a.g.clear();applyFront(a.g,door,0,0,0,a.w,a.h);
    a.openRotation=(a.reverse?1:-1)*Math.PI*.46;
   }else if(a.slide&&a.label==='cassetto del mobile'){
    // Retain the drawer box and replace just its front and pull.
    for(const child of [...a.g.children])if(child.position.z>a.d/2)a.g.remove(child);
    const face=drawerFace.clone(true);
    if(a.g.parent===upper)face.traverse(piece=>{if(piece.isMesh&&piece.material!==brass)piece.material=timber;});
    applyFront(a.g,face,-(a.w-.035)/2,0,a.d/2+.012,a.w-.035,a.h-.063);
   }
  }
  for(const child of [...drawer.children])if(child.position.z>=.189)drawer.remove(child);
  applyFront(drawer,drawerFace,-.34,.10,.19,.68,.22);
 },undefined,()=>console.warn('Falegnameria cucina indisponibile'));
 const lensCabinet=moving.find(a=>a.slide&&a.g.parent===upper&&Math.abs(a.x-(hx+5.80))<.02&&Math.abs(a.z-(hz+1.8))<.02);if(!lensCabinet)throw new Error('Mobile lente non trovato');const lensDrawer=lensCabinet.g;
 const brassLens=new T.MeshStandardMaterial({color:0x9b713a,metalness:.7,roughness:.43});
 function lensPart(g,geo,mat,x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;}
 item('lente',hx+5.80,level+1.09,hz+1.8,g=>{lensPart(g,new T.TorusGeometry(.065,.009,8,24),brassLens,0,0,0);lensPart(g,new T.CircleGeometry(.058,24),new T.MeshStandardMaterial({color:0xb8dbe0,transparent:true,opacity:.35,side:T.DoubleSide}),0,0,0);lensPart(g,new T.BoxGeometry(.022,.11,.022),brassLens,0,-.12,0);});
 lensDrawer.add(items.lente.g);items.lente.g.position.set(0,-lensCabinet.h/2+.065,.035);items.lente.g.rotation.x=-Math.PI/2;
 const questDrawers=[{g:drawer,slide:true,w:.68,d:.46,h:.23,y:.78}];
 function sign(label,x,y,z,ry=0){const cv=document.createElement('canvas');cv.width=512;cv.height=128;const ctx=cv.getContext('2d');ctx.fillStyle='#392b20';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#ac9469';ctx.lineWidth=7;ctx.strokeRect(7,7,498,114);ctx.fillStyle='#f0dfb6';ctx.font='bold 54px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,256,64);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const p=mesh(house,new T.PlaneGeometry(1.05,.26),new T.MeshBasicMaterial({map:tex}),x,y,z);p.rotation.y=ry;}
 // No directional signs in the residential interior.
 const porchLight=new T.PointLight(0xd0d8ec,0,9,2);porchLight.position.set(hx,2.8,hz+5);scene.add(porchLight);
 const kitchenLight=new T.PointLight(0xffb66c,0,5.5,2);kitchenLight.position.set(hx-5.3+.36,2.80+litCandleTop+.04-pendantDrop,hz-.3);scene.add(kitchenLight);
 const landingLight=new T.PointLight(0xffc997,0,7,2);landingLight.position.set(hx+stairX,4.65,hz-2.15);scene.add(landingLight);
 const entryLight=new T.PointLight(0xc1ccdc,0,6.6,2);entryLight.position.set(hx,2.1,hz+3);scene.add(entryLight);
 const kitchenChandelier=bathChandelier.clone(true);kitchenChandelier.name='Lampadario antico cucina';kitchenChandelier.position.set(hx-5.3,2.80,hz-.3);house.add(kitchenChandelier);
 const kitchenFlame=kitchenChandelier.children[kitchenChandelier.children.length-1];
 // V194: isolated kitchen hearth, against rear wall, clear of cabinet and doorway.
 const hearth=new T.Group();hearth.name='Camino antico cucina';hearth.position.set(hx-3.48,.095,hz-3.43);
 // Recessed mortar joints, small bevels and consistent stone scale under the hand lamp.
 const soot=new T.MeshStandardMaterial({color:0x261d17,roughness:1});
 const mortar=heritage('calcare',0x584339,.98,.46);
 const stone=heritage('calcare',0xc6b093,.97,.85,true);
 const wornBrick=heritage('calcare',0xca896a,.94,.46,true);
 wornBrick.name='Terracotta affumicata';
 let course329=0;
 function dressed(mat,x,y,z,w,h,d,tint=1,bevel=.009){
  const n=++course329;
  const g=bevel?new T.BoxGeometry(w,h,d,4,4,4):metricBox(w,h,d,.84,x+.193*n,y+.343*n,z+.144*n).clone();
  const p=g.attributes.position,col=new Float32Array(p.count*3).fill(tint);
  g.setAttribute('color',new T.BufferAttribute(col,3));
  if(bevel>0){
   const uv=g.attributes.uv,norm=g.attributes.normal;
   const pt=new T.Vector3(),axis=new T.Vector3(),corner=new T.Vector3();
   // Roll the outer subdivision around the smaller box. The adjacent faces
   // share identical boundary positions, so no light leaks through the joints.
   const edge=(v,size)=>Math.abs(v)>.45*size?Math.sign(v)*bevel:0;
   const core=(v,size)=>v===0?0:Math.sign(v)*(size*.5-bevel);
   for(let i=0;i<p.count;i++){
    pt.fromBufferAttribute(p,i);axis.fromBufferAttribute(norm,i);
    corner.set(edge(pt.x,w),edge(pt.y,h),edge(pt.z,d)).normalize();
    pt.set(core(pt.x,w),core(pt.y,h),core(pt.z,d)).addScaledVector(corner,bevel);
    p.setXYZ(i,pt.x,pt.y,pt.z);norm.setXYZ(i,corner.x,corner.y,corner.z);
    uv.setXY(i,((axis.x?pt.z:pt.x)+x+.193*n)/.84,((axis.y?pt.z:pt.y)+y+.343*n)/.84)
   }
  }
  return mesh(hearth,g,mat,x,y,z)
 }
 const slab=(x,y,z,w,h,d,m=mortar)=>mesh(hearth,metricBox(w,h,d,1.08,x,y,z),m,x,y,z);
 dressed(stone,0,.063,.078,1.32,.126,.953,.64,.015);
 slab(0,.68,-.304,.79,1.08,.104,soot);
 for(const sign of [-1,1]){
  slab(sign*.475,.676,-.012,.202,1.096,.654);
  dressed(stone,sign*.475,.192,.002,.276,.126,.755,.74);
  for(let j=0;j<3;j++)dressed(stone,sign*.475,.336+j*.154,0,.23,.147,.708,.77+.15*j);
  dressed(stone,sign*.475,.765,.012,.271,.093,.756,.94);
  dressed(stone,sign*.522,1.007,-.009,.134,.379,.716,.83)
 }
 // Soot-stained firebrick backing and staggered chimney breast.
 for(let row=0;row<10;row++){
  const n=row%2?4:3;
  for(let j=0;j<n;j++)dressed(wornBrick,((j+.5)/n-.5)*.72,.181+row*.102,-.227,.72/n-.008,.095,.052,.26+.1*((j+row)%3),0)
 }
 // The voussoirs follow a true semicircle. The capstone projects beyond both haunches.
 for(let i=0;i<13;i++){
  const v=dressed(stone,0,.761,0,.11,.149,.714,.74+((7*i)%5)*.08,0),g=v.geometry,p=g.attributes.position;
  const keystone=i===6;
  for(let j=0;j<p.count;j++){
   const a=Math.PI-(i+.5+Math.sign(p.getX(j))*.482)*Math.PI/13,r=p.getY(j)>0?(keystone?.478:.448):.348;
   p.setXYZ(j,r*Math.cos(a),r*Math.sin(a)*.95,p.getZ(j)+(keystone?.063:.018))
  }
  g.computeVertexNormals();
  // Reproject the deformed voussoir in its radial/tangential frame.
  const normal=g.attributes.normal,uv=g.attributes.uv,mid=Math.PI-(i+.5)*Math.PI/13;
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
   const radial=x*Math.cos(mid)+y*Math.sin(mid),along=y*Math.cos(mid)-x*Math.sin(mid);
   const front=Math.abs(normal.getZ(j))>.5;
   const rim=Math.abs(normal.getX(j)*Math.cos(mid)+normal.getY(j)*Math.sin(mid))>.7;
   uv.setXY(j,(front||rim?along:z)/.84+i*.23,(front||!rim?radial:z)/.84+i*.17);
  }
 }
 // Dark masonry fills the joints behind the arch without covering the fire.
 const backing=new T.Shape();
 backing.moveTo(-.586,0);backing.lineTo(-.357,0);
 for(let i=0;i<=26;i++){const a=Math.PI-i*Math.PI/26;backing.lineTo(.357*Math.cos(a),.34*Math.sin(a))}
 backing.lineTo(.586,0);backing.lineTo(.586,.45);backing.lineTo(-.586,.45);backing.closePath();
 const mortarArch=new T.ExtrudeGeometry(backing,{depth:.639,bevelEnabled:false});
 mortarArch.setIndex(Array.from({length:mortarArch.attributes.position.count},(_,i)=>i));
 mesh(hearth,mortarArch,mortar,0,.761,-.311);
 dressed(stone,0,1.225,.015,1.236,.079,.779,.79);
 dressed(stone,0,1.318,.032,1.332,.115,.85,1.01,.015);
 dressed(stone,0,1.405,.033,1.375,.054,.884,.82);
 // Recessed mortar follows the stepped flue rather than leaving black gaps.
 slab(0,2.07,-.12,.846,1.27,.474);
 for(let j=0;j<12;j++){
  const width=j===0?1.066:j===1?.96:.862;
  let left=-width/2;
  for(const rate of j%2?[.16,.33,.33,.18]:[.33,.33,.34]){
   const w=width*rate;
   dressed(wornBrick,left+w/2,1.49+.107*j,-.111,w-.006,.101,j<2?.601-j*.061:.481,.68+((j*7+Math.round(left*70)+100)%6)*.061,.003);
   left+=w
  }
 }
 const trim295=decor221.group('Hearth');
 for(const part of [...trim295.children])if(part.name!=='Hearth_Iron')part.removeFromParent();
 hearth.add(trim295);
 batchBathAsset(hearth);
 const logMaterial=(part,color,emissive)=>{
  const read=(suffix,data)=>loadCaretakerTexture(T,'assets/devlan-materials/nightlow/log-'+part+suffix+'.jpg',()=>{},maxAnisotropy,{data});
  const height=read('-height',true);
  return new T.MeshStandardMaterial({color,map:read('',false),bumpMap:height,bumpScale:.013,
   emissive,emissiveMap:height,emissiveIntensity:.48,roughness:.96})
 };
 const charMat=logMaterial('bark',0x65463a,0x7a1f08);
 const endMat=logMaterial('end',0x99765d,0x8a2409);
 const logGeo=new T.CylinderGeometry(.065,.083,.46,14,2);
 for(let n=0;n<4;n++){const log=mesh(hearth,logGeo,[charMat,endMat,endMat],(n%2-.5)*.20,.225+Math.floor(n/2)*.10,.04+(n%2)*.09);log.rotation.z=1.48;log.rotation.y=n%2?.65:-.55;}
 const animateHallFire=buildHallFire(T,hearth);
 house.add(hearth);registerOcclusion(hearth);
 colliders.push({x:hx-3.48,z:hz-3.35,w:.65,d:.475,floor:0});
 function updateHearth(time){
  const p=rig.position;
  animateHallFire(time,p.y>-.25&&p.y<2.2&&p.x>hx-8&&p.x<hx+1.3&&Math.abs(p.z-hz)<5.4)
 }

 function inside(x,z){return Math.abs(x-hx)<6.88&&Math.abs(z-hz)<3.88;}
 function stair(x,z){return Math.abs(x-hx-stairX)<.76&&z<=hz+2.65&&z>=hz-1.85;}
 function blocked(x,z,previousZ){if(below)return undergroundBlocked(x,z);if(bridgeBlocked(x,z)||shed.blocked(x,z))return true;if(hatchOpen&&rig.position.y<level-.5&&withinRamp(x,z)&&(!hatchClear()||!nearRamp(x)||previousZ<ramp.lip||rig.position.y>.5))return true;if(wellModel.children.length&&rig.position.y<1.6&&Math.hypot(x-wellPos.x,z-wellPos.z)<wellRadius+playerRadius)return true;/* V126: the low matchbox drawer is interactive, not a player obstacle. The fixed cabinet footprint remains solid. */if(moving.some(a=>!a.cellar&&!a.slide&&panelBlocked(a,x,z)))return true;if(Math.abs(x-29)<.54&&z>=-32.5&&z<=32.45)return true;if(rig.position.y>=-.3&&Math.abs(z+32)<.45&&Math.abs(x)<29)return true;if(Math.abs(z-30)<.45&&Math.abs(x)<29&&!(state.gate&&Math.abs(x)<2.12))return true;if(stair(x,z)&&rig.position.y<.35&&rig.position.x<hx+stairX-.76&&z>hz-.725&&z<hz+2.4)return true;if(stair(x,z)&&!state.lit&&z<hz+2.0)return true;
 if(rig.position.y>.38&&rig.position.y<2.8&&Math.abs(z-hz-.4)<2.25&&Math.abs(x-hx-stairX)>.76&&Math.abs(x-hx-stairX)<1.22)return true;
 if(rig.position.y>2.65&&Math.abs(z-hz-2.70)<.18&&Math.abs(x-hx-stairX)<1.12)return true;
 if(rig.position.y>2.65&&Math.abs(z-hz-.4)<2.25&&Math.abs(x-hx-stairX)>.88&&Math.abs(x-hx-stairX)<1.24)return true;
 if(Math.abs(x-cx)<1.82&&Math.abs(z-cz)<1.18){if(!state.coachOpen||Math.abs(x-cx)>.58||z>cz-.04)return true;}if(panelBlocked({g:coachDoor,w:1.48,h:1.52,d:.12,y:1.95},x,z))return true;
 for(const t of trees)if(Math.hypot(x-t.x,z-t.z)<t.r+playerRadius)return true;for(const c of colliders)if(Math.abs(rig.position.y-c.floor)<1.55&&Math.abs(x-c.x)<c.w+playerRadius&&Math.abs(z-c.z)<c.d+playerRadius)return true;return false;}
 function floor(x,z,base){
  const onRamp=withinRamp(x,z),rampY=cellarTreadHeight(z);
  if(below){
   if(z>ramp.lip&&nearRamp(x)){below=false;return .10;}
   return onRamp?rampY:observationFloor(x,z);
  }
  if(hatchClear()&&onRamp&&nearRamp(x)&&rig.position.y<.5){below=true;return rampY;}if(!inside(x,z)){base=bridgeFloor(x,z,base);if(state.coachOpen&&Math.abs(x-cx)<.72&&Math.abs(z-cz)<1.12)return 1.10;if(state.coachOpen&&Math.abs(x-cx)<.72&&z<cz-1.12&&z>cz-1.42)return .48;return base;}if(stair(x,z)){const ramp=(hz+2.65-z)/4.5*level;if(rig.position.y<.35&&ramp>2.25)return .10;return Math.max(.10,Math.min(state.lit?level:.35,ramp));}return rig.position.y>2.6?level:.10;}
 const glowMats=new Map();let glowObject=null;
 function glow(object){if(object===glowObject)return;for(const [mesh,entry] of glowMats){for(const mat of entry.clones)mat.dispose();mesh.material=entry.original;}glowMats.clear();glowObject=object;if(object)object.traverse(m=>{if(!m.isMesh||!m.material)return;const original=m.material,clones=[];const highlight=mat=>{if(!mat?.emissive)return mat;const copy=mat.clone();copy.color.lerp(new T.Color(0xe4c58a),.035);clones.push(copy);return copy;};const next=Array.isArray(original)?original.map(highlight):highlight(original);if(clones.length){glowMats.set(m,{original,clones});m.material=next;}});}
 function rawTarget(controller){if(wellPlaying)return {label:pourTime<0?'Il secchio è in movimento…':'Riempio l’innaffiatoio…'};if(seated)return {label:'Alzati — E / tocca',action:()=>{seated=false}};const {x,y,z}=rig.position;const aim=(objects,range)=>aimed(objects,range,controller);const near=(a,b,c,r=1.65)=>Math.hypot(x-a,z-b)<r&&Math.abs(y-c)<1.6;
 if(!below&&deskLetter&&near(hx-1.8,hz-3.68,0,1.98)){
  const read=()=>({object:deskLetter,label:'Leggi le lettere di Emily e Arthur · E',deskLetters:true,action:()=>{}});
  if(aim([deskLetter],2.65))return read();
  // Allow the spread, and not only the two small prints, to receive the selection.
  const t=(deskLetter.position.y-ray.ray.origin.y)/ray.ray.direction.y;
  if(t>0&&t<2.6&&Math.abs(ray.ray.origin.x+ray.ray.direction.x*t-deskLetter.position.x)<.245&&Math.abs(ray.ray.origin.z+ray.ray.direction.z*t-deskLetter.position.z)<.17)return read();
 }
 if(!below){
  const benchHit=shed.drawerTarget(rig.position,aim,dirty,onCue);
  if(benchHit)return benchHit;
 }
 if(!below&&!state.pala&&y>-.3&&y<1.5&&x>22.42&&x<27.78&&Math.abs(z-10.8)<2.82){
  const shovel=shed.shovel;
  if(aim([shovel],2.42)||near(23.50,8.24,0,1.16)){
   return {object:shovel,label:'Raccogli la pala — E / grilletto VR / tocca',action:()=>{
    state.pala=true;shovel.visible=false;glow(null);dirty();
   }};
  }
 }
 if(!below&&y<1.6&&!state.bathCandlesLit&&state.fiammiferi&&bathCandles.some(c=>Math.hypot(x-c.g.position.x,z-c.g.position.z)<=.5)){state.bathCandlesLit=true;dirty();}
 if(!below&&y>2.6&&near(hx+5.80,hz+1.8,level,1.45)&&aim([lensDrawer],2.7)){
 if(state.lensDrawer&&!state.lente&&lensDrawer.position.z>lensCabinet.z+.19&&aim([items.lente.g],2.7)&&!aim(movingTargets,1.1))return {object:items.lente.g,label:'Raccogli la lente — E / tocca / grilletto VR',action:()=>{state.lente=true;items.lente.g.visible=false;dirty();}};
 return {object:lensDrawer,label:(state.lensDrawer?'Chiudi':'Apri')+' il cassetto — E / tocca / grilletto VR',action:()=>{state.lensDrawer=!state.lensDrawer;lensCabinet.open=state.lensDrawer;dirty();}};
 }
 // Broken bathroom plumbing: proximity feedback independent of interaction targets.
 if(!below){const eligible=Object.entries(items).filter(([id,it])=>it.g.visible&&!state[id]&&(id!=='lente'||state.lensDrawer&&lensDrawer.position.z>lensCabinet.z+.19&&y>2.6)&&(id!=='lanterna'||state.coachOpen)&&(id!=='straccio'||state.lit&&y>2.6)&&id!=='fiammiferi'&&(id!=='tenaglie'||state.lit&&y>2.6&&moving.some(a=>a.label==='armadio'&&a.x<hx&&a.open&&Math.abs(a.g.rotation.y)>.7)));let hit=aim(eligible.map(([id,it])=>it.g),2.6);
 if(!hit&&tvCursor&&!tvCursor.active&&!controller){
  // Assist nearby exposed pickups in walking mode, preserving all puzzle gates.
  const camera=getViewCamera();
  let best=Infinity;
  for(const [id,it] of eligible){
   it.g.getWorldPosition(aimObjectPos);
   const distance=aimObjectPos.distanceTo(ray.ray.origin);
   if(distance>2.05||distance>=best)continue;
   aimObjectPos.project(camera);
   if(aimObjectPos.z<0||aimObjectPos.z>1||Math.abs(aimObjectPos.x)>.72||Math.abs(aimObjectPos.y)>1)continue;
   const previous=aimCenter.clone();
   aimCenter.set(aimObjectPos.x,aimObjectPos.y);
   const front=aim(movingTargets,distance-.04);
   aimCenter.copy(previous);
   if(!front){hit={object:it.g,distance};best=distance}
  }
 }
 if(hit){const pair=eligible.find(([id,it])=>{for(let o=hit.object;o;o=o.parent)if(o===it.g)return true;return false;});if(pair){const [id,it]=pair;
  if(id==='tenaglie'||id==='lente'){
   const front=aim(moving.filter(a=>a.label==='armadio'&&!a.slide).map(a=>a.g),hit.distance);
   if(front&&front.distance<hit.distance-.015)return {label:'Apri bene l’anta o avvicinati di lato'};
  }return {object:it.g,label:'Raccogli '+(id==='straccio'?'la spugna e il panno':id)+' — E / grilletto VR / tocca',action:()=>{state[id]=true;it.g.visible=false;glow(null);dirty();}};}}}
 // Aim at the exposed tray, with tolerance around the small matchbox.
 if(!below&&state.drawer&&!state.fiammiferi&&near(hx-5.45,drawer.position.z,0,1.75)){
  aim([],2.6);
  const {origin,direction}=ray.ray;
  const front=drawer.position.z+.19,center=items.fiammiferi.g.getWorldPosition(aimObjectPos);
  const t=direction.y<-.01?(center.y+.018-origin.y)/direction.y:-1;
  const dz=origin.z-center.z;
  if(drawer.position.z>hz-2.37&&t>0&&t<2.6&&dz>0&&
     center.y+.018+(origin.y-center.y)*(front-center.z)/dz>drawer.position.y+.205&&
     Math.abs(origin.x+direction.x*t-center.x)<.17&&Math.abs(origin.z+direction.z*t-center.z)<.135){
   return {object:items.fiammiferi.g,label:'Raccogli i fiammiferi — E / grilletto VR / tocca',
    action:()=>{state.fiammiferi=true;items.fiammiferi.g.visible=false;glow(null);dirty();}};
  }
  if(drawer.position.z<=hz-2.37)return {label:'Apertura del cassetto…'};
 }
 if(mode!=='vr'&&!controller&&inCoach(x,z)&&y>.92&&z>cz-.92)return {label:'Siediti sulla panca — E / tocca',action:()=>{seated=true}};
 if(ignitionElapsed>=0)return null;
 if(state.lanterna&&state.fiammiferi&&!state.lit)return {label:'Accendi la lanterna — E / grilletto VR / tocca',action:igniteLantern};
 if(!below&&near(hx-.2,hz-1.25,0,2.8)){if(!rugOpen&&aim([rug],3.5))return {label:"Sposta il tappeto — E",action:()=>{rugOpen=true;}};if(rugOpen&&rugProgress===1&&!hatchOpen&&aim([hatch],3.5)){
   if(withinRamp(x,z))return {label:'Spostati sul bordo per aprire la botola'};
   return {label:'Apri la botola — E / grilletto VR / tocca',action:()=>{hatchOpen=true;}};
  }}
 if(below){if(withinRamp(x,z)&&z>ramp.foot+.4)return {label:'Scala del sotterraneo · risali verso la casa'};if(z>-35.4&&z<-34.11&&x>.1&&x<2.5)return {label:"Avvicinati ai due fori e guarda nella cripta"};const hit=aim(moving.filter(a=>a.cellar).map(a=>a.g),2.6);const a=hit&&moving.find(a=>a.cellar&&hit.object.parent===a.g);if(a)return {label:(a.open?'Chiudi ':'Apri ')+a.label+' — E',action:()=>{a.open=!a.open;}};return null;}
 if(performance.now()<fillNoticeUntil)return {label:'Hai riempito l’innaffiatoio'};
 if(!below&&wellBucket&&wellAction&&!wellPlaying&&wellModel.visible&&Math.hypot(x-wellPos.x,z-wellPos.z)<wellReach){
   wellBucket.updateWorldMatrix(true,true);const hit=aim([wellBucket],wellReach);const bounds=new T.Box3().setFromObject(wellBucket).expandByScalar(.18);const point=ray.ray.intersectBox(bounds,new T.Vector3());
   if(hit||(point&&point.distanceTo(ray.ray.origin)<wellReach))return {object:wellBucket,range:wellReach,hitPadding:.18,yellow:true,showRay:true,label:!state.innaffiatoio?'Manca l’innaffiatoio':state.waterAmount>=100?'Innaffiatoio già pieno':'Cala il secchio — E / grilletto VR / tocca',action:state.innaffiatoio&&state.waterAmount<100?playWell:null};
 }
 if(!below&&near(hx-5.45,drawer.position.z,0,2.0)&&aim([drawer],2.7))return {object:drawer,label:(state.drawer?'Chiudi':'Apri')+' il cassetto — E / clic',action:()=>{state.drawer=!state.drawer;dirty();}};
 // Closed doors occlude the pickup. No proximity-only path through a panel.
 if(!below){
  const hit=aim(movingTargets,2.6);
  let a=hit&&moving.find(a=>{let o=hit.object;while(o){if(o===a.g||(a===front&&o===rightLeaf))return true;o=o.parent;}return false;});
  // Cover the narrow joint between closed leaves without blocking the open passage.
  if(!front.open&&Math.abs(front.g.rotation.y)<.05&&Math.abs(ray.ray.direction.z)>.001){
   const {origin,direction}=ray.ray;
   const t=(hz+4.02-origin.z)/direction.z;
   const height=origin.y+t*direction.y;
   if(t>=0&&t<=2.6&&(!hit||t<hit.distance)&&height>=0&&height<=entranceHeight&&Math.abs(origin.x+t*direction.x-hx)<=entranceWidth/2)a=front;
  }
  if(a===deskDrawer&&a&&!a.open)return {object:a.g,label:'Apri lo scrittoio · Lettere di Emily e Arthur',deskLetters:true,action:()=>{a.open=true;dirty()}};
  if(a&&!a.cellar)return {object:a.g,label:(a.open?"Chiudi ":"Apri ")+a.label+" — E",action:()=>{a.open=!a.open;}};
 }
 if(near(cx,cz-1.4,0,1.6)&&!state.coachOpen)return {object:coachDoor,label:'Apri lo sportello della carrozza — E',action:()=>{state.coachOpen=true;dirty();}};
 for(const [id,it] of Object.entries(items))if(id!=='lente'&&id!=='fiammiferi'&&id!=='tenaglie'&&!state[id]&&(id!=='lanterna'||state.coachOpen)&&(id!=='tenaglie'&&id!=='straccio'||state.lit&&y>2.6)&&near(it.x,it.z,id==='tenaglie'||id==='straccio'?level:0)){return {object:it.g,label:'Raccogli '+(id==='straccio'?'la spugna e il panno':id)+' — E / grilletto VR / tocca',action:()=>{state[id]=true;it.g.visible=false;dirty();}};}
 if((stair(x,z)||Math.abs(x-hx-stairX)<1.1&&Math.abs(z-(hz+3.55))<1.1)&&!state.lit)return {label:state.lanterna?(mode!=='vr'&&!controller&&!state.fiammiferi?'Non hai i fiammiferi — cercali':'Stanza troppo buia. Accendi la lanterna.'):'Stanza troppo buia. Trova la lanterna.'};
 if(!below&&(near(hx+4.86,hz-3.53,0,1.2)||near(hx+6.68,hz-1.60,0,1.0)||
    (near(hx-5.45,hz-2.9,0,1.2)&&aim(basinTarget,2.1))))return {label:'Rubinetto rotto'};
 if(!below&&near(hx-5.45,hz-2.68,0,1.35))return {object:drawer,label:(state.drawer?'Chiudi':'Apri')+' il cassetto — E / grilletto VR / tocca',action:()=>{state.drawer=!state.drawer;dirty();}};

 if(mode!=='vr'&&!controller&&state.lanterna&&!state.lit&&!state.fiammiferi)return {label:'Non hai i fiammiferi — cercali'};
 return null;}
 function target(controller){const t=rawTarget(controller);glow(t?.shedDrawer||t?.object===lensDrawer?null:t?.object||null);return t;}
 function setAim(x,y){aimCenter.set(x,y);}
 // V135: physical 3D ignition sequence in world space, no camera motion.
 let ignitionElapsed=-1,matchVRHand=null;
 const ignitionRig=new T.Group();scene.add(ignitionRig);ignitionRig.visible=false;const ignitionLayer=7;if(mode==='cel')ignitionRig.traverse(o=>o.layers.set(ignitionLayer));
 const ignitionBox=matchbox(T);ignitionRig.add(ignitionBox);
 const ignitionMatch=new T.Group();ignitionRig.add(ignitionMatch);
 const matchWood=new T.MeshStandardMaterial({color:0xd9b57d,roughness:.85});
 const matchHead=new T.MeshStandardMaterial({color:0x9e3020,roughness:.8});
 const stick=new T.Mesh(new T.CylinderGeometry(.0025,.0025,.075,8),matchWood);stick.rotation.z=Math.PI/2;stick.position.x=.0375;ignitionMatch.add(stick);
 const tip=new T.Mesh(new T.SphereGeometry(.0048,10,8),matchHead);ignitionMatch.add(tip);
 const matchFlame=nightFire(ignitionMatch,0,0,0),matchCore=new T.Group();
 const matchSparks=buildSparks(T,9);ignitionRig.add(matchSparks.mesh);
 const puff=new T.Sprite(new T.SpriteMaterial({map:bathSmokeMap,transparent:true,opacity:0,depthWrite:false,color:0xdfd7c9}));
 ignitionRig.add(puff);
 const offset212=new T.Vector3(),matchRot=new T.Quaternion(),matchEuler=new T.Euler();
 const charred=new T.Color(0x231914),fresh=new T.Color(0x9e3020);
 const matchWick=new T.Vector3(),matchStart=new T.Vector3(),ignitionStrikePos=new T.Vector3(),matchSide=new T.Vector3(),matchViewQ=new T.Quaternion(),matchHeadPos=new T.Vector3();
 function igniteLantern(){if(!state.lanterna||!state.fiammiferi||state.lit||ignitionElapsed>=0)return false;setLanternStowed(false);ignitionElapsed=0;ignitionRig.visible=true;if(mode==='cel'){ignitionRig.traverse(o=>o.layers.set(ignitionLayer));carriedLantern.traverse(o=>o.layers.set(ignitionLayer));}dirty();return true;}
 function animateIgnition(dt,time){
  if(ignitionElapsed<0)return;
  const prev=ignitionElapsed,t=ignitionElapsed+=dt,S=T.MathUtils.smoothstep;
  const view=getViewCamera();if(!view)return;
  view.getWorldQuaternion(matchViewQ);
  const swing=S(t,.07,.63)*(1-S(t,2.77,3.38));
  for(const f of flames)if(f.g===carriedLantern)f.hatch.rotation.y=-2.06*swing;
  carriedLantern.updateWorldMatrix(true,true);
  carriedLantern.localToWorld(matchWick.set(0,.065,.001));
  // Fixed contact at the front striker, then an arc to the actual candle wick.
  const strike=S(t,.43,.603),reach=S(t,.723,1.71),draw=S(t,1.98,2.77);
  const raise=S(t,.09,.38),sink=S(t,.74,1.32);
  matchSide.set(mode==='cel'?.148:.187,-.065,.044).applyQuaternion(matchViewQ);
  matchStart.copy(matchWick).add(matchSide);
  if(matchVRHand){matchVRHand.getWorldPosition(matchHeadPos);matchStart.lerp(matchHeadPos,.24);}
  ignitionBox.position.copy(matchStart).add(offset212.set(0,-.116*(1-raise)-.166*sink,-.0525).applyQuaternion(matchViewQ));
  ignitionBox.quaternion.copy(matchViewQ).multiply(matchRot.setFromEuler(matchEuler.set(.05* sink,.08*sink,-.09*(1-raise)-.35*sink)));
  ignitionBox.visible=t<1.32;ignitionBox.scale.setScalar(Math.max(.001,raise*(1-sink)));
  ignitionStrikePos.copy(matchStart).add(offset212.set(.064-.134*strike,.032*(1-raise),.004+.028*(1-raise)).applyQuaternion(matchViewQ));
  ignitionMatch.position.copy(ignitionStrikePos).lerp(matchWick,reach);
  ignitionMatch.position.add(offset212.set(.007*Math.sin(reach*Math.PI),.069*Math.sin(Math.PI*reach)-.001*reach,.036*Math.sin(Math.PI*reach)).applyQuaternion(matchViewQ));
  ignitionMatch.position.lerp(matchStart,draw);
  ignitionMatch.position.add(offset212.set(.075*draw,-.052*draw,.04*draw).applyQuaternion(matchViewQ));
  ignitionMatch.quaternion.copy(matchViewQ).multiply(matchRot.setFromEuler(matchEuler.set(0,-.28-.28*draw,-.12-.26*reach+.36*draw)));
  ignitionMatch.scale.setScalar(Math.max(.001,S(t,.14,.36)*(1-S(t,2.66,2.94))));
  ignitionMatch.visible=t<2.94;
  const flare=S(t,.552,.635)*(1-S(t,2.13,2.34));
  matchFlame.visible=matchCore.visible=flare>.001;
  matchFlame.scale.setScalar(.55*flare*(1+.11*Math.sin(time*.021)+.4*(1-S(t,.63,.77))));
  matchCore.scale.setScalar(flare);
  matchHead.color.copy(fresh).lerp(charred,S(t,.57,1.34));matchHead.emissive.setHex(0xff511a);
  matchHead.emissiveIntensity=1.36*S(t,.53,.593)*(1-S(t,2.29,2.64));
  matchSparks.mesh.position.copy(matchStart).add(offset212.set(-.05,0,.005).applyQuaternion(matchViewQ));
  moveSparks(matchSparks,t-.55,.29);
  if(prev<.55&&t>=.55)onCue?.('strike');
  if(prev<1.71&&t>=1.71){state.lit=true;onCue?.('light');dirty();}
  const catchFlame=S(t,1.71,2.21);
  for(const f of flames)if(f.g===carriedLantern){
   f.flame.visible=f.core.visible=state.lit&&!lanternStowed;
   const size=catchFlame*(1+.24*Math.sin(S(t,1.95,2.47)*Math.PI));
   f.flame.scale.set(size,size*(1+.09*Math.sin(time*.018)),size);f.core.scale.setScalar(size);
  }
  if(!state.lit){
   light.position.copy(ignitionMatch.position);
   light.intensity=flare*(1.63+.18*Math.sin(time*.027));
  }else{
   light.intensity=light.intensity*catchFlame+1.6*flare*(1-catchFlame);
   lanternGlass.emissiveIntensity*=catchFlame;
  }
  const smoke=S(t,2.23,2.96);
  puff.visible=t>2.23&&t<2.96;
  if(puff.visible){
   puff.position.copy(ignitionMatch.position);puff.position.y+=smoke*.113;
   puff.position.x+=.016*Math.sin(smoke*5.2);
   puff.material.opacity=.33*Math.sin(smoke*Math.PI);puff.scale.setScalar(.017+.073*smoke);
  }
  if(t>3.0)ignitionRig.visible=false;
  if(t>=3.55){ignitionElapsed=-1;if(mode==='cel')carriedLantern.traverse(o=>o.layers.set(0));dirty();}
 }
 let lanternVRHand=null;let lanternStowed=false;function setLanternStowed(value){lanternStowed=!!value;dirty();}const lanternHead=new T.Vector3(),lanternDesired=new T.Vector3(),lanternSafe=new T.Vector3(),lanternProbe=new T.Vector3(),lanternQ=new T.Quaternion(),rigQ=new T.Quaternion();
 // Some doors finish loading after the first frame.
 const lampDoors=[drawer,lensDrawer,coachDoor,hatch];
 let handReach=1,handStamp=-1;
 const handForward=new T.Vector3();
 const lanternRay=new T.Raycaster();
 function placeCarriedLantern(time){const view=getViewCamera();if(!view)return;
 if(lanternVRHand){lanternVRHand.getWorldPosition(lanternHead);lanternVRHand.getWorldQuaternion(lanternQ);lanternDesired.set(-.04,-.13,-.23).applyQuaternion(lanternQ).add(lanternHead);carriedLantern.scale.setScalar(.68);carriedLantern.position.copy(rig.worldToLocal(lanternDesired));rig.getWorldQuaternion(rigQ);const heading=new T.Vector3(0,0,-1).applyQuaternion(lanternQ);lanternQ.setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(-heading.x,-heading.z));carriedLantern.quaternion.copy(rigQ.invert().multiply(lanternQ));return;}view.getWorldPosition(lanternHead);view.getWorldQuaternion(lanternQ);
 const handZ=mode==='cel'?.64-.17*T.MathUtils.smoothstep(view.aspect,.54,1.15):.43;
 const handX=mode==='cel'?Math.min(.27,.51*handZ*view.aspect*Math.tan(view.fov*Math.PI/360)):.27;
 // Mobile ignition close-up: lift the actual 3D lantern into the centre of the view.
 if(mode==='cel'&&ignitionElapsed>=0&&!lanternVRHand){const distance=Math.max(.65,.38/Math.tan(T.MathUtils.degToRad(view.fov*.5))/Math.min(1,view.aspect));const u=T.MathUtils.smoothstep(ignitionElapsed,0,.32)*(1-T.MathUtils.smoothstep(ignitionElapsed,2.95,3.55));
 lanternDesired.set(T.MathUtils.lerp(handX,-.065,u),-.235+.175*u,T.MathUtils.lerp(-handZ,-distance,u)).applyQuaternion(lanternQ).add(lanternHead);carriedLantern.position.copy(rig.worldToLocal(lanternDesired));carriedLantern.scale.setScalar(.47+.21*u);rig.getWorldQuaternion(rigQ);carriedLantern.quaternion.copy(rigQ.invert().multiply(lanternQ));return;}
 if(mode!=='vr'&&ignitionElapsed>=0&&!lanternVRHand){
  const u=T.MathUtils.smoothstep(ignitionElapsed,0,.40)*(1-T.MathUtils.smoothstep(ignitionElapsed,2.95,3.55));
  lanternDesired.set(T.MathUtils.lerp(.26,-.07,u),T.MathUtils.lerp(-.266,-.035,u),T.MathUtils.lerp(-.485,-.55,u)).applyQuaternion(lanternQ).add(lanternHead);
  carriedLantern.position.copy(rig.worldToLocal(lanternDesired));
  carriedLantern.scale.setScalar(.68);rig.getWorldQuaternion(rigQ);
  carriedLantern.quaternion.copy(rigQ.invert().multiply(lanternQ));return;
 }
 if(mode==='pc')lanternDesired.set(Math.min(.32,.43*view.aspect*Math.tan(view.fov*Math.PI/360)),-.297,-.543);
 else lanternDesired.set(handX,mode==='cel'?-.235:-.32,-handZ);
 lanternDesired.applyQuaternion(lanternQ).add(lanternHead);
 // Keep the frame of the lamp just below the eye even when looking up.
 lanternDesired.y=Math.min(lanternDesired.y,lanternHead.y-.15);
 const distance=lanternDesired.distanceTo(lanternHead);
 lanternRay.set(lanternHead,lanternProbe.subVectors(lanternDesired,lanternHead).normalize());lanternRay.far=distance+.17;
 let reach=distance;
 for(const group of lampDoors.concat(movingTargets)){
  if(!group.parent?.visible||group.position.distanceToSquared(lanternHead)>16)continue;
  group.updateWorldMatrix(true,true);
  const hits=lanternRay.intersectObject(group,true);
  if(hits.length)reach=Math.min(reach,Math.max(0,hits[0].distance-.12));
 }
 // Sweep against real geometry. The player's walking radius is much larger
 // than a hand, especially when looking down over the sink and drawers.
 for(let i=1;i<=8;i++){
  lanternProbe.copy(lanternHead).lerp(lanternDesired,i/8);
  const cell=lampCells.get(Math.floor(lanternProbe.x/cellSize)+","+Math.floor(lanternProbe.z/cellSize));
  if(!cell)continue;
  for(const bounds of cell){
   if(bounds.containsPoint(lanternHead))continue;
   const hit=lanternRay.ray.intersectBox(bounds,lanternSafe);
   if(hit)reach=Math.min(reach,Math.max(.18,hit.distanceTo(lanternHead)-.068))
  }
 }
 const desired=T.MathUtils.clamp(reach/distance,.56,1);
 const dt=(time-handStamp)*.001;
 handStamp=time;
 handReach=dt>.3||dt<0?desired:T.MathUtils.lerp(handReach,desired,1-Math.exp(-dt*(desired<handReach?19:8)));
 const size=mode==='cel'?.47:mode==='pc'?.575:.68;
 // Scale in proportion to depth. The apparent size stays stable at walls.
 lanternSafe.copy(lanternHead).lerp(lanternDesired,handReach);
 carriedLantern.scale.setScalar(size*handReach);
 carriedLantern.position.copy(rig.worldToLocal(lanternSafe));
 rig.getWorldQuaternion(rigQ);handForward.set(0,0,-1).applyQuaternion(lanternQ);
 lanternQ.setFromAxisAngle(up329,Math.atan2(-handForward.x,-handForward.z));
 carriedLantern.quaternion.copy(rigQ.invert().multiply(lanternQ));
 }
 const up329=new T.Vector3(0,1,0);
 let previousTime;let darkRefresh=-Infinity; function update(time){
  // The mill loft shares the house's elevation. Only stream the full model
  // near its cupboard, or for the pending gate animation after a restore.
  if(refineCutter&&(state.tenaglie?!state.gate:
    rig.position.y>1.3&&Math.hypot(rig.position.x-items.tenaglie.x,rig.position.z-items.tenaglie.z)<4.4)){
   refineCutter();refineCutter=null
  }
  if(time-darkRefresh>1000){darkRefresh=time;upper.traverse(o=>{if(o.isMesh){for(const m of Array.isArray(o.material)?o.material:[o.material])darkenUpperMaterial(m);}});}updateRoomOcclusion(time);if(time-lastTreeLod>100){lastTreeLod=time;treeSlice=(treeSlice+1)%4;for(let j=treeSlice;j<treeLods.length;j+=4){const e=treeLods[j];lodCenter.copy(e.center);e.m.localToWorld(lodCenter);const d=lodCenter.distanceTo(rig.position);const geo=d>(mode==='vr'?15:19)?e.low:d<(mode==='vr'?12:16)?e.high:e.m.geometry;if(geo!==e.m.geometry){e.m.geometry=geo;e.m.computeBoundingSphere();}}}const elapsed=previousTime===undefined?1/60:Math.max(0,Math.min(.1,(time-previousTime)/1000));previousTime=time;if(wellPlaying){if(pourTime<0)wellMixer.update(elapsed);else updatePour(elapsed);}wellModel.visible=Math.hypot(rig.position.x-wellPos.x,rig.position.z-wellPos.z)<26;for(const a of moving){const goal=a.slide?a.z+(a.open?a.travel:0):(a.open?(a.openRotation??-1.5):(a.baseRotation??0));if(Math.abs((a.slide?a.g.position.z:a.g.rotation.y)-goal)<.0005)continue;const oldAngle=a.g.rotation.y,oldZ=a.g.position.z,wasTouching=panelBlocked(a,rig.position.x,rig.position.z);const blend=1-Math.exp(-(a.slide?4.8:3.2)*elapsed);if(a.slide){a.g.position.z=T.MathUtils.lerp(a.g.position.z,a.z+(a.open?a.travel:0),blend);}else a.g.rotation.y=T.MathUtils.lerp(a.g.rotation.y,a.open?(a.openRotation??-1.5):(a.baseRotation??0),blend);if(!a.slide&&!wasTouching&&panelBlocked(a,rig.position.x,rig.position.z)){a.g.rotation.y=oldAngle;a.g.position.z=oldZ;}}syncEntrance();if(rugOpen&&rugProgress<1)setRugProgress(Math.min(1,rugProgress+elapsed*2.4));hatch.rotation.x=T.MathUtils.lerp(hatch.rotation.x,hatchOpen?hatchOpenAngle:0,1-Math.exp(-2.6*elapsed));cellar.visible=below||hatchOpen;updateCellarLights(time);updateHearth(time);const bathDistance=Math.hypot(rig.position.x-(hx+4.78),rig.position.z-(hz-2.95));const bathActive=!below&&rig.position.y<1.6&&rig.position.x>hx+2.6&&rig.position.x<hx+7&&Math.abs(rig.position.z-hz)<4.0;bathLight.userData.lightBudgetPriority=bathActive;bathFill.userData.lightBudgetPriority=bathActive;chandelierFlame.scale.y=1+.12*Math.sin(time*.011)+.07*Math.sin(time*.023);bathLight.intensity=bathActive?2.8+.28*Math.sin(time*.011)+.14*Math.sin(time*.023):0;bathFill.intensity=bathActive&&state.bathCandlesLit?3.5+.25*Math.sin(time*.009):0;for(const c of bathCandles){c.g.visible=state.bathCandlesLit;if(!c.g.visible)continue;c.f.scale.y=1+.09*Math.sin(time*.013+c.g.position.x);for(let i=0;i<c.smoke.length;i++){const p=c.smoke[i],t=(time*.00045+i/c.smoke.length)%1;p.position.set(Math.sin(t*5+i)*.035*t,.08+t*.32,Math.cos(t*4+i)*.025*t);p.scale.setScalar(.025+.085*t);p.material.opacity=.24*Math.sin(Math.PI*t);}}const {x,y,z}=rig.position;const showSurface=!below||(x>=ramp.left-.5&&x<=ramp.right+.5&&z>=ramp.foot-4&&z<=ramp.lip+.5);approach.visible=showSurface;shed.update(rig.position,state.pala,showSurface,elapsed);detailVisibility(time);outside.visible=showSurface&&x>12;const enclosed=x>41.92&&x<47.57&&z>-4.05&&z<.84;
 house.visible=showSurface&&x>22&&!enclosed;upper.visible=showSurface&&x>22&&!enclosed;const nearHouse=Math.hypot(x-hx,z-hz)<12; const fade=1-Math.exp(-5*elapsed),lower=1-T.MathUtils.smoothstep(y,.65,2.85),boost=mode==='pc'?1:mode==='vr'?.6:0;kitchenLight.intensity=T.MathUtils.lerp(kitchenLight.intensity,nearHouse&&!below? (4.65+.8*boost)*lower:0,fade);kitchenFlame.scale.y=1+.09*Math.sin(time*.011);landingLight.userData.lightBudgetPriority=!below&&inside(x,z)&&y>.55;landingLight.intensity=0;stairLantern.value=T.MathUtils.lerp(stairLantern.value,state.lit&&!lanternStowed?1:0,1-Math.exp(-elapsed*9));entryLight.intensity=T.MathUtils.lerp(entryLight.intensity,nearHouse&&!below?(11.9+1.8*boost)*(1-.98*T.MathUtils.smoothstep(y,.65,2.85)):0,fade);porchLight.intensity=T.MathUtils.lerp(porchLight.intensity,nearHouse?12+2*boost:0,fade);drawer.position.z=T.MathUtils.lerp(drawer.position.z,hz-2.68+(state.drawer?.397:0),1-Math.exp(-4.8*elapsed));state.lensDrawer=lensCabinet.open;coachDoor.rotation.y=T.MathUtils.lerp(coachDoor.rotation.y,state.coachOpen?1.5:0,1-Math.exp(-3.2*elapsed));carriedLantern.visible=state.lanterna&&!lanternStowed&&!wellPlaying;if(carriedLantern.visible)placeCarriedLantern(time);lanternWorld.set(0,.085,0);carriedLantern.localToWorld(lanternWorld);light.position.copy(lanternWorld).lerp(lanternHead,.51);for(const f of flames){f.flame.visible=f.core.visible=state.lit&&f.g===carriedLantern;f.flame.scale.y=1*(1+.043*Math.sin(time*.009));}light.intensity=state.lit&&!lanternStowed?(lanternLightProfile.intensity+wick(time)*lanternLightProfile.flicker)*(inside(rig.position.x,rig.position.z)&&rig.position.y>-.25&&rig.position.y<2.35?.55:1)*(below?.074+.926*T.MathUtils.smoothstep(Math.hypot(x-42.73,z+5.51),1.4,3.62):1):0;lanternGlass.emissiveIntensity=state.lit&&!lanternStowed?1.1+.032*wick(time):0;animateIgnition(elapsed,time);for(const [id,it] of Object.entries(items))it.g.visible=!state[id]&&x>20&&(id!=='tenaglie'||(y>2.2&&moving.some(a=>a.label==='armadio'&&a.x<hx&&Math.abs(a.g.rotation.y)>.02)))&&(id!=='lente'||state.lensDrawer)&&(id!=='fiammiferi'||state.drawer||drawer.position.z>hz-2.73);}
 metricCache.clear();
 function snapshot(){
  return {...state,shedDrawers:shed.snapshot(),lanternStowed,rugOpen,hatchOpen,below,doors:moving.map(door=>door.open)};
 }
 function restore(saved){seated=false;seatBlend=0;ignitionElapsed=-1;ignitionRig.visible=false;
  shed.restore(saved?.shedDrawers);
  for(const f of flames)f.hatch.rotation.y=0;
  for(const f of flames){f.flame.scale.setScalar(1);f.core.scale.setScalar(1);}
  if(mode==='cel')carriedLantern.traverse(o=>o.layers.set(0));
  for(const key of Object.keys(state))state[key]=!!saved?.[key];
  state.waterAmount=state.innaffiatoio?(Number.isFinite(saved?.waterAmount)?Math.max(0,Math.min(100,saved.waterAmount)):(saved?.water?100:0)):0;state.water=state.waterAmount>0;
  fillNoticeUntil=0;resetPour();if(wellAction)wellAction.stop();wellPlaying=false;
  if(inside(rig.position.x,rig.position.z)&&rig.position.y>2.6){state.lanterna=true;state.fiammiferi=true;state.lit=true;}
  drawer.position.z=hz-2.68+(state.drawer?.397:0);
  lanternStowed=!!saved?.lanternStowed;carriedLantern.visible=state.lanterna&&!lanternStowed;
  const {x,y,z}=rig.position;
  const legacyUnderground=y<-.3&&inZone(x,z);
  below=typeof saved?.below==='boolean'?saved.below&&inZone(x,z):legacyUnderground;
  hatchOpen=below||!!saved?.hatchOpen;
  rugOpen=hatchOpen||!!saved?.rugOpen;
  setRugProgress(rugOpen?1:0);
  hatch.rotation.x=hatchOpen?hatchOpenAngle:0;
  cellar.visible=hatchOpen;
  moving.forEach((door,i)=>{
   door.open=!!saved?.doors?.[i];
   if(door.slide)door.g.position.z=door.z+(door.open?door.travel:0);
   else door.g.rotation.y=door.open?(door.openRotation??-1.5):(door.baseRotation??0);
  });
  lastDetail=-Infinity;shed.update(rig.position,state.pala,!below);syncEntrance();dirty();
 }
 return {bread,carriedLantern,seatView,seated:()=>seated,coachDrop:(x,z,height)=>state.coachOpen&&Math.abs(x-cx)<1.5&&Math.abs(z-cz)<2.1?T.MathUtils.clamp(height/1.10,0,1)*.60:0,entranceClosed:()=>Math.abs(front.g.rotation.y)<.001&&Math.abs(rightLeaf.rotation.y-Math.PI)<.001,trees,paths,state,shovel:shed.shovel,blocked,floor,target,setAim,update,inside,snapshot,restore,occlusionStats:()=>({hidden:occlusionHidden,total:occlusionStatic.length}),setLanternStowed,igniteLantern,isIgniting:()=>ignitionElapsed>=0,isWellPlaying:()=>wellPlaying,setMatchVRHand:hand=>{matchVRHand=hand;},setLanternVRHand:hand=>{lanternVRHand=hand;},isLanternStowed:()=>lanternStowed,underground:()=>below};
}
