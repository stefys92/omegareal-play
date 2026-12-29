import {dialogue} from './voci328.mjs';
import {makeEdward} from './edward.mjs?v=329';
import {grain as clothFinish} from './craft.mjs?v=323';
import {church as towerBase} from './tower.mjs?v=334p';
const [towerX,,towerZ]=towerBase;
const towerExit=()=>[towerX,0,towerZ+5.11];
import {X,TOP,stairHeight,stairBlock} from './bellroom.mjs?v=334p';
import {votives} from './rules319.mjs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {advance,gifts,objective} from './vows.mjs?v=323';
import {inspection} from './focus.mjs?v=334k';
import {buildWorld} from './relics.mjs?v=334p';
import {cinema} from './ceremony.mjs?v=333';

export const sites=[
 [42.73,-2.62,-5.51,2.52,'Edward · Scacchiera'],
 [26.65,1.14,10.8,2.32,'Registro delle paghe'],
 [34.76,1.37,26.10,1.85,'Solleva il cuscino di Seraphina'],
 [11,1.26,-25.15,2.4,'Le sei candele'],
 [44.35,1.052,-3.84,2.09,'Forno · i quattro piatti'],
 [78,1.4,0,1.97,'Gli occhi dello specchio'],
 [X+.91,TOP+1.53,2.34,2.04,'L’orologio di Lucien']
];
export function campaign(ctx){
 const {T,scene,rig,state,save,notify,caretaker,mill,renderer,fx,tokens}=ctx;
 const voices=ctx.voices=dialogue(()=>ctx.audio().ac,()=>ctx.voiceLevel());
 const spiritNames=['Valerian','Edmund','Seraphina','Viktor','Balthazar','Isolde','Lucien'];
 let heard=0;
 document.addEventListener('visibilitychange',()=>voices.pause(document.hidden||ctx.paused()));
 function reminders(s,p){
  if(voices.id||s.complete)return;
  for(let i=0;i<sites.length;i++){
   const bit=1<<i,[x,y,z,r]=sites[i];
   if(!(s.asked&bit)||((heard|s.mask|s.solved|s.taken)&bit))continue;
   if(i===0&&!caretaker.underground()||i===5&&!room||i===6&&!climbing)continue;
   if(Math.abs(p.y+1.1-y)>1.85||Math.hypot(p.x-x,p.z-z)>r+2.6)continue;
   heard|=bit;voices.play('Spirito-'+spiritNames[i]);break
  }
 }
 const world=buildWorld(ctx,sites),cin=cinema(ctx,world);
 world.board.onVoice=id=>id?voices.play('Scheletro-'+id):voices.stop();
 world.edward=makeEdward(ctx,world.board);
 function challenge(){
  const s=state();
  if(cin.active||puzzle.active||!(s.asked&1)||s.solved&1)return;
  s.edwardMet=true;save();
  cin.start('challenge',0,()=>puzzle.open(0,world.board))
 }
 let exiting=0,climbing=false,elapsed=0,reward=-1,emilySeen=false;
 let room=false,arrived=0,last='',lastNotice=0;
 const solved=i=>{
  if(advance(state(),i,'solved')){
   if(i===0){
    save();fx('click');
    cin.start('crown',0,()=>{
     advance(state(),0,'taken');save();fx('click');notify('Corona nello zaino · Torna da Valerian.')
    });
    return
   }
   if(i===4)state().bread=2;fx('click');elapsed=0;reward=i;save();notify(i===6?'Il tempo si ferma…':'Hai trovato '+gifts[i])}
 };
 const puzzle=inspection(ctx,solved);
 const goal=document.createElement('div');
 goal.id='mission317';goal.style.cssText='position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:16;pointer-events:none;max-width:76vw;width:max-content;text-align:center;padding:5px 15px;background:linear-gradient(90deg,transparent,#100f18d9 12%,#100f18d9 88%,transparent);color:#ffe0a2;text-shadow:0 1px 3px black;font:clamp(12px,1.5vw,16px) Georgia;letter-spacing:.03em';
 document.body.append(goal);
 const loader=new GLTFLoader(),names=['Corona','Borsa','Rosa','Pugnale','Mela','Occhio','Clessidra'];
 function load(file,levels){
  return loader.loadAsync('./assets/'+file).then(({scene:assets})=>{
   for(const {gift:i,root} of tokens){
    for(const level of levels){
     const m=assets.getObjectByName(names[i]+(level?'_L'+level:''));
     if(!m)continue;
     m.position.set(0,0,0);m.updateMatrixWorld(true);
     const bounds=new T.Box3().setFromObject(m),extent=bounds.getSize(new T.Vector3()),scale=.42/Math.max(...extent.toArray());
     m.scale.multiplyScalar(scale);m.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-scale);
     m.traverse(o=>{if(o.isMesh){o.material=o.material.clone();if(o.material.transparent)o.material.depthWrite=false;
      else if(o.material.map){o.material.emissiveMap=o.material.map;o.material.emissive.setScalar(.3)}}});
     root.add(m);m.userData.detail=level
    }
   }
  }).catch(e=>console.warn('Doni',file,e.message))
 }
 for(const {gift:i,root} of tokens){root.position.set(...sites[i].slice(0,3));root.position.y+=.23;root.visible=false;scene.add(root)}
 load('doni-lod.glb',[1,2]).then(()=>load('doni.glb',[0]));
 // A padded damask rest with a sewn brass cord. Share the carriage maps.
 const velvet=new T.Group();
 const textile=clothFinish('velluto_damasco_v9',0xb4928b,.94);
 textile.normalScale.setScalar(.32);
 const signed=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p);
 const cushion=new T.SphereGeometry(1,48,22),verts=cushion.attributes.position;
 for(let i=0;i<verts.count;i++){
  const u=signed(verts.getX(i),.43),v=signed(verts.getZ(i),.43),y=signed(verts.getY(i),.54);
  const crease=Math.exp(-((u*u+v*v)*8));
  verts.setXYZ(i,.347*u,.067*y-.008*crease+.0018*Math.sin(v*27+u*5)*u*u,.448*v);
  cushion.attributes.uv.setXY(i,.5+.485*u,.5+.485*v)
 }
 cushion.computeVertexNormals();velvet.add(new T.Mesh(cushion,textile));
 const cord=[];
 for(let n=0;n<64;n++){
  const a=2*Math.PI*n/64;
  cord.push(new T.Vector3(.348*signed(Math.cos(a),.43),0,.449*signed(Math.sin(a),.43)))
 }
 const piping=new T.TubeGeometry(new T.CatmullRomCurve3(cord,true),88,.0047,6,true);
 velvet.add(new T.Mesh(piping,new T.MeshStandardMaterial({color:0xa27541,roughness:.62,metalness:.42})));
 velvet.position.set(11.18,.813,-25.99);scene.add(velvet);velvet.visible=false;
 function enter(on){
  if(on)world.build();room=on;world.room.visible=on;
  rig.position.set(...(on?[78,0,15]:[44.35,3,18.3]));
  ctx.view(on?-Math.PI/2:0,0);ctx.reset();arrived=performance.now()+800;
  notify(on?'Isolde · Cerca l’occhio al centro del mosaico. Lo specchio ovale è l’uscita.':'Sei di nuovo nella camera del custode.')
 }
 function tower(on){
  exiting=0;if(on){world.inside.build();world.inside.exit.rotation.y=0;}world.inside.room.visible=climbing=on;ctx.reset();
  rig.position.set(...(on?[X-1.42,0,2.63]:towerExit()));ctx.view(on?0:Math.PI,0);arrived=performance.now()+700;
  notify(on?'Sali le tre rampe fino all’orologio.':'Sei ai piedi del campanile.')
 }
 const eye=new T.Vector3(),forward=new T.Vector3(),delta=new T.Vector3(),aimAt=new T.Vector3();
 function score(x,y,z,controller){
  const view=controller||(renderer.xr.isPresenting?renderer.xr.getCamera():ctx.camera);
  view.getWorldPosition(eye);view.getWorldDirection(forward);
  if(controller)forward.negate();
  return forward.dot(delta.set(x,y,z).sub(eye).normalize())
 }
 function follow(point,dt){
  if(renderer.xr.isPresenting)return;
  ctx.camera.getWorldPosition(eye);ctx.camera.getWorldDirection(forward);
  delta.subVectors(point,eye);
  const a=Math.atan2(-forward.x,-forward.z),b=Math.asin(T.MathUtils.clamp(forward.y,-1,1)),
   da=Math.atan2(-delta.x,-delta.z)-a,f=1-Math.exp(-dt*5.2);
  ctx.view(a+Math.atan2(Math.sin(da),Math.cos(da))*f,T.MathUtils.lerp(b,Math.atan2(delta.y,Math.hypot(delta.x,delta.z)),f))
 }
 function target(controller,tap){
  const s=state(),{x,y,z}=rig.position,near=(u,v,r)=>Math.hypot(x-u,z-v)<r;
  if(s.complete||performance.now()<arrived)return null;
  if(reward>=0||cin.active||puzzle.active)return null;
  if(climbing&&y<1.15&&z>.66&&Math.abs(x-X+1.45)<1.12){
   return {object:world.inside.exit,label:exiting?'Uscita…':'Apri il portone ed esci · E / tocca',action:()=>{if(!exiting)exiting=.001}};
  }
  if(!climbing&&y>=0&&y<.7&&near(towerX,towerZ+3.07,2.76)&&z>towerZ+2.73)
   return {label:'Entra nel campanile · E',action:()=>tower(true)};
  if(s.asked&16&&!(s.taken&16)&&!s.bread&&y>=0&&y<.95&&near(34.57,16.9,1.56)){
   return {label:'Prendi il pane · E',action:()=>{s.bread=1;save();notify('Pane del custode · Offrilo a Balthazar.')}}
  }
  if(y>2.65&&near(43,.24,2.8)&&mill.target(controller)?.object===mill.regulator){
   if(mill.canActivateTimeMachine()&&s.crystal&&!mill.aimedAtDial())return {label:'Punta il centro del quadrante'};
   if(mill.canActivateTimeMachine())return s.crystal?{label:'Inserisci il cristallo · E',action(){
    if(cin.active||s.complete||!s.crystal||!mill.canActivateTimeMachine())return;
    if(mill.target(controller)?.object!==mill.regulator||!mill.aimedAtDial())return;
    mill.state.activated=true;cin.start('end')
   }}:{label:'Regolatore carico · Manca il cristallo purificato',action:()=>notify(objective(s))}
  }
  if(room&&near(78,15.845,1.38))return {label:'Torna nella camera · E',action:()=>enter(false)};
  if(s.asked&32&&!(s.taken&32)&&y>2.6&&x>42.74&&z<world.door.position.z&&near(world.door.position.x,world.door.position.z,2.55))
   return {object:world.door,range:3,hitPadding:.18,label:'Attraversa lo specchio · E',action:()=>enter(true)};
  if(!(s.solved&8)&&y>=0&&y<1&&Math.abs(x-11)<2.13&&Math.abs(z+25)<2.31){
   if(s.candles<6){
    let best=tap ? .987 : .94,j=-1;
    const ray=tap?new T.Raycaster():null;
    if(ray)ray.setFromCamera(tap,ctx.camera);
    ctx.ceri.forEach(({g},k)=>{
     if(Math.hypot(g.position.x-x,g.position.z-z)>3.2)return;
     // Aim at the wick or anywhere along the wax, including the short first candle.
     const top=.267+.088*votives.indexOf(k);
     let dot=-1;
     for(const h of [.145,(top+.145)/2,top]){
      const at=g.position.y+h;
      const alignment=ray?ray.ray.direction.dot(delta.set(g.position.x,at,g.position.z).sub(ray.ray.origin).normalize()):score(g.position.x,at,g.position.z,controller);
      dot=Math.max(dot,alignment);
     }
     // Two wicks can overlap in projection. Prefer the unlit one within three degrees.
     if(ctx.ceri[k].lit)dot-=.0014;
     if(dot>best){j=k;best=dot}
    });
    if(j<0)return {label:'Punta un cero · dal più corto al più alto · '+s.candles+'/6'};
    const c=ctx.ceri[j];
    if(c.lit)return {label:'Cero acceso · '+s.candles+'/6'};
    return {object:c.g,label:'Accendi il cero · '+s.candles+'/6 · dal più corto al più alto',action:()=>{
     if(votives[s.candles]!==j){s.candles=0;ctx.candles(0);fx('drop');notify('Una folata spegne i ceri. Ricomincia dal più corto.')}
     else{ctx.candles(++s.candles);fx('click');if(s.candles===6)notify(s.asked&8?'La pietra scivola. Avvicinati al sarcofago.':'La pietra scivola. Cerca la lapide di Viktor.')}
     save()
    }}
   }
   if(!ctx.slid())return {label:'Il sarcofago si apre…'};
   if(!(s.asked&8))return {label:'Ceri accesi · Cerca la lapide di Viktor per il pugnale'};
  }
  for(let i=0;i<7;i++){
   let [u,h,v,r,title]=sites[i],b=1<<i;
   if(!(s.asked&b)||s.taken&b||Math.abs(y+1.1-h)>1.65||!near(u,v,r))continue;
   if(i===5&&!room||i===6&&!climbing)continue;
   if(i===3){if(z< -27.13||Math.abs(x-11)>2.01||!ctx.slid()||!near(11,-26.05,2.38))continue;title='Esamina i frammenti nel sarcofago'}
   // The cushion is on the left end of the bench. Leave the opposite side free for the lantern.
   if(i===2&&(y<.9||y>1.3||caretaker.seated()||Math.abs(x-34)>.73||z<24.57||z>25.72))continue;
   if(i===2&&!(s.solved&4)&&score(u,h+.11,v,controller)<.78)continue;
   if(i===2&&!caretaker.state.coachOpen||i===0&&!caretaker.underground()||i===3&&z> -22.74)continue;
   if(i===0&&(x<41.23||s.solved&1))continue;
   if(i===4&&(!mill.inside(x,z)||z< -3.58))continue;
   if(s.solved&b){
     const point=tokens.find(o=>o.gift===i).root.position;
     if(!(i===6&&!controller&&!renderer.xr.isPresenting&&rig.position.distanceTo(point)<2.1)&&score(point.x,point.y,point.z,controller)<.925)return {label:'Guarda '+gifts[i]+' per raccogliere'}
    }
    if(s.solved&b)return {label:'Raccogli '+gifts[i]+' · E',action:()=>{
    if(!advance(s,i,'taken'))return;
    if(room)enter(false);
    save();fx('touch');notify(gifts[i]+' nello zaino · Torna alla lapide.')
   }};
   return {label:title+' · E',action:()=>{
    const play=()=>puzzle.open(i,world.devices[i]);
    if(i===0)challenge();
    else if(i!==2||((state().asked&4)&&!(state().solved&4)&&caretaker.state.coachOpen))play()
   }}
  }
  return null
 }
 return {
  get travelling(){return cin.kind==='end'},pauseClock(){cin.pauseClock()},
  get frozen(){return world.inside.frozen},get bellView(){return cin.bellView},get brideOpacity(){return state().legend?0:cin.brideOpacity},get brideRise(){return cin.brideRise},get brideMouth(){return cin.brideMouth},get brideSpeaking(){return cin.kind==='bride'},get cinematic(){return cin.active},get room(){return room||climbing},get busy(){return reward>=0||puzzle.active||cin.active},
  target,press(e){if(puzzle.active)puzzle.press(e)},
  floor(x,z,h,f){return climbing?stairHeight(x-X,z,h):f},
  block(x,z){
   if(climbing&&rig.position.y>9.2&&Math.hypot(x-X-1.84,z-1.85)<.37)return true;
   if(climbing)return stairBlock(x-X,z,rig.position.y);
   if(!state().open&&rig.position.y>=0&&Math.abs(x-40)<1.42&&z< -10.51&&z> -12.1)return true;
   if(rig.position.y<1.6&&Math.abs(x-44.35)<.99&&z< -2.94&&z> -4.18)return true;
   if(rig.position.y>=0&&rig.position.y<1.6&&Math.abs(x-26.65)<.36&&Math.abs(z-10.8)<.5)return true;
   if(caretaker.underground()&&Math.abs(z+5.51)<.64&&x>42.13&&x<43.97)return true;
   if(room)return world.maze.block(x-78,z);
   if(rig.position.y>=0&&Math.abs(z+22.29)<.67&&[24.59,28.38,32.17].some(v=>Math.abs(x-v)<.71))return true;
   if(rig.position.y>=0&&Math.abs(x-towerX)<2.88&&Math.abs(z-towerZ)<2.95)return true;return null},
  release(i){cin.start('free',i)},
  offer(i,then){cin.start('offer',i,then)},
  reject(){cin.start('bread',4)},
  snapshotPosition(pos){return climbing?towerExit():room?[44.35,3,18.3]:pos.toArray()},
  tellLegend(){if(!state().legend&&!cin.active)cin.start('bride')},
  restore(){voices.stop();heard=0;emilySeen=false;climbing=false;world.inside.room.visible=false;reward=-1;room=false;world.room.visible=false;cin.reset();puzzle.close();world.devices.forEach(d=>{d.reset?.();d.progress=-1});last='';arrived=0;world.edward.reset(!!(state().solved&1))},
  render(){return puzzle.render()||cin.render()},
  frame(t,dt){
   const s=state(),p=rig.position,active=ctx.active();
   if(climbing&&active&&!cin.active&&!puzzle.active&&reward<0){
    if(!exiting&&p.y<.45&&p.z>=3.06&&Math.abs(p.x-X+1.45)<.85&&t>arrived)exiting=.001;
    if(exiting){
     exiting+=dt;
     world.inside.exit.rotation.y=-1.24*T.MathUtils.smoothstep(exiting,0,.52);
     if(exiting>=.55){tower(false);return}
    }
   }
   voices.pause(document.hidden||ctx.paused());
   if(!active&&!ctx.paused()&&voices.id?.startsWith('Spirito-'))voices.stop();
   if(active&&!cin.active&&!puzzle.active&&reward<0)reminders(s,p);
   // Recover an interrupted handoff without replaying a solved board.
   if((s.solved&1)&&!(s.taken&1)&&cin.kind!=='crown'&&active){advance(s,0,'taken');save()}
   if(active&&!cin.active&&!puzzle.active&&reward<0&&caretaker.underground()&&
      p.y< -2&&p.x>=41.23&&Math.hypot(p.x-42.73,p.z+5.51)<2.35&&
      !s.edwardMet&&!s.complete)challenge();
   const inCrypt=p.y< -2.42&&p.z< -29.18&&p.z> -33.85&&p.x> -1.1&&p.x<3.6&&!caretaker.underground()&&ctx.gate();
   if(!inCrypt)emilySeen=false;
   if(active&&!cin.active&&!puzzle.active&&reward<0){
    const wheel=mill.watchWheel(dt);if(wheel)follow(wheel,dt);
    if(s.complete)cin.start('end');
    else if(s.mask===127&&!s.open)cin.start('bell');
    else if(s.open&&inCrypt&&!emilySeen&&!document.hidden&&Math.hypot(p.x-.15,p.z+32.05)<3.23){
     emilySeen=true;
     ctx.playEmily()
    }
   }
   world.update(t,s,cin);puzzle.tick(t);cin.tick(t);world.edward.frame(t,dt,!!(s.solved&1),cin.kind);
   caretaker.bread.visible=!s.bread&&p.y>=0&&p.distanceToSquared(world.points[4].position)<1300;
   world.inside.tick(dt,!!(s.solved&64));
   if(climbing){world.lamp.position.set(p.x,p.y+2.32,p.z);world.lamp.color.setHex(0xffcc88);world.lamp.intensity=3.6;world.lamp.distance=6}
   if(reward>=0&&active){elapsed+=dt;if(elapsed>=1.75){notify('Raccogli '+gifts[reward]);reward=-1;save()}}

   for(const {gift:i,root} of tokens){
    const flag=1<<i,solved=!!(s.solved&flag),taken=!!(s.taken&flag),f=reward===i?T.MathUtils.smoothstep(elapsed,.04,1.48):solved?1:0;
    const device=world.devices[i];if(f!==device.progress){device.reveal?.(f);device.progress=f}
    if(i===0){root.visible=false;continue}
    root.visible=!taken&&solved&&!cin.active&&(!room||i===5)&&(!climbing||i===6);
    if(i===3)velvet.visible=root.visible&&p.distanceToSquared(velvet.position)<100;
    if(!root.visible)continue;
    root.rotation.set(0,0,0);root.scale.setScalar([.615,.41,.53,.98,.44,.67,.91][i]);
    if(i===1){root.position.set(26.56,1.133,10.8);root.visible=f>.47;root.rotation.y=-Math.PI/2}
    else if(i===2){
     const [x,y,z]=sites[i];
     root.position.set(x,y+.045+.098*f,z-.04);
     root.rotation.x=1.22;root.visible=f>.46&&caretaker.state.coachOpen
    }
    else if(i===3){root.position.set(11.18,.898,-25.99);root.rotation.set(.16,-.28,0);root.scale.setScalar(1.33)}
    else if(i===4){root.position.set(44.35,1.214,-3.772);root.visible=f>.28}
    else if(i===5){root.position.set(78,1.57,0);root.rotation.y=t*.00078}
    else{root.position.set(X+1.84,TOP+.967+.1911*f,1.85);root.scale.multiplyScalar(f)}
    const d=p.distanceToSquared(root.position);root.visible=root.visible&&d<125;
    if(reward===i&&root.visible&&elapsed<1.53)follow(root.position,dt);
    if(!root.visible)continue;
    const lod=d<16?0:d<64?1:2;
    const best=root.children.find(m=>m.userData.detail===lod)||root.children[0];
    for(const m of root.children)m.visible=m===best
   }
   goal.hidden=reward>=0||!active||cin.active||puzzle.active||renderer.xr.isPresenting||(!caretaker.state.gate&&!s.asked&&!s.open);
   if(!goal.hidden&&t-lastNotice>300){lastNotice=t;const line=s.open&&!s.depth?.light&&Math.abs(p.x-40)<1.07&&p.z>=-12&&p.z< -7.55?'Entra nella miniera · Pozzo XVII':climbing?(s.taken&64?'Torna al portone in fondo alle scale':s.asked&64?'Lucien · il quadrante è in cima alle scale':'Il campanile · cerca Lucien nel cimitero'):room?'Isolde  ·  Raggiungi il mosaico ottagonale':objective(s,mill.canActivateTimeMachine());if(line!==last){goal.textContent=last=line}}
  }
 }
}
