// Same reduced surface and UVs as the collectible. A single GPU morph target
// articulates the grips and jaws, leaving the central steel plate stationary.
export function fitCutter(T,source,material){
 const geo=source.clone(),p=geo.attributes.position,n=geo.attributes.normal;
 const shape=new Float32Array(p.count*3),norm=new Float32Array(p.count*3);
 const step=T.MathUtils.smoothstep;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),side=Math.sign(z);
  const handle=step(x,-.34,-.16),jaw=1-step(x,-.71,-.56);
  const a=side*(-.119*handle+.071*jaw),c=Math.cos(a),s=Math.sin(a);
  const dx=x+(x<-.53?.676:.304);
  shape[i*3]=(c-1)*dx-s*z;shape[i*3+2]=s*dx+(c-1)*z;
  norm[i*3]=(c-1)*n.getX(i)-s*n.getZ(i);norm[i*3+2]=s*n.getX(i)+(c-1)*n.getZ(i);
 }
 geo.morphTargetsRelative=true;
 geo.morphAttributes.position=[new T.BufferAttribute(shape,3)];
 geo.morphAttributes.normal=[new T.BufferAttribute(norm,3)];
 const mesh=new T.Mesh(geo,material);
 mesh.name='Cesoie del custode';
 mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(
  new T.Vector3(0,-1,0),new T.Vector3(0,0,-1),new T.Vector3(1,0,0)));
 const k=.48/1.899;mesh.scale.setScalar(k);mesh.position.y=-.89*k;
 mesh.frustumCulled=false;
 return mesh;
}
export function buildSparks(T,count){
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
  new T.MeshBasicMaterial({color:0xffcb71,toneMapped:false}),count);
 mesh.frustumCulled=false;mesh.visible=false;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const tmp=new T.Object3D();
 for(let i=0;i<count;i++)mesh.setColorAt(i,new T.Color(i%3===0?0xff7735:0xffedb5));
 return {mesh,tmp};
}
export function moveSparks(batch,age,size){
 const {mesh,tmp}=batch;
 mesh.visible=age>=0&&age<.34;
 if(!mesh.visible)return;
 for(let i=0;i<mesh.count;i++){
  const a=i*2.39996,u=.46+.11*(i%6),vx=Math.cos(a)*u,vy=.30+Math.sin(a)*u,vz=.22+.095*(i%5);
  tmp.position.set(vx*age*size,(vy*age-3.95*age*age)*size,vz*age*size);
  const r=size*.0055*Math.max(0,1-age/(.18+.04*(i%5)));
  tmp.scale.set(r,r*(2.1+i%3),r);
  tmp.rotation.z=-Math.atan2(vx,vy-7.9*age);
  tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);
 }
 mesh.instanceMatrix.needsUpdate=true;
}
