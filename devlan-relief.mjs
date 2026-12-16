
const applied = new WeakSet();

export function applyMaterialRelief(material, detail) {
  if (applied.has(material) || material.userData.devlanPreserveSurface === true || !material.map || material.transparent ||
      ("transmission" in material && Number(material.transmission) > 0)) return false;

  const bump = material.bumpMap;
  const color = material.map;
  const authoredHeight = bump !== null && bump !== color;
  const sampler = authoredHeight ? "bumpMap" : "map";
  const heightUv = authoredHeight ? "vBumpMapUv" : "vMapUv";
  const alphaHeight = !authoredHeight && detail?.heightChannel === "alpha";
  const height = authoredHeight ? "sampleColor.r" : alphaHeight ? "sampleColor.a" :
    "sqrt(max(dot(sampleColor.rgb, vec3(0.2126, 0.7152, 0.0722)), 0.0))";
  const strength = detail ? detail.strength.toFixed(3) : authoredHeight ? "0.035" : material.normalMap ? "0.027" : "0.045";
  const distanceFade = detail ? " * (1.0 - smoothstep(4.0, 11.0, length(vViewPosition)))" : "";
  const previous = material.onBeforeCompile;
  const cacheKey = material.customProgramCacheKey();

  material.onBeforeCompile = function (shader, renderer) {
    previous.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <map_fragment>", `
        vec3 devlanBaseColor = diffuseColor.rgb;
        #include <map_fragment>
        vec2 devlanColorOffset = vec2(0.0);
        #if defined( USE_MAP ) && ${authoredHeight ? "defined( USE_BUMPMAP )" : "1"}
          vec2 uvDx = dFdx(${heightUv});
          vec2 uvDy = dFdy(${heightUv});
          vec2 colorDx = dFdx(vMapUv);
          vec2 colorDy = dFdy(vMapUv);
          vec3 posDx = dFdx(-vViewPosition);
          vec3 posDy = dFdy(-vViewPosition);
          float uvDet = uvDx.x * uvDy.y - uvDx.y * uvDy.x;
          float footprint = max(length(uvDx), length(uvDy));
          float fade = (1.0 - smoothstep(0.012, 0.042, footprint))${distanceFade};
          if (fade > 0.0 && abs(uvDet) > 1e-10) {
            vec3 t = normalize(posDx * uvDy.y - posDy * uvDx.y) * sign(uvDet);
            vec3 b = normalize(posDy * uvDx.x - posDx * uvDy.x) * sign(uvDet);
            vec3 viewDir = normalize(vViewPosition);
            float facing = abs(dot(viewDir, normalize(cross(t, b))));
            vec2 shift = vec2(dot(viewDir, t), dot(viewDir, b)) * (${strength} * fade / max(0.50, facing));
            vec4 sampleColor = textureGrad(${sampler}, ${heightUv}, uvDx, uvDy);
            float baseHeight = ${height};
            sampleColor = textureGrad(${sampler}, ${heightUv} + shift * (baseHeight - 0.5), uvDx, uvDy);
            float refinedHeight = ${height};
            vec2 offset = shift * (refinedHeight - 0.5);
            // Convert the height offset through screen space when the two UV sets differ.
            vec2 colorOffset = (colorDx * (offset.x * uvDy.y - offset.y * uvDy.x) +
              colorDy * (uvDx.x * offset.y - uvDx.y * offset.x)) / uvDet;
            devlanColorOffset = colorOffset;
            vec3 reliefColor = textureGrad(map, vMapUv + colorOffset, colorDx, colorDy).rgb;
            #ifdef DECODE_VIDEO_TEXTURE
              reliefColor = sRGBTransferEOTF(vec4(reliefColor, 1.0)).rgb;
            #endif
            float cavity = smoothstep(0.015, 0.15, baseHeight - refinedHeight);
            diffuseColor.rgb = devlanBaseColor * reliefColor * (1.0 - 0.15 * fade * cavity);
          }
        #endif
      `);
    // The cemetery maps in this profile share the color map's UV transform.
    if (detail) {
      for (const [chunk, uv] of [
        ["normal_fragment_maps", "vNormalMapUv"],
        ["roughnessmap_fragment", "vRoughnessMapUv"],
        ["emissivemap_fragment", "vEmissiveMapUv"],
      ]) {
        shader.fragmentShader = shader.fragmentShader.replace(
          `#include <${chunk}>`,
          detail.chunks[chunk].replaceAll(uv, `(${uv} + devlanColorOffset)`),
        );
      }
    }
  };
  material.customProgramCacheKey = () => `${cacheKey}:devlan-relief-${sampler}-${alphaHeight}-${strength}-${Boolean(detail)}`;
  material.needsUpdate = true;
  applied.add(material);
  return true;
}
