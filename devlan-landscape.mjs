import {margins215,installMargins215} from './devlan-woodland.mjs?v=215';
// DevLAN 213. Precomputed directional fields, no scene captures or extra lights.
const tau=2*Math.PI;
function stormDome(T,scene,clouds,woods,drift,flash){
  const mat=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,toneMapped:false,
    uniforms:{clouds:{value:clouds},woods:{value:woods},drift,flash},
    vertexShader:`
      varying vec2 coord;
      void main(){
        coord=vec2(1.-uv.x,(uv.y-.5)*3.14159265);
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      varying vec2 coord;
      uniform sampler2D clouds,woods;
      uniform float drift,flash;
      void main(){
        float elev=coord.y;
        vec2 st=vec2(coord.x+drift,(elev+.065)/1.63579633);
        float depth=texture2D(clouds,st).r;
        float trees=texture2D(woods,vec2(coord.x,(51.+elev*652.)/416.)).r;
        float horizon=1.-smoothstep(.0,.45,elev);
        vec3 silver=mix(vec3(.062,.098,.132),vec3(.474,.567,.642),depth);
        silver=mix(silver,vec3(.32,.389,.423),.42*horizon);
        silver+=flash*vec3(.29,.32,.36)*(.42+depth);
        vec3 srgb=mix(silver,vec3(.045,.079,.081),trees*.74);
        srgb=mix(vec3(.196,.247,.271),srgb,smoothstep(-.087,.012,elev));
        srgb=mix(srgb,vec3(.153,.207,.251)+.27*flash,smoothstep(1.40,1.57,elev));
        gl_FragColor=vec4(pow((srgb+.055)/1.055,vec3(2.4)),1.);
        #include <colorspace_fragment>
      }`
  });
  const sky=new T.Mesh(new T.SphereGeometry(1,80,40),mat);
  sky.frustumCulled=false;sky.renderOrder=990;sky.raycast=()=>{};
  sky.name='DevLAN • fronte temporalesco';scene.add(sky);
}

// Build once from the actual placements. Black absorbs direct and ambient light.
function shelter(T,trees,small,patches,plantShade){
  const c=document.createElement('canvas'),s=small?8:20;
  c.width=96*s;c.height=88*s;
  const ctx=c.getContext('2d');
  ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);
  ctx.setTransform(s,0,0,s,36*s,44*s);
  function shade(x,z,w,d,a){
    ctx.save();ctx.translate(x,z);ctx.scale(w,d);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(0,0,0,'+a+')');
    g.addColorStop(.42,'rgba(0,0,0,'+(a*.69)+')');
    g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function foot(x,z,w,d){
    for(let i=1;i<=12;i++){
      const p=i*.075;
      ctx.fillStyle='rgba(0,0,0,'+(.136-i*.009)+')';
      ctx.fillRect(x-w-p,z-d-p,2*(w+p),2*(d+p));
    }
  }
  for(const t of trees){
    shade(t.x,t.z,1.65,1.56,.65);shade(t.x,t.z,.64,.59,.79);
    shade(t.x+.93,t.z+.52,4.33,2.75,.34);
  }
  for(const sign of [-1,1]){
    foot(sign*29,0,.37,32);foot(sign*16,30,13,.4);
    for(let z=-30;z<=30;z+=4)shade(sign*29,z,1.35,1.45,.42);
    for(const k of [-1,1]){
      const x=34+1.16*sign,z=25.7+1.01*k;
      shade(x,z,.63,.36,.78);shade(x,z,.325,.125,.96);
    }
  }
  foot(0,-32,29,.37);foot(40,17,7,4);foot(25.1,10.8,2.8,3.2);
  shade(40,9,1.71,1.71,.76);
  shade(34,25.7,2.55,1.82,.81);shade(34.56,26.06,2.52,1.47,.53);
  shade(34,24.51,1.08,.44,.55);
  // Stamp a soft root shadow per patch using a shared brush.
  const stamp=document.createElement('canvas');stamp.width=stamp.height=32;
  const pen=stamp.getContext('2d'),g=pen.createRadialGradient(16,16,0,16,16,16);
  g.addColorStop(0,'rgba(0,0,0,.49)');g.addColorStop(1,'rgba(0,0,0,0)');
  pen.fillStyle=g;pen.fillRect(0,0,32,32);
  for(const {roots} of patches.values())for(let j=0;j<roots.length;j+=4){
    const r=roots[j+2]*1.17;
    ctx.drawImage(stamp,roots[j]-r,roots[j+1]-r,r*2,r*2);
  }
  for(const sample of plantShade)shade(...sample);
  const a=new T.CanvasTexture(c);a.flipY=false;
  return a;
}

