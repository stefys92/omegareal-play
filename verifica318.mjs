// Eseguibile con Node. Non modifica salvataggi del browser o file della partita.
import assert from 'node:assert/strict';
import {record,count,advance,objective,colors,gifts} from './vows.mjs';
import {existsSync} from 'node:fs';

const indexes=Array.from({length:7},(_,i)=>i);
assert.equal(new Set(colors).size,7);
assert.equal(new Set(gifts).size,7);
for (const i of indexes)for(const p of [1,2])
 assert.ok(existsSync(new URL('./assets/anime/'+i+'-'+p+'.mp4',import.meta.url)));
assert.equal(record({mask:127,open:true}).open,false);
const bad=record({version:317,asked:127,solved:126,taken:127,mask:127,open:true,crystal:true,complete:true});
assert.equal(bad.mask,126);
assert.equal(bad.open||bad.complete||bad.crystal,false);
let paths=0;
function visit(s,remaining){
 if(!remaining.length){
  paths++;
  assert.equal(s.mask,127);
  assert.equal(s.open,false);
  const post=record({...s,open:true});
  assert.ok(post.open);
  assert.match(objective(post),/Pozzo XVII/);
  assert.equal(record({...post,crystal:true}).crystal,false);
  assert.equal(record({...post,legend:true,complete:true}).complete,false);
  assert.ok(record({...post,legend:true,crystal:true,complete:true}).complete);
  return
 }
 for(const i of remaining){
  let x=record(s);
  for(const phase of ['asked','solved','taken','mask']){
   if(phase!=='mask')assert.ok(!advance(x,i,'mask'));
   assert.ok(advance(x,i,phase));
   assert.ok(!advance(x,i,phase));
   x=record(JSON.parse(JSON.stringify(x)));
  }
  assert.equal(count(x),8-remaining.length);
  assert.equal(x.open,false);
  if(count(x)<7)assert.equal(record({...x,open:true}).open,false);
  visit(x,remaining.filter(j=>j!==i))
 }
}
visit(record(),indexes);
assert.equal(paths,5040);
console.log(paths+' ordini di liberazione verificati · 14 file presenti');


import {plan} from './plan318.mjs';
const {block,route,walls,links}=plan();
assert.ok(walls.some(([x,z,a,b])=>x!==a&&z!==b));
assert.ok(links.some(v=>v.length===1));
assert.ok(existsSync(new URL('./assets/anime/ascensione318.mp4',import.meta.url)));
assert.ok(existsSync(new URL('./assets/cell-skeleton-rigged.glb',import.meta.url)));
assert.deepEqual(route[0],[0,15]);
const target=route.findIndex(([x,z])=>Math.hypot(x,z)<1.9);
assert.ok(target>1);
for(let i=1;i<=target;i++){
 const [a,b]=route[i-1],[x,z]=route[i];
 for(let k=0;k<=50;k++)assert.ok(!block(a+(x-a)*k/50,b+(z-b)*k/50),'Passaggio ostruito al segmento '+i);
}
for(const [a,b,x,z] of walls)assert.ok(block((a+x)/2,(b+z)/2));
assert.ok(block(0,0));
console.log('Isolde · percorso libero per '+(2*target)+' m, '+walls.length+' pareti solide');
