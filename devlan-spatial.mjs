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
const forestPositions=new WeakMap(),forestThresholds=new WeakMap();
export function updateForestLOD(T,entries,rig,pressure=false,time=performance.now()){
 for(const {mesh,near,far} of entries){
   let pos=forestPositions.get(mesh);if(!pos){pos=new T.Vector3();forestPositions.set(mesh,pos);}
   pos.copy(mesh.boundingSphere.center);mesh.localToWorld(pos);
   const distance=mesh.name.indexOf('vasi')<0?Math.hypot(pos.x-rig.position.x,pos.z-rig.position.z)-Math.min(5,mesh.boundingSphere.radius):pos.distanceTo(rig.position)-mesh.boundingSphere.radius;
   // Ease quality changes. Offset each sector so adjacent groups do not pop together.
   const target=pressure?12:17;
   let lod=forestThresholds.get(mesh);
   if(!lod){lod={radius:target,time,offset:.85*Math.sin(pos.x*3.47+pos.z*7.31)};forestThresholds.set(mesh,lod)}
   const step=Math.min(.55,Math.max(0,time-lod.time)*.003);
   lod.time=time;lod.radius+=Math.max(-step,Math.min(step,target-lod.radius));
   const range=lod.radius+lod.offset;
   const next=distance>range?far:distance<range-3?near:mesh.geometry;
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
// Project only objects fully separated from the opaque plane. Keep margins
// around windows, door jambs and roofline. xWall swaps x and z.
export function coveredByPlane(eye,box,xWall,plane,left,right,low,high){
 const d=xWall?'x':'z',u=xWall?'z':'x';
 const delta=eye[d]-plane;
 if(Math.abs(delta)<.25||(delta>0?box.max[d]>plane-.2:box.min[d]<plane+.2))return false;
 for(let i=0;i<2;i++){
  const t=delta/(eye[d]-(i?box.max[d]:box.min[d]));
  if(eye[u]+(box.min[u]-eye[u])*t<left||eye[u]+(box.max[u]-eye[u])*t>right||
     eye.y+(box.min.y-eye.y)*t<low||eye.y+(box.max.y-eye.y)*t>high)return false;
 }
 return true;
}
// Exclude the open stairwell, the observation slit and all above-ground views.
export function enclosedTunnel(eye,below){
 return below&&eye.y < -1.3&&eye.z < 8&&eye.x > 7;
}
export function rearWallPass(T,scene,camera,renderer,entranceClosed=()=>false,underground=()=>false,outdoorMode=false){
 const cache=new WeakMap();
 let closed=false,tunnel=false,coach=false;
 const frustum=new T.Frustum(),vp=new T.Matrix4();
 function coachCull(b){
  const dx=Math.max(0,b.min.x-eye.x,eye.x-b.max.x),dz=Math.max(0,b.min.z-eye.z,eye.z-b.max.z);
  const d2=dx*dx+dz*dz;
  if(d2<9)return false;
  const size=Math.max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z);
  // Mobile coach view: omit distant details behind the mist, keep large silhouettes.
  if(d2>27*27||d2>17*17&&size<7||d2>11*11&&size<1.6)return true;
  if(b.min.y>2.65&&b.max.y<8&&d2<100)return false;
  return b.max.y<1.1&&d2>14*14;
 }
 function blocked(bounds){
  if(tunnel)return bounds.min.y>-.15;
  if(behindRearWall(eye,bounds))return true;
  if(eye.x>29.3&&bounds.max.x<28.75&&(
   coveredByPlane(eye,bounds,true,29,5.2,31.9,.02,1.67)||
   coveredByPlane(eye,bounds,true,29,-31.9,2.4,.02,1.67)))return true;
  if(coveredByPlane(eye,bounds,true,33,13.18,20.82,.15,5.85)||
     coveredByPlane(eye,bounds,true,47,13.18,20.82,.15,5.85))return true;
  if(eye.z>21.25||eye.z<20.75){
   if(closed&&coveredByPlane(eye,bounds,false,21,36.03,43.97,.16,2.18))return true;
   if(coveredByPlane(eye,bounds,false,21,36.03,38.85,.16,5.85)||
      coveredByPlane(eye,bounds,false,21,41.15,43.97,.16,5.85))return true;
  }
  return false;
 }
 const hidden=[],eye=new T.Vector3();
 const previous=scene.onBeforeRender;
 let enabled=false,exterior=false;
 function test(o){
  if(!o.isMesh||o.isSkinnedMesh||o.children.length||o.morphTargetInfluences||!o.frustumCulled)return;
  if(o.material?.isShaderMaterial||o.isBatchedMesh)return;
  const source=o.isInstancedMesh?o:o.geometry;
  const version=o.instanceMatrix?.version??0;
  let c=cache.get(o);
  if(!c){
   c={world:new T.Matrix4(),bounds:new T.Box3(),eye:new T.Vector3(),geometry:null};
   cache.set(o,c);
  }
  const moved=c.geometry!==o.geometry||c.version!==version||!c.world.equals(o.matrixWorld);
  if(moved){
   if(!source.boundingBox||o.isInstancedMesh)source.computeBoundingBox();
   c.bounds.copy(source.boundingBox).applyMatrix4(o.matrixWorld);
   c.world.copy(o.matrixWorld);c.version=version;c.geometry=o.geometry;
  }
  if(moved)c.geometryDirty=true;
  if(exterior){
   const b=c.bounds;
   // The solid partitions and stair landing also occlude small furnishings
   // through the front windows when the camera is on the long outside lane.
   if(eye.z>27&&eye.y<2.1&&b.min.z>13.01&&b.max.z<20.98&&b.min.x>33.1&&b.max.x<46.9&&(
       coveredByPlane(eye,b,true,42.65,13.07,19.61,.14,2.94)||
       coveredByPlane(eye,b,false,21,35.99,38.78,.11,5.91)||
       coveredByPlane(eye,b,false,21,41.22,43.97,.11,5.91)||
       coveredByPlane(eye,b,false,21,44.08,45.68,.13,.98)||
       coveredByPlane(eye,b,false,21,33.2,46.8,2.43,3.8)
   )){hidden.push(o);o.visible=false;return}
   if(!frustum.intersectsBox(b)){hidden.push(o);o.visible=false;return}
   if(o.material?.fog===true&&!o.material.transparent&&o.material.emissiveIntensity<=1){
    // Retain every silhouette. In dense exterior fog skip sub-pixel fittings,
    // including the baked wood and brass materials used on distant buildings.
    const d=b.distanceToPoint(eye);
    const size=Math.max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z);
    const range=(size<.32?14:size<1.1?21:size<3?26:37)*(scene.fog?.density<.05?1.27:1);
    if(d>range){hidden.push(o);o.visible=false;return}
   }
  }
  if(c.geometryDirty||!c.eye.equals(eye)||closed!==c.closed||tunnel!==c.tunnel){
   c.geometryDirty=false;c.eye.copy(eye);c.closed=closed;c.tunnel=tunnel;c.skip=blocked(c.bounds);
  }
  if(c.skip||(coach&&(!frustum.intersectsBox(c.bounds)||coachCull(c.bounds)))){hidden.push(o);o.visible=false;}
 }
 // Three.js updates world matrices before this hook. The lens, shadow and XR
 // passes must retain independent visibility.
 scene.onBeforeRender=function(...args){
  previous.apply(this,args);
  if(!enabled||args[2]!==camera||renderer.xr.isPresenting||renderer.shadowMap.needsUpdate)return;
  eye.setFromMatrixPosition(camera.matrixWorld);closed=entranceClosed();tunnel=enclosedTunnel(eye,underground());
  const inMill=eye.z<.99&&eye.z>-4.18&&eye.x>41.8&&eye.x<47.7;
  exterior=outdoorMode&&!tunnel&&eye.y>0&&(scene.fog?.density>=.055||inMill);
  if(exterior)frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  if(exterior||tunnel||(eye.z>12&&eye.z<30&&eye.x>30&&eye.x<50&&eye.y>0&&eye.y<6))scene.traverseVisible(test);
 };
 return {begin(inCoach=false){coach=inCoach;if(coach)frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));enabled=true},end(){enabled=false;for(const o of hidden)o.visible=true;hidden.length=0}};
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

