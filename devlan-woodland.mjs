// Placement of the second tree line in world coordinates. Keep the gravel
// junctions and the area swept by the door clear, even under a strong gust.
export const grove215=[
  [12.0,39.6,1.14,1.62,0],[18.9,37.2,.96,2.1,1],
  [24.7,40.5,1.38,1.2,0],[28.1,36.5,1.04,3.8,1],
  [31.3,39.1,1.17,4.7,0],[35.8,36.9,.94,.33,1],
  [38.9,40.8,1.28,5.3,1],[42.3,36.1,1.14,.91,0],
  [45.7,39.5,.9,2.04,1],[48.9,33.7,1.28,3.77,0],
  [51.7,28.2,1.12,3.16,1],[52.4,19.4,1.23,.71,0]
];

export function plantGrove(T,scene,geos,bark,colliders,lods=null){
  const staticBark=bark.clone();
  for(let type=0;type<2;type++){
    const rows=grove215.filter(t=>t[4]===type);
    for(let start=0;start<rows.length;start+=lods?2:rows.length){
    const list=rows.slice(start,start+(lods?2:rows.length));
    const group=new T.InstancedMesh(geos[type].userData.lowGeometry,staticBark,list.length);
    const obj=new T.Object3D();
    list.forEach(([x,z,k,angle],i)=>{
      obj.position.set(x,-.06,z);obj.rotation.y=angle;obj.scale.setScalar(k);
      obj.updateMatrix();group.setMatrixAt(i,obj.matrix);
      group.setColorAt(i,new T.Color().setScalar(.66+.055*(i+start)));
      colliders.push({x,z,r:.32*k+.22,k,angle,type,outer:true});
    });
    group.name='DevLAN • alberi oltre il viale';group.computeBoundingSphere();scene.add(group);if(lods)lods.push({mesh:group,near:group.geometry,far:geos[type].userData.farGeometry});}
  }
}

// Botanical atlas. Static planes follow real branches and each tuft has its
// own orientation. They never turn with the headset. UVs leave a gutter.
export function margins215(lite,trees,geos,allowed,verge){
  const batches=new Map(),shade=[];
  let seed=396258;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const mid=(a,b)=>a+(b-a)*rand();
  const pick=(a,b)=>a+Math.floor(rand()*(b-a+1));
  function plane(x,y,z,w,h,angle,tile,lean,wind,light,zone){
    if(!batches.has(zone))batches.set(zone,{p:[],uv:[],data:[],ix:[]});
    const {p,uv,data,ix}=batches.get(zone);
    const start=p.length/3,dx=Math.cos(angle),dz=Math.sin(angle),flip=rand()<.5;
    const c=tile%4,r=Math.floor(tile/4);
    for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){
      const offset=(a-.5)*w;
      p.push(x+offset*dx-b*lean*dz,y+b*h,z+offset*dz+b*lean*dx);
      uv.push((c+.022+(flip?1-a:a)*.956)/4,1-(r+.978-b*.956)/4);
      data.push(b*wind,light*(b?.995:tile<8?.81:.61),tile);
    }
    ix.push(start,start+1,start+2,start+2,start+1,start+3);
  }
  // Beyond the walking limits. Each fixed stand has an irregular skyline
  // and a hedge hiding the transition to the horizon.
  function border(x,z,dir,zone,n,step){
    const dx=Math.cos(dir),dz=Math.sin(dir);
    for(let i=0;i<n;i++){
      const along=(i+rand())*step,back=mid(0,3.4);
      const u=x+dx*along-dz*back,v=z+dz*along+dx*back;
      const h=mid(6.7,13.8);
      plane(u,-.28,v,h*mid(.65,1.03),h,dir+mid(-.24,.24),pick(0,7),mid(-.8,.8),.05,mid(.66,1.04),zone);
      plane(u,-.16,v,mid(3.9,6.6),mid(1.7,3.1),dir+mid(-.33,.33),pick(8,11),.18,.05,.79,zone);
    }
  }
  border(-36,44.5,0,'sud',lite?26:34,96/(lite?26:34));
  border(58.5,48,-Math.PI/2,'est',lite?24:31,92/(lite?24:31));
  border(61,-39,Math.PI,'nord',lite?23:30,96/(lite?23:30));
  border(-33,-45,Math.PI/2,'ovest',lite?20:28,93/(lite?20:28));

  function thicket(x,z,size,tile,zone){
    const angle=rand()*Math.PI;
    for(let k=0;k<(lite?2:3);k++)
      plane(x,-.048,z,size*mid(1.05,1.51),size*mid(.76,1.25),angle+k*Math.PI/(lite?2:3),
        tile,mid(-.29,.29)*size,.047*size,mid(.73,1.17),zone);
    shade.push([x,z,size*.79,size*.63,.49]);
  }
  for(let i=0;i<(lite?74:125);i++){
    const x=mid(-26,54),z=mid(35.4,42.9);
    thicket(x,z,mid(.37,1.48),pick(8,11),x<15?'ovest':'siepe');
  }
  for(let i=0;i<(lite?36:78);i++)
    thicket(mid(50.2,56.9),mid(-18,37),mid(.39,1.43),pick(8,11),'lato');
  for(const t of trees){
    if(!t.k)continue;
    const {x,z,k,angle,type}=t;
    const zone=x<22?'ovest':z<15?'lato':'chiome';
    const anchors=geos[type]?.userData.leafAnchors;
    if(anchors){
      // First twig of each branch is retained by both tree LODs.
      const cs=Math.cos(angle),sn=Math.sin(angle);
      for(let j=0;j<7;j++){
        if(rand()<(t.outer?.08:.28))continue;
        const root=anchors[180*j+6*pick(5,8)];
        if(!root)continue;
        const u=x+k*(cs*root.x+sn*root.z),v=z+k*(cs*root.z-sn*root.x);
        const size=k*(t.outer?mid(1.3,2.3):mid(.58,1.25));
        const count=lite?2:3;
        for(let l=0;l<count;l++)
          plane(u,k*root.y-.12,v,size*mid(1.1,1.65),size*mid(.68,1.1),
            angle+l*3.14159/count,8+((type+j)%4),size*mid(-.81,.81),.062,mid(.68,1.04),zone);
      }
    }
    for(let n=0;n<(t.outer?5:3);n++){
      const a=rand()*6.2832,u=x+Math.sin(a)*mid(.32,.78),v=z+Math.cos(a)*mid(.32,.78);
      if(allowed(u,v)&&verge(u,v)>.46)
        thicket(u,v,t.outer?mid(.39,1.08):mid(.21,.56),pick(8,11),zone);
    }
  }
  // Curled blades and seed heads among the geometric ribbons.
  function vergeTuft(x,z,h){
    if(!allowed(x,z)||verge(x,z)<.06)return;
    const a=rand()*Math.PI,tile=rand()<.18?15:rand()<.28?13:12;
    const zone=z<18?'pozzo':'piazzale';
    for(let k=0;k<2;k++)
      plane(x,-.031,z,h*mid(1.6,2.24),h*mid(.88,1.18),a+k*1.52,tile,
        h*mid(-.28,.28),h*.13,mid(.86,1.25),zone);
    shade.push([x,z,.88*h,.78*h,.37]);
  }
  for(let j=0;j<(lite?810:1630);j++){
    const x=mid(29.35,47.4),z=mid(7.5,36.8),d=verge(x,z);
    if(d>.88&&Math.abs(x-29)>1.3&&z<34&&rand()<.83)continue;
    vergeTuft(x,z,mid(.15,.37));
  }
  for(const t of trees){
    if(!t.k||t.x<22)continue;
    for(let j=0;j<(lite?11:21);j++){
      const a=rand()*6.2832,r=mid(.4,1.5);
      vergeTuft(t.x+r*Math.cos(a),t.z+r*Math.sin(a),mid(.22,.46));
    }
  }
  return {batches,shade};
}

