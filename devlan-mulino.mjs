import {loadCaretakerTexture} from './devlan-caretaker-quality.mjs?v=169';
import {applyMaterialRelief} from './devlan-relief.mjs?v=120.2-facciata';
// V237 · Mulino del custode. All measurements are in world metres.
// The existing stream at (36.85, 3.8) flows towards +X. No water is duplicated.
export const MILL_ORIGIN=Object.freeze({x:44.75,z:-1.60});
export const MILL_LEVEL=2.85;
const P=.22, W=3.12, D=2.72, STAIR_X=2.10, STAIR_W=1.68, STAIR_BOTTOM=1.56, STAIR_TOP=-1.56;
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
  if(Math.abs(b)<1.64&&Math.abs(a-1.26)<.16)return true;
  if(a>=1.26&&a<2.96){
    

    if(y<1.38&&b< -1.46&&b> -2.55)return true;
    if(y>1.38&&b>1.46&&b<2.55)return true;
  }
  // Mechanical equipment, bench and console: solid on their respective floors.
  if(y<1.6&&((Math.abs(a+.48)<1.50&&b< -1.65&&b> -2.55)||(a< -2.12&&a> -2.95&&b>1.40&&b<2.50)))return true;
  if(y>2.35&&a< -1.94&&a> -3&&b>.02&&b<1.61)return true;
  if(y>2.35&&a<-.82&&a> -2.95&&b< -1.38&&b> -2.55)return true;
  return false;
}

