import {loadCemeteryMaterial} from '../../devlan-cemetery.mjs?v=108.1';
// V70 — shared menu/loading experience. Gameplay remains in index.html.
export function createBootExperience({T,renderer,mode,quickStart=false,appleMobile=false}){
 const locale=(s)=>{const words={"Preparazione della scena":"Preparing scene","Primo fotogramma · La preparazione può richiedere un minuto":"First frame · Preparation may take a minute","Preparazione degli ambienti":"Preparing environments","Preparazione del motore grafico":"Preparing graphics engine","Terreno e materiali":"Terrain and materials","Tombe, vegetazione e mausolei":"Graves, vegetation and mausoleums","Scena, luci e ambiente":"Scene, lighting and environment","Effetti sonori e controlli":"Sound effects and controls","Caricamento delle texture":"Loading textures","Preparazione grafica":"Preparing graphics","Caricamento dei moduli":"Loading modules","Preparazione della scena":"Preparing scene","risorse":"assets","non disponibili":"unavailable","Audio non disponibile":"Audio unavailable","VR non disponibile":"VR unavailable","Avvio interrotto":"Startup interrupted","errore di caricamento":"loading error","CAPITOLO IV":"CHAPTER IV","LA VILLA DI SANGUE":"THE VILLA OF BLOOD","Il cimitero perduto":"The lost cemetery","La Villa di Sangue 4":"The Villa of Blood 4","Attiva musica":"Enable music","Entra nel visore VR":"Enter VR headset","Riprova":"Retry","Caricamento del gioco":"Loading game","Joystick movimento":"Movement joystick","frecce":"arrow keys","Maiusc per correre":"Shift to run","trascina per guardare":"drag to look","trascina lo schermo":"drag the screen","sinistra cammina":"left moves","destra ruota":"right turns","Seconda cripta: avvicinati al cancello per aprirlo":"Second crypt: approach the gate to open it","Chiudi inventario":"Close inventory","UTILIZZATA":"USED","oggetti raccolti":"items collected","pala":"shovel","stella":"star","Riponi la pala per pulire la lapide":"Stow the shovel to clean the gravestone","Cerca una spugna e un innaffiatoio":"Find a sponge and a watering can","Non puoi pulire la lapide: cerca un innaffiatoio":"You cannot clean the gravestone: find a watering can","Non puoi pulire la lapide: cerca una spugna":"You cannot clean the gravestone: find a sponge","Innaffiatoio vuoto":"Watering can empty","Pulisci la lapide":"Clean the gravestone","Pulisci con la spugna":"Clean with the sponge","cerca le tenaglie":"find the bolt cutters","Non hai i fiammiferi — cercali":"You have no matches — find them","il cassetto":"drawer","la spugna e il panno":"the sponge and cloth","la lanterna":"the lantern","l’innaffiatoio":"the watering can","clic":"click","Musica + ambiente: attivi":"Music and ambience: on","Avvia audio":"Start audio","Audio bloccato":"Audio blocked","Pronto":"Ready","Preparazione finale":"Final preparation"};return document.documentElement.lang==='en'?(words[s]||s):s;};
 const boot=document.getElementById('villa-boot'),bar=document.getElementById('villa-boot-bar'),pct=document.getElementById('villa-boot-pct'),status=document.getElementById('villa-boot-status'),vrButton=document.getElementById('villa-boot-vr'),audioButton=document.getElementById('villa-boot-audio');
 const immersiveBoot=mode==='vr'&&!appleMobile;const menuScene=new T.Scene();menuScene.background=new T.Color(0x101823);menuScene.fog=new T.FogExp2(0x101823,.045);
 const bootCamera=new T.PerspectiveCamera(70,innerWidth/innerHeight,.1,100);bootCamera.position.y=1.65;
 const panoramaLoader=new T.TextureLoader(new T.LoadingManager());
 const setPanorama=tex=>{tex.colorSpace=T.SRGBColorSpace;tex.mapping=T.EquirectangularReflectionMapping;menuScene.background=tex;};
 if(immersiveBoot)panoramaLoader.load('./sfondi/cimitero_perduto_360.svg?v=70',setPanorama,undefined,()=>{});
 const landscape=new T.Group();menuScene.add(landscape);let seed=412;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const stone=new T.MeshStandardMaterial({color:0x62656a,roughness:.93}),darkStone=new T.MeshStandardMaterial({color:0x393e45,roughness:.85}),earth=new T.MeshStandardMaterial({color:0x282e33,roughness:.76}),iron=new T.MeshStandardMaterial({color:0x23252b,roughness:.75}),wood=new T.MeshStandardMaterial({color:0x242126,roughness:1}),warm=new T.MeshBasicMaterial({color:0xffbb62});
 // Match the gameplay PBR materials during the initial immersive loading scene.
 const bootPbr=[ [stone,'stone',1.45],[darkStone,'wall',2.1],[earth,'grass',4.2],[iron,'iron',.52],[wood,'bark',1.0] ];
 const boxGeo=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,8),sphere=new T.SphereGeometry(1,8,6),cone=new T.ConeGeometry(1,1,7);
 function object(g,mat,x,y,z,sx,sy,sz,parent=landscape){const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
 object(boxGeo,earth,0,-.15,0,85,.3,85);object(boxGeo,darkStone,0,.005,-4,2.9,.03,22);menuScene.add(new T.HemisphereLight(0x93b8e3,0x42322b,1.35));const moonLight=new T.DirectionalLight(0xa6c8ff,1.9);moonLight.position.set(-14,22,-18);menuScene.add(moonLight);
 for(let i=0;i<46;i++){const a=i*2.39996,r=5+random()*17,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<2.1&&z<3)continue;const g=new T.Group();g.position.set(x,0,z);g.rotation.y=-a+Math.PI/2;landscape.add(g);const ht=.85+random()*.65;object(boxGeo,darkStone,0,.15,0,.85,.3,1.8,g);object(boxGeo,stone,0,.31,0,.73,.11,1.55,g);object(boxGeo,stone,0,ht/2+.24,-.63,.65,ht,.2,g);object(sphere,stone,0,ht+.24,-.63,.325,.25,.10,g);if(i%3===0){object(boxGeo,stone,0,ht+.42,-.63,.13,.55,.13,g);object(boxGeo,stone,0,ht+.52,-.63,.45,.12,.13,g);}if(i%4===0)object(cylinder,warm,.29,.45,.17,.055,.18,.055,g);}
 for(let i=0;i<22;i++){const a=i/22*Math.PI*2,r=14+random()*10,x=Math.cos(a)*r,z=Math.sin(a)*r;object(cylinder,wood,x,2.2,z,.17,4.4,.17);object(cone,darkStone,x,4.4,z,1.0,5.1,1.0);}
 for(let i=0;i<8;i++){const a=i*Math.PI/4+.2,x=Math.cos(a)*6.8,z=Math.sin(a)*6.8;object(cylinder,iron,x,1.18,z,.055,2.35,.055);object(boxGeo,iron,x,2.38,z,.28,.42,.28);object(boxGeo,warm,x,2.38,z,.23,.29,.23);object(boxGeo,iron,x,2.65,z,.39,.09,.39);if(i<4){const l=new T.PointLight(0xff9e43,6,6,2);l.position.set(x,2.35,z);landscape.add(l);}}
 for(let i=0;i<3;i++){const a=2.2+i*2.1,x=Math.cos(a)*14,z=Math.sin(a)*14;const g=new T.Group();g.position.set(x,0,z);g.rotation.y=-a+Math.PI/2;landscape.add(g);object(boxGeo,darkStone,0,1.45,0,3.8,2.9,3.3,g);object(boxGeo,stone,0,2.95,0,4,.28,3.6,g);object(new T.ConeGeometry(1,1,4),stone,0,3.52,0,2.85,1.1,2.85,g);object(boxGeo,iron,0,1.03,1.67,1.2,2.05,.08,g);for(const q of [-1.4,1.4])object(cylinder,stone,q,1.45,1.72,.13,2.8,.13,g);}
 const rainCount=400,rainData=new Float32Array(rainCount*6);for(let i=0;i<rainCount;i++){const x=(random()-.5)*36,z=(random()-.5)*36,y=random()*12;rainData.set([x,y,z,x+.025,y-.24,z],i*6);}const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(rainData,3));const rainLines=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xaac7e8,transparent:true,opacity:.20,depthWrite:false}));landscape.add(rainLines);let rainTime=0;
 function animateLandscape(){const now=performance.now(),dt=rainTime?Math.min(.06,(now-rainTime)/1000):0;rainTime=now;for(let i=0;i<rainCount;i++){const p=i*6;rainData[p+1]-=dt*7;rainData[p+4]-=dt*7;if(rainData[p+1]<0){rainData[p+1]+=12;rainData[p+4]+=12;}}rainGeo.attributes.position.needsUpdate=true;}
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;const ctx=canvas.getContext('2d');const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const loadPanel=new T.Mesh(new T.PlaneGeometry(1.95,.975),new T.MeshBasicMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));loadPanel.renderOrder=1001;loadPanel.visible=false;menuScene.add(loadPanel);
 let percentage=0,label='Caricamento dei moduli',assetDone=0,assetTotal=0,assetErrors=0,assetsBusy=false,finished=false,bootAnchor=true,baseCount=0,phase=0;
 let lastDraw='';const formatAssets=()=>assetTotal&&phase<95?' · '+assetDone+'/'+assetTotal+' '+locale('risorse'):'';
 function drawClockGear(x,y,r,teeth,angle){ctx.save();ctx.translate(x,y);ctx.rotate(angle);const rendered=document.querySelector('.clock-wheel[data-teeth="'+teeth+'"]');if(rendered?.complete&&rendered.naturalWidth){ctx.drawImage(rendered,-r,-r,r*2,r*2);ctx.restore();return;}const bronze=ctx.createLinearGradient(-r,-r,r,r);bronze.addColorStop(0,'#e1c38a');bronze.addColorStop(.3,'#7c542c');bronze.addColorStop(.55,'#c8a46b');bronze.addColorStop(1,'#674222');ctx.beginPath();for(let i=0;i<teeth;i++){for(const [f,t] of [[-.5,.84],[-.31,.84],[-.23,.99],[.23,.99],[.31,.84],[.5,.84]]){const a=2*Math.PI*(i+f)/teeth,p=Math.cos(a)*r*t,q=Math.sin(a)*r*t;if(i===0&&f===-.5)ctx.moveTo(p,q);else ctx.lineTo(p,q);}}ctx.closePath();ctx.moveTo(r*.65,0);ctx.arc(0,0,r*.65,0,Math.PI*2);ctx.fillStyle=bronze;ctx.fill('evenodd');ctx.strokeStyle='#bd9863';ctx.lineWidth=1;ctx.stroke();const spokes=teeth===10?4:6;ctx.strokeStyle=bronze;ctx.lineWidth=r*.16;for(let i=0;i<spokes;i++){const a=i*Math.PI*2/spokes;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.13,Math.sin(a)*r*.13);ctx.lineTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7);ctx.stroke();}ctx.beginPath();ctx.arc(0,0,r*.23,0,Math.PI*2);ctx.fillStyle=bronze;ctx.fill();ctx.strokeStyle='#e2c58d';ctx.lineWidth=1;ctx.stroke();ctx.beginPath();ctx.arc(0,0,r*.065,0,Math.PI*2);ctx.fillStyle='#372516';ctx.fill();ctx.restore();}
 function paint(){if(boot?.dataset.failed==='true')return;const key=percentage+'|'+label+'|'+assetDone+'|'+assetTotal+'|'+assetErrors;if(key===lastDraw)return;lastDraw=key;if(bar){bar.style.width=percentage+'%';bar.parentElement?.setAttribute('aria-valuenow',String(percentage));}if(pct)pct.textContent=percentage+'%';if(status)status.textContent=locale(label)+formatAssets();const g=ctx.createLinearGradient(0,0,1024,512);g.addColorStop(0,'rgba(8,12,20,.96)');g.addColorStop(1,'rgba(29,12,17,.92)');ctx.clearRect(0,0,1024,512);ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);ctx.strokeStyle='#a88c60';ctx.lineWidth=4;ctx.strokeRect(14,14,996,484);ctx.strokeStyle='#59452d';ctx.lineWidth=1;ctx.strokeRect(27,27,970,458);ctx.textAlign='center';ctx.fillStyle='#eddbb6';ctx.font='28px Georgia';ctx.fillText(locale('CAPITOLO IV'),512,82);ctx.font='52px Georgia';ctx.fillText(locale('LA VILLA DI SANGUE'),512,157);ctx.font='29px Georgia';ctx.fillText(locale('Il cimitero perduto'),512,207);const clock=percentage*Math.PI/12;drawClockGear(454,263,38,24,clock);drawClockGear(509,243,26.3,16,-clock*1.5+.26);drawClockGear(543,260,17.5,10,clock*2.4+.12);ctx.font='30px Georgia';ctx.fillStyle='#efdec4';ctx.fillText(percentage+'%',512,326);ctx.fillStyle='#161b25';ctx.fillRect(108,344,808,5);const fill=ctx.createLinearGradient(108,0,916,0);fill.addColorStop(0,'#680c1b');fill.addColorStop(.55,'#bd2630');fill.addColorStop(1,'#ffe4a0');ctx.fillStyle=fill;ctx.fillRect(108,344,808*percentage/100,5);ctx.strokeStyle='#c8ad7b';ctx.lineWidth=1;ctx.strokeRect(105,341,814,11);ctx.font='24px sans-serif';ctx.fillText(locale(label),512,394);ctx.font='20px sans-serif';ctx.fillStyle='#c3b5a2';ctx.fillText(assetTotal?assetDone+'/'+assetTotal+' '+locale('risorse')+(assetErrors?' · '+assetErrors+' '+locale('non disponibili'):''):locale('Preparazione della scena'),512,434);texture.needsUpdate=true;}
 const manager=T.DefaultLoadingManager;const old={start:manager.onStart,progress:manager.onProgress,load:manager.onLoad,error:manager.onError};
 manager.onStart=(url,n,total)=>{assetsBusy=true;assetDone=n;assetTotal=total;old.start?.(url,n,total);paint();};manager.onProgress=(url,n,total)=>{assetDone=n;assetTotal=total;old.progress?.(url,n,total);const end=({5:18,18:42,42:65,65:78,78:82,82:95})[phase];if(end&&total>baseCount)percentage=Math.max(percentage,Math.min(end-1,phase+Math.floor((end-phase)*(n-baseCount)/(total-baseCount))));paint();};manager.onLoad=()=>{assetsBusy=false;old.load?.();paint();};manager.onError=url=>{assetErrors++;old.error?.(url);paint();};
 if(immersiveBoot)for(const [mat,name,tile] of bootPbr){Object.assign(mat,loadCemeteryMaterial(T,renderer,name,1,1));mat.color.setHex(name==='grass'?0x89917b:name==='iron'?0x777d85:0xa9a9a9);mat.normalScale.set(.9,.9);mat.roughness=1;
  mat.onBeforeCompile=shader=>{shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   vec3 bp=(modelMatrix*vec4(position,1.0)).xyz;
   vec3 bn=abs(mat3(modelMatrix)*normal);
   vec2 buv=(bn.y>max(bn.x,bn.z)?bp.xz:bn.x>bn.z?bp.zy:bp.xy)/${tile.toFixed(2)};
   #ifdef USE_MAP
    vMapUv=buv;
   #endif
   #ifdef USE_NORMALMAP
    vNormalMapUv=buv;
   #endif
   #ifdef USE_ROUGHNESSMAP
    vRoughnessMapUv=buv;
   #endif`);};mat.customProgramCacheKey=()=>`boot-pbr-${name}-${tile}`;mat.needsUpdate=true;}
 const music=document.getElementById('villa-menu-track')||new Audio('./musica/il-richiamo-della-notte.mp3');music.loop=true;music.preload='auto';window.__villaBootAudioOwned=true;let active=true,unlocked=!music.paused||!!window.__villaMenuAudioUnlocked,fade=0,settings={music:.35,musicOff:false};try{Object.assign(settings,JSON.parse(localStorage.getItem('villa4-settings')||'{}'));}catch{}
 // The exact user-supplied track is stored locally in the repository.
 music.addEventListener('error',()=>{console.warn('Musica del menu non disponibile',music.error);if(audioButton){audioButton.hidden=false;audioButton.textContent=locale('Audio non disponibile');}});
 function fadeTo(target){const id=++fade,from=music.volume,start=performance.now();function step(){if(id!==fade)return;const t=Math.min(1,(performance.now()-start)/700);music.volume=from+(target-from)*t;if(t<1)setTimeout(step,32);else if(target===0)music.pause();}step();}
 function syncAudio(){const target=active&&!document.hidden&&!settings.musicOff?Math.max(0,Math.min(1,Number(settings.music)||0))*(renderer.xr.isPresenting?.55:.75):0;if(!target){++fade;music.pause();music.volume=0;return;}if(!unlocked)return;music.play().then(()=>{if(!active||settings.musicOff||!Number(settings.music)){music.pause();return;}if(audioButton)audioButton.hidden=true;fadeTo(target);}).catch(()=>{if(audioButton)audioButton.hidden=false;});}
 function unlock(){unlocked=true;if(active&&music.paused)syncAudio();}document.addEventListener('pointerdown',unlock,{capture:true});document.addEventListener('keydown',unlock,{capture:true});audioButton?.addEventListener('click',unlock);
 document.addEventListener('visibilitychange',syncAudio);
 function setMenuAudio(s,on){settings=s||settings;active=on;syncAudio();}
 function place(panel,camera){camera.updateWorldMatrix(true,false);const view=renderer.xr.isPresenting?renderer.xr.getCamera():camera;const p=new T.Vector3(),f=new T.Vector3(),q=new T.Quaternion();view.getWorldPosition(p);view.getWorldDirection(f);view.getWorldQuaternion(q);landscape.position.set(p.x,0,p.z);panel.position.copy(p).addScaledVector(f,2.2);panel.quaternion.copy(q);panel.visible=true;}
 function renderMenu(camera,panel,anchor=false,beforeRender){camera.updateWorldMatrix(true,false);if(renderer.xr.isPresenting&&panel){renderer.xr.updateCamera(camera);if(anchor)place(panel,camera);panel.visible=true;}else if(panel)panel.visible=false;animateLandscape();beforeRender?.();renderer.render(menuScene,renderer.xr.isPresenting?camera:bootCamera);}
 function drawBoot(){if(finished||!renderer.xr.isPresenting)return;if(renderer.xr.isPresenting){renderer.xr.updateCamera(bootCamera);if(bootAnchor){place(loadPanel,bootCamera);bootAnchor=false;}loadPanel.visible=true;}else loadPanel.visible=false;animateLandscape();renderer.render(menuScene,bootCamera);}
 function onSession(){bootAnchor=true;unlock();}renderer.xr.addEventListener('sessionstart',onSession);renderer.xr.addEventListener('sessionend',()=>{bootAnchor=true;loadPanel.visible=false;syncAudio();});
 async function enterVR(){unlock();if(!navigator.xr||renderer.xr.isPresenting)return;try{const session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor','hand-tracking','layers']});await renderer.xr.setSession(session);}catch(e){if(status)status.textContent=locale('VR non disponibile')+': '+e.message;}}
 if(vrButton&&mode==='vr'&&navigator.xr){vrButton.hidden=false;vrButton.addEventListener('click',enterVR);}
 addEventListener('resize',()=>{bootCamera.aspect=innerWidth/innerHeight;bootCamera.updateProjectionMatrix();});
 if(immersiveBoot)renderer.setAnimationLoop(drawBoot);paint();if(unlocked)syncAudio();
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 async function stage(n,name){baseCount=assetDone;phase=n;percentage=Math.max(percentage,n);label=name;paint();await wait(25);}
 async function finish(scene,camera,prepare,beforeWarm){await stage(82,'Caricamento delle texture');const deadline=performance.now()+30000;while(assetsBusy&&performance.now()<deadline)await wait(60);await stage(92,'Preparazione della scena');if(prepare)await prepare();await stage(95,'Preparazione grafica');let compilePending=false;
 if(mode==='cel'){
   // Upload only visible resources on demand. Share resized static maps across clones.
   const seen=new Set(),small=new WeakMap();
   scene.traverse(o=>{
     if(!o.material)return;
     for(const m of Array.isArray(o.material)?o.material:[o.material]){
       if(!m||seen.has(m))continue;
       seen.add(m);
       for(const t of Object.values(m)){
         if(!t?.isTexture||t.isVideoTexture||t.isRenderTargetTexture)continue;
         const img=t.image;
         if(img instanceof HTMLImageElement&&img.complete&&Math.max(img.width,img.height)>1024)small.set(img,null);
       }
     }
   });
   let batch=0;
   for(const m of seen)for(const t of Object.values(m)){
     if(!t?.isTexture||!small.has(t.image))continue;
     const img=t.image;
     let dst=small.get(img);
     if(!dst){
       const ratio=1024/Math.max(img.width,img.height);
       dst=document.createElement('canvas');
       dst.width=Math.max(1,Math.round(img.width*ratio));dst.height=Math.max(1,Math.round(img.height*ratio));
       try{dst.getContext('2d').drawImage(img,0,0,dst.width,dst.height);}catch{small.delete(img);continue;}
       small.set(img,dst);
       if(++batch%3===0)await wait(16);
     }
     t.image=dst;t.needsUpdate=true;
   }
 }else if(!quickStart)try{if(renderer.compileAsync){let compiled=false;await Promise.race([renderer.compileAsync(scene,camera).then(()=>{compiled=true;}),wait(15000)]);compilePending=!compiled;}else renderer.compile(scene,camera);}catch(e){console.warn('Preparazione grafica',e);compilePending=true;}await stage(97,'Preparazione degli ambienti');beforeWarm?.();
 await stage(99,'Primo fotogramma · La preparazione può richiedere un minuto');if(mode!=='vr'&&!renderer.xr.isPresenting){try{
 const viewport=renderer.getViewport(new T.Vector4());
 try{
  if(quickStart)renderer.setViewport(0,0,96,54);
  renderer.render(scene,camera);
 }finally{if(quickStart)renderer.setViewport(viewport)}
 renderer.domElement.dataset.devlanSpawnWarmed='true';}catch(err){console.warn('DevLAN warmup',err);}}await stage(100,assetErrors?'Pronto · alcune risorse non disponibili':assetsBusy||compilePending?'Pronto · risorse residue in caricamento':'Pronto');finished=true;loadPanel.visible=false;menuScene.remove(loadPanel);loadPanel.geometry.dispose();loadPanel.material.dispose();texture.dispose();if(boot&&boot.dataset.failed!=='true')boot.hidden=true;manager.onStart=old.start;manager.onProgress=old.progress;manager.onLoad=old.load;manager.onError=old.error;}
 return {menuScene,stage,finish,renderMenu,setMenuAudio,unlock,place,enterVR,ready:()=>finished};
}
