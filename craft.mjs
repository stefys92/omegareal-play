import * as T from 'three';
import {projectBox,projectCylinder,woodAxis} from './surfaces.mjs';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {loadCaretakerTexture} from './devlan-caretaker-quality.mjs?v=259';
export const pi=Math.PI,tau=2*pi;
export function obj(p,x=0,y=0,z=0){const s=new T.Group();p.add(s);s.position.set(x,y,z);return s}
export function mesh(p,g,m,x=0,y=0,z=0){let s=new T.Mesh(g,m);p.add(s);s.position.set(x,y,z);return s}
export const mat=(color,metalness=0,roughness=.65,emissive=0)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive});
import {bindNightlow} from './devlan-nightlow.mjs';
export function antique(tint=0xd7b37a){
 const bronze=mat(tint,.61,.52,0x211408);
 bindNightlow(T,loadCaretakerTexture,bronze,'ch2-antique-brass',4,.012,true);
 return bronze
}
export function grain(name,tint,roughness=.8,metalness=0){
 const m=mat(tint,metalness,roughness);
 for(const [suffix,slot] of [['','map'],['-rough','roughnessMap'],['-normal','normalMap']]){
  m[slot]=loadCaretakerTexture(T,'assets/devlan-materials/'+name+suffix+'.webp',()=>{},4,{data:!!suffix})
 }
 m.userData.woodAxis=woodAxis(name);
 m.normalScale.setScalar(.52);return m
}
export const gold=mat(0xe9b256,.63,.3,0x331809),patina=mat(0x986039,.55,.49,0x150d07),black=mat(0x160f0c,.15,.3),ivory=mat(0xffe6bc,.09,.26,0x34230d);
export function box(p,m,x,y,z,w,h,d){
 const g=new T.BoxGeometry(w,h,d);
 if(m.map)projectBox(g,w,h,d,x,y,z,1.45,m.userData.woodAxis);
 return mesh(p,g,m,x,y,z)
}
export function oval(p,m,x,y,z,a,b=a,c=a,n=12){const s=mesh(p,new T.SphereGeometry(1,n,Math.max(7,n/2)),m,x,y,z);s.scale.set(a,b,c);return s}
export function cyl(p,m,x,y,z,r,h,b=r,n=20){
 const g=new T.CylinderGeometry(r,b,h,n);
 if(m.map)projectCylinder(g,(r+b)/2,h,m.userData.woodAxis);
 return mesh(p,g,m,x,y,z)
}
export function lathe(p,m,x,y,z,profile,n=36){return mesh(p,new T.LatheGeometry(profile.map(q=>new T.Vector2(...q)),n),m,x,y,z)}
export function ring(p,m,x,y,z,r,w,n=36){return mesh(p,new T.TorusGeometry(r,w,7,n),m,x,y,z)}
export function path(p,m,r,pts,n=20,k=6){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),n,r,k,false),m)
}
export function rod(p,m,start,end,r,r2=r,n=12){
 let v=new T.Vector3(...start),w=new T.Vector3(...end);
 const o=cyl(p,m,0,0,0,r2,v.distanceTo(w),r,n);o.position.lerpVectors(v,w,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),w.sub(v).normalize());return o
}
export function canvas(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function bake(root){
 const bins=new Map();
 root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert();
 root.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
  for(const a in g.attributes)if(!['uv','normal','position'].includes(a))g.deleteAttribute(a);
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
  if(!bins.has(o.material))bins.set(o.material,[]);
  bins.get(o.material).push(g)
 });
 root.clear();
 for(const [m,gs] of bins){mesh(root,mergeGeometries(gs,false),m);gs.forEach(g=>g.dispose())}
 return root
}
