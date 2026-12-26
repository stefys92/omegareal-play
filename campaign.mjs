import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {advance,gifts,objective} from './vows.mjs';
import {puzzles} from './riddles.mjs';
import {buildWorld} from './relics.mjs';
import {cinema} from './ceremony.mjs';

export const sites=[
 [42.73,-2.62,-5.51,2.52,'Il prigioniero · Scacchiera'],
 [26.65,1.14,10.8,2.32,'Registro delle paghe'],
 [34,1.43,25.64,2.3,'Cuscino della carrozza'],
 [11,1.26,-25.15,2.4,'Le sei candele'],
 [34.35,1.12,16.94,2.05,'Il banchetto'],
 [78,1.46,-3.04,2.5,'Gli occhi dello specchio'],
 [32.66,1.5,-6.8,2.6,'Orologio del campanile']
];
export function campaign(ctx){
 const {T,scene,rig,state,save,notify,caretaker,mill,renderer,fx,tokens}=ctx;
 const world=buildWorld(ctx,sites),cin=cinema(ctx,world);
 let room=false,arrived=0,last='',lastNotice=0;
 const puzzle=puzzles(ctx,i=>{
  if(advance(state(),i,'solved')){
   if(i===3)ctx.candles();fx('click');save();notify('Sigillo spezzato · Raccogli '+gifts[i])}
 });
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
 function enter(on){
  room=on;world.room.visible=on;
  rig.position.set(...(on?[78,0,2.55]:[44.35,3,18.3]));
  ctx.view(on?0:1.55,0);ctx.reset();arrived=performance.now()+800;
  notify(on?'Sala degli Specchi · Avanza verso lo specchio centrale. Per uscire torna alla soglia.':'Sei di nuovo nella camera del custode.')
 }
 function target(){
  const s=state(),{x,y,z}=rig.position,near=(u,v,r)=>Math.hypot(x-u,z-v)<r;
  if(s.complete||performance.now()<arrived)return null;
  if(y>2.65&&near(43,.24,2.15)){
   if(mill.canActivateTimeMachine())return s.crystal?{label:'Inserisci il cristallo · E',action(){mill.state.activated=true;cin.start('end')}}:{label:'Regolatore carico · Manca il cristallo purificato',action:()=>notify(objective(s))}
  }
  if(room&&z>1.3)return {label:'Torna nella camera · E',action:()=>enter(false)};
  if(s.asked&32&&!(s.taken&32)&&y>2.6&&near(44.6,20.44,2.18))
   return {label:'Attraversa lo specchio · E',action:()=>enter(true)};
  for(let i=0;i<7;i++){
   let [u,h,v,r,title]=sites[i],b=1<<i;
   if(!(s.asked&b)||s.taken&b||Math.abs(y+1.1-h)>1.65||!near(u,v,r))continue;
   if(i===2&&!caretaker.state.coachOpen||i===0&&!caretaker.underground()||i===3&&z> -22.74)continue;
   if(i===0&&x<41.23)return null;
   if(i===4&&!caretaker.state.lit)continue;
   if(s.solved&b)return {label:'Raccogli '+gifts[i]+' · E',action:()=>{
    if(!advance(s,i,'taken'))return;
    if(room)enter(false);
    save();fx('touch');notify(gifts[i]+' nello zaino · Torna alla lapide.')
   }};
   return {label:title+' · E',action:()=>puzzle.open(i)}
  }
  return null
 }
 return {
  get cinematic(){return cin.active},get room(){return room},get busy(){return puzzle.active||cin.active},
  target,press(e){if(puzzle.active)puzzle.press(e)},
  block(x,z){
   if(caretaker.underground()&&Math.abs(z+5.51)<.64&&x>42.13&&x<43.97)return true;
   if(room)return x<75.2||x>80.8||z< -2.91||z>2.98;
   if(rig.position.y>=0&&Math.abs(x-32.66)<2.05&&Math.abs(z+9.15)<2.06)return true;return null},
  release(i){cin.start('free',i)},
  snapshotPosition(pos){return room?[44.35,3,18.3]:pos.toArray()},
  restore(){room=false;world.room.visible=false;cin.reset();puzzle.close();last='';arrived=0},
  render(){return cin.render()},
  frame(t,dt){
   const s=state(),p=rig.position,active=ctx.active();
   if(active&&!cin.active&&!puzzle.active){
    if(s.mask===127&&!s.open)cin.start('bell');
    else if(s.open&&!s.legend&&ctx.gate()&&!caretaker.underground()&&p.y< -2.42&&Math.hypot(Math.max(0,Math.abs(p.x-.15)-.855),Math.max(0,Math.abs(p.z+32.05)-1.425))<.66)cin.start('bride')
   }
   world.update(t,s,cin);puzzle.tick(t);cin.tick(t);
   for(const {gift:i,root} of tokens){
    const d=p.distanceToSquared(root.position);
    root.visible=!!(s.solved&~s.taken&(1<<i))&&d<14*14;
    if(!root.visible)continue;
    root.rotation.y=t*.00078;root.position.y=sites[i][1]+.28+.045*Math.sin(t*.0027);
    const lod=d<16?0:d<64?1:2;
    const best=root.children.find(m=>m.userData.detail===lod)||root.children[0];
    for(const m of root.children)m.visible=m===best
   }
   goal.hidden=!active||cin.active||puzzle.active||renderer.xr.isPresenting||(!caretaker.state.gate&&!s.asked&&!s.open);
   if(!goal.hidden&&t-lastNotice>300){lastNotice=t;const line=objective(s);if(line!==last){goal.textContent=last=line}}
  }
 }
}
