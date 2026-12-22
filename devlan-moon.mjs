const projection=[-0.004778852869694403,0.005921158023816661,0.0022596816507501286,0,-4.6259292692714865e-19,0.005514078409679264,-0.003615490641200206,0,0.006826932670992005,0.004144810616671662,0.00158177715552509,0,0.5457404488956464,0.4196942943019865,0.48056532988858763,1];
// Fixed light-space depth atlas. The two high bytes match Three r170 RGBADepthPacking.
// No shadow camera, depth pass or refresh is needed at runtime.
export async function decodeMoon(size,encoded){
 const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 const src=new Uint8Array(await new Response(stream).arrayBuffer());
 if(src.length!==2*size*size)throw Error('DevLAN: dimensione mappa ombre errata');
 // RG8 supplies the upper 16 bits. The omitted channels are below the bias.
 return src;
}
export async function installMoonBake(T,renderer,moon,scene,mode,fast){
 const compact=mode!=='pc'||fast||renderer.capabilities.maxTextureSize<3072;
 const manager=renderer.shadowMap,shadow=moon.shadow;
 manager.enabled=manager.autoUpdate=manager.needsUpdate=false;
 moon.castShadow=shadow.autoUpdate=shadow.needsUpdate=false;
 for(const n of compact?[1536]:[3072,1536]){
  if(n>renderer.capabilities.maxTextureSize)continue;
  try{
   const module=n===3072?await import('./devlan-moon-3072.mjs?v=262'):await import('./devlan-moon-1536.mjs?v=262');
   const pixels=await decodeMoon(n,module.default);
   const texture=new T.DataTexture(pixels,n,n,T.RGFormat,T.UnsignedByteType);
   texture.name='DevLAN · Luna baked '+n;texture.needsUpdate=true;
   texture.minFilter=texture.magFilter=T.NearestFilter;texture.generateMipmaps=false;
   shadow.matrix.fromArray(projection);
   shadow.mapSize.set(n,n);shadow.bias=-.00015;shadow.normalBias=n===3072?.045:.085;
   shadow.map={texture,dispose(){texture.dispose()}};
   // castShadow registers the sampler with Three. Both update flags remain
   // disabled, so WebGLShadowMap returns before binding a render target.
   moon.castShadow=true;
   const soft=!compact&&new URLSearchParams(globalThis.location?.search||'').get('lightingQuality')==='high';
   manager.type=soft?T.PCFSoftShadowMap:T.BasicShadowMap;
   manager.enabled=true;
   scene.traverse(o=>{
    if(!o.isMesh||o.isSkinnedMesh||o.material?.transparent)return;
    const label=o.name||'';
    if(/^DevLAN (lapidi|house shell|upper shell|elementi antichi|· Blender )/.test(label)||o.material?.userData?.dlGround)o.receiveShadow=true;
   });
   renderer.domElement.dataset.devlanMoon='baked-'+n;
   return;
  }catch(e){console.warn('DevLAN: mappa lunare non disponibile',n,e)}
 }
 renderer.domElement.dataset.devlanMoon='unavailable';
}
