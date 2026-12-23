import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {loadCemeteryMaterial} from './devlan-cemetery.mjs';

const PI=Math.PI, turn=PI*2;
function place(parent,geometry,material,x,y,z){
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,y,z);parent.add(mesh);return mesh
}
function batches(parent){
  const list=new Map();
  function add(m,g,x,y,z){
    if(!list.has(m))list.set(m,[]);
    list.get(m).push(g.translate(x,y,z))
  }
  function box(m,x,y,z,w,h,d){
    const g=new T.BoxGeometry(w,h,d);
    metric(g,.68);add(m,g,x,y,z)
  }
  // Development of a pipe in metres. The seam runs along the underside.
  function pipe(m,x,y,z,r,len,segments=32,period=.65){
    const g=new T.CylinderGeometry(r,r,len,segments,1,false,PI);
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++){
      const side=i<2*(segments+1);
      const u=uv.getX(i),v=uv.getY(i);
      if(side)uv.setXY(i,(x+(v-.5)*len)/period,(u*turn*r+z+y*.7)/period);
      else uv.setXY(i,(u*2*r+y)/period,(v*2*r+z)/period)
    }
    add(m,g.rotateZ(-PI/2).rotateX(PI/2),x,y,z)
  }
  function flush(){
    for(const [m,parts] of list)place(parent,mergeGeometries(parts),m,0,0,0)
  }
  return {add,box,pipe,flush}
}
function metric(g,tile){
  const {position:p,normal:n,uv}=g.attributes;
  for(let i=0;i<p.count;i++){
    const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));
    uv.setXY(i,(a>b&&a>c?p.getZ(i):p.getX(i))/tile,(b>=a&&b>c?p.getZ(i):p.getY(i))/tile)
  }
}
function filterFaces(obj,reject){
  const g=obj.geometry,idx=g.index,p=g.attributes.position,kept=[];
  for(let i=0;i<idx.count;i+=3){
    const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2);
    if(!reject((p.getX(a)+p.getX(b)+p.getX(c))/3,(p.getY(a)+p.getY(b)+p.getY(c))/3,(p.getZ(a)+p.getZ(b)+p.getZ(c))/3))kept.push(a,b,c)
  }
  g.setIndex(kept)
}

// The loading bay ends at -12 m. Overlap the first section of track, without
// relying on the exterior gorge, which is culled below the lift.
export function closePortal(parent,stone,timber,steel){
  const rock=stone(new T.MeshStandardMaterial({color:0x4d5360,side:T.DoubleSide,flatShading:true}));
  const shell=[],beams=[];
  const joints=batches(parent);
  const point=(k,j)=>{
    const a=k*PI/24, f=j/6, r=3.64+.11*Math.cos(2.1*k+j)+.09*Math.sin(1.7*k-j);
    const rect=Math.max(Math.abs(Math.cos(a)),Math.sin(a));
    const u=Math.min(1,f*1.5);
    return [((1-u)*4.34/rect+u*(r-.55))*Math.cos(a),
      -.45+((1-u)*5.03/rect+u*(4.17+(r-3.64)*1.1))*Math.sin(a),-11.13-1.6*f]
  };
  const points=[];
  for(let j=0;j<6;j++)for(let k=0;k<24;k++){
    const a=point(k,j),b=point(k+1,j),c=point(k+1,j+1),d=point(k,j+1);
    points.push(...a,...b,...c,...a,...c,...d)
  }
  const cap=new T.BufferGeometry();
  cap.setAttribute('position',new T.Float32BufferAttribute(points,3));
  cap.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(points.length/3*2),2));
  cap.computeVertexNormals();shell.push(cap);
  const beam=(x,y,z,w,h,d)=>{
    const g=new T.BoxGeometry(w,h,d).translate(x,y,z);metric(g,1.35);beams.push(g)
  };
  for(const s of [-1,1]){
    const opening=s>0?-5.52:-8.67;
    for(const [a,b] of [[-12.14,opening-1.23],[opening+1.23,-1.34]])beam(s*4.04,2,(a+b)*.5,.13,4.2,b-a);
    beam(s*4.04,3.36,opening,.13,1.66,2.52);
    beam(s*3.86,3.98,-6.84,.46,.54,10.96);
    // Lapped staves fill the reveal outside the rail clearance.
    for(let i=0;i<6;i++)beam(s*(2.62+.274*i),2.055,-11.44-(i%2)*.014,.28,4.31,.172);
    for(const y of [.23,2.29,3.83])beam(s*3.29,y,-11.29,1.58,.158,.146);
    beam(s*2.59,1.99,-11.29,.21,4.07,.197);
    beam(s*3.72,1.99,-11.29,.2,4.07,.197);
    for(const y of [.25,2.29,3.82])for(const x of [2.59,3.72]){
      joints.box(steel,s*x,y,-11.172,.22,.21,.044);
      joints.add(steel,new T.CylinderGeometry(.036,.036,.048,6).rotateX(PI/2),s*x,y,-11.131)
    }
    shell.push(new T.BoxGeometry(.4,4.9,2.4).translate(s*3.88,2.08,-12.49).toNonIndexed());
    // Backing for the two service doors and their lintels.
    beam(s*3.83,2.66,s>0?-5.52:-8.67,.24,.29,2.98)
  }
  beam(0,3.98,-11.48,8,.44,.47);
  beam(0,3.66,-11.54,5.3,.28,.33);
  joints.flush();
  shell.push(new T.BoxGeometry(8.35,.42,11.42).translate(0,4.49,-6.87).toNonIndexed());
  place(parent,mergeGeometries(shell),rock,0,0,0);
  place(parent,mergeGeometries(beams),timber,0,0,0)
}

