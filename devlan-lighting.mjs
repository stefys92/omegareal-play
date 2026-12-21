import votive from './devlan-votive.mjs?v=210';
import floors from './devlan-radiance.mjs?v=210';
import {full,small} from './devlan-field.mjs?v=211';

async function unpack(input) {
  const packed=Uint8Array.from(atob(input),c=>c.charCodeAt(0));
  const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function readGrid(T,low) {
  const bytes=await unpack(low?small:full);
  const n=low?100:200,h=low?15:30;
  if(bytes.length!==n*n*h*4) throw Error('DevLAN 210: dimensioni bake errate');
  const grid=new T.Data3DTexture(bytes,n,h,n);
  grid.minFilter=grid.magFilter=T.LinearFilter;
  grid.needsUpdate=true;
  return grid;
}

// A small HDR sky for Three's PMREM. No render of the game scene is required.
function sky(T,low){
  const w=low?128:256,h=w/2,data=new Uint16Array(w*h*4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const a=2*Math.PI*((i+.5)/w-.5),b=Math.PI*((j+.5)/h-.5);
    const y=Math.sin(b),x=Math.cos(a)*Math.cos(b),z=Math.sin(a)*Math.cos(b);
    const moon=Math.pow(Math.max(0,(-20*x+32*y-14*z)/Math.sqrt(1620)),380);
    const haze=Math.exp(-Math.abs(y)*6),sky=.03+.16*Math.max(y,0)+.18*haze+moon*14;
    const k=4*(i+j*w);
    for(const [c,gain] of [.48,.68,1,0].entries())
      data[k+c]=T.DataUtils.toHalfFloat(c===3?1:sky*gain);
  }
  const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
  t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;
  return t;
}

const positionCode=`
  dlOcclusion=1.-.29*clamp(_dlshade,0.,1.);
  vec4 dlPoint=vec4(transformed,1.);
  #ifdef USE_INSTANCING
    dlPoint=instanceMatrix*dlPoint;
  #endif
  vDlWorld=(modelMatrix*dlPoint).xyz;
`;
const bakeCode=`
  vec3 dlUVW=(vDlWorld+vec3(30.,4.,40.))/vec3(80.,12.,80.);
  vec4 dlSample=texture(dlGrid,dlUVW);
  vec3 dlBounce=dlSample.rgb*dlSample.rgb*mix(1.,dlUnlocked,dlSample.a);
  reflectedLight.indirectDiffuse+=diffuseColor.rgb*(1.-metalnessFactor)*dlBounce*.46;
`;
const dampCode=`
  vec3 dlN=inverseTransformDirection(normal,viewMatrix);
  float dlLow=1.-smoothstep(.15,.55,vDlWorld.y);
  if(dlLow>.001){
  float dlPores=sin(dot(vDlWorld.xz,vec2(2.1,3.8))+sin(vDlWorld.z*6.))
                 +sin(dot(vDlWorld.xz,vec2(4.7,-1.7)))+.48*sin(vDlWorld.x*13.);
  float dlFilm=dlLow*smoothstep(-.8,1.35,dlPores+dlN.y*.65);
  roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.31),dlFilm*.77);
  diffuseColor.rgb*=1.-.13*dlFilm;
  }
`;
const glassCode=`
  vec3 dlEye=normalize(vDlWorld-cameraPosition);
  vec3 dlGN=inverseTransformDirection(normal,viewMatrix);
  vec3 dlRay=refract(dlEye,dlGN,.67);
  float dlF=.04+.96*pow(1.-clamp(abs(dot(dlEye,dlGN)),0.,1.),5.);
  vec4 dlThrough=texture(dlGrid,dlUVW+dlRay*vec3(.019,.125,.019));
  outgoingLight+=dlThrough.rgb*dlThrough.rgb*mix(1.,dlUnlocked,dlThrough.a)*(.56-.45*dlF);
  float dlStripe=pow(max(0.,1.-abs(dlRay.x+.22*dlRay.z)),28.);
  outgoingLight+=vec3(.5,.71,1.)*(dlF*.56+dlStripe*.16);
  diffuseColor.a=min(.77,diffuseColor.a+dlF*.43);
`;

function motes(T,scene,low){
  const count=low?100:320,xyz=new Float32Array(count*3);
  let seed=209;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<count;i++){
    const n=i%5,depth=rand()*2.9;
    xyz.set([[35.1,44.9,35.1,40,44.9][n]+depth*.28+rand()*1.25-.625,
      (n>1?3:0)+Math.max(.16,1.7-depth*.61+rand()-.5),20.85-depth],3*i);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(xyz,3));
  const clock={value:0};
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{clock},
    vertexShader:`uniform float clock; varying float strength;
    void main(){
      vec3 p=position;
      p.x+=.052*sin(clock*.36+p.z*8.);p.y+=.087*sin(clock*.41+p.x*9.);
      vec4 v=modelViewMatrix*vec4(p,1.);
      strength=smoothstep(.35,1.3,-v.z)*(1.-smoothstep(4.,9.,-v.z));
      gl_Position=projectionMatrix*v;gl_PointSize=clamp(6./max(.1,-v.z),1.,4.);
    }`,
    fragmentShader:`varying float strength;void main(){
      float a=1.-smoothstep(.06,.5,length(gl_PointCoord-.5));
      gl_FragColor=vec4(.74,.82,1.,.28*a*strength);
      #include <colorspace_fragment>
    }`});
  const particles=new T.Points(g,m);particles.name='DevLAN • polvere finestre';
  scene.add(particles);
  return (time,p)=>{clock.value=time*.001;particles.visible=p.y>-.4&&Math.abs(p.x-40)<8&&Math.abs(p.z-17)<5;};
}

