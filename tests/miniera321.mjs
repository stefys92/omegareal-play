// Run from the game root with Node 24+. No external packages or web access.
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {MeshoptDecoder} from '../vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
import * as T from '../vendor/three/build/three.module.js';
import {objective,record} from '../vows.mjs';

const root=new URL('../vendor/three/',import.meta.url);
registerHooks({resolve(spec,context,next){
  if(spec==='three')return {url:new URL('build/three.module.js',root).href,shortCircuit:true};
  if(spec.startsWith('three/addons/'))return {url:new URL('examples/jsm/'+spec.slice(13),root).href,shortCircuit:true};
  return next(spec,context)
}});
const {mineUV}=await import('../miniera-nightlow.mjs');
await MeshoptDecoder.ready;
const b=readFileSync(new URL('../miniera305.glb',import.meta.url));
const end=20+b.readUInt32LE(12),d=JSON.parse(b.subarray(20,end)),bin=b.subarray(end+8);
function get(idx){
  const a=d.accessors[idx],v=d.bufferViews[a.bufferView],ext=v.extensions?.EXT_meshopt_compression;
  const out=new Uint8Array(v.byteLength);
  if(ext)MeshoptDecoder.decodeGltfBuffer(out,ext.count,ext.byteStride,bin.subarray(ext.byteOffset,ext.byteOffset+ext.byteLength),ext.mode,ext.filter||'NONE');
  else out.set(bin.subarray(v.byteOffset,v.byteOffset+v.byteLength));
  const C=({5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5122:Int16Array,5120:Int8Array})[a.componentType];
  const size=a.type==='VEC3'?3:1;
  return new T.BufferAttribute(new C(out.buffer,a.byteOffset||0,a.count*size),size,!!a.normalized)
}
let faces=0,errors=0,cart=0;
for(const {name,mesh} of d.nodes.filter(o=>/_Oak$/.test(o.name))){
  const p=d.meshes[mesh].primitives[0],pos=get(p.attributes.POSITION),tri=get(p.indices);
  const g=new T.BufferGeometry(),uv=new T.BufferAttribute(new Float32Array(pos.count*2),2);
  g.setIndex(tri);g.setAttribute('position',pos);g.setAttribute('normal',get(p.attributes.NORMAL));g.setAttribute('uv',uv);
  mineUV(g,'Oak');
  assert.ok(uv.array.every(Number.isFinite));
  let seen=0,bad=0;
  for(let i=0;i<tri.count;i+=3){
    const span=(attr,j)=>{
      const values=[0,1,2].map(k=>attr.getComponent(tri.getX(i+k),j));
      return Math.max(...values)-Math.min(...values)
    }
    const dims=[0,1,2].map(j=>span(pos,j));
    const [small,middle,long]=[...dims].sort((a,b)=>a-b);
    if(small>.00049||middle<.0005||long<.15||long/middle<2.5)continue;
    seen++;
    const same=Math.abs(span(uv,1)*1.5-long)<.001&&Math.abs(span(uv,0)*1.5-middle)<.001;
    if(!same)bad++;
    if(name==='Cart_Oak'&&dims[2]>2.21&&dims[2]<2.23&&same)cart++;
  }
  faces+=seen;errors+=bad;
  console.log(name,seen,'triangoli allungati su piani assiali, errori',bad)
}
assert.ok(cart>=24);
console.log('Carrello, facce da 2,22 m',cart,'· totale',faces,'· errori',errors);
assert.equal(errors,0);
const done=record({version:317,asked:127,solved:127,taken:127,mask:127,open:true,legend:true,crystal:true,complete:true});
assert.ok(record(done).complete);
assert.ok(!record({...done,mask:63}).complete);
assert.match(objective({...done,complete:false},false),/ruota/);
assert.match(objective({...done,complete:false},true),/inserisci/);
