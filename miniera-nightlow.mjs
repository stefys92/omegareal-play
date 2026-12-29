import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {finishMaps} from './devlan-nightlow.mjs?v=307';

// Same albedo and packed height (R) / roughness (G) as the six Nightlow modules.
const surfaces = {
  Rock:   ['mine-shale', 4.86, .73, .025, .078],
  Block:  ['castle-wall', 1.8, .72, .04, .061],
  Pave:   ['mine-shale', 2.26, .92, .012, .026],
  Oak:    ['exp-oak', 1.5, .76, .02, .036],
  Grip:   ['exp-oak', .52, .69, .02, .036],
  Iron:   ['wrought-iron', .85, .53, .42, .022],
  Steel:  ['wrought-iron', .85, .45, .42, .022],
  Oxide:  ['maze-aged-iron', .66, .72, .27, .027],
  Patina: ['ch2-antique-brass', .58, .83, .63, 0],
  Brass:  ['ch2-antique-brass', .65, .34, .55, 0],
  Leather:['sedile_pelle', .42, 1, 0, 0],
  Cloth:  ['bed-linen', .57, .96, 0, .006],
};
const cache=new Map(), loader=new T.TextureLoader();
export function mineTexture(file,color=true){
  if(cache.has(file))return cache.get(file);
  const map=loader.load('./assets/devlan-materials/nightlow/'+file);
  map.colorSpace=color?T.SRGBColorSpace:T.NoColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.flipY=false;
  map.anisotropy=4;
  cache.set(file,map);
  return map;
}

export function mineMaterials(){
  const mats={};
  for(const [id,[name,,roughness,metalness,strength]] of Object.entries(surfaces)){
    const m=mats[id]=new T.MeshStandardMaterial({name:id,vertexColors:true,side:T.DoubleSide,roughness,metalness});
    if(id==='Leather'){
      // GLTF uses unflipped UVs. Keep the villa loader's shared textures immutable.
      for(const [slot,suffix] of [['map',''],['normalMap','-normal'],['roughnessMap','-rough']]){
        const key=name+suffix+'.webp';
        if(!cache.has(key)){
          const t=loader.load('./assets/devlan-materials/'+key+'?v=335');
          t.flipY=false;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;
          t.colorSpace=suffix?T.NoColorSpace:T.SRGBColorSpace;
          cache.set(key,t);
        }
        m[slot]=cache.get(key);
      }
      m.normalScale.setScalar(.65);continue;
    }
    for(const [slot,file] of Object.entries(finishMaps(name)))m[slot]=mineTexture(file,slot==='map');
    m.bumpScale=strength;
    if(m.normalMap)m.normalScale.setScalar(id==='Patina'?.54:.48);
  }
  return mats;
}

// Keep authored colours, inscriptions and animation. Never stack two relief methods.
export function matchFinish(material,source){
  for(const slot of ['map','normalMap','bumpMap','roughnessMap','bumpScale'])material[slot]=source[slot];
  material.normalScale.copy(source.normalScale);
  return material;
}

// Fuse only rigid siblings inside the same assembly, before attaching its moving parts.
export function joinRigid(group){
  const batches=new Map();
  for(const mesh of group.children){
    if(!mesh.isMesh||!mesh.visible||Array.isArray(mesh.material))continue;
    mesh.updateMatrix();
    if(!mesh.matrix.equals(identity))continue;
    const batch=batches.get(mesh.material)??[];
    batch.push(mesh);batches.set(mesh.material,batch);
  }
  for(const batch of batches.values()){
    if(batch.length<2)continue;
    const geometry=mergeGeometries(batch.map(o=>o.geometry));
    if(!geometry)continue;
    batch[0].geometry=geometry;
    group.remove(...batch.slice(1));
  }
}
const identity=new T.Matrix4();

// The wood fibres of exp-oak run along V. GLB boxes have split normals at
// board edges. Find each indexed island once, before cloning any sections.
// A quarter-turn preserves texture density, handedness and shared edges.
export function orientBoards(index,uv){
  const n=uv.count,roots=new Uint32Array(n),bounds=new Float32Array(n*4);
  for(let i=0;i<n;i++){roots[i]=i;bounds[i*4]=Infinity}
  function find(a){
    while(a!==roots[a]){roots[a]=roots[roots[a]];a=roots[a]}
    return a
  }
  for(let k=0;k<(index?index.count:n);k+=3){
    const a=index?find(index.getX(k)):k;
    for(let j=1;j<=2;j++)roots[index?find(index.getX(k+j)):k+j]=a
  }
  for(let i=0;i<n;i++){
    const j=4*(roots[i]=find(i)),u=uv.getX(i),v=uv.getY(i);
    if(bounds[j]===Infinity){
      bounds[j]=bounds[j+2]=u;bounds[j+1]=bounds[j+3]=v;
    }else{
      bounds[j]=Math.min(bounds[j],u);bounds[j+1]=Math.min(bounds[j+1],v);
      bounds[j+2]=Math.max(bounds[j+2],u);bounds[j+3]=Math.max(bounds[j+3],v)
    }
  }
  for(let i=0;i<n;i++){
    const j=4*roots[i];
    if(bounds[j+2]-bounds[j]>1.07*(bounds[j+3]-bounds[j+1]))uv.setXY(i,uv.getY(i),-uv.getX(i))
  }
}

