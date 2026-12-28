import {passage,finished} from './attivazione323.mjs?v=323.2';
import {objective} from './vows.mjs?v=323';
import {grain} from './craft.mjs?v=323';
import {timegate} from './timegate.mjs?v=323';
import {fire,flameMaterial,FLAME_GEO} from './night-wick.mjs';
import {spirits,prepare} from './sky.mjs?v=323';
import {belfry} from './tower.mjs?v=323';
import {quartz} from './quartz.mjs?v=323';
import {colors,advance,count} from './vows.mjs?v=323';
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),tau=Math.PI*2;
export function cinema(ctx,world){
 const {scene,rig,T,renderer,camera,notify,head}=ctx;
 const shot=new T.PerspectiveCamera(57,1,.04,180),focus=new T.Vector3(),v=new T.Vector3(),temp=new T.Vector3();
 const layer=new T.Group();scene.add(layer);
 const veil=document.createElement('div'),words=document.createElement('div');
 veil.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:90;background:black;opacity:0';
 words.style.cssText='position:fixed;bottom:8%;width:92%;left:4%;text-align:center;pointer-events:none;font:italic clamp(18px,2.1vw,32px) Georgia;letter-spacing:.04em;color:#ffefcf;text-shadow:0 2px 6px black,0 1px 3px black;z-index:91';
 document.body.append(veil,words);
 let souls,tunnel,dust=[],kind='',index=-1,t=0,last=0,flash,echoes,rubble,crystal,opening,voice,screen,rt,oldAudio,fade=0,view,worldPos;
 let next=null,offering=null,portrait=null,face=null,flare=null,cracks=[];
 const events=new Set(),textures=new Set();
 const narrator='Narratore-Sette-Anime-Epica-V3';
 const once=(at,fn)=>{if(t>=at&&!events.has(at)){events.add(at);fn()}};
 const add=(o,p=layer)=>{p.add(o);return o};
 const light=(color,size,p)=>{const a=add(new T.Sprite(new T.SpriteMaterial({map:world.soft,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false})),p);a.scale.setScalar(size);return a};
 const mesh=(g,color,p,extra)=>add(new T.Mesh(g,new T.MeshBasicMaterial({color,...extra})),p);
 function caption(s){words.hidden=!s;if(words.textContent!==s){words.textContent=s;if(renderer.xr.isPresenting&&s)notify(s)}}
 function speak(line,rate=.8,prisonerVoice=false){
  if(ctx.voiceLevel()<=0||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
  voice=new SpeechSynthesisUtterance(line);voice.lang='it-IT';voice.rate=rate;voice.volume=ctx.voiceLevel();
  const it=speechSynthesis.getVoices().filter(a=>a.lang.startsWith('it'));
  const preferred=prisonerVoice?/cosimo|luca|diego|marco/i:/elsa|alice|isabella|femmina|giulia/i;
  voice.voice=it.find(a=>preferred.test(a.name))||it[0]||null;
  if(prisonerVoice)voice.pitch=.73;
  if(kind==='bride'){
   const current=voice;
   current.addEventListener('start',()=>{if(current===voice){talking=true;beat=t}});
   current.addEventListener('boundary',()=>{if(current===voice)beat=t});
   current.addEventListener('end',()=>{if(current===voice)talking=false});
   current.addEventListener('error',()=>{if(current===voice)voice=null});
  }
  speechSynthesis.speak(voice)
 }
 let sob=null;
 let crying;
 const loadCrying=()=>crying??=fetch('./assets/audio/emily-sob.wav').then(r=>{
  if(!r.ok)throw Error('Emily audio '+r.status);
  return r.arrayBuffer()
 }).catch(e=>{console.warn(e);return null});
 async function playCrying(){
  const {ac,master}=ctx.audio();
  if(!ac||!master||ctx.muted())return;
  try{
   const bytes=await loadCrying();if(!bytes)return;
   const buffer=await ac.decodeAudioData(bytes.slice(0));
   if(kind!=='bride'||ctx.muted()||t>=buffer.duration)return;
   const source=ac.createBufferSource(),gain=ac.createGain();
   source.buffer=buffer;
   gain.gain.setValueAtTime(1.48,ac.currentTime);
   gain.gain.linearRampToValueAtTime(.73,ac.currentTime+3);
   source.connect(gain);gain.connect(master);
   sob=source;
   source.onended=()=>{source.disconnect();gain.disconnect();if(sob===source)sob=null};
   source.start(0,t);
  }catch(e){console.warn('Emily audio',e)}
 }
 function reset(){
  if(!kind)return;
  ctx.voices.stop();talking=false;
  if(sob){sob.stop();sob=null}
  offering?.removeFromParent();offering=null;portrait=face=flare=next=null;cracks=[];
  souls?.dispose();souls=null;
  if(voice&&window.speechSynthesis?.speaking)speechSynthesis.cancel();voice=null;
  if(oldAudio){oldAudio[0].volume=oldAudio[1];oldAudio=null}
  if(screen){screen.removeFromParent();screen.geometry.dispose();screen.material.dispose();rt.dispose();screen=rt=null}
  layer.traverse(m=>{if(m.isInstancedMesh)m.dispose();if((m.isMesh||m.isPoints)&&m.geometry!==FLAME_GEO)m.geometry.dispose();if(m.material!==flameMaterial)m.material?.dispose()});
  textures.forEach(a=>a.dispose());textures.clear();layer.clear();events.clear();dust=[];
  document.body.classList.remove('spirit308','v321-film');caption('');words.style.background='';words.style.padding='';veil.style.opacity=0;
  if(kind==='end'&&!ctx.state().complete)ctx.mill.state.activated=false;
  world.lamp.intensity=0;world.tongue.rotation.z=world.arm.rotation.z=0;ctx.view(view.yaw,view.pitch);ctx.reset();kind='';index=-1;t=0
 }
 function start(name,i=-1,after=null){
  if(kind)return;
  ctx.voices.stop();
  if(name==='free')ctx.voices.preload(narrator);
  if(name==='bell'){
   const music=ctx.audio().soundtrack;
   if(music){oldAudio=[music,music.volume];music.volume=0}
   ctx.voices.play(narrator)
  }
  kind=name;index=i;t=0;if(name==='end'&&ctx.state().complete)t=finished;last=performance.now();view=ctx.sample();ctx.reset();document.body.classList.add('spirit308','v321-film');
  worldPos=camera.getWorldPosition(new T.Vector3());
  flash=world.lamp;flash.color.setHex(0xffe6ca);flash.intensity=0;
  echoes=[];
  if(kind==='offer'||kind==='bread'){
   next=after;
   const grave=ctx.graves.find(o=>o.storyPortraitId===i+21);
   focus.set(grave.x,.778,grave.z+1.31);
   if(kind==='offer'){
    prepare();const gift=ctx.tokens.find(a=>a.gift===i).root;
    offering=gift.clone();offering.visible=true;offering.children.forEach((g,j)=>g.visible=j===0);
    const detail=offering.children.find(o=>o.userData.detail===0);
    if(detail)offering.children.forEach(o=>o.visible=o===detail);
    layer.add(offering)
   }else{
    const loaf=ctx.caretaker.bread.clone();loaf.visible=true;
    const center=new T.Box3().setFromObject(loaf).getCenter(new T.Vector3());
    loaf.position.sub(center);offering=new T.Group();offering.add(loaf);layer.add(offering)
   }
   flare=light(colors[i],.79);flash.color.setHex(colors[i]);
  }
  if(kind==='bride'){lineIndex=0;vanishedAt=fadeAt=-1;caption('');playCrying()}
  if(kind==='bride'||kind==='challenge'||kind==='crown'){
   words.hidden=true;
   words.style.background='linear-gradient(90deg,transparent,#100915db 24%,#100915db 76%,transparent)';
   words.style.padding='9px 0';
  }
  if(kind==='challenge'||kind==='crown')next=after;
  if(kind==='free'){
   souls=spirits(layer,convergence,bell);portrait=add(new T.Group());
   face=souls.portrait(portrait,i,colors[i]);flare=light(colors[i],7.9,portrait);
   if(count(ctx.state())===6)prepare();
   const g=ctx.graves.find(o=>o.storyPortraitId===i+21);
   focus.set(g.x,1.03,g.z+1.55);
   for(let j=0;j<40;j++)echoes.push(light(j<12?0xccc6be:colors[i],.2));
   flash.color.setHex(colors[i])
  }
  if(kind==='bell'||kind==='end'){
   if(kind==='bell'){
    souls=spirits(layer,convergence,bell);
    for(let i=0;i<7;i++){
     const a=i*tau/7+.24,path=[];
     for(let j=0;j<=13;j++){
      const r=j/13,l=.118*Math.sin(j*23.572+i*2.7)*Math.sin(j*9.37+i);
      path.push(new T.Vector3(40+Math.cos(a)*r*1.24-l*Math.sin(a),1.31+Math.sin(a)*r*.96+l*Math.cos(a),-11.584))
     }
     const g=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path,false,'catmullrom',.05),40,.022,5,false),colors[i],layer,{fog:false});
     g.visible=false;cracks.push(g);
     for(const j of [4,8]){
      const arm=[path[j]],angle=a+(j===4?1:-1)*.84;
      for(let k=1;k<=4;k++)arm.push(arm[k-1].clone().add(new T.Vector3(.076*Math.cos(angle+k*.27)+.031*Math.sin(k*8),.074*Math.sin(angle)+.035*Math.cos(k*10),0)));
      const split=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(arm),10,.006,4,false),colors[i],g,{fog:false});
      split.userData.begin=j/13
     }
    }
   }
   for(let k=0;k<7;k++){
    const color=colors[k],star=add(new T.Group()),halo=light(color,6,star),wave=mesh(new T.RingGeometry(.884,1,112,4),color,layer,{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false});
    const alpha=[];
    for(const a of [0,.16,.99,.33,0])for(let n=0;n<113;n++)alpha.push(1,1,1,a);
    wave.geometry.setAttribute('color',new T.Float32BufferAttribute(alpha,4));wave.material.vertexColors=true;
    const beam=mesh(new T.CylinderGeometry(1,1,1,7),color,layer,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
    if(kind==='bell'){
     const face=souls.portrait(star,k,color);star.userData.face=face;halo.scale.setScalar(7.5);halo.material.opacity=.84
    }
    echoes.push({star,wave,beam,halo})
   }
   opening=light(0xffefcb,6);
   // Break jagged chips from the same rock face. Vary the axes and colour per
   // instance, keeping a single draw for the whole shower of fragments.
   const chip=new T.IcosahedronGeometry(1,1),cp=chip.attributes.position;
   for(let j=0;j<cp.count;j++){
    const x=cp.getX(j),y=cp.getY(j),z=cp.getZ(j);
    const k=.88+.16*Math.cos(x*7+y*13)+.14*Math.sin(z*12+x*9);
    cp.setXYZ(j,k*x+.23*y,k*y,k*z-.19*x)
   }
   chip.computeVertexNormals();
   const shale=grain('pietra_muschio',0xc2b59d,.94);
   shale.emissiveMap=shale.map;shale.emissive.setHex(0x95836e);
   rubble=add(new T.InstancedMesh(chip,shale,56));
   const tint=new T.Color();
   for(let j=0;j<rubble.count;j++)rubble.setColorAt(j,tint.setHex(j%3===0?0xc78b60:j%3===1?0x958579:0xfff0cc));
   rubble.frustumCulled=false;rubble.visible=false;
   if(kind==='bell')dust=Array.from({length:18},()=>light(0xdfb082,1));
   if(kind==='end'){
    focus.set(42.92,4.39,-.235);
    worldPos.set(42.92,4.52,-1.89);
    tunnel=timegate(layer,focus,worldPos,colors,textures,renderer.xr.isPresenting||innerWidth<820);
    crystal=quartz(layer,.103);crystal.position.copy(focus);
    crystal.visible=false;
    crystal.onBeforeRender=()=>{crystal.material.uniforms.t.value=t};
   }else{
    const audio=ctx.audio().soundtrack;if(audio&&typeof audio.volume==='number'){oldAudio=[audio,audio.volume];audio.volume=0}
   }
  }
 }
 const up=new T.Vector3(0,1,0),dummy=new T.Object3D();
 function ray(o,a,b,r){
  o.visible=r>.001;if(!o.visible)return;
  o.position.lerpVectors(a,b,.5);o.scale.set(r,a.distanceTo(b),r);
  o.quaternion.setFromUnitVectors(up,temp.subVectors(b,a).normalize())
 }
 function deliver(){
  const place=smooth(t/1.26),absorb=smooth((t-1.42)/.88),bread=kind==='bread';
  shot.position.set(focus.x+.34,1.66,focus.z+1.92);shot.lookAt(focus.x,1.01,focus.z-.31);
  offering.position.set(focus.x+.087*(1-place),.735+.39*(1-place)+.17*Math.sin(place*Math.PI)+.73*absorb,focus.z+1.15*(1-place)-absorb*.44);
  offering.scale.setScalar((bread?1:.79)*(1-.995*absorb));offering.rotation.set(index===3?1.44:.12,.66*place+absorb*2,0);
  flare.position.copy(offering.position);flare.material.opacity=.12+.54*Math.sin(absorb*Math.PI);
  flash.position.copy(offering.position);flash.position.y+=.36;flash.intensity=.26+.86*Math.sin(absorb*Math.PI);
  once(1.18,()=>ctx.fx('touch'));
  if(bread)once(1.31,()=>{const line='Pane freddo? Portami qualcosa di caldo… o la mia mela!';caption('«'+line+'»');speak(line,1.06)});
  if(t>=(bread?6.75:2.43)){const cb=next;if(bread){ctx.state().bread=2;ctx.save()}reset();cb?.()}
 }
 function freeing(){
  const lift=smooth((t-.85)/3.45);
  shot.position.set(focus.x+[.34,-.16,.19,-.27,-.54,.21,.17][index],1.59+lift*.8,focus.z+2.42);shot.lookAt(focus.x,1.07+lift*2.83,focus.z-.21);
  souls.update(t);face.visible=souls.ready;face.material.uniforms.clock.value=t;
  portrait.position.set(focus.x+.12*Math.sin(t*2),1.25+3.03*lift,focus.z-.36-lift*.27);
  portrait.scale.setScalar(.306*smooth((t-.66)/.9)*(1-smooth((t-3.68)/.62)));flare.material.opacity=.71;
  for(let j=0;j<40;j++){
   let a=t*3+j*2.4,f=clamp((t-.05*(j%10)-(j<12?0:.46))/(j<12?1.52:3.46)),sp=echoes[j];
   let r=j<12?.045:.14+.23*Math.sin(Math.PI*f);
   sp.position.set(focus.x+Math.sin(a)*r+(j<12?(j%2?.505:-.505):0),.81+f*(j<12?.96:.92+f*f*3.1),focus.z+Math.cos(a)*r+(j<12?.32:0));
   sp.material.opacity=Math.sin(Math.PI*f)*(j<12?.17:.185);sp.scale.setScalar((j<12?.14:.43)*(1+f))
  }
  flash.position.copy(focus);flash.intensity=2.7*Math.sin(Math.PI*clamp(t/4));
  once(.45,()=>ctx.burst(690,.12,1.1));
  if(t>4.35){const s=ctx.state();advance(s,index,'mask');reset();ctx.save();notify('Anima liberata  ·  '+count(s)+' / 7')}
 }
 const convergence=new T.Vector3(1,15,-3),bell=new T.Vector3(...belfry),gate=new T.Vector3(40,1.6,-10.9);
 // Inharmonic bronze modes and a separate falling-pressure impact, through the SFX limiter.
 function strike(blast=false){
  const {ac,master}=ctx.audio();
  if(!ac||ac.state!=='running'||ctx.muted())return;
  const now=ac.currentTime;
  const partial=(hz,end,level,life,delay=0)=>{
   const at=now+delay,o=ac.createOscillator(),env=ac.createGain();
   o.frequency.setValueAtTime(hz,at);
   if(end!==hz)o.frequency.exponentialRampToValueAtTime(end,at+.31);
   env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(level,at+.006);
   env.gain.exponentialRampToValueAtTime(.0001,at+life);
   o.connect(env).connect(master);o.start(at);o.stop(at+life+.015);
  };
  if(blast){
   partial(172,39,1.26,1.62);partial(93,32,.73,2.38,.036);partial(218,65,.48,1.16,.19);
   ctx.burst(5800,.93,.29);ctx.burst(950,1.52,1.82,.018);ctx.burst(374,1.3,2.6,.15);
   for(let j=0;j<12;j++)ctx.burst(800+(j*743)%3080,.32/(1+j*.16),.15+.04*(j%3),.19+.106*j+.04*Math.sin(j),.69*Math.cos(4*j));
  }else{
   for(const [hz,level,life] of [[104,.34,5.1],[208,.57,4.7],[210,.15,3.8],[248,.32,3.5],[312,.24,2.8],[418,.28,2.4],[565,.14,1.9],[851,.095,1.5],[1123,.083,.9],[1626,.049,.52]]){
    partial(hz,hz,level,life);
    if(hz<500)partial(hz,hz,level*.15,life*.72,.23);
   }
   ctx.burst(2300,.29,.145);ctx.burst(458,.35,.47);
  }
 }
 function toll(elapsed){
  if(oldAudio&&oldAudio[0].volume){oldAudio[1]=oldAudio[0].volume;oldAudio[0].volume=0}
  ctx.voices.sync(elapsed);
  // Retain the original choreography and sample all effects on the same timeline.
  const t=elapsed<15.95?elapsed*12/15.95:
   elapsed<27.95?12+(elapsed-15.95):
   elapsed<29.65?24+(elapsed-27.95)*3.24/1.7:27.24+(elapsed-29.65);
  const once=(at,fn)=>{if(t>=at&&!events.has(at)){events.add(at);fn()}};
  souls.update(t);ctx.portal.visible=true;ctx.seal.visible=t<27.24;
  let lift=smooth(t/6),merge=smooth((t-6)/3.3),travel=smooth((t-9.15)/2.6),hit=clamp((t-12)/14),burst=smooth((t-27.24)/.28);
  cracks.forEach((o,j)=>{
   const q=smooth((t-12.14-2*j)/.7);
   o.visible=q>0&&t<27.24;o.geometry.setDrawRange(0,30*Math.floor(q*40));
   for(const a of o.children)a.visible=q>a.userData.begin;
   once(12.18+2*j,()=>ctx.burst(937,.1+.013*j,.18))
  });
  if(t<9.24){
   shot.position.set(1.25,3.8+lift*9.6,11.8+lift*2.2);shot.lookAt(1,1.4+lift*13.6,-3)
  }else if(t<12.5){
   shot.position.set(17.91,12.7,16.9);shot.lookAt(17.6,18.42,-12)
  }else if(t<26){
   const shake=Math.pow(1-(t-12)%2/2,9)*(.05+.32*hit);
   if(t>=24.53){
    shot.position.set(40.49+shake,2.1+shake*Math.cos(t*53),-6.33-.58*smooth((t-24.53)/1.47));shot.lookAt(40+shake*.35,1.49,-11.6)
   }else{
    shot.position.set(26+hit*21,15.33+hit*7.26+shake*Math.sin(t*53),-10.43+hit*13.7);shot.lookAt(bell.x+shake*Math.cos(t*63),16.7-hit*6,bell.z)
   }
  }else{
   shot.position.set(40.49-.49*smooth((t-26)/2),2.1,-6.91+1.71*smooth((t-26)/2));shot.lookAt(gate)
  }
  const swing=smooth(t-11)*(1-smooth(t-26));
  world.arm.rotation.z=.79*Math.cos((t-12)*Math.PI/2)*swing;
  world.tongue.rotation.z=.391*Math.cos((t-12)*Math.PI/2-.52)*swing;
  for(let k=0;k<7;k++){
   const {star,wave,beam}=echoes[k],a=(k/7)*tau+merge*5.6,delay=12+2*k,f=clamp((t-delay)/3.35);
   once(delay,()=>strike());
   star.visible=t<12||t>=26&&t<27.4;
   star.userData.face.visible=souls.ready&&t<9.31;star.userData.face.material.uniforms.clock.value=t;
   if(t<12){
    star.position.set(1+Math.cos(a)*9*(1-merge),1+lift*14+Math.sin(a)*3.95*(1-merge),-3+Math.sin(a*2)*1.8*(1-merge));
    star.scale.setScalar(smooth((t-1.6-k*.17)/2)*(1-.68*merge));
    v.copy(convergence).lerp(bell,travel);v.y+=(k-3)*.116;
    beam.visible=false
   }else{
    beam.visible=false;
    const r=2.6*(1-smooth((t-26)/1.31));
    star.position.set(40+Math.cos(a+t*4)*r,1.6+Math.sin(a+t*4)*r*.64,-10.9);star.scale.setScalar(.52)
   }
   wave.visible=f>0&&f<1;wave.rotation.x=-Math.PI*.5;wave.position.copy(bell);wave.position.y-=f*12;
   wave.scale.setScalar(.8+77*f*f);wave.material.opacity=.86*(1-smooth(f))
  }
  flash.position.copy(t<26?bell:gate);flash.position.z+=1;
  flash.color.setHex(colors[Math.max(0,Math.min(6,Math.floor((t-12)/2)))]);
  flash.intensity=t<26?36*smooth((travel-.8)*5)*(1-(Math.max(0,t-12)%2)/2):burst*22*(1-smooth(t-27.5));
  opening.position.copy(t<11.63?convergence:t<26?bell:gate);
  opening.scale.setScalar(t<12?7*merge:t<26?3.7:1.9+3.1*burst);opening.material.opacity=(t>=26?.58:.83)*(1-smooth((t-27.4)/1.24));
  once(27.24,()=>strike(true));
  rubble.visible=t>=27.24;
  for(let i=0;i<dust.length;i++){
    const a=clamp((t-27.24)/2.42),p=dust[i];
    p.position.set(40+4*a*Math.sin(i*12),.34+a*(.2+i%5*.53),-10.43+a*(1+i%3));
    p.scale.setScalar(1+3.3*a);p.material.opacity=.27*Math.sin(a*Math.PI)
  }
  if(rubble.visible){
   for(let j=0;j<rubble.count;j++){
    const u=Math.max(0,t-27.24-.12*(.5+.5*Math.sin(j*127))),q=j*2.4;
    dummy.position.set(40+Math.sin(q)*(.19+.57*(j%7)/6+u*(1.1+j%4)),1.42+.37*Math.cos(j*16)+(2+Math.cos(q)*4)*u-6.5*u*u,-11+u*(1+j%6));dummy.rotation.set(q+u*7,4*u+q,2*u);const size=.025+.024*(j%5);dummy.scale.set(size*(.6+j%4*.34),size*(.35+.19*(j%3)),size*(.45+.28*(j%4)));dummy.updateMatrix();rubble.setMatrixAt(j,dummy.matrix)
   }
   rubble.instanceMatrix.needsUpdate=true
  }
  for(const d of [28,28.42])once(d,()=>{ctx.burst(3187,.23,.09);ctx.bellNote(1064,.061,0,.39)});
  fade=smooth(elapsed-34);
  if(elapsed>=35&&ctx.voices.id!==narrator){
   ctx.state().open=true;ctx.seal.visible=false;reset();
   rig.position.set(40,0,-8.25);ctx.view(0,-.045);ctx.portal.visible=true;
   ctx.save();notify('Pozzo XVII · La miniera è aperta');
  }
 }
 const brideLines=[
  ['Il mio amore non è più tornato…',3.3],
  ['Solo con il cristallo purificato col sangue dei minatori',4.4],
  ['potrai aprire un vortice temporale,',2.9],
  ['viaggiare nel tempo e spezzare la maledizione.',4.2]
 ];
 let lineIndex=0,saidAt=0,talking=false,beat=0,vanishedAt=-1,fadeAt=-1;
 const fadeSeconds=3.2;
 const brideOpacity=()=>fadeAt<0?1:1-smooth((t-fadeAt)/fadeSeconds);
 const brideRise=()=>vanishedAt<0?0:smooth((t-vanishedAt)/2.3);
 function mouth(){
  if(kind!=='bride'||fadeAt>=0||!lineIndex||(!talking&&voice))return 0;
  const u=t-beat;
  return smooth(Math.abs(Math.sin(10.6*u+.24*Math.sin(16*u)))*1.17)*(.84+.16*Math.cos(8.9*u));
 }
 function bride(){
  const f=smooth((t-.85)/2.05);
  const up=brideRise(),wide=vanishedAt<0?0:smooth((t-vanishedAt)/.92)*(1-smooth((t-vanishedAt-2.4)/1.6));
  shot.position.set(1.81-.61*f,-.84-.18*f+.245*up,-29.68-1.84*f+.09*up+.98*wide);
  shot.lookAt(.15+.75*f,-1.46+.38*f+.285*up-.43*wide,-32.17);
  flash.position.set(.82,-1.14,-32);flash.color.setHex(0x9fe5ff);flash.intensity=(.94+.15*Math.sin(t*2))*brideOpacity();
  if(t<1.65)return;
  if(lineIndex){
   const duration=brideLines[lineIndex-1][1],age=t-saidAt;
   if(age<duration||(age<duration+5&&voice&&(speechSynthesis.speaking||speechSynthesis.pending)))return;
  }
  if(lineIndex===1){
   if(vanishedAt<0){vanishedAt=t;caption('')}
   if(t-vanishedAt<2.35)return;
  }
  if(lineIndex===brideLines.length){
   if(fadeAt<0){fadeAt=t;caption('')}
   if(t-fadeAt<fadeSeconds+.16)return;
   ctx.state().legend=true;reset();ctx.save();notify('Torna dall’infermiera con i tre minerali.');return
  }
  const line=brideLines[lineIndex][0];
  caption((lineIndex===0?'«':'')+line+(lineIndex===brideLines.length-1?'»':''));
  voice=null;beat=t;talking=true;speak(line,lineIndex===0?.78:.9);saidAt=t;lineIndex++;
 }
 function past(){
  const c=document.createElement('canvas');c.width=768;c.height=1024;
  const a=c.getContext('2d'),g=a.createRadialGradient(340,398,21,330,410,660);
  g.addColorStop(0,'#ffdea6');g.addColorStop(1,'#946036');a.fillStyle=g;a.fillRect(0,0,768,1024);
  for(let i=0;i<18000;i++){a.fillStyle=i%2?'#2a110b20':'#fcecce3b';a.fillRect(Math.random()*768,Math.random()*1024,2,2)}
  a.strokeStyle=a.fillStyle='#452611';a.lineWidth=3;a.strokeRect(38,38,692,948);a.strokeRect(47,47,674,930);
  a.textAlign='center';a.font='italic 35px Georgia';a.fillText('MDCCCXCVII',384,139);a.font='bold 59px Georgia';a.fillText('Contratto',384,235);
  a.font='25px Georgia';a.fillText('C O N C E S S I O N E    M I N E R A R I A',384,300);
  a.font='italic 32px Georgia';['Con la presente si concedono i diritti','di scavo e di sfruttamento del','Pozzo XVII','a decorrere dal giorno della firma.'].forEach((l,i)=>a.fillText(l,384,445+i*52));
  a.fillText('Il concedente',237,801);a.fillText('Il contraente',531,801);for(const x of [115,415])a.fillRect(x,895,230,2);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;textures.add(map);
  const desk=add(new T.Group());desk.position.set(0,60,0);
  const board=document.createElement('canvas');board.width=1280;board.height=768;
  const wood=board.getContext('2d');
  for(let i=0;i<768;i++){
   const h=i+.3*Math.sin(i*.05),t=38+7*Math.sin(h*.084)+5*Math.sin(h*.205)+11*Math.random();
   wood.fillStyle='rgb('+t+','+t*.53+','+t*.35+')';wood.fillRect(0,i,1280,1)
  }
  for(let j=0;j<3200;j++){
   const x=Math.random()*1280,y=Math.random()*768;
   wood.strokeStyle=j%3?'#1f0c072c':'#bc834325';wood.lineWidth=Math.random()*1.52;
   wood.beginPath();wood.moveTo(x,y);wood.bezierCurveTo(x+65,y-4,x+97,y+5,x+122+Math.random()*101,y);wood.stroke()
  }
  const planks=new T.CanvasTexture(board);planks.colorSpace=T.SRGBColorSpace;textures.add(planks);
  mesh(new T.PlaneGeometry(5,3),0xffffff,desk,{map:planks}).position.z=-.045;
  const shadow=mesh(new T.PlaneGeometry(1.54,2.035),0x100908,desk,{transparent:true,opacity:.61});shadow.rotation.z=-.08;shadow.position.set(.007,-.021,-.021);
  mesh(new T.PlaneGeometry(1.5,2),0xffffff,desk,{map}).rotation.z=-.08;
  const pen=mesh(new T.CylinderGeometry(.013,.029,1.3,12),0x442619,desk);pen.position.set(.98,-.1,.07);pen.rotation.z=-.3;
  const well=mesh(new T.CylinderGeometry(.139,.19,.3,8),0x080508,desk);well.position.set(.98,.75,.03);well.rotation.x=1.39;
  for(let q=0;q<7;q++){
   const u=mesh(new T.CylinderGeometry(.017,.017,.024,12),q%2?0xa57431:0x432309,desk);
   u.rotation.z=-.3;u.position.set(.98+Math.sin(.3)*(.37+q*.029),-.1+Math.cos(.3)*(.37+q*.029),.07);
  }
  const tip=mesh(new T.ConeGeometry(.035,.141,5),0xd6ac60,desk);tip.rotation.z=Math.PI-.3;tip.position.set(.767,-.782,.07);
  for(let i=0;i<4;i++){
   const ferrule=mesh(new T.CylinderGeometry(.032,.032,.015,18),i%2?0x543014:0xd9ac63,desk);
   ferrule.position.set(.98-Math.sin(.3)*(.57+i*.022),-.1-Math.cos(.3)*(.57+i*.022),.07);
   ferrule.rotation.z=-.3
  }
  const slit=mesh(new T.PlaneGeometry(.003,.084),0x241709,desk);
  slit.position.set(.768,-.784,.091);slit.rotation.z=-.3;
  const ink=mesh(new T.CircleGeometry(.091,36),0x131320,desk);ink.position.set(.98,.772,.21);
  const reflection=mesh(new T.TorusGeometry(.074,.004,6,14,1.21),0x797282,desk);reflection.position.set(.98,.772,.212);
  reflection.rotation.z=1.17;
  for(let i=0;i<3;i++){
   const q=mesh(new T.TorusGeometry(.098+.014*i,.009,6,36),[0x886538,0x2d1f15,0x735033][i],desk);
   q.position.set(.98,.772,.21+i*.003)
  }
  for(const x of [-1.27,1.29]){
   const saucer=mesh(new T.CircleGeometry(.252,44),0x704724,desk);saucer.position.set(x,.416,.017);
   for(const [r,tint] of [[.244,0xc59a54],[.222,0x3e2912],[.163,0xa57435],[.133,0xd4a865]]){
    const lip=mesh(new T.TorusGeometry(r,.012,6,44),tint,desk);lip.position.set(x,.416,.038)
   }
   const candle=mesh(new T.CylinderGeometry(.087,.117,.29,32),0xaf8352,desk);candle.position.set(x,.44,.185);candle.rotation.x=1.36;
   const wax=mesh(new T.CircleGeometry(.088,32),0xffdc99,desk);wax.position.set(x,.474,.34);
   for(let j=0;j<7;j++){
    const a=2.4*j,bead=mesh(new T.SphereGeometry(.014+j*.002,9,6),0xdbb57d,desk);
    bead.position.set(x+.083*Math.sin(a),.469+.081*Math.cos(a),.331);bead.scale.y=1+.8*Math.cos(2*a)
   }
   const wick=mesh(new T.CylinderGeometry(.006,.009,.063),0x512d11,desk);wick.position.set(x,.496,.358);
   fire(desk,x,.518,.375,1.44);light(0xff982f,1.47,desk).position.set(x,.55,.384)
  }
 }
 const mechanismDelay=passage-8;
 function prisoner(){
  const won=kind==='crown',line=won?'Ora la corona è tua.':'Se vuoi la corona, mi devi battere!';
  const length=won?10.65:19.1,at=won?1.52:.7;
  world.edward.shot(shot,won?t*7.2/length:t,won,flash);
  if(won)once(0,()=>caption('Otto regine · Enigma risolto'));
  once(at,()=>{caption('Edward · «'+line+'»');ctx.voices.play(won?'Scheletro-03-Vittoria':'Scheletro-01-Primo-Incontro-Risata')});
  if(t>=at)ctx.voices.sync(t-at);
  if(t>=length){
   const cb=next;reset();cb?.()
  }
 }
 function ending(elapsed){
  const phase=ctx.mill.windRegulator(elapsed),t=Math.max(0,elapsed-mechanismDelay);
  const f=smooth(t/7.8),pull=phase.travel,vortex=phase.spiral,energy=phase.gem;
  if(shot.aspect<1){shot.fov=Math.max(79,360/Math.PI*Math.atan(.64/shot.aspect));shot.updateProjectionMatrix()}
  shot.position.lerpVectors(worldPos,focus,.935*pull);shot.lookAt(focus);
  flash.position.copy(focus);flash.position.y+=.36;flash.intensity=f*2.7;
  tunnel.update(t,vortex,pull);
  crystal.visible=energy>0;
  crystal.position.z=focus.z-.113-.09*vortex;
  crystal.rotation.y=t*4;crystal.scale.setScalar(.123*energy);
  opening.visible=energy>0;
  opening.position.copy(focus);opening.scale.setScalar(.77+f*.42);opening.material.opacity=.23*energy;
  for(let k=0;k<7;k++){
   let {star,wave,beam}=echoes[k],a=k*tau/7+t*(.8+f*1.6),r=vortex*(.34+.055*k);
   star.visible=wave.visible=vortex>0&&energy>0;wave.material.opacity=.19*energy;
   star.scale.setScalar(.081*energy);star.position.set(focus.x+Math.sin(a)*r,focus.y+Math.cos(a)*r,focus.z-.025);
   ray(beam,focus,star.position,.004*r*energy);
   wave.position.copy(focus);wave.lookAt(worldPos);wave.rotateX(.36*Math.sin(a));wave.scale.setScalar(r*1.08)
  }
  if(!ctx.state().complete){once(.1,()=>ctx.burst(580,.41,3.8));once(5.12,()=>ctx.burst(1330,.65,4.4))}
  fade=phase.fade;
  if(phase.past){
   once(passage,past);shot.position.set(.03,59.94,2.53-.18*smooth((t-8)/5));shot.lookAt(0,60,0);
   if(!phase.done)caption('1897   ·   Prima della firma del contratto')
  }
  if(phase.done){
   flash.intensity=0;
   if(!ctx.state().complete){ctx.state().complete=true;ctx.save()}
   document.body.classList.remove('spirit308','v321-film');
   caption('1897  ·  Il contratto è ancora senza firma  ·  Fine del capitolo IV')
  }
 }
 function tick(now){
  if(!kind)return;
  if(last!==null&&!document.hidden&&!ctx.paused())t+=Math.max(0,Math.min(1.25,(now-last)/1000));
  if(kind==='end')t=Math.min(t,finished);
  last=now;fade=0;flash.distance=16;
  shot.aspect=renderer.xr.isPresenting?16/9:camera.aspect;shot.fov=shot.aspect<1?79:57;shot.updateProjectionMatrix();shot.layers.mask=camera.layers.mask;
  if(kind==='offer'||kind==='bread')deliver();else if(kind==='free'){flash.color.setHex(colors[index]);freeing()}else if(kind==='bell')toll(t);else if(kind==='bride')bride();else if(kind==='challenge'||kind==='crown')prisoner();else ending(t);
  veil.style.opacity=String(kind?fade:0)
 }
 function render(){
  if(!kind||ctx.paused())return false;
  const fog=scene.fog,density=fog?.density;
  if(fog&&kind==='bell')fog.density=.019;
  if(kind==='end'&&t>=passage)scene.fog=null;
  try{
   if(!renderer.xr.isPresenting){
    const visible=ctx.caretaker.carriedLantern.visible;
    ctx.caretaker.carriedLantern.visible=false;
    try{renderer.render(scene,shot)}finally{ctx.caretaker.carriedLantern.visible=visible}
    return true
   }
   // Keep the viewer stationary. The moving shot plays on a virtual screen.
   if(!rt){
    rt=new T.WebGLRenderTarget(960,540);
    screen=mesh(new T.PlaneGeometry(2.4,1.35),0xffffff,head,{map:rt.texture,depthTest:false,depthWrite:false,toneMapped:false});
    screen.position.z=-1.85;screen.renderOrder=9900
   }
   const dst=renderer.getRenderTarget();screen.visible=false;renderer.xr.enabled=false;
   try{renderer.setRenderTarget(rt);renderer.render(scene,shot)}
   finally{renderer.setRenderTarget(dst);renderer.xr.enabled=true;screen.visible=true}
   return false
  }finally{scene.fog=fog;if(fog)fog.density=density}
 }
 return {pauseClock(){last=null},get bellView(){return kind==='bell'?shot:null},get brideOpacity(){return kind==='bride'?brideOpacity():1},get brideRise(){return kind==='bride'?brideRise():0},get brideMouth(){return mouth()},get kind(){return kind},get active(){return !!kind},start,tick,render,reset,extinguished:i=>kind==='free'&&i===index&&t>.09,fading:i=>kind==='free'&&i===index?.001+.999*smooth((t-2.7)/1.5):0}
}
