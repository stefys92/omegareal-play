// DevLAN V256: keep the headset's framebuffer sharp; tune only supported foveation at runtime.
export const VR_PROFILES = Object.freeze({
  standard: {scale:1, foveation:.25, min:.15, max:.70},
  detail: {scale:1.10, foveation:0, min:0, max:.25},
  performance: {scale:.88, foveation:.50, min:.35, max:.85}
});
export function createXRQuality(renderer) {
  let profile=VR_PROFILES.standard, foveation=profile.foveation, elapsed=0, samples=0, slow=0, fast=0;
  let active=false, target=72;
  function set(value){
    const next=Math.max(profile.min,Math.min(profile.max,value));
    foveation=next;
    renderer.xr.setFoveation(next);
    renderer.domElement.dataset.devlanFoveation=next.toFixed(2);
  }
  function reset(){elapsed=samples=slow=fast=0;}
  function configure(name){
    profile=VR_PROFILES[name]||VR_PROFILES.standard;
    // Keep user-selected detail/performance settings intact.
    if(name==='standard' && /Quest 3\b/i.test(globalThis.navigator?.userAgent || '')){
      profile={...profile, foveation:.20, min:.10, max:.60};
    }
    if(!renderer.xr.isPresenting) renderer.xr.setFramebufferScaleFactor(profile.scale);
    renderer.domElement.dataset.devlanXRScale=String(profile.scale);
    reset();set(profile.foveation);
  }
  renderer.xr.addEventListener('sessionstart',()=>{active=true;const session=renderer.xr.getSession();if(/Quest/i.test(navigator.userAgent)&&session?.supportedFrameRates?.includes(72)&&session.updateTargetFrameRate)session.updateTargetFrameRate(72).catch(console.warn);target=renderer.xr.getSession()?.frameRate||72;reset();set(profile.foveation);});
  renderer.xr.addEventListener('sessionend',()=>{active=false;reset();});
  return {configure, update(delta){
    if(!active||!Number.isFinite(delta)||delta<=0||delta>.2)return;
    target=renderer.xr.getSession()?.frameRate||target;
    elapsed+=delta;samples++;
    if(elapsed<1.6)return;
    const avg=elapsed/samples, budget=1/target;
    slow=avg>budget*1.22?slow+1:0;
    fast=avg<budget*1.08?fast+1:0;
    if(slow>=2){set(foveation+.10);slow=fast=0;}
    else if(fast>=4){set(foveation-.05);slow=fast=0;}
    elapsed=samples=0;
  },status(){return {foveation, targetHz:target, scale:profile.scale};}};
}
// Preserve hand-authored maps and lighting bakes; improve only regular mipmapped surface textures.
export function tuneVRTextures(T,scene,renderer,maxAnisotropy=8){
  const limit=Math.min(maxAnisotropy,renderer.capabilities.getMaxAnisotropy());
  const seen=new Set();let changed=0;
  const keys=['map','normalMap','roughnessMap','metalnessMap','aoMap','bumpMap','emissiveMap'];
  scene.traverse(o=>{
    if(!o.isMesh||!o.material)return;
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
      if(!m)continue;
      for(const key of keys){
        const t=m[key];
        if(!t?.isTexture||seen.has(t)||t.isDataTexture||t.isData3DTexture||t.isVideoTexture||t.isCompressedTexture||t.isRenderTargetTexture||t.isCubeTexture||!t.generateMipmaps)continue;
        seen.add(t);
        const aniso=Math.max(t.anisotropy||1,Math.min(limit,key==='map'?8:4));
        if(t.minFilter!==T.LinearMipmapLinearFilter||t.magFilter!==T.LinearFilter||t.anisotropy!==aniso){
          t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=aniso;t.needsUpdate=true;changed++;
        }
      }
    }
  });
  return changed;
}
