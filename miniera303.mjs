import * as T from "three";
const moonDirection=new T.Vector3(.18,1,-.30).normalize();
let tile;

function noiseTexture(){
  if(!tile){
    const bytes=new Uint8Array(128*128);
    let seed=1897;
    for(let i=0;i<bytes.length;i++){
      seed=seed*16807%2147483647;
      bytes[i]=seed>>>23;
    }
    tile=new T.DataTexture(bytes,128,128,T.RedFormat);
    tile.minFilter=tile.magFilter=T.LinearFilter;
    tile.wrapS=tile.wrapT=T.RepeatWrapping;
    tile.needsUpdate=true;
  }
  return tile;
}
const mine          = [
  [-21,6,9,11,9], [-15,2,6,4,5], [-8,5,3.4,2.7,2.2], [-5,7,2,1.6,1.1],
  [-20,-18,8,7,8], [-10,-15,6,3,4], [-4,-12,3,2,2],
  [20,-3,8,6,8], [12,-5,4.6,3.1,4.3], [7,-7,2.1,2.7,1.9],
  [17,15,9,6,6], [6,16,5.6,4.4,3.8], [2,13,2.4,2.1,1.1],
  [3,-23,10,5,7], [-8,23,9,5,5],
];

// Bake the facets, UVs and moon-facing colour into one buffer. No collision
// meshes, dynamic lights, render targets or per-boulder scene nodes.
function rockBanks(ridges, shale) {
  const positions         =[], colors         =[], uv         =[];
  let seed=1897;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const edge=new T.Vector3(), normal=new T.Vector3();
  function face(a,b,c) {
    normal.subVectors(b,a).cross(edge.subVectors(c,a)).normalize();
    const light=.13 + .88*Math.max(0,normal.dot(moonDirection));
    const top=Math.abs(normal.y)>.68, alongX=Math.abs(normal.x)>.7;
    for (const p of [a,b,c]) {
      const shade=light*(.43+.57*T.MathUtils.smoothstep(p.y,0,1.6));
      colors.push(.37*shade+.035,.64*shade+.078,.93*shade+.15);
      positions.push(p.x,p.y,p.z);
      uv.push((!top && alongX?p.z:p.x)/4,(top?p.z:p.y)/4);
    }
  }
  function crag(x,z,w,d,h) {
    const count=8, start=random()*6.28, tilt=random()*.48-.24;
    const base            =[], rim            =[];
    for(let i=0;i<count;i++){
      const angle=start+(i+random()*.4)*Math.PI*2/count;
      const u=Math.cos(angle)*(.77+random()*.4), v=Math.sin(angle)*(.76+random()*.37);
      base.push(new T.Vector3(x+w*u,-.48,z+d*v));
      rim.push(new T.Vector3(x+w*(.61*u+.12),h*(.72+tilt*u+random()*.22),z+d*(.7*v-.08)));
    }
    const crest=new T.Vector3(x+w*.14,h,z);
    for(let i=0;i<count;i++){
      const j=(i+1)%count;
      face(base[i],rim[i],base[j]);
      face(base[j],rim[i],rim[j]);
      face(rim[i],crest,rim[j]);
    }
  }
  for(const [x,z,w,d,h] of ridges){
    crag(x,z,w,d,h);
    for(let i=0;i<4;i++){
      const a=i*1.57+random();
      crag(x+w*.68*Math.cos(a),z+d*.7*Math.sin(a),w*.47,d*.51,h*(.26+random()*.49));
    }
  }
  const coarse=positions.length/3;
  for(const [x,z,w,d,h] of ridges)for(let i=0;i<8;i++){
    const a=i*.785+random()*.55, s=.06+random()*.17;
    crag(x+w*1.09*Math.cos(a),z+d*1.08*Math.sin(a),w*s,d*s,h*s);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:shale,vertexColors:true,fog:false}));
  mesh.name="Shale banks";
  return {mesh,coarse};
}

