import {loadCaretakerTexture} from './devlan-caretaker-quality.mjs?v=259';
import {bindNightlow} from './devlan-nightlow.mjs?v=307';

// Packed, metre-scale geometry. Only materials vary between the two bedrooms.
export function furnishings(T,asset,mode,sponge){
  const lite=mode==='cel'||(mode==='vr'&&/Android|Quest/i.test(navigator.userAgent));
  const surfaces=new Map();
  function finish(tag,map,roughness,metalness=0,relief=.4,color=0xffffff){
    const m=new T.MeshStandardMaterial({name:'DevLAN '+tag,color,vertexColors:true,
      side:T.DoubleSide,roughness,metalness});
    surfaces.set(tag,m);
    if(!map)return;
    for(const [suffix,slot] of [['','map'],['-normal','normalMap'],['-rough','roughnessMap']]){
      if(suffix&&(!relief||mode==='cel'&&slot==='roughnessMap'))continue;
      loadCaretakerTexture(T,'assets/devlan-materials/'+map.replace('.',suffix+'.'),t=>{
        if(t){m[slot]=t;m.normalScale.setScalar(relief);m.needsUpdate=true;}
      },lite?2:6,{data:!!suffix});
    }
  }
  finish('Brass',null,.51,.58,0,0xffebc4);
  bindNightlow(T,loadCaretakerTexture,surfaces.get('Brass'),'ch2-antique-brass',lite?2:6);
  finish('Iron','metallo_arrugginito.webp',.65,.42);
  finish('Oak','noce-220.webp',.84);
  finish('Wool','lino_trama_v8.webp',.94,0,.36,0x99c3a6);
  finish('Wine','lino_trama_v8.webp',.94,0,.36,0xd68782);
  finish('Linen','lino_trama_v8.webp',.94,0,.34);
  finish('Rag','lino_trama_v8.webp',.92,0,.48);
  finish('Conci','conci-220.webp',.88,0,.78);
  finish('Calcare','calcare-220.webp',.88,0,.66);
  finish('Earth','pietra_muschio.webp',.97,0,.7);
  finish('Reed','',.9);
  sponge.vertexColors=true;sponge.side=T.DoubleSide;
  surfaces.set('Sponge',sponge);
  const parts=new Map();
  asset.traverse(o=>{if(o.isMesh)parts.set(o.name,o.geometry);});
  for(const [id,power] of [['Linen',1.45],['Brass',1.86],['Earth',2.2]])surfaces.get(id).color.multiplyScalar(power);
  function group(zone,wine=false){
    const root=new T.Group();root.name='DevLAN '+zone;
    for(const [name,geo] of parts){
      const [id,tag]=name.split('_');if(zone!==id)continue;
      const mesh=new T.Mesh(geo,surfaces.get(zone==='Bridge'?'Earth':wine&&tag==='Wool'?'Wine':tag));
      mesh.name=name;mesh.receiveShadow=mode==='pc';root.add(mesh);
    }
    return root;
  }
  function candles(scene,stands){
    const obj=new T.Object3D();
    const mesh=new T.InstancedMesh(parts.get('Candle_Brass'),surfaces.get('Brass'),stands.length);
    stands.forEach(({x,y,z},i)=>{
      obj.position.set(x,y-1,z);obj.rotation.y=i*.72;obj.updateMatrix();
      mesh.setMatrixAt(i,obj.matrix);
    });
    mesh.name='DevLAN • Sei torcieri in ottone';mesh.computeBoundingSphere();scene.add(mesh);return mesh;
  }
  return {group,candles,lite};
}