export function createMill({T,scene,rig,mode,getCamera,getAim,hasShovel,onCue=()=>{}}){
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
  const stone=surface(0xe0dace,'pietra_muschio.webp',0,.055), mortar=surface(0xb1aaa0,'muro_scrostato.webp'), rotten=surface(0xb59a78,'legno_vecchio.webp',0,.045), beam=surface(0xa58d73,'legno_porta_verticale.webp'), plank=surface(0xc9ac83,'pavimento_usurato.webp'), iron=surface(0x847267,'metallo_arrugginito.webp',.6,.03), brass=surface(0xffdfae,'ottone-brunito.png',.68), dark=mat(0x242829,.94), slate=surface(0x88868a,'tegole_v8.webp',0,.044), moss=mat(0x414d32,.99), debrisMat=mat(0x635540), cleanWood=surface(0xa18b61,'legno_vecchio.webp'), glass=mat(0x52686a,.3,.2,{transparent:true,opacity:.32,side:T.DoubleSide}), glow=mat(0x33564b,.37,.45,{emissive:0x16352d,emissiveIntensity:.1});
  const unit=new T.BoxGeometry(1,1,1), tmp=new T.Object3D();
  // Batch non-interactive blocks into InstancedMeshes, preserving single draw calls per material.
  const batches=new Map();
  function block(parent,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){const mesh=new T.Mesh(unit,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.set(rx,ry,rz);mesh.receiveShadow=mode==='pc';parent.add(mesh);return mesh;}
  function staticBlock(m,x,y,z,w,h,d,rx=0,ry=0,rz=0,tint=1){let arr=batches.get(m);if(!arr)batches.set(m,arr=[]);tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();arr.push({mx:tmp.matrix.clone(),tint});}
  function cylinder(parent,m,x,y,z,r,h,axis='z',segments=low?16:32){const mesh=new T.Mesh(new T.CylinderGeometry(r,r,h,segments),m);mesh.position.set(x,y,z);if(axis==='z')mesh.rotation.x=Math.PI/2;if(axis==='x')mesh.rotation.z=Math.PI/2;parent.add(mesh);return mesh;}
  function ring(parent,m,x,y,z,r,tube=.055){const mesh=new T.Mesh(new T.TorusGeometry(r,tube,low?5:8,low?32:56),m);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
  function masonry(axis,side,start,end,y0,y1){
    const width=end-start;
    for(let row=0;row<Math.ceil((y1-y0)/.34);row++){
      const y=y0+.17+row*.34; if(y>y1-.05)continue;
      let u=start;
      while(u<end-.02){const len=Math.min(end-u,.33+random()*.48);const center=u+len/2;const h=Math.min(.325,y1-(y-.16));const k=.69+random()*.45;
        if(axis==='x')staticBlock(stone,center,y,side,len-.012,h,.32,0,0,(random()-.5)*.032,k);
        else staticBlock(stone,side,y,center,.32,h,len-.012,(random()-.5)*.032,0,0,k);
        if(random()<.13&&y<1.15){if(axis==='x')staticBlock(moss,center,y-.08,side+Math.sign(side)*.165,len*.7,.067,.024,0,0,0,.8+random()*.3);else staticBlock(moss,side+Math.sign(side)*.165,y-.08,center,.024,.067,len*.7,0,0,0,.8+random()*.3);}
        u+=len;
      }
    }
  }
  // Plinth and damp stone facade: two floors, real openings, broken shutters.
  staticBlock(stone,0,.025,0,6.40,.17,5.63);
  staticBlock(mortar,0,2.77,-D,6.25,5.4,.28);masonry('x',-D,-W,W,.10,5.48);
  staticBlock(mortar,W,2.77,0,.28,5.4,5.44);masonry('z',W,-D,D,.1,5.48);
  // West doorway, accessible from the brook path.
  for(const [a,b] of [[-D,-.24],[1.56,D]]){staticBlock(mortar,-W,2.75,(a+b)/2,.28,5.4,b-a);masonry('z',-W,a,b,.10,5.48);}
  staticBlock(mortar,-W,3.83,.66,.28,3.28,1.8);masonry('z',-W,-.24,1.56,2.18,5.48);
  // Front: two ground-floor windows and one upper window; masonry leaves apertures.
  for(const [a,b] of [[-W,-2.14],[-1.21,.95],[1.88,W]]){staticBlock(mortar,(a+b)/2,1.42,D,b-a,2.7,.28);masonry('x',D,a,b,.10,2.77);}
  for(const c of [-1.675,1.415]){
    masonry('x',D,c-.465,c+.465,.10,.95);masonry('x',D,c-.465,c+.465,2.02,2.77);
    staticBlock(beam,c,1.49,D,.99,.085,.38);staticBlock(beam,c,1.01,D,1.10,.10,.45);staticBlock(beam,c,2.00,D,1.11,.12,.43);
    for(const d of [-1,1])staticBlock(beam,c+d*.49,1.51,D,.10,1.10,.40);
    staticBlock(beam,c-.26,1.54,D+.20,.42,1.04,.075,0,-.17,.09);staticBlock(glass,c+.25,1.73,D-.03,.36,.46,.035,0,0,.17);
  }
  for(const [a,b] of [[-W,-.62],[.62,W]]){staticBlock(mortar,(a+b)/2,4.14,D,b-a,2.76,.28);masonry('x',D,a,b,2.77,5.48);}
  masonry('x',D,-.62,.62,2.77,3.66);masonry('x',D,-.62,.62,4.72,5.48);
  for(const y of [3.65,4.72])staticBlock(beam,0,y,D,1.38,.13,.42);
  for(const d of [-1,1])staticBlock(beam,d*.62,4.18,D,.11,1.12,.40);
  staticBlock(beam,-.18,4.14,D+.14,.12,1.0,.085,0,0,.26);
  // Gabled roof, broad aged slates, missing tiles and rafters visible from below.
  const ridge=7.02,eave=5.45,span=3.10,slope=Math.atan2(ridge-eave,span),len=Math.hypot(span,ridge-eave);
  for(const side of [-1,1]){
    staticBlock(beam,0,(ridge+eave)/2,side*span/2,6.75,.15,len,side*slope,0,0);
    for(let r=0;r<8;r++)for(let c=0;c<16;c++){
      const z=side*(r+.5)*span/8,x=-3.48+(c+.5)*6.96/16+(r%2?.025:0),y=ridge-Math.abs(z)*(ridge-eave)/span+.09;
      if((r===3&&c>=12&&c<=13)||(r===4&&c===13))continue;
      staticBlock(slate,x,y,z,.45,.078,len/8+.075,side*slope,0,0,.74+random()*.36);
    }
  }
  for(const d of [-1,1]){
    const shape=new T.Shape();shape.moveTo(-D,5.40);shape.lineTo(0,ridge);shape.lineTo(D,5.40);shape.closePath();
    const g=new T.Mesh(new T.ShapeGeometry(shape),stone);g.rotation.y=d*Math.PI/2;g.position.x=d*W;g.material=stone;g.material.side=T.DoubleSide;root.add(g);
  }
  staticBlock(beam,0,ridge+.03,0,6.98,.16,.22);
  for(const x of [-2.7,-1.35,0,1.35,2.7]){staticBlock(beam,x,5.40,0,.12,.15,5.45);for(const d of [-1,1])staticBlock(beam,x,(ridge+eave)/2,d*span/2,.12,.13,len,d*slope,0,0);}
  // Old half-open door, worn threshold, lantern bracket, short approach to the mill.
  for(const z of [-.24,1.56])staticBlock(beam,-W,1.18,z,.42,2.20,.12);
  staticBlock(beam,-W,2.20,.66,.42,.18,1.94);staticBlock(stone,-3.23,.085,.66,.56,.14,1.76);
  const door=new T.Group();door.position.set(-W-.08,.13,1.50);door.rotation.y=1.52;root.add(door);
  for(let i=0;i<7;i++)block(door,rotten,0,1.0,-(i+.5)*.235,.11,2.0,.227);
  for(const y of [.35,1.65])block(door,iron,.076,y,-.82,.035,.075,1.65);
  const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=192;
  const signTexture=new T.CanvasTexture(signCanvas);signTexture.colorSpace=T.SRGBColorSpace;
  function drawSign(){const c=signCanvas.getContext('2d');const en=document.documentElement.lang==='en';
    c.fillStyle='#33271e';c.fillRect(0,0,512,192);c.strokeStyle='#9f8050';c.lineWidth=7;c.strokeRect(12,12,488,168);
    c.fillStyle='#c8ad76';c.textAlign='center';c.font='bold 43px Georgia';c.fillText(en?'THE OLD MILL':'IL VECCHIO MULINO',256,78);c.font='29px Georgia';c.fillText(en?'Chronometric works':'Officina cronomeccanica',256,140);signTexture.needsUpdate=true;}
  drawSign();window.addEventListener('villa-language',drawSign);
  const sign=new T.Mesh(new T.PlaneGeometry(1.48,.555),mat(0xffffff,.88,0,{map:signTexture}));sign.position.set(-W-.173,2.52,.66);sign.rotation.y=-Math.PI/2;sign.scale.x=-1;root.add(sign);
  const lime=surface(0xd8c8ab,'intonaco_umido.webp',0,.035),amber=mat(0xa06632,.5,.1,{emissive:0xff9a42,emissiveIntensity:.68});
  // Walkable loft and open stairwell, no invisible floor over the steps.
  for(let i=0;i<17;i++)staticBlock(rotten,-2.93+i*.25,2.77,0,.24,.14,5.17,0,0,0,.8+random()*.25);
  for(let i=0;i<7;i++)staticBlock(rotten,1.32+i*.25,2.77,-2.08,.24,.14,1.04,0,0,0,.82+random()*.18);
  for(let i=0;i<15;i++){
    const z=STAIR_BOTTOM-(i+.5)*(STAIR_BOTTOM-STAIR_TOP)/15,y=.12+(i+1)*(MILL_LEVEL-.12)/15;
    staticBlock(plank,STAIR_X,y-.045,z,STAIR_W,.09,(STAIR_BOTTOM-STAIR_TOP)/15+.025,0,0,0,.78+random()*.22);
  }
  const rise=MILL_LEVEL-.12,run=STAIR_BOTTOM-STAIR_TOP,stairAngle=Math.atan2(rise,run);
  for(const x of [STAIR_X-.74,STAIR_X+.74])staticBlock(beam,x,.12+rise/2-.14,(STAIR_BOTTOM+STAIR_TOP)/2,.14,.22,Math.hypot(rise,run),stairAngle,0,0);
  // Railing, continuous oak nosing, landing and wall lights.
  staticBlock(rotten,2.09,2.77,2.07,1.82,.14,1.02);
  for(let i=0;i<=8;i++){
    const z=-1.5+i*.375;
    staticBlock(beam,1.26,3.31,z,.075,.94,.075);
    staticBlock(rotten,1.26,.55+rise*(1-i/8),z,.07,.87,.07);
  }
  staticBlock(beam,1.26,3.79,0,.105,.10,3.11);
  staticBlock(beam,1.26,2.85,0,.12,.15,3.11);
  staticBlock(plank,1.26,1.02+rise/2,0,.105,.09,Math.hypot(run,rise),stairAngle);
  for(let i=0;i<15;i++)staticBlock(plank,2.1,.12+(i+1)*rise/15,1.55-i*run/15,1.61,.024,.044,0,0,0,1.55);
  for(const [z,y] of [[1.14,1.68],[-.93,3.62]]){
    staticBlock(iron,2.85,y,z,.16,.51,.28);
    staticBlock(amber,2.73,y,z,.15,.32,.19);
    for(const k of [-1,1])staticBlock(iron,2.73,y+.18*k,z,.24,.052,.25);
  }
  for(const x of [-2.84,.12])for(const y of [2.05,4.92]){
    const z=x<0?-1.12:2.41;
    staticBlock(iron,x,y+.18,z,.24,.055,.24);
    staticBlock(iron,x,y-.18,z,.24,.055,.24);
    for(const a of [-.09,.09])for(const b of [-.09,.09])staticBlock(iron,x+a,y,z+b,.019,.36,.019);
    block(root,new T.MeshBasicMaterial({color:0xffc478}),x,y,z,.15,.29,.15);
  }
  // Bench, old grain sacks, grindstone and scattered broken boards.
  staticBlock(beam,-2.58,.82,1.98,.76,.14,1.27);for(const a of [-2.86,-2.28])for(const b of [1.50,2.46])staticBlock(beam,a,.40,b,.11,.78,.11);
  const sackCloth=surface(0xb7aa8d,'lino_trama_v8.webp',0,.012);
  for(let i=0;i<5;i++){let x=-2.55+random()*.34,z=-.95+random()*.76;const sack=new T.Mesh(new T.SphereGeometry(1,low?8:12,8),sackCloth);sack.position.set(x,.34,z);sack.scale.set(.32,.44,.28);root.add(sack);}
  cylinder(root,stone,-.46,.33,-2.06,1.05,.34,'y');cylinder(root,stone,-.46,.64,-2.06,.87,.27,'y');cylinder(root,iron,-.46,.82,-2.06,.13,.16,'y');
  for(let i=0;i<8;i++){const x=-1.7+random()*2.9,z=.15+random()*1.7;staticBlock(rotten,x,.143,z,.17,.035,.40+random()*.65,0,random()*2.8,0,.65+random()*.25);}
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
  const gate=new T.Group();sluice.add(gate);for(let i=0;i<6;i++)block(gate,rotten,0,.40,-.72+i*.29,.16,1.04,.28);block(gate,iron,.095,.46,0,.045,.085,1.72);
  const driftwood=new T.Group();driftwood.position.set(-4.15,.10,-3.59);root.add(driftwood);
  for(let i=0;i<13;i++)block(driftwood,debrisMat,(random()-.5)*.85,random()*.22,(random()-.5)*.55,.09,.09,.48+random()*.43,(random()-.5)*.25,random()*3.14,(random()-.5)*.22);
  const lever=new T.Group();lever.position.set(-3.49,.72,-2.62);root.add(lever);block(lever,stone,0,-.39,0,.48,.66,.48);block(lever,iron,0,.11,0,.22,.33,.23);const handle=new T.Group();lever.add(handle);block(handle,iron,0,.32,0,.065,.63,.065);block(handle,plank,0,.64,0,.33,.09,.09);handle.rotation.z=-.42;
  // Main transmission: real cogs with missing teeth and a disconnected pinion.
  function cog(parent,r,teeth,m,missing=[],depth=.15){const g=new T.Group();parent.add(g);ring(g,m,0,0,0,r*.77,r*.11);cylinder(g,m,0,0,0,r*.23,depth+.045,'z');for(let i=0;i<6;i++){let a=i*Math.PI/3;block(g,m,Math.sin(a)*r*.48,Math.cos(a)*r*.48,0,r*.13,r*.96,depth,0,0,-a);}
    for(let i=0;i<teeth;i++){if(missing.includes(i))continue;const a=i*2*Math.PI/teeth;block(g,m,Math.sin(a)*r*.94,Math.cos(a)*r*.94,0,r*.16,r*.22,depth,0,0,-a);}
    return g;}
  const gearA=cog(root,.83,26,iron);gearA.position.set(-.65,1.78,-2.31);
  const gearB=cog(root,.58,18,iron,[2,3,4,10,11]);gearB.position.set(.71,1.78,-2.28);gearB.rotation.z=.38;
  const repairedGear=cog(root,.58,18,brass);repairedGear.position.copy(gearB.position);repairedGear.visible=false;
  const gearC=cog(root,.43,14,iron);gearC.position.set(.71,2.75,-2.27);
  const gearShaft=cylinder(root,iron,.71,2.20,-2.12,.075,1.38,'y');
  const shards=new T.Group();root.add(shards);for(let i=0;i<5;i++)block(shards,iron,.02+i*.18,.18,-1.55+random()*.15,.12,.07,.17,.18,random()*3,0);
  // Repair parts have their physical models rather than invisible inventory buttons.
  const sparePaddles=new T.Group();sparePaddles.position.set(-2.56,1.02,1.98);root.add(sparePaddles);for(const y of [0,.16])block(sparePaddles,cleanWood,0,y,0,.67,.15,.35,0,.08,0);
  const shelf=new T.Group();shelf.position.set(-2.47,MILL_LEVEL+.85,.82);root.add(shelf);block(shelf,beam,0,-.08,0,.63,.13,1.17);for(const z of [-.46,.46])block(shelf,beam,0,-.45,z,.12,.69,.10);
  const spareGear=cog(root,.58,18,brass);spareGear.position.set(-2.41,MILL_LEVEL+1.17,.79);spareGear.rotation.y=Math.PI/2;
  // Energy regulator in the loft. A locked power coupling for the future time-travel machine.
  const regulator=new T.Group();regulator.name='Regolatore cronomeccanico';regulator.position.set(-1.83,MILL_LEVEL,-2.02);root.add(regulator);
  block(regulator,beam,0,.52,0,1.52,1.03,.86);block(regulator,iron,0,1.06,0,1.61,.12,.95);block(regulator,brass,0,1.32,-.05,1.32,.42,.64);
  const dial=new T.Group();dial.position.set(0,1.48,.30);regulator.add(dial);cylinder(dial,brass,0,0,0,.41,.13,'z');cylinder(dial,dark,0,0,.075,.35,.035,'z');ring(dial,brass,0,0,.105,.35,.022);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;block(dial,brass,Math.sin(a)*.295,Math.cos(a)*.295,.105,.026,.07,.02,0,0,-a);}
  const needle=new T.Group();dial.add(needle);block(needle,brass,0,.12,.14,.022,.26,.035);cylinder(dial,brass,0,0,.16,.055,.05,'z');
  const powerLamp=new T.Mesh(new T.SphereGeometry(.10,12,8),glow);powerLamp.position.set(.51,1.39,.33);regulator.add(powerLamp);
  const switcher=new T.Group();switcher.position.set(.47,1.10,.34);regulator.add(switcher);block(switcher,iron,0,0,0,.22,.17,.12);block(switcher,brass,0,.16,.05,.05,.29,.05,.50,0,0);block(switcher,rotten,0,.28,.13,.19,.07,.07);
  // Closed belt-and-pipe route up to the regulator, giving the coupling a physical origin.
  for(const y of [3.20,3.70,4.15])cylinder(root,iron,.71,y,-2.40,.075,.58,'y');
  cylinder(root,brass,-.60,4.15,-2.40,.085,2.68,'x');cylinder(root,brass,-1.83,3.89,-2.40,.085,.60,'y');
  for(const x of [-2.7])for(const z of [-2.2,2.2])staticBlock(beam,x,1.46,z,.19,2.70,.19);
  // Millwright's workshop. Keep the centre and the stair landings free.
  for(let j=0;j<20;j++)for(let i=0;i<16;i++)
    staticBlock(stone,-2.84+i*.38,.112,-2.44+j*.255,.372,.026,.249,0,0,0,.68+random()*.44);
  for(const x of [-2.09,-.77,.57]){
    staticBlock(beam,x,2.57,0,.15,.19,5.08);
    staticBlock(beam,x,5.21,0,.17,.22,5.10);
    for(const d of [-1,1])staticBlock(rotten,x,4.87,d*2.15,.13,.14,1.04,-d*.72);
  }
  // Instrument cabinet with brass pulls, ledgers and a wall of spare tools.
  for(const y of [2.96,3.53,4.13,4.73])staticBlock(rotten,-1.23,y,2.27,2.1,.08,.42);
  for(const x of [-2.23,-1.23,-.23])staticBlock(beam,x,3.84,2.27,.09,1.88,.43);
  for(let i=0;i<6;i++){
    const x=-2.05+i*.327;
    staticBlock(plank,x,3.24,2.23,.298,.46,.39);
    staticBlock(iron,x,3.25,2.0,.085,.064,.076);
  }
  for(let i=0;i<12;i++){
    const h=.29+random()*.18;
    staticBlock([rotten,moss,plank][i%3],-2.09+i*.15,3.58+h/2,2.26,.126,h,.31,0,0,.025);
  }
  for(let i=0;i<5;i++){
    const x=-2.09+i*.39;
    staticBlock(plank,x,1.72,2.39,.047,.55,.055);
    staticBlock(iron,x,1.98,2.36,.21,.103,.08);
  }
  staticBlock(beam,-1.31,1.86,2.46,2.09,.11,.08);
  for(const y of [.42,1.04,2.43])staticBlock(beam,-.54,y,-2.46,2.95,.16,.18);
  for(const x of [-1.76,1.02])staticBlock(beam,x,1.3,-2.43,.17,2.38,.22);
  for(const x of [-1.66,-.32])for(const y of [2.27,4.64]){
    const z=x< -1?-1.26:1.55;
    staticBlock(iron,x,(y+(y>3?5.19:2.56))/2,z,.031,(y>3?5.19:2.56)-y,.031);
    staticBlock(amber,x,y,z,.165,.29,.165);
    for(const k of [-1,1])staticBlock(iron,x,y+.16*k,z,.25,.046,.25);
  }
  // River elevation and eastern gable. The mill race passes under the outer bearing.

  const facade=new T.Group(); root.add(facade);
  function wall(e,m,u,y,out,w,h,d,angle=0){
    if(e)staticBlock(m,W+out,y,u,d,h,w,-angle,0,0);
    else staticBlock(m,u,y,-D-out,w,h,d,0,0,angle);
  }
  for(const east of [false,true]){
    const span=east?D:W;
    wall(east,lime,0,4.14,.20,span*2,2.4,.11);
    for(const y of [.34,2.88,5.32])wall(east,y<1?stone:beam,0,y,.27,span*2+.32,.23,.26);
    for(const u of [-span,0,span])wall(east,beam,u,4.10,.29,.19,2.58,.22);
    for(const side of [-1,1]){
      const u=side*span*.48;
      wall(east,beam,side*span,1.55,.23,.24,2.86,.24);
      wall(east,beam,side*(span-.43),3.49,.28,.14,1.34,.16,-side*.54);
      wall(east,beam,side*(span-.43),4.79,.28,.14,1.24,.16,side*.54);
      for(const y of east?[1.57,4.17]:side===1?[1.57,4.17]:[4.17]){
        wall(east,dark,u,y,.31,1.10,1.41,.14);
        wall(east,side===1&&y>3?dark:amber,u,y,.395,.87,1.14,.025);
        for(const k of [-1,1]){
          wall(east,rotten,u+k*.51,y,.43,.105,1.43,.17);
          wall(east,plank,u,y+.66*k,.44,1.27,.12,.25);
        }
        wall(east,beam,u,y,.43,.057,1.22,.08);
        for(const k of [-1,1])wall(east,beam,u,y+k*.19,.43,.95,.05,.08);
        if(side===1){wall(east,rotten,u,y+.14,.51,1.20,.16,.07,.29);wall(east,rotten,u,y-.22,.52,1.22,.13,.06,-.13);}
      }
    }
  }
  for(let k=-8;k<=8;k++){
    const h=1.5-Math.abs(k)*.166;
    wall(true,rotten,k*.306,5.44+h/2,.095,.297,h,.15);
  }
  for(const k of [-1,1])wall(true,beam,k*1.49,6.21,.21,3.54,.19,.23,-k*.47);
  wall(true,beam,0,6.16,.22,.21,1.54,.2);
  // Chimney, projecting eaves and braced masonry footings
  staticBlock(stone,-2.14,6.63,.69,.66,2.21,.69);
  for(const y of [7.46,7.77])staticBlock(mortar,-2.14,y,.69,.82,.13,.84);
  for(let i=-3;i<=3;i++)staticBlock(beam,i*.95,5.21,-3.04,.15,.19,.97,.45);
  for(const x of [-2.88,2.88]){
    staticBlock(stone,x,.57,-3.15,.62,1.57,.96);
    staticBlock(beam,x,1.8,-3.27,.27,2.6,.27);
    staticBlock(rotten,x,2.83,-3.44,.32,.28,1.52);
    staticBlock(beam,x,2.19,-3.59,.18,1.47,.18,-.56);
  }
  staticBlock(iron,-.65,1.78,-3.52,.38,.38,1.98);
  for(const k of [-1,1]){
    staticBlock(stone,-.65+k*.55,.16,-5.62,.47,.86,.54);
    staticBlock(rotten,-.65+k*.36,1.03,-5.62,.22,1.53,.24,0,0,k*.32);
  }
  staticBlock(beam,-.65,1.62,-5.62,1.56,.23,.34);
  cylinder(facade,iron,-.65,1.78,-5.52,.21,.76);
  cylinder(facade,brass,-.65,1.78,-5.94,.13,.1);
  for(const [m,c] of [[stone,0x444342],[rotten,0x493a2b],[beam,0x332b24],[plank,0x524331],[iron,0x393b3b],[slate,0x30363c],[lime,0x49453d],[mortar,0x343434]]){
    m.emissive.setHex(c);m.emissiveIntensity=1.48;
  }
  const surfaces=[stone,mortar,rotten,beam,plank,iron,slate,moss,glass,lime,amber,dark];
  const shell=new T.Group();root.add(shell);
  for(const [m,arr] of batches){const mesh=new T.InstancedMesh(unit,m,arr.length);mesh.name='Mulino · struttura '+m.id;for(let i=0;i<arr.length;i++){mesh.setMatrixAt(i,arr[i].mx);mesh.setColorAt(i,new T.Color().setScalar(arr[i].tint));}mesh.computeBoundingSphere();mesh.receiveShadow=mode==='pc';shell.add(mesh);}
  if(typeof process!=='undefined'&&process.env?.MILL_EXPORT)console.log(JSON.stringify([...batches].flatMap(([m,arr])=>arr.map(a=>[surfaces.indexOf(m),a.tint,a.mx.elements]))));
  // Blender 4.3 corner attributes: position and metric UV in mm, linear illumination in percent.
  const detailed=new T.Group(), distant=new T.Group();root.add(detailed,distant);
  detailed.visible=distant.visible=false;
  for(const [x,y,z,w,h,d,m,tilt] of [[0,2.72,0,6.24,5.46,5.44,stone,0],[0,6.235,-1.55,6.9,.2,3.54,slate,-slope],[0,6.235,1.55,6.9,.2,3.54,slate,slope]])block(distant,m,x,y,z,w,h,d,tilt);
  let ready=false;
  const baked=import('./devlan-mulino-bake.mjs?v=240').then(async({default:packed})=>{
    const stream=new Blob([Uint8Array.from(atob(packed),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'));
    const data=await new Response(stream).json();
    for(const [id,arr] of Object.entries(data)){
      const pos=[],uv=[],color=[],idx=[];let first=0;
      for(let j=0;j<arr.length;){
        if(arr[j]===null){for(let k=first+2;k<pos.length/3;k++)idx.push(first,k-1,k);first=pos.length/3;j++;continue;}
        pos.push(arr[j]/1000,arr[j+1]/1000,arr[j+2]/1000);const tile=[1.36,2.4,1.4,1.8,1.52,.68,1.75,1,1,3.8][id]||1;
        uv.push(arr[j+3]/(1000*tile),arr[j+4]/(1000*tile));
        color.push(arr[j+5]/100,arr[j+6]/100,arr[j+7]/100);j+=8;
      }
      const geo=new T.BufferGeometry();geo.setIndex(idx);
      for(const [key,values,size] of [['position',pos,3],['uv',uv,2],['color',color,3]])geo.setAttribute(key,new T.Float32BufferAttribute(values,size));
      geo.computeVertexNormals();geo.computeBoundingSphere();
      const source=surfaces[id],m=source.clone();m.vertexColors=true;
      // Preserve baked lamp spill in the unlit portions of the DevLAN grid.
      const light=new T.Float32BufferAttribute(color.map((v,i)=>Math.max(0,v-.58)*[.18,.136,.096][i%3]),3);
      geo.setAttribute('millLight',light);
      m.onBeforeCompile=shader=>{
        shader.vertexShader='attribute vec3 millLight; varying vec3 vMillLight;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMillLight=millLight;');
        shader.fragmentShader='varying vec3 vMillLight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vMillLight;');
      };m.needsUpdate=true;
      m.customProgramCacheKey=()=> 'mill-baked-241-'+id;
      bind(source,m);
      const obj=new T.Mesh(geo,m);obj.name='DevLAN · Blender '+id;obj.receiveShadow=!low;detailed.add(obj);
    }
    ready=true;return true;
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
  for(const g of [door,sluice,gate,driftwood,lever,handle,gearA,gearB,repairedGear,gearC,shards,sparePaddles,shelf,spareGear,regulator,dial,needle,switcher])batchBlocks(g);
  // Limited particle effect, only active while water is moving the repaired wheel.
  const droplets=new T.InstancedMesh(new T.SphereGeometry(.038,6,4),mat(0xa2c3c4,.38,.04,{transparent:true,opacity:.6}),low?22:42);root.add(droplets);droplets.visible=false;droplets.frustumCulled=false;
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
    if(inside&&!s.gearFound&&y>2.1)add(spareGear,'Raccogli l’ingranaggio di ricambio',change(()=>{s.gearFound=true;spareGear.visible=false;}));
    if(inside&&!s.gearFixed&&y<1.45)add(gearB,s.gearFound?'Sostituisci l’ingranaggio rotto':'Ingranaggio rotto — cerca il ricambio al piano superiore',s.gearFound?change(()=>{s.gearFixed=true;gearB.visible=false;repairedGear.visible=true;shards.visible=false;},'drop'):null,2.7,.15);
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
    distant.visible=next===2;detailed.visible=ready&&next===0;shell.visible=!distant.visible&&!detailed.visible;
    if(next!==level){for(const [obj] of props){
      if(obj===sign||obj===door||obj===sluice||obj===lever||obj===driftwood||obj.geometry?.type==='ShapeGeometry')continue;
      obj.traverse(o=>{if(o.isMesh)o.layers.mask=next===0?1:0;});
    }level=next;}

    const powered=millPowered(s);millAdvance(s,dt);speed=T.MathUtils.lerp(speed,powered?.58:0,1-Math.exp(-dt*1.3));phase+=dt*speed;
    wheel.rotation.z=phase;gearA.rotation.z=phase;repairedGear.rotation.z=-phase*.83/.58+.38;gearC.rotation.z=phase*.83/.43;
    gate.position.y=T.MathUtils.lerp(gate.position.y,s.sluiceOpen?1.12:0,1-Math.exp(-dt*1.5));handle.rotation.z=T.MathUtils.lerp(handle.rotation.z,s.sluiceOpen?.48:-.42,1-Math.exp(-dt*2));
    needle.rotation.z=2.33-4.66*s.charge;glow.emissiveIntensity=s.activated?1.85:millCanActivate(s)?.9:.12+.45*s.charge;
    const near=rig.position.y>-.3&&Math.hypot(rig.position.x-MILL_ORIGIN.x,rig.position.z-MILL_ORIGIN.z)<24;
    root.visible=rig.position.y>-.3;droplets.visible=near&&speed>.03;
    if(droplets.visible){for(let i=0;i<droplets.count;i++){const p=(time*.001*1.3+i*.173)%1;tmp.position.set(-.65+(i%7-3)*.10+p*.52,-.13+Math.sin(p*Math.PI)*(.14+(i%5)*.08),-4.76+(i%9-4)*.09);tmp.rotation.set(0,0,0);tmp.scale.setScalar(1-p*.45);tmp.updateMatrix();droplets.setMatrixAt(i,tmp.matrix);}droplets.instanceMatrix.needsUpdate=true;}
  }
  function restore(value){
    const v=value||{};Object.assign(s,millState());
    for(const k of ['paddleFound','paddleFixed','gearFound','gearFixed','cleared','sluiceOpen','activated'])s[k]=v[k]===true;
    if(s.paddleFixed)s.paddleFound=true;if(s.gearFixed)s.gearFound=true;
    if(!s.paddleFixed||!s.gearFixed||!s.cleared)s.sluiceOpen=false;
    s.charge=millPowered(s)&&Number.isFinite(v.charge)?clamp(v.charge,0,1):0;
    if(!millCanActivate(s))s.activated=false;
    sparePaddles.visible=!s.paddleFound;brokenPaddles.visible=!s.paddleFixed;newPaddles.forEach(o=>o.visible=s.paddleFixed);
    spareGear.visible=!s.gearFound;gearB.visible=!s.gearFixed;repairedGear.visible=s.gearFixed;shards.visible=!s.gearFixed;driftwood.visible=!s.cleared;
    gate.position.y=s.sluiceOpen?1.12:0;handle.rotation.z=s.sluiceOpen?.48:-.42;speed=0;phase=0;
  }
  function recover(){
    const p=rig.position;
    if(p.y<-.3||Math.abs(p.x-MILL_ORIGIN.x)>W+.39||Math.abs(p.z-MILL_ORIGIN.z)>D+.4||!millBlocked(p.x,p.z,p.y))return;
    p.set(MILL_ORIGIN.x-.55,p.y>1.55?MILL_LEVEL:.12,MILL_ORIGIN.z);
  }
  return {root,baked,recover,state:s,target,update,blocked:millBlocked,floor:millFloor,inside:millInside,snapshot:()=>({...s}),restore,canActivateTimeMachine:()=>millCanActivate(s),isTimeMachineEnabled:()=>s.activated};
}
