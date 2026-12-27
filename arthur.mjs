import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {brightenBone,fitSkeleton} from './night-bones.mjs';
import {obj,mesh,mat,grain,box,oval,cyl,ring,rod,path,lathe,bake,canvas,black,patina,gold,ivory,pi,tau} from './craft.mjs';

// Request the fabric before loading and posing the skeleton so that the
// very first frame in the mine can already display its materials.
let clothSet;
function minerOutfit(){
 return clothSet??={fabric:grain('tessuto_polveroso',0x968573),leather:grain('sedile_pelle',0xb79b80,.79),shirt:grain('lino_trama_v8',0x9b8a69)}
}
export async function seated(parent,miner=false){
 const {fabric,leather,shirt}=miner?minerOutfit():{};
 const {scene:model}=await new GLTFLoader().loadAsync('./assets/cell-skeleton-rigged.glb');
 brightenBone(model);
 const f=fitSkeleton(model,1.81);model.scale.multiplyScalar(f.k);model.position.set(f.x,f.y,f.z);
 const bone=s=>model.getObjectByName('mixamorig'+s);
 const pos=s=>bone(s).getWorldPosition(new T.Vector3());
 const point=s=>pos(s).toArray();
 function aim(name,child,dir){
  const b=bone(name),inverse=b.parent.getWorldQuaternion(new T.Quaternion()).invert();
  const axis=pos(child).sub(pos(name)).normalize().applyQuaternion(inverse);
  const target=new T.Vector3(...dir).normalize().applyQuaternion(inverse);
  b.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(axis,target));b.updateWorldMatrix(true,true)
 }
 model.position.add(new T.Vector3(0,miner?.38:.585,0).sub(pos('Hips')));
 const wear=obj(parent);
 const slope=miner?.125:.21;
 bone('Spine').rotateX(slope);bone('Head').rotateX(miner?.055:.08);bone('Head').rotateZ(miner?-.28:.14);
 const metal=grain('metallo_arrugginito',0x978370,.8,.42);
 const cap=pos('Head');
 if(miner){
  const hat=obj(wear,cap.x+.036,cap.y+.173,cap.z+.009);hat.rotation.set(-.05,.08,-.24);
  lathe(hat,leather,0,0,0,[[.103,-.012],[.139,0],[.138,.009],[.12,.018],[.117,.067],[.095,.105],[.064,.126],[0,.137]]).scale.z=1.1;
  oval(hat,leather,0,.002,.095,.146,.009,.12,24);
  cyl(hat,black,0,.036,0,.125,.039,.127,40).scale.z=1.11;
  for(let i=0;i<4;i++){let a=pi*i/2;path(hat,metal,.004,[[.121*Math.sin(a),.019,.131*Math.cos(a)],[.095*Math.sin(a),.104,.105*Math.cos(a)],[0,.139,0]],10)}
  cyl(hat,patina,0,.061,.159,.05,.058,.048).rotation.x=pi/2;
  ring(hat,gold,0,.061,.192,.044,.005);
  oval(hat,mat(0x697982,.38,.16,0x382914),0,.061,.19,.042,.042,.013);
  const hips=pos('Hips');
  oval(wear,fabric,hips.x,.354,.023,.206,.122,.136,24);
  cyl(wear,leather,0,.443,.026,.188,.064,.186,36).scale.z=.81;
  box(wear,patina,0,.444,.181,.086,.057,.016);
  box(wear,leather,0,.444,.19,.063,.036,.012);
  const neckline=pos('Neck');
  for(const d of [-1,1]){
   // The open waistcoat follows the rib cage. Fold the linen over the leather braces.
   const panel=(u,v)=>{
    const y=.475+.463*v+.014*Math.sin(6*u)*(1-v);
    const gap=.029+.075*Math.sin(v*pi*.78);
    const angle=gap/.2+u*(2.5-gap/.2);
    const crease=Math.sin(11*u+v*5)*.005+Math.sin(28*u-v*8)*.003;
    const rx=.192-.035*v**6+.017*Math.sin(v*pi)+crease;
    const rz=.169+.027*Math.sin(v*pi)+.012* Math.sin(25*v+u*4)*(1-v);
    return [d*rx*Math.sin(angle),y,.038+.104*v+rz*Math.cos(angle)+crease-.116*Math.pow(v,9)]
   };
   const g=new T.PlaneGeometry(1,1,20,22),verts=g.attributes.position;
   for(let j=0;j<=22;j++)for(let i=0;i<=20;i++)verts.setXYZ(j*21+i,...panel(i/20,d===1?1-j/22:j/22));
   g.computeVertexNormals();fabric.side=T.DoubleSide;mesh(wear,g,fabric);
   const edge=(u,start=0,end=1)=>Array.from({length:21},(_,i)=>panel(u,start+(end-start)*i/20));
   path(wear,leather,.007,edge(0));path(wear,leather,.006,edge(.42));
   path(wear,leather,.016,edge(.174));
   path(wear,leather,.011,[panel(0,.71),panel(.06,.68),panel(.14,.81),panel(.068,.84),panel(.16,.98)]);
   for(let i=0;i<5;i++){const [x,y,z]=panel(.039,.065+i*.12);oval(wear,patina,x,y,z+.004,.009)}
   for(let i=0;i<3;i++){const [x,y,z]=panel(.174,.38+i*.029);box(wear,i===1?leather:patina,x,y,z+.014,.049,.009,.012).rotation.y=d*.45}
  }
  path(wear,patina,.0033,[[-.093,neckline.y,.13],[-.078,.9,.253],[0,.818,.291],[.078,.9,.253],[.093,neckline.y,.13]])
 }
 for(const d of [-1,1]){
  const side=d===1?'Left':'Right',A=side+'Arm',F=side+'ForeArm',W=side+'Hand',L=side+'UpLeg',K=side+'Leg',B=side+'Foot';
  aim(L,K,[d*.31,miner?.09:-.32,.94]);aim(K,B,[d*.082,miner?-.68:-.97,miner?.75:.27]);aim(B,side+'ToeBase',[d*.2,-.54,.8]);
  aim(A,F,[.36*d,-.94,.18]);aim(F,W,[d*-.15,miner?-.86:.64,miner?.44:.84]);
  aim(W,side+'HandMiddle1',[d*-.17,miner?-.65:-.22,.84]);
  if(!miner){
   const w=pos(W);ring(wear,metal,w.x,w.y,w.z,.049,.015);
   for(let i=0;i<11;i++){const u=i/10;const r=ring(wear,metal,w.x*(1-u),w.y-.047-.072*Math.sin(u*pi),w.z+.045*Math.sin(u*pi),.018,.004,12);r.rotation.x=i%2*1.27}
   continue
  }
  function sleeve(a,b,r,s,m){
   const p=pos(a),q=pos(b),v=q.clone().sub(p);
   const profile=Array.from({length:19},(_,i)=>[T.MathUtils.lerp(r,s,i/18)*(1+.036*Math.sin(i*1.89)+.075*Math.cos(i*2.88)*(i/18)),v.length()*(i/18-.04)]);
   for(let j=1;j<18;j++){
    const u=j/18;
    profile[j][0]*=1+.18*Math.cos(71*u)*Math.exp(-((u-.83)**2)/.024)+.066*Math.cos(37*u)
   }
   const o=lathe(wear,m,0,0,0,profile,19);o.position.copy(p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
   const a1=o.geometry.attributes.position;
   for(let i=0;i<a1.count;i++)a1.setY(i,a1.getY(i)+.009*Math.sin(i*2.14));o.geometry.computeVertexNormals()
  }
  sleeve(L,K,.106,.085,fabric);sleeve(K,B,.082,.054,fabric);oval(wear,fabric,...point(K),.089,.088,.089);
  sleeve(A,F,.084,.057,shirt);oval(wear,shirt,...point(A),.084,.081,.087);
  for(let i=0;i<4;i++){
   const a=pos(A).lerp(pos(F),.83+i*.04),v=pos(F).sub(pos(A));
   const cuff=cyl(wear,i===3?leather:shirt,...a.toArray(),.067+i*.001,.016,.063,20);
   cuff.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
  }
  const seam=(a,b,h,k)=>Array.from({length:11},(_,i)=>{
   const p=pos(a).lerp(pos(b),i/10);p.x+=d*(h+(k-h)*i/10);p.y+=.023;p.z+=.003*Math.cos(i*3);return p.toArray()
  });
  const knee=pos(K),shin=pos(B).sub(knee).normalize();
  for(let j=0;j<4;j++){
   const band=ring(wear,fabric,...knee.clone().addScaledVector(shin,.012+j*.019).toArray(),.085-.002*j,.006,19);
   band.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),shin)
  }
  path(wear,leather,.004,seam(L,K,.101,.083));path(wear,leather,.004,seam(K,B,.083,.051));
  const boot=pos(B);oval(wear,leather,boot.x,boot.y-.018,boot.z+.066,.078,.073,.156,24);
  oval(wear,black,boot.x,boot.y-.076,boot.z+.071,.082,.023,.157,24);
  rod(wear,leather,point(B),pos(B).lerp(pos(K),.44).toArray(),.078,.084);
  const front=pos(B).lerp(pos(K),.43);
  rod(wear,metal,front.toArray(),front.clone().addScaledVector(shin,.018).toArray(),.085,.087);
  for(let i=0;i<5;i++){const y=boot.y+.027+i*.021,z=boot.z+.076-.019*i;rod(wear,black,[boot.x-.042,y,z],[boot.x+.042,y+.012,z],.005)}
 }
 bake(wear);
 // Freeze the posed skin once. The two static tableaux need no skeleton animation per frame.
 model.updateMatrixWorld(true);
 model.traverse(o=>{
  if(!o.isSkinnedMesh)return;
  o.skeleton.update();const g=o.geometry.clone(),p=g.attributes.position,v=new T.Vector3(),a=new T.Float32BufferAttribute(new Float32Array(p.count*3),3);
  for(let i=0;i<p.count;i++){o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld);a.setXYZ(i,v.x,v.y,v.z)}
  g.setAttribute('position',a);g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');g.deleteAttribute('normal');g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
  mesh(parent,g,o.material)
 });
 return cap;
}
export function miner(parent,tool){
 parent.clear();
 const seat=obj(parent,-17.045,0,-9.39);seat.rotation.y=1.585;
 seated(seat,true).catch(e=>console.error('Arthur',e));
 const pick=tool.clone();seat.add(pick);pick.position.set(-.54,.655,.29);pick.rotation.set(-.28,.19,.16);pick.scale.setScalar(.78);
 const key=obj(seat,.188,.61,.296);key.rotation.set(.13,-.29,-.39);
 for(let i=0;i<3;i++){let a=i*tau/3;ring(key,gold,.024*Math.sin(a),.096+.024*Math.cos(a),0,.023,.0052,28)}
 ring(key,patina,0,.096,0,.016,.005);oval(key,gold,0,.096,0,.012);
 cyl(key,patina,0,-.031,0,.008,.176);
 for(let y of [.056,.048,.018,-.073,-.112])cyl(key,gold,0,y,0,.013,.008);
 for(let k=0;k<4;k++)box(key,gold,.014,-.079-k*.009,0,[.043,.026,.035,.048][k],.007,.014);
 bake(key);
 const badge=obj(seat,-.022,.723,.344);badge.rotation.set(-.13,.061,.14);
 const stamp=canvas(768,768,a=>{
  const g=a.createLinearGradient(36,41,654,712);
  ['#7a481d','#dba457','#ffdb93','#bf8841','#744319'].forEach((col,i)=>g.addColorStop(i/4,col));a.fillStyle=g;a.fillRect(0,0,768,768);
  for(let i=0;i<31000;i++){a.fillStyle=i%2?'#34140233':'#ffefd433';a.fillRect(Math.random()*768,Math.random()*768,1+i%6,1+i%3)}
  a.translate(384,384);a.textAlign='center';a.strokeStyle='#5e3517';
  for(let r of [241,253,349]){a.lineWidth=5;a.beginPath();a.arc(0,0,r,0,tau);a.stroke()}
  const name='P O Z Z O   X V I I';
  for(let i=0;i<name.length;i++){a.save();a.rotate((i-(name.length-1)/2)*.154);a.font='bold 54px Georgia';a.fillStyle='#422609';a.fillText(name[i],0,-276);a.restore()}
  for(const [text,y,size] of [['17',93,344],['1897',190,69],['ARTHUR',315,57]]){
   a.font='bold '+size+'px Georgia';a.fillStyle='#ffe2a8';a.fillText(text,2,y+5);a.fillStyle='#351a0c';a.fillText(text,0,y)
  }
 });
 cyl(badge,patina,0,0,0,.097,.012,.097,64).rotation.x=pi/2;
 mesh(badge,new T.CircleGeometry(.094,64),new T.MeshStandardMaterial({map:stamp,bumpMap:stamp,bumpScale:.0018,roughness:.48,metalness:.26,emissiveMap:stamp,emissive:0x9e8659}),0,0,.007);
 ring(badge,gold,0,0,.006,.094,.004);ring(badge,gold,0,.109,.002,.019,.004);
 for(let i=0;i<54;i++)oval(badge,gold,.086*Math.sin(i*tau/54),.086*Math.cos(i*tau/54),.008,.00195,.00195,.00195,6);
 bake(badge);return {badge,key}
}
