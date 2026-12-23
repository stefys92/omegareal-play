import * as T from 'three';
import {configureCaretakerMaterial} from './devlan-caretaker-quality.mjs';

// A single barrel vault. U follows the track and V measures arc length from
// the floor, through both spring lines, to the opposite floor.
export function layMasonry(room,block){
  const wall=room.getObjectByName('Dinamo_Brick');
  const radius=1.585, rise=1.30, centre=-5.52, x0=2.99, x1=17.84;
  const arc=Math.PI*radius, run=rise*2+arc, tile=run/4;
  const p=[],uv=[],idx=[];
  function row(y,z,length){
    const i=p.length/3;
    p.push(x0,y,z,x1,y,z);
    uv.push(0,length/tile,(x1-x0)/tile,length/tile);
    if(i)idx.push(i-2,i-1,i,i-1,i+1,i)
  }
  row(-.2,centre-radius,-.2);
  for(let k=0;k<=64;k++){
    const a=k*Math.PI/64;
    row(rise+radius*Math.sin(a),centre-radius*Math.cos(a),rise+radius*a)
  }
  row(-.2,centre+radius,run+.2);
  const i=p.length/3;
  for(const y of [-.22,3.22])for(const z of [-1.83,1.83]){
    p.push(x1,y,centre+z);uv.push((z+radius+x1-x0)/tile,y/tile)
  }
  idx.push(i,i+1,i+2,i+1,i+3,i+2);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  wall.geometry.dispose();wall.geometry=g;
  wall.material=block.clone();wall.material.vertexColors=false;
  wall.material.color.setHex(0x9c806f);
  wall.material.side=T.DoubleSide;
}

// The original GLB batches ties and posts together. Partition just the tie
// triangles before the repeated track sections are bent into the final route.
export function trackTimber(groups,renderer,oldX,oldY){
  const wood=new T.MeshStandardMaterial({name:'Legno vecchio · traverse',roughness:.98,color:0x9c8062,side:T.DoubleSide});
  configureCaretakerMaterial(T,wood,'assets/devlan-materials/legno_vecchio.webp',Math.min(8,renderer.capabilities.getMaxAnisotropy()));
  for(const name of ['Workshop','S0','S1','S2','S3']){
    const mesh=groups[name].getObjectByName(name+'_Oak');
    const g=mesh.geometry,{position:p,normal,uv}=g.attributes,idx=g.index;
    const keep=[],ties=[],vtx=new Map();
    for(let i=0;i<p.count;i++){
      const s=-p.getZ(i),u=name==='Workshop'?0:T.MathUtils.clamp((s-13)/53,0,1);
      const n=Math.round((s-3.8)/.57),z=s-3.8-n*.57,x=p.getX(i)-oldX(u),y=p.getY(i)-oldY(u);
      // The deck is built from 38 full-width boards; match the six vertical
      // grain bands of its oak map to their short dimension, not the track.
      if(name==='Workshop'&&Math.abs(Math.abs(x)-4)<.001&&y<=.003&&y>=-.201){
        const row=Math.round((s-1.63)/.286),across=s-1.63-row*.286;
        if(row>=0&&row<38&&Math.abs(across)<.14){
          const u=Math.abs(normal.getY(i))>.8?across:y+.10;
          uv.setXY(i,((row*5)%6+.5)/6+u*.53,x/1.82+row*.328);
        }
      }
      if(n<0||n>122||Math.abs(x)>1.03||Math.abs(x)<.87||Math.abs(z)>.165||y<-.003||y>.113)continue;
      vtx.set(i,{x,y,z,n})
    }
    for(let i=0;i<idx.count;i+=3){
      const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2);
      const target=vtx.has(a)&&vtx.has(b)&&vtx.has(c)?ties:keep;
      target.push(a,b,c)
    }
    if(!ties.length)continue;
    for(const i of new Set(ties)){
      const {x,y,z,n}=vtx.get(i);
      // One strip of end-to-end grain per beam, including the narrow side.
      const end=Math.abs(normal.getX(i))>.8,top=Math.abs(normal.getY(i))>.75;
      const U=(end?z:x)/2.12+n*.38197;
      const V=((n*7)%10+.5)/10+(top?z*.29:(y-.055)*.62);
      uv.setXY(i,U,V)
    }
    g.clearGroups();g.setIndex(keep.concat(ties));
    g.addGroup(0,keep.length,0);g.addGroup(keep.length,ties.length,1);
    mesh.material=[mesh.material,wood]
  }
}

