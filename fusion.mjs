import {quartz} from './quartz.mjs?v=323';
import {colors} from './vows.mjs?v=323';
export function purification(T,annex,ward,tell,fx,samples,lamp){
 let age=-1,previous=0,written='',root,ore,crystal,flash,cloud,particles,beam;
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function start(){
  age=0;previous=performance.now();
  root=new T.Group();annex.add(root);
  root.position.set(6.39,0,-14.79);
  const add=(g,m)=>{const a=new T.Mesh(g,m);root.add(a);return a};
  // Use the same crystal clusters as the cart and the bag. Geometry is
  // owned by the mine. Copy once for the temporary, independently disposed set.
  ore=[2,1,0].map((id,i)=>{
    const tint=[0xb32c20,0xec922e,0x337fcc][i];
    const stone=samples[id].clone(true);
    stone.position.set(0,0,0);stone.rotation.set(0,0,0);stone.scale.setScalar(1);
    const box=new T.Box3().setFromObject(stone);
    const q=new T.Group();q.add(stone);root.add(q);
    stone.position.sub(box.getCenter(new T.Vector3()));
    q.userData.size=.211/Math.max(.001,...box.getSize(new T.Vector3()).toArray());
    const m=q.userData.glow=new T.MeshStandardMaterial({color:tint,emissive:tint,flatShading:true,roughness:.33,metalness:.28});
    stone.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=m}});
    stone.visible=true;
    return q
  });
  crystal=quartz(root,.125);
  flash=lamp;
  const geo=new T.BufferGeometry(),n=336;
  particles=new T.BufferAttribute(new Float32Array(n*3),3);particles.setUsage(T.DynamicDrawUsage);
  const palette=new T.BufferAttribute(new Float32Array(n*3),3);
  for(let i=0;i<n;i++){const c=new T.Color(colors[i%7]);palette.setXYZ(i,c.r,c.g,c.b)}
  geo.setAttribute('position',particles);geo.setAttribute('color',palette);
  const c=document.createElement('canvas');c.width=c.height=64;
  const a=c.getContext('2d'),g=a.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'white');g.addColorStop(.45,'#ffffff8c');g.addColorStop(1,'#ffffff00');
  a.fillStyle=g;a.fillRect(0,0,64,64);const map=new T.CanvasTexture(c);
  cloud=new T.Points(geo,new T.PointsMaterial({map,vertexColors:true,size:.046,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));cloud.frustumCulled=false;root.add(cloud);
  beam=colors.map(color=>add(new T.TorusGeometry(.24,.004,4,48),new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:T.AdditiveBlending})));
  fx(0);tell('Il sangue dei minatori…',2.7)
 }
 function update(){
  if(!root)return;
  const now=performance.now(),dt=Math.max(0,(now-previous)/1000);previous=now;
  if(age<14.5)age+=Math.min(.5,dt);
  const t=age,wake=ease((t-1.6)/1.7),rise=ease((t-3.1)/2.3),fuse=ease((t-6.65)/2.12),blast=ease((t-8.6)/.32)*(1-ease((t-8.95)/1.07));
  ward.water.uniforms.blood.value=1.15-1.31*ease((t-8.6)/2);
  for(let i=0;i<3;i++){
   const a=i*2.0944+rise*t*2.74,r=.339*(1-fuse),o=ore[i];
   const startX=i===0?.424:-.31,startY=i===0?1.02-1.055*ease(t/1.76):.62+.31*(i-1);
   o.position.set(startX*(1-rise)+Math.sin(a)*rise*r,startY*(1-rise)+rise*(1.16+Math.cos(a)*r*.64),i*.11*(1-rise)+Math.cos(a)*r*rise);
   o.rotation.set(t*1.6,a,1);o.scale.setScalar(o.userData.size);o.userData.glow.emissiveIntensity=.13+wake*(.4+fuse*.69);o.visible=t<8.81
  }
  for(let i=0;i<particles.count;i++){
   const a=i*2.399+t*(1+i%7*.06),r=(.047+.15*(i%13)/13)*(1+blast*4);
   const p=ore[i%3].position;
   particles.setXYZ(i,p.x+Math.sin(a)*r,p.y+Math.cos(a*1.3)*r,p.z+Math.cos(a)*r)
  }
  particles.needsUpdate=true;cloud.material.opacity=.57*wake*(1-ease((t-9)/2));
  crystal.visible=t>=8.77;crystal.position.set(0,1.16+.035*Math.sin(now*.002),0);crystal.rotation.y=now*.0017;crystal.rotation.z=.2;crystal.rotation.x=-.13;
  beam.forEach((b,i)=>{b.rotation.set(i*.41+t*.4,i+t*.9,i);b.scale.setScalar(.82+blast*2.3);b.position.copy(crystal.position);b.material.opacity=.36*rise*(1-ease((t-9.2)/1.8))});
  flash.position.copy(ore[0].position).lerp(crystal.position,rise);
  root.localToWorld(flash.position);flash.position.y+=.61;flash.distance=5.8;flash.color.setHex(rise<.33?0xd33d28:0x9cdbef);flash.intensity=1.45+.84*wake+7.7*blast;
  if(t>=8.68&&!root.userData.exploded){root.userData.exploded=true;fx(1)}
  if(t>10){
   const line='Vai… usa la macchina del tempo… e salvaci.'.slice(0,Math.ceil((t-10)*12));
   if(line!==written){written=line;tell(line,8)}
  }
 }
 function take(){
  if(age<14.5)return false;
  flash.distance=6;cloud.material.map.dispose();root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});root=null;return true
 }
 return {get rise(){return ease((age-2.77)/2.51)},get pending(){return !!root},get locked(){return !!root&&age<14.5},get vanish(){return ease((age-12.65)/1.7)},start,update,take}
}
