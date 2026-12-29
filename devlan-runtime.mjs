import {pcRatio} from './devlan-pc.mjs?v=336';
const levels = [1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.6, 0.5];

export function createFrameBudget(onScale, minScale = .5) {
  const available=levels.filter(s=>s>=minScale);
  let seconds = 0, frames = 0, slow = 0, fast = 0, level = 0;
  return {
    update(delta, active) {
      if (!active) {
        seconds = frames = slow = fast = 0;
        return;
      }
      if (!Number.isFinite(delta) || delta <= 0) return;
      seconds += Math.min(delta, 0.25);
      frames++;
      if (seconds < (minScale===.5?.78:1.5)) return;
      const average = seconds / frames;
      seconds = frames = 0;
      slow = average > 0.019 ? slow + 1 : 0;
      fast = average < (minScale===.5?.01715:.015) ? fast + 1 : 0;
      const next = minScale===.5&&average>.028 ? Math.min(level+(average>.045?3:2),available.length-1) : average > 0.040 ? Math.min(level + 1, available.length - 1) : slow >= 2 ? Math.min(level + 1, available.length - 1) :
        fast >= 5 ? Math.max(level - 1, 0) : level;
      if (next === level) return;
      level = next;
      slow = fast = 0;
      onScale(available[level]);
    },
  };
}

export function attachDevLan(renderer, { maxPixelRatio, minScale = .5, ultra=false }) {
  let current=1;
  const ceiling=()=>ultra?pcRatio(innerWidth,innerHeight,devicePixelRatio,renderer.capabilities.maxTextureSize):Math.min(window.devicePixelRatio||1,maxPixelRatio);
  const applyScale = (scale) => {
    current=scale;
    const target=ceiling()*scale;
    if(renderer.getPixelRatio()!==target)renderer.setPixelRatio(target);
    renderer.domElement.dataset.pcUltra=String(ultra);
    renderer.domElement.dataset.devlanScale = String(scale);
  };
  applyScale(1);
  let budget=createFrameBudget(applyScale,ultra?.75:minScale);
  const animationTracks = new Map();
  function addAnimation(name, callback) {
    if (animationTracks.has(name)) throw new Error('Duplicate DevLAN animation: '+name);
    animationTracks.set(name, callback);
    return () => animationTracks.delete(name);
  }
  function animate(names, time, delta) {
    const dt = Math.min(0.05, Math.max(0, Number.isFinite(delta) ? delta : 0));
    for (const name of names) {
      const callback = animationTracks.get(name);
      if (callback) callback(time, dt);
    }
  }
  return {
    setUltra(on){
      ultra=on;
      budget=createFrameBudget(applyScale,ultra?.75:minScale);
      applyScale(1);
    },
    resizeDisplay(){if(ultra&&!renderer.xr.isPresenting)applyScale(current)},
    setDisplayScale:applyScale,
    addAnimation,
    animate,
    update(delta) {
      budget.update(delta, !document.hidden && !renderer.xr.isPresenting);
    },
  };
}

export function createLightBudget(T,scene,limit,{rankInterval=0}={}){
 const sources=[];scene.traverse(o=>{if(o.isPointLight)sources.push(o);});
 const pool=Array.from({length:limit},()=>{const l=new T.PointLight(0xffffff,0,1,2);l.castShadow=false;scene.add(l);return l;});
 for(const l of sources)l.visible=false;
 // Reuse positions and ranking records at headset refresh rates.
 const p=new T.Vector3(),ranked=[];
 const records=sources.map(l=>({l,position:new T.Vector3(),priority:false,score:0}));
 let lastRank=-Infinity;
 function available(light){
   if(light.intensity<=.015)return false;
   // The sources themselves are hidden because the pool renders their light.
   for(let p=light.parent;p;p=p.parent)if(!p.visible)return false;
   return true;
 }
 function order(a,b){return Number(b.priority)-Number(a.priority)||b.score-a.score;}
 return {update(camera){
   const now=performance.now();
   if(now-lastRank>=rankInterval){lastRank=now;camera.getWorldPosition(p);
   ranked.length=0;
   for(const record of records){
     const {l,position}=record;
     if(!available(l))continue;
     l.getWorldPosition(position);
     const d2=position.distanceToSquared(p);
     record.priority=l.userData.lightBudgetPriority===true;
     if(!record.priority&&l.distance>0&&d2>(l.distance+3)**2)continue;
     record.score=l.intensity/Math.max(1,d2);
     ranked.push(record);
   }
   ranked.sort(order);}
   for(let i=0;i<pool.length;i++){
     const target=pool[i],a=ranked[i];
     if(!a||!available(a.l)){target.intensity=0;continue;}
     a.l.getWorldPosition(a.position);target.position.copy(a.position);
     target.color.copy(a.l.color);
     target.distance=a.l.distance;
     target.decay=a.l.decay;
     target.intensity=a.l.intensity;
   }
 },sources: sources.length,slots:limit};
}
export function createSceneProfiler(T,renderer,scene){
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere();
 const gl=renderer.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
 let pending=null,gpuMs=null,started=false;
 const groups=new Map();
 function sample(camera){
 camera.updateMatrixWorld();frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 groups.clear();scene.traverseVisible(o=>{if(!o.isMesh||!o.geometry||!o.material)return;
 const g=o.geometry;if(o.frustumCulled){const bound=o.isInstancedMesh?o.boundingSphere:g.boundingSphere;if(!bound){if(o.isInstancedMesh)o.computeBoundingSphere();else g.computeBoundingSphere();}const s=o.isInstancedMesh?o.boundingSphere:g.boundingSphere;if(s&&!frustum.intersectsSphere(sphere.copy(s).applyMatrix4(o.matrixWorld)))return;}
 const count=o.isInstancedMesh?o.count:g.isInstancedBufferGeometry&&Number.isFinite(g.instanceCount)?g.instanceCount:1;const available=g.index?.count||g.attributes.position?.count||0;const start=g.drawRange?.start||0;const total=Math.floor(Math.max(0,Math.min(available-start,g.drawRange?.count??available))/3)*count;
 const mats=Array.isArray(o.material)?o.material:[o.material];const key=(o.name||g.name||o.parent?.name||'Mesh')+' / '+mats.map(m=>m.name||m.type+'#'+m.id).join(',');const e=groups.get(key)||{object:key,triangles:0,drawCalls:0};e.triangles+=total;e.drawCalls+=Array.isArray(o.material)?Math.max(1,g.groups.length):1;groups.set(key,e);
 });return [...groups.values()].sort((a,b)=>b.triangles-a.triangles).slice(0,20);
 }
 return {sample,begin(){if(!ext||pending||started)return;try{pending=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,pending);started=true;}catch{pending=null;}},end(){if(started){gl.endQuery(ext.TIME_ELAPSED_EXT);started=false;}},poll(){if(pending&&!started&&gl.getQueryParameter(pending,gl.QUERY_RESULT_AVAILABLE)){if(!gl.getParameter(ext.GPU_DISJOINT_EXT))gpuMs=gl.getQueryParameter(pending,gl.QUERY_RESULT)/1e6;gl.deleteQuery(pending);pending=null;}return gpuMs;}};
}
