import {colors,advance,count} from './vows.mjs';
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),tau=Math.PI*2;
export function cinema(ctx,world){
 const {scene,rig,T,renderer,camera,notify,head}=ctx;
 const shot=new T.PerspectiveCamera(57,1,.04,180),focus=new T.Vector3(),v=new T.Vector3(),temp=new T.Vector3();
 const layer=new T.Group();scene.add(layer);
 const veil=document.createElement('div'),words=document.createElement('div');
 veil.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:90;background:black;opacity:0';
 words.style.cssText='position:fixed;bottom:8%;width:92%;left:4%;text-align:center;pointer-events:none;font:italic clamp(18px,2.1vw,32px) Georgia;letter-spacing:.04em;color:#ffefcf;text-shadow:0 2px 6px black,0 1px 3px black;z-index:91';
 document.body.append(veil,words);
 let tunnel,dust=[],kind='',index=-1,t=0,last=0,flash,echoes,rubble,crystal,opening,voice,screen,rt,oldAudio,fade=0,view,worldPos;
 const events=new Set(),textures=new Set();
 const once=(at,fn)=>{if(t>=at&&!events.has(at)){events.add(at);fn()}};
 const add=(o,p=layer)=>{p.add(o);return o};
 const light=(color,size,p)=>{const a=add(new T.Sprite(new T.SpriteMaterial({map:world.soft,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false})),p);a.scale.setScalar(size);return a};
 const mesh=(g,color,p,extra)=>add(new T.Mesh(g,new T.MeshBasicMaterial({color,...extra})),p);
 function caption(s){if(words.textContent!==s){words.textContent=s;if(renderer.xr.isPresenting&&s)notify(s)}}
 function speak(line,rate=.8){
  if(ctx.muted()||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
  voice=new SpeechSynthesisUtterance(line);voice.lang='it-IT';voice.rate=rate;voice.volume=.67;
  const it=speechSynthesis.getVoices().filter(a=>a.lang.startsWith('it'));
  voice.voice=it.find(a=>/elsa|alice|isabella|femmina|giulia/i.test(a.name))||it[0]||null;
  speechSynthesis.speak(voice)
 }
 function reset(){
  if(!kind)return;
  if(voice&&window.speechSynthesis?.speaking)speechSynthesis.cancel();voice=null;
  if(oldAudio){oldAudio[0].volume=oldAudio[1];oldAudio=null}
  if(screen){screen.removeFromParent();screen.geometry.dispose();screen.material.dispose();rt.dispose();screen=rt=null}
  layer.traverse(m=>{if(m.isMesh||m.isPoints)m.geometry.dispose();m.material?.dispose()});
  textures.forEach(a=>a.dispose());textures.clear();layer.clear();events.clear();dust=[];
  document.body.classList.remove('spirit308');caption('');veil.style.opacity=0;
  if(kind==='end'&&!ctx.state().complete)ctx.mill.state.activated=false;
  world.lamp.intensity=0;world.arm.rotation.z=0;ctx.view(view.yaw,view.pitch);ctx.reset();kind='';index=-1;t=0
 }
 function start(name,i=-1){
  if(kind)return;
  kind=name;index=i;t=0;last=performance.now();view=ctx.sample();ctx.reset();document.body.classList.add('spirit308');
  worldPos=camera.getWorldPosition(new T.Vector3());
  flash=world.lamp;flash.color.setHex(0xffe6ca);flash.intensity=0;
  echoes=[];
  if(kind==='free'){
   const g=ctx.graves.find(o=>o.storyPortraitId===i+21);
   focus.set(g.x,1.03,g.z+1.55);
   for(let j=0;j<40;j++)echoes.push(light(j<12?0xccc6be:colors[i],.2));
   flash.color.setHex(colors[i])
  }
  if(kind==='bell'||kind==='end'){
   for(let k=0;k<7;k++){
    const color=colors[k],star=add(new T.Group()),halo=light(color,6,star),wave=mesh(new T.RingGeometry(.978,1,112),color,layer,{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false});
    const beam=mesh(new T.CylinderGeometry(1,1,1,7),color,layer,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});
    if(kind==='bell'){
     const map=ctx.portraitMap(21+k);
     const alpha=document.createElement('canvas');alpha.width=alpha.height=96;
     const c=alpha.getContext('2d'),g=c.createRadialGradient(48,48,8,48,48,48);
     g.addColorStop(0,'white');g.addColorStop(.47,'#dcdcdc');g.addColorStop(1,'black');
     c.fillStyle=g;c.fillRect(0,0,96,96);
     const alphaMap=new T.CanvasTexture(alpha);textures.add(alphaMap);
     const face=add(new T.Sprite(new T.SpriteMaterial({map,alphaMap,color:0xffeddf,transparent:true,depthWrite:false,opacity:.88,fog:false})),star);
     face.scale.set(2.36,3.04,1);face.renderOrder=3;star.userData.face=face
    }
    echoes.push({star,wave,beam,halo})
   }
   opening=light(0xffefcb,6);
   rubble=add(new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({color:0x856453}),56));rubble.frustumCulled=false;rubble.visible=false;
   if(kind==='bell')dust=Array.from({length:18},()=>light(0xdfb082,1));
   if(kind==='end'){
    focus.set(42.92,4.39,-.235);
    worldPos.set(42.92,4.52,-1.89);
    tunnel=add(new T.Mesh(new T.PlaneGeometry(2.42,2.42),new T.ShaderMaterial({
     uniforms:{clock:{value:0},ink:{value:colors.map(x=>new T.Color(x))}},
     transparent:true,depthWrite:false,
     vertexShader:`varying vec2 p;
     void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 p;
     uniform float clock;uniform vec3 ink[7];
     void main(){
       float r=length(p),a=atan(p.y,p.x),t=clock;
       float twist=log(r+.08)*2.65-t*(1.9+t*.17)+a;
       float fog=.5+.5*sin(5.*twist+sin(11.*r-t*2.)+.4*sin(11.*a+5.*r));
       float rim=exp(-19.*abs(r-.53-.03*sin(5.*a-3.*t)));
       float bands=pow(.5+.5*sin(7.*twist),5.);
       float dust=pow(.5+.5*sin(63.*twist+r*42.+sin(a*23.)),8.);
       vec3 c=vec3(.009,.015,.039);
       for(int i=0;i<7;i++){
        float f=cos(twist-float(i)*.8975979);
        c+=ink[i]*pow(max(0.,f),13.)*(.06+.34*fog+.82*bands+.37*dust+1.6*rim);
       }
       c+=vec3(.36,.6,.96)*(.87*rim+pow(max(0.,1.-r*2.),6.)*4.);
       gl_FragColor=vec4(c,(1.-smoothstep(.59,.98,r))*smoothstep(1.7,3.8,t));
       #include <colorspace_fragment>
     }`
    })));
    tunnel.position.copy(focus);tunnel.position.z+=.039;tunnel.lookAt(worldPos);tunnel.renderOrder=2;
    
    crystal=mesh(new T.OctahedronGeometry(.15),0xffeca7);crystal.position.copy(focus)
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
 function freeing(){
  shot.position.copy(worldPos);shot.lookAt(focus.x,1.13+smooth((t-1.6)/2)*.79,focus.z);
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
 const convergence=new T.Vector3(1,15,-3),bell=new T.Vector3(32.66,9.01,-9.15),gate=new T.Vector3(40,1.6,-10.9);
 function toll(){
  ctx.portal.visible=true;ctx.seal.visible=t<27.24;
  let lift=smooth(t/6),merge=smooth((t-6)/4),travel=smooth((t-10)/2),hit=clamp((t-12)/14),burst=smooth((t-27.24)/.28);
  if(t<10){
   shot.position.set(-5+lift*6,2.5+lift*9.7,16-lift*4);shot.lookAt(-5+lift*6,1.4+lift*13.6,-3)
  }else if(t<12){
   shot.position.set(1+travel*23,11.7+travel*.6,12-travel*7);shot.lookAt(1+31.66*travel,15-6*travel,-3-6.15*travel)
  }else if(t<26){
   const shake=Math.pow(1-(t-12)%2/2,9)*(.05+.32*hit);
   shot.position.set(26+hit*18,11+hit*6+shake*Math.sin(t*53),4+hit*9);shot.lookAt(32.66+shake*Math.cos(t*63),9-hit*3,-9.15)
  }else{
   shot.position.set(40,2.21,-4.04-smooth((t-26)/4)*1.8);shot.lookAt(gate)
  }
  world.arm.rotation.z=t<11?0:.85*Math.cos((t-12)*Math.PI/2)*smooth(t-11)*(1-smooth(t-26));
  for(let k=0;k<7;k++){
   const {star,wave,beam}=echoes[k],a=(k/7)*tau+merge*5.6,delay=12+2*k,f=clamp((t-delay)/3.35);
   once(delay,()=>{ctx.bellNote(131,.6,0,3.8);ctx.bellNote(67,.29,0,3.1);ctx.burst(144,.22+.04*k,.8)});
   star.visible=t<12||t>=26&&t<27.4;
   star.userData.face.visible=t<9.56;
   if(t<12){
    star.position.set(1+Math.cos(a)*9*(1-merge),1+lift*14+Math.sin(a)*3.95*(1-merge),-3+Math.sin(a*2)*1.8*(1-merge));
    star.scale.setScalar(smooth((t-1.6-k*.17)/2)*(1-.68*merge));
    v.copy(convergence).lerp(bell,travel);v.y+=(k-3)*.116;
    ray(beam,convergence,v,travel*.069)
   }else{
    beam.visible=false;
    const r=2.6*(1-smooth((t-26)/1.31));
    star.position.set(40+Math.cos(a+t*4)*r,1.6+Math.sin(a+t*4)*r*.64,-10.9);star.scale.setScalar(.52)
   }
   wave.visible=f>0&&f<1;wave.rotation.x=-Math.PI*.5;wave.position.copy(bell);wave.position.y-=f*12;
   wave.scale.setScalar(.8+77*f*f);wave.material.opacity=1-f
  }
  flash.position.copy(t<26?bell:gate);flash.position.z+=1;
  flash.color.setHex(colors[Math.max(0,Math.min(6,Math.floor((t-12)/2)))]);
  flash.intensity=t<26?36*smooth((travel-.8)*5)*(1-(Math.max(0,t-12)%2)/2):burst*126*(1-smooth(t-27.5));
  opening.position.copy(t<12?convergence:t<26?bell:gate);
  opening.scale.setScalar(t<12?7*merge:t<26?3.7:2+17*burst);opening.material.opacity=1-smooth((t-27.4)/1.24);
  once(27.24,()=>{ctx.burst(172,.95,2.1);ctx.burst(1864,.49,1.27)});
  rubble.visible=t>=27.24;
  for(let i=0;i<dust.length;i++){
    const a=clamp((t-27.24)/2.42),p=dust[i];
    p.position.set(40+4*a*Math.sin(i*12),.34+a*(.2+i%5*.53),-10.43+a*(1+i%3));
    p.scale.setScalar(1+3.3*a);p.material.opacity=.27*Math.sin(a*Math.PI)
  }
  if(rubble.visible){
   for(let j=0;j<rubble.count;j++){
    const u=t-27.24,q=j*2.4;
    dummy.position.set(40+Math.sin(q)*(.43+u*2.77),1.6+(2+Math.cos(q)*4)*u-6.5*u*u,-11+u*(1+j%6));dummy.rotation.set(q+u*7,4*u+q,2*u);dummy.scale.setScalar(.032+.031*(j%5));dummy.updateMatrix();rubble.setMatrixAt(j,dummy.matrix)
   }
   rubble.instanceMatrix.needsUpdate=true
  }
  for(const d of [28,28.42])once(d,()=>{ctx.burst(3187,.23,.09);ctx.bellNote(1064,.061,0,.39)});
  once(28.81,()=>{ctx.breathWhisper();caption('«Angelo…»');speak('Angelo…')});
  fade=smooth((t-29.18)/.78);
  if(t>=30){ctx.state().open=true;ctx.seal.visible=false;reset();ctx.save();notify('Raggiungi la miniera — Pozzo XVII')}
 }
 function bride(){
  const f=smooth(t/8);
  shot.position.set(1.81-.19*f,-.84,-29.68-.71*f);shot.lookAt(.15,-1.46+.47*f,-32.42);
  flash.position.set(.82,-1.14,-32);flash.color.setHex(0x9fe5ff);flash.intensity=.94+.15*Math.sin(t*2);
  once(0,()=>speak('Un cristallo piega il tempo. I suoi frammenti sono i tre minerali. Solo il sangue dei minatori può purificarli.',1.28));
  caption(t<2.34?'«Esiste un cristallo capace di piegare il tempo.':t<5.05?'I suoi frammenti somigliano ai minerali custoditi nelle profondità della miniera.':'Ma soltanto il sangue dei minatori potrà purificarli e restituire loro il potere perduto.»');
  if(t>8){ctx.state().legend=true;reset();ctx.save();notify('Torna dall’infermiera con i tre minerali.')}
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
  mesh(new T.BoxGeometry(8,5,.1),0x241413,desk).position.z=-.1;
  mesh(new T.PlaneGeometry(1.5,2),0xffffff,desk,{map}).rotation.z=-.08;
  const pen=mesh(new T.CylinderGeometry(.013,.029,1.3,12),0xa17d4a,desk);pen.position.set(.98,-.1,.07);pen.rotation.z=-.3;
  const well=mesh(new T.CylinderGeometry(.139,.19,.3,8),0x080508,desk);well.position.set(.98,.75,.03);well.rotation.x=1.39;
  for(const x of [-1.34,1.69]){
   const candle=mesh(new T.CylinderGeometry(.087,.117,.53),0xffd989,desk);candle.position.set(x,.44,.22);candle.rotation.x=1.28;
   light(0xff982f,2.1,desk).position.set(x,.55,.49);light(0xffefbf,.51,desk).position.set(x,.55,.5)
  }
 }
 function ending(){
  const f=smooth(t/7.8),pull=smooth((t-4)/4),vortex=smooth((t-1.6)/2);
  shot.position.lerpVectors(worldPos,focus,.935*pull);shot.lookAt(focus);
  flash.position.copy(focus);flash.position.y+=.36;flash.intensity=f*2.7;
  tunnel.material.uniforms.clock.value=t;tunnel.scale.setScalar(.3+.59*vortex+.6*pull);
  tunnel.visible=t<8;
  crystal.rotation.y=t*4;crystal.scale.set(.74,1.3,.74).multiplyScalar(1-.97*pull);
  opening.position.copy(focus);opening.scale.setScalar(1+f*.42);opening.material.opacity=.6;
  for(let k=0;k<7;k++){
   let {star,wave,beam}=echoes[k],a=k*tau/7+t*(.8+f*1.6),r=vortex*(.34+.055*k);
   star.scale.setScalar(.081);star.position.set(focus.x+Math.sin(a)*r,focus.y+Math.cos(a)*r,focus.z-.025);
   ray(beam,focus,star.position,.006*r);
   wave.position.copy(focus);wave.lookAt(worldPos);wave.rotateX(.36*Math.sin(a));wave.scale.setScalar(r*1.08);wave.material.opacity=.31
  }
  once(.1,()=>ctx.burst(580,.41,3.8));once(4,()=>ctx.burst(1330,.65,4.4));
  fade=smooth((t-7)/.94)*(1-smooth((t-8)/1.06));
  if(t>=8){
   once(8,past);shot.position.set(.03,59.94,2.22-.26*smooth((t-8)/5));shot.lookAt(0,60,0);
   caption('1897   ·   Prima della firma del contratto')
  }
  if(t>13.5){ctx.state().complete=true;reset();ctx.save();notify('Il contratto è ancora senza firma.  ·  Fine del livello IV')}
 }
 function tick(now){
  if(!kind)return;
  if(!document.hidden&&!ctx.paused())t+=Math.max(0,Math.min(1.25,(now-last)/1000));
  last=now;fade=0;flash.distance=16;
  shot.aspect=renderer.xr.isPresenting?16/9:camera.aspect;shot.fov=shot.aspect<1?79:57;shot.updateProjectionMatrix();shot.layers.mask=camera.layers.mask;
  if(kind==='free'){flash.color.setHex(colors[index]);freeing()}else if(kind==='bell')toll();else if(kind==='bride')bride();else ending();
  veil.style.opacity=String(kind?fade:0)
 }
 function render(){
  if(!kind||ctx.paused())return false;
  const fog=scene.fog;
  if(kind==='bell'||kind==='end'&&t>=8)scene.fog=null;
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
  }finally{scene.fog=fog}
 }
 return {get kind(){return kind},get active(){return !!kind},start,tick,render,reset,fading:i=>kind==='free'&&i===index?.001+.999*smooth((t-2.7)/1.5):0}
}