// Compact small, rigid ornament instances only when the player moves.
// Keep a fixed bound for the complete batch so culling never drops new entries.
export function nearbyDetails(T,mesh,range){
 const matrix=mesh.instanceMatrix.array.slice(),colors=mesh.instanceColor?.array.slice();
 const last=new T.Vector3(Infinity,Infinity,Infinity);
 const original=mesh.count;
 return function(p){
  if(last.distanceToSquared(p)<.16)return;
  last.copy(p);
  let count=0;
  for(let i=0;i<original;i++){
   const k=i*16;
   if((matrix[k+12]-p.x)**2+(matrix[k+14]-p.z)**2>range*range)continue;
   mesh.instanceMatrix.array.set(matrix.subarray(k,k+16),count*16);
   if(colors)mesh.instanceColor.array.set(colors.subarray(i*3,i*3+3),count*3);
   count++;
  }
  mesh.count=count;mesh.instanceMatrix.needsUpdate=true;
  if(colors)mesh.instanceColor.needsUpdate=true;
 };
}

// The interaction code keeps its original meshes, including their raycast bounds.
// Only untouched, visible inscriptions share instances in the main color pass.
export function inscriptionPass(T,scene,graves,geometry,material){
 const cells=new Map();
 for(const {p} of graves){
  const key=Math.floor(p.position.x/24)+','+Math.floor(p.position.z/24);
  if(!cells.has(key))cells.set(key,[]);
  cells.get(key).push(p);
 }
 const groups=[];
 for(const parts of cells.values()){
  const mesh=new T.InstancedMesh(geometry,material,parts.length);
  mesh.name='DevLAN · iscrizioni';mesh.visible=false;
  scene.add(mesh);groups.push({mesh,parts,active:new Uint8Array(parts.length)});
 }
 return {
  begin(){
   for(const {mesh,parts,active} of groups){
    let dirty=false;
    for(let i=0;i<parts.length;i++){
     const p=parts[i],show=Number(p.visible&&p.material===material);
     if(active[i]!==show){dirty=true;active[i]=show;}
     if(show)p.visible=false;
    }
    if(dirty){
     mesh.count=0;
     for(let i=0;i<parts.length;i++)if(active[i]){
      parts[i].updateMatrix();mesh.setMatrixAt(mesh.count++,parts[i].matrix);
     }
     mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
    }
    mesh.visible=mesh.count>0&&active.includes(1);
   }
  },
  end(){
   for(const {mesh,parts,active} of groups){
    mesh.visible=false;
    for(let i=0;i<parts.length;i++)if(active[i])parts[i].visible=true;
   }
  }
 };
}