// Remove only the low-detail bench lamp. Keep the other workshop fixtures.
export function clearBenchLamp(workshop){
  for(const mesh of workshop.children){
    if(!/Workshop_(Glow|Iron|Brass)$/.test(mesh.name))continue;
    const g=mesh.geometry,p=g.attributes.position,idx=g.index,keep=[];
    const bench=i=>Math.abs(p.getX(i)+2.2)<.205&&Math.abs(p.getZ(i)+5)<.205&&p.getY(i)>-11&&p.getY(i)<-10.29;
    for(let i=0;i<idx.count;i+=3){
      const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2);
      if(!bench(a)||!bench(b)||!bench(c))keep.push(a,b,c)
    }
    g.setIndex(keep)
  }
}

// Instanced tapered droplets. Each drip grows under a beam, falls under
// gravity, then breaks at the actual floor level. No point sprites.
export function seepage(scene){
  const sites=[];
  function site(x,z,top,floor,interval,phase){
    sites.push({x,z,top,floor,interval,phase,flight:Math.sqrt(2*(top-floor)/9.81)})
  }
  for(const [x,z,period,phase] of [
    [-1.35,-4,2.52,.38],[1.26,-4,1.83,1.12],
    [1.32,-7,2.41,.2],[-1.39,-10,1.75,.95],[1.5,-10,2.93,2.71]
  ])site(x,z,-8.38,-11.993,period,phase);
  for(let i=0;i<4;i++)site(5.19+i*2,-4.2,-10.30,-11.974,2.1+.33*i,.74*i);
  for(let i=0;i<5;i++){
    const s=12+4*i,level=-12+2.5*(1-Math.cos(Math.PI*Math.max(0,s-13)/22));
    site((i%2?1:-1)*1.48,-s,level+3.38,level+.008,1.98+.13*i,.91*i)
  }
  for(let i=0;i<16;i++)site((i%2?1:-1)*(2.2+.65*(i%4)),1+i*.93,9,-21,3.1+.21*(i%6),i*.627);
  const profile=[[0,-1],[.6,-.87],[.95,-.54],[1,-.19],[.81,.22],[.36,.74],[0,1]];
  const shape=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),10);
  const colors=[];
  for(let i=0;i<shape.attributes.position.count;i++){
    const j=i%profile.length,k=Math.floor(i/profile.length);
    const c=new T.Color(j===2||j===4&&k%3===0?0xf9fcff:j===3?0x607880:j===5?0x8c9da1:0xb6cbd0);
    colors.push(c.r,c.g,c.b)
  }
  shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const drops=new T.InstancedMesh(shape,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.77,depthWrite:false}),sites.length*4);
  const ring=new T.InstancedMesh(new T.RingGeometry(.87,1,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xb6ccd1,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide}),sites.length);
  for(const m of [drops,ring]){
    m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;scene.add(m)
  }
  drops.name='Infiltrazioni · acqua';ring.name='Infiltrazioni · impatti';
  const dm=new T.Matrix4();
  let time=0;
  return function(dt,X,Y,Z){
    time+=dt;let count=0,splashes=0;
    for(const {x,z,top,floor,interval,phase,flight} of sites){
      if(Math.abs(x-X)>10||Math.abs(z-Z)>14||Y<floor-2||Y>top+1.6||top>0&&Y< -4)continue;
      const t=(time+phase)%interval-.25;
      if(t<0){
        const r=.009*(1+t*4);
        drops.setMatrixAt(count++,dm.makeScale(r,1.55*r,r).setPosition(x,top-r,z))
      }else if(t<flight){
        const h=Math.min(.058,.013+.046*t);
        drops.setMatrixAt(count++,dm.makeScale(.008,h,.008).setPosition(x,top-.009-4.905*t*t,z))
      }else if(t<flight+.33&&top<0){
        const f=t-flight,r=.01+.31*f;
        ring.setMatrixAt(splashes++,dm.makeScale(r,1,r).setPosition(x,floor,z));
        for(let i=0;i<3;i++){
          const a=phase+i*2.094,dy=(.76+i*.12)*f-4.905*f*f;
          if(dy<=0)continue;
          drops.setMatrixAt(count++,dm.makeScale(.004,.006,.004).setPosition(x+Math.cos(a)*f*.47,floor+dy,z+Math.sin(a)*f*.47))
        }
      }
    }
    drops.count=count;ring.count=splashes;
    if(count)drops.instanceMatrix.needsUpdate=true;
    if(splashes)ring.instanceMatrix.needsUpdate=true
  }
}
