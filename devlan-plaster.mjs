// Existing sheet carries masonry, damp and broad stains. Reuse the shed's
// pitted mineral surface for metre-scale detail, leaving bare bricks exposed.
export function layerPlaster(T,material,colour,normal){
 const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>key+'|lime-336';
 material.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer);
  const c='#include <color_fragment>',n='mapN.xy *= normalScale;';
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps);
  if(!shader.fragmentShader.includes(c)||!shader.fragmentShader.includes(n))return;
  shader.uniforms.limeColour={value:colour};
  shader.uniforms.limeNormal={value:normal};
  shader.fragmentShader='uniform sampler2D limeColour; uniform sampler2D limeNormal;\n'+shader.fragmentShader
   .replace(c,c+`
    vec2 limeP=vMapUv*vec2(18.,6.75);
    vec2 limeUV=limeP/2.1+.055*sin(limeP.yx*2.35)+.12*sin(limeP*.87);
    float limeNear=1.-smoothstep(1.7,6.,length(vViewPosition));
    float limeMask=1.-smoothstep(.043,.13,diffuseColor.r-diffuseColor.g);
    float limeDetail=limeMask*limeNear;
    vec3 limeGrain=texture2D(limeColour,limeUV).rgb;
    float limeLuma=dot(limeGrain,vec3(.30,.59,.11));
    diffuseColor.rgb*=mix(vec3(1.),vec3(1.035,1.015,.99)*clamp(.50+2.94*limeLuma,.60,1.6),limeDetail);
   `)
   .replace(n,n+`
    vec2 limeSlope=texture2D(limeNormal,limeUV).xy*2.-1.;
    mapN.xy+=limeSlope*(1.12*limeDetail);
    mapN=normalize(mapN);
   `);
 };
 material.needsUpdate=true;
}
