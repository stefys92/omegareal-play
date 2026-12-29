// V125 — rotating, normalized three-dimensional VR inventory.
export function createBackpack(T){
 const root=new T.Group();root.name='Zaino in cuoio 3D';root.visible=false;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const c=canvas.getContext('2d');c.fillStyle='#63402a';c.fillRect(0,0,256,256);let seed=72;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};for(let i=0;i<18000;i++){const x=rnd()*256,y=rnd()*256;c.fillStyle=rnd()>.5?'rgba(0,0,0,.12)':'rgba(235,192,132,.09)';c.fillRect(x,y,1+rnd()*3,1+rnd()*2);}const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 const leather=new T.MeshStandardMaterial({map:tex,color:0xbb8860,roughness:.88,bumpMap:tex,bumpScale:.009}),edge=new T.MeshStandardMaterial({color:0x352017,roughness:.85}),lining=new T.MeshStandardMaterial({color:0x211817,roughness:1}),brass=new T.MeshStandardMaterial({color:0xb68b49,metalness:.65,roughness:.42}),thread=new T.LineBasicMaterial({color:0xd9b080}),gold=new T.MeshStandardMaterial({color:0xeac26e,metalness:.6,roughness:.35,emissive:0x62451c,emissiveIntensity:.3});
 const shell=new T.Group(),lid=new T.Group();root.add(shell,lid);const mesh=(g,m,x,y,z,p=shell)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);p.add(a);return a;};const box=(x,y,z,w,h,d,m=leather,p=shell)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
 function rounded(w,h,d,r,m,x,y,z,p=shell){const s=new T.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:2,steps:1,curveSegments:5});g.translate(0,0,-d/2);return mesh(g,m,x,y,z,p);}
 rounded(.64,.72,.07,.095,leather,0,0,-.17);rounded(.64,.09,.32,.035,leather,0,-.31,0);rounded(.075,.62,.32,.025,leather,-.29,0,0);rounded(.075,.62,.32,.025,leather,.29,0,0);rounded(.53,.61,.025,.06,lining,0,0,-.12);
 for(const x of [-.21,.21]){rounded(.07,.62,.025,.025,edge,x,0,-.225);const loop=mesh(new T.TorusGeometry(.105,.026,8,24),leather,x,.06,-.255);loop.scale.y=2.2;}
 const handle=mesh(new T.TorusGeometry(.10,.024,8,24,Math.PI),edge,0,.36,-.12);
 lid.position.set(0,.35,-.10);const flap=rounded(.65,.38,.07,.07,leather,0,-.16,.19,lid);rounded(.55,.28,.016,.045,edge,0,-.16,.233,lid);
 for(const x of [-.19,.19]){rounded(.075,.35,.025,.015,leather,x,-.16,.25,lid);const buckle=mesh(new T.TorusGeometry(.036,.008,6,4),brass,x,-.23,.275,lid);buckle.rotation.z=Math.PI/4;box(x,-.23,.28,.008,.06,.008,brass,lid);}
 for(const x of [-.29,.29]){const points=[];for(let i=0;i<24;i++){let y=-.28+i*.025;points.push(new T.Vector3(x,y,.173),new T.Vector3(x,y+.012,.173));}shell.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(points),thread));}
 const slots=[];for(let i=0;i<8;i++){const x=(i%4-1.5)*.133,y=(.5-Math.floor(i/4))*.19;const slot=new T.Group();slot.position.set(x,y-.025,.025);shell.add(slot);rounded(.119,.155,.05,.016,edge,0,0,0,slot);rounded(.099,.132,.022,.012,lining,0,0,.032,slot);slots.push(slot);}
 const key=new T.Group();slots[0].add(key);key.position.z=.105;mesh(new T.TorusGeometry(.027,.008,8,20),gold,0,.033,0,key);box(0,-.018,0,.012,.075,.012,gold,key);box(.015,-.047,0,.036,.012,.012,gold,key);box(.015,-.028,0,.028,.01,.012,gold,key);key.visible=false;
 const labelCanvas=document.createElement('canvas');labelCanvas.width=512;labelCanvas.height=128;const labelCtx=labelCanvas.getContext('2d');const labelTex=new T.CanvasTexture(labelCanvas);labelTex.colorSpace=T.SRGBColorSpace;const label=mesh(new T.PlaneGeometry(.58,.145),new T.MeshBasicMaterial({map:labelTex,transparent:true,toneMapped:false}),0,-.46,.13);
 // No inventory-only scene light: opening must not change the renderer's light/shader variant.
 leather.emissive.setHex(0x382012);leather.emissiveIntensity=.32;
 edge.emissive.setHex(0x25150b);edge.emissiveIntensity=.35;
 lining.emissive.setHex(0x241914);lining.emissiveIntensity=.45;
 const miniIron=new T.MeshBasicMaterial({color:0x777d80}),miniGold=new T.MeshBasicMaterial({color:0xc2a16a}),miniWood=new T.MeshBasicMaterial({color:0x79502d}),miniRed=new T.MeshBasicMaterial({color:0x92352a}),miniCloth=new T.MeshBasicMaterial({color:0xb6a18b}),miniGlass=new T.MeshBasicMaterial({color:0xb9c9b8,transparent:true,opacity:.32,depthWrite:false}),miniWax=new T.MeshBasicMaterial({color:0xf3d9a1});
 const miniature={chiave:key};
 const bronze=new T.MeshStandardMaterial({color:0xb28b4f,metalness:.65,roughness:.36,emissive:0x59401c,emissiveIntensity:.42});
 const darkMetal=new T.MeshStandardMaterial({color:0x586165,metalness:.7,roughness:.43,emissive:0x44494a,emissiveIntensity:.35});
 const paper=new T.MeshStandardMaterial({color:0xc9ae76,roughness:.86,emissive:0x755b31,emissiveIntensity:.3});
 const gem=new T.MeshStandardMaterial({color:0x39b98b,metalness:.25,roughness:.24,emissive:0x165f44,emissiveIntensity:.6});
 const fabric=new T.MeshStandardMaterial({color:0xb29b72,roughness:1,emissive:0x675133,emissiveIntensity:.4});
 const blue=new T.MeshStandardMaterial({color:0x487f92,metalness:.25,roughness:.3,emissive:0x294a57,emissiveIntensity:.5});
 const part=(g,m,x,y,z,p)=>mesh(g,m,x,y,z,p);
 const rod=(a,b,r,m,p)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);const o=part(new T.CylinderGeometry(r,r,v.length(),8),m,...A.clone().add(B).multiplyScalar(.5).toArray(),p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;};
 function mini(id,index,build){const g=new T.Group();slots[index].add(g);g.position.z=.105;build(g);g.visible=false;miniature[id]=g;return g;}
 mini('tenaglie',1,g=>{for(const d of [-1,1]){rod([d*.009,.019,0],[d*.039,-.062,0],.006,miniIron,g);rod([d*.009,.02,0],[d*.021,.055,0],.008,miniIron,g);rod([d*.031,-.04,0],[d*.043,-.069,0],.010,miniRed,g);}part(new T.SphereGeometry(.012,8,6),miniGold,0,.02,0,g);});
 mini('lanterna',2,g=>{for(const y of [-.045,.043])part(new T.CylinderGeometry(.032,.036,.012,8),miniIron,0,y,0,g);part(new T.CylinderGeometry(.027,.027,.077,10,1,true),miniGlass,0,0,0,g);for(let j=0;j<4;j++){const a=j*Math.PI/2;rod([Math.cos(a)*.03,-.04,Math.sin(a)*.03],[Math.cos(a)*.03,.04,Math.sin(a)*.03],.003,miniIron,g);}part(new T.CylinderGeometry(.010,.026,.02,8),miniGold,0,.054,0,g);part(new T.TorusGeometry(.016,.004,6,12,Math.PI),miniIron,0,.065,0,g);part(new T.CylinderGeometry(.009,.009,.035,8),miniWax,0,-.024,0,g);});
 mini('fiammiferi',3,g=>{box(0,0,0,.068,.095,.028,miniWood,g);box(0,0,.016,.06,.085,.003,miniRed,g);for(let i=0;i<3;i++){rod([-.018+i*.018,-.015,.02],[-.018+i*.018,.028,.02],.0025,miniWax,g);part(new T.SphereGeometry(.004,6,4),miniGold,-.018+i*.018,.028,.02,g);}});
