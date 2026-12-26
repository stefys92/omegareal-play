import * as T from 'three';
import {obj,mesh,mat,grain,box,oval,cyl,ring,rod,path,lathe,bake,canvas,black,patina,gold,ivory,pi,tau} from './craft.mjs';
import {plaque,hitbox} from './focus.mjs';
import {payroll,deaths,falseShift,aligned,signs} from './rules319.mjs';
import {fire} from './night-wick.mjs';
const oak=grain('noce-220',0x966449),iron=grain('metallo_arrugginito',0x887465,.59,.31),velvet=grain('lino_trama_v8',0x861c34),bone=mat(0xbdb6a4,.06,.33),wine=mat(0x5d0917),gem=mat(0x278e68,.56,.14,0x094333);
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
 box(door,black,.327,.16,0,.652,.391,.036);
 for(let d of [-1,1]){box(door,patina,.327,.16+d*.171,.022,.61,.009,.01);box(door,patina,.327+d*.304,.16,.022,.009,.351,.01)}
 for(let i=0;i<3;i++)ring(door,i===1?gold:patina,.327,.16,.029,.098-i*.019,.009);
 for(let j=0;j<4;j++){const a=j*pi/2;rod(door,gold,[.327,.16,.043],[.327+.103*Math.sin(a),.16+.103*Math.cos(a),.058],.008)}
 bake(stand);bake(door);
 const mount=obj(parent,0,.316,.044);mount.scale.setScalar(.54);const root=obj(mount),base=obj(root);
 box(base,oak,0,-.056,0,1.54,.047,1.01);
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
  const c=textures[d].image,a=c.getContext('2d');a.drawImage(patinaPaper.image,0,0);
  const title=(s,x,y,size,style='',w=813)=>{a.fillStyle='#31170a';a.font=style+' '+size+'px Georgia';a.textAlign='center';a.fillText(s,x,y,w)};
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
   row.forEach((s,l)=>title(s,cols[l],y+77,l?50:47,'italic',l?(d?240:139):d?451:290));
  }
  title('Folio   '+(page[d]+1)+'  /  '+(d?2:3),450,980,35,'italic');
  textures[d].needsUpdate=true
 }
 for(let d=0;d<2;d++){
  const x=(d-.5)*.68,t=canvas(900,1030,()=>{});textures.push(t);draw(d);
  const paper=flat(root,new T.MeshBasicMaterial({map:t}),x,.043,0,.636,.728);panels.push(paper);
  for(let k=0;k<5;k++)targets.push(hitbox(root,x,.052,((402+k*116)/1030-.5)*.728,.59,.01,.081));
 }
 for(let d=0;d<2;d++)for(let m of [-1,1])targets.push(plaque(root,m===-1?'‹   Prima':'Dopo   ›',.265,.071,(d-.5)*.68+m*.15,.051,.412,true));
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
 const root=obj(parent),base=obj(root),hinge=obj(root,0,.08,-.286),bars=[],targets=[],notches=[1,3,2],positions=[0,0,0];
 box(base,oak,0,-.008,0,.95,.096,.61);box(base,wine,0,.043,0,.84,.019,.517);
 for(let d of [-1,1]){box(base,patina,.446*d,.069,0,.035,.092,.592);box(base,oak,0,.068,.282*d,.914,.088,.028)}
 const seat=oval(hinge,velvet,0,.076,.287,.479,.106,.326,38);
 for(let i=0;i<3;i++){
  const x=(i-1)*.201;
  for(let j=0;j<3;j++){const z=.173+j*.112;
   stud(hinge,x,.072+.106*Math.sqrt(1-(x/.48)**2-((z-.287)/.325)**2),z)}
 }
 for(let i=0;i<75;i++){let a=tau*i/75;stud(hinge,.471*Math.sin(a),.086,.287+.317*Math.cos(a),patina)}
 const petal=mat(0xbb0926,.08,.54,0x640310);
 for(let i=0;i<3;i++){
  const o=oval(hinge,petal,.271+.018*Math.sin(i*2),.097,.552+.02*Math.cos(i*2),.015,.004,.031,14);
  o.rotation.set(.37,i*2,.21)
 }
 bake(hinge);bake(base);
 const clasp=obj(hinge,0,.218,.314);
 box(clasp,oak,0,-.026,0,.6,.052,.343);
 for(let i=0;i<3;i++){
  const x=(i-1)*.183;
  box(clasp,patina,x,.004,0,.079,.011,.264);box(clasp,black,x,.011,0,.049,.008,.23);
  for(let j=0;j<4;j++)for(const d of [-1,1])box(clasp,j===notches[i]?ivory:gold,x+.055*d,.014,(j-1.5)*.06,.029,.006,j===notches[i]?.014:.003);
  const bar=obj(clasp,x,.029,-.09);
  cyl(bar,gold,0,0,0,.032,.028,.039,22);cyl(bar,wine,0,.016,0,.021,.009);
  bars.push(bar);targets.push(hitbox(clasp,x,.038,0,.168,.085,.303))
 }
 let api;
 return {root,eye:[0,1.16,.41],at:[0,.184,0],span:.879,ratio:1.32,
  reset(){positions.fill(0);bars.forEach(b=>b.position.z=-.09)},
  begin(a){api=a;a.bind(targets);a.say('Porta i tre cursori sulle cuciture chiare. Ogni fermo muove anche il successivo.')},
  select(i){for(let j of [i,(i+1)%3])positions[j]=(positions[j]+1)%4;if(aligned(positions))api.finish()},
  tick(dt){bars.forEach((b,j)=>b.position.z=T.MathUtils.lerp(b.position.z,(positions[j]-1.5)*.06,1-Math.exp(-19*dt)))},
  reveal(f){hinge.rotation.x=-f*1.32}
 }
}
export function blade(parent){
 const root=obj(parent),tray=obj(root),pieces=[],buttons=[],slot=[],order=[3,1,0,2];
 box(tray,oak,0,-.031,0,1.42,.09,.788);box(tray,velvet,0,.018,0,1.34,.019,.714);
 for(let d of [-1,1]){box(tray,gold,d*.676,.032,0,.007,.005,.73);box(tray,gold,0,.032,d*.364,1.35,.005,.007)}
 // Each fracture uses the same edge on both sides.
 const metal=mat(0x9ca9b0,.5,.21,0x353330);
 const edges=[[[0,-.063],[0,.063]],[[.235,-.063],[.201,-.024],[.27,.022],[.23,.063]],[[.474,-.061],[.53,-.01],[.457,.029],[.486,.06]],[[.76,0]]];
 for(let i=0;i<4;i++){
  const part=obj(root),x=(order[i]-1.5)*.323;
  if(!i){
   rod(part,oak,[-.134,0,0],[.118,0,0],.042,.031,20);
   for(let j=0;j<9;j++)ring(part,gold,-.111+j*.024,0,0,.039-j*.00065,.0035,16).rotation.y=pi/2;
   rod(part,patina,[.126,0,-.134],[.126,0,.134],.016,.016);oval(part,gold,.128,0,0,.042,.037,.041);
   for(let d of [-1,1])oval(part,gold,.126,0,d*.132,.018);
   oval(part,wine,-.127,0,0,.045)
  }else{
   const a=[...edges[i-1],...edges[i].slice().reverse()],shape=new T.Shape();
   a.forEach(([u,v],k)=>shape[k?'lineTo':'moveTo'](u-.245*(i-1)-.12,v));shape.closePath();
   const steel=mesh(part,new T.ExtrudeGeometry(shape,{depth:.012,bevelSegments:2,bevelSize:.003,bevelThickness:.004}),metal,0,.007,0);
   steel.rotation.x=pi/2;
   box(part,patina,-.028,.012,0,i===3?.128:.175,.002,.006);
   for(let j=0;j<9;j++)oval(part,wine,-.094+.018*j,.013,.024*Math.sin(i+j),.009,.002,.005,7)
  }
  bake(part);pieces.push(part);slot.push(i===0?-.395:-.148+.245*(i-1));
  part.position.set(x,.076,.156);buttons.push(hitbox(root,x,.09,.156,.311,.09,.278));
 }
 box(tray,black,0,.034,-.14,1.094,.009,.14);box(tray,black,-.27,.034,-.14,.06,.01,.262);
 bake(tray);
 let api,next=0;
 return {root,eye:[0,1.56,.24],at:[0,0,0],span:1.032,ratio:1.53,
  reset(){next=0;pieces.forEach((v,i)=>{v.position.set((order[i]-1.5)*.323,.076,.156);buttons[i].userData.disabled=false})},
  begin(a){api=a;a.bind(buttons);a.say('Ricomponi il pugnale. Parti dall’elsa e fai combaciare i tagli fino alla punta.')},
  select(i){if(i!==next)return api.say('Questa frattura non combacia. Osserva il profilo dei bordi.');
   pieces[i].position.set(slot[i],.079,-.14);buttons[i].userData.disabled=true;next++;
   if(next===4)api.finish();else api.say(next+' / 4 · Ora cerca il bordo complementare.')
  },reveal(f){root.visible=f===0}
 }
}

