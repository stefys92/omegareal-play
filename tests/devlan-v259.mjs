import assert from 'node:assert/strict';
import {configureRelief,applyMaterialRelief} from '../devlan-relief.mjs';
import {createXRQuality} from '../devlan-vr-quality.mjs';
import {updateForestLOD} from '../devlan-spatial.mjs';
for(const mode of ['pc','cel','vr']){
 configureRelief(mode);
 const m={map:{},userData:{},bumpMap:null,onBeforeCompile(){},customProgramCacheKey(){return 'test'}};
 const chunks={normal_fragment_maps:'vNormalMapUv',roughnessmap_fragment:'vRoughnessMapUv',emissivemap_fragment:'vEmissiveMapUv'};
 assert(applyMaterialRelief(m,{chunks,strength:.02}));
 const shader={fragmentShader:'#include <map_fragment>\n#include <normal_fragment_maps>'};
 m.onBeforeCompile(shader,{capabilities:{isWebGL2:true}});
 const src=shader.fragmentShader;
 for(const range of ['1.25, 4.35','3.0, 7.0','7.0, 14.0'])assert(src.includes('smoothstep('+range+', dlDistance)'));
 assert.equal(src.includes('0.5 * depthWeight'),mode==='pc');
 assert(src.includes('vNormalMapUv + devlanColorOffset'));
 assert.equal(applyMaterialRelief(m),false);
}
Object.defineProperty(globalThis,'navigator',{value:{userAgent:'OculusBrowser Quest 3'},configurable:true});
const events={};
const xr=createXRQuality({domElement:{dataset:{}},xr:{addEventListener(k,v){events[k]=v},getSession(){return {frameRate:90}},setFoveation(){},setFramebufferScaleFactor(){}}});
xr.configure('standard');events.sessionstart();assert.equal(xr.status().foveation,.2);
for(let i=0;i<500;i++)xr.update(.03);
assert.equal(xr.status().foveation,.6);
xr.configure('detail');assert.equal(xr.status().scale,1.1);
const mesh={geometry:'near',boundingSphere:{radius:1},localToWorld(){},computeBoundingSphere(){}};
for(const [position,expected] of [[30,'far'],[23,'far'],[18,'near'],[23,'near']]){
 updateForestLOD({Vector3:class{copy(){} distanceTo(p){return p}}},[{mesh,near:'near',far:'far'}],{position});
 assert.equal(mesh.geometry,expected);
}
console.log('V259 shader generation, Quest 3 profile and forest LOD passed');
