// node tests/attivazione323.mjs
import assert from 'node:assert/strict';
import {activation,atDial,finished,passage} from '../attivazione323.mjs';
import {readFileSync} from 'node:fs';
const source=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const read=t=>activation(t);
assert.equal(read(0).sweep,0);
assert.equal(read(1.45).sweep,1);
assert.equal(read(1.50).light,0);
assert.equal(read(1.82).light,1);
assert.equal(read(2.03).lever,0);
assert.equal(read(2.34).lever,.32);
assert.equal(read(2.46).lever,.32);
assert.equal(read(2.74).lever,1);
assert.equal(read(3.30).gem,0);
assert.equal(read(3.85).gem,1);
assert.equal(read(3.92).gem,1);
assert.equal(read(5.13).gem,0);
assert.equal(read(3.36).spiral,0);
assert.equal(read(4.72).spiral,1);
assert.equal(read(5.12).travel,0);
assert.equal(read(8.12).fade,0);
assert.equal(read(passage).travel,1);
assert.equal(read(passage).fade,1);
assert.equal(read(10.18).fade,0);
assert.equal(read(finished-.001).done,false);
assert.equal(read(finished).done,true);
assert.deepEqual(read(finished),read(200));
const keys=['sweep','light','lever','gem','spiral','travel','fade'];
for(const fps of [30,60]){
 let last=read(0),jumps=0,saves=0;
 for(let frame=1;frame<16*fps;frame++){
  const t=frame/fps,current=read(t);
  for(const name of keys)assert.ok(current[name]>=0&&current[name]<=1,name);
  if(current.past&&!last.past)jumps++;
  if(current.done&&!last.done)saves++;
  if(current.spiral>0||current.gem>0)assert.equal(current.lever,1);
  if(current.lever>0)assert.equal(current.light,1);
  if(current.travel>0)assert.equal(current.spiral,1);
  if(current.gem>0)assert.ok(t>3.30&&t<5.13);
  if(current.past)assert.equal(current.travel,1);
  if(frame===fps*2)for(let k=0;k<fps*3;k++)assert.deepEqual(read(t),current);
  last=current
 }
 assert.equal(jumps,1);assert.equal(saves,1);
 console.log(fps+' passi al secondo · sequenza unica, passaggio al 1897 e conclusione verificati')
}
const center={x:42.92,y:4.39,z:.12},origin={x:42.92,y:4.5,z:-1.89};
const aim=(x,z)=>atDial({origin,direction:{x,y:0,z}},center);
assert.ok(aim(0,1)&&!aim(0,-1)&&!aim(.4,1)&&!aim(1,0));
const index=source('index.html');
assert.match(index,/g\.emily\?'assets\/anime\/emily\.mp4'/);
assert.match(index,/case297\.legend=true;save297\(\)/);
assert.match(index,/story\.brideSpeaking\?story\.brideOpacity:0/);
const campaign=source('campaign.mjs');
assert.match(campaign,/!caretaker\.underground\(\)&&ctx\.gate\(\)/);
assert.match(campaign,/inCrypt&&!emilySeen/);
assert.match(campaign,/cin\.active\|\|s\.complete\|\|!s\.crystal\|\|!mill\.canActivateTimeMachine\(\)/);
assert.ok(readFileSync(new URL('../assets/anime/emily.mp4',import.meta.url)).includes(Buffer.from('ftyp')));
console.log('Emily · filmato, leggenda, cunicolo e rientro verificati')