function palette(renderer,brass){
  const gate=loadCemeteryMaterial(T,renderer,'iron',1,1);
  const load=new T.TextureLoader();
  function tex(s,color=false){
    const t=load.load('./assets/devlan-materials/'+s);
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    if(color)t.colorSpace=T.SRGBColorSpace;return t
  }
  const corrosion={map:tex('metallo_arrugginito.webp',true),normalMap:tex('metallo_arrugginito-normal.webp'),roughnessMap:tex('metallo_arrugginito-rough.webp')};
  function metal(set,color,roughness,metalness,amount){
    return new T.MeshStandardMaterial({...set,color,roughness,metalness,side:T.DoubleSide,normalScale:new T.Vector2(amount,amount)})
  }
  const iron=metal(gate,0x6a7074,1,.42,.5);
  const conduit=metal(gate,0x887b74,1,.34,.92);
  const rust=metal(corrosion,0xffd8ad,.89,.28,.7);
  const black=metal(gate,0x373f40,.98,.28,.36);
  const brassTrim=brass.clone();brassTrim.vertexColors=false;brassTrim.color.setHex(0xffda92);brassTrim.metalness=.32;
  // Oxide peeks through the rolled iron. Both texture sets use metric UVs.
  conduit.onBeforeCompile=shader=>{
    shader.uniforms.pitting={value:corrosion.map};
    shader.fragmentShader='uniform sampler2D pitting;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 ox=texture2D(pitting,vMapUv*.57).rgb;
      float pits=smoothstep(.03,.25,ox.r-ox.b);
      diffuseColor.rgb=mix(diffuseColor.rgb,ox*vec3(1.68,.94,.62),.38+.55*pits);
    `)
  };
  const enamel=metal(corrosion,0xffffff,.82,.22,.33);
  enamel.onBeforeCompile=shader=>{
    shader.uniforms.wear={value:gate.map};
    shader.fragmentShader='uniform sampler2D wear;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 base=diffuseColor.rgb;
      vec3 age=texture2D(wear,vMapUv*.74).rgb;
      float bare=smoothstep(.074,.159,base.r-base.b+.23*(age.r-age.b));
      vec3 paint=vec3(.033,.133,.119)*(.53+base.g*3.4+age.g*.74);
      diffuseColor.rgb=mix(paint,base*vec3(1.32,.97,.64),bare);
    `)
  };
  return {iron,conduit,rust,black,brassTrim,enamel}
}

