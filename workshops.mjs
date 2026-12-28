import * as T from 'three';
import {shade,china,border,corners,fleuron} from './villa-details.mjs';
import {obj,mesh,mat,grain,box,oval,cyl,ring,rod,path,lathe,bake,canvas,black,patina,gold,ivory,pi,tau} from './craft.mjs?v=323';
import {plaque,hitbox} from './focus.mjs';
import {payroll,deaths,falseShift,aligned,signs} from './rules319.mjs';
import {candles} from './night-wick.mjs';
const oak=grain('noce-220',0x966449),iron=grain('metallo_arrugginito',0x887465,.59,.31),velvet=grain('lino_trama_v8',0x861c34),bone=mat(0xbdb6a4,.06,.33),wine=mat(0x5d0917),gem=mat(0x278e68,.56,.14,0x094333);
const damask=grain('velluto_damasco_v9',0xb16e63,.9);
const brass=grain('metallo_arrugginito',0xf3cb8b,.76,.35);
const silk=mat(0xe4c68e,.27,.54);
const flat=(p,m,x,y,z,w,h)=>{const a=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z);a.rotation.x=-pi/2;return a};
const stud=(p,x,y,z,m=gold)=>oval(p,m,x,y,z,.009,.006,.009,9);
function rim(p,m,x,y,z,r,w=.004){const a=ring(p,m,x,y,z,r,w,36);a.rotation.x=pi/2;return a}
export function registers(parent){
 parent.rotation.y=-pi/2;iron.emissiveMap=iron.map;iron.emissive.setHex(0x86563d);
 const stand=obj(parent),door=obj(parent,-.327,-.119,.185);
 box(stand,oak,0,-.224,.004,.822,.054,.475);
 for(const d of [-1,1]){
  box(stand,patina,d*.382,-.224,.004,.022,.061,.49);
  for(const z of [-.157,.157])lathe(stand,oak,d*.324,-1.14,z,[[0,0],[.063,0],[.064,.05],[.049,.09],[.033,.16],[.045,.72],[.066,.80],[.069,.9],[0,.9]],16)
 }
 box(stand,iron,0,.043,-.092,.704,.484,.154);
 for(let d of [-1,1]){
  box(stand,iron,d*.336,.044,.08,.037,.478,.209);box(stand,iron,0,.044+d*.219,.085,.67,.046,.2);
  for(let i=0;i<8;i++)stud(stand,(i-3.5)*.084,.044+d*.22,.195)
 }
 box(stand,velvet,0,-.139,.08,.631,.032,.205);
 box(door,iron,.327,.16,0,.652,.391,.036);
 box(door,velvet,.327,.16,-.021,.565,.298,.012);
 for(let d of [-1,1]){
  box(door,patina,.327,.16+d*.153,-.029,.588,.013,.012);
  box(door,patina,.327+d*.291,.16,-.029,.012,.317,.012);
  for(let i=0;i<5;i++)oval(door,patina,.327+d*.264,.065+.046*i,-.028,.009,.009,.008,8);
  cyl(door,patina,.004,.16+d*.113,.008,.024,.094)
 }
 const medallion=canvas(256,256,(g,w,h)=>{
  g.fillStyle='#503423';g.fillRect(0,0,w,h);g.translate(128,128);g.textAlign='center';
  g.lineWidth=7;g.strokeStyle=g.fillStyle='#c39855';
  for(let r of [98,116]){g.beginPath();g.arc(0,0,r,0,tau);g.stroke()}
  g.font='bold 62px Georgia';g.fillText('XVII',0,20)
 });
 mesh(door,new T.CircleGeometry(.098,36),new T.MeshStandardMaterial({map:medallion,emissiveMap:medallion,emissive:0x836249}),.327,.16,-.031).rotation.y=pi;
 for(let d of [-1,1]){box(door,patina,.327,.16+d*.171,.022,.61,.009,.01);box(door,patina,.327+d*.304,.16,.022,.009,.351,.01)}
 for(let i=0;i<3;i++)ring(door,i===1?gold:patina,.327,.16,.029,.098-i*.019,.009);
 for(let j=0;j<4;j++){const a=j*pi/2;rod(door,gold,[.327,.16,.043],[.327+.103*Math.sin(a),.16+.103*Math.cos(a),.058],.008)}
 bake(stand);bake(door);
 const mount=obj(parent,0,.316,.044);mount.scale.setScalar(.54);const root=obj(mount),base=obj(root);
 box(base,oak,0,-.056,0,1.54,.047,1.01);
 border(base,patina,0,-.031,0,1.501,.963);
 corners(base,gold,1.49,.95,-.027,.073);
 for(let d of [-1,1]){
  const x=d*.34;
  shade(base,x,-.03,.024,.91,1.02);
  for(let side of [-1,1])box(base,patina,x+side*.322,-.01,0,.022,.053,.746);
  box(base,d<0?wine:gem,x+.164,.018,-.376,.051,.003,.121)
 }
 // Reuse two bound page blocks. Only the sheets and the ribbon change when paging.
 for(let d of [-1,1]){
  const x=d*.34;
  box(base,d<0?wine:gem,x,-.018,0,.662,.038,.76);
  for(let i=0;i<6;i++)box(base,i%2?bone:ivory,x,.002+.006*i,.001*i,.638-i*.002,.007,.718);
  box(base,patina,x-d*.311,.027,0,.011,.01,.717)
 }
 bake(base);
 const textures=[],panels=[],targets=[],selection=[-1,-1],page=[0,0];let api;
 const patinaPaper=canvas(900,1030,(a,w,h)=>{
  const g=a.createRadialGradient(420,490,20,391,428,770);g.addColorStop(0,'#ffefcc');g.addColorStop(.71,'#e1bd87');g.addColorStop(1,'#804b23');
  a.fillStyle=g;a.fillRect(0,0,w,h);
  for(let i=0;i<24000;i++){a.fillStyle=i%2?'#401c0917':'#fffce82a';a.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*3)}
  for(let j=0;j<82;j++){const x=Math.random()*w,y=Math.random()*h;a.fillStyle='#95411112';a.beginPath();a.arc(x,y,Math.random()*14,0,tau);a.fill()}
  a.strokeStyle='#77462a';a.lineWidth=2;a.strokeRect(21,27,858,978);a.strokeRect(27,34,846,965)
 });
 function draw(d){
  const c=textures[d].image,a=c.getContext('2d'),w=c.width,h=c.height;a.drawImage(patinaPaper.image,0,0);
  const fold=a.createLinearGradient(0,0,w,0);
  for(const [u,c] of [[0,'#2d1001ac'],[.049,'#481b0666'],[.125,'#fff5cd14'],[.77,'#ffe7b717'],[.977,'#7c3d0b1a'],[1,'#37140478']])fold.addColorStop(u,c);
  a.fillStyle=fold;a.fillRect(0,0,w,h);
  for(const y of [62,243,781,959]){a.fillStyle='#522607';a.beginPath();a.ellipse(20,y,6,9,0,0,tau);a.fill();a.fillStyle='#b1904f';a.fillRect(0,y-3,23,6)}
  const title=(s,x,y,size,style='',w=813)=>{a.fillStyle='#240f06';a.font=style+' '+size+'px Georgia';a.textAlign='center';a.fillText(s,x,y,w)};
  title(d?'Registro dei defunti':'Libro delle paghe',450,124,80,'italic');
  title('POZZO  XVII     ·     16 OTTOBRE 1897',450,195,34,'bold');
  const cols=d?[315,706]:[192,426,591,764],heads=d?['Nome','Decesso']:['Nome','Inizio','Fine','Lire'];
  for(let k=0;k<heads.length;k++)title(heads[k],cols[k],292,43,'italic');
  a.strokeStyle='#8c4736aa';a.lineWidth=2;
  for(let i=0;i<=6;i++){a.beginPath();a.moveTo(42,228+i*116);a.lineTo(859,228+i*116);a.stroke()}
  for(const x of (d?[556]:[342,512,671]))a.fillRect(x,228,1.5,696);
  for(let k=0;k<5;k++){
   const j=5*page[d]+k,y=344+k*116;
   if(selection[d]===j){a.fillStyle='#8c3f1970';a.fillRect(42,y,817,116)}
   const row=(d?deaths:payroll)[j];
   row.forEach((s,l)=>title(s,cols[l],y+77,l?52:47,'bold',l?(d?240:139):d?451:290));
  }
  a.strokeStyle=d?'#6c2f27':'#2f463c';a.lineWidth=12;
  a.beginPath();a.moveTo(48,927);a.lineTo(852,927);a.stroke();
  title((d?'Decessi':'Paghe')+'    ·    '+(page[d]+1)+'  /  '+(d?2:3),450,980,35,'italic');
  textures[d].needsUpdate=true
 }
 for(let d=0;d<2;d++){
  const x=(d-.5)*.68,t=canvas(900,1030,()=>{});textures.push(t);draw(d);
  const paper=flat(root,new T.MeshBasicMaterial({map:t}),x,.043,0,.636,.728);panels.push(paper);
  for(let k=0;k<5;k++)targets.push(hitbox(root,x,.052,((402+k*116)/1030-.5)*.728,.59,.01,.081));
 }
 for(let d=0;d<2;d++)for(let m of [-1,1])targets.push(plaque(root,(m<0?'‹  ':'')+(d?'Decessi':'Paghe')+(m>0?'  ›':''),.265,.071,(d-.5)*.68+m*.15,.051,.412,true));
 return {root,door,eye:[0,1.55,.14],at:[0,.017,.041],span:1.168,ratio:1.28,
  reset(){page.fill(0);selection.fill(-1);draw(0);draw(1)},
  begin(a){api=a;api.bind(targets);api.say('Chi ha iniziato il turno dopo la morte? Abbina la paga al decesso. Sfoglia i due libri.')},
  select(j){
   if(j>=10){const d=j>=12?1:0,n=d?2:3;page[d]=(page[d]+(j%2?1:-1)+n)%n;draw(d);return}
   const d=j<5?0:1;selection[d]=page[d]*5+j%5;draw(d);
   if(selection.includes(-1)){api.say((d?deaths:payroll)[selection[d]][0]+' · Cerca la voce corrispondente nell’altro libro.');return}
   if(falseShift(...selection))return api.finish();
   api.say(payroll[selection[0]][0]!==deaths[selection[1]][0]?'I due nomi sono diversi.':'Era ancora vivo quando è entrato. Confronta gli orari di inizio.');
   selection.fill(-1);draw(0);draw(1)
  },reveal(f){door.rotation.y=-1.74*f}
 }
}

