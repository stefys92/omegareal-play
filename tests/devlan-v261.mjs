import assert from 'node:assert/strict';
import * as T from 'three';
import {enclosedTunnel,rearWallPass,nearbyDetails,batchGate} from '../devlan-spatial.mjs';
const scene=new T.Scene(),camera=new T.PerspectiveCamera(),r={xr:{isPresenting:false},shadowMap:{needsUpdate:false}};
let closed=true;
const pass=rearWallPass(T,scene,camera,r,()=>closed);
const target=new T.Mesh(new T.BoxGeometry(.4,.4,.4),new T.MeshStandardMaterial());
scene.add(target);
function check(x,z,tx,tz,expected){
 camera.position.set(x,1.6,z);camera.updateMatrixWorld();
 target.position.set(tx,1.6,tz);scene.updateMatrixWorld();
 pass.begin();scene.onBeforeRender(r,scene,camera);
 assert.equal(target.visible,expected);pass.end();assert(target.visible);
}
check(40,26,40,18,false);
closed=false;check(40,26,40,18,true);
closed=true;check(35.1,26,35.1,18,true);
check(31,17,36,17,false);
check(49,17,44,17,false);
check(40,18,40,8,false);
r.xr.isPresenting=true;check(40,26,40,18,true);
r.xr.isPresenting=false;r.shadowMap.needsUpdate=true;check(40,26,40,18,true);
const batch=new T.InstancedMesh(new T.BoxGeometry(),target.material,3);
for(let i=0;i<3;i++){batch.setMatrixAt(i,new T.Matrix4().makeTranslation(i*20,0,0));batch.setColorAt(i,new T.Color(i/2,0,0))}
let refresh=nearbyDetails(T,batch,11);
for(const [x,count,red] of [[40,1,1],[10,2,0],[90,0,0],[20,1,.5]]){
 refresh(new T.Vector3(x,0,0));assert.equal(batch.count,count);
 if(count)assert.equal(batch.instanceColor.getX(0),red);
}
const gate=new T.Group();
for(let i=0;i<9;i++){
 const bar=new T.Mesh(new T.BoxGeometry(),target.material);
 bar.scale.set(.05,2+i*.05,.05);bar.position.x=i*.2;gate.add(bar);
}
batchGate(T,gate,target.material);assert.equal(gate.children.length,1);
const mx=new T.Matrix4();gate.children[0].getMatrixAt(8,mx);
assert(Math.abs(mx.elements[5]-2.4)<1e-5);
console.log('V261 visibility, entrance, XR and shadows, detail range, gate transforms passed');

assert(enclosedTunnel({x:39.8,y:-1.95,z:0},true));
assert(!enclosedTunnel({x:39.8,y:-1.95,z:13},true));
assert(!enclosedTunnel({x:1.3,y:-1.5,z:-35},true));
assert(!enclosedTunnel({x:39.8,y:-1.95,z:0},false));
import {inscriptionPass} from '../devlan-spatial.mjs';
const world=new T.Scene(),plane=new T.PlaneGeometry(),plain=new T.MeshBasicMaterial();
const graves=[0,1,2].map(x=>{const p=new T.Mesh(plane,plain);p.position.x=x;world.add(p);return {p}});
const pass2=inscriptionPass(T,world,graves,plane,plain);
const combined=world.children.find(o=>o.isInstancedMesh);
pass2.begin();assert.equal(combined.count,3);pass2.end();
graves[1].p.visible=false;graves[2].p.material=plain.clone();
pass2.begin();assert.equal(combined.count,1);assert(graves[2].p.visible);pass2.end();
assert(!graves[1].p.visible);assert(graves[0].p.visible);
graves[1].p.visible=true;pass2.begin();assert.equal(combined.count,2);pass2.end();
console.log('Inscription batch, cleaning overlay and restored visibility passed');
