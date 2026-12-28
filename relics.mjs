
import {registers,upholstery,blade,oven,envy} from './workshops.mjs?v=323';
import {projectBox} from './surfaces.mjs';
import {bellRoom} from './bellroom.mjs?v=323';
import {chessTable} from './chess.mjs?v=323';
import {candles,flameMaterial,WAX} from './night-wick.mjs';
import {loadCaretakerTexture} from './devlan-caretaker-quality.mjs?v=259';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {hall} from './hall.mjs?v=323';
import {colors} from './vows.mjs?v=323';
import {tower} from './tower.mjs?v=323';
export function buildWorld({T,scene,mode,rig,graves,renderer,caretaker},sites){
 const low=mode!=='pc',loader=new T.TextureLoader(),pi=Math.PI;
 function tex(name,srgb=false){
  return loadCaretakerTexture(T,'assets/devlan-materials/'+name+'.webp',()=>{},low?2:4,{data:!srgb})
 }
 function pbr(name,color,metalness=0){
  return new T.MeshStandardMaterial({map:tex(name,true),roughnessMap:mode==='cel'?null:tex(name+'-rough'),normalMap:tex(name+'-normal'),normalScale:new T.Vector2(.72,.72),color,metalness,roughness:.93})
 }
 const mat=(color,opt)=>new T.MeshStandardMaterial({color,...opt});
 const stone=pbr('conci-220',0xbbaea2),oak=pbr('noce-220',0xb7987d),bronze=pbr('metallo_arrugginito',0xffc882,.44);
 const gilt=mat(0xe4ae56,{metalness:.54,roughness:.32,emissive:0x492807}),dark=mat(0x261d1e),linen=mat(0x89745b,{roughness:.97}),glass=mat(0x3e5967,{metalness:.53,roughness:.27,emissive:0x0d2931});
 const group=(p,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);p.add(a);return a};
 function mesh(p,g,m,x=0,y=0,z=0){const a=new T.Mesh(g,m);p.add(a);a.position.set(x,y,z);return a}
 function box(p,m,x,y,z,w,h,d){
  const geo=new T.BoxGeometry(w,h,d);
  if(m.map)projectBox(geo,w,h,d,x,y,z,1.45,m===oak?'u':'');
  return mesh(p,geo,m,x,y,z)
 }
 function ball(p,m,x,y,z,a,b=a,d=a){let o=mesh(p,new T.SphereGeometry(1,12,8),m,x,y,z);o.scale.set(a,b,d);return o}
 function rod(p,m,x,y,z,r,h,r2=r,n=16){return mesh(p,new T.CylinderGeometry(r,r2,h,n),m,x,y,z)}
 // Bake immutable parts by material, keeping articulated objects separate.
 function batch(p){
  let map=new Map();
  for(const a of [...p.children]){
   if(!a.isMesh)continue;
   a.updateMatrix();const g=a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone();g.applyMatrix4(a.matrix);
   if(!map.has(a.material))map.set(a.material,[]);map.get(a.material).push(g);p.remove(a)
  }
  for(const [m,gs] of map){mesh(p,mergeGeometries(gs,false),m);gs.forEach(g=>g.dispose())}
  return p
 }
 function plate(p,x,y,z,w,h,write){
  const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const a=c.getContext('2d');write(a,c);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.3}),x,y,z)
 }
 const built=tower({T,scene,box,ball,rod,group,mesh,batch,plate,stone,oak,bronze,gilt,dark,mat,pi});
 const {room,door,maze,build}=hall(scene,low);
 // Replace only the bedroom portal surface. The actual labyrinth is constructed on entry.
 const pane=door.children.find(o=>o.material?.defines?.PREVIEW);
 if(pane)bedroomGlass(T,pane,door,low,caretaker);
 const points=sites.map(([x,y,z])=>group(scene,x,y,z));
 const board=chessTable(points[0]);
 const inside=bellRoom(scene);
 points[3].position.set(11,.835,-26.05);points[3].scale.setScalar(.81);
 points[5].position.set(78,1.31,0);points[5].scale.setScalar(.63);
 points[2].visible=false;points[2].rotation.y=Math.PI;points[2].scale.setScalar(.52);
 const devices=[board,registers(points[1]),upholstery(points[2]),blade(points[3]),oven(points[4]),envy(points[5]),inside.spec];
 const base=group(scene),garden=[];

 for(const grave of graves){
  const {x,z,storyPortraitId:id}=grave,i=id-21;
  const petals=group(scene,x+.431,.535,z+1.566);
  const petalMat=mat(0xd65c65,{emissive:0x370c0b,side:T.DoubleSide}),leaf=mat(0x476037,{side:T.DoubleSide});
  // Rolled petals and tapered leaves, two batched surfaces per bouquet.
  for(let k=0;k<6;k++){
   let a=k*2.399+i*.89,X=(.107+.012*(i%3))*Math.sin(a),Z=.121*Math.cos(a),Y=.25+.047*Math.cos(k*5+i);
   rod(petals,leaf,X*.55,Y*.5,Z*.55,.004,Y,.005,5).rotation.set(Z/Y,0,-X/Y);
   for(let j=0;j<2;j++){
    const angle=a+.73*(j?1:-1),u=Math.sin(angle),v=Math.cos(angle);
    const shape=new T.BufferGeometry();
    shape.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.056*u-.026*v,.029,.056*v+.026*u,.072*u,.046,.072*v,.12*u,.054,.12*v,.056*u+.026*v,.029,.056*v-.026*u],3));
    shape.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,1,.5,.5,1,1,1,0],2));
    shape.setIndex([0,1,2,2,1,3,2,3,4,0,2,4]);shape.computeVertexNormals();
    mesh(petals,shape,leaf,X*.68,Y*.54,Z*.68)
   }
   for(let j=0;j<15;j++){
    const g=new T.PlaneGeometry(1,1,4,2),v=g.attributes.position;
    for(let n=0;n<v.count;n++){
     const u=v.getX(n)*2,t=v.getY(n)+.5,r=j/14,phi=a+j*2.4+u*(1.11-.42*r);
     const rad=.004+.023*r+t*(.011+.032*r-.007*u*u);
     v.setXYZ(n,Math.sin(phi)*rad,t*(.071-.041*r-.014*u*u)+.009*Math.cos(phi)*t,Math.cos(phi)*rad)
    }
    g.computeVertexNormals();mesh(petals,g,petalMat,X,Y-.026,Z).rotation.set(.21*Math.cos(a),0,-.29*Math.sin(a))
   }
  }
  batch(petals);
  const coords=[-1,1].map(d=>({x:x+d*.505,y:.582,z:z+1.87,h:.18,r:.054}));
  for(const p of coords)rod(base,bronze,p.x,.552,p.z,.089,.059,.105,24);
  const {bank,tips:flame,wax}=candles(scene,coords);
  garden[i]={petals,flame,leaf,petalMat,x,z,bank,wax}
 }
 batch(base);
 const halo=document.createElement('canvas');halo.width=halo.height=96;
 const a=halo.getContext('2d'),grad=a.createRadialGradient(48,48,1,48,48,48);grad.addColorStop(0,'#fff');grad.addColorStop(.21,'#ffd7a186');grad.addColorStop(1,'#ff994400');a.fillStyle=grad;a.fillRect(0,0,96,96);
 const soft=new T.CanvasTexture(halo);
 const lamp=new T.PointLight(0xff943b,0,4.2,1.65);scene.add(lamp);
 const signal=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));scene.add(signal);
 const tint=new T.Color(),dry=new T.Color(0x583625);
 function update(t,s,cin){
  if(!inside.frozen)flameMaterial.uniforms.uTime.value=t*.001;
  const p=rig.position;

  built.root.visible=cin.kind==='bell'||p.y>=0&&p.x<60&&p.distanceToSquared(built.root.position)<6400;
  built.details.visible=p.distanceToSquared(built.root.position)<625;
  door.visible=p.y>2&&p.distanceToSquared(door.position)<81;
  signal.visible=false;
  for(let i=0;i<points.length;i++){
   const o=points[i],b=1<<i,dist=p.distanceToSquared(o.position);
   o.visible=dist<115&&(i===0?p.y< -2:p.y>=0)&&(i!==3||s.candles===6)&&(i!==5||room.visible)
    &&(i!==2||(!!(s.asked&4)&&!(s.taken&4)&&caretaker.state.coachOpen));
   if((s.solved&b)&&!(s.taken&b)&&o.visible&&i!==6){
    signal.position.copy(o.position);signal.position.y+=i===0?.146:.46;signal.scale.setScalar(.55+.16*Math.sin(.003*t));signal.material.color.setHex(colors[i]);signal.visible=true
   }
  }
  let best=72;lamp.intensity=0;
  for(let i=0;i<7;i++){
   const {petals,flame,leaf,petalMat,x,z}=garden[i],d=(x-p.x)**2+(z-p.z)**2;
   const f=s.mask&(1<<i)?1:cin.fading(i);
   petals.visible=d<225&&p.y>=0;
   if(petals.visible){petals.scale.y=1-f*.68;petals.rotation.z=-f*.82;leaf.color.setHex(0x476037).lerp(dry,f);petalMat.emissive.setHex(f?0x080300:0x240907);petalMat.color.setHex([0xbe5460,0xd4a08b,0xa9344a,0xe6bf8c,0xab4643,0xe0c5ae,0xa86a7a][i]).lerp(dry,f);petalMat.emissiveIntensity=1-f}
   garden[i].bank.visible=d<1024&&p.y>=0;garden[i].wax.material=f?linen:WAX.aged;
   flame.visible=!(s.mask&(1<<i))&&!cin.extinguished(i)&&p.y>=0&&(d<625||cin.kind==='bell');if(!flame.visible)continue;

   if(d<best){best=d;lamp.position.set(x,1.02,z+1.66);lamp.intensity=1.65*flame.scale.y*Math.min(1,(72-d)/36);lamp.color.setHex(0xff9842)}
  }
  if(room.visible){lamp.position.set(p.x,2.44,p.z);lamp.color.setHex(0xdcf8c5);lamp.intensity=2.2;lamp.distance=5.8}
  else lamp.distance=4.2;
  if(!cin.active)built.tongue.rotation.z=built.arm.rotation.z=0;
  built.frame.visible=built.arm.visible=cin.kind==='bell'||(p.y>-.6&&p.distanceToSquared(built.root.position)<3216);
 }
 return {...built,room,update,soft,lamp,board,maze,build,points,inside,devices}
}

