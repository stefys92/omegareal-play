// Nightlow · candles.tsx, logica e shader originali. Adattatore per Three.js.
import * as THREE from 'three';
function seeded(seed) {
    let a = Math.floor(seed * 1000) + 0x6d2b79f5;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
function wrapAngle(a) {
    return Math.atan2(Math.sin(a), Math.cos(a));
}
const waxCache = new Map();
/** Corpo di cera con colature e cratere sciolto in cima. */
export function candleGeometry(radius, height, seed) {
    const key = `${radius.toFixed(3)}|${height.toFixed(3)}|${seed}`;
    const cached = waxCache.get(key);
    if (cached)
        return cached;
    const rand = seeded(seed + 1);
    const points = [new THREE.Vector2(0, 0), new THREE.Vector2(radius * 1.04, 0)];
    const steps = 16;
    for (let i = 1; i <= steps; i++) {
        const y = height * (i / steps) * 0.965;
        points.push(new THREE.Vector2(radius * (1 + Math.sin(i * 1.7 + seed) * 0.012), y));
    }
    points.push(new THREE.Vector2(radius * 1.045, height - 0.004));
    points.push(new THREE.Vector2(radius * 0.9, height));
    points.push(new THREE.Vector2(radius * 0.72, height - 0.007));
    points.push(new THREE.Vector2(radius * 0.32, height - 0.012));
    points.push(new THREE.Vector2(0.0001, height - 0.013));
    const geometry = new THREE.LatheGeometry(points, 24);
    const drips = Array.from({ length: 3 + Math.floor(rand() * 3) }, () => ({
        angle: rand() * Math.PI * 2,
        width: 0.14 + rand() * 0.18,
        length: Math.min(height * 0.85, 0.03 + rand() * height * 0.55),
    }));
    const pos = geometry.attributes["position"];
    const glow = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        let y = pos.getY(i);
        const z = pos.getZ(i);
        const r = Math.hypot(x, z);
        const theta = Math.atan2(x, z);
        if (r > radius * 0.6 && y > height - 0.009) {
            y += (Math.sin(theta * 3 + seed) * 0.6 + Math.sin(theta * 7 + seed * 2.3) * 0.4) * 0.006;
        }
        let dr = 0;
        if (r > radius * 0.95) {
            const depth = height - y;
            for (const drip of drips) {
                const g = Math.exp(-((wrapAngle(theta - drip.angle) / drip.width) ** 2));
                if (depth < drip.length)
                    dr += radius * 0.13 * g * (1 - THREE.MathUtils.smoothstep(depth, drip.length * 0.7, drip.length));
                dr += radius * 0.12 * g * Math.exp(-(((depth - drip.length * 0.88) / 0.012) ** 2));
            }
        }
        const scale = r > 0.0001 ? (r + dr) / r : 1;
        pos.setXYZ(i, x * scale, y, z * scale);
        glow[i] = Math.pow(THREE.MathUtils.clamp(1 - (height - y) / 0.055, 0, 1), 1.6);
    }
    geometry.setAttribute("aGlow", new THREE.BufferAttribute(glow, 1));
    geometry.computeVertexNormals();
    waxCache.set(key, geometry);
    return geometry;
}
function waxMaterial(color) {
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0 });
    material.onBeforeCompile = (shader) => {
        shader.vertexShader = `attribute float aGlow;\nvarying float vGlow;\n${shader.vertexShader}`.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vGlow = aGlow;");
        shader.fragmentShader = `varying float vGlow;\n${shader.fragmentShader}`.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  totalEmissiveRadiance += vec3(1.0, 0.39, 0.102) * (vGlow * .83 + .23 * vGlow * vGlow);");
    };
    material.customProgramCacheKey = () => "candle-wax";
    return material;
}
export const WAX = {
    ivory: waxMaterial("#efe3c9"),
    aged: waxMaterial("#d9c49a"),
    crimson: waxMaterial("#8a1a22"),
};
/** Cera colata a terra o nei piattelli, senza bagliore interno. */
export const WAX_PUDDLE = new THREE.MeshStandardMaterial({ color: "#c9b48d", roughness: 0.34 });
const WICK_GEO = new THREE.CylinderGeometry(0.0032, 0.0026, 0.022, 5).translate(0, 0.011, 0);
const WICK_MAT = new THREE.MeshStandardMaterial({ color: "#140d0a", roughness: 1, emissive: "#ff5a1a", emissiveIntensity: 0.25 });
const COLD_WICK_MAT = new THREE.MeshStandardMaterial({ color: "#140d0a", roughness: 1 });
/* --------------------------------------------------------------- fiamma */
export const FLAME_GEO = new THREE.PlaneGeometry(0.3, 0.4).translate(0, 0.1, 0);
export const flameMaterial = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
    varying vec2 vPos;
    varying float vPhase;
    varying float vHall;
    void main() {
      vPos = position.xy;
      #ifdef USE_INSTANCING
        mat4 pose = modelMatrix * instanceMatrix;
        vec4 mv = modelViewMatrix * instanceMatrix[3];
        vec3 seed = vec3(pose[3].x,0.,pose[3].z);
      #else
        mat4 pose = modelMatrix;
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec3 seed = pose[3].xyz;
      #endif
      vec3 wp = pose[3].xyz;
      vPhase = fract(sin(dot(seed, vec3(12.9898, 78.233, 37.719))) * 43758.5453) * 6.2831;
      vec2 scale = vec2(length(pose[0].xyz), length(pose[1].xyz));
      // Expand only the hall billboards. The flame stays anchored at the wick.
      vHall = float(abs(wp.x)<10. && wp.z > -17. && wp.z < 11. && wp.y > 0. && wp.y < 10.);
      vPos = (position.xy - vec2(0.,.04)) * (1. + 1.25*vHall) + vec2(0.,.04);
      mv.xy += vPos * scale;
      gl_Position = projectionMatrix * mv;
    }
  `,
    fragmentShader: /* glsl */ `
    uniform float uTime;
    varying vec2 vPos;
    varying float vPhase;
    varying float vHall;
    void main() {
      float t = uTime;
      float p = vPhase;
      float fh = (0.088 + .037*vHall) * (1.0 + 0.08 * sin(t * 11.0 + p) + 0.05 * sin(t * 23.0 + p * 1.7) + 0.05 * sin(t * 2.7 + p * 0.5));
      float v = vPos.y / fh;
      float sway = (sin(t * 2.3 + p) * 0.0028 + sin(t * 6.7 + p * 1.3) * 0.0014 + sin(v * 7.0 - t * 12.0 + p) * 0.0011) * v * v;
      float x = vPos.x - sway;
      float wv = v < 0.32
        ? sqrt(max(0.0, 1.0 - pow((0.32 - v) / 0.32, 2.0)))
        : pow(max(0.0, 1.0 - (v - 0.32) / 0.68), 0.85);
      float u = abs(x) / (0.015 * max(wv, 0.0001));
      // smoothstep con bordi invertiti è indefinito su molte GPU mobili (NaN → schermo nero col bloom)
      float body = 1.0 - smoothstep(0.4, 1.0, u);
      float tip = 1.0 - smoothstep(0.62, 1.0, v);
      float core = (1.0 - smoothstep(0.0, 0.72, u)) * smoothstep(0.03, 0.2, v) * (1.0 - smoothstep(0.3, 0.8, v));
      float blue = body * (1.0 - smoothstep(0.02, 0.3, v));

      vec3 col = vec3(1.0, 0.33, 0.05) * body * tip * 1.5;
      col += vec3(1.0, 0.7, 0.3) * body * (1.0 - smoothstep(0.25, 0.9, u)) * tip * 1.3;
      col += vec3(1.0, 0.95, 0.84) * core * 2.6;
      col = col * (1.0 - blue * 0.65) + vec3(0.16, 0.3, 1.0) * blue * 0.55;

      vec2 c = vec2(vPos.x, vPos.y - fh * 0.42) * vec2(1.0, 0.8);
      float r = length(c);
      float halo = exp(-r * r / 0.0036) * 0.24 + exp(-r / 0.018) * 0.2;
      col += vec3(1.0, 0.52, 0.18) * halo;
      col += vec3(1.,.36,.065)*vHall*(.48*exp(-r*r/.005)+.105*exp(-r*r/.026))
           * (1.-smoothstep(.2,.3,r));

      float flicker = 0.9 + 0.1 * sin(t * 17.0 + p * 3.0) * sin(t * 5.3 + p);
      gl_FragColor = vec4(clamp(col * flicker, 0.0, 8.0), 1.0);
    }
  `,
});

export function fire(parent,x,y,z,size=1){
 const f=new THREE.Mesh(FLAME_GEO,flameMaterial);
 f.position.set(x,y,z);f.scale.setScalar(size);f.renderOrder=5;parent.add(f);return f
}
// One instanced draw per part, reusing dripped wax profiles and the Nightlow flame clock.
export function candles(parent,list){
 const bank=new THREE.Group(),pose=new THREE.Object3D();
 parent.add(bank);
 const wax=new THREE.InstancedMesh(candleGeometry(.04,.25,3),WAX.aged,list.length);
 const wicks=new THREE.InstancedMesh(WICK_GEO,WICK_MAT,list.length);
 const tips=new THREE.InstancedMesh(FLAME_GEO,flameMaterial,list.length);
 tips.renderOrder=5;bank.add(wax,wicks,tips);
 list.forEach(({x,y,z,h,r=.04},i)=>{
  pose.position.set(x,y,z);pose.scale.set(r/.04,h/.25,r/.04);pose.rotation.y=i*2.39;pose.updateMatrix();wax.setMatrixAt(i,pose.matrix);
  pose.position.y=y+h-.012;pose.scale.setScalar(1);pose.updateMatrix();wicks.setMatrixAt(i,pose.matrix);
  pose.position.y=y+h+.004;pose.scale.setScalar(1.13);pose.updateMatrix();tips.setMatrixAt(i,pose.matrix)
 });
 return {bank,tips,wax,wicks}
}