export function installMargins215(T,scene,atlas,batches,clock,flash){
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,depthWrite:true,toneMapped:false,alphaToCoverage:true,
    uniforms:{atlas215:{value:atlas},time215:clock,flash215:flash},
    vertexShader:`
      attribute vec3 growth215;
      uniform float time215;
      varying vec2 uv215;
      varying vec3 tone215;
      void main(){
        vec3 p=position;
        float breeze=sin(time215*1.94+dot(p.xz,vec2(.92,.63)));
        p.xz+=growth215.x*vec2(.9,.26)*(.35+.65*breeze);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        uv215=uv;
        float distance215=length(mv.xyz);
        float depth215=distance215*mix(.048,.038,smoothstep(.25,4.6,p.y));
        tone215=vec3(growth215.y,1.-exp(-depth215*depth215),growth215.z);
      }`,
    fragmentShader:`
      uniform sampler2D atlas215;
      uniform float flash215;
      varying vec2 uv215;
      varying vec3 tone215;
      void main(){
        vec4 t=texture2D(atlas215,uv215);
        float leaf=step(7.5,tone215.z),herb=step(11.5,tone215.z);
        float threshold=.36-.11*leaf-.035*herb;
        float coverage=smoothstep(threshold-.12,threshold+.14,t.a);
        if(coverage<.14)discard;
        vec3 rgb=t.rgb*tone215.x;
        rgb=mix(rgb,vec3(dot(rgb,vec3(.21,.72,.07))),.21);
        rgb*=vec3(.92,.98,1.04)+flash215*vec3(.83,.98,1.28);
        rgb=mix(rgb,vec3(.184,.234,.261),tone215.y);
        gl_FragColor=vec4(pow((rgb+.055)/1.055,vec3(2.4)),coverage);
        #include <colorspace_fragment>
      }`
  });
  for(const [zone,{p,uv,data,ix}] of batches){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('growth215',new T.Float32BufferAttribute(data,3));
    g.setIndex(ix);g.computeBoundingSphere();g.boundingSphere.radius+=.18;
    const mesh=new T.Mesh(g,mat);mesh.name='DevLAN • margine '+zone;
    mesh.raycast=()=>{};scene.add(mesh);
  }
}