// Off-axis reflection of the real bedroom. The mirror is parallel to XY and faces -Z.
// Only a visible, nearby pane refreshes its small target; the room beyond it is clipped.
function bedroomGlass(T,pane,door,low,caretaker){
 const m=pane.material;
 m.uniforms.chart.value.dispose();m.dispose();
 const map=new T.WebGLRenderTarget(low?126:216,low?224:384);
 const eye=new T.PerspectiveCamera(),last=new T.Vector3(),pos=new T.Vector3();
 let previous=-Infinity,fixed=null;
 // A stationary reflection is reusable until the GPU context is restored.
 const resetGlass=()=>{previous=-Infinity;fixed=null};
 let listening=false,lit=false;
 pane.material=new T.ShaderMaterial({
  uniforms:{image:{value:map.texture}},
  vertexShader:`varying vec2 tile;
   void main(){
    tile=vec2(1.-uv.x,uv.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`uniform sampler2D image;varying vec2 tile;
   float stain(vec2 uv){return fract(sin(dot(floor(uv),vec2(12.37,35.28)))*2731.63);}
   void main(){
    vec3 room=texture2D(image,tile).rgb;
    float rim=smoothstep(.72,1.,length(tile*2.-1.));
    float speck=stain(tile*vec2(174.,335.));
    float age=rim*(.25+.75*speck);
    vec3 silver=room*vec3(.76,.85,.91)+vec3(.027,.043,.053);
    vec3 c=mix(silver,vec3(.14,.125,.095),.61*age)+speck*.008;
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 pane.onBeforeRender=(renderer,scene,view)=>{
  const still=low||renderer.xr.isPresenting;
  const light=!!caretaker.state.lit;
  if(lit!==light){lit=light;resetGlass()}
  if(still&&fixed===true)return;
  const now=performance.now();
  pos.setFromMatrixPosition(view.matrixWorld);
  const distance=door.position.distanceToSquared(pos);
  if(pos.z>=door.position.z-.05||distance>20.25)return;
  if(still)pos.set(door.position.x,door.position.y+.26,door.position.z-2.2);
  const x=door.position.x-pos.x,y=door.position.y-pos.y,z=door.position.z-.03,d=z-pos.z;
  if(fixed===still&&(now-previous<(distance>9?300:125)||pos.distanceToSquared(last)<.0016))return;
  if(!listening){
   renderer.domElement.addEventListener('webglcontextrestored',resetGlass);
   listening=true
  }
  fixed=still;previous=now;last.copy(pos);
  eye.layers.mask=view.layers.mask;
  eye.position.set(pos.x,pos.y,z+d);
  eye.near=d;eye.far=d+11;
  eye.projectionMatrix.makePerspective(x-.635,x+.635,y+1.13,y-1.13,eye.near,eye.far);
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
  const old=renderer.getRenderTarget(),xr=renderer.xr.enabled,shadows=renderer.shadowMap.autoUpdate;
  door.visible=false;renderer.xr.enabled=false;renderer.shadowMap.autoUpdate=false;
  try{
   renderer.setRenderTarget(map);
   if(!renderer.autoClear)renderer.clear();
   renderer.render(scene,eye)
  }finally{
   renderer.setRenderTarget(old);renderer.xr.enabled=xr;renderer.shadowMap.autoUpdate=shadows;door.visible=true
  }
 }
}