function pipework(room,{iron,conduit,rust,black,brassTrim}){
  const pipes=[[.45,-6.83,.17],[.88,-6.83,.116],[1.8,-4.2,.074],[2,-4.21,.055]];
  // Original GLB batches also hold the drain, frame ribs and grating.
  const shank=room.getObjectByName('Dinamo_Rust'),bands=room.getObjectByName('Dinamo_Steel');
  filterFaces(shank,(_,y)=>y>.15);
  filterFaces(bands,(x,y,z)=>x>3.9&&x<16.2&&Math.abs(x-2*Math.round(x/2)-.055)<.056&&pipes.some(([h,c,r])=>Math.hypot(y-h,z-c)<r*1.31));
  shank.material=rust;bands.material=iron;
  const {box,pipe,flush}=batches(room);
  for(const [y,z,r] of pipes){
    if(z < -5.52)continue; // Leave the entire archive wall clear.
    const side=z< -5.52?-1:1;
    pipe(conduit,10.48,y,z,r,15.08,32,.59);
    for(let j=0;j<8;j++){
      const x=3.19+2*j;
      const R=r*1.39;
      pipe(black,x,y,z,R*.95,.025,24);
      for(const s of [-1,1])pipe(rust,x+s*.034,y,z,R,.055,28);
      for(let k=0;k<6;k++){
        const a=k*PI/3;
        pipe(iron,x,y+1.18*r*Math.sin(a),z+1.18*r*Math.cos(a),Math.min(.018,r*.109),.16,6)
      }
      if(j%2===0){
        pipe(iron,x+.74,y,z,r+.016,.076,24);
        box(iron,x+.74,y,z+side*.176,.067,.067,.36);
        box(rust,x+.74,y,z+side*(y>1?.194:.269),.17,.155,.05)
      }
    }
    pipe(iron,2.966,y,z,r*1.18,.07);
    pipe(black,2.922,y,z,r*.84,.025);
    pipe(brassTrim,3.54,y,z,r+.002,.034)
  }
  // Reinforce the seams between ribs and vertical supports.
  for(let x=3;x<=15;x+=3)for(const d of [-1,1]){
    box(iron,x,1.37,-5.52+d*1.52,.184,.24,.14)
  }
  // Recessed housings support the strip lights at the crown.
  for(let x=3;x<=15;x+=3){
    box(iron,x,2.81,-5.52,.234,.067,.83);
    for(const s of [-1,1])box(black,x+s*.094,2.755,-5.52,.027,.063,.76);
    for(let k=-2;k<=2;k++)box(iron,x,2.726,-5.52+.13*k,.201,.014,.013);
    for(const s of [-1,1])box(rust,x,2.763,-5.52+s*.36,.19,.085,.075)
  }
  flush()
}