mini('straccio',4,g=>{
 const pad=part(new T.SphereGeometry(1,12,8),miniGold,0,.015,0,g);
 pad.scale.set(.045,.024,.021);
 for(let i=0;i<3;i++){const o=box(0,-.035+i*.011,.006,.089,.012,.042,miniCloth,g);o.rotation.z=i%2?.09:-.11;}
});
 mini('lente',6,g=>{part(new T.TorusGeometry(.029,.004,6,20),miniGold,0,.025,0,g);rod([0,-.004,0],[0,-.056,0],.006,miniGold,g);});
 mini('innaffiatoio',5,g=>{part(new T.CylinderGeometry(.033,.039,.068,10),miniIron,0,-.012,0,g);rod([.025,-.025,0],[.064,.035,0],.009,miniIron,g);part(new T.CylinderGeometry(.012,.008,.015,8),miniGold,.066,.038,0,g).rotation.z=-.55;const h=part(new T.TorusGeometry(.034,.005,6,14,Math.PI),miniIron,0,.020,0,g);h.rotation.z=Math.PI/2;});
 // Additional physical props, never flat icon planes.
 mini('pala',7,g=>{
  rod([0,-.021,0],[0,.043,0],.003,miniWood,g);
  for(const d of [-1,1])rod([0,.042,0],[d*.013,.057,0],.002,miniIron,g);
  rod([-.013,.057,0],[.013,.057,0],.003,miniWood,g);
  const face=new T.Shape();face.moveTo(-.019,-.012);face.lineTo(.019,-.012);face.lineTo(.017,-.042);face.lineTo(0,-.055);face.lineTo(-.017,-.042);face.closePath();
  part(new T.ExtrudeGeometry(face,{depth:.006,bevelEnabled:false}),miniIron,0,0,-.003,g);
  rod([0,-.027,.004],[0,-.005,.004],.004,miniGold,g);
 });
 mini('pozione',0,g=>{part(new T.SphereGeometry(.034,18,12),blue,0,-.015,0,g).scale.y=1.12;part(new T.CylinderGeometry(.013,.019,.042,12),blue,0,.032,0,g);part(new T.CylinderGeometry(.016,.015,.017,12),miniWood,0,.057,0,g);});
 mini('croce-spezzata',0,g=>{box(0,-.014,0,.018,.10,.018,miniWood,g);box(-.013,.028,0,.066,.018,.018,miniWood,g);box(.033,.037,0,.025,.018,.018,bronze,g).rotation.z=.22;});
 mini('mappa',0,g=>{const m=box(0,0,0,.083,.093,.009,paper,g);m.rotation.z=.13;for(const x of [-.043,.043])part(new T.CylinderGeometry(.008,.008,.10,12),paper,x,0,0,g);for(let i=0;i<4;i++)box(0,-.027+i*.016,.006,.054,.002,.001,miniWood,g).rotation.z=.12;});
 mini('libro',0,g=>{box(0,0,0,.073,.102,.035,paper,g);for(const z of [-.02,.02])box(0,0,z,.083,.11,.008,miniRed,g);box(-.04,0,0,.013,.11,.046,miniWood,g);box(0,0,.025,.035,.045,.003,bronze,g);});
 mini('medaglione',0,g=>{part(new T.CylinderGeometry(.035,.035,.012,24),bronze,0,0,0,g).rotation.x=Math.PI/2;part(new T.SphereGeometry(.023,16,10),gem,0,0,.008,g).scale.z=.3;part(new T.TorusGeometry(.012,.004,8,16),bronze,0,.045,0,g);});
 mini('amuleto',0,g=>{part(new T.OctahedronGeometry(.034),gem,0,-.008,0,g).scale.y=1.3;part(new T.TorusGeometry(.015,.004,8,16),bronze,0,.045,0,g);});
 mini('lettera',0,g=>{box(0,0,0,.094,.068,.015,paper,g);for(const d of [-1,1])rod([d*.046,.033,.01],[0,-.006,.01],.002,miniWood,g);part(new T.CylinderGeometry(.012,.012,.005,16),miniRed,0,-.005,.014,g).rotation.x=Math.PI/2;});
 mini('fiori-secchi',0,g=>{for(let i=0;i<5;i++){const x=(i-2)*.012;rod([0,-.05,0],[x,.045,Math.sin(i)*.012],.0025,miniWood,g);part(new T.SphereGeometry(.012,8,6),miniRed,x,.045,Math.sin(i)*.012,g).scale.y=.55;}});
 mini('anello',0,g=>{part(new T.TorusGeometry(.027,.008,12,32),bronze,0,-.012,0,g);part(new T.CylinderGeometry(.016,.021,.012,12),bronze,0,.018,0,g);part(new T.OctahedronGeometry(.019),gem,0,.033,0,g);});
 mini('cristallo',0,g=>{for(let i=0;i<3;i++){const o=part(new T.OctahedronGeometry(.025),i===1?gem:blue,(i-1)*.025,0,0,g);o.scale.y=1.7+i*.22;o.rotation.z=(i-1)*.2;}});
 // Material depth without adding inventory-only lights or compiling shaders on opening.
 for(const g of Object.values(miniature)){g.traverse(o=>{if(!o.isMesh)return;if(o.material===miniIron)o.material=darkMetal;else if(o.material===miniGold||o.material===gold)o.material=bronze;else if(o.material===miniCloth)o.material=fabric;});}
 function normalize(g){const parent=g.parent;parent?.remove(g);const pos=g.position.clone();g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.setScalar(1);const b=new T.Box3().setFromObject(g),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());g.worldToLocal(center);for(const ch of g.children)ch.position.sub(center);g.scale.setScalar(.105/Math.max(size.x,size.y,size.z,.001));g.position.copy(pos);parent?.add(g);}
 for(const g of Object.values(miniature))normalize(g);
 // The thumbnail never needs the full close-up mesh or its 4K textures.
 import('three/addons/loaders/GLTFLoader.js').then(({GLTFLoader})=>{
  new GLTFLoader().load(new URL('../models/tenaglie-lod.glb',import.meta.url).href,asset=>{
   const g=miniature.tenaglie,model=asset.scene;
   const oxidized=new T.MeshStandardMaterial({color:0x93603d,roughness:.65,metalness:.37});
   model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;o.material=oxidized}});
   g.clear();g.add(model);normalize(g);brighten(model)
  },undefined,()=>{})
 }).catch(()=>{});
 const ownedIds=new Set();let previousIds='';
 function setOwned(ids){const signature=ids.join('|');if(signature===previousIds)return;previousIds=signature;ownedIds.clear();for(const id of ids)ownedIds.add(id);for(const [i,id] of ids.slice(0,8).entries()){const g=miniature[id];if(g){slots[i].add(g);g.position.set(0,0,.105);}}}
 function warm(on){root.visible=on;for(const m of Object.values(miniature))m.visible=on;}

 const toolNames={chiave:'Chiave',lanterna:'Lanterna',tenaglie:'Tenaglie',fiammiferi:'Fiammiferi',straccio:'Spugna e panno',innaffiatoio:'Innaffiatoio',lente:'Lente',pala:'Pala'};
 let pointed='',last='';
 function focus(id){
  pointed=id||'';
  const n=ownedIds.size;
  const text=pointed?(toolNames[pointed]||pointed):n?n+(n===1?' attrezzo':' attrezzi'):'Nessun attrezzo';
  if(text===last)return;
  last=text;labelCtx.clearRect(0,0,512,128);labelCtx.fillStyle='#20120ded';labelCtx.fillRect(5,5,502,118);
  labelCtx.strokeStyle='#c19a60';labelCtx.lineWidth=4;labelCtx.strokeRect(5,5,502,118);
  labelCtx.textAlign='center';labelCtx.fillStyle='#f0d7a2';labelCtx.font='bold 34px Georgia';labelCtx.fillText(text,256,49,478);
  labelCtx.font='24px sans-serif';labelCtx.fillText(pointed?'Grilletto · Seleziona     X · Chiudi':'X · Chiudi zaino',256,91,478);labelTex.needsUpdate=true
 }
 // Clone only the miniature materials. The world and the player's tools may share their maps.
 const previews=new Map();
 function brighten(group){
  group.traverse(o=>{
   if(!o.isMesh||!o.material?.emissive)return;
   const source=o.material;
   if(!previews.has(source)){
    const m=source.clone();
    m.emissive.copy(m.color);m.emissiveMap=m.map;m.emissiveIntensity=.85;
    m.fog=false;m.toneMapped=false;previews.set(source,m)
   }
   o.material=previews.get(source)
  })
 }
 for(const item of Object.values(miniature))brighten(item);
  // Keep the pack in front of nearby masonry while retaining stereo disparity
 // and depth ordering between its own pockets and miniatures.
 const prepared302=new WeakSet(),copies302=new Map();
 function foreground302(node){
  if(!node.material||prepared302.has(node))return;
  prepared302.add(node);
  const copy=m=>{
   if(copies302.has(m))return copies302.get(m);
   const n=m.clone();
   n.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n gl_Position.z = mix(-gl_Position.w, gl_Position.z, 0.045);');
   };
   n.customProgramCacheKey=()=>'vrpack302';
   copies302.set(m,n);return n
  };
  node.material=Array.isArray(node.material)?node.material.map(copy):copy(node.material)
 }

 let openness=0,time=0;function update(open,ids=[]){const now=performance.now(),dt=time?Math.min(.08,(now-time)/1000):.016;time=now;openness=T.MathUtils.lerp(openness,open?1:0,1-Math.exp(-dt*12));root.visible=open||openness>.035;root.scale.setScalar(.78+.22*openness);lid.rotation.x=-openness*1.9;setOwned(ids);for(const [id,m] of Object.entries(miniature)){m.visible=ids.slice(0,8).includes(id);if(root.visible&&m.visible){m.rotation.y=now*.00085;m.rotation.x=.14;}}if(root.visible){root.traverse(foreground302);focus(pointed);}}
 function setCleaningKit(group){
  const pair=miniature.straccio;pair.clear();
  group.getObjectByName('Tools_Rag').position.set(.041,-.028,.018);
  pair.add(group);normalize(pair);brighten(pair);
 }
 function preview(id){
  const source=miniature[id];if(!source)return null;
  const model=source.clone();model.visible=true;model.position.set(0,0,0);
  model.scale.multiplyScalar(2.65);
  return model
 }
 return {root,update,warm,setCleaningKit,focus,mini,preview};
}