function soilShader(m,soil,cover,clouds,drift,lite){
  const prior=m.onBeforeCompile,key=m.customProgramCacheKey(),road=!!m.roughnessMap;
  const mirror=road&&!lite;
  m.customProgramCacheKey=()=>key+'-213-soil-'+road+mirror;
  m.userData.dlSoil213=true; m.normalScale?.setScalar(road?.76:.74);
  m.onBeforeCompile=function(s,r){
    prior.call(this,s,r);
    Object.assign(s.uniforms,{soil213:{value:soil},cover213:{value:cover},sky213:{value:clouds},drift213:drift});
    s.fragmentShader=`
      uniform sampler2D soil213,cover213,sky213;
      uniform float drift213;
    `+s.fragmentShader.replace('#include <lights_physical_fragment>',`
      vec2 site213=vMapUv*${road?'2.8':'4.2'};
      float root213=texture2D(cover213,(site213+vec2(36.,44.))/vec2(96.,88.)).r;
      float pool213=texture2D(soil213,site213*.056).r;
      float grit213=texture2D(soil213,mat2(.31,-.23,.23,.31)*site213).r;
      float mud213=smoothstep(.22,.72,pool213*.77+grit213*.41);
      float wet213=smoothstep(.42,.72,pool213*.72+grit213*.28);
      vec3 up213=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));
      float flat213=smoothstep(.25,.87,dot(normal,up213));
      wet213*=flat213;
      vec3 ochre213=mix(vec3(.54,.57,.45),vec3(.58,.42,.29),mud213);
      ${road?`
      float lane213=smoothstep(.04,.57,pathInset);
      vec3 stone213=mix(vec3(.92,.85,.66),vec3(1.19,1.04,.84),mud213);
      diffuseColor.rgb*=mix(ochre213,stone213,lane213);
      wet213*=.25+.75*lane213;
      `:`
      diffuseColor.rgb*=ochre213;
      wet213*=.38;
      `}
      diffuseColor.rgb*=(.57+.69*grit213)*(1.-.26*wet213);
      roughnessFactor=mix(max(.69,roughnessFactor),.27,wet213);
      normal=normalize(mix(normal,up213,.64*wet213));
      #include <lights_physical_fragment>
    `).replace('#include <opaque_fragment>',`
      ${mirror?`
      vec3 rd213=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      vec2 reflection213=vec2(.5+atan(rd213.z,rd213.x)*.15915494+drift213,
          (asin(clamp(rd213.y,0.,1.))+.065)/1.63579633);
      float sheen213=texture2D(sky213,reflection213,3.).r;
      float grazing213=1.-clamp(dot(up213,normalize(vViewPosition)),0.,1.);
      outgoingLight+=vec3(.118,.15,.166)*sheen213*wet213*(.16+grazing213*grazing213)*(.44+.95*grit213);
      `:''}
      outgoingLight*=mix(.10,1.,root213);
      #include <opaque_fragment>
    `);
  };
  m.needsUpdate=true;
}

