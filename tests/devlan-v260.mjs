import assert from 'node:assert/strict';
import * as T from 'three';
import {batchGate,sectorFlowers,behindRearWall} from '../devlan-spatial.mjs';
const eye={x:44.75,y:1.75,z:19};
const box=new T.Box3(new T.Vector3(41,0,-5),new T.Vector3(48,7,2));
assert(behindRearWall(eye,box));
assert(!behindRearWall({...eye,z:8},box));
assert(!behindRearWall(eye,box.clone().translate(new T.Vector3(6,0,0))));
assert(!behindRearWall(eye,box.clone().translate(new T.Vector3(0,0,14))));
const group=new T.Group(),material=new T.MeshStandardMaterial();
for(let i=0;i<8;i++){
 const bar=new T.Mesh(new T.BoxGeometry(.045,3,.045),material);
 bar.position.set(i/8,1,0);group.add(bar);
}
const lock=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());
group.add(lock);
batchGate(T,group,material);
assert.equal(group.children.length,2);
assert.equal(lock.parent,group);
const bars=group.children.find(c=>c.isInstancedMesh);
assert.equal(bars.count,8);
group.rotation.y=1.35;group.updateMatrixWorld();
const mx=new T.Matrix4();bars.getMatrixAt(7,mx);
const pos=new T.Vector3().setFromMatrixPosition(mx).applyMatrix4(bars.matrixWorld);
assert(pos.distanceTo(new T.Vector3(7/8,1,0).applyMatrix4(group.matrixWorld))<1e-6);
const scene=new T.Scene();
sectorFlowers(T,scene,[0,0,0,1,0,0,0,1,0,24,0,0,25,0,0,24,1,0],Array(18).fill(.25));
assert.equal(scene.children.length,2);
for(const m of scene.children){assert.equal(m.geometry.attributes.position.count,3);assert.equal(m.geometry.attributes.color.getX(0),.25)}
console.log('V260 occlusion, gate motion, lock and flower sectors passed');
