// Da game/ con Node 26. Percorso degli occhi e requisiti della piastrina di Arthur.
import {strict as assert} from 'node:assert';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {canTakeBadge,obstruction,archiveReady} from '../rules319.mjs';
import {record,objective} from '../vows.mjs';
const root=new URL('../',import.meta.url);
registerHooks({resolve(spec,context,next){
 if(spec==='three')return {url:new URL('vendor/three/build/three.module.js',root).href,shortCircuit:true};
 if(spec.startsWith('three/addons/'))return {url:new URL('vendor/three/examples/jsm/'+spec.slice(13),root).href,shortCircuit:true};
 return next(spec,context)
}});
const {pupils,eyeLine,observationZone}=await import('../occhi323.mjs');
assert.equal(pupils.length,2);
assert.ok(Math.abs(eyeLine+.834)<.00001);
assert.ok(observationZone({x:1.25,z:-34.84},{z:1}));
assert.ok(!observationZone({x:1.25,z:-34.84},{z:-1}));
assert.ok(!observationZone({x:1.25,z:-32},{z:1}));
assert.ok(!observationZone({x:1.25,z:-35.71},{z:1}));
assert.ok(!observationZone({x:.45,z:-34.84},{z:1}));
const version=new URL(JSON.parse(readFileSync(new URL('manifest.webmanifest',root),'utf8')).start_url,root).searchParams.get('v');
assert.match(version,/^[0-9]+$/);
for(const f of ['index.html','miniera.html','vr/index.html','pc/index.html','cel/index.html','tablet/index.html']){
 const src=readFileSync(new URL(f,root),'utf8');assert.ok(src.includes('V'+version),f);assert.doesNotMatch(src,/lensAtPortrait|lensRaised|raiseLens322|lensRT|Osserva con la lente|v=322\b/)
}
for(const f of ['vows.mjs','journal297.mjs','journal299.mjs','relics.mjs']){
 assert.doesNotMatch(readFileSync(new URL(f,root),'utf8'),/campana nel velo|EmilyVeil321|campana dorata|v\.peek\b/)
}
assert.equal(record({version:317,peek:true}).portraitSeen,false);
assert.equal(record({version:317,portraitSeen:true}).portraitSeen,true);
const first={light:true,clues:0,found:false,register:false};
const spoken={...first,clues:4},opened={...spoken,register:true};
assert.ok(!canTakeBadge(first)&&!canTakeBadge(spoken)&&canTakeBadge(opened));
assert.ok(!canTakeBadge({...opened,clues:1}));
assert.ok(!canTakeBadge({...opened,found:true}));
assert.ok(!canTakeBadge({...opened,spent:true}));
assert.match(obstruction(first),/capoturno/);
assert.match(obstruction(spoken),/aprire il registro/);
assert.match(obstruction(opened),/Arthur/);
const save=depth=>record(JSON.parse(JSON.stringify({version:317,asked:127,solved:127,taken:127,mask:127,open:true,depth})));
assert.ok(canTakeBadge(save(opened).depth));
assert.ok(!canTakeBadge(save(spoken).depth));
assert.match(objective(save(spoken),false),/registro/);
assert.match(objective(save(opened),false),/Arthur/);
const after={...opened,found:true,spent:true,key:true,free:false};
assert.match(obstruction(after),/soffre/);
assert.ok(!archiveReady(after));
assert.ok(archiveReady({...after,clues:15,free:true,plate:true}));
console.log('V'+version+' · occhi, orientamento, salvataggi, capoturno, registro, Arthur, dinamo e infermeria verificati');
