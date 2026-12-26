import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {loadCaretakerTexture} from './devlan-caretaker-quality.mjs?v=259';
let promise;
export function boltCutters(T){if(!promise)promise=new GLTFLoader().loadAsync('assets/models/Meshy_AI_Rusty_bolt_cutters_20260430_texture.glb').then(g=>{const model=g.scene;model.updateMatrixWorld(true);const size=new T.Box3().setFromObject(model).getSize(new T.Vector3());const pivot=new T.Group();pivot.add(model);if(size.y>size.x&&size.y>size.z)pivot.rotation.z=Math.PI/2;const aligned=new T.Group();aligned.add(pivot);aligned.updateMatrixWorld(true);let b=new T.Box3().setFromObject(aligned);let d=b.getSize(new T.Vector3());if(d.y>d.x||d.y>d.z&&d.y>d.x*.45){aligned.rotation.x=Math.PI/2;aligned.updateMatrixWorld(true);b=new T.Box3().setFromObject(aligned);d=b.getSize(new T.Vector3());}const centered=new T.Group();centered.add(aligned);aligned.position.sub(b.getCenter(new T.Vector3()));centered.scale.setScalar(1/Math.max(d.x,d.y,d.z));return centered;});return promise.then(g=>g.clone(true));}
export function matchbox(T){
  const g=new T.Group(),paper=new T.MeshStandardMaterial({color:0xb99769,roughness:.92});
  const tex=name=>new T.MeshStandardMaterial({
    map:loadCaretakerTexture(T,'assets/devlan-materials/'+name+'.webp',()=>{},2,{clamp:true}),
    roughness:.9
  });
  const top=tex('fiammiferi_etichetta'),strike=tex('fiammiferi_zigrino');
  g.add(new T.Mesh(new T.BoxGeometry(.17,.045,.105),[paper,paper,top,paper,strike,strike]));
  return g;
}
