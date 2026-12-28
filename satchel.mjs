import * as T from 'three';
import {obj,mesh,mat,grain,box,oval,ring,rod,path,bake,canvas,pi} from './craft.mjs?v=323';

// The ore animation has a real opening and no inventory grid. Use the same
// leather already present on Arthur's pick-up, with contact shading in the lining.
export function satchel(camera){
 const root=obj(camera),body=obj(root),lid=obj(root,0,.196,-.139);
 const skin=grain('sedile_pelle',0xedbe8f,.73),edge=grain('sedile_pelle',0x89684f,.83);
 const brass=mat(0xe4b35d,.47,.46,0x6a421d),lining=mat(0x261815,.1,.79,0x120c08);
 const thread=mat(0xc69b69,0,.88,0x462e19);
 for(let m of [skin,edge]){
  m.emissiveMap=m.map;m.emissive.copy(m.color);m.emissiveIntensity=.39
 }
 function leather(p,x,y,z,w,h,d,r,m){
  const s=new T.Shape(),a=w*.5,b=h*.5;
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);
  s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);
  s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  const g=new T.ExtrudeGeometry(s,{depth:d,bevelSegments:2,bevelThickness:.006,bevelSize:.006,curveSegments:5});
  const v=g.attributes.position,q=g.attributes.uv;
  for(let i=0;i<v.count;i++)q.setXY(i,q.getX(i)*1.48+.38,q.getY(i)*1.48+.6);
  mesh(p,g,m,x,y,z-d/2)
 }
 leather(body,0,-.045,-.145,.676,.483,.024,.061,skin);
 leather(body,0,-.065,-.127,.629,.419,.015,.057,lining);
 leather(body,0,-.265,.01,.675,.075,.29,.035,edge);
 leather(body,0,-.105,.145,.673,.369,.033,.049,skin);
 leather(body,0,.069,.17,.673,.032,.018,.012,edge);
 for(let d of [-1,1]){
  const x=.222*d;
  leather(body,.32*d,-.057,0,.054,.44,.28,.024,edge);
  leather(body,x,-.094,.181,.074,.396,.018,.03,edge);
  for(let i=0;i<15;i++)for(let dx of [-.025,.025])
   box(body,thread,x+dx,.063-i*.022,.198,.002,.011,.002);
  for(let y of [-.202,.021])oval(body,brass,x,y,.197,.012,.007,.006,10);
  for(let u of [-1,1]){
   rod(body,brass,[x+.041*u,-.122,.202],[x+.041*u,-.055,.202],.005);
   rod(body,brass,[x-.041,-.088+.033*u,.201],[x+.041,-.088+.033*u,.201],.005)
  }
  rod(body,brass,[x,-.124,.202],[x,-.075,.208],.005);
  for(let i=0;i<8;i++)box(body,thread,d*(.014+i*.022),-.245,.173,.013,.002,.002)
 }
 leather(lid,0,-.173,0,.668,.343,.023,.052,edge);
 leather(lid,0,-.175,-.019,.586,.263,.004,.046,skin);
 // Open towards the back. The hinge remains on the bag throughout the shot.
 path(lid,edge,.021,[[-.128,-.317,0],[-.094,-.414,0],[.094,-.414,0],[.128,-.317,0]],15,8);
 for(let d of [-1,1]){
  leather(lid,d*.22,-.207,-.028,.051,.23,.012,.024,edge);
  for(let i=0;i<3;i++)oval(lid,brass,.22*d,-.25+i*.065,-.043,.008,.008,.005,9)
 }
 bake(body);bake(lid);
 const stamp=canvas(256,256,(c,w,h)=>{
  c.translate(128,128);c.fillStyle='#542f16';c.beginPath();c.arc(0,0,124,0,2*pi);c.fill();
  c.strokeStyle=c.fillStyle='#c9a568';c.lineWidth=7;
  for(let r of [118,103]){c.beginPath();c.arc(0,0,r,0,2*pi);c.stroke()}
  c.textAlign='center';c.font='bold 70px Georgia';c.fillText('XVII',0,33)
 });
 mesh(body,new T.CircleGeometry(.069,32),new T.MeshBasicMaterial({map:stamp}),0,-.092,.175);
 ring(body,brass,0,-.092,.175,.064,.004,32);
 // Match the existing inventory depth range. Keep all faces mutually occluded,
 // while the front wall of a parked mine cart stays behind the satchel.
 root.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material;
  m.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n gl_Position.z=mix(-gl_Position.w,gl_Position.z,.045);');
   if(m.isMeshStandardMaterial)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=.45+.84*max(dot(normal,normalize(vec3(-.6,.8,1.))),0.);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey=()=> 'ore-satchel-320';
 });
 return {root,update(t){
  const f=T.MathUtils.smoothstep(t,.11,.68)*(1-T.MathUtils.smoothstep(t,3.54,4.14));
  lid.rotation.x=-1.24-1.68*f;
  root.rotation.y=.126*Math.sin(t*1.62)
 },dispose(){
  const materials=new Set();
  root.traverse(o=>{if(o.isMesh){materials.add(o.material);o.geometry.dispose()}});
  materials.forEach(m=>m.dispose());stamp.dispose();root.removeFromParent()
 }}
}