export const bridgeX=36.85,bridgeZ=3.8;
export function bridgeFloor(x,z,base){
  const d=(z-bridgeZ)/3.2;
  if(Math.abs(x-bridgeX)>.86||Math.abs(d)>=1)return base;
  return Math.max(base,-.012+.96*(1-d*d)**2);
}
export function bridgeBlocked(x,z){
  const a=Math.abs(x-bridgeX),b=Math.abs(z-bridgeZ);
  if(x<=29||b>3.53)return false;
  // Margins include the player's radius. Both bank approaches remain open.
  return a>=.623&&(a<1.42||b<1.39+.22*Math.sin((x-bridgeX)*1.38+Math.sign(z-bridgeZ)));
}
export function stream(T,scene,kit){
  const group=new T.Group();group.position.set(bridgeX,0,bridgeZ);scene.add(group);
  group.name='DevLAN • Fosso del custode';
  group.add(kit.group('Bridge'),kit.group('Brook'));
  const clock={value:0},flow={value:new T.Vector4()},hub={value:new T.Vector2(44.1,3.35)};
  const mat=new T.ShaderMaterial({fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock,flow,hub},
    vertexShader:`
    varying vec3 site;uniform vec4 flow;uniform vec2 hub;
    #include <fog_pars_vertex>
    void main(){
      site=(modelMatrix*vec4(position,1.)).xyz;
      vec2 q=site.xz-hub;
      float w=exp(-1.3*abs(q.y)-.45*abs(q.x));
      site.y+=.009*sin(5.*(q.x-flow.x)+q.y*3.)+.006*sin(8.*q.y+q.x*3.-flow.x*4.);
      site.y+=w*.038*flow.z*sin(12.*flow.y-8.*length(q));
      vec4 mvPosition=viewMatrix*vec4(site,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
    fragmentShader:`
    uniform float clock;varying vec3 site;uniform vec4 flow;uniform vec2 hub;
    #include <fog_pars_fragment>
    void main(){
      float x=site.x-36.85,z=site.z-3.8;
      vec2 q=site.xz-hub;
      float downstream=max(q.x,0.);
      float trail=smoothstep(-.45,.52,q.x)*exp(-.65*downstream);
      float adv=q.x-flow.x;
      float lateral=q.y+.065*sin(adv*4.+q.y*2.)+.032*sin(adv*8.6+clock);
      float fan=abs(lateral)-.34-.23*downstream;
      float wake=trail*exp(-7.*abs(fan));
      float wash=trail*exp(-3.*lateral*lateral);
      float pulse=sin(12.*flow.y-5.3*downstream);
      float contact=exp(-10.*q.x*q.x-4.*q.y*q.y);
      float strength=.24+.76*flow.z;
      float eddy=strength*(wake+.45*wash+.74*contact);
      float u=adv+.09*sin(z*5.+adv*1.7)+.13*eddy*pulse;
      float bends=sin(3.1*u+2.*z)+.44*sin(5.2*u-4.*z)+.23*sin(12.*z-1.6*clock);
      float a=sin(11.*u+4.*z+bends),b=sin(27.*z+2.1*bends+3.*u);
      float c=sin(32.*u+1.6*b+7.*z+clock*.7);
      float detail=1.-smoothstep(.012,.065,fwidth(u)+fwidth(z));
      c*=detail; b*=.35+.65*detail;
      float crest=sin(19.*fan+12.*flow.y-3.*downstream);
      vec3 N=normalize(vec3(.066*a+.026*c+eddy*.14*pulse,1.,.078*b+.031*c+eddy*.19*crest));
      vec3 V=normalize(cameraPosition-site);
      float f=pow(1.-clamp(dot(N,V),0.,1.),3.);
      vec3 mirror=reflect(-V,N);
      float sky=smoothstep(.03,.45,mirror.y+.13*sin(17.*mirror.x+bends));
      float trees=smoothstep(.12,.72,mirror.y+.13*sin(mirror.x*21.+bends*.24)+.065*b+.06*c);
      vec3 bed=mix(vec3(.006,.014,.013),vec3(.019,.034,.029),.5+.5*sin(x*3.+z*6.+a*.28));
      vec3 reflection=mix(vec3(.009,.017,.021),vec3(.108,.151,.194),sky*trees);
      float ripple=sin(57.*z+5.*bends+6.*u+clock)*detail;
vec3 color=mix(bed,reflection,.20+.74*f);
color+=vec3(.034,.051,.056)*smoothstep(.72,1.0,.62*b+.28*ripple+.22*c)*detail;
float ring=length(q*vec2(.78,1.));
float splash=smoothstep(.66,1.,sin(26.*ring-12.*flow.y+1.6*b))*(1.-smoothstep(.14,1.36,ring));
color+=vec3(.105,.142,.15)*splash*strength*detail;
      color+=vec3(.18,.22,.24)*pow(max(0.,dot(mirror,normalize(vec3(-.2,.51,-.82)))),48.);
      float bank=.84+.165*sin(x*1.38+sign(z))+.102*sin(x*2.35-sign(z)*.73);
      float edge=abs(z)-bank;
      float foam=smoothstep(.62,.95,.48*a+.31*b+.29*c)*smoothstep(-.34,.04,edge);
      color*=1.-.52*smoothstep(-.44,.05,edge); color+=vec3(.075,.085,.081)*foam*detail;
      float flecks=.46+.23*c+.16*b+.14*a+.1*crest;
      float froth=smoothstep(.35,.91,flecks)*clamp(eddy*(.9+.32*pulse)+.22*wash,0.,1.);
      color=mix(color,vec3(.39,.52,.56),froth*(.38+.29*detail));
      color*=mix(.32,1.,smoothstep(.66,1.72,abs(x)));
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`});
  const water=new T.Group();
  for(let i=0;i<4;i++){
    const tile=new T.Mesh(new T.PlaneGeometry(26.7/4,3.54,48,24),mat);
    tile.rotation.x=-Math.PI*.5;tile.position.set(5.5-26.7/2+(i+.5)*26.7/4,-.145,0);water.add(tile);
  }
  group.add(water);
  return (time,p,motion)=>{
    group.visible=p.y>-.3;
    water.visible=group.visible;
    if(!water.visible)return;
    clock.value=time*.001;
    if(motion)hub.value.set(motion.x,motion.z);
    flow.value.set(motion?.travel??clock.value,motion?.phase??0,(motion?.speed??0)/.58,0);
  };
}

export function bowlWater(T,root){
  // Visible, shallow water inside the Victorian porcelain bowl; no extra lights.
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  const pool=ctx.createRadialGradient(114,113,8,128,128,128);
  pool.addColorStop(0,'#426d6d');pool.addColorStop(.58,'#6e9391');
  pool.addColorStop(.86,'#527c7e');pool.addColorStop(.97,'#b3c9c1');pool.addColorStop(1,'#47696a');
  ctx.fillStyle=pool;ctx.fillRect(0,0,256,256);
  // Soft window reflection and a few quiet, imperfect surface ripples.
  ctx.save();ctx.translate(128,128);ctx.rotate(-.30);
  const gleam=ctx.createLinearGradient(-95,0,75,0);
  gleam.addColorStop(0,'rgba(239,244,218,0)');gleam.addColorStop(.47,'rgba(222,239,228,.40)');gleam.addColorStop(1,'rgba(239,244,218,0)');
  ctx.fillStyle=gleam;ctx.beginPath();ctx.ellipse(-18,-31,94,23,-.14,0,Math.PI*2);ctx.fill();
  for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(-8,7,30+i*20,13+i*11,.12,.19+i*.20,2.1+i*.12);ctx.lineWidth=1.6-i*.22;ctx.strokeStyle='rgba(232,246,236,'+(.34-i*.054)+')';ctx.stroke();}
  ctx.restore();
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const bowl=new T.Mesh(new T.CircleGeometry(1,64),new T.MeshStandardMaterial({
    map,color:0xffffff,emissive:0x81b3b0,emissiveMap:map,emissiveIntensity:.32,
    roughness:.17,metalness:.08,opacity:.97,transparent:true,depthWrite:true,side:T.DoubleSide
  }));
  bowl.name='Acqua nella tazza';bowl.rotation.x=-Math.PI/2;
  // Raise the existing water line by 3.2 cm without touching the seat.
  bowl.position.set(0,.385,.070);bowl.scale.set(.196,.235,1);root.add(bowl);
  const edge=new T.Mesh(new T.TorusGeometry(1,.008,5,64),new T.MeshStandardMaterial({
    color:0x9abdb7,emissive:0x314e4a,emissiveIntensity:.4,metalness:.12,roughness:.22,
    transparent:true,opacity:.67,depthWrite:false
  }));
  edge.scale.set(.94,.94,.18);edge.position.z=.002;bowl.add(edge);
}

// Single volume bounded by the firebox, from the entry face to the exit face.
// The noise table is shared by all depth samples. No second camera or post pass.
export function fireVolume(T,clock,lite){
  let seed=34122;
  const bytes=new Uint8Array(128*128);
  for(let i=0;i<bytes.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;bytes[i]=seed>>>24;}
  const noise=new T.DataTexture(bytes,128,128,T.RedFormat);
  noise.magFilter=noise.minFilter=T.LinearFilter;noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.needsUpdate=true;
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{clock,field:{value:noise}},defines:{STEPS:lite?8:15},
    vertexShader:`
    varying vec3 origin,entry;
    void main(){
      origin=cameraPosition-modelMatrix[3].xyz;entry=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,fragmentShader:`
    varying vec3 origin,entry;uniform sampler2D field;uniform float clock;
    float turb(vec2 p){return texture2D(field,p/128.).r-.5;}
    void main(){
      vec3 rd=normalize(entry-origin),halfBox=vec3(.336,.411,.226);
      vec3 limits=(halfBox-sign(rd)*entry)/max(abs(rd),vec3(.00001));
      float stepLen=min(limits.x,min(limits.y,limits.z))/float(STEPS);
      vec3 light=vec3(0.);float alpha=0.;
      float t=clock,drift=.035*sin(3.2*t)+.019*sin(6.7*t);
      for(int i=0;i<STEPS;i++){
        vec3 p=entry+rd*(float(i)+.5)*stepLen;
        float h=p.y+.411;
        vec2 st=vec2(11.*p.x+6.4*p.z,7.3*h-5.7*t);
        float n=turb(st)+.45*turb(st*2.34+vec2(p.z*14.,-t*3.));
        float bend=(drift+n*.175)*h;
        float x=p.x-bend;
        float r=length(vec2(x,p.z*1.25));
        float tongue=.095*sin(x*38.+t*2.5+3.*n)+.04*sin(p.z*37.+t);
        float heat=.67-h-r*1.76+n*.37+tongue;
        float mask=smoothstep(0.,.11,h)*(1.-smoothstep(.61,.819,h))*(1.-smoothstep(.168,.226,abs(p.z)))*(1.-smoothstep(.27,.336,abs(p.x)));
        float density=smoothstep(-.025,.18,heat)*mask;
        float a=(1.-alpha)*(1.-exp(-density*stepLen*12.));
        vec3 tint=mix(vec3(1.65,.09,.003),vec3(4.,1.18,.063),smoothstep(.02,.35,heat));
        tint=mix(tint,vec3(5.,3.2,1.02),smoothstep(.29,.55,heat));
        light+=a*tint;alpha+=a;
      }
      if(alpha<.005)discard;
      gl_FragColor=vec4(light/alpha,alpha);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const flame=new T.Mesh(new T.BoxGeometry(.672,.822,.452),mat);
  flame.position.set(0,.589,.041);flame.name='DevLAN • Fiamma volumetrica';return flame;
}
