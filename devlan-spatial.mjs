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