function ravineBasin(shale,time){

  const height=-22.9;
  const banks=rockBanks(mine,shale);
  // Match the footprint of the streams at water level, including the thin
  // secondary curtain in the ruins. Everything stays in local coordinates.
  const falls=[-9,-10,10,-12];
  const lake=new T.PlaneGeometry(70,70);
  lake.rotateX(-Math.PI/2);
  const water=new T.ShaderMaterial({
    uniforms:{time,grain:{value:noiseTexture()},falls:{value:new T.Vector4(...falls)},
      span:{value:2.45}, tint:{value:new T.Color(0x233d55)}},
    vertexShader:`
      varying vec2 basin;
      varying vec3 eye;
      void main(){
        basin=position.xz;
        eye=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 basin;
      varying vec3 eye;
      uniform float time,span;
      uniform vec4 falls;
      uniform sampler2D grain;
      uniform vec3 tint;
      void main(){
        vec2 st=basin*vec2(.029,.086);
        float chop=texture2D(grain,st+vec2(.003,.017)*time).r;
        float fine=texture2D(grain,st.yx*1.82-vec2(.024,.005)*time).r;
        float swell=chop*.65+fine*.35;
        vec2 shape=vec2(.62,1.);
        float r=min(length((basin-falls.xy)*shape),length((basin-falls.zw)*shape))/span;
        r=min(r,min(length((basin-vec2(-12.,6.))*vec2(1.,.62)),length((basin-vec2(9.,14.))*.73))/span);
        float crest=sin(17.*r-4.1*time+2.6*swell);
        float foam=(1.-smoothstep(.19,1.03,r+.39*(chop-.5)))*(.4+.6*fine)
                    +max(0.,crest-.59)*(1.-smoothstep(.55,2.6,r));
        vec3 view=normalize(eye);
        float streak=abs(view.x+.18+.23*(swell-.5));
        float glint=(1.-smoothstep(.015,.23,streak))*smoothstep(.4,.96,swell);
        vec3 rgb=vec3(.003,.016,.03)+vec3(.009,.058,.094)*swell;
        rgb+=vec3(.13,.25,.36)*glint+vec3(.36,.58,.69)*foam;
        // A bounded haze leaves a visible waterline even from the top bridge.
        gl_FragColor=vec4(mix(rgb,tint,.44*smoothstep(14.,55.,length(eye))),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const group=new T.Group();
  group.name="Distant basin";
  group.position.y=height;
  group.add(new T.Mesh(lake,water),banks.mesh);
  return {group, lod(eyeHeight,bias){
    const geo=banks.mesh.geometry;
    geo.setDrawRange(0,eyeHeight-height>30*bias ? banks.coarse : geo.getAttribute("position").count);
  },dispose(){
    lake.dispose();water.dispose();
    banks.mesh.geometry.dispose();banks.mesh.material.dispose();
  }};
}

// Reuse Nightlow's moon and lamp colours with V302's own lantern positions.
// No render targets or additional dynamic lights. Each eye uses its own view.
export function installMine303({groups,mats,cliffColor,haze,tick,sites,lampCentres,sections,hemi,sun,scene,renderer,mobile}){
  const basin=ravineBasin(mats.Rock.map,tick);
  groups.Ravine.add(basin.group);
  const oldLake=groups.Ravine.getObjectByName('Ravine_Lake');
  if(oldLake)oldLake.visible=false;
  haze.opacity=.055;
  const rail=mats.Steel.clone();
  rail.roughness=.21;rail.metalness=.78;
  const mode={value:0}, influence={value:1};
  const count=mobile||new URLSearchParams(location.search).get('mode')==='vr'?6:10;
  const lamps={value:Array.from({length:count},()=>new T.Vector3())};
  const bridgeSites=sites.filter(({gr})=>gr===groups.Bridge||gr===groups.Lift);
  const positions=bridgeSites.map(()=>new T.Vector3());
  const seen=new Set();
  function install(mesh){
    if(mesh.geometry?.attributes.railGauge)mesh.material=rail;
    const m=mesh.material;
    if(!m?.isMeshStandardMaterial||m.transparent||seen.has(m))return;
    seen.add(m);
    // The triplanar cliff normal belongs to rock_face_03, not the gallery shale.
    if(m.map===cliffColor)m.roughness=.54;
    const wet=m.map===mats.Rock.map&&m.bumpMap!=null;
    if(wet){m.roughness=.26;m.bumpScale=.14}
    const previous=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'-mine303-'+count+'-'+wet+'-'+(m===rail);
    m.onBeforeCompile=function(shader,r){
      previous.call(this,shader,r);
      Object.assign(shader.uniforms,{mineDepth:mode,mineWeight:influence,mineLamps:lamps});
      if(m===rail)shader.vertexShader='attribute float railGauge;varying float gauge;\n'+
        shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngauge=railGauge;');
      shader.fragmentShader=`
        uniform float mineDepth,mineWeight;
        uniform vec3 mineLamps[${count}];
        ${m===rail?'varying float gauge;':''}
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(mineWeight>0.001){
          vec3 wp=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
          vec3 nn=normalize((vec4(normal,0.)*viewMatrix).xyz);
          float d2=9.;
          for(int i=0;i<${count};i++){
            vec3 delta=wp-mineLamps[i];d2=min(d2,dot(delta,delta));
          }
          float ll=1.-smoothstep(.15,2.95,sqrt(d2));
          vec3 surface=sqrt(max(diffuseColor.rgb,vec3(0.)));
          float moon=mix(.32,.069,mineDepth)*(.26+.74*max(0.,dot(nn,normalize(vec3(.18,1.,-.30)))));
          outgoingLight+=mineWeight*(moon*vec3(.347,.468,.745)*.9*(.05+.86*surface)
            +vec3(.023,.042,.107)*.35*surface*min(1.,moon*6.)
            +ll*ll*.60*vec3(1.,.43,.125)*(.034+1.15*surface));
          ${wet?`
            vec3 v=normalize(cameraPosition-wp);
            float f=pow(1.-clamp(abs(dot(v,nn)),0.,1.),2.);
            float streak=sin(wp.x*6.+wp.z*5.+sin(wp.y*2.+wp.z*6.)*.6)+sin(wp.z*13.+wp.x*16.+wp.y*.65)*.45;
            float wetness=mineDepth*mineWeight*(.25+.75*smoothstep(-.7,.78,streak));
            float glint=pow(max(0.,dot(reflect(-v,nn),normalize(vec3(.16,.76,-.55)))),12.);
            outgoingLight*=1.-.33*wetness;
            outgoingLight+=wetness*smoothstep(.01,.32,texture2D(map,vMapUv).r)*(.52+.65*glint)*
              (vec3(.11,.21,.34)*(f*.22+glint*.86)+ll*ll*vec3(.95,.48,.16)*(f*.36+glint*.65));
          `:''}
          ${m===rail?`
            vec3 rv=reflect(normalize(wp-cameraPosition),nn);
            float top=smoothstep(.15,.94,nn.y);
            float sheen=pow(max(0.,dot(rv,normalize(vec3(0.,.32,1.)))),14.);
            float band=exp(-pow(abs(gauge-.738)*63.,2.));
            float mask=(.26+.68*band)*(.42+1.25*texture2D(map,vMapUv).r)*smoothstep(.48,.63,gauge)*(1.-smoothstep(.81,.88,gauge));
            outgoingLight+=mineWeight*mask*(vec3(.14,.25,.38)*(.035+top*(.13+.55*sheen))
              +vec3(.86,.43,.13)*top*pow(.5+.5*cos(wp.z*1.57),4.)*.29);
          `:''}
        }
        #include <opaque_fragment>
      `);
    };
    m.needsUpdate=true;
  }
  for(const g of [groups.Bridge,groups.Lift,groups.Ravine,groups.Workshop])g.traverse(install);
  for(const {block} of sections)block.traverse(install);
  const sunColor=sun.color.clone(),sunPos=sun.position.clone(),moonPos=new T.Vector3(.18,1,-.3),blue=new T.Color(0x9fb6e0);
  const exterior=new T.Color(0x233d55),interior=new T.Color(0x141619);

  return function update303(camera,h,d,annex){
    const t=T.MathUtils.smoothstep(d,16,31);
    const w=annex?0:Math.max(t,1-T.MathUtils.smoothstep(-h,3,11));
    mode.value=t;influence.value=w;
    basin.lod(camera.position.y,(mobile||renderer.xr.isPresenting) ? .65 : 1);
    sun.position.copy(sunPos).lerp(moonPos,w);
    sun.color.copy(sunColor).lerp(blue,w);
    if(w===0)return;
    {
      scene.fog.color.copy(exterior).lerp(interior,t);
      scene.fog.density=T.MathUtils.lerp(.034,T.MathUtils.lerp(.025,.042,t),w);
    }
    hemi.intensity=T.MathUtils.lerp(hemi.intensity,1.55-.09*t,w);
    sun.intensity=T.MathUtils.lerp(sun.intensity,1.02-.40*t,w);
    if(t>.5){
      const start=Math.max(0,Math.min(lampCentres.length-count,Math.round((d-12)/4)-Math.floor(count/2)));
      for(let i=0;i<count;i++)lamps.value[i].copy(lampCentres[start+i]);
    }else{
      bridgeSites.forEach(({gr,p},i)=>{positions[i].copy(p).add(gr.position);positions[i].y+=.29});
      positions.sort((a,b)=>a.distanceToSquared(camera.position)-b.distanceToSquared(camera.position));
      for(let i=0;i<count;i++)lamps.value[i].copy(positions[i%positions.length]);
    }
  };
}