// Project in metres before the gallery is cloned and bent. The source GLB
// has a separate unit UV square on every rail segment and every cliff face.
export function mineUV(geometry,id){
  const spec=surfaces[id];
  if(!spec)return;
  const {position:p,normal:n,uv}=geometry.attributes;
  if(!p||!n||!uv)return;
  const scale=1/spec[1];
  if(id==='Grip')geometry.computeBoundingBox();
  const box=geometry.boundingBox;
  for(let i=0;i<p.count;i++){
    if(id==='Grip'&&Math.abs(n.getY(i))<.8){
      // Both controls have vertical turned handles. Run the grain along the
      // shaft, closing the cylindrical seam against the rear of the handle.
      const x=p.getX(i)-(box.min.x+box.max.x)*.5,z=p.getZ(i)-(box.min.z+box.max.z)*.5;
      const r=Math.hypot(x,z);
      if(r>.001){
        const angle=Math.atan2(Math.abs(x)<.00001?Math.sign(n.getX(i))*.00001:x,z);
        uv.setXY(i,.753+.024*angle,.33+(p.getY(i)-box.min.y)*1.94);
        if(Math.abs(n.getY(i))<.12)n.setXYZ(i,x/r,0,z/r);
        continue;
      }
    }
    const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
    const side=ax>ay&&ax>az,top=ay>=ax&&ay>az;
    uv.setXY(i,(side?p.getZ(i):p.getX(i))*scale,(top?p.getZ(i):p.getY(i))*scale);
  }
  if(id==='Oak')orientBoards(geometry.index,uv);
  uv.needsUpdate=true;
}

// Procedural props do not carry the GLB's baked colour attribute.
export function propSurface(source){
  const material=source.clone();
  material.vertexColors=false;
  return material;
}

export function mountPlates(lift,mats){
  // Match Nightlow's bent corner and tilt. The grille slides at z=-1.29.
  const iron=[],faces=[];
  function bend(g){
    const p=g.attributes.position,c=Math.cos(.083),s=Math.sin(.083);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),dent=Math.max(0,x-y-.49);
      p.setXYZ(i,x*c+y*s-dent*.10,2.38+y*c-x*s,-1.15+p.getZ(i)+dent*.49);
    }
    g.computeVertexNormals();
    return g;
  }
  function print(w,h,top,bottom){
    const g=new T.PlaneGeometry(w,h,24,8),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,bottom+(top-bottom)*uv.getY(i));
    return g;
  }
  iron.push(bend(new T.BoxGeometry(1.15,.402,.072,27,10,1)));
  faces.push(bend(print(1.022,.339,.002,.665).translate(0,0,.043)));
  for(const x of [-.42,.42]){
    iron.push(new T.BoxGeometry(.04,.39,.04).translate(x,2.63,-1.15));
    for(const y of [-.14,.14]){
      iron.push(bend(new T.CylinderGeometry(.017,.017,.016,6).rotateX(Math.PI/2).translate(1.28*x,y,.043)));
    }
  }
  iron.push(new T.BoxGeometry(.40,.105,.044).translate(.93,.584,-.367));
  faces.push(print(.36,.069,.674,.997).translate(.93,.584,-.342));
  const frame=mergeGeometries(iron);
  mineUV(frame,'Patina');
  const plate=propSurface(mats.Patina);
  plate.normalScale.setScalar(.24);
  plate.emissiveMap=mineTexture('mine-patina.jpg');
  // Keep the 1897 lettering in the original atlas, on the same relief as the frame.
  plate.customProgramCacheKey=()=>'engraved-1897';
  plate.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      vec3 stamp=texture2D(emissiveMap,vEmissiveMapUv).rgb;
      float lettering=smoothstep(.058,.21,min(stamp.r*.68,stamp.g));
      vec3 patina=diffuseColor.rgb*vec3(.31,.52,.65);
      diffuseColor.rgb=mix(patina,vec3(.79,.52,.21),lettering);
      roughnessFactor=mix(max(.50,roughnessFactor),.38,lettering);
      totalEmissiveRadiance=patina*.10+vec3(.25,.135,.05)*lettering;
    `);
  };
  const signs=new T.Group();
  signs.name='Montacarichi 07 · 1897';
  signs.add(new T.Mesh(frame,propSurface(mats.Patina)),new T.Mesh(mergeGeometries(faces),plate));
  lift.add(signs);
  return signs;
}
