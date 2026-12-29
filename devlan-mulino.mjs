import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {projectBox} from './surfaces.mjs?v=323';
import {activation,atDial} from './attivazione323.mjs?v=323.2';
import {loadCaretakerTexture} from './devlan-caretaker-quality.mjs?v=259';
import {bindNightlow} from './devlan-nightlow.mjs?v=307';
import {applyMaterialRelief} from './devlan-relief.mjs?v=259';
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
const bearingOffset=660; // millimetres towards the outer bank
export function millBlocked(x,z,y){
  const [a,b]=xy(x,z);if(y<-.3)return false;
  if(y<1.85&&Math.abs(a+.65)<.825+P&&Math.abs(b+5.64+bearingOffset/1000)<.29+P)return true;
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
  const low=mode!=='pc', s=millState();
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
    if(src.startsWith('nightlow/')){
      bindNightlow(T,loadCaretakerTexture,m,src.slice(9),low?2:6,depth,true);
      return;
    }
    const read=suffix=>new Promise(resolve=>loadCaretakerTexture(T,'assets/devlan-materials/'+src.replace('.',suffix+'.'),resolve,low?2:6,{data:!!suffix}));
    Promise.all([read(''),read('-normal'),read('-rough')]).then(([color,normal,rough])=>{
      if(!color)return;
      m.map=color;m.normalMap=normal;m.roughnessMap=rough;
      m.normalScale.setScalar(Math.min(.86,depth*16));
      if(m.emissive.getHex()!==0)m.emissiveMap=color;
      if(!low&&normal&&!metalSurface(m))applyMaterialRelief(m,{strength:depth*.26,chunks:T.ShaderChunk});
      m.needsUpdate=true;
    });
  }
  function metalSurface(m){return m.metalness>.3;}
  const stone=surface(0xe0dace,'pietra_muschio.webp',0,.055), mortar=surface(0xb1aaa0,'muro_scrostato.webp');
  const rotten=surface(0xb59a78,'legno_vecchio.webp',0,.045), beam=surface(0xe5cba7,'nightlow/exp-oak',0,.027);
  const plank=surface(0xc9ac83,'pavimento_usurato.webp'), iron=surface(0xb7b2aa,'nightlow/maze-aged-iron',.49,.018);
  const brass=surface(0xffdfae,'nightlow/ch2-antique-brass',.59), dark=mat(0x243829,.94);
  const slate=surface(0x88868a,'tegole_v8.webp',0,.044), moss=mat(0x414d32,.99);
  const cleanWood=surface(0xffe6c6,'nightlow/exp-oak',0,.019);
  const glass=mat(0x52686a,.3,.2,{transparent:true,opacity:.32,side:T.DoubleSide}), glow=new T.ShaderMaterial({
    uniforms:{power:{value:0}},toneMapped:false,
    vertexShader:`varying vec3 N,V;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        N=normalMatrix*normal;V=-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`varying vec3 N,V;uniform float power;
      void main(){
        vec3 n=normalize(N);
        float face=clamp(dot(n,normalize(V)),0.,1.);
        float edge=smoothstep(.35,.91,face);
        float gleam=pow(max(0.,dot(n,normalize(vec3(-.29,.35,.92)))),95.);
        vec3 glass=vec3(.001,.022,.009)+vec3(.021,.11,.056)*gleam;
        vec3 light=mix(vec3(.001,.052,.014),vec3(.008,.53,.105),edge);
        light+=vec3(.095,.33,.13)*pow(face,17.)+vec3(.13,.21,.13)*gleam;
        gl_FragColor=vec4(mix(glass,light,power),1.);
        #include <colorspace_fragment>
      }`
  });
  const unit=new T.BoxGeometry(1,1,1), tmp=new T.Object3D();
  // Batch non-interactive blocks into InstancedMeshes, preserving single draw calls per material.
  const batches=new Map();
  function block(parent,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){const mesh=new T.Mesh(unit,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.set(rx,ry,rz);mesh.receiveShadow=mode==='pc';parent.add(mesh);return mesh;}
  function staticBlock(m,x,y,z,w,h,d,rx=0,ry=0,rz=0,tint=1){let arr=batches.get(m);if(!arr)batches.set(m,arr=[]);tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();arr.push({mx:tmp.matrix.clone(),tint});}
  function cylinder(parent,m,x,y,z,r,h,axis='z',segments=low?16:32){const mesh=new T.Mesh(new T.CylinderGeometry(r,r,h,segments),m);mesh.position.set(x,y,z);if(axis==='z')mesh.rotation.x=Math.PI/2;if(axis==='x')mesh.rotation.z=Math.PI/2;parent.add(mesh);return mesh;}
  const ringGeometries=new Map();
  function ring(parent,m,x,y,z,r,tube=.055){const key=r+':'+tube;let geo=ringGeometries.get(key);if(!geo){geo=new T.TorusGeometry(r,tube,low?5:8,low?32:56);ringGeometries.set(key,geo);}const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}

  const slope=.64,facade=new T.Group();root.add(facade);
  const lime=surface(0xd0cec1,'intonaco_umido.webp'),amber=mat(0xe4aa67,.4,0,{emissive:0xffae57,emissiveIntensity:1.55});
  const ashlar=surface(0xb7bbb4,'conci-220.webp'),calcare=surface(0xb8b7ab,'calcare-220.webp'),walnut=surface(0xc9a983,'noce-220.webp');
  const cloth=surface(0xb9ae98,'nightlow/bed-linen',0,.006);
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
  // Unwrap in local metres before merging. Each side samples a different strip.
  const gateWood=surface(0xbfa382,'legno_porta_verticale.webp',0,.032);
  const boards=Array.from({length:7},(_,i)=>{
    const z=-(i+.5)*.235;
    const board=new T.BoxGeometry(.11,2,.227).translate(0,1,z);
    return projectBox(board,.11,2,.227,0,0,0,2,'v');
  });
  const leaf=new T.Mesh(mergeGeometries(boards),gateWood);
  leaf.receiveShadow=mode==='pc';door.add(leaf);
  boards.forEach(g=>g.dispose());
  for(const y of [.35,1.65])block(door,iron,.076,y,-.82,.035,.075,1.65);
  const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=192;
  const signTexture=new T.CanvasTexture(signCanvas);signTexture.colorSpace=T.SRGBColorSpace;
  function drawSign(){const c=signCanvas.getContext('2d');const en=document.documentElement.lang==='en';
    c.fillStyle='#33271e';c.fillRect(0,0,512,192);c.strokeStyle='#9f8050';c.lineWidth=7;c.strokeRect(12,12,488,168);
    c.fillStyle='#c8ad76';c.textAlign='center';c.font='bold 43px Georgia';c.fillText(en?'THE OLD MILL':'IL VECCHIO MULINO',256,78,465);c.font='29px Georgia';c.fillText(en?'Chronometric works':'Officina cronomeccanica',256,140,455);signTexture.needsUpdate=true;}
  drawSign();window.addEventListener('villa-language',drawSign);
  const sign=new T.Mesh(new T.PlaneGeometry(1.48,.555),mat(0xffffff,.88,0,{map:signTexture}));sign.position.set(-W-.352,2.83,.66);sign.rotation.y=-Math.PI/2;sign.scale.x=-1;root.add(sign);
  // Wheel plane XY; water at y=-.145. Radius 1.95m and axle pointing into the mill.
  const wheel=new T.Group();wheel.name='Ruota a pale del ruscello';wheel.position.set(-.65,1.78,-4.95);root.add(wheel);
  for(const z of [-.45,.45]){ring(wheel,rotten,0,0,z,1.74,.105);ring(wheel,iron,0,0,z,1.88,.040);for(let i=0;i<8;i++){const a=i*Math.PI/4;block(wheel,beam,Math.sin(a)*.88,Math.cos(a)*.88,z,.14,1.76,.15,0,0,-a);}}
  cylinder(wheel,iron,0,0,0,.25,1.20,'z');cylinder(root,iron,-.65,1.78,-3.48,.11,2.8,'z');
  const intactPaddles=new T.Group();wheel.add(intactPaddles);
  function paddle(i,m,parent=wheel){const a=i*Math.PI/6;const g=new T.Group();g.rotation.z=-a;parent.add(g);block(g,m,0,1.86,0,.36,.24,.94);block(g,beam,0,1.68,0,.09,.19,.94);return g;}
  for(let i=0;i<12;i++)if(i!==2&&i!==8)paddle(i,rotten,intactPaddles);
  const brokenPaddles=new T.Group();wheel.add(brokenPaddles);
  for(const i of [2,8]){const a=i*Math.PI/6;const g=new T.Group();g.rotation.z=-a;brokenPaddles.add(g);block(g,rotten,-.11,1.80,-.28,.14,.18,.32,0,.21,.20);block(g,rotten,.12,1.76,.26,.12,.12,.34,.15,0,-.35);}
  const newPaddles=[paddle(2,cleanWood),paddle(8,cleanWood)];newPaddles.forEach(o=>o.visible=false);
  // Jam the beam between the rim and the stationary axle support, clear of the spokes.
  const driftwood=new T.Group();driftwood.name='Trave incastrata fra le pale';root.add(driftwood);
  const tip=new T.Vector3(-4.11,-.11,-4.65),heel=new T.Vector3(-1.59,.94,-5.15);
  const along=heel.clone().sub(tip),span=along.length();
  driftwood.position.lerpVectors(tip,heel,.5);
  driftwood.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),along.normalize());
  const pine=surface(0xffe6bc,'nightlow/exp-oak',0,.032);
  pine.emissive.setHex(0xdeae76);
  block(driftwood,pine,0,0,0,span,.245,.225);
  const fresh=mat(0xffd692,.91,0,{emissive:0x67411e});
  for(const k of [-1,1]){
    block(driftwood,fresh,k*span/2,0,0,.009,.237,.217);
    block(driftwood,iron,k*(span/2-.23),0,0,.064,.26,.24)
  }
  const jamRay=new T.Ray(),jamInverse=new T.Matrix4(),jamBounds=new T.Box3(
    new T.Vector3(-span/2-.08,-.21,-.205),new T.Vector3(span/2+.08,.21,.205));
  const lever=new T.Group();lever.position.set(-3.49,.72,-2.62);root.add(lever);
  block(lever,stone,0,-.418,0,.41,.602,.43);
  for(const [h,w] of [[-.61,.51],[-.152,.455],[-.094,.496]])block(lever,iron,0,h,0,w,.054,w);
  for(const d of [-1,1]){
    block(lever,iron,0,.043,d*.088,.147,.219,.041);
    cylinder(lever,iron,0,.15,d*.088,.074,.042);
    cylinder(lever,brass,0,.15,d*.122,.043,.033,'z',8);
    for(const e of [-1,1])cylinder(lever,brass,e*.166,-.05,d*.166,.022,.032,'y',6)
  }
  cylinder(lever,iron,0,.15,0,.028,.25);
  const handle=new T.Group();lever.add(handle);handle.position.y=.15;
  cylinder(handle,iron,0,.241,0,.032,.491,'y');
  for(const y of [.041,.087,.45])cylinder(handle,brass,0,y,0,.045,.026,'y');
  cylinder(handle,walnut,0,.504,0,.049,.364,'x');
  for(const d of [-1,1])cylinder(handle,brass,d*.173,.504,0,.056,.031,'x');
  handle.rotation.z=-.42;

  // Machined tooth profile, bronze collars, keyed hubs and six bolted spokes.
  function cog(parent,r,teeth){
    const g=new T.Group();g.name='Trasmissione '+teeth;parent.add(g);return g;
  }
  const gearA=cog(root,.76,26,iron);gearA.position.set(-.65,1.78,-2.14);
  const gearB=cog(root,.526,18,iron,[2,3,4,10,11]);gearB.position.set(.65,1.78,-2.14);gearB.rotation.z=Math.PI/18;
  const repairedGear=cog(root,.526,18,brass);repairedGear.position.copy(gearB.position);repairedGear.visible=false;
  const gearC=cog(root,.35,12,iron);gearC.position.set(.65,.88,-2.14);
  const sparePaddles=new T.Group();sparePaddles.position.set(-2.51,.984,1.98);root.add(sparePaddles);
  const shelf=new T.Group();shelf.position.set(-2.70,1.42,-.97);root.add(shelf);
  block(shelf,beam,-.23,.29,0,.14,.67,.24);cylinder(shelf,iron,.21,.30,0,.072,.94,'x');
  const spareGear=cog(root,.526,18,brass);spareGear.position.set(-2.05,1.72,-.97);spareGear.rotation.y=Math.PI/2;
  for(let d of [-1,1]){
    ring(spareGear,iron,0,0,d*.074,.342,.017);
    ring(spareGear,brass,0,0,d*.087,.129,.012);
  }
  // Energy regulator in the loft. A locked power coupling for the future time-travel machine.
  const regulator=new T.Group();regulator.name='Regolatore cronomeccanico';regulator.position.set(-1.83,MILL_LEVEL,-2.02);root.add(regulator);
  const regulatorFallback=new T.Group();regulator.add(regulatorFallback);
  block(regulatorFallback,beam,0,.52,0,1.52,1.03,.86);block(regulatorFallback,iron,0,1.06,0,1.61,.12,.95);block(regulatorFallback,brass,0,1.32,-.05,1.32,.42,.64);
  const dial=new T.Group();dial.position.set(0,1.54,.30);regulator.add(dial);const dialFallback=new T.Group();dial.add(dialFallback);cylinder(dialFallback,brass,0,0,0,.41,.13,'z');cylinder(dialFallback,dark,0,0,.075,.35,.035,'z');ring(dialFallback,brass,0,0,.105,.35,.022);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;block(dialFallback,brass,Math.sin(a)*.295,Math.cos(a)*.295,.105,.026,.07,.02,0,0,-a);}
  for(let i=0;i<60;i++)if(i%5){
    const a=i*Math.PI/30;block(dialFallback,brass,Math.sin(a)*.316,Math.cos(a)*.316,.099,.006,.025,.009,0,0,-a);
  }
  ring(dialFallback,brass,0,0,.098,.246,.004);
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4;cylinder(dialFallback,iron,.382*Math.sin(a),.382*Math.cos(a),.069,.013,.017,'z',6);
  }
  const needle=new T.Group();dial.add(needle);const needleFallback=new T.Group();needle.add(needleFallback);block(needleFallback,brass,0,.12,.14,.022,.26,.035);cylinder(dialFallback,brass,0,0,.16,.055,.05,'z');
  // Light spills from the glass onto the selector and the walnut case.
  const ledLight=new T.PointLight(0x10ff58,0,1.05,2);
  ledLight.position.set(.51,1.39,.54);
  regulator.add(ledLight);
  // Bake the LED spill into the stationary chronometer meshes once, in regulator space.
  const ledBake=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,
    blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  function bakeLight(mesh,offset){
    const src=mesh.geometry,positions=src.attributes.position,normals=src.attributes.normal;
    const c=new Float32Array(positions.count*3),v=new T.Vector3(),n=new T.Vector3();
    const weights=new Float32Array(positions.count);
    for(let i=0;i<positions.count;i++){
      v.fromBufferAttribute(positions,i).add(offset).sub(ledLight.position);
      const d=v.length(),facing=Math.max(0,-v.normalize().dot(n.fromBufferAttribute(normals,i)));
      const a=weights[i]=Math.max(0,1-d/.62)**2*(.32+1.9*facing);
      c[3*i]=.014*a;c[3*i+1]=a;c[3*i+2]=.23*a;
    }
    const idx=src.index.array,lit=[];
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i],b=idx[i+1],d=idx[i+2];
      if(weights[a]+weights[b]+weights[d]>.012)lit.push(a,b,d);
    }
    if(!lit.length)return;
    const g=new T.BufferGeometry();g.setAttribute('position',positions);
    g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(lit);
    mesh.add(new T.Mesh(g,ledBake));
  }
  const lens=document.createElement('canvas');lens.width=lens.height=128;
  const lc=lens.getContext('2d'),halo=lc.createRadialGradient(64,64,0,64,64,64);
  for(const [u,color] of [[0,'#08ff4288'],[.22,'#07ff40ab'],[.35,'#03ff3380'],[.58,'#00ff392e'],[1,'#00ff3500']])halo.addColorStop(u,color);
  lc.fillStyle=halo;lc.fillRect(0,0,128,128);
  const lensMap=new T.CanvasTexture(lens);lensMap.colorSpace=T.SRGBColorSpace;
  const bloom=new T.Sprite(new T.SpriteMaterial({map:lensMap,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
  bloom.position.set(.51,1.39,.443);bloom.scale.setScalar(.54);regulator.add(bloom);
  const smokeCanvas=document.createElement('canvas');
  smokeCanvas.width=smokeCanvas.height=96;
  const smokeCtx=smokeCanvas.getContext('2d');
  for(let i=0;i<32;i++){
    const a=2.4*i,r=21*Math.sqrt(i/32),x=48+r*Math.cos(a),y=48+r*Math.sin(a);
    const g=smokeCtx.createRadialGradient(x,y,0,x,y,14+9*Math.sin(i*.72)**2);
    g.addColorStop(0,'rgba(255,255,255,.25)');g.addColorStop(1,'rgba(255,255,255,0)');
    smokeCtx.fillStyle=g;smokeCtx.fillRect(0,0,96,96);
  }
  const smokeMap=new T.CanvasTexture(smokeCanvas);
  const smoke=Array.from({length:9},()=>{
    const sprite=new T.Sprite(new T.SpriteMaterial({map:smokeMap,color:0x42ff88,transparent:true,depthWrite:false,toneMapped:false}));
    sprite.visible=false;regulator.add(sprite);return sprite;
  });
  // One ribbon per winding, with a thin electric core and a soft blue fringe.
  const windings=[-1,1].map(side=>{
    const geo=new T.BufferGeometry(),count=144,indices=[];
    const position=new T.BufferAttribute(new Float32Array((count+1)*6),3);
    const uv=new T.BufferAttribute(new Float32Array((count+1)*4),2);
    for(let i=0;i<=count;i++){
      const k=i*2;
      uv.setXY(k,-1,i/count);uv.setXY(k+1,1,i/count);
      if(i<count)indices.push(k,k+1,k+2,k+2,k+1,k+3);
    }
    geo.setIndex(indices);geo.setAttribute('position',position);geo.setAttribute('uv',uv);
    const mat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
      uniforms:{power:{value:0}},
      vertexShader:`varying vec2 arcUV;
        void main(){arcUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 arcUV;uniform float power;
        void main(){
          float d=abs(arcUV.x),core=1.-smoothstep(.04,.23,d);
          float fade=smoothstep(0.,.055,min(arcUV.y,1.-arcUV.y));
          vec3 blue=mix(vec3(.015,.083,.82),vec3(.13,.53,1.),core);
          gl_FragColor=vec4(blue,power*fade*(.75*core+.25*pow(1.-d,2.)));
          #include <colorspace_fragment>
        }`
    });
    const arc=new T.Mesh(geo,mat);arc.visible=false;arc.frustumCulled=false;
    arc.position.set(side*.585,1.5,-.155);regulator.add(arc);
    // A broad zigzag and two fine branches outside each porcelain insulator.
    const bolts=[];
    function bolt(points,width){
      const shape=new T.BufferGeometry(),verts=[],tex=[],faces=[];
      for(let j=0;j<points.length;j++){
        const [x,y]=points[j],k=2*j;
        const w=j===0||j===points.length-1?.001:width;
        verts.push(side*x-w,y,.132,side*x+w,y,.132);
        tex.push(-1,j/(points.length-1),1,j/(points.length-1));
        if(j)faces.push(k-2,k-1,k,k,k-1,k+1);
      }
      shape.setIndex(faces);shape.setAttribute('position',new T.Float32BufferAttribute(verts,3));
      shape.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
      const spark=new T.Mesh(shape,mat.clone());
      spark.material.fragmentShader=spark.material.fragmentShader.replace('smoothstep(.04,.23,d)','smoothstep(.11,.46,d)').replace('vec3(.13,.53,1.)','vec3(.055,.34,1.)');
      spark.material.forceSinglePass=true;
      arc.add(spark);bolts.push({spark,initial:verts});
    }
    bolt([[0,.39],[.105,.438],[.089,.384],[.206,.426],[.124,.277],[.214,.31],[.128,.162],[.191,.191],[.085,.024],[.018,0]],.031);
    bolt([[.151,.322],[.238,.372],[.216,.324],[.29,.35]],.014);
    bolt([[.149,.199],[.231,.232],[.21,.17],[.275,.111]],.013);
    return {arc,side,position,count,bolts};
  });
  function coilEffect(age){
    for(const {arc,side,position,count,bolts} of windings){
      const t=age-.17-(side>0?.11:0);
      arc.visible=t>0&&t<3.65;
      if(!arc.visible)continue;
      arc.material.uniforms.power.value=clamp(Math.min(t*5,(3.65-t)*2),0,1)*(.89+.07*Math.sin(t*21+side));
      const tick=Math.floor(t*13);
      for(const {spark,initial} of bolts){
        spark.material.uniforms.power.value=arc.material.uniforms.power.value;
        const pos=spark.geometry.attributes.position;
        for(let k=2;k<pos.count-2;k+=2){
          const dx=.009*Math.sin(k*17+side*tick*7.7);
          pos.setX(k,initial[k*3]+dx);pos.setX(k+1,initial[k*3+3]+dx);
        }
        pos.needsUpdate=true;
      }
      arc.material.uniforms.power.value*=.55;
      for(let i=0;i<=count;i++){
        const u=i/count,a=side*(u*20.8-t*5.7);
        const noise=Math.sin(i*47.13+tick*3.1+side)*Math.cos(i*13.9-tick);
        const radius=.133+.016*noise-.108*clamp((u-.69)/.31,0,1);
        const x=radius*Math.cos(a),z=radius*Math.sin(a);
        const y=.44*u+.018*noise+.008*Math.sin(i*3.56+tick);
        position.setXYZ(i*2,x,y-.024,z);
        position.setXYZ(i*2+1,x,y+.024,z);
      }
      position.needsUpdate=true;
    }
  }
  function ledEffect(age,power){
    if(!power&&!bloom.visible)return;
    coilEffect(age);
    ledLight.intensity=.024*power;
    bloom.visible=ledBake.visible=power>0;
    bloom.material.opacity=.115*power;
    ledBake.opacity=.055*power;
    for(let i=0;i<smoke.length;i++){
      const puff=smoke[i],u=(age-.44-i*.17)/1.82;
      puff.visible=u>0&&u<1;
      if(!puff.visible)continue;
      puff.position.set(.51+.055*Math.sin(7*u+i*.55)*u,1.445+.44*u,.432+.034*u);
      puff.scale.set(.075+.18*u,.12+.205*u,1);
      puff.material.rotation=i*.6+u*1.35;
      puff.material.opacity=.41*Math.sin(Math.PI*u)*(1-.55*u);
    }
  }
  let enamel=null;
  function setRegulator(progress,light,lever=0){
    needle.rotation.z=4.66*progress-2.33;
    // The selector hinges at the brass collar. Its mounting plate stays fixed.
    const shift=lever+.065*Math.sin(Math.PI*lever)*lever;
    selector.rotation.x=.62*shift;
    selector.rotation.z=-.22*Math.sin(Math.PI*lever);
    glow.uniforms.power.value=light;
    if(enamel){enamel.emissive.setHex(0x0ccd59);enamel.emissiveIntensity=.018+.14*light}
  }
  const phaseState={};
  function windRegulator(seconds){
    const sequence=activation(seconds,phaseState);
    setRegulator(.12+.38*sequence.sweep,sequence.light,sequence.lever);
    ledEffect(sequence.current,sequence.light);
    return sequence
  }
  const powerLamp=new T.Mesh(new T.SphereGeometry(.10,12,8),glow);powerLamp.position.set(.51,1.39,.33);regulatorFallback.add(powerLamp);
  const switcher=new T.Group();switcher.position.set(.47,1.10,.34);regulator.add(switcher);const selector=new T.Group();switcher.add(selector);selector.position.set(0,.02,.05);
  const switchFallback=new T.Group(),gripFallback=new T.Group();
  switcher.add(switchFallback);selector.add(gripFallback);
  block(switchFallback,iron,0,0,0,.22,.17,.12);
  block(gripFallback,brass,0,.14,0,.05,.29,.05,.50,0,0);
  block(gripFallback,rotten,0,.26,.08,.19,.07,.07);

  // Cabinet mouldings, copper contacts, inspection plates and insulated feed on the rear wall.
  for(const y of [.09,.19,.94,1.02])block(regulatorFallback,walnut,0,y,0,1.62,.065,.93);
  for(const x of [-.67,-.34,0,.34,.67])block(regulatorFallback,walnut,x,.56,.45,.06,.73,.067);
  for(const x of [-.5,.5]){
    for(const y of [.31,.81])cylinder(regulatorFallback,brass,x,y,.482,.033,.026,'z',6);
    cylinder(regulatorFallback,brass,x,1.49,-.18,.072,.73,'y');
    for(let i=0;i<5;i++)cylinder(regulatorFallback,iron,x,1.58+i*.06,-.18,.114,.028,'y');
  }
  for(const x of [-1.23,-1.11])cylinder(root,brass,x,2.73,-2.49,.024,2.91,'y');
  for(const y of [1.5,2.32,3.12,4.12])block(root,iron,-1.17,y,-2.49,.26,.055,.095);
  const surfaces=[stone,mortar,rotten,beam,plank,iron,slate,cloth,glass,lime,amber,dark,brass,ashlar,calcare,walnut,iron,iron,brass,iron,calcare,cleanWood,iron,mat(0xc9ae7b,.99),mat(0x632720,.81),mat(0x344c39,.84)];
  const shell=new T.Group();root.add(shell);
  for(const [m,arr] of batches){const mesh=new T.InstancedMesh(unit,m,arr.length);mesh.name='Mulino · struttura '+m.id;for(let i=0;i<arr.length;i++){mesh.setMatrixAt(i,arr[i].mx);mesh.setColorAt(i,new T.Color().setScalar(arr[i].tint));}mesh.computeBoundingSphere();mesh.receiveShadow=mode==='pc';shell.add(mesh);}
  // Blender 4.3 corner attributes: position and metric UV in mm, linear illumination in percent.
  const detailed=new T.Group(), distant=new T.Group();root.add(detailed,distant);
  detailed.visible=distant.visible=false;
  for(const [x,y,z,w,h,d,m,tilt] of [[0,2.72,0,6.24,5.46,5.44,stone,0],[0,6.235,-1.55,6.9,.2,3.54,slate,-slope],[0,6.235,1.55,6.9,.2,3.54,slate,slope]])block(distant,m,x,y,z,w,h,d,tilt);
  const lamps=new T.Group();detailed.add(lamps);
  const fires=[],lampModels=[],lampBatches=[];let flameTime=0;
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
    // Reuse a single low-poly frame per distant lamp. Fire, halo and light stay independent.
    const frame=new T.CylinderGeometry(.098,.088,.32,6,1,true);
    const cap=new T.CylinderGeometry(.034,.12,.08,6);
    const base=new T.CylinderGeometry(.11,.082,.046,6);
    const casing=mat(0x392b1b,.73,.45);
    const panes=mat(0xd59852,.5,0,{transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});
    for(const xyz of [[-1.6,2.28,-.48],[-.62,2.28,1.55],[2.65,4.87,-1.04],[-1.39,4.92,-1.22],[.22,4.97,1.58],[-3.64,2.55,-.58],[2.11,3.04,-3.32]]){
      const holder=new T.Group();holder.position.set(...xyz);lamps.add(holder);const original=model.clone(true),simple=new T.Group();
      holder.add(original,simple);
      const top=new T.Mesh(cap,casing),bottom=new T.Mesh(base,casing);
      top.position.y=.16;bottom.position.y=-.18;
      simple.add(top,bottom,new T.Mesh(frame,panes));
      for(let j=0;j<3;j++){
        const rod=new T.Mesh(unit,casing);rod.scale.set(.012,.33,.012);
        rod.position.set(.09*Math.cos(j*2.094),-.01,.09*Math.sin(j*2.094));simple.add(rod);
      }
      simple.visible=false;
      lampModels.push({original,simple,point:holder.getWorldPosition(new T.Vector3())});
      const flame=new T.Mesh(waxFire,fireMat);flame.name='Fiamma';flame.position.y=-.042;holder.add(flame);
      const heart=new T.Mesh(waxFire,heartMat);heart.scale.set(.62,.67,.62);flame.add(heart);
      const halo=new T.Sprite(haloMat);halo.position.y=.044;flame.add(halo);
      const light=new T.PointLight(0xffad59,0,3.45,2);holder.add(light);
      fires.push({flame,light,halo,phase:fires.length*4.73});
    }
  }
  // One draw for each rigid component type across all distant lanterns.
  // Leave the transparent panes sorted by Three.js per lantern.
  if(lampModels.length){
    const groups=new Map();
    for(const lamp of lampModels){
      for(const part of [...lamp.simple.children]){
        if(part.material.transparent)continue;
        part.updateMatrix();const g=part.geometry;
        if(!groups.has(g))groups.set(g,[]);
        const mx=part.matrix.clone();
        mx.setPosition(part.position.clone().add(lamp.simple.parent.position));
        groups.get(g).push({lamp,mx,material:part.material});
        lamp.simple.remove(part);
      }
    }
    for(const [geo,list] of groups){
      const mesh=new T.InstancedMesh(geo,list[0].material,list.length);
      mesh.name='Mulino · telai lanterne';mesh.count=0;lamps.add(mesh);
      lampBatches.push({mesh,list});
    }
  }
  let ready=false;
  // V254 · Original Blender geometry in DevLAN's compressed, indexed material batches.
  // Keep the low-cost V249 model until every new batch is decoded; no missing interactable.
  let begin291;
  const boundary291=new Promise(resolve=>{begin291=resolve});
  const chronometerBaked=boundary291.then(()=>import('./devlan-chronometer-bake254.mjs?v=254')).then(async({default:packed})=>{
    const stream=new Blob([Uint8Array.from(atob(packed),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'));
    const data=await new Response(stream).json();
    if(data.version!==1||!Array.isArray(data.entries)||!data.entries.length)throw Error('Chronometer bake schema');
    function metalOrWood(source,color,roughness,metalness){
      const m=source.clone();m.color.setHex(color);m.roughness=roughness;m.metalness=metalness;m.vertexColors=true;bind(source,m);return m;
    }
    const materials={
      wood:metalOrWood(walnut,0xad8e66,.74,0),
      woodDark:metalOrWood(walnut,0x806d55,.79,0),
      iron:metalOrWood(iron,0x85817a,.62,.56),
      brass:metalOrWood(brass,0xd3b27e,.50,.66),
      polished:metalOrWood(brass,0xffdba0,.42,.66),
      copper:metalOrWood(brass,0xc17d57,.50,.60),
      ceramic:mat(0x73614e,.72,.10,{vertexColors:true}),
      enamel:mat(0x193b30,.60,.13,{vertexColors:true,emissive:0x1b3828,emissiveIntensity:.13}),
      mark:mat(0xe4cda2,.48,.26,{vertexColors:true,emissive:0x594326,emissiveIntensity:.12}),
      rubber:mat(0x2d2924,.89,.02,{vertexColors:true}),
      glow
    };
    // The enamel of the switch base is passive. Only the dial receives the green emission.
    enamel=materials.enamel.clone();
    const parents={body:regulator,dial,needle,switch:switcher,grip:selector,lamp:regulator},groups={};
    for(const key of Object.keys(parents)){const g=new T.Group();g.name='DevLAN · Blender cronomeccanica '+key;groups[key]=g;}
    for(const {part,mat:key,v,i} of data.entries){
      if(!parents[part]||!materials[key]||!Array.isArray(v)||v.length%9||!Array.isArray(i)||i.length%3)throw Error('Invalid chronometer mesh');
      const count=v.length/9,pos=new Float32Array(count*3),normal=new Float32Array(count*3),uv=new Float32Array(count*2),color=new Float32Array(count*3);
      for(let j=0;j<count;j++){
        const k=j*9,p=j*3,t=j*2;
        pos[p]=v[k]/10000;pos[p+1]=v[k+1]/10000;pos[p+2]=v[k+2]/10000;
        normal[p]=v[k+3]/1000;normal[p+1]=v[k+4]/1000;normal[p+2]=v[k+5]/1000;
        uv[t]=v[k+6]/1000;uv[t+1]=v[k+7]/1000;
        color[p]=color[p+1]=color[p+2]=v[k+8]/1000;
      }
      const geo=new T.BufferGeometry();geo.setIndex(i);
      for(const [name,arr,size] of [['position',pos,3],['normal',normal,3],['uv',uv,2],['color',color,3]])geo.setAttribute(name,new T.BufferAttribute(arr,size));
      geo.normalizeNormals();geo.computeBoundingSphere();geo.computeBoundingBox();
      const material=part==='dial'&&key==='enamel'?enamel:materials[key];
      const mesh=new T.Mesh(geo,material);mesh.name='DevLAN · Cronometro '+part+' '+key;mesh.receiveShadow=!low;
      if(part==='switch'&&(key==='brass'||key==='rubber')){
        mesh.position.copy(selector.position).multiplyScalar(-1);
        groups.grip.add(mesh);
      }else{
        groups[part].add(mesh);
        if(part==='body'||part==='dial'||part==='switch')bakeLight(mesh,parents[part]===regulator?new T.Vector3():parents[part].position);
      }
    }
    for(const [part,g] of Object.entries(groups))parents[part].add(g);
    for(const f of [regulatorFallback,dialFallback,needleFallback,switchFallback,gripFallback])f.visible=false;
    level=-1;return true;
  }).catch(e=>{console.warn('Cronometro V254 · modello di riserva',e);return false;});
  const baked=boundary291.then(()=>import('./devlan-mulino-bake249.mjs?v=307')).then(async({default:packed})=>{
    const stream=new Blob([Uint8Array.from(atob(packed),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'));
    const data=await new Response(stream).json();
    // Move both stone feet, timber braces and end cap away from the paddles.
    // Extend only the outer end of the shaft, leaving its hub end in the wheel.
    // Split only the ground-floor outer faces from the shared indoor ashlar.
    const wall=[],inside=[],face=[];
    for(const n of data[13]){
      if(n!==null){face.push(n);continue}
      const outside=face.every((_,j)=>j%8!==0||Math.abs(face[j])===3265)
        ||face.every((_,j)=>j%8!==2||Math.abs(face[j])===2865);
      const lower=face.every((_,j)=>j%8!==1||face[j]<=2830);
      (outside&&lower?wall:inside).push(...face,null);face.length=0
    }
    data[13]=inside;data.bank=wall;
    const bank=surface(0xffffff,'pietra_muschio.webp',0,.044);
    bank.roughness=.97;bank.color.multiplyScalar(1.7);
    const bakedMaterials=new Map();
    for(const [id,arr] of Object.entries(data)){
      const pos=[],uv=[],color=[],idx=[];let first=0;
      for(let j=0;j<arr.length;){
        if(arr[j]===null){for(let k=first+2;k<pos.length/3;k++)idx.push(first,k-1,k);first=pos.length/3;j++;continue;}
        const z=arr[j+2];
        const support=(id==='0'||id==='3'||id==='12')&&z<=-5350;
        const shaftEnd=id==='5'&&z===-5995;
        pos.push(arr[j]/1000,arr[j+1]/1000,(z-(support||shaftEnd?bearingOffset:0))/1000);const tile=id==='bank'?1.36:[1.36,2.4,1.4,1.8,1.52,.68,1.75,1,1,2.95,1,1,.62,2.65,1.41,1.32,.68,.68,.62,.68,1.41,1.5,.68][id]||1;
        uv.push(arr[j+3]/(1000*tile),arr[j+4]/(1000*tile));
        color.push(arr[j+5]/100,arr[j+6]/100,arr[j+7]/100);j+=8;
      }
      const geo=new T.BufferGeometry();geo.setIndex(idx);
      for(const [key,values,size] of [['position',pos,3],['uv',uv,2],['color',color,3]])geo.setAttribute(key,new T.Float32BufferAttribute(values,size));
      geo.computeVertexNormals();geo.computeBoundingSphere();
      const source=id==='bank'?bank:surfaces[id];
      // Preserve baked lamp spill in the unlit portions of the DevLAN grid.
      const light=new T.Float32BufferAttribute(color.map((v,i)=>Math.max(0,v-.58)*[.055,.046,.039][i%3]),3);
      geo.setAttribute('millLight',light);
      let m=bakedMaterials.get(source);
      if(!m){
        m=source.clone();m.vertexColors=true;
        m.onBeforeCompile=shader=>{
          shader.vertexShader='attribute vec3 millLight; varying vec3 vMillLight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMillLight=millLight;');
          shader.fragmentShader='varying vec3 vMillLight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vMillLight;');
        };
        m.customProgramCacheKey=()=> 'mill-baked-305';
        bind(source,m);bakedMaterials.set(source,m);
      }
      const obj=new T.Mesh(geo,m);obj.name='DevLAN · Blender '+id;obj.receiveShadow=!low;const parent=({16:gearA,17:gearB,18:repairedGear,19:gearC,21:sparePaddles,22:sparePaddles})[id]||detailed;
      if(id==='18'){
        // Baked vertex colour carries warm spill. Keep occlusion and let bronze supply the hue.
        const c=geo.attributes.color;
        for(let k=0;k<c.count;k++){
          const l=.47+.48*(.3*c.getX(k)+.59*c.getY(k)+.11*c.getZ(k));
          c.setXYZ(k,l,l,l)
        }
        const spare=obj.clone(),cast=m.clone();
        cast.color.setHex(0xac9470);cast.metalness=.73;cast.roughness=.54;
        cast.emissive.setHex(0x2d1d0e);cast.emissiveIntensity=.33;
        bind(brass,cast);spare.material=cast;spareGear.add(spare)
      }
      parent.add(obj);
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
  for(const g of [door,driftwood,lever,handle,gearA,gearB,repairedGear,gearC,sparePaddles,shelf,spareGear,regulatorFallback,dialFallback,needleFallback,switchFallback])batchBlocks(g);
  // DevLAN particles. One reusable batch, triggered by entry and exit of each blade.
  const waterMotion={travel:0,velocity:.68,phase:0,speed:0,x:MILL_ORIGIN.x+wheel.position.x,z:MILL_ORIGIN.z-wheel.position.z};
  const pool=Array.from({length:low?24:60},()=>({life:0}));
  const droplets=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xb1d1dc,transparent:true,opacity:.64,depthWrite:false}),pool.length);
  droplets.name='DevLAN · Spruzzi';droplets.instanceMatrix.setUsage(T.DynamicDrawUsage);
  droplets.frustumCulled=false;droplets.visible=false;root.add(droplets);
  const waterY=-.145,contact=Math.acos((wheel.position.y-waterY)/1.98),pitch=Math.PI/6;
  let cursor=0,release=-1,drivePhase=0;
  const startPos=driftwood.position.clone(),startRot=driftwood.quaternion.clone();
  const stroke=new T.Group();root.add(stroke);stroke.visible=false;
  const blade=new T.Shape();
  blade.moveTo(-.145,.27);blade.lineTo(-.128,.085);blade.quadraticCurveTo(0,-.08,.128,.085);blade.lineTo(.145,.27);blade.closePath();
  const spade=new T.Mesh(new T.ExtrudeGeometry(blade,{depth:.014,bevelSize:.006,bevelThickness:.004,bevelSegments:1}),iron);
  stroke.add(spade);
  cylinder(stroke,beam,0,.81,0,.024,1.17,'y');
  cylinder(stroke,iron,0,.315,0,.035,.23,'y');
  const playerSide=new T.Vector3(),pushPoint=new T.Vector3(),shaft=new T.Vector3(),upAxis=new T.Vector3(0,1,0);
  function shove(contactPoint){
    if(s.cleared)return;
    s.cleared=true;release=0;
    playerSide.copy(rig.position);root.worldToLocal(playerSide);playerSide.y=1.05;
    pushPoint.copy(contactPoint);pushPoint.x=clamp(pushPoint.x,-span*.42,span*.24);
    pushPoint.y=.105;pushPoint.z=0;pushPoint.applyQuaternion(startRot).add(startPos);
    shaft.subVectors(playerSide,pushPoint).normalize();
    stroke.quaternion.setFromUnitVectors(upAxis,shaft)
  }
  function releaseBeam(dt){
    if(release<0)return;
    const prev=release,t=release+=Math.max(0,dt),ease=T.MathUtils.smoothstep;
    const thrust=ease(t,0,.38),push=ease(t,.32,.78),fall=clamp((t-.62)/.51,0,1)**2;
    stroke.visible=t<.94;
    stroke.position.copy(pushPoint).addScaledVector(shaft,.64*(1-thrust)+.74*ease(t,.57,.94));
    stroke.position.z-=.66*push;
    stroke.position.y+=.11*push+.28*ease(t,.6,.94);
    if(prev<.32&&t>=.32)onCue('drop');
    const flow=Math.max(0,t-1.13),bob=Math.exp(-flow*2.7)*Math.sin(10*flow);
    driftwood.position.copy(startPos);
    driftwood.position.x+=-.48*push+.83*flow*(1-Math.exp(-flow));
    driftwood.position.z-=1.01*push+.025*ease(t,.75,2.4);
    driftwood.position.y+=.105*push-(startPos.y-waterY+.09)*fall-.105*bob-.54*ease(flow,2.55,3.8);
    driftwood.rotation.set(.28*push+.22*bob,.196*(1-push)+.065*Math.sin(flow*2),.39*(1-fall)-.09*bob,'YZX');
    if(prev<1.13&&t>=1.13){
      onCue('splash');
      for(let j=0;j<pool.length;j++){
        const d=pool[cursor++%pool.length],r=Math.random;
        d.x=driftwood.position.x+(r()-.5)*span;d.y=waterY;d.z=driftwood.position.z;
        d.vx=(r()-.5)*1.25;d.vz=(r()-.5)*3;d.vy=1.1+2.55*r();
        d.life=2*d.vy/9.81;d.size=.012+.019*r()
      }
    }
    if(flow>=3.8){release=-1;driftwood.visible=false}
  }
  function spray(before,dt,near){
    droplets.visible=false;
    if(!near){if(droplets.count){droplets.count=0;for(const d of pool)d.life=0;}return;}
    if(speed>.04)for(let side=-1;side<=1;side+=2){
      const offset=side*contact;
      if(Math.floor((phase-offset)/pitch)===Math.floor((before-offset)/pitch))continue;
      const n=low?8:20;
      for(let j=0;j<n;j++){
        const d=pool[cursor++%pool.length],r=Math.random;
        d.x=wheel.position.x+1.98*Math.sin(offset);d.y=waterY+.008;
        d.z=wheel.position.z+.90*((j+r())/n-.5);
        d.vx=.32+speed*(side+.9*r());d.vz=(r()-.5)*1.3;
        d.vy=(.65+1.8*r())*Math.sqrt(speed/.58)*(side<0?.6:1);
        d.life=2*d.vy/9.81;d.size=.006+r()*.012;
      }
    }
    let count=0;
    for(const d of pool){
      if((d.life-=dt)<=0)continue;
      d.x+=dt*d.vx;d.z+=dt*d.vz;d.y+=dt*(d.vy-4.905*dt);d.vy-=9.81*dt;
      tmp.position.set(d.x,d.y,d.z);tmp.rotation.set(Math.atan2(d.vz,Math.abs(d.vy)+.1),0,-Math.atan2(d.vx,d.vy));
      tmp.scale.set(d.size,d.size*(1+Math.abs(d.vy)),d.size);tmp.updateMatrix();droplets.setMatrixAt(count++,tmp.matrix);
    }
    droplets.count=count;droplets.visible=count>0;if(count)droplets.instanceMatrix.needsUpdate=true;
  }
  const aimRay=new T.Raycaster(), aimBox=new T.Box3(), hitPoint=new T.Vector3(), world=new T.Vector3();
  const dialCenter=new T.Vector3();
  // Reuse the current pointer / headset ray already computed by target().
  function aimedAtDial(){return atDial(aimRay.ray,dial.getWorldPosition(dialCenter))}
  function target(controller){
    const {x,y,z}=rig.position;if(y<-.3||Math.hypot(x-MILL_ORIGIN.x,MILL_ORIGIN.z-z)>10)return null;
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
    if(!inside&&!s.cleared&&y<1){
      driftwood.updateWorldMatrix(true,false);
      jamRay.copy(aimRay.ray).applyMatrix4(jamInverse.copy(driftwood.matrixWorld).invert());
      if(jamRay.intersectBox(jamBounds,hitPoint)&&hitPoint.distanceTo(jamRay.origin)<3.85){
        const shovel=hasShovel(),contactPoint=hitPoint.clone();
        return {object:driftwood,label:shovel?'Spingi la trave con la pala':'Trave fra le pale · Prendi la pala nel capanno',
          action:shovel?()=>shove(contactPoint):null,
          range:3.85,hitPadding:.08,yellow:true,showRay:true}
      }
    }
    if(!inside&&y<1)add(lever,s.sluiceOpen?'Mulino in funzione':!s.cleared?'Usa la pala sulla trave incastrata nella ruota':!s.paddleFixed||!s.gearFixed?'Ripara la ruota e gli ingranaggi prima di avviare il mulino':'Avvia il mulino',!s.sluiceOpen&&s.cleared&&s.paddleFixed&&s.gearFixed?change(()=>{s.sluiceOpen=true;wheelReveal=1.5;},'drop'):null,2.6,.20);
    if(inside&&y>2.1)add(regulator,s.activated?'Macchina del tempo abilitata':!millPowered(s)?'Macchina del tempo bloccata — riattiva il mulino':!millCanActivate(s)?'Regolatore in carica…':'Porta il cristallo al centro del regolatore',null,2.75,.10);
    candidates.sort((a,b)=>a.d-b.d);return candidates[0]||null;
  }
  let phase=0, speed=0,wheelReveal=0;
  const props=root.children.filter(o=>![shell,detailed,distant,wheel,droplets,facade].includes(o)).map(o=>[o,o.layers.mask]);
  const lampEye=new T.Vector3();let level=-1;
  function update(time,dt){
    releaseBeam(dt);
    const px=rig.position.x,pz=rig.position.z;
    const distance291=Math.hypot(px-MILL_ORIGIN.x,pz-MILL_ORIGIN.z);
    if(dt>0&&begin291&&distance291<22&&rig.position.y>-.3){begin291();begin291=null}
    const masked=rig.position.y<-.3||distance291>44||(rig.position.y<.65&&pz>21.4&&pz<31&&px>33.5&&px<46.5);
    if(masked){
     if(root.visible){root.visible=false;for(const {light} of fires)light.intensity=0}
     millAdvance(s,dt);waterMotion.velocity+=((s.cleared?1.32:.68)-waterMotion.velocity)*(1-Math.exp(-dt*1.6));waterMotion.travel+=dt*waterMotion.velocity;
     return
    }
    const dist=Math.hypot(rig.position.x-MILL_ORIGIN.x,rig.position.z-MILL_ORIGIN.z);
    // Hysteresis prevents repeated LOD switching around thresholds.
    const nearLimit=low?11:16, farLimit=low?26:35;
    const next=dist>farLimit+(level===2?-2:2)?2:dist>nearLimit+(level===0?2:-2)?1:0;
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
    let changed=false;
    if(next===0)for(const {original,simple,point} of lampModels){
      const previous=original.visible;
      const limit=original.visible?3.15:2.55;
      original.visible=point.distanceToSquared(lampEye.set(rig.position.x,rig.position.y+1.65,rig.position.z))<limit*limit;
      simple.visible=!original.visible;
      changed ||= previous!==original.visible;
    }
    if(changed)for(const {mesh,list} of lampBatches){
      mesh.count=0;
      for(const {lamp,mx} of list)if(lamp.simple.visible)mesh.setMatrixAt(mesh.count++,mx);
      mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true;
      mesh.computeBoundingSphere();
    }
    lamps.visible=next===0;distant.visible=next===2;detailed.visible=ready&&next!==2;shell.visible=!distant.visible&&!detailed.visible;

    if(next!==level){for(const [obj] of props){
      if(obj===sign||obj===door||obj===lever||obj===driftwood||obj.geometry?.type==='ShapeGeometry')continue;
      obj.traverse(o=>{if(o.isMesh)o.layers.mask=next===0?1:0;});
    }level=next;}

    const powered=millPowered(s);millAdvance(s,dt);const before=phase;
    waterMotion.velocity+=((s.cleared?1.32:.68)-waterMotion.velocity)*(1-Math.exp(-dt*1.6));
    waterMotion.travel+=dt*waterMotion.velocity;
    const free=s.cleared&&(release<0||release>=.8);
    const targetSpeed=free?(powered?(s.activated?3.29:waterMotion.velocity*.87/1.98):.32):0;
    speed=T.MathUtils.lerp(speed,targetSpeed,1-Math.exp(-dt*1.3));phase+=dt*speed;waterMotion.phase=phase;waterMotion.speed=speed;
    wheel.rotation.z=phase;
    if(powered)drivePhase+=dt*speed;
    gearA.rotation.z=drivePhase;repairedGear.rotation.z=-drivePhase*26/18+Math.PI/18;gearC.rotation.z=drivePhase*26/12+Math.PI/12;
    handle.rotation.z=T.MathUtils.lerp(handle.rotation.z,s.sluiceOpen?.48:-.42,1-Math.exp(-dt*2));
    if(!s.activated){setRegulator(.12*s.charge,0);ledEffect(0,0)}
    const near=rig.position.y>-.3&&dist<24;
    root.visible=rig.position.y>-.3;spray(before,dt,near);
  }
  function restore(value){
    const v=value||{};Object.assign(s,millState());
    for(const k of ['paddleFound','paddleFixed','gearFound','gearFixed','cleared','sluiceOpen','activated'])s[k]=v[k]===true;
    if(s.paddleFixed)s.paddleFound=true;if(s.gearFixed)s.gearFound=true;
    if(!s.paddleFixed||!s.gearFixed||!s.cleared)s.sluiceOpen=false;
    s.charge=millPowered(s)&&Number.isFinite(v.charge)?clamp(v.charge,0,1):0;
    if(!millCanActivate(s))s.activated=false;
    if(s.activated)windRegulator(7);else ledEffect(0,0);
    sparePaddles.visible=!s.paddleFound;brokenPaddles.visible=!s.paddleFixed;newPaddles.forEach(o=>o.visible=s.paddleFixed);
    spareGear.visible=!s.gearFound;gearB.visible=!s.gearFixed;repairedGear.visible=s.gearFixed;driftwood.visible=!s.cleared;
    release=-1;drivePhase=0;stroke.visible=false;driftwood.position.copy(startPos);driftwood.quaternion.copy(startRot);
    handle.rotation.z=s.sluiceOpen?.48:-.42;speed=0;phase=0;spray(0,0,false);waterMotion.phase=waterMotion.speed=0;
  }
  function recover(){
    const p=rig.position;
    if(p.y<-.3||Math.abs(p.x-MILL_ORIGIN.x)>W+.39||Math.abs(p.z-MILL_ORIGIN.z)>D+.4||!millBlocked(p.x,p.z,p.y))return;
    p.set(MILL_ORIGIN.x-.55,p.y>1.55?MILL_LEVEL:.12,MILL_ORIGIN.z);
  }
  return {root,regulator,aimedAtDial,windRegulator,watchWheel(dt){
    if(wheelReveal<=0)return null;
    wheelReveal-=dt;
    return wheel.getWorldPosition(world)
  },waterMotion,baked,chronometerBaked,recover,state:s,target,update,blocked:millBlocked,floor:millFloor,inside:millInside,snapshot:()=>({...s}),restore,canActivateTimeMachine:()=>millCanActivate(s),isTimeMachineEnabled:()=>s.activated};
}
