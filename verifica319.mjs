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

import {givens,crowned,clash,payroll,deaths,falseShift,aligned,engage,stopped,votives,signs,archiveReady,obstruction,stairHeight,stairBlock,TOP} from './rules319.mjs';
let wins=[0,0,0];
function queens(cells=[]){
 if(cells.length===8){
  assert.ok(crowned(cells));
  for(let n=0;n<3;n++)if(givens.slice(0,n).every(k=>cells.includes(k)))wins[n]++;
  return
 }
 for(let x=0;x<8;x++){
  const k=cells.length*8+x;
  if(cells.every(a=>!clash(a,k)))queens(cells.concat(k))
 }
}
queens();
assert.equal(wins[0],92);assert.ok(wins.every(n=>n>0));
assert.ok(!crowned([0,8,2,3,4,5,6,7]));
assert.ok(!crowned([0,9,18,27,36,45,54,63]));
const mistakes=[];
payroll.forEach(([name],i)=>deaths.forEach((_,j)=>{if(falseShift(i,j))mistakes.push(name)}));
assert.deepEqual(mistakes,['Aldo Sarti']);
assert.ok(aligned([0,1,1].reduce((a,i)=>a.map((v,k)=>(v+Number(k===i||k===(i+1)%3))%4),[0,0,0])));
assert.equal(new Set(votives).size,6);
assert.equal(new Set(signs).size,5);
assert.ok(stopped([0,2,2].reduce(engage,[1,1,2])));
const stairs=[[-1.42,2.65],[-1.42,-2.65],[1.42,-2.65],[1.42,2.65],[-1.42,2.65],[-1.42,-2.65],[.91,-2.65],[.91,.8]];
for(const fps of [20,30,60,90])for(const speed of [2.4,4.4]){
 let h=0;
 function travel(route){
  for(let j=1;j<route.length;j++){
   const [u,v]=route[j-1],[a,b]=route[j],n=Math.ceil(Math.hypot(a-u,b-v)*fps/speed);
   for(let i=1;i<=n;i++){
    const x=u+(a-u)*i/n,z=v+(b-v)*i/n;
    assert.ok(!stairBlock(x,z,h),'Scala bloccata '+[x,z,h]);
    h+=(stairHeight(x,z,h)-h)*10/fps
   }
  }
 }
 travel(stairs);assert.ok(Math.abs(h-TOP)<.01);travel(stairs.slice().reverse());assert.ok(h<.1)
}
const route17={found:true,spent:true,key:true,free:true,clues:15,register:true,plate:true};
assert.ok(archiveReady(route17));assert.equal(obstruction(route17),'');
for(const k of ['found','spent','key','free','register','plate'])assert.ok(obstruction({...route17,[k]:false}));
assert.match(obstruction({...route17,free:false}),/soffre/);
assert.match(obstruction({...route17,clues:6}),/fotografo/);
assert.match(obstruction({...route17,clues:3}),/capoturno/);
const partial=record({version:317,asked:24,candles:5,bread:1});
assert.ok(partial.candles===5&&partial.bread===1);
console.log('Regine per difficoltà',wins,'· un solo turno impossibile · scale in salita e discesa · blocchi del Pozzo XVII verificati');