function artwork(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  draw(g);
  let seed=1879;
  for(let i=0;i<w*h/62;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    g.fillStyle=i%2?'#592b1036':'#ead5a524';g.fillRect(seed%w,(seed>>>13)%h,1+i%4,2)
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshBasicMaterial({map})
}
function gauge(unit,max){
  return artwork(384,384,g=>{
    g.translate(192,192);
    const paper=g.createRadialGradient(-30,-25,0,0,0,192);
    paper.addColorStop(0,'#f1dfb8');paper.addColorStop(.82,'#d7c59f');paper.addColorStop(1,'#755638');
    g.fillStyle=paper;g.fillRect(-192,-192,384,384);
    g.strokeStyle='#30281f';g.lineWidth=4;g.beginPath();g.arc(0,0,174,0,turn);g.stroke();
    g.textAlign='center';g.textBaseline='middle';
    for(let i=0;i<=30;i++){
      const a=PI*(.8+1.4*i/30),c=Math.cos(a),s=Math.sin(a),r=i%5?144:130;
      g.strokeStyle=g.fillStyle=i>24?'#a23216':'#29231f';g.lineWidth=i%5?3:6;
      g.beginPath();g.moveTo(158*c,158*s);g.lineTo(r*c,r*s);g.stroke();
      g.font='bold 27px Georgia';if(!(i%5))g.fillText(String(max*i/30),103*c,103*s)
    }
    g.fillStyle='#322d27';g.font='bold 44px Georgia';g.fillText(unit,0,76);
    g.font='bold 18px Georgia';g.fillText('K R O N O S',0,118)
  })
}
function plate(text){
  return artwork(1536,178,g=>{
    const gold=g.createLinearGradient(0,0,70,178);
    gold.addColorStop(0,'#80613b');gold.addColorStop(.42,'#e3bf7b');gold.addColorStop(1,'#916739');
    g.fillStyle=gold;g.fillRect(0,0,1536,178);g.strokeStyle=g.fillStyle='#271f1a';g.lineWidth=6;
    g.strokeRect(16,14,1504,150);g.textAlign='center';g.font='bold 105px Georgia';g.fillText(text,768,126,1260)
  })
}
export function equipment(rooms,renderer,brass){
  const set=palette(renderer,brass);
  pipework(rooms.Dinamo,set);
  const unit=rooms.Alternatore;
  const {rust,iron,black,brassTrim,enamel}=set;
  const finishes={Steel:iron,Black:black,Rust:rust,Brass:brassTrim,Paint:enamel};
  for(const o of [...unit.children,...rooms.Rotore.children]){
    if(!o.isMesh)continue;
    const id=o.name.split('_')[1];
    if(/inscription|_Glass|_Lime/.test(o.name)){o.visible=false;continue}
    if(finishes[id]){
      o.material=finishes[id];metric(o.geometry,id==='Rust'?.5:.84)
    }
  }
  // Remove the block-shaped placeholder drips. Wear now follows the casing material.
  filterFaces(unit.getObjectByName('Alternatore_Rust'),(x,y,z)=>x<15.831&&x>15.754&&y>1.345&&y<1.553&&Math.abs(z+5.52)<.812);
  const {add,box,pipe,flush}=batches(unit);
  const face=(g,m,x,y,z)=>{const o=place(unit,g,m,x,y,z);o.rotation.y=-PI/2;return o};
  const label=(w,h,m,x,y,z)=>face(new T.PlaneGeometry(w,h),m,x,y,z);
  // A chipped enamel fascia, the inspection cover and countersunk fasteners.
  box(enamel,15.791,.939,-5.52,.038,1.128,1.59);
  box(black,15.753,.949,-5.098,.041,.904,.595);
  box(enamel,15.728,.958,-5.098,.016,.868,.565);
  for(const z of [-5.36,-4.837])for(const y of [.56,1.354])pipe(brassTrim,15.712,y,z,.015,.022,6);
  for(const y of [.479,1.444])for(const z of [-6.25,-5.69,-5.38,-4.79])pipe(iron,15.761,y,z,.021,.033,6);
  // Folded edges, shallow cooling slots and brass fasteners.
  box(iron,15.756,1.494,-5.52,.045,.045,1.59);
  for(let i=0;i<8;i++){
    const z=-6.166+.094*i;
    box(black,15.764,1.421,z,.026,.057,.058);
    box(enamel,15.747,1.44,z,.035,.033,.075)
  }
  for(const z of [-6.284,-4.756]){
    box(iron,15.759,.948,z,.038,1.09,.042);
    for(const y of [.467,.942,1.418])pipe(brassTrim,15.73,y,z,.014,.028,6)
  }
  for(const z of [-6.39,-4.65]){
    box(rust,15.873,.23,z,.294,.155,.145);
    pipe(brassTrim,15.725,.223,z,.034,.045,6)
  }
  // The slot and the brass lightning symbol sit on the panel below the knobs.
  box(brassTrim,15.712,.557,-5.104,.026,.067,.267);
  box(black,15.695,.557,-5.104,.019,.027,.206);
  const tag=artwork(128,128,g=>{
    g.fillStyle='#22312b';g.fillRect(0,0,128,128);g.fillStyle='#edbd67';
    g.beginPath();for(const [x,y] of [[68,7],[24,72],[57,72],[43,120],[106,50],[73,50],[94,7]])g.lineTo(x,y);g.fill()
  });
  label(.066,.066,tag,15.7,.557,-5.293);
  // Upper counter gets a physical bezel and two separate indicator lamps.
  box(black,15.704,1.19,-5.11,.048,.172,.51);
  for(const y of [1.124,1.256])box(brassTrim,15.677,y,-5.11,.018,.012,.493);
  for(const z of [-5.35,-4.87])box(brassTrim,15.677,1.19,z,.018,.139,.014);
  for(const z of [-5.278,-5.11,-4.942]){
    pipe(brassTrim,15.71,.666,z,.052,.045);
    pipe(black,15.675,.666,z,.037,.046,16);
    box(brassTrim,15.649,.682,z,.008,.031,.007)
  }
  const needles=[],faces=[];
  for(const [z,name,max] of [[-5.235,'V',300],[-4.96,'A',60]]){
    pipe(black,15.697,.91,z,.123,.07);
    add(brassTrim,new T.TorusGeometry(.102,.013,10,48).rotateY(-PI/2),15.664,.91,z);
    const paper=gauge(name,max);faces.push(paper);face(new T.CircleGeometry(.094,48),paper,15.661,.91,z);
    const pivot=new T.Group();unit.add(pivot);pivot.position.set(15.655,.91,z);
    place(pivot,new T.BoxGeometry(.004,.006,.087),new T.MeshBasicMaterial({color:0x85291b}),0,0,.032);
    needles.push(pivot);pipe(black,15.65,.91,z,.011,.014,16)
  }
  // Fan shroud, rivets, concentric hub and structural connections.
  add(iron,new T.TorusGeometry(.392,.027,10,56).rotateY(PI/2),15.58,.94,-5.84);
  for(let k=0;k<12;k++){
    const a=turn*k/12;
    pipe(brassTrim,15.55,.94+.392*Math.sin(a),-5.84+.392*Math.cos(a),.014,.028,6);
  }
  pipe(black,15.455,.94,-5.84,.069,.021);
  pipe(brassTrim,15.431,.94,-5.84,.041,.04,6);
  for(const z of [-6.42,-4.62]){
    box(rust,16.43,.231,z,.99,.085,.085);
    for(const x of [15.79,17.09]){
      box(iron,x,.247,z,.19,.09,.43);
      pipe(iron,x,.416,z,.084,.144);
      add(rust,new T.SphereGeometry(.059,16,10),x,1.65,z);
      add(rust,new T.SphereGeometry(.061,16,10),x,1.8,z+(z<-5.52?.121:-.121))
    }
  }
  for(let i=0;i<3;i++){
    const z=-5.52+(i-1)*.48;
    for(let k=0;k<4;k++)box(black,15.846,1.661,z+(k-1.5)*.069,.043,.081,.028)
  }
  // Connect the segmented exhaust stack to the top cover.
  add(black,new T.CylinderGeometry(.131,.122,.53,24),16.9,1.808,-5.96);
  box(iron,15.747,.322,-5.52,.056,.182,1.35);
  for(const z of [-6.112,-4.928])pipe(black,15.7,.322,z,.018,.043,6);
  // Contact shadows under the feet and the equipment skid.
  const sh=new T.MeshBasicMaterial({transparent:true,opacity:.58,color:0x120e0a,depthWrite:false});
  const pad=artwork(256,256,g=>{
    const f=g.createRadialGradient(128,128,0,128,128,128);
    f.addColorStop(0,'#000000f0');f.addColorStop(.57,'#000000bb');f.addColorStop(1,'#00000000');
    g.fillStyle=f;g.fillRect(0,0,256,256)
  });
  sh.map=pad.map;
  for(const z of [-6.265,-4.775]){
    add(sh,new T.PlaneGeometry(2.61,.91).rotateX(-PI/2),16.43,.026,z);
    box(black,16.42,.046,z,1.65,.045,.211)
  }
  const regular=label(1.263,.145,plate('K R O N O S    •    GX–17'),15.712,.322,-5.52);
  const serial=label(1.263,.145,plate('GX–17    /    REV. 04    •    2089'),15.709,.322,-5.52);
  flush();
  return {serial,animate(engine,t,volts,spent){
    regular.visible=!(engine||spent);serial.visible=engine||spent;
    for(let i=0;i<2;i++){
      faces[i].color.setRGB(.22+volts*1.35,.17+volts*1.18,.12+volts*.86);const a=.822+volts*((i?.698:1.058)+.019*Math.sin(16*t+i));
      needles[i].rotation.x=a*PI
    }
  }}
}