export function upholstery(parent){
 const root=obj(parent),base=obj(root),hinge=obj(root,0,.166,-.286),bars=[],targets=[],notches=[1,3,2],positions=[0,0,0];
 box(base,oak,0,-.008,0,.95,.096,.61);box(base,wine,0,.043,0,.84,.019,.517);
 // Butt joints: side rails stop at the inside face of the walnut cross rails.
 const railDepth=.028, halfDepth=.296, halfWidth=.4635;
 for(const d of [-1,1]){
  box(base,oak,.446*d,.091,0,.035,.136,2*(halfDepth-railDepth));
  box(base,oak,0,.091,(halfDepth-railDepth/2)*d,2*halfWidth,.136,railDepth);
 }
 // Rounded upholstery with a diamond-tufted face, instead of a sphere with stretched UVs.
 const skin=new T.SphereGeometry(1,56,28),xyz=skin.attributes.position;
 const curve=n=>Math.sign(n)*Math.abs(n)**.55;
 for(let k=0;k<xyz.count;k++){
  const x=.469*curve(xyz.getX(k)),z=.316*curve(xyz.getZ(k)),y=curve(xyz.getY(k));
  const seam=Math.pow(Math.abs(Math.cos((x/.166+z/.127)*pi)),32)+Math.pow(Math.abs(Math.cos((x/.166-z/.127)*pi)),32);
  xyz.setXYZ(k,x,.104*y-.005*seam*Math.max(0,y),z);
  skin.attributes.uv.setXY(k,x*1.52+.5,-z*1.52+.5)
 }
 // The original bench supports the cushion. A small brass loop lifts the lid.
 for(const d of [-1,1])stud(base,d*.09,.093,.299);
 path(base,gold,.009,[[-.09,.093,.299],[-.064,.074,.329],[0,.056,.335],[.064,.074,.329],[.09,.093,.299]],14,6);
 skin.computeVertexNormals();mesh(hinge,skin,damask,0,.076,.287);
 for(let d of [-1,1]){
  for(let i=0;i<5;i++){
   const z=.287+.105*(i-2),x=d*(i%2?.387:.35);
   oval(hinge,patina,x,.163,z,.015,.008,.015,10)
  }
  for(let z of [.051,.525])fleuron(hinge,silk,d*.295,.165,z,.057,z>.2?pi:0)
 }
 shade(base,0,.054,0,.89,.596);
 for(let i=0;i<3;i++){
  const x=(i-1)*.201;
  for(let j=0;j<3;j++){const z=.173+j*.112;
   stud(hinge,x,.072+.106*Math.sqrt(1-(x/.48)**2-((z-.287)/.325)**2),z)}
 }
 const cord=[];
 for(let i=0;i<=80;i++){
  const a=tau*i/80,x=.47*curve(Math.sin(a)),z=.287+.316*curve(Math.cos(a));
  cord.push([x,.082,z]);if(!(i%2))stud(hinge,x,.091,z,patina)
 }
 path(hinge,gold,.0045,cord,92,5)
 const petal=mat(0xbb0926,.08,.54,0x640310);
 for(let i=0;i<3;i++){
  const o=oval(hinge,petal,.271+.018*Math.sin(i*2),.097,.552+.02*Math.cos(i*2),.015,.004,.031,14);
  o.rotation.set(.37,i*2,.21)
 }
 bake(hinge);bake(base);
 // The lock is recessed under the lid, not attached to the top of the cushion.
 const tray=obj(root,0,.082,-.175),clasp=obj(tray,0,0,.175);
 const filigree=obj(clasp);
 box(filigree,oak,0,-.026,0,.605,.052,.347);
 border(filigree,gold,0,.002,0,.597,.339);
 border(filigree,patina,0,.002,0,.573,.317);
 for(let d of [-1,1])for(let s of [-1,1])stud(filigree,d*.282,.006,s*.154);
 for(let i=0;i<3;i++){
  const x=(i-1)*.183;
  box(filigree,brass,x,.004,0,.079,.011,.264);box(filigree,black,x,.011,0,.049,.008,.23);
  border(filigree,gold,x,.013,0,.075,.259);
  for(const d of [-1,1]){
   stud(filigree,x,.011,d*.142);
   for(let j=0;j<4;j++)box(filigree,silk,x+d*(.045+j*.01),.02,(notches[i]-1.5)*.06,.007,.004,.014)
  }
  for(let j=0;j<4;j++)for(const d of [-1,1])box(filigree,j===notches[i]?ivory:gold,x+.055*d,.014,(j-1.5)*.06,.029,.006,j===notches[i]?.014:.003);
  // Low fader caps ride the four detents on each channel.
  const bar=obj(clasp,x,.027,-.09);
  box(bar,black,0,-.006,0,.026,.016,.028);
  box(bar,gold,0,.006,0,.095,.014,.042);
  box(bar,wine,0,.017,0,.083,.012,.038);
  box(bar,ivory,0,.024,0,.084,.003,.006);
  for(const z of [-.013,.013])box(bar,patina,0,.024,z,.078,.003,.003);
  bake(bar);shade(filigree,x,.017,0,.087,.276);
  bars.push(bar);targets.push(hitbox(clasp,x,.043,0,.173,.068,.303))
 }
 bake(filigree);let api,lift=0,unlocked=false;
 const {x,y,z}=parent.position;
 const eye=[x,y+.56,z-.32],at=[x,y+.048,z-.005];
 const lid=f=>{hinge.rotation.x=-1.24*f};
 return {root,world:true,eye,at,span:.349,ratio:1.55,
  reset(){lift=0;unlocked=false;tray.rotation.x=0;lid(0);positions.fill(0);bars.forEach(b=>b.position.z=-.09)},
  begin(a){
   api=a;lift=0;lid(0);a.bind(targets);
   a.say('Allinea le tre tacche d’avorio. Ogni cursore muove anche il successivo.')
  },
  select(i){
   if(lift<.7)return;
   for(const j of [i,(i+1)%3])positions[j]=(positions[j]+1)%4;
   if(aligned(positions)){
    unlocked=true;bars.forEach((b,j)=>b.position.z=(positions[j]-1.5)*.06);api.finish()
   }
  },
  tick(dt){
   lift=Math.min(1,lift+dt/.64);lid(T.MathUtils.smootherstep(lift,0,1));
   bars.forEach((b,j)=>b.position.z=T.MathUtils.lerp(b.position.z,(positions[j]-1.5)*.06,1-Math.exp(-19*dt)))
  },
  exit(){api=null;if(!unlocked)lid(0)},
  reveal(f){if(f>0||unlocked)lid(1);tray.rotation.x=-1.16*f}
 }
}
export function blade(parent){
 const root=obj(parent),tray=obj(root),pieces=[],buttons=[],slot=[],order=[3,1,0,2];
 box(tray,oak,0,-.031,0,1.42,.09,.788);box(tray,damask,0,.018,0,1.34,.019,.714);
 border(tray,patina,0,.032,0,1.312,.681);
 corners(tray,gold,1.303,.671,.036,.079);
 for(let i=0;i<4;i++)shade(tray,(i-1.5)*.323,.029,.161,.39,.245);
 for(const d of [-1,1])for(let k of [-.28,.28])stud(tray,d*.692,.017,k);
 for(let d of [-1,1]){box(tray,gold,d*.676,.032,0,.007,.005,.73);box(tray,gold,0,.032,d*.364,1.35,.005,.007)}
 // Each fracture uses the same edge on both sides.
 const metal=mat(0xdee5e9,.64,.34,0x171b22);
 // A common brushed bevel and central fuller across all three fractures.
 metal.map=canvas(512,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);
  for(const [u,v] of [[0,'#fbfff7'],[.09,'#fdfbe6'],[.12,'#617380'],[.45,'#bec9cf'],[.49,'#3f4a52'],[.52,'#d9ddd9'],[.53,'#e1e4dc'],[.89,'#7e919d'],[.915,'#fffef2'],[1,'#c7c1af']])g.addColorStop(u,v);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<2500;i++){c.fillStyle=i%3?'#190e052a':'#fefffa61';c.fillRect(i*67%511,i*i*47%257,8+i%33,.86)}
  for(let i=0;i<115;i++){
   const x=i*i*91%521,y=74+(i*61%91)+29*Math.cos(.049*x);
   c.fillStyle=i%4?'#5c160bc8':'#3b0a03ad';c.beginPath();c.ellipse(x,y,1+i%6,1+i%5,.41,0,tau);c.fill()
  }
 });
 const edges=[[[0,-.063],[0,.063]],[[.235,-.063],[.201,-.024],[.27,.022],[.23,.063]],[[.474,-.061],[.53,-.01],[.457,.029],[.486,.06]],[[.76,0]]];
 for(let i=0;i<4;i++){
  const part=obj(root),x=(order[i]-1.5)*.323;part.scale.setScalar(.866);
  if(!i){
   rod(part,oak,[-.134,0,0],[.118,0,0],.042,.031,20);
   for(let j=0;j<9;j++)ring(part,gold,-.111+j*.024,0,0,.039-j*.00065,.0035,16).rotation.y=pi/2;
   rod(part,patina,[.126,0,-.134],[.126,0,.134],.016,.016);oval(part,gold,.128,0,0,.042,.037,.041);
   for(let d of [-1,1]){
    oval(part,gold,.126,0,d*.132,.018);
    path(part,gold,.009,[[.124,0,d*.09],[.091,0,d*.133],[.064,0,d*.097],[.087,0,d*.081]],9,6)
   }
   rim(part,gold,.125,.032,0,.024,.004);
   oval(part,wine,.125,.037,0,.022,.009,.022);
   rim(part,patina,-.126,.008,0,.041,.008);
   oval(part,wine,-.127,0,0,.045)
  }else{
   const a=[...edges[i-1],...edges[i].slice().reverse()],shape=new T.Shape();
   a.forEach(([u,v],k)=>shape[k?'lineTo':'moveTo'](u-.245*(i-1)-.12,v));shape.closePath();
   const steel=mesh(part,new T.ExtrudeGeometry(shape,{depth:.012,bevelSegments:2,bevelSize:.003,bevelThickness:.004}),metal,0,.007,0);
   steel.rotation.x=pi/2;
   const attr=steel.geometry.attributes;
   for(let k=0;k<attr.uv.count;k++)attr.uv.setXY(k,(attr.position.getX(k)+.12+.245*(i-1))/.77,.5-attr.position.getY(k)/.128);
   for(let j=0;j<4;j++)oval(part,patina,-.084+j*.041,.012,0,.008,.002,.003,6)
  }
  bake(part);pieces.push(part);slot.push(i===0?-.395:-.148+.245*(i-1));
  part.position.set(x,.076,.156);buttons.push(hitbox(root,x,.09,.156,.311,.09,.278));
 }
 const groove=new T.Shape();
 const profile=[[-.573,0],[-.545,-.049],[-.301,-.044],[-.299,-.152],[-.246,-.152],[-.24,-.073],[.254,-.071],[.536,0]];
 [...profile,...profile.slice(1,-1).reverse().map(([x,z])=>[x,-z])].forEach(([x,z],i)=>groove[i?'lineTo':'moveTo'](x,z));
 groove.closePath();
 const recess=mesh(tray,new T.ShapeGeometry(groove),black,0,.032,-.14);recess.rotation.x=-pi/2;
 for(let z of [-.311,.003])box(tray,patina,0,.031,z,1.023,.003,.004);
 for(const d of [-1,1])fleuron(tray,gold,d*.588,.039,-.14,.067,-d*pi/2);
 bake(tray);
 let api,next=0;
 return {root,eye:[0,1.56,.563],at:[0,0,0],span:1.032,ratio:1.53,
  reset(){next=0;pieces.forEach((v,i)=>{v.position.set((order[i]-1.5)*.323,.076,.156);v.scale.setScalar(.866);buttons[i].userData.disabled=false})},
  begin(a){api=a;a.bind(buttons);a.say('Ricomponi il pugnale. Parti dall’elsa e fai combaciare i tagli fino alla punta.')},
  select(i){if(i!==next)return api.say('Questa frattura non combacia. Osserva il profilo dei bordi.');
   pieces[i].position.set(slot[i],.079,-.14);pieces[i].scale.setScalar(1);buttons[i].userData.disabled=true;next++;
   if(next===4)api.finish();else api.say(next+' / 4 · Ora cerca il bordo complementare.')
  },reveal(f){root.visible=f===0}
 }
}

