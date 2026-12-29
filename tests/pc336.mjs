import assert from 'node:assert/strict';
import {pcRatio,pcResolution,rememberResolution} from '../devlan-pc.mjs';
import {attachDevLan} from '../devlan-runtime.mjs';
const store=new Map();
Object.assign(globalThis,{
 window:globalThis,innerWidth:1920,innerHeight:1080,devicePixelRatio:1,
 document:{hidden:false},location:new URL('https://example.test/?mode=pc&v=336'),
 history:{replaceState(s,t,h){globalThis.location=new URL(h)}},
 localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
});
assert.equal(pcRatio(1920,1080,1),1.5);
assert.equal(pcRatio(3840,2160,1),1.25);
assert.equal(pcRatio(2560,1440,1),1.5);
assert(pcRatio(7680,4320,1,4096)*7680<=4096);
assert.equal(pcResolution('pc'),false);
rememberResolution(true,'balanced');
assert.equal(pcResolution('pc'),true);
for(const mode of ['cel','vr','tablet'])assert.equal(pcResolution(mode),false);
location.search='';
assert.equal(pcResolution('pc'),true);
let ratio=1;
const renderer={capabilities:{maxTextureSize:8192},domElement:{dataset:{}},xr:{isPresenting:false},setPixelRatio(x){ratio=x},getPixelRatio(){return ratio}};
const dl=attachDevLan(renderer,{maxPixelRatio:1.75,ultra:true});
assert.equal(ratio,1.5);
for(let i=0;i<500;i++)dl.update(.05);
assert.equal(ratio,1.125);
for(let i=0;i<5000;i++)dl.update(.01);
assert.equal(ratio,1.5);
innerWidth=3840;innerHeight=2160;dl.resizeDisplay();assert.equal(ratio,1.25);
dl.setUltra(false);assert.equal(ratio,1);
rememberResolution(false,'quality');assert.equal(pcResolution('pc'),false);
console.log('PC V336 OK');