export async function lighting210(T,scene,renderer,mode,rig){
  if(new URLSearchParams(location.search).get('lighting')==='classic')return ()=>{};
  const low=mode==='cel'||(mode==='vr'&&/Android|Quest|OculusBrowser/i.test(navigator.userAgent));
  let grid;
  try {grid=await readGrid(T,low);}
  catch(e){console.warn('DevLAN 210: illuminazione classica',e);return ()=>{};}
  const exterior=await unpack(votive);
  if(exterior.length!==384*448)throw Error('DevLAN: atlas vialetti');
  const lamps=new T.DataTexture(exterior,384,448,T.RedFormat);
  lamps.minFilter=lamps.magFilter=T.LinearFilter;
  lamps.needsUpdate=true;
  let planar;
  if(mode!=='cel'){
    const pixels=await unpack(floors);
    if(pixels.length!==448*512*4)throw Error('DevLAN: atlas pavimenti');
    planar=new T.DataTexture(pixels,448,512,T.RGBAFormat);
    planar.magFilter=planar.minFilter=T.LinearFilter;
    planar.needsUpdate=true;
  }
  const unlocked={value:0},seen=new WeakSet();
  const wet=!low, useSky=!!renderer.extensions.has('EXT_color_buffer_float');
  if(useSky&&!scene.environment){scene.environment=sky(T,low);scene.environmentIntensity=.38;}
  function install(m){
    if(!m?.isMeshStandardMaterial||seen.has(m))return;
    seen.add(m);
    const floor=!!(planar&&m.userData.dlFloor);
    const ground=!!m.userData.dlGround;
    const glass=m.userData.dlGlass;const windowPane=m.userData.dlWindow;
    if(m.transparent&&!glass)return;
    const damp=wet&&!m.userData.dlSoil213&&!glass&&!floor&&m.roughness>=.78&&m.metalness<.25&&!!m.map;
    const previous=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'-210-'+floor+'-'+ground+(windowPane?'window':glass?'glass':damp?'wet':'dry');
    m.onBeforeCompile=function(s,r){
      previous.call(this,s,r);
      if(!s.vertexShader.includes('#include <project_vertex>')||!s.fragmentShader.includes('#include <lights_fragment_end>'))return;
      const floorCode=floor?`
        vec2 dlUV=(vDlWorld.xz-vec2(33.,13.))/vec2(14.,8.);
        dlUV.y=(clamp(dlUV.y,.001,.999)+step(1.5,vDlWorld.y))*.5;
        vec4 dlMap=texture2D(dlFloor,dlUV);
        float dlTop=smoothstep(.55,.95,inverseTransformDirection(normal,viewMatrix).y);
        reflectedLight.indirectDiffuse*=mix(1.,dlMap.a,dlTop);
        reflectedLight.directDiffuse+=dlTop*dlMap.rgb*dlMap.rgb*1.52*diffuseColor.rgb;
      `:'';
      const exteriorCode=ground?`
        vec2 dlSite=(vDlWorld.xz+vec2(24.,32.))/vec2(48.,56.);
        float dlMargin=min(min(dlSite.x,1.-dlSite.x),min(dlSite.y,1.-dlSite.y));
        float dlLamp=texture2D(dlFloor,dlSite).r;
        float dlFacing=smoothstep(.35,.85,inverseTransformDirection(normal,viewMatrix).y);
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.64,.325,.135)*dlLamp*dlLamp
            *smoothstep(.0,.035,dlMargin)*dlFacing;
      `:'';
      if(ground)s.uniforms.dlFloor={value:lamps};
      if(floor)s.uniforms.dlFloor={value:planar};
      s.uniforms.dlGrid={value:grid};s.uniforms.dlUnlocked=unlocked;
      s.vertexShader='attribute float _dlshade; varying float dlOcclusion; varying vec3 vDlWorld;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+positionCode);
      s.fragmentShader=((floor||ground)?'uniform sampler2D dlFloor;':'')+'varying float dlOcclusion; varying vec3 vDlWorld; uniform highp sampler3D dlGrid; uniform float dlUnlocked;\n'+s.fragmentShader
        .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+bakeCode+floorCode+exteriorCode+'\nreflectedLight.indirectDiffuse*=dlOcclusion; reflectedLight.directDiffuse*=mix(1.,dlOcclusion,.45);\n')
        .replace('#include <lights_physical_fragment>',(damp?dampCode:'')+'\n#include <lights_physical_fragment>')
        .replace('#include <opaque_fragment>',(glass?(windowPane?glassCode.replace('28.);','10.);').replace('dlStripe*.16','dlStripe*.032'):glassCode):'')+'\n#include <opaque_fragment>');
    };
    m.needsUpdate=true;
  }
  function visit(o){
    if(!o.isMesh||o.isBatchedMesh)return;
    if(Array.isArray(o.material))o.material.forEach(install);else install(o.material);
  }
  scene.traverse(visit);
  const dust=mode==='cel'?()=>{}:motes(T,scene,low);
  return (time,open)=>{unlocked.value=open?1:0;dust(time,rig.position);};
}


// Compatibility with an older cached entry page.
export {lighting210 as lighting209};
