import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Same albedo and packed height (R) / roughness (G) as the six Nightlow modules.
const surfaces = {
  Rock:   ['mine-shale', 5.6, .47, .04, .14],
  Block:  ['castle-wall', 1.8, .72, .04, .061],
  Pave:   ['crypt-pedestal-stone', 1.55, .44, .04, .05],
  Oak:    ['exp-oak', 1.5, .76, .02, .036],
  Grip:   ['exp-oak', .52, .69, .02, .036],
  Iron:   ['wrought-iron', .85, .53, .42, .022],
  Steel:  ['wrought-iron', .85, .45, .42, .022],
  Oxide:  ['maze-aged-iron', .66, .72, .27, .027],
  Patina: ['mine-ossido', .58, .63, .24, 0],
  Brass:  ['ch2-antique-brass', .65, .34, .55, 0],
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
    const m=mats[id]=new T.MeshStandardMaterial({
      map:mineTexture(name+'.jpg'),vertexColors:true,side:T.DoubleSide,roughness,metalness
    });
    const separate=name==='castle-wall'||name==='wrought-iron';
    const hr=separate || id==='Patina' ? null : mineTexture(name+'-hr.png',false);
    if(strength){
      m.bumpMap=separate?mineTexture(name+'-height.jpg',false):hr;
      m.bumpScale=strength;
    }
    m.roughnessMap=separate?mineTexture(name+'-roughness.jpg',false):hr;
    if(id==='Brass'){
      m.normalMap=mineTexture(name+'-normal.jpg',false);
      m.normalScale.setScalar(.48);
    }
  }
  return mats;
}

// Project in metres before the gallery is cloned and bent. The source GLB
// has a separate unit UV square on every rail segment and every cliff face.
export function mineUV(geometry,id){
  const spec=surfaces[id];
  if(!spec)return;
  const {position:p,normal:n,uv}=geometry.attributes;
  if(!p||!n||!uv)return;
  const scale=1/spec[1];
  for(let i=0;i<p.count;i++){
    const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
    const side=ax>ay&&ax>az,top=ay>=ax&&ay>az;
    uv.setXY(i,(side?p.getZ(i):p.getX(i))*scale,(top?p.getZ(i):p.getY(i))*scale);
  }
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
  const plate=new T.MeshStandardMaterial({map:mineTexture('mine-patina.jpg'),
    color:0xddd2bb,roughness:.83,metalness:.07,emissive:0x898989});
  plate.emissiveMap=plate.map;
  const signs=new T.Group();
  signs.name='Montacarichi 07 · 1897';
  signs.add(new T.Mesh(frame,propSurface(mats.Patina)),new T.Mesh(mergeGeometries(faces),plate));
  lift.add(signs);
  return signs;
}
