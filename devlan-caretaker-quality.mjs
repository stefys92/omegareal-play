import {applyMaterialRelief} from './devlan-relief.mjs?v=259';
// DevLAN caretaker close-up profile: shared immutable texture channels and metric UVs.
const textures=new Map();
const pbrNames=new Set(['muro_scrostato','intonaco_umido','pietra_muschio','legno_vecchio','pavimento_usurato','legno_porta_verticale','metallo_arrugginito','lino_trama_v8','tessuto_polveroso','velluto_damasco_v9','sedile_pelle','tappeto_damasco_v10','tegole_v8']);
const pbrDir='assets/devlan-materials/';
export function loadCaretakerTexture(T,url,callback,anisotropy=8,{data=false,clamp=false}={}){
 const address=new URL(url,import.meta.url);address.searchParams.set('v',/(sedile_pelle|lino_trama_v8)-(normal|rough)/.test(url)?'335':'108');
 const key=`${address.href}:${data}:${clamp}`;let entry=textures.get(key);
 if(entry){entry.texture.anisotropy=Math.max(entry.texture.anisotropy,anisotropy);if(entry.ready)callback(entry.result);else entry.callbacks.push(callback);return entry.texture;}
 entry={ready:false,callbacks:[callback],texture:null,result:null};textures.set(key,entry);
 const done=t=>{entry.ready=true;entry.result=t;for(const cb of entry.callbacks)cb(t);entry.callbacks.length=0;};
 entry.texture=new T.TextureLoader().load(address.href,t=>done(t),undefined,()=>{console.warn('DevLAN: texture custode non caricata',url);done(null);textures.delete(key);});
 const t=entry.texture;t.colorSpace=data?T.NoColorSpace:T.SRGBColorSpace;t.wrapS=t.wrapT=clamp?T.ClampToEdgeWrapping:T.RepeatWrapping;t.anisotropy=anisotropy;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;
 return t;
}
// Close detail is normal-only and uses one shared small texture; no extra mesh or draw call.
export function applyCaretakerSurface(T,material,{strength=.018,bump=.008,variation=0,relief=true,micro=null,microScale=18,microScaleY=microScale,microStrength=.28,heightChannel,facadeDamp=false}={}){
 if(!material.map)return;
 material.bumpMap=material.normalMap?null:bump>0?material.map:null;material.bumpScale=bump;
 if(relief)applyMaterialRelief(material,{strength,chunks:T.ShaderChunk,heightChannel});
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
 if(variation>0||micro||facadeDamp){
  material.onBeforeCompile=function(shader,renderer){previous.call(this,shader,renderer);
   if(variation>0||facadeDamp)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    #ifdef USE_MAP
      vec2 dlUv=vMapUv;
      float dlWear=sin(dlUv.x*.79+sin(dlUv.y*.41))*sin(dlUv.y*.93+dlUv.x*.23);
      float dlPatch=sin(dlUv.x*1.31+dlUv.y*1.19)*.25;
      diffuseColor.rgb*=1.0+${variation.toFixed(3)}*(dlWear+dlPatch);
      ${facadeDamp ? `float dlDampTop = .41 + .18*sin(dlUv.x*1.72) + .09*sin(dlUv.x*5.13);
      float dlDamp = (1.0-smoothstep(dlDampTop-.13,dlDampTop+.24,dlUv.y)) * (.63+.22*sin(dlUv.x*2.39+dlUv.y*7.0));
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(.62,.70,.50), dlDamp);` : ''}
    #endif`);
   if(micro){shader.uniforms.devlanMicroNormal={value:micro};shader.fragmentShader='uniform sampler2D devlanMicroNormal;\n'+shader.fragmentShader;
    const token='mapN.xy *= normalScale;';
    const patch=`${token}
      vec2 dlMicroUv=vNormalMapUv*vec2(${microScale.toFixed(2)},${microScaleY.toFixed(2)});
      vec2 dlMicroDx=dFdx(dlMicroUv),dlMicroDy=dFdy(dlMicroUv);
      float dlMicroFade=(1.0-smoothstep(0.7,2.4,length(vViewPosition)))*(1.0-smoothstep(.04,.18,max(length(dlMicroDx),length(dlMicroDy))));
      if(dlMicroFade>0.0){vec3 dlMicroN=textureGrad(devlanMicroNormal,dlMicroUv,dlMicroDx,dlMicroDy).xyz*2.0-1.0;
        mapN.xy+=dlMicroN.xy*(${microStrength.toFixed(3)}*dlMicroFade);}
      mapN=normalize(mapN);`;
    if(shader.fragmentShader.includes('#include <normal_fragment_maps>'))shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps);
    shader.fragmentShader=shader.fragmentShader.replace(token,patch);
   }
  };
  material.customProgramCacheKey=()=>`${key}:custode-v11-${variation}-${Boolean(micro)}-${microScale}-${microScaleY}-${microStrength}-${facadeDamp}`;
 }
 material.needsUpdate=true;
}
export function createCaretakerFacadeMaterial(T,anisotropy,ivyContact){
 const material=new T.MeshStandardMaterial({roughness:1,metalness:0,visible:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const folder=pbrDir+'caretaker-facade/';
 const read=(file,data)=>new Promise(resolve=>loadCaretakerTexture(T,file,resolve,anisotropy,{data}));
 Promise.all([
  read(folder+'colore-alpha-altezza.png',false),read(folder+'normale.jpg',true),read(folder+'orm.jpg',true),
  read(folder+'intonaco-minerale-colore-altezza.png',false),read(folder+'intonaco-minerale-normale.png',true),
  read(folder+'intonaco-minerale-orm.png',true),
 ]).then(([color,normal,orm,plaster,plasterNormal,plasterOrm])=>{
  if(!color||!normal||!orm)return;
  material.map=color;
  material.normalMap=normal;
  material.normalScale.set(.9,.9);
  material.roughnessMap=orm;
  material.aoMap=orm;
  material.aoMapIntensity=.55;
  applyCaretakerSurface(T,material,{strength:.026,bump:0,variation:.08,heightChannel:'alpha',facadeDamp:true});
  if(plaster&&plasterNormal&&plasterOrm){
   const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
   material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    Object.assign(shader.uniforms,{
     dlFacadePlaster:{value:plaster},dlFacadePlasterNormal:{value:plasterNormal},dlFacadeIvyContact:{value:ivyContact},
     dlFacadePlasterOrm:{value:plasterOrm},
    });
    shader.fragmentShader=`uniform sampler2D dlFacadePlaster;
    uniform sampler2D dlFacadePlasterNormal;
    uniform sampler2D dlFacadeIvyContact;
    uniform sampler2D dlFacadePlasterOrm;
    float dlFacadeHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float dlFacadeNoise(vec2 p){
     vec2 cell=floor(p),f=fract(p);
     f=f*f*(3.0-2.0*f);
     return mix(mix(dlFacadeHash(cell),dlFacadeHash(cell+vec2(1,0)),f.x),
                mix(dlFacadeHash(cell+vec2(0,1)),dlFacadeHash(cell+vec2(1,1)),f.x),f.y);
    }
    `+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <alphamap_fragment>',`
     vec2 dlFacadeUv=vMapUv;
     bool dlFront=dlFacadeUv.x>58.0;
     vec2 dlWallUv=vec2(dlFacadeUv.x-(dlFront?64.0:0.0),dlFacadeUv.y);
     vec2 dlMeters=dlWallUv*1.55;
     float dlLarge=dlFacadeNoise(dlFacadeUv*vec2(.78,.93));
     float dlChips=dlFacadeNoise(dlFacadeUv*5.7);
     float dlWearField=dlLarge*.62+dlChips*.28+dlFacadeNoise(dlFacadeUv*23.0)*.10;
     float dlChipEdge=(dlFacadeNoise(dlWallUv*53.0)-.5)*.021;
     float dlPlasterCover=smoothstep(.466,.486,dlWearField+smoothstep(.2,2.4,dlMeters.y)*.07+dlChipEdge);
     if(dlFront){
      // Exposure centres are laid out independently from the tiling detail.
      float dlLeft=length((dlMeters-vec2(-3.23,.94))/vec2(1.02,1.52));
      float dlRight=length((dlMeters-vec2(2.42,.77))/vec2(1.13,1.48));
      float dlUpper=length((dlMeters-vec2(2.05,4.43))/vec2(1.08,.94));
      float dlEave=length((dlMeters-vec2(-2.16,5.8))/vec2(1.45,.53));
      float dlEdge=min(min(dlLeft,dlRight),min(dlUpper,dlEave));
      float dlBroken=smoothstep(.88,.996,dlEdge+(dlChips-.5)*.49+(dlWearField-.5)*.37+dlChipEdge*3.0);
      float dlWearIsland=dlFacadeNoise(dlMeters*vec2(.39,.71)+vec2(4.2,9.7));
      float dlFootline=.20+.38*dlWearIsland;
      float dlFootDamage=1.0-smoothstep(dlFootline-.06,dlFootline+.10,dlMeters.y);
      dlFootDamage*=smoothstep(.42,.60,dlWearIsland+.12*(dlChips-.5));
      float dlSillEdge=length((dlMeters-vec2(4.14,.86))/vec2(.53,.37));
      float dlCornerEdge=length((dlMeters-vec2(-6.54,4.14))/vec2(.57,.72));
      float dlDetailEdge=min(dlSillEdge,dlCornerEdge);
      float dlDetailCover=smoothstep(.83,1.08,dlDetailEdge+.44*(dlChips-.5)+3.0*dlChipEdge);
      dlPlasterCover=min(dlPlasterCover,min(dlBroken,dlDetailCover));
      dlPlasterCover=min(dlPlasterCover,1.0-dlFootDamage);
     }
     vec2 dlUvDx=dFdx(dlWallUv),dlUvDy=dFdy(dlWallUv);
     float dlUvDet=dlUvDx.x*dlUvDy.y-dlUvDx.y*dlUvDy.x;
     float dlCoverDx=dFdx(dlPlasterCover),dlCoverDy=dFdy(dlPlasterCover);
     vec2 dlEdgeGradient=vec2(0.0),dlHeightOffset=vec2(0.0);
     vec3 dlPosDx=dFdx(-vViewPosition),dlPosDy=dFdy(-vViewPosition);
     vec2 dlPlasterBase=dlWallUv*1.83+vec2(.31,.17);
     vec2 dlTextureDx=dlUvDx*1.83,dlTextureDy=dlUvDy*1.83;
     vec2 dlPlasterAlt=dlWallUv*1.27+vec2(.73,.58);
     vec2 dlAltDx=dlUvDx*1.27,dlAltDy=dlUvDy*1.27;
     float dlTileBlend=smoothstep(.35,.68,dlFacadeNoise(dlFacadeUv*vec2(.92,1.21)+vec2(4.3,1.9)));
     if(abs(dlUvDet)>1e-8){
      dlEdgeGradient=vec2(dlCoverDx*dlUvDy.y-dlCoverDy*dlUvDx.y,
                          dlUvDx.x*dlCoverDy-dlUvDy.x*dlCoverDx)/dlUvDet;
      vec3 dlT=normalize(dlPosDx*dlUvDy.y-dlPosDy*dlUvDx.y)*sign(dlUvDet);
      vec3 dlB=normalize(dlPosDy*dlUvDx.x-dlPosDx*dlUvDy.x)*sign(dlUvDet);
      vec3 dlV=normalize(vViewPosition);
      float dlFacing=abs(dot(dlV,normalize(cross(dlT,dlB))));
      float dlNear=1.0-smoothstep(.008,.031,max(length(dlUvDx),length(dlUvDy)));
      vec2 dlShift=vec2(dot(dlV,dlT),dot(dlV,dlB))*(.013*dlNear/max(.48,dlFacing));
      float dlHeight=mix(textureGrad(dlFacadePlaster,dlPlasterBase,dlTextureDx,dlTextureDy).a,
                         textureGrad(dlFacadePlaster,dlPlasterAlt,dlAltDx,dlAltDy).a,dlTileBlend);
      dlHeightOffset=dlShift*(dlHeight-.5);
     }
     vec2 dlPlasterUv=dlPlasterBase+dlHeightOffset*1.83;
     vec2 dlAltUv=dlPlasterAlt+dlHeightOffset*1.27;
     float dlRunoff=dlFacadeNoise(dlFacadeUv*vec2(3.0,.62)+vec2(6.7,1.3));
     float dlFoot=1.0-smoothstep(.19,1.1+.63*dlLarge,dlMeters.y);
     float dlPatina=clamp(.08*dlLarge+.27*dlFoot+.11*smoothstep(.58,.88,dlRunoff),0.0,.75);
     float dlDustField=dlFacadeNoise(dlFacadeUv*vec2(1.37,2.1)+vec2(19.2,7.6))*.68
      +dlFacadeNoise(dlFacadeUv*vec2(7.5,4.7)+vec2(2.4,11.8))*.32;
     float dlDust=.09+.10*smoothstep(.28,.78,dlDustField);
     float dlBaseGrime=(1.0-smoothstep(.10,.30+.46*dlLarge,dlMeters.y))
      *smoothstep(.26,.70,dlDustField+.19*dlRunoff);
     dlDust+=.29*dlBaseGrime;
     if(dlFront){
      float dlEaveDust=smoothstep(5.35,5.97,dlMeters.y)*smoothstep(.26,.76,dlDustField);
      float dlSideEdge=abs(abs(dlMeters.x)-4.9);
      float dlJambEdge=min(abs(dlSideEdge-.84),abs(abs(dlMeters.x)-.84));
      float dlBelowSill=max((1.0-smoothstep(.22,.91,.9-dlMeters.y))*(1.0-smoothstep(.87,.98,dlMeters.y)),
                           (1.0-smoothstep(.27,1.22,3.88-dlMeters.y))*(1.0-smoothstep(3.84,3.97,dlMeters.y)));
      float dlStreak=dlFacadeNoise(dlWallUv*vec2(34.0,1.9)+vec2(11.25,4.0));
      float dlRainTrack=(1.0-smoothstep(.04,.31,dlJambEdge))*dlBelowSill
       *smoothstep(.38,.79,.64*dlStreak+.36*dlRunoff);
      dlDust+=.13*dlEaveDust+.18*dlRainTrack;
     }
     // Dirt collects along the material boundary and near the ground.
     float dlPlasterEdge=4.0*dlPlasterCover*(1.0-dlPlasterCover);
     dlDust+=.14*dlPlasterEdge*smoothstep(.22,.69,dlDustField);
     vec3 dlPlasterColor=mix(textureGrad(dlFacadePlaster,dlPlasterUv,dlTextureDx,dlTextureDy).rgb,
       textureGrad(dlFacadePlaster,dlAltUv,dlAltDx,dlAltDy).rgb,dlTileBlend)*.88*
      mix(vec3(1.0),vec3(.62,.67,.68),clamp(dlDust+dlPatina*.5,0.0,.78));
     float dlContact=0.0;
     if(dlFront){
      vec2 dlIvyUv=vec2(((dlFacadeUv.x-64.0)*1.55+7.0)/14.0,dlFacadeUv.y*1.55/6.0);
      dlContact=texture2D(dlFacadeIvyContact,clamp(dlIvyUv,0.0,1.0)).a;
     }
     diffuseColor.rgb=mix(diffuseColor.rgb,dlPlasterColor,dlPlasterCover)*(1.0-.33*dlContact)*(1.0-.075*dlPlasterEdge);
     #include <alphamap_fragment>`);
    shader.fragmentShader=shader.fragmentShader.replace('mapN.xy *= normalScale;',`
     vec3 dlPlasterN=mix(textureGrad(dlFacadePlasterNormal,dlPlasterUv,dlTextureDx,dlTextureDy).rgb,
       textureGrad(dlFacadePlasterNormal,dlAltUv,dlAltDx,dlAltDy).rgb,dlTileBlend)*2.0-1.0;
     dlPlasterN.xy*=1.02;
     dlPlasterN=normalize(dlPlasterN);
     mapN=normalize(mix(mapN,dlPlasterN,dlPlasterCover));
     // The rising plaster edge pushes the normal toward the exposed brick.
     vec2 dlEdgeSlope=dlEdgeGradient*.0045;
     mapN.xy-=dlEdgeSlope/max(1.0,length(dlEdgeSlope)*2.8);
     mapN=normalize(mapN);
     mapN.xy *= normalScale;`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
     float dlPlasterRough=mix(textureGrad(dlFacadePlasterOrm,dlPlasterUv,dlTextureDx,dlTextureDy).g,
       textureGrad(dlFacadePlasterOrm,dlAltUv,dlAltDx,dlAltDy).g,dlTileBlend);
     roughnessFactor=mix(roughnessFactor,dlPlasterRough,dlPlasterCover);
     #include <metalnessmap_fragment>`);
   };
   material.customProgramCacheKey=()=>key+':facade-mineral-exposure-single-parallax';
  }
  material.visible=true;
 });
 return material;
}
export function createCaretakerIvyTexture(T,anisotropy){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d');
 const base=ctx.createLinearGradient(0,0,128,100);
 base.addColorStop(0,'#556936');
 base.addColorStop(.52,'#415529');
 base.addColorStop(1,'#263b20');
 ctx.fillStyle=base;
 ctx.fillRect(0,0,128,128);
 let seed=127;
 for(let i=0;i<1300;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  ctx.fillStyle=i%3?'#a2986b24':'#131e152c';
  ctx.fillRect(seed&127,(seed>>>11)&127,1+(i%3),1);
 }
 ctx.strokeStyle='#bbc08a80';
 ctx.lineWidth=1.2;
 ctx.beginPath();
 ctx.moveTo(64,127);ctx.quadraticCurveTo(58,72,64,1);
 for(const side of [-1,1]){
  ctx.moveTo(64,121);ctx.quadraticCurveTo(64+side*22,53,64+side*52,32);
  ctx.moveTo(64,89);ctx.quadraticCurveTo(64+side*16,77,64+side*47,65);
  ctx.moveTo(62,64);ctx.quadraticCurveTo(64+side*9,48,64+side*18,31);
 }
 ctx.stroke();
 const texture=new T.CanvasTexture(canvas);
 texture.colorSpace=T.SRGBColorSpace;
 texture.anisotropy=anisotropy;
 return texture;
}
export function configureCaretakerMaterial(T,material,url,anisotropy=8,overrides={}){
 const name=url.split('/').pop().replace(/\.\w+$/,'');
 const masonry=/muro|intonaco|pietra|tegole|stone-color/.test(name),fabric=/tessuto|lino|velluto|tappeto|pelle/.test(name),label=/fiammiferi/.test(name),rug=/tappeto_damasco/.test(name);
 const masonryPbr=/^(muro_scrostato|intonaco_umido|pietra_muschio)$/.test(name);
 const profile={strength:masonry?.010:fabric?.004:.010,bump:masonry?.012:.006,variation:masonry?.10:fabric?0:.05,relief:!fabric&&!label,microScale:rug?60:masonry?24:fabric?24:18,microStrength:masonry?.32:fabric?.32:.24,...overrides};
 // Printed labels must never acquire a relief from the printed letters.
 if(label){profile.relief=false;profile.bump=0;profile.variation=0;}
 const read=(path,data=false,clamp=false)=>new Promise(resolve=>loadCaretakerTexture(T,path,resolve,anisotropy,{data,clamp}));
 const existingStone=name==='stone-color';
 const maps=existingStone?['assets/devlan-materials/stone-normal.jpg','assets/devlan-materials/stone-rough.jpg']:pbrNames.has(name)?[pbrDir+name+'-normal.webp',pbrDir+name+'-rough.webp']:[];
 // Set matching maps atomically, so a new color never uses a previous material's normals.
 Promise.all([read(url,false,rug||label),...maps.map(path=>read(path,true,rug)),maps.length&&!masonryPbr?read(pbrDir+'micro-normal.webp',true):Promise.resolve(null)]).then(([color,...rest])=>{
  if(!color)return;
  const normal=maps.length?rest[0]:null,rough=maps.length?rest[1]:null,micro=maps.length?rest[2]:null;
  material.map=color;material.normalMap=normal;material.roughnessMap=rough;material.aoMap=null;material.bumpMap=null;
  if(normal)material.normalScale.set(masonry?1.05:fabric?.70:.90,masonry?1.05:fabric?.70:.90);
  if(rough)material.roughness=1;
  if(masonryPbr&&normal&&rough){
   material.normalScale.set(.9,.9);material.roughness=.98;material.metalness=0;material.bumpMap=null;
  }
  applyCaretakerSurface(T,material,{...profile,micro:normal?micro:null});
 });
 return material;
}
