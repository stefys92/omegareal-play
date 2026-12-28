import assert from 'node:assert/strict';
import {BoxGeometry,CylinderGeometry} from '../vendor/three/build/three.module.js';
import {projectBox,projectCylinder,woodAxis} from '../surfaces.mjs';
import {existsSync,readFileSync} from 'node:fs';

const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-5,[x,y].join(' != '));
let edges=0;
for(const name of ['noce-220','salvia-220','legno_vecchio','legno_porta_verticale','conci-220']){
 const axis=woodAxis(name);
 for(const a of [[.18,.19,2.1],[2.2,.22,.11],[.31,3.8,.29]]){
  const g=projectBox(new BoxGeometry(...a),...a,3.2,1.94,-4.5,1.45,axis);
  const {position:p,uv:gUV}=g.attributes;
  for(let i=0;i<24;i+=4){
   const lengths=[1,2].map(j=>{
    const d=Math.hypot(p.getX(i)-p.getX(i+j),p.getY(i)-p.getY(i+j),p.getZ(i)-p.getZ(i+j));
    const du=Math.abs(gUV.getX(i)-gUV.getX(i+j)),dv=Math.abs(gUV.getY(i)-gUV.getY(i+j));
    near(Math.hypot(du,dv)*1.45,d);edges++;return {d,du,dv}
   });
   const {du,dv}=lengths.sort((l,r)=>r.d-l.d)[0];
   if(axis==='u')near(dv,0);
   if(axis==='v')near(du,0)
  }
  g.dispose()
 }
}
for(const axis of ['u','v','']){
 const g=projectCylinder(new CylinderGeometry(.05,.05,1.9,12),.05,1.9,axis);
 const uv=g.attributes.uv;
 near(Math.abs(uv.getX(0)-uv.getX(13))*1.45,axis==='u'?1.9:0);
 near(Math.abs(uv.getY(0)-uv.getY(13))*1.45,axis==='u'?0:1.9);
 assert.ok(uv.array.every(Number.isFinite));
 g.dispose()
}
const slab=(x,w)=>projectBox(new BoxGeometry(w,.12,3),w,.12,3,x,.7,0,1.65).attributes.uv;
const l=slab(-1,2),r=slab(1.5,3);
near(l.getX(9),r.getX(8));near(l.getY(9),r.getY(8));
const root=new URL('../',import.meta.url);
for(const page of ['index.html','miniera.html','vr/index.html','pc/index.html','cel/index.html']){
 const html=readFileSync(new URL(page,root),'utf8');
 assert.ok(/V32[123]/.test(html));
 for(const match of html.matchAll(/from ['"](\.\/[^'"?]+\.m?js)/g))assert.ok(existsSync(new URL(match[1],root)),match[1])
}
console.log(edges,'lati in scala, assi e cilindri, continuità del pavimento, 5 ingressi V321–V323');
