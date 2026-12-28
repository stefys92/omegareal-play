import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

// Coordinates are in the storage recess, measured above the cellar's paving.
// The two side casks stand on the floor, three others rest in the oak cradle.
export function cellarStorage(T,parent,floor,solids,{mesh,metricBox,heritage,finish,batch,timber,iron,brass}){
 const cellar=new T.Group();cellar.name='Riserva del custode';cellar.position.y=floor;parent.add(cellar);
 const wood=heritage('noce',0xe8c59d,.84,.68,true);
 const hoops=finish(new T.MeshStandardMaterial({color:0x9e9fa8,metalness:.47,roughness:.7,vertexColors:true}),'metallo_arrugginito',.87,{bump:.0014,relief:false});
 const glass=new T.MeshStandardMaterial({color:0x354637,metalness:.16,roughness:.23});
 const sealingWax=new T.MeshStandardMaterial({color:0x862d21,roughness:.68});
 const footprint=(x,z,w,d)=>solids.push({x,z,w:w*.5,d:d*.5});
 const plank=(x,y,z,w,h,d,m=timber)=>mesh(cellar,metricBox(w,h,d,1.42,x,y,z,'rail'),m,x,y,z);
 const bolt=new T.CylinderGeometry(.019,.019,.016,8);
 const tack=(x,y,z,m=iron)=>{mesh(cellar,bolt,m,x,y,z).rotation.z=Math.PI/2};
 const layout=[
  [44.66,.584,3.94,1,true,0],[44.66,.584,4.83,1,true,.12],[44.66,1.26,4.385,1,true,-.14],
  [43.45,.01,2.77,1.06,false,.52],[43.14,.01,6.08,.88,false,-.42]
 ];
 // Three rear posts, two transverse skids and four stops. No props cross the entry.
 for(const x of [43.82,44.50]){
  plank(x,.097,4.385,.145,.19,2.06);
  for(const z of [3.58,4.30,4.47,5.19])plank(x,.274,z,.139,.17,.126).rotation.x=(z<3.8||z===4.47?1:-1)*.39;
 }
 footprint(44.14,4.385,1.25,2.08);
 for(const z of [2.41,4.385,6.61]){
  plank(44.79,1.47,z,.17,2.93,.16);
  plank(44.61,2.26,z,.62,.107,.116).rotation.z=-.84;
  tack(44.695,1.8,z)
 }
 for(const y of [2.52,2.61])plank(44.56,y,4.51,.59,.086,4.5);
 // Slatted cases flank the rack. Bottles sit on the side shelves under the braces.
 for(const z of [2.78,6.025]){
  footprint(44.39,z,.90,1.04);
  for(const side of [-1,1]){
   for(let j=0;j<4;j++){
    plank(44.38+side*.35,.081+j*.15,z,.042,.14,.90);
    plank(44.38,.081+j*.15,z+side*.428,.67,.14,.042);
   }
   plank(43.987,.31,z+side*.373,.048,.61,.087);
   for(const y of [.071,.53])tack(43.958,y,z+side*.373);
  }
  plank(43.982,.30,z,.042,.072,.881).rotation.x=-.58;
  for(let i=0;i<5;i++)plank(44.38,.628,z+(i-2)*.178,.767,.052,.171);
  for(const y of [1.32,1.87])plank(44.64,y,z,.48,.055,1.09);
  for(const sign of [-1,1])plank(44.43,1.48,z+sign*.482,.06,1.01,.058);
 }
 const bottle=new T.LatheGeometry([[0,0],[.041,0],[.046,.009],[.046,.168],[.042,.193],[.019,.219],[.016,.303],[.020,.306],[.020,.324],[0,.324]].map(a=>new T.Vector2(...a)),12);
 const neck=new T.CylinderGeometry(.021,.017,.041,12);
 const wine=(x,y,z,s,seal)=>{
  mesh(cellar,bottle,glass,x,y,z,s,s,s);
  if(seal)mesh(cellar,neck,sealingWax,x,y+.31*s,z,s,s,s);
 };
 for(const [z,y,n] of [[6.025,.654,3],[6.025,1.348,5],[2.78,1.898,4],[2.78,1.348,2]]){
  for(let i=0;i<n;i++)wine(44.53+.082*(i%2),y,z+(i-2)*.132,.88+((i*3)%7)*.036,i%3!==0)
 }
 wine(43.07,.846,6.045,.92,true);
 // Brass spigots and stopcocks on the lower casks.
 for(const z of [3.94,4.83]){
  mesh(cellar,new T.CylinderGeometry(.047,.048,.026,16),brass,43.708,.454,z).rotation.z=Math.PI/2;
  mesh(cellar,new T.CylinderGeometry(.018,.021,.154,12),brass,43.636,.454,z).rotation.z=Math.PI/2;
  mesh(cellar,new T.CylinderGeometry(.018,.014,.078,12),brass,43.57,.428,z);
  mesh(cellar,new T.CylinderGeometry(.011,.013,.067,10),brass,43.635,.492,z);
  plank(43.635,.523,z,.024,.016,.083,brass)
 }
 for(const [x,,z,s,horizontal] of layout)if(!horizontal)footprint(x,z,.81*s,.81*s);
 batch(cellar);
 // One shared Blender mesh per material, with fixed transforms for every instance.
 function install(geo,material){
  const set=new T.InstancedMesh(geo,material,layout.length),m=new T.Object3D();
  for(let i=0;i<layout.length;i++){
   const [x,y,z,s,laid,angle]=layout[i];
   m.position.set(x,y,z);m.scale.setScalar(s);m.rotation.set(0,angle,laid?Math.PI/2:0,'ZYX');
   m.updateMatrix();set.setMatrixAt(i,m.matrix);set.setColorAt(i,new T.Color([0xffdfc1,0xe7d6c6,0xffefd9,0xcbb1a3,0xe9ddd2][i]))
  }
  set.computeBoundingSphere();cellar.add(set)
 }
 const fallback=()=>{
  const shell=new T.LatheGeometry([[0,0],[.32,0],[.38,.25],[.395,.50],[.38,.75],[.32,1],[0,1]].map(a=>new T.Vector2(...a)),20);
  install(shell,timber);
  for(const y of [.085,.338,.662,.915]){
   const r=.409-.071*((y-.5)*2)**2;
   install(new T.CylinderGeometry(r,r,.047,20,1,true).translate(0,y,0),iron)
  }
 };
 new GLTFLoader().load(new URL('./botte329.glb',import.meta.url).href,({scene})=>{
  const oak=scene.getObjectByName('Rovere'),bands=scene.getObjectByName('Ferro');
  if(!oak?.geometry||!bands?.geometry)return fallback();
  install(oak.geometry,wood);install(bands.geometry,hoops)
 },undefined,fallback)
}
