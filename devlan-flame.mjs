export function makeFlameMaterial(T, clock, height, core = false) {
  const material = new T.MeshBasicMaterial({transparent:true, depthWrite:false});
  material.onBeforeCompile = shader => {
    shader.uniforms.flameTime = clock;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `
      #include <common>
      uniform float flameTime;
      varying float flameY;
      varying float flamePhase;
      varying vec3 flamePosition;
    `).replace('#include <begin_vertex>', `
      #include <begin_vertex>
      flameY = clamp(position.y / ${height.toFixed(3)}, 0.0, 1.0);
      float seed = 0.0;
      #ifdef USE_INSTANCING
        seed = dot(instanceMatrix[3].xz, vec2(3.1,4.7));
      #else
        seed = dot(modelMatrix[3].xyz, vec3(7.1,3.8,4.7));
      #endif
      flamePhase = seed;
      float t = flameTime * 6.0 + seed;
      float y = flameY;
      float bend = sin(t + y*3.0)*0.10 + sin(t*1.73-y*5.0)*0.045;
      transformed.x += ${height.toFixed(3)} * y*y*bend;
      transformed.z += ${height.toFixed(3)} * y*y*0.075*cos(t*1.37+y*4.0);
      transformed.y *= 1.0 + y*(0.09*sin(t*1.3)+0.05*cos(t*2.7));
      flamePosition = position / ${height.toFixed(3)};
    `);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `
      #include <common>
      uniform float flameTime;
      varying float flameY;
      varying float flamePhase;
      varying vec3 flamePosition;
    `).replace('#include <opaque_fragment>', `
      float y = flameY;
      float t = flameTime*6.0 + flamePhase;
      float flow = sin(flamePosition.x*23.0 + flamePosition.z*17.0 + y*18.0 - t*1.4);
      float fine = sin(flamePosition.z*39.0-y*32.0+t*2.1);
      float heat = clamp(y + (flow*0.055+fine*0.025)*smoothstep(0.06,0.3,y),0.0,1.0);
      vec3 hot = mix(vec3(0.12,0.22,0.65),vec3(1.0,0.91,0.64),smoothstep(0.015,0.13,y));
      hot = mix(hot,vec3(1.0,0.39,0.055),smoothstep(0.18,0.68,heat));
      hot = mix(hot,vec3(0.65,0.075,0.008),smoothstep(0.64,1.0,heat));
      outgoingLight = hot * ${core ? '1.18' : '1.0'};
      float envelope = smoothstep(0.0,0.045,y)*(1.0-smoothstep(0.55,1.0,heat));
      diffuseColor.a *= envelope * ${core ? '0.92' : '0.78'} * (0.90+0.10*flow);
      #include <opaque_fragment>
    `);
  };
  material.customProgramCacheKey = () => `flame-v195-${height}-${core}`;
  return material;
}