export function oven(parent){
 const root=obj(parent),stone=grain('calcare-220',0xb28e6c),set=obj(root),pivot=obj(root,-.372,.041,.217),hinge=obj(pivot,.372,0,0);
 const cast=mat(0x302a28,.46,.54),ember=mat(0xd76b21,.24,.53,0xab3107);
 box(hinge,cast,0,.215,0,.748,.409,.061);
 box(hinge,iron,0,.217,.032,.679,.332,.014);
 for(let d of [-1,1]){
  box(hinge,patina,0,.217+d*.173,.043,.697,.012,.014);
  box(hinge,patina,d*.342,.217,.043,.012,.333,.014);
  for(let k=0;k<4;k++)oval(hinge,brass,d*.323,.085+k*.085,.054,.009);
  oval(hinge,patina,d*.172,.288,.061,.038,.041,.018);
  rod(hinge,brass,[d*.17,.288,.061],[d*.17,.288,.111],.019)
 }
 rod(hinge,oak,[-.193,.288,.116],[.193,.288,.116],.025,.025,20);
 for(let x of [-.184,-.14,.14,.184])ring(hinge,gold,x,.288,.116,.024,.004,16).rotation.y=pi/2;
 for(let j=0;j<7;j++){
  const x=(j-3)*.06;
  box(hinge,black,x,.144,.045,.032,.096,.008);
  box(hinge,ember,x,.144,.05,.012,.068,.003)
 }


 const plate=[],lights=[],pads=[],stove=mat(0xff511a,.21,.23,0xee2905);
 box(set,stone,0,-.469,0,1.52,.936,.801);
 const brick=grain('calcare-220',0x88553f),soot=grain('calcare-220',0x604439);
 for(let j=0;j<4;j++)for(let d of [-1,1]){
  box(set,j%2?stone:brick,d*.55,.077+j*.151,.17,.291,.143,.32);
  box(set,soot,d*.53,.149+j*.151,.186,.29,.008,.28)
 }
 for(let d of [-1,1]){
  box(set,stone,d*.538,.573,.052,.341,.074,.613);
  box(set,soot,d*.538,.621,.052,.309,.021,.628);
  box(set,patina,d*.563,-.016,.485,.024,.012,.39);
  // Mantel extensions clear the arch (front face z=.335) and plate controls.
  const x=d*.552;
  box(set,soot,x,.609,.405,.292,.046,.342);
  box(set,patina,x,.583,.421,.261,.012,.294);
  rod(set,patina,[x,.42,.316],[x,.58,.52],.016,.016,10);
  lathe(set,brass,x,.632,.464,[[0,0],[.072,0],[.079,.009],[.081,.022],[.075,.023],[.067,.014],[.042,.014],[.038,.041],[.034,.041],[.034,.022],[0,.022]],24);
  rim(set,gold,x,.653,.464,.078,.003)
 }
 box(set,soot,0,.355,-.324,1.086,.889,.156);
 const cavity=mat(0x261714,.18,.92);
 for(let j=0;j<7;j++){
  const y=.088+j*.112;
  for(let d of [-1,1])box(set,cavity,d*.193+.037*(j%2),y,-.234,.378,.106,.06)
 }
 // Cast-iron crown over the fire door, with slots in the raised sunburst.
 const crown=new T.Shape();crown.moveTo(-.396,.433);crown.lineTo(.396,.433);
 crown.bezierCurveTo(.394,.959,-.396,.959,-.396,.433);
 mesh(set,new T.ExtrudeGeometry(crown,{depth:.027,bevelSize:.003,bevelThickness:.004,bevelSegments:1}),cast,0,0,.185);
 for(let i=0;i<11;i++){
  const phi=(i+.5)*pi/11;
  rod(set,patina,[.091*Math.cos(phi),.466+.073*Math.sin(phi),.219],[.363*Math.cos(phi),.466+.292*Math.sin(phi),.219],.004,.012,8)
 }
 oval(set,brass,0,.483,.212,.077,.068,.025);
 ring(set,gold,0,.483,.233,.044,.004,24);
 for(let i=0;i<11;i++){
  const o=oval(set,i%2?cast:soot,.322*Math.cos(i*1.94),.062,-.129+.051*Math.sin(i),.084,.033,.052,9);o.rotation.y=i*2.52
 }
 for(let d of [-1,1])box(set,stone,d*.544,.31,-.01,.285,.62,.65);
 box(set,iron,0,.023,.023,.841,.048,.612);
 for(let j=0;j<15;j++){
  const a=(j+.5)*pi/15;const voussoir=new T.Shape();
  const da=pi/30-.006;
  [[.405,-da],[.657,-da],[.657,da],[.405,da]].forEach(([r,t],i)=>voussoir[i?'lineTo':'moveTo'](r*Math.cos(a+t),r*.84*Math.sin(a+t)));
  voussoir.closePath();
  const geo=new T.ExtrudeGeometry(voussoir,{bevelSize:.0014,bevelThickness:.003,bevelSegments:1,depth:.641});
  mesh(set,geo,j===7?stone:j%3===1?soot:brick,0,.493,-.309);
  oval(set,stove,.316*Math.cos(a),.075,-.094-.04*Math.sin(j),.033,.012,.018,8)
 }
 box(set,stone,0,1.03,-.254,.39,.825,.32);box(set,oak,0,-.057,.487,1.65,.083,.46);
 for(let d of [-1,1]){box(set,oak,d*.681,-.532,.565,.081,.942,.092);}
 const pair=candles(root,[-1,1].map(d=>({x:d*.552,y:.654,z:.464,r:.031,h:d<0?.153:.187})));
 const pose=new T.Matrix4();
 for(let i=0;i<2;i++){
  pair.tips.getMatrixAt(i,pose);
  pose.scale(new T.Vector3(.69,.69,.69));
  pair.tips.setMatrixAt(i,pose);
 }
 const colors=[0xba68ff,0xffac20,0xff3541,0x2def9a];
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.381;
  const m=mat(0xebe0cb,.15,.28,colors[i]);m.emissiveIntensity=0;lights.push(m);
  const a=obj(root,x,.003,.521);
  lathe(a,m,0,0,0,[[0,0],[.088,0],[.157,.034],[.163,.044],[.155,.054],[.096,.025],[0,.023]],40);
  rim(a,gold,0,.054,0,.155,.003);
  rim(a,patina,0,.032,0,.108,.002);
  china(a,0,.027,0);shade(set,x,-.014,.521,.351,.398);
  for(let k=0;k<=i;k++)box(a,black,(k-i*.5)*.022,.026,0,.008,.005,.071);
  bake(a);
  pads.push(hitbox(root,x,.052,.521,.347,.086,.344));plate.push(a)
 }
 for(const y of [.123,.374])cyl(set,patina,-.374,y,.217,.024,.094);
 lathe(set,iron,0,.057,.068,[[0,0],[.13,0],[.19,.027],[.201,.049],[.186,.053],[.13,.027],[0,.027]],40);
 rim(set,patina,0,.106,.068,.194,.006);
 shade(set,0,.086,.068,.31,.26);
 bake(set);bake(hinge);
 let pattern=[],step=0,round=3,watch=0,lit=-1,blink=0,api;
 const perform=()=>{watch=.001;step=0;api.say('Osserva i piatti · Brindisi '+(round-2)+' / 3')};
 return {root,eye:[0,1.36,1.88],at:[0,.345,.26],span:1.67,ratio:1.26,
  reset(){pattern=[];step=watch=blink=0;round=3;lit=-1;this.exit()},
  begin(a){api=a;api.bind(pads);if(!pattern.length)pattern=Array.from({length:5},()=>Math.floor(4*Math.random()));perform()},
  select(i){if(watch)return;if(i!==pattern[step]){api.fx('drop');perform();return}
   lit=i;blink=.26;if(++step===round){if(round===5){lights.forEach(m=>m.emissiveIntensity=0);api.finish()}else{round++;perform()}}},
  tick(dt){blink-=dt;
   if(watch){
    watch+=dt;const b=(watch-.76)/.83,j=Math.floor(b);
    if(j>=round){watch=0;lit=-1;api.say('Ripeti i '+round+' bagliori nello stesso ordine.')}
    else{const k=j>=0&&b-j<.69?pattern[j]:-1;if(k>=0&&k!==lit)api.fx('click');lit=k}
   }else if(blink<=0)lit=-1;
   lights.forEach((m,k)=>{m.emissiveIntensity=k===lit?1.12:0;m.color.setHex(k===lit?colors[k]:0xdbc39f);plate[k].position.y=k===lit?.033:.003})
  },
  exit(){lights.forEach((m,i)=>{m.color.setHex(0xdbc39f);m.emissiveIntensity=0;plate[i].position.y=.003})},
  reveal(f){pivot.rotation.y=-1.81*f}
 }
}
export function envy(parent){
 const root=obj(parent),set=obj(root),tiles=[],lamps=[],marks=['☾','♢','☼','✧','♧'];
 const map=canvas(1024,414,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,w,h);for(const [x,c] of [[0,'#2d6555'],[.47,'#122622'],[1,'#56a786']])grad.addColorStop(x,c);
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  const haze=g.createRadialGradient(512,184,114,512,207,517);
  haze.addColorStop(0,'#071e21ad');haze.addColorStop(.71,'#06202088');haze.addColorStop(.94,'#9bffe42c');haze.addColorStop(1,'#d7c58c77');
  g.fillStyle=haze;g.fillRect(0,0,w,h);
  for(let i=0;i<1200;i++){
   const a=i*1.773,r=.84+.16*Math.sin(i*12.71);
   g.fillStyle=i%4?'#040e0e44':'#e6ce973d';g.fillRect(512+505*r*Math.sin(a),207+202*r*Math.cos(a),2+i%8,2+i%6)
  }
  g.translate(w/2,h/2);g.scale(-1,1);
  g.textAlign='center';g.fillStyle='#ffedb9';g.font='110px Segoe UI Symbol';g.fillText('→  '+signs.map(k=>marks[k]).join('  '),0,29,943);
  for(let j=0;j<23;j++){g.fillStyle='#cdfaea09';g.rotate(.01);g.fillRect(-451+j*32,-245,33,543)}
 });
 const mirror=mesh(set,new T.CircleGeometry(1,64),new T.MeshBasicMaterial({map}),0,.36,-.141);mirror.scale.set(.807,.313,1);
 for(let i=0;i<4;i++)ring(set,i%2?patina:gold,0,.36,-.144,1+i*.047,.019,64).scale.set(.811,.323,.73);
 const jade=grain('pietra_muschio',0x315544);
 box(set,oak,0,-.086,.164,1.766,.132,.529);
 box(set,jade,0,-.019,.164,1.726,.031,.474);
 border(set,patina,0,-.001,.164,1.704,.458,.011);
 for(let d of [-1,1]){
  lathe(set,patina,d*.806,-.02,-.059,[[0,0],[.083,0],[.084,.055],[.053,.091],[.03,.168],[.033,.318],[.063,.341],[.043,.389],[0,.409]],16);
  oval(set,gem,d*.806,.415,-.059,.038,.071,.038);
  path(set,gold,.009,[[.75*d,.054,-.082],[.63*d,.115,-.082],[.445*d,.05,-.082],[.163*d,.013,-.082]],16,6)
 }
 for(let i=0;i<44;i++){
  const a=i*tau/44;
  oval(set,i%4?gold:gem,.885*Math.cos(a),.36+.362*Math.sin(a),-.123,.015,.015,.014,9)
 }
 for(let k=0;k<5;k++){
  const x=(k-2)*.3,m=mat(0x183f30,.3,.28,0x119965);m.emissiveIntensity=0;
  cyl(set,brass,x,0,.207,.142,.046,.15,8);
  rim(set,gold,x,.039,.207,.13,.004,8);
  for(let i=0;i<8;i++)stud(set,x+.114*Math.cos(i*pi/4),.052,.207+.114*Math.sin(i*pi/4));
  const b=cyl(root,m,x,.031,.207,.127,.039,.127,8);lamps.push(m);
  const t=canvas(160,160,(g)=>{g.fillStyle='#fff4c4';g.font='118px Segoe UI Symbol';g.textAlign='center';g.fillText(marks[k],80,119)});
  flat(set,new T.MeshBasicMaterial({map:t,transparent:true}),x,.053,.207,.199,.199);
  tiles.push(hitbox(root,x,.06,.207,.269,.079,.253))
 }
 bake(set);let api,seq=[];
 return {root,eye:[0,1.36,1.86],at:[0,.265,0],span:1.49,ratio:1.53,
  reset(){seq=[];lamps.forEach(m=>m.emissiveIntensity=0)},
  begin(a){api=a;api.bind(tiles);a.say('Il riflesso mente. Segui la freccia e tocca i cinque intarsi del mosaico.')},
  select(i){if(i!==signs[seq.length]){seq=[];lamps.forEach(m=>m.emissiveIntensity=0);return api.say('La traccia si spegne. Cerca il verso della freccia nello specchio.')}
   lamps[i].emissiveIntensity=.42;seq.push(i);if(seq.length===5)api.finish()},
  reveal(f){root.position.y=-.48*f;root.visible=f<.96}
 }
}
