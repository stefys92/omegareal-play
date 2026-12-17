import {loadCaretakerTexture} from './devlan-caretaker-quality.mjs?v=169';
import {applyMaterialRelief} from './devlan-relief.mjs?v=120.2-facciata';
// V237 · Mulino del custode. All measurements are in world metres.
// The existing stream at (36.85, 3.8) flows towards +X. No water is duplicated.
export const MILL_ORIGIN=Object.freeze({x:44.75,z:-1.60});
export const MILL_LEVEL=2.85;
const P=.22, W=3.12, D=2.72, STAIR_X=1.99, STAIR_W=1.90, STAIR_BOTTOM=1.352, STAIR_TOP=-1.352;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const xy=(x,z)=>[x-MILL_ORIGIN.x,MILL_ORIGIN.z-z];
const inStair=(x,z)=>Math.abs(x-STAIR_X)<STAIR_W/2&&z>=STAIR_TOP&&z<=STAIR_BOTTOM;
const inRoom=(x,z)=>Math.abs(x)<W&&Math.abs(z)<D;
export const millInside=(x,z)=>inRoom(...xy(x,z));
export function millFloor(x,z,y,base){
  const [a,b]=xy(x,z);if(!inRoom(a,b)) return base;
  if(inStair(a,b))return .12+(MILL_LEVEL-.12)*clamp((STAIR_BOTTOM-b)/(STAIR_BOTTOM-STAIR_TOP),0,1);
  return y>1.55?MILL_LEVEL:.12;
}
export function millState(){return {paddleFound:false,paddleFixed:false,gearFound:false,gearFixed:false,cleared:false,sluiceOpen:false,charge:0,activated:false};}
export function millPowered(s){return s.paddleFixed&&s.gearFixed&&s.cleared&&s.sluiceOpen;}
export function millCanActivate(s){return millPowered(s)&&s.charge>=1;}
export function millAdvance(s,dt){s.charge=clamp(s.charge+(millPowered(s)?Math.max(0,dt)/8:0),0,1);}
// Wall/stair/rail collision, with the doorway facing the existing bridge path.
export function millBlocked(x,z,y){
  const [a,b]=xy(x,z);if(y<-.3)return false;
  const door=Math.abs(b-.66)<.90-P;
  if(Math.abs(Math.abs(a)-W)<.17+P&&Math.abs(b)<D+.18&&!(a<0&&door&&y<.60))return true;
  if(Math.abs(Math.abs(b)-D)<.18+P&&Math.abs(a)<W+.18)return true;
  // Single central banister. Flat landings give room to turn in either direction.
  if(Math.abs(b)<1.48&&a>.81&&a<1.285)return true;
  if(a>=1.04&&a<2.96){
    

    if(y<1.38&&b< -1.31&&b> -2.55)return true;
    if(y>1.38&&b>1.31&&b<2.55)return true;
  }
  // Mechanical equipment, bench and console: solid on their respective floors.
  if(y<1.6&&((Math.abs(a+.48)<1.50&&b< -1.12&&b> -2.55)||(a< -1.91&&a> -2.95&&b>1.20&&b<2.50)))return true;
  if(y<1.45&&(Math.hypot(a+2.51,b+1.79)<.62||Math.hypot(a+2.49,b+1.05)<.57||(a< -1.74&&a> -3&&Math.abs(b+.97)<.74)))return true;
  if(y>2.35&&b>1.75&&b<2.55&&a> -2.94&&a<.68)return true;
  if(y>2.35&&a<-.82&&a> -2.95&&b< -1.38&&b> -2.55)return true;
  return false;
}

