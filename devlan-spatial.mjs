// DevLAN V257: preserve static geometry, transforms, colors and materials while allowing per-sector frustum culling.
export function sectorInstances(T,scene,geometry,material,items,{cell=12,name='static',castShadow=false,receiveShadow=false,force=false,budget}={}){
 const group=new Map(),triangles=Math.floor((geometry.index?.count||geometry.attributes.position.count)/3);
 const split=force||(items.length>=12&&items.length*triangles>=3500);
 for(const item of items){
   const el=item.matrix.elements,key=split?Math.floor(el[12]/cell)+','+Math.floor(el[14]/cell):'all';
   let list=group.get(key);if(!list)group.set(key,list=[]);list.push(item);
 }
 const result=[];
 for(const [key,list] of group){
   const m=new T.InstancedMesh(geometry,material,list.length);
   m.name='DevLAN '+name+' '+key;m.castShadow=castShadow;m.receiveShadow=receiveShadow;
   for(let i=0;i<list.length;i++){m.setMatrixAt(i,list[i].matrix);if(list[i].color)m.setColorAt(i,list[i].color);}
   m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
   m.computeBoundingSphere();m.computeBoundingBox();scene.add(m);result.push(m);
   if(budget){budget.batches++;budget.instances+=list.length;}
 }
 return result;
}
const forestPositions=new WeakMap();
export function updateForestLOD(T,entries,rig){
 for(const {mesh,near,far} of entries){
   let pos=forestPositions.get(mesh);if(!pos){pos=new T.Vector3();forestPositions.set(mesh,pos);}
   pos.copy(mesh.boundingSphere.center);mesh.localToWorld(pos);
   const distance=pos.distanceTo(rig.position)-mesh.boundingSphere.radius;
   const next=distance>25?far:distance<20?near:mesh.geometry;
   if(next!==mesh.geometry){mesh.geometry=next;mesh.computeBoundingSphere();}
 }
}

// Solid rear wall of the caretaker house. A convex box projects entirely
// onto the opaque wall only when both its near and far rectangles fit.
export function behindRearWall(eye,box){
 if(eye.z<=13.25||box.max.z>=12.8||box.min.z>box.max.z)return false;
 for(let i=0;i<2;i++){
  const z=i?box.max.z:box.min.z,t=(eye.z-13)/(eye.z-z);
  if(eye.x+(box.min.x-eye.x)*t<33.2||eye.x+(box.max.x-eye.x)*t>46.8||
     eye.y+(box.min.y-eye.y)*t<.2||eye.y+(box.max.y-eye.y)*t>5.8)return false;
 }
 return true;
}
export function rearWallPass(T,scene,camera,renderer){
 const hidden=[],eye=new T.Vector3(),box=new T.Box3();
 const previous=scene.onBeforeRender;
 let enabled=false;
 function test(o){
  if(!o.isMesh||o.isSkinnedMesh||o.children.length||o.morphTargetInfluences||!o.frustumCulled)return;
  const source=o.isInstancedMesh?o:o.geometry;
  if(!source.boundingBox)source.computeBoundingBox();
  box.copy(source.boundingBox).applyMatrix4(o.matrixWorld);
  if(behindRearWall(eye,box)){hidden.push(o);o.visible=false;}
 }
 // Three.js updates world matrices before this hook. The lens, shadow and XR
 // passes must retain independent visibility.
 scene.onBeforeRender=function(...args){
  previous.apply(this,args);
  if(!enabled||args[2]!==camera||renderer.xr.isPresenting||renderer.shadowMap.needsUpdate)return;
  eye.setFromMatrixPosition(camera.matrixWorld);
  if(eye.z>13.25&&eye.z<29&&eye.x>32&&eye.x<48&&eye.y>0&&eye.y<6)scene.traverseVisible(test);
 };
 return {begin(){enabled=true},end(){enabled=false;for(const o of hidden)o.visible=true;hidden.length=0}};
}
export function batchGate(T,pivot,material){
 const groups=new Map();
 for(const child of pivot.children){
  if(!child.isMesh||child.material!==material||child.isInstancedMesh)continue;
  const g=child.geometry,key=g.type+JSON.stringify(g.parameters);
  if(!['BoxGeometry','ConeGeometry'].includes(g.type))continue;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(child);
 }
 for(const list of groups.values()){
  if(list.length<2)continue;
  const batch=new T.InstancedMesh(list[0].geometry,material,list.length);
  list.forEach((o,i)=>{o.updateMatrix();batch.setMatrixAt(i,o.matrix);pivot.remove(o)});
  batch.computeBoundingSphere();pivot.add(batch);
 }
}
export function sectorFlowers(T,scene,positions,colors){
 const cells=new Map(),material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88});
 for(let i=0;i<positions.length;i+=9){
  const key=Math.floor(positions[i]/12)+','+Math.floor(positions[i+2]/12);
  if(!cells.has(key))cells.set(key,{p:[],c:[]});
  const {p,c}=cells.get(key);
  for(let j=i;j<i+9;j++){p.push(positions[j]);c.push(colors[j]);}
 }
 for(const [key,{p,c}] of cells){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
  geo.computeVertexNormals();geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,material);mesh.name='Fiori '+key;scene.add(mesh);
 }
}
