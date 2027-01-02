import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const sleeveMat = new THREE.MeshStandardMaterial({ color: "#1d1a1c", roughness: 0.92, side: THREE.DoubleSide });
/**
 * Pelle da foto macro reali, proiettate triplanari in spazio oggetto (niente cuciture UV):
 * dorso (hand-skin), palmo con creste e linee (hand-palm, lato -X del modello) e unghie
 * lucide (hand-nail) sul dorso delle punte. Rilievo dalla luminanza, senza bagliore artificiale.
 */
const loadTile = (url) => {
  const t = typeof document === "undefined" ? new THREE.Texture() : new THREE.TextureLoader().load(url);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
};
const skinTex = loadTile(new URL('./hand-skin.jpg',import.meta.url).href);
const palmTex = loadTile(new URL('./hand-palm.jpg',import.meta.url).href);
const nailTex = loadTile(new URL('./hand-nail.jpg',import.meta.url).href);
// punte delle dita in posa di bind (spazio mesh) e polso: centri unghia arretrati verso il polso
const WRIST = new THREE.Vector3(0.0391, 0.0558, 0.0092);
const NAILS = [
  [-0.0098, -0.0359, -0.0687], [0.027, -0.1136, -0.0103], [0.0304, -0.1216, 0.0165],
  [0.0242, -0.1078, 0.0447], [0.0174, -0.0821, 0.0611],
].map(([x, y, z]) => {
  const tip = new THREE.Vector3(x, y, z);
  return tip.clone().add(WRIST.clone().sub(tip).normalize().multiplyScalar(0.008));
});
const skinMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.86, metalness: 0, envMapIntensity: 0.12 });
skinMat.onBeforeCompile = (s) => {
  s.uniforms["skinMap"] = { value: skinTex };
  s.uniforms["palmMap"] = { value: palmTex };
  s.uniforms["nailMap"] = { value: nailTex };
  s.uniforms["nailC"] = { value: NAILS };
  s.vertexShader = s.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vSkinP;\nvarying vec3 vSkinN;")
    .replace("#include <skinning_vertex>", "#include <skinning_vertex>\nvSkinP = position; vSkinN = normal;");
  s.fragmentShader = s.fragmentShader
    .replace(
      "#include <common>",
      `#include <common>
varying vec3 vSkinP; varying vec3 vSkinN; uniform sampler2D skinMap, palmMap, nailMap; uniform vec3 nailC[5];
const float SKIN_SCALE = 28.0;
vec4 tri(sampler2D m, vec3 p, float sc){ vec3 w = pow(abs(normalize(vSkinN)), vec3(4.0)); w /= (w.x+w.y+w.z);
  return texture2D(m, p.yz*sc)*w.x + texture2D(m, p.xz*sc)*w.y + texture2D(m, p.xy*sc)*w.z; }`,
    )
    .replace(
      "#include <color_fragment>",
      `#include <color_fragment>
vec3 nN = normalize(vSkinN);
float palmK = 1.0 - smoothstep(-0.35, 0.05, nN.x);
float nailK = 0.0;
for (int i = 0; i < 5; i++) nailK = max(nailK, 1.0 - smoothstep(0.0055, 0.0075, distance(vSkinP, nailC[i])));
nailK *= smoothstep(0.1, 0.4, nN.x - (palmK*0.0));
vec4 skinS = mix(tri(skinMap, vSkinP, SKIN_SCALE), tri(palmMap, vSkinP, SKIN_SCALE*0.8), palmK);
skinS = mix(skinS, tri(nailMap, vSkinP, 90.0) * vec4(1.08,1.02,1.0,1.0), nailK);
diffuseColor.rgb *= skinS.rgb * 1.05;`,
    )
    .replace(
      "#include <roughnessmap_fragment>",
      `#include <roughnessmap_fragment>
float skinL = dot(skinS.rgb, vec3(0.299,0.587,0.114));
roughnessFactor = mix(0.86 + palmK*0.04, 0.68, nailK);`,
    )
    .replace(
      "#include <normal_fragment_maps>",
      "#include <normal_fragment_maps>",
    );
};
const CHAINS = ["index-finger", "middle-finger", "ring-finger", "pinky-finger"].map((f) => [
  `${f}-metacarpal`, `${f}-phalanx-proximal`, `${f}-phalanx-intermediate`, `${f}-phalanx-distal`, `${f}-tip`,
]);
const THUMB = ["thumb-metacarpal", "thumb-phalanx-proximal", "thumb-phalanx-distal", "thumb-tip"];
const FLEX = [1.35, 1.55, 0.95]; // angolo pieno per falange
const THUMB_FLEX = [0.35, 0.55, 0.7];
const _q = new THREE.Quaternion();
const _ax = new THREE.Vector3();
const _p = new THREE.Vector3();
const REST = new WeakMap();

