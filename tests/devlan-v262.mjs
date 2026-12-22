import assert from 'node:assert/strict';
import * as T from 'three';
import {installMoonBake,decodeMoon} from '../devlan-moon.mjs';
import {createLightBudget} from '../devlan-runtime.mjs';
const scene=new T.Scene(),moon=new T.DirectionalLight();
scene.add(moon);
const renderer={shadowMap:{},capabilities:{maxTextureSize:4096},domElement:{dataset:{}}};
for(const [mode,fast,size] of [['pc',false,3072],['pc',true,1536],['vr',false,1536],['cel',false,1536]]){
 await installMoonBake(T,renderer,moon,scene,mode,fast);
 const tex=moon.shadow.map.texture;
 assert.equal(tex.format,T.RGFormat);assert.equal(tex.image.width,size);assert.equal(tex.image.data.length,size*size*2);
 assert.equal(renderer.shadowMap.needsUpdate,false);assert.equal(renderer.shadowMap.autoUpdate,false);
 assert.equal(moon.shadow.autoUpdate,false);assert.equal(moon.shadow.needsUpdate,false);
 assert(moon.shadow.matrix.determinant()!==0);
 let covered=0;
 for(let i=0;i<tex.image.data.length;i+=2)if(tex.image.data[i]!==255)covered++;
 assert(covered>size*size*.05&&covered<size*size*.95);
 console.log(mode,fast,size,covered);
 moon.shadow.map.dispose();
}
const parent=new T.Group();scene.add(parent);const lamp=new T.PointLight(0xff0000,5,7);parent.add(lamp);
const budget=createLightBudget(T,scene,1);const camera=new T.PerspectiveCamera();
budget.update(camera);const active=scene.children.find(o=>o.isPointLight);assert.equal(active.intensity,5);
parent.visible=false;budget.update(camera);assert.equal(active.intensity,0);
parent.visible=true;budget.update(camera);assert.equal(active.intensity,5);
console.log('V262 baked shadows and light pooling passed');
