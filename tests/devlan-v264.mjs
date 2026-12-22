import assert from 'node:assert/strict';
import * as T from 'three';
import {rearWallPass} from '../devlan-spatial.mjs';
const scene=new T.Scene(),camera=new T.PerspectiveCamera(70,.55,.1,110);
camera.position.set(34,1.92,26.09);camera.updateMatrixWorld();
const renderer={xr:{isPresenting:false},shadowMap:{needsUpdate:false}};
const pass=rearWallPass(T,scene,camera,renderer);
function cube(x,z){
 const m=new T.Mesh(new T.BoxGeometry(.4,.4,.4),new T.MeshBasicMaterial());
 m.position.set(x,2,z);scene.add(m);return m;
}
const near=cube(34,25),far=cube(19,26),side=cube(30,26),other=camera.clone();
scene.updateMatrixWorld();
function visible(view=camera,enabled=true){
 pass.begin(enabled);scene.onBeforeRender(renderer,scene,view);
 const result=[near,far,side].map(o=>o.visible);
 pass.end();assert.ok(near.visible&&far.visible&&side.visible);return result;
}
assert.deepEqual(visible(),[true,false,false]);
assert.deepEqual(visible(other),[true,true,true]);
assert.deepEqual(visible(camera,false),[true,true,true]);
camera.rotation.y=Math.PI/2;camera.updateMatrixWorld();
assert.deepEqual(visible(),[false,false,true]);
renderer.xr.isPresenting=true;assert.deepEqual(visible(),[true,true,true]);
renderer.xr.isPresenting=false;renderer.shadowMap.needsUpdate=true;
assert.deepEqual(visible(),[true,true,true]);
console.log('Coach visibility, rotation, restoration, lens, XR and shadows OK');