/**
 * Legge dal controller Touch la posa bersaglio delle dita.
 * buttons: 0 grilletto, 1 presa, 3 stick, 4 A/X, 5 B/Y (touched = pollice appoggiato).
 */
export function fingerTargets(gp, holding, out) {
  if (!gp) {
    out.index = out.grip = holding ? 0.8 : 0.15;
    out.thumb = holding ? 0.8 : 0.3;
    return out;
  }
  const b = gp.buttons;
  const trig = b[0]?.value ?? 0;
  const squeeze = b[1]?.value ?? 0;
  // dito appoggiato sul grilletto senza premere: leggera piega naturale
  const trigTouch = b[0]?.touched ? 0.3 : 0;
  const thumbRest = !!(b[3]?.touched || b[4]?.touched || b[5]?.touched || b[3]?.pressed || b[4]?.pressed || b[5]?.pressed);
  out.index = Math.max(trig, trigTouch, holding ? 0.8 : 0.08);
  out.grip = Math.max(squeeze, holding ? 0.8 : 0.12);
  // pollice sollevato (pollice in su) se non tocca nulla; chiuso sopra il pugno se si stringe
  out.thumb = thumbRest ? 0.75 + 0.25 * Math.max(squeeze, trig) : 0.05;
  return out;
}
  const bend = (bs, flex, start, c) => {
    bs.forEach((b) => {
      const r = REST.get(b);
      if (r) {
        b.position.copy(r.p);
        b.quaternion.copy(r.q);
      }
    });
    for (let k = start; k < bs.length - 1; k++) {
      const a = (flex[k - start] ?? 0) * c;
      if (!a) continue;
      const bk = bs[k];
      if (!bk) continue;
      const pivot = _p.copy(bk.position);
      _ax.set(1, 0, 0).applyQuaternion(bk.quaternion);
      _q.setFromAxisAngle(_ax, -a); // -X locale = verso il palmo
      for (let j = k; j < bs.length; j++) {
        const bj = bs[j];
        if (!bj) continue;
        if (j > k) bj.position.sub(pivot).applyQuaternion(_q).add(pivot);
        bj.quaternion.premultiply(_q);
      }
    }
  };

async function makeHand(side){
  const root=new THREE.Group(), bones=new Map();
  root.scale.x=side==='left'?-1:1;
  const {scene}=await new GLTFLoader().loadAsync(new URL('./hand-right.glb',import.meta.url).href);
  scene.traverse(b=>{
    if(b.isBone){
      REST.set(b,{p:b.position.clone(),q:b.quaternion.clone()});
      bones.set(b.name,b);
    }
    if(b.isMesh){b.material=skinMat;b.frustumCulled=false;}
  });
  const chains=[...CHAINS,THUMB].map(names=>names.map(name=>{
    if(!bones.has(name)) throw Error('Nightlow: '+name);
    return bones.get(name);
  }));
  scene.rotation.x=Math.PI/2;
  scene.position.set(-.012,.004,0);
  const sleeve=new THREE.Mesh(new THREE.CylinderGeometry(.036,.04,.09,20,1,true),sleeveMat);
  sleeve.position.set(.024,-.004,.1);
  sleeve.rotation.x=Math.PI/2;
  root.add(scene,sleeve);
  root.visible=false;
  const targets={},values=[0,0,0,0,0];
  return {root,update(gamepad,alpha){
    fingerTargets(gamepad,false,targets);
    chains.forEach((chain,i)=>{
      const target=i===4?targets.thumb:i===0?targets.index:targets.grip;
      values[i]+=(target-values[i])*alpha;
      bend(chain,i===4?THUMB_FLEX:FLEX,i===4?0:1,values[i]);
    });
  }};
}
export async function attachHands(xr,origin){
  const [left,right]=await Promise.all(['left','right'].map(makeHand));
  origin.add(left.root,right.root);
  const hide=()=>{left.root.visible=right.root.visible=false;};
  xr.addEventListener('sessionend',hide);
  let last=0;
  return (time,frame)=>{
    hide();
    const ref=xr.getReferenceSpace();
    if(!frame||!ref||!xr.isPresenting)return;
    const alpha=1-Math.exp(-Math.max(0,time-last)*.022);
    last=time;
    for(const input of frame.session.inputSources){
      if(!input.gripSpace||input.hand)continue;
      const hand=input.handedness==='left'?left:input.handedness==='right'?right:null;
      if(!hand)continue;
      const pose=frame.getPose(input.gripSpace,ref);
      if(!pose)continue;
      hand.root.position.copy(pose.transform.position);
      hand.root.quaternion.copy(pose.transform.orientation);
      hand.root.visible=true;
      hand.update(input.gamepad,alpha);
    }
  };
}