// Instanced ribbons. Shared blades with a spatial index of roots.
function undergrowth(T,scene,rig,trees,paths,graves,clock,flash,mode,low,groups){
  let seed=81253;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const reach=low?9:mode==='vr'?11:12,cell=low?8:10;
  const base=[],ids=[],ramp=[];
  const shape=low?7:mode==='vr'?10:11;
  for(let i=0;i<shape;i++){
    const a=2.4*i+rand()*.45,x=Math.cos(a),z=Math.sin(a);
    const spread=.32+.81*rand(),h=.98-spread*.4+.38*rand(),foot=.08+rand()*.32;
    const w=(low?.035:.021)+rand()*.013,start=base.length/3,shade=.56+rand()*.66;
    function pt(radius,y,width){
      base.push(x*radius+z*width,y,z*radius-x*width);
      // The sign flags extra blades, the magnitude is the tip tint.
      ramp.push(!low&&i>=4?-shade:shade);
    }
    pt(foot,-.07,w);pt(foot,-.07,-w);
    if(low){
      pt(spread,h,0);ids.push(start,start+1,start+2);
    }else if(mode==='pc'){
      pt(foot+spread*.09,h*.46,w*.76);pt(foot+spread*.09,h*.46,-w*.76);
      pt(foot+spread*.32,h*.79,w*.45);pt(foot+spread*.32,h*.79,-w*.45);
      pt(foot+spread*.72,h*(1.27-.57*spread),0);
      ids.push(start,start+1,start+2,start+2,start+1,start+3,start+2,start+3,start+4,
        start+4,start+3,start+5,start+4,start+5,start+6);
    }else{
      pt(foot+spread*.21,h*.62,w*.56);pt(foot+spread*.21,h*.62,-w*.56);
      pt(spread,h*(1.17-.38*spread),0);
      ids.push(start,start+1,start+2,start+2,start+1,start+3,start+2,start+3,start+4);
    }
  }
  const pos=new T.Float32BufferAttribute(base,3),tone=new T.Float32BufferAttribute(ramp,1);
  const ix=new T.Uint16BufferAttribute(ids,1);
  const ground=new T.Vector2();
  const mat=new T.ShaderMaterial({side:T.DoubleSide,fog:true,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),wind213:clock,burst213:flash,viewer213:{value:ground}},
    vertexShader:`
      attribute vec4 tuft213;
      attribute float hue213;
      uniform float wind213,burst213;
      uniform vec2 viewer213;
      varying vec3 leaf213;
      #include <fog_pars_vertex>
      void main(){
        vec2 root=tuft213.xy;
        float range=length(root-viewer213);
        float fade=1.-smoothstep(${(reach*.62).toFixed(2)},${reach.toFixed(1)},range);
        if(hue213<0.) fade*=1.-smoothstep(4.8,7.0,range);
        float phase=tuft213.w;
        float sn=sin(phase),cs=cos(phase);
        vec2 blade=mat2(cs,sn,-sn,cs)*position.xz;
        float wave=sin(dot(root,vec2(.92,.63))+wind213*1.94);
        blade+=vec2(.26,.085)*(.39+.61*wave)*position.y*position.y;
        vec3 p=vec3(root.x,-.025,root.y)+vec3(blade.x,position.y,blade.y)*tuft213.z*fade;
        vec4 mvPosition=viewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mvPosition;
        float straw=smoothstep(.35,.99,sin(phase*3.1+root.x*.31+root.y*.14));
        vec3 bladeTint=mix(vec3(.041,.052,.026),vec3(.105,.081,.039),straw);
        float glint=pow(max(0.,dot(blade,vec2(-.8,.6))),4.);
        leaf213=(bladeTint*(.29+.79*max(position.y,0.))*abs(hue213)
          +vec3(.037,.048,.054)*glint)*(.94+.18*cs+burst213*2.7);
        #include <fog_vertex>
      }`,
    fragmentShader:`
      varying vec3 leaf213;
      #include <fog_pars_fragment>
      void main(){
        gl_FragColor=vec4(leaf213,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });
  const exclusion=[[44.75,-1.6,3.54,3.02],[40,17,7.19,4.24],[25.1,10.8,2.95,3.35],[34,25.7,1.91,1.34],
    [0,-26.1,3.73,4.55],[11,-25,2.64,2.94],[40,21.5,1.61,.62],[22.3,10.8,.5,1.24],
    [0,30,3.2,.72],[0,-21.65,1.6,.6]];
  // A coarse index keeps setup independent of the total number of headstones.
  const lots=new Map();
  for(const g of graves){
    for(let i=Math.floor((g.x-g.w-.22)/4);i<=Math.floor((g.x+g.w+.22)/4);i++)
      for(let j=Math.floor((g.z-g.d-.22)/4);j<=Math.floor((g.z+g.d+.22)/4);j++){
        const key=i+100*j;if(!lots.has(key))lots.set(key,[]);
        lots.get(key).push(g);
      }
  }
  function allowed(x,z){
    if(x>29&&Math.abs(z-3.8)<2.24)return false;
    if(exclusion.some(([u,v,w,d])=>Math.abs(x-u)<w&&Math.abs(z-v)<d))return false;
    if((x-40)**2+(z-9)**2<1.56**2)return false;
    if(lots.get(Math.floor(x/4)+100*Math.floor(z/4))?.some(g=>Math.abs(x-g.x)<g.w+.15&&Math.abs(z-g.z)<g.d+.15))return false;
    return true;
  }
  function verge(x,z){
    let edge=10;
    for(const [u,v,w,d] of paths)edge=Math.min(edge,Math.max(Math.abs(x-u)-w*.5,Math.abs(z-v)-d*.5));
    return edge;
  }
  function put(x,z,size){
    if(!allowed(x,z)||verge(x,z)<-.075)return;
    const i=Math.floor(x/cell),j=Math.floor(z/cell),key=i+j*100;
    if(!groups.has(key))groups.set(key,{x:(i+.5)*cell,z:(j+.5)*cell,roots:[]});
    groups.get(key).roots.push(x,z,size,rand()*tau);
  }
  const density=low?.44:mode==='vr'?.71:1;
  for(let n=0;n<10200*density;n++){
    const x=rand()*82-30,z=rand()*69-32;
    const d=verge(x,z);
    if(d<-.31)continue;
    const edge=d<.62||Math.abs(Math.abs(x)-29)<1.5||Math.abs(z-30)<1.5;
    const patch=Math.sin(.94*x+.63*z)+Math.sin(z*1.47-.43*x)+Math.sin(x*2.2+z*.79);
    if(!edge&&rand()>.42+.23*patch)continue;
    const h=(edge?.126:.083)+rand()*.118;
    const count=edge?6:3;
    for(let k=0;k<count;k++)put(x+rand()*.56-.28,z+rand()*.56-.28,h*(.58+.64*rand()));
  }
  for(const t of trees)for(let k=0;k<52*density;k++){
    const a=rand()*tau,r=.29+rand()*.83;
    put(t.x+r*Math.cos(a),t.z+r*Math.sin(a),.13+rand()*.26);
  }
  // Keep the lower wall and the foot of the carriage trees uneven, with open
  // gaps along the path. Don't change the seed of the general litter pass.
  const before=seed;
  for(let n=0;n<118*density;n++){
    const z=16+rand()*15,x=29.40+.48*rand();
    const h=.085+rand()*.16;
    put(x,z,h);
    if(rand()>.27)put(x+.06,z+rand()*.22,h*.73);
  }
  for(const t of trees){
    if(!t.k||t.x>41||t.z<27)continue;
    for(let n=0;n<27*density;n++){
      const a=rand()*tau,r=.67+rand()*1.04;
      put(t.x+r*Math.cos(a),t.z+r*Math.sin(a),.11+rand()*.18);
    }
  }
  seed=before;
  // Streams carry only the nearby roots. The coarse mesh shares the first
  // four blades with the detailed one, and the rest fade out before switching.
  const cells=Array.from(groups.values());
  const capacity=cells.reduce((sum,c)=>sum+c.roots.length,0);
  function stream(indexCount){
    const g=new T.InstancedBufferGeometry();
    g.setAttribute('position',pos);g.setAttribute('hue213',tone);g.setIndex(ix);
    g.setDrawRange(0,indexCount);
    const attr=new T.InstancedBufferAttribute(new Float32Array(capacity),4);
    attr.setUsage(T.DynamicDrawUsage);g.setAttribute('tuft213',attr);
    g.instanceCount=0;
    const mesh=new T.Mesh(g,mat);mesh.name='DevLAN • erbe di margine';mesh.raycast=()=>{};
    mesh.frustumCulled=false;scene.add(mesh);
    return {mesh,attr,used:0};
  }
  const near=stream(ids.length),far=low?near:stream(4*ids.length/shape);
  const streams=low?[near]:[near,far];
  const limit2=(reach+.42)**2;
  let lastX=Infinity,lastZ=Infinity;
  const litterMeshes=[];
  litter(T,scene,trees,allowed,verge,rand,low,litterMeshes);
  let suppressed=false;
  const advance=(lookingAway=false)=>{
    const {x,y,z}=rig.position;ground.set(x,z);
    // Keep the outside visible through the south windows and front door.
    const hide=y<-.3||(Math.abs(x-40)<6.88&&z>13.12&&z<18.9&&lookingAway);
    if(hide!==suppressed){suppressed=hide;for(const m of litterMeshes)m.visible=!hide}
    if(hide){
      for(const s of streams)s.mesh.visible=false;
      lastX=Infinity;return;
    }
    if((x-lastX)**2+(z-lastZ)**2<.36**2)return;
    lastX=x;lastZ=z;
    for(const s of streams)s.used=0;
    for(const c of cells){
      const dx=Math.max(0,Math.abs(x-c.x)-cell*.5),dz=Math.max(0,Math.abs(z-c.z)-cell*.5);
      if(dx*dx+dz*dz>=limit2)continue;
      const r=c.roots;
      for(let j=0;j<r.length;j+=4){
        const d2=(x-r[j])**2+(z-r[j+1])**2;
        if(d2>=limit2)continue;
        const s=d2<6.7**2?near:far,a=s.attr.array;
        a[s.used++]=r[j];a[s.used++]=r[j+1];a[s.used++]=r[j+2];a[s.used++]=r[j+3];
      }
    }
    for(const s of streams){
      s.mesh.geometry.instanceCount=s.used/4;
      s.mesh.visible=s.used>0;
      if(s.used){
        s.attr.clearUpdateRanges();s.attr.addUpdateRange(0,s.used);
        s.attr.needsUpdate=true;
      }
    }
  };
  return {advance,allowed,verge};
}

// Folded leaves, stones and dark ivy, merged into one opaque surface per zone.
function litter(T,scene,trees,allowed,verge,rand,low,litterMeshes){
  const patches=new Map(),tint=new T.Color();
  function patch(x,z){
    const key=Math.floor(x/24)+100*Math.floor(z/24);
    if(!patches.has(key))patches.set(key,{p:[],c:[],ix:[]});
    return patches.get(key);
  }
  function leaf(x,y,z,a,r,pitch,hex,rock=false){
    const {p,c,ix}=patch(x,z),k=p.length/3,dx=Math.cos(a),dz=Math.sin(a);
    tint.setHex(hex).multiplyScalar(.56+.52*rand());
    const sy=Math.sin(pitch),sx=Math.cos(pitch);
    function vertex(u,v,h,f){
      const t=u*sx-h*sy;
      p.push(x+r*(t*dx-v*dz),y+r*(h*sx+sy*u),z+r*(t*dz+v*dx));
      c.push(f*tint.r,f*tint.g,f*tint.b);
    }
    vertex(0,0,rock?.57:.19,1);vertex(-1,0,0,.62);
    vertex(-.24,.49,0,.97);vertex(1,0,rock?0:.15,1.15);vertex(-.18,-.56,.04,.69);
    ix.push(k,k+1,k+2,k,k+2,k+3,k,k+3,k+4,k,k+4,k+1);
  }
  const ochre=[0x865939,0x775332,0x967446,0x584834,0x65402a,0x594935];
  for(let i=0;i<(low?780:1950);i++){
    const x=28+rand()*22,z=6+rand()*29;
    const d=verge(x,z);
    if(!allowed(x,z)||d>1.3&&rand()>.42||d<-.46&&rand()>.16)continue;
    const rock=rand()<.36;
    leaf(x,d<0?-.009:-.016,z,rand()*tau,(rock?.027:.048)*(.63+rand()),0,
      rock?0x504b3f:ochre[i%6],rock);
  }
  for(const t of trees){
    if(!t.k)continue;
    for(let i=0;i<(low?45:124);i++){
      const a=rand()*tau,r=t.k*(.31+1.4*rand()**2),x=t.x+r*Math.cos(a),z=t.z+r*Math.sin(a);
      if(allowed(x,z)&&verge(x,z)>.05)
        leaf(x,-.015,z,a+.44,.034+.061*rand(),rand()*.16,ochre[i%6]);
    }
    // Curve of the first metre of the caretaker tree, rotated with its instance.
    for(let j=0;j<3;j++){
      const phase=rand()*tau,length=.45+rand()*1.14;
      for(let i=0;i<(low?20:42);i++){
        const s=i/(low?20:42),y=length*s,a=phase+y*1.35+.82*(rand()-.5);
        const r=.316-.042*y,drift=-.14*y;
        leaf(t.x+t.k*(r*Math.cos(a)+drift*Math.cos(t.angle)+.039*y*Math.sin(t.angle)),
          -.04+y*t.k,t.z+t.k*(r*Math.sin(a)-drift*Math.sin(t.angle)+.039*y*Math.cos(t.angle)),
          a,.096*t.k*(1.12-.46*s),-.53-rand()*.55,j%2?0x425738:0x303f29);
      }
    }
  }
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.81,vertexColors:true});
  for(const {p,c,ix} of patches.values()){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
    const m=new T.Mesh(g,mat);m.name='DevLAN • lettiera del bosco';litterMeshes.push(m);m.raycast=()=>{};scene.add(m);
  }
}

export async function landscape213(T,scene,rig,mode,trees,paths,graves,clock,geos){
  const lite=mode==='cel'||(mode==='vr'&&/Android|Quest|OculusBrowser/i.test(navigator.userAgent));
  const loader=new T.TextureLoader();
  async function load(name){
    const tex=await loader.loadAsync(new URL('./assets/landscape/'+name+(lite?'-lite':'')+'.webp',import.meta.url).href);
    tex.wrapS=T.RepeatWrapping;
    tex.wrapT=name==='soil'?T.RepeatWrapping:T.ClampToEdgeWrapping;
    return tex;
  }
  const [clouds,woods,soil,atlas]=await Promise.all([
    load('nembi'),load('bosco'),load('soil'),
    load('sottobosco').catch(e=>{console.warn('DevLAN 215 • sottobosco',e);return null;})
  ]);
  const drift={value:0},flash={value:0};
  stormDome(T,scene,clouds,woods,drift,flash);
  const groups=new Map();
  const {advance:update,allowed,verge}=undergrowth(T,scene,rig,trees,paths,graves,clock,flash,mode,lite,groups);
  const plantShade=[];
  if(atlas){
    atlas.wrapS=atlas.wrapT=T.ClampToEdgeWrapping;
    try{
      const {batches,shade}=margins215(lite,trees,geos,allowed,verge);
      installMargins215(T,scene,atlas,batches,clock,flash);
      plantShade.push(...shade);
    }catch(error){console.warn('DevLAN 215 • margini',error);}
  }
  const cover=shelter(T,trees,lite,groups,plantShade),done=new Set();
  scene.traverse(o=>{
    const m=o.material;
    if(m?.userData?.dlGround&&!done.has(m)){
      done.add(m);soilShader(m,soil,cover,clouds,drift,lite);
    }
  });

  update();
  let start;
  return function weather(time,pulse,lookingAway){
    start??=time;drift.value=((time-start)*.00000069)%1;
    flash.value=pulse;update(lookingAway);
  };
}


