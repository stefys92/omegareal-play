// Props are authored in metres. Only moving parts get individual transforms.
import * as T from 'three';

function markings(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const ctx=canvas.getContext('2d');
  ctx.textAlign='center';ctx.textBaseline='middle';
  const cells=['11','12','13','14','15','16','17','18','1895','1896','1897','XVII','✦','XVII','XVII','DINAMITE'];
  for(const [i,s] of cells.entries()){
    ctx.save();ctx.translate(i%4*256,Math.floor(i/4)*256);
    const brass=i<6,ink=i===15?'#761917':'#321d10';
    const gradient=ctx.createLinearGradient(0,0,180,254);
    [brass?'#77481f':'#a47440',brass?'#f2ce7c':'#f2dbac',brass?'#9e5e2d':'#bb935e']
      .forEach((col,j)=>gradient.addColorStop(j*.5,col));
    ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
    for(let n=0;n<640;n++){
      ctx.fillStyle=n%2?'#fff5cd26':'#33110726';
      ctx.fillRect((n*43.31)%256,(n*n*5.7)%256,1+(n%13),1.2);
    }
    ctx.lineWidth=4;ctx.strokeStyle=ink;ctx.fillStyle=ink;
    if(i===6||i===7||i===11){
      // Rectangular hook plates share the atlas but not the round time tokens.
      for(let j=0;j<2;j++){
        const n=(i===11?18:14+2*(i-6))+j;
        ctx.strokeRect(9,j*128+7,238,114);
        ctx.fillStyle=n===17?'#801c13':ink;
        ctx.font='bold 92px Georgia';ctx.fillText(String(n),128,j*128+69);
      }
      ctx.restore();continue;
    }else if(i===14){
      for(let j=0;j<9;j++){
        const x=256/3*(j%3),y=256/3*(2-Math.floor(j/3));
        ctx.strokeRect(x+4,y+4,77,77);
        ctx.font='bold 48px Georgia';ctx.fillText('0'+(j+1),x+42,y+44,68);
      }
      ctx.restore();continue;
    }else if(brass){
      ctx.beginPath();ctx.arc(128,128,112,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.arc(128,41,9,0,Math.PI*2);ctx.fill();
    }else{
      ctx.strokeRect(12,13,232,230);ctx.lineWidth=2;ctx.strokeRect(18,19,220,218);
    }
    ctx.font=brass?'bold 113px Georgia':'bold 135px Georgia';
    if(i===15){
      ctx.font='bold 34px Georgia';ctx.fillText('✦  XVII  ✦',128,61);
      ctx.fillText('DINAMITE',128,125,203);ctx.font='bold 24px Georgia';ctx.fillText('MINIERE  •  1897',128,188,194);
    }else ctx.fillText(s,128,brass?142:133,brass?153:185);
    ctx.restore();
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export function workshop(mats){
  const palette={};
  for(const [name,scale] of Object.entries({Oak:1.93,Iron:1.67,Oxide:2.35,Brass:2.14,Leather:2.22,Cloth:1.86})){
    const m=palette[name]=mats[name].clone();
    m.side=T.FrontSide;m.vertexColors=true;m.color.setScalar(scale);
    m.bumpScale*=.45;
    if(name==='Brass'){m.roughness=.69;m.metalness=.42;m.normalScale.setScalar(.32)}
  }
  palette.Enamel=palette.Oxide.clone();
  palette.Enamel.roughness=.76;palette.Enamel.metalness=.19;palette.Enamel.bumpScale=.003;
  palette.Enamel.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 enamelBase=diffuseColor.rgb;
      #include <map_fragment>
      vec3 metal=diffuseColor.rgb/enamelBase;
      diffuseColor.rgb=enamelBase*(.38+2.7*metal.g);
    `);
  };
  palette.Labels=new T.MeshStandardMaterial({map:markings(),color:new T.Color(1.53,1.53,1.53),vertexColors:true,metalness:.19,roughness:.82});
  palette.Lens=new T.MeshStandardMaterial({color:0x8c9789,roughness:.32,metalness:.26,emissive:0x201a0e});
  palette.Glass=new T.MeshStandardMaterial({color:0xffe6bc,transparent:true,opacity:.145,depthWrite:false,roughness:.29});
  palette.Flame=new T.MeshBasicMaterial({color:new T.Color(2.4,1.43,.47)});
  const library=new Map();
  function install(scene){
    for(const mesh of scene.children){
      const [id,finish]=mesh.name.split('_');
      if(!palette[finish])throw Error('Missing finish '+mesh.name);
      if(!library.has(id))library.set(id,[]);
      library.get(id).push({g:mesh.geometry,m:palette[finish],finish});
    }
  }
  function place(parent,id,x=0,y=0,z=0,angle=0){
    const group=new T.Group();group.name=id;
    group.position.set(x,y,z);group.rotation.y=angle;
    for(const {g,m} of library.get(id))group.add(new T.Mesh(g,m));
    parent.add(group);
    return group;
  }
  // Repeated props switch as a batch, with hysteresis. Both eyes see the same LOD.
  function repeat(parent,id,poses,distance){
    const group=new T.Group();parent.add(group);
    const matrices=poses.map(([x,y,z,angle=0])=>new T.Matrix4().makeRotationY(angle).setPosition(x,y,z));
    const meshes=name=>library.get(name).map(({g,m,finish})=>{
      const mesh=new T.InstancedMesh(g,m,poses.length);
      mesh.name=name+'_'+finish;
      for(let i=0;i<poses.length;i++){
        mesh.setMatrixAt(i,matrices[i]);
        if(finish==='Enamel')mesh.setColorAt(i,new T.Color(poses[i][4]));
      }
      group.add(mesh);
      return mesh;
    });
    const high=meshes(id),low=meshes(id+'Far');
    // Keep bounds conservative when the near / far buffers change.
    for(const mesh of [...high,...low])mesh.computeBoundingSphere();
    const near=poses.map(()=>true);
    for(const mesh of low)mesh.visible=false;
    const colour=new T.Color();
    return function update(x,z){
      let dirty=false;
      for(let i=0;i<poses.length;i++){
        const d=(poses[i][0]-x)**2+(poses[i][2]-z)**2;
        const show=d<(distance+(near[i] ? .36 : 0))**2;
        if(show!==near[i]){dirty=true;near[i]=show}
      }
      if(!dirty)return;
      for(const set of [high,low]){
        let k=0;
        for(let i=0;i<poses.length;i++){
          if(near[i] !== (set===high))continue;
          for(const mesh of set){
            mesh.setMatrixAt(k,matrices[i]);
            if(mesh.instanceColor)mesh.setColorAt(k,colour.set(poses[i][4]));
          }
          k++;
        }
        for(const mesh of set){
          mesh.visible=k>0;mesh.count=k;mesh.instanceMatrix.needsUpdate=true;
          if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
        }
      }
    };
  }
  function archive(parent,lights){
    const rack=place(parent,'Rack',-1.22,0,-12,Math.PI/2);
    // A linen remnant looped over the empty seventeenth peg.
    const cloth=rack.children.find(o=>o.material===palette.Cloth);
    if(cloth){
      cloth.visible=false;
      const web=palette.Cloth.clone();web.vertexColors=false;web.side=T.DoubleSide;
      web.color.setHex(0xb19c85);web.roughness=.95;
      const g=new T.PlaneGeometry(1,1,12,22),v=g.attributes.position;
      for(let j=0;j<v.count;j++){
        const u=v.getX(j),q=.5-v.getY(j);
        v.setXYZ(j,.383+u*(.043+.014*q)+.012*Math.sin(7*q),
          1.432-.202*q+.012*Math.sin(57*u)*q**9,.268+.018*Math.sin(q*7)+.008*Math.cos(17*u+q*3)-.045*q)
      }
      g.computeVertexNormals();rack.add(new T.Mesh(g,web));
    }
    const hues=[0xc28543,0x48716c,0x97452e,0x564835];
    const helmets=repeat(rack,'Helmet',[0,1,2,4].map((n,i)=>[
      (n-2)*.386,1.427,.233,[.19,-.09,.035,-.23][i],hues[i]
    ]),4.25);
    const lamps=repeat(parent,'Lamp',lights.map(([a,b])=>[a,2.073,b]),3.55);
    const cabinet=place(parent,'Archive',-6,0,-16.07);
    const drawers=repeat(cabinet,'Drawer',Array.from({length:9},(_,i)=>[
      (i%3-1)*.752,.19+Math.floor(i/3)*.27,.289+(i===5?.077:0)
    ]),4.85);
    place(parent,'Ward',6,0,-16.05);
    const book=place(parent,'Desk',0,.985,-9);
    function update(x,z){
      lamps(x,z);helmets(-z-12,x+1.22);drawers(x+6,z+16.07);
    }
    return {book,update};
  }
  return {install,place,repeat,archive};
}