export function createMill({T,lanternAsset,scene,rig,mode,getCamera,getAim,hasShovel,onCue=()=>{}}){
  const root=new T.Group();root.name='DevLAN · Mulino abbandonato';root.position.set(MILL_ORIGIN.x,0,MILL_ORIGIN.z);root.scale.z=-1;scene.add(root);
  const low=mode!=='pc', s=millState();let seed=4391;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const mat=(color,roughness=.92,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
  // DevLAN texture cache. Data channels stay linear. Never use albedo as a bump map.
  const profiles=new Map();
  function surface(color,src,metalness=0,depth=.03){
    const m=mat(color,metalness?.82:.97,metalness);
    profiles.set(m,{src,depth});bind(m,m);return m;
  }
  function bind(source,m){
    const profile=profiles.get(source);if(!profile)return;
    const {src,depth}=profile;
    const read=suffix=>new Promise(resolve=>loadCaretakerTexture(T,'assets/devlan-materials/'+src.replace('.',suffix+'.'),resolve,low?2:6,{data:!!suffix}));
    const brassMap=src.endsWith('.png');
    Promise.all([read(''),brassMap?null:read('-normal'),read('-rough')]).then(([color,normal,rough])=>{
      if(!color)return;
      m.map=color;m.normalMap=normal;m.roughnessMap=rough;
      m.normalScale.setScalar(Math.min(.86,depth*16));
      m.emissiveMap=color;
      if(!low&&normal&&!metalSurface(m))applyMaterialRelief(m,{strength:depth*.26,chunks:T.ShaderChunk});
      m.needsUpdate=true;
    });
  }
  function metalSurface(m){return m.metalness>.3;}
  const stone=surface(0xe0dace,'pietra_muschio.webp',0,.055), mortar=surface(0xb1aaa0,'muro_scrostato.webp'), rotten=surface(0xb59a78,'legno_vecchio.webp',0,.045), beam=surface(0xa58d73,'legno_porta_verticale.webp'), plank=surface(0xc9ac83,'pavimento_usurato.webp'), iron=surface(0x847267,'metallo_arrugginito.webp',.6,.03), brass=surface(0xffdfae,'ottone-brunito.png',.68), dark=mat(0x243829,.94), slate=surface(0x88868a,'tegole_v8.webp',0,.044), moss=mat(0x414d32,.99), debrisMat=mat(0x635540), cleanWood=surface(0xa18b61,'legno_vecchio.webp'), glass=mat(0x52686a,.3,.2,{transparent:true,opacity:.32,side:T.DoubleSide}), glow=mat(0x33564b,.37,.45,{emissive:0x16352d,emissiveIntensity:.1});
  const unit=new T.BoxGeometry(1,1,1), tmp=new T.Object3D();
  // Batch non-interactive blocks into InstancedMeshes, preserving single draw calls per material.
  const batches=new Map();
  function block(parent,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){const mesh=new T.Mesh(unit,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.set(rx,ry,rz);mesh.receiveShadow=mode==='pc';parent.add(mesh);return mesh;}
  function staticBlock(m,x,y,z,w,h,d,rx=0,ry=0,rz=0,tint=1){let arr=batches.get(m);if(!arr)batches.set(m,arr=[]);tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();arr.push({mx:tmp.matrix.clone(),tint});}
  function cylinder(parent,m,x,y,z,r,h,axis='z',segments=low?16:32){const mesh=new T.Mesh(new T.CylinderGeometry(r,r,h,segments),m);mesh.position.set(x,y,z);if(axis==='z')mesh.rotation.x=Math.PI/2;if(axis==='x')mesh.rotation.z=Math.PI/2;parent.add(mesh);return mesh;}
  function ring(parent,m,x,y,z,r,tube=.055){const mesh=new T.Mesh(new T.TorusGeometry(r,tube,low?5:8,low?32:56),m);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}

  const slope=.64,facade=new T.Group();root.add(facade);
  const lime=surface(0xd0cec1,'intonaco_umido.webp'),amber=mat(0xe4aa67,.4,0,{emissive:0xffae57,emissiveIntensity:1.55});
  const ashlar=surface(0xb7bbb4,'conci-220.webp'),calcare=surface(0xb8b7ab,'calcare-220.webp'),walnut=surface(0xc9a983,'noce-220.webp');
  const cloth=surface(0x706650,'lino_trama_v8.webp',0,.012);
  for(const m of [stone,beam,rotten,plank,iron,lime,ashlar,calcare,walnut,brass,slate]){
    m.emissive.setHex(0x777573);m.emissiveIntensity=.33;
  }
  // Emergency shell and distant silhouette
  for(const k of [-1,1]){
    staticBlock(ashlar,0,2.77,k*2.72,6.25,5.55,.29);
    staticBlock(slate,0,6.5,k*1.62,7.5,.20,4.05,k*slope);
  }
  staticBlock(ashlar,3.12,2.77,0,.29,5.55,5.45);
  for(const [a,b] of [[-2.72,-.26],[1.58,2.72]])staticBlock(ashlar,-3.12,2.77,(a+b)/2,.29,5.55,b-a);
  staticBlock(lime,-3.12,4,.66,.29,3.2,1.84);
  staticBlock(plank,-.9,2.78,0,4.25,.14,5.3);
  for(let i=0;i<13;i++)staticBlock(plank,1.93,.28+i*.21,1.248-i*.208,1.78,.105,.215);
  const door=new T.Group();door.position.set(-W-.08,.13,1.50);door.rotation.y=1.52;root.add(door);
  for(let i=0;i<7;i++)block(door,rotten,0,1.0,-(i+.5)*.235,.11,2.0,.227);
  for(const y of [.35,1.65])block(door,iron,.076,y,-.82,.035,.075,1.65);
  const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=192;
  const signTexture=new T.CanvasTexture(signCanvas);signTexture.colorSpace=T.SRGBColorSpace;
  function drawSign(){const c=signCanvas.getContext('2d');const en=document.documentElement.lang==='en';
    c.fillStyle='#33271e';c.fillRect(0,0,512,192);c.strokeStyle='#9f8050';c.lineWidth=7;c.strokeRect(12,12,488,168);
    c.fillStyle='#c8ad76';c.textAlign='center';c.font='bold 43px Georgia';c.fillText(en?'THE OLD MILL':'IL VECCHIO MULINO',256,78,465);c.font='29px Georgia';c.fillText(en?'Chronometric works':'Officina cronomeccanica',256,140,455);signTexture.needsUpdate=true;}
  drawSign();window.addEventListener('villa-language',drawSign);
  const sign=new T.Mesh(new T.PlaneGeometry(1.48,.555),mat(0xffffff,.88,0,{map:signTexture}));sign.position.set(-W-.352,2.83,.66);sign.rotation.y=-Math.PI/2;sign.scale.x=-1;root.add(sign);
  // Wheel plane XY; water at y=-.145. Radius 1.95m and axle pointing into the mill.
  const wheel=new T.Group();wheel.name='Ruota a pale del ruscello';wheel.position.set(-.65,1.78,-4.76);root.add(wheel);
  for(const z of [-.45,.45]){ring(wheel,rotten,0,0,z,1.74,.105);ring(wheel,iron,0,0,z,1.88,.040);for(let i=0;i<8;i++){const a=i*Math.PI/4;block(wheel,beam,Math.sin(a)*.88,Math.cos(a)*.88,z,.14,1.76,.15,0,0,-a);}}
  cylinder(wheel,iron,0,0,0,.25,1.20,'z');cylinder(root,iron,-.65,1.78,-3.48,.11,2.8,'z');
  const intactPaddles=new T.Group();wheel.add(intactPaddles);
  function paddle(i,m,parent=wheel){const a=i*Math.PI/6;const g=new T.Group();g.rotation.z=-a;parent.add(g);block(g,m,0,1.86,0,.36,.24,.94);block(g,beam,0,1.68,0,.09,.19,.94);return g;}
  for(let i=0;i<12;i++)if(i!==2&&i!==8)paddle(i,rotten,intactPaddles);
  const brokenPaddles=new T.Group();wheel.add(brokenPaddles);
  for(const i of [2,8]){const a=i*Math.PI/6;const g=new T.Group();g.rotation.z=-a;brokenPaddles.add(g);block(g,rotten,-.11,1.80,-.28,.14,.18,.32,0,.21,.20);block(g,rotten,.12,1.76,.26,.12,.12,.34,.15,0,-.35);}
  const newPaddles=[paddle(2,cleanWood),paddle(8,cleanWood)];newPaddles.forEach(o=>o.visible=false);
  // Sluice and driftwood blockage are on the mill bank, outside the bridge collision.
  const sluice=new T.Group();sluice.position.set(-3.45,0,-4.55);root.add(sluice);
  for(const z of [-.82,.82]){block(sluice,beam,0,.55,z,.20,1.70,.20);block(sluice,stone,0,-.06,z,.55,.44,.55);}
  block(sluice,beam,0,1.38,0,.24,.20,1.91);
  const gate=new T.Group();sluice.add(gate);for(let i=0;i<6;i++)block(gate,rotten,0,.40,-.72+i*.29,.16,1.04,.28);block(gate,iron,.095,.46,0,.045,.085,1.72);sluice.visible=false;
  const driftwood=new T.Group();driftwood.position.set(-4.15,.10,-3.59);root.add(driftwood);
  for(let i=0;i<13;i++)block(driftwood,debrisMat,(random()-.5)*.85,random()*.22,(random()-.5)*.55,.09,.09,.48+random()*.43,(random()-.5)*.25,random()*3.14,(random()-.5)*.22);
  const lever=new T.Group();lever.position.set(-3.49,.72,-2.62);root.add(lever);block(lever,stone,0,-.39,0,.48,.66,.48);block(lever,iron,0,.11,0,.22,.33,.23);const handle=new T.Group();lever.add(handle);block(handle,iron,0,.32,0,.065,.63,.065);block(handle,plank,0,.64,0,.33,.09,.09);handle.rotation.z=-.42;

  // Machined tooth profile, bronze collars, keyed hubs and six bolted spokes.
  function cog(parent,r,teeth){
    const g=new T.Group();g.name='Trasmissione '+teeth;parent.add(g);return g;
  }
  const gearA=cog(root,.76,26,iron);gearA.position.set(-.65,1.78,-2.14);
  const gearB=cog(root,.526,18,iron,[2,3,4,10,11]);gearB.position.set(.65,1.78,-2.14);gearB.rotation.z=Math.PI/18;
  const repairedGear=cog(root,.526,18,brass);repairedGear.position.copy(gearB.position);repairedGear.visible=false;
  const gearC=cog(root,.35,12,iron);gearC.position.set(.65,.88,-2.14);
  const sparePaddles=new T.Group();sparePaddles.position.set(-2.56,.919,1.98);root.add(sparePaddles);
  const shelf=new T.Group();shelf.position.set(-2.70,1.42,-.97);root.add(shelf);
  block(shelf,beam,-.23,.29,0,.14,.67,.24);cylinder(shelf,iron,.21,.30,0,.072,.94,'x');
  const spareGear=cog(root,.526,18,brass);spareGear.position.set(-2.05,1.72,-.97);spareGear.rotation.y=Math.PI/2;
  // Energy regulator in the loft. A locked power coupling for the future time-travel machine.
  const regulator=new T.Group();regulator.name='Regolatore cronomeccanico';regulator.position.set(-1.83,MILL_LEVEL,-2.02);root.add(regulator);
  block(regulator,beam,0,.52,0,1.52,1.03,.86);block(regulator,iron,0,1.06,0,1.61,.12,.95);block(regulator,brass,0,1.32,-.05,1.32,.42,.64);
  const dial=new T.Group();dial.position.set(0,1.48,.30);regulator.add(dial);cylinder(dial,brass,0,0,0,.41,.13,'z');cylinder(dial,dark,0,0,.075,.35,.035,'z');ring(dial,brass,0,0,.105,.35,.022);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;block(dial,brass,Math.sin(a)*.295,Math.cos(a)*.295,.105,.026,.07,.02,0,0,-a);}
  for(let i=0;i<60;i++)if(i%5){
    const a=i*Math.PI/30;block(dial,brass,Math.sin(a)*.316,Math.cos(a)*.316,.099,.006,.025,.009,0,0,-a);
  }
  ring(dial,brass,0,0,.098,.246,.004);
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4;cylinder(dial,iron,.382*Math.sin(a),.382*Math.cos(a),.069,.013,.017,'z',6);
  }
  const needle=new T.Group();dial.add(needle);block(needle,brass,0,.12,.14,.022,.26,.035);cylinder(dial,brass,0,0,.16,.055,.05,'z');
  const powerLamp=new T.Mesh(new T.SphereGeometry(.10,12,8),glow);powerLamp.position.set(.51,1.39,.33);regulator.add(powerLamp);
  const switcher=new T.Group();switcher.position.set(.47,1.10,.34);regulator.add(switcher);block(switcher,iron,0,0,0,.22,.17,.12);block(switcher,brass,0,.16,.05,.05,.29,.05,.50,0,0);block(switcher,rotten,0,.28,.13,.19,.07,.07);

  // Cabinet mouldings, copper contacts, inspection plates and insulated feed on the rear wall.
  for(const y of [.09,.19,.94,1.02])block(regulator,walnut,0,y,0,1.62,.065,.93);
  for(const x of [-.67,-.34,0,.34,.67])block(regulator,walnut,x,.56,.45,.06,.73,.067);
  for(const x of [-.5,.5]){
    for(const y of [.31,.81])cylinder(regulator,brass,x,y,.482,.033,.026,'z',6);
    cylinder(regulator,brass,x,1.49,-.18,.072,.73,'y');
    for(let i=0;i<5;i++)cylinder(regulator,iron,x,1.58+i*.06,-.18,.114,.028,'y');
  }
  for(const x of [-1.23,-1.11])cylinder(root,brass,x,2.73,-2.49,.024,2.91,'y');
  for(const y of [1.5,2.32,3.12,4.12])block(root,iron,-1.17,y,-2.49,.26,.055,.095);
  const surfaces=[stone,mortar,rotten,beam,plank,iron,slate,cloth,glass,lime,amber,dark,brass,ashlar,calcare,walnut,iron,iron,brass,iron,calcare,cleanWood,iron];
  const shell=new T.Group();root.add(shell);
  for(const [m,arr] of batches){const mesh=new T.InstancedMesh(unit,m,arr.length);mesh.name='Mulino · struttura '+m.id;for(let i=0;i<arr.length;i++){mesh.setMatrixAt(i,arr[i].mx);mesh.setColorAt(i,new T.Color().setScalar(arr[i].tint));}mesh.computeBoundingSphere();mesh.receiveShadow=mode==='pc';shell.add(mesh);}
  // Blender 4.3 corner attributes: position and metric UV in mm, linear illumination in percent.
  const detailed=new T.Group(), distant=new T.Group();root.add(detailed,distant);
  detailed.visible=distant.visible=false;
  for(const [x,y,z,w,h,d,m,tilt] of [[0,2.72,0,6.24,5.46,5.44,stone,0],[0,6.235,-1.55,6.9,.2,3.54,slate,-slope],[0,6.235,1.55,6.9,.2,3.54,slate,slope]])block(distant,m,x,y,z,w,h,d,tilt);
  const lamps=new T.Group();detailed.add(lamps);
  const fires=[];let flameTime=0;
  if(lanternAsset){
    const waxFire=new T.LatheGeometry([[0,0],[.014,.009],[.019,.026],[.014,.049],[.007,.066],[0,.094]].map(([r,h])=>new T.Vector2(r,h)),12);
    const fireMat=new T.MeshBasicMaterial({color:0xffac41,transparent:true,opacity:.76,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});
    const heartMat=new T.MeshBasicMaterial({color:0xfff3bd,toneMapped:false});
    const haloData=new Uint8Array(64*64*4);
    for(let i=0;i<4096;i++){
      const d=Math.hypot(i%64-31.5,(i>>6)-31.5)/32;
      haloData.set([255,158,59,Math.round(165*Math.max(0,1-d)**3)],i*4);
    }
    const haloMap=new T.DataTexture(haloData,64,64);haloMap.needsUpdate=true;haloMap.magFilter=T.LinearFilter;
    const haloMat=new T.SpriteMaterial({map:haloMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
    const model=lanternAsset.clone(true),bounds=new T.Box3().setFromObject(model);
    const scale=.48/bounds.getSize(new T.Vector3()).y;
    model.scale.multiplyScalar(scale);model.position.sub(bounds.getCenter(new T.Vector3()).multiplyScalar(scale));
    for(const xyz of [[-1.6,2.28,-.48],[-.62,2.28,1.55],[2.65,4.87,-1.04],[-1.39,4.92,-1.22],[.22,4.97,1.58],[-3.64,2.55,-.58],[2.11,3.04,-3.32]]){
      const holder=new T.Group();holder.position.set(...xyz);lamps.add(holder);holder.add(model.clone(true));
      const flame=new T.Mesh(waxFire,fireMat);flame.name='Fiamma';flame.position.y=-.042;holder.add(flame);
      const heart=new T.Mesh(waxFire,heartMat);heart.scale.set(.62,.67,.62);flame.add(heart);
      const halo=new T.Sprite(haloMat);halo.position.y=.044;flame.add(halo);
      const light=new T.PointLight(0xffad59,0,3.45,2);holder.add(light);
      fires.push({flame,light,halo,phase:fires.length*4.73});
    }
  }
  let ready=false;
  const baked=import('./devlan-mulino-bake.mjs?v=245').then(async({default:packed})=>{
    const stream=new Blob([Uint8Array.from(atob(packed),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'));
    const data=await new Response(stream).json();
    for(const [id,arr] of Object.entries(data)){
      const pos=[],uv=[],color=[],idx=[];let first=0;
      for(let j=0;j<arr.length;){
        if(arr[j]===null){for(let k=first+2;k<pos.length/3;k++)idx.push(first,k-1,k);first=pos.length/3;j++;continue;}
        pos.push(arr[j]/1000,arr[j+1]/1000,arr[j+2]/1000);const tile=[1.36,2.4,1.4,1.8,1.52,.68,1.75,1,1,2.95,1,1,.62,2.65,1.41,1.32][id]||1;
        uv.push(arr[j+3]/(1000*tile),arr[j+4]/(1000*tile));
        color.push(arr[j+5]/100,arr[j+6]/100,arr[j+7]/100);j+=8;
      }
      const geo=new T.BufferGeometry();geo.setIndex(idx);
      for(const [key,values,size] of [['position',pos,3],['uv',uv,2],['color',color,3]])geo.setAttribute(key,new T.Float32BufferAttribute(values,size));
      geo.computeVertexNormals();geo.computeBoundingSphere();
      const source=surfaces[id],m=source.clone();m.vertexColors=true;
      // Preserve baked lamp spill in the unlit portions of the DevLAN grid.
      const light=new T.Float32BufferAttribute(color.map((v,i)=>Math.max(0,v-.58)*[.055,.046,.039][i%3]),3);
      geo.setAttribute('millLight',light);
      m.onBeforeCompile=shader=>{
        shader.vertexShader='attribute vec3 millLight; varying vec3 vMillLight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMillLight=millLight;');
        shader.fragmentShader='varying vec3 vMillLight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vMillLight;');
      };m.needsUpdate=true;
      m.customProgramCacheKey=()=> 'mill-baked-245-'+id;
      bind(source,m);
      const obj=new T.Mesh(geo,m);obj.name='DevLAN · Blender '+id;obj.receiveShadow=!low;const parent=({16:gearA,17:gearB,18:repairedGear,19:gearC,21:sparePaddles,22:sparePaddles})[id]||detailed;
      parent.add(obj);if(id==='18')spareGear.add(obj.clone());
    }
    level=-1;ready=true;return true;
  }).catch(e=>{console.warn('Mulino LOD fallback',e);return false;});
  // Consolidate rigid moving parts as well as static masonry. Each repairable
  // assembly stays separate so its visibility, picking and animation still work.
  function batchBlocks(group,deep=false){
    const records=new Map(),inv=new T.Matrix4();group.updateWorldMatrix(true,true);inv.copy(group.matrixWorld).invert();
    const consider=o=>{if(!o.isMesh||o.geometry!==unit||o.isInstancedMesh)return;let a=records.get(o.material);if(!a)records.set(o.material,a=[]);a.push([o,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)]);};
    if(deep)group.traverse(consider);else group.children.forEach(consider);
    for(const [m,a] of records){if(a.length<2)continue;const mesh=new T.InstancedMesh(unit,m,a.length);a.forEach(([o,mx],i)=>{mesh.setMatrixAt(i,mx);o.removeFromParent();});mesh.computeBoundingSphere();mesh.receiveShadow=mode==='pc';group.add(mesh);}
  }
  batchBlocks(wheel);batchBlocks(intactPaddles,true);batchBlocks(brokenPaddles,true);newPaddles.forEach(o=>batchBlocks(o,true));
  for(const g of [door,sluice,gate,driftwood,lever,handle,gearA,gearB,repairedGear,gearC,sparePaddles,shelf,spareGear,regulator,dial,needle,switcher])batchBlocks(g);
  // DevLAN water particles: downstream advection, wheel impact and surface foam.
  const droplets=new T.InstancedMesh(new T.SphereGeometry(.038,6,4),mat(0xa2c3c4,.38,.04,{transparent:true,opacity:.6}),low?48:96);root.add(droplets);droplets.visible=false;droplets.frustumCulled=false;
  const foam=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xb4c9c4,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}),low?24:48);root.add(foam);foam.frustumCulled=false;foam.visible=false;
  let flowClock=0;
  const aimRay=new T.Raycaster(), aimBox=new T.Box3(), hitPoint=new T.Vector3(), world=new T.Vector3();
  function target(controller){
    const {x,y,z}=rig.position;if(y<-.3||Math.hypot(x-MILL_ORIGIN.x,MILL_ORIGIN.z-z)>8)return null;
    const view=controller||getCamera();view.updateWorldMatrix(true,false);if(controller)aimRay.setFromXRController(view);else aimRay.setFromCamera(getAim(),view);
    const candidates=[],inside=millInside(x,z);
    function add(object,label,action,range=2.6,padding=.12){
      object.updateWorldMatrix(true,true);aimBox.setFromObject(object).expandByScalar(padding);if(aimBox.isEmpty())return;
      const hit=aimRay.ray.intersectBox(aimBox,hitPoint);if(!hit)return;
      const d=hit.distanceTo(aimRay.ray.origin);if(d>range)return;
      aimBox.getCenter(world);if(Math.abs(world.y-(y+1.3))>2.3)return;
      candidates.push({d,object,label,action,range,hitPadding:padding,yellow:true,showRay:true});
    }
    const change=(fn,cue='click')=>()=>{fn();onCue(cue);};
    if(inside&&y<1.6&&!s.paddleFound&&!s.paddleFixed)add(sparePaddles,'Raccogli le pale di ricambio',change(()=>{s.paddleFound=true;sparePaddles.visible=false;}));
    if(!inside&&!s.paddleFixed&&y<1.0)add(wheel,s.paddleFound?'Monta le due pale sulla ruota':'Due pale spezzate — cerca i ricambi nel mulino',s.paddleFound?change(()=>{s.paddleFixed=true;brokenPaddles.visible=false;newPaddles.forEach(o=>o.visible=true);},'touch'):null,3.8,.14);
    if(inside&&!s.gearFound&&y<1.45)add(spareGear,'Raccogli l’ingranaggio di ricambio',change(()=>{s.gearFound=true;spareGear.visible=false;}));
    if(inside&&!s.gearFixed&&y<1.45)add(gearB,s.gearFound?'Sostituisci l’ingranaggio rotto':'Ingranaggio rotto — cerca il ricambio accanto alle botti',s.gearFound?change(()=>{s.gearFixed=true;gearB.visible=false;repairedGear.visible=true;},'drop'):null,2.7,.15);
    if(!inside&&!s.cleared&&y<1)add(driftwood,hasShovel()?'Libera il canale con la pala':'Fango e rami — serve la pala del capanno',hasShovel()?change(()=>{s.cleared=true;driftwood.visible=false;},'drop'):null,2.8,.20);
    if(!inside&&y<1)add(lever,s.sluiceOpen?'Paratoia aperta':!s.cleared?'Libera prima il canale':!s.paddleFixed||!s.gearFixed?'Ripara la ruota e gli ingranaggi prima di aprire la paratoia':'Apri la paratoia',!s.sluiceOpen&&s.cleared&&s.paddleFixed&&s.gearFixed?change(()=>{s.sluiceOpen=true;},'drop'):null,2.6,.20);
    if(inside&&y>2.1)add(regulator,s.activated?'Macchina del tempo abilitata':!millPowered(s)?'Macchina del tempo bloccata — riattiva il mulino':!millCanActivate(s)?'Regolatore in carica…':'Abilita la macchina del tempo',!s.activated&&millCanActivate(s)?change(()=>{s.activated=true;},'light'):null,2.75,.10);
    candidates.sort((a,b)=>a.d-b.d);return candidates[0]||null;
  }
  let phase=0, speed=0;
  const props=root.children.filter(o=>![shell,detailed,distant,wheel,droplets,facade].includes(o)).map(o=>[o,o.layers.mask]);
  let level=-1;
  function update(time,dt){
    const dist=Math.hypot(rig.position.x-MILL_ORIGIN.x,rig.position.z-MILL_ORIGIN.z);
    const next=dist>(low?30:40)?2:dist>(low?13:19)?1:0;
    flameTime+=Math.min(.08,dt);
    for(const {flame,light,halo,phase} of fires){
      if(next!==0){light.intensity=0;continue;}
      const t=flameTime+phase,f=.55*Math.sin(8.7*t)+.28*Math.sin(17.2*t)+.17*Math.sin(31.3*t);
      flame.scale.set(1-.06*f,1+.17*f,1-.06*f);
      flame.rotation.z=.115*Math.sin(5.3*t)+.069*f;
      flame.rotation.x=.066*Math.cos(8.1*t);
      halo.scale.setScalar(.59+.045*f);
      light.intensity=(1.68+.105*f)*clamp((11-dist)/4,0,1);
    }
    lamps.visible=next===0;distant.visible=next===2;detailed.visible=ready&&next!==2;shell.visible=!distant.visible&&!detailed.visible;
    if(next!==level){for(const [obj] of props){
      if(obj===sign||obj===door||obj===sluice||obj===lever||obj===driftwood||obj.geometry?.type==='ShapeGeometry')continue;
      obj.traverse(o=>{if(o.isMesh)o.layers.mask=next===0?1:0;});
    }level=next;}

    const powered=millPowered(s);millAdvance(s,dt);speed=T.MathUtils.lerp(speed,powered?.58:0,1-Math.exp(-dt*1.3));phase+=dt*speed;
    wheel.rotation.z=phase;gearA.rotation.z=phase;repairedGear.rotation.z=-phase*26/18+Math.PI/18;gearC.rotation.z=phase*26/12+Math.PI/12;
    gate.position.y=T.MathUtils.lerp(gate.position.y,s.sluiceOpen?1.12:0,1-Math.exp(-dt*1.5));handle.rotation.z=T.MathUtils.lerp(handle.rotation.z,s.sluiceOpen?.48:-.42,1-Math.exp(-dt*2));
    needle.rotation.z=2.33-4.66*s.charge;glow.emissiveIntensity=s.activated?1.85:millCanActivate(s)?.9:.12+.45*s.charge;
    const near=rig.position.y>-.3&&Math.hypot(rig.position.x-MILL_ORIGIN.x,rig.position.z-MILL_ORIGIN.z)<24;
    root.visible=rig.position.y>-.3;
    const flow=s.sluiceOpen&&s.cleared?1:.18;
    flowClock+=Math.min(.08,Math.max(0,dt))*flow;
    droplets.visible=near&&speed>.03;foam.visible=near;
    if(foam.visible){for(let i=0;i<foam.count;i++){
      const p=(flowClock*.34+i*.61803398875)%1;
      const x=-3.6+p*6.4,z=-4.76+Math.sin(i*12.9898)*.62+Math.sin(p*8+i)*.07;
      tmp.position.set(x,-.139,z);tmp.rotation.set(-Math.PI/2,0,Math.sin(i)*.22);
      const wake=1+Math.max(0,1-Math.abs(x+.65)/1.5)*speed;
      tmp.scale.set((.12+.11*(i%4))*wake,.025+.018*(i%3),1);tmp.updateMatrix();foam.setMatrixAt(i,tmp.matrix);
    }foam.instanceMatrix.needsUpdate=true;}
    if(droplets.visible){for(let i=0;i<droplets.count;i++){
      const p=(flowClock*1.7+i*.61803398875)%1;
      const blade=phase+Math.PI*2*(i%12)/12;
      const impact=Math.max(0,-Math.cos(blade));
      const vx=.65+.65*impact+(i%5)*.11,vy=.8+impact*.95+(i%7)*.09,t=p*.55;
      tmp.position.set(-.65-.22+vx*t,-.13+Math.max(0,vy*t-4.9*t*t),-4.76+Math.sin(i*7.31)*.44+Math.sin(i)*t*.25);
      tmp.rotation.set(0,0,0);tmp.scale.setScalar((.35+.55*impact)*(1-p*.65));tmp.updateMatrix();droplets.setMatrixAt(i,tmp.matrix);
    }droplets.instanceMatrix.needsUpdate=true;}
  }
  function restore(value){
    const v=value||{};Object.assign(s,millState());
    for(const k of ['paddleFound','paddleFixed','gearFound','gearFixed','cleared','sluiceOpen','activated'])s[k]=v[k]===true;
    if(s.paddleFixed)s.paddleFound=true;if(s.gearFixed)s.gearFound=true;
    if(!s.paddleFixed||!s.gearFixed||!s.cleared)s.sluiceOpen=false;
    s.charge=millPowered(s)&&Number.isFinite(v.charge)?clamp(v.charge,0,1):0;
    if(!millCanActivate(s))s.activated=false;
    sparePaddles.visible=!s.paddleFound;brokenPaddles.visible=!s.paddleFixed;newPaddles.forEach(o=>o.visible=s.paddleFixed);
    spareGear.visible=!s.gearFound;gearB.visible=!s.gearFixed;repairedGear.visible=s.gearFixed;driftwood.visible=!s.cleared;
    gate.position.y=s.sluiceOpen?1.12:0;handle.rotation.z=s.sluiceOpen?.48:-.42;speed=0;phase=0;
  }
  function recover(){
    const p=rig.position;
    if(p.y<-.3||Math.abs(p.x-MILL_ORIGIN.x)>W+.39||Math.abs(p.z-MILL_ORIGIN.z)>D+.4||!millBlocked(p.x,p.z,p.y))return;
    p.set(MILL_ORIGIN.x-.55,p.y>1.55?MILL_LEVEL:.12,MILL_ORIGIN.z);
  }
  return {root,baked,recover,state:s,target,update,blocked:millBlocked,floor:millFloor,inside:millInside,snapshot:()=>({...s}),restore,canActivateTimeMachine:()=>millCanActivate(s),isTimeMachineEnabled:()=>s.activated};
}