export function oven(parent){
 const root=obj(parent),stone=grain('calcare-220',0xb28e6c),set=obj(root),hinge=obj(root,0,.041,.217);
 const hatch=box(hinge,iron,0,.215,0,.748,.409,.061);box(hinge,patina,0,.301,.058,.419,.038,.057);
 const plate=[],lights=[],pads=[],stove=mat(0xff511a,.21,.23,0xee2905);
 box(set,stone,0,-.469,0,1.52,.936,.801);
 box(set,black,0,.248,-.288,1.086,.688,.226);
 for(let d of [-1,1])box(set,stone,d*.544,.31,-.01,.285,.62,.65);
 box(set,iron,0,.023,.023,.841,.048,.612);
 for(let j=0;j<15;j++){
  const a=(j+.5)*pi/15;box(set,j%2?stone:oak,.529*Math.cos(a),.493+.41*Math.sin(a),.011,.111,.251,.66).rotation.z=a-pi/2;
  oval(set,stove,.316*Math.cos(a),.066,-.085-.04*Math.sin(j),.068,.022,.03)
 }
 box(set,stone,0,1.03,-.254,.39,.825,.32);box(set,oak,0,-.057,.487,1.65,.083,.46);
 for(let d of [-1,1]){box(set,oak,d*.681,-.532,.565,.081,.942,.092);fire(root,d*.572,.738,.319,.8);cyl(set,ivory,d*.572,.646,.319,.031,.18)}
 const colors=[0xba68ff,0xffac20,0xff3541,0x2def9a];
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.381;
  const m=mat(0xebe0cb,.15,.28,colors[i]);m.emissiveIntensity=0;lights.push(m);
  const a=lathe(root,m,x,.003,.521,[[0,0],[.088,0],[.157,.034],[.163,.044],[.155,.054],[.096,.025],[0,.023]],40);
  rim(set,gold,x,.051,.521,.153,.004);rim(set,patina,x,.031,.521,.108,.004);
  for(let k=0;k<=i;k++)box(set,patina,x+(k-i*.5)*.022,.03,.521,.008,.005,.071);
  pads.push(hitbox(root,x,.052,.521,.347,.086,.344));plate.push(a)
 }
 bake(set);bake(hinge);
 let pattern=[],step=0,round=3,watch=0,lit=-1,blink=0,api;
 const perform=()=>{watch=.001;step=0;api.say('Osserva i piatti · Brindisi '+(round-2)+' / 3')};
 return {root,eye:[0,1.24,1.7],at:[0,.29,.26],span:1.55,ratio:1.15,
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
   lights.forEach((m,k)=>{m.emissiveIntensity=k===lit?1.86:0;m.color.setHex(k===lit?colors[k]:0xb19773);plate[k].position.y=k===lit?.033:.003})
  },
  exit(){lights.forEach((m,i)=>{m.color.setHex(0xb19773);m.emissiveIntensity=0;plate[i].position.y=.003})},
  reveal(f){hinge.rotation.x=1.44*f}
 }
}
export function envy(parent){
 const root=obj(parent),set=obj(root),tiles=[],lamps=[],marks=['☾','♢','☼','✧','♧'];
 const map=canvas(1024,414,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,w,h);for(const [x,c] of [[0,'#2d6555'],[.47,'#122622'],[1,'#56a786']])grad.addColorStop(x,c);
  g.fillStyle=grad;g.fillRect(0,0,w,h);g.translate(w/2,h/2);g.scale(-1,1);
  g.textAlign='center';g.fillStyle='#ffedb9';g.font='110px Segoe UI Symbol';g.fillText('→  '+signs.map(k=>marks[k]).join('  '),0,29,943);
  for(let j=0;j<23;j++){g.fillStyle='#cdfaea09';g.rotate(.01);g.fillRect(-451+j*32,-245,33,543)}
 });
 const mirror=mesh(set,new T.CircleGeometry(1,64),new T.MeshBasicMaterial({map}),0,.36,-.141);mirror.scale.set(.807,.313,1);
 for(let i=0;i<4;i++)ring(set,i%2?patina:gold,0,.36,-.144,1+i*.047,.019,64).scale.set(.811,.323,.73);
 for(let k=0;k<5;k++){
  const x=(k-2)*.3,m=mat(0x183f30,.3,.28,0x11dd8b);m.emissiveIntensity=0;
  cyl(set,patina,x,0,.207,.142,.046,.16,8);
  const b=cyl(root,m,x,.031,.207,.127,.039,.127,8);lamps.push(m);
  const t=canvas(160,160,(g)=>{g.fillStyle='#fff4c4';g.font='118px Segoe UI Symbol';g.textAlign='center';g.fillText(marks[k],80,119)});
  flat(set,new T.MeshBasicMaterial({map:t,transparent:true}),x,.053,.207,.199,.199);
  tiles.push(hitbox(root,x,.06,.207,.269,.079,.253))
 }
 bake(set);let api,seq=[];
 return {root,eye:[0,1.36,1.86],at:[0,.265,0],span:1.26,ratio:1.53,
  reset(){seq=[];lamps.forEach(m=>m.emissiveIntensity=0)},
  begin(a){api=a;api.bind(tiles);a.say('Il riflesso mente. Segui la freccia e tocca i cinque intarsi del mosaico.')},
  select(i){if(i!==signs[seq.length]){seq=[];lamps.forEach(m=>m.emissiveIntensity=0);return api.say('La traccia si spegne. Cerca il verso della freccia nello specchio.')}
   lamps[i].emissiveIntensity=.65;seq.push(i);if(seq.length===5)api.finish()},
  reveal(f){root.position.y=-.48*f;root.visible=f<.96}
 }
}
