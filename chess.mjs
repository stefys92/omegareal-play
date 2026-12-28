import {givens,crowned,clash} from './rules319.mjs';
import {hitbox,plaque} from './focus.mjs';
import * as T from 'three';
import {obj,mesh,mat,grain,box,oval,cyl,ring,rod,path,lathe,bake,canvas,black,patina,gold,ivory,pi,tau} from './craft.mjs?v=323';
import {seated} from './arthur.mjs?v=323';
import {candles} from './night-wick.mjs';
const tile=.081,coord=i=>tile*(i-3.5);
export function chessTable(group){
 group.rotation.y=-pi/2;
 const stand=obj(group),walnut=grain('noce-220',0x994523,.51),ebony=mat(0x291716,.23,.26,0x0d0502);
 const plate=canvas(1536,1536,(a,w)=>{
  a.fillStyle='#65301e';a.fillRect(0,0,w,w);
  const wood=(x,z,d,shade)=>{
   const g=a.createLinearGradient(x,z,x+d,z+d);g.addColorStop(0,shade[0]);g.addColorStop(.59,shade[1]);g.addColorStop(1,shade[0]);a.fillStyle=g;a.fillRect(x,z,d,d);
   a.save();a.beginPath();a.rect(x,z,d,d);a.clip();
   for(let j=0;j<d*1.7;j++){
    const u=j*.59,amp=1+3*Math.sin(j/29);
    a.strokeStyle=j%3?'#1f070813':'#ffb4691d';a.lineWidth=.2+Math.random()*1.8;
    a.beginPath();a.moveTo(x,z+u);for(let k=0;k<=d;k+=15)a.lineTo(x+k,z+u+amp*Math.sin(k*.07+j*.037)+7*Math.cos(k*.011+j*.019));a.stroke()
   }
   a.restore()
  };
  wood(0,0,1536,['#4f200d','#a74e1d']);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   a.save();a.translate(236+i*152,236+j*152);a.rotate((i+j)%2*pi/2);
   wood(-76,-76,152,(i+j)%2?['#26100a','#492316']:['#e1ba86','#fff2c7']);a.restore()
  }
  for(const d of [14,22,126,133,147,153]){a.strokeStyle=d%2?'#ffcd72':'#321810';a.lineWidth=5;a.strokeRect(d,d,w-d*2,w-d*2)}
  a.translate(768,768);
  for(let i=0;i<4;i++){a.rotate(pi/2);a.save();a.translate(-680,-680);a.strokeStyle='#e6ac58';a.lineWidth=4;
   for(let j=0;j<2;j++){a.scale(-1,1);a.beginPath();a.moveTo(0,0);a.bezierCurveTo(25,34,42,-55,19,-37);a.bezierCurveTo(7,-31,39,-6,57,-38);a.stroke()}
   a.restore()}
 });
 const m=new T.MeshStandardMaterial({map:plate,roughness:.29,emissiveMap:plate,emissive:0x432813,bumpMap:plate,bumpScale:.0018});
 const width=.648*1536/1216;
 const plane=mesh(stand,new T.PlaneGeometry(width,width),m,0,.001,0);plane.rotation.x=-pi/2;
 for(const [w,y,h,material] of [[.829,-.02,.04,walnut],[.818,-.043,.009,gold],[.795,-.072,.05,walnut],[.776,-.104,.015,ebony],[.753,-.122,.023,walnut],[.352,-.734,.046,walnut],[.401,-.761,.012,gold],[.434,-.802,.068,walnut],[.481,-.843,.022,ebony],[.501,-.87,.043,walnut]])box(stand,material,0,y,0,w,h,w);
 lathe(stand,walnut,0,0,0,[[.146,-.717],[.161,-.696],[.152,-.678],[.114,-.658],[.115,-.63],[.092,-.606],[.13,-.559],[.147,-.501],[.143,-.457],[.123,-.414],[.092,-.381],[.07,-.359],[.062,-.297],[.079,-.235],[.115,-.205],[.137,-.188],[.128,-.163],[.19,-.144],[.197,-.117]],56);
 for(const [r,y] of [[.144,-.687],[.109,-.625],[.084,-.368],[.123,-.176]])ring(stand,patina,0,y,0,r,.008).rotation.x=pi/2;
 for(let j=0;j<32;j++){
  const a=j*pi/16;oval(stand,patina,.137*Math.cos(a),-.675,.137*Math.sin(a),.013);
  if(j%2===0)path(stand,patina,.004,[[.1,-.595],[.145,-.521],[.144,-.465],[.11,-.406]].map(([r,y])=>[r*Math.sin(a),y,r*Math.cos(a)]))
 }
 for(let i=0;i<4;i++){
  const c=obj(stand);c.rotation.y=i*pi/2;
  for(let j=0;j<3;j++)oval(c,patina,.228+.022*j,-.936,.264-.022*j,.025,.044,.026);
  oval(c,patina,.224,-.902,.224,.056,.046,.057);
  for(let j=0;j<8;j++){const a=j*pi/4;oval(c,gold,.361+.017*Math.sin(a),.005,.361+.017*Math.cos(a),.005,.004,.013).rotation.y=a}
  oval(c,gold,.361,.006,.361,.01,.006,.01);
  for(let side of [0,1]){
   const flourish=pts=>pts.map(([x,z])=>side?[z,.005,x]:[x,.005,z]);
   path(c,gold,.0022,flourish([[.35,.373],[.288,.336],[.234,.383],[.247,.389],[.26,.381],[.248,.367]]),28);
   for(let j=0;j<5;j++)oval(c,gold,...flourish([[.322-j*.012,.37+.008*Math.cos(j)]])[0],.004,.003,.012).rotation.y=side?.8:-.67
  }
  box(c,gold,0,-.013,.415,.811,.003,.003)
 }
 bake(stand);
 const banks=[];
 for(const locked of [false,true]){
  const o=obj(group),finish=locked?gold:mat(0xb99d73,.19,.46,0x110b04);
  cyl(o,black,0,.001,0,.032,.004,.031,28);
  lathe(o,finish,0,0,0,[[0,0],[.03,.001],[.031,.005],[.026,.01],[.026,.015],[.019,.02],[.012,.03],[.008,.052],[.018,.056],[.018,.06],[.01,.064],[.016,.071],[.022,.08],[.015,.082],[0,.082]],24);
  for(const [y,r] of [[.009,.028],[.054,.016],[.072,.017]])ring(o,patina,0,y,0,r,.0018,20).rotation.x=pi/2;
  for(let i=0;i<8;i++){const a=i*pi/4,dx=Math.sin(a),dz=Math.cos(a);
   rod(o,finish,[dx*.017,.078,dz*.017],[dx*.023,.093,dz*.023],.005,.0015,7);
   oval(o,gold,dx*.023,.093,dz*.023,.003)
  }
  oval(o,locked?ebony:patina,0,.088,0,.009,.012,.009);
  bake(o);o.visible=false;banks.push(o)
 }
 const queens=Array.from({length:8},(_,i)=>{const a=banks[0].clone();group.add(a);return a});
 const seat=obj(group,0,-.98,-.746);
 seat.rotation.y=.048;
 const crownPoint=obj(seat,0,1.33,.16);
 seated(seat).then(cap=>crownPoint.position.copy(cap).add(new T.Vector3(-.018,.279,.098))).catch(e=>console.error('Cella',e));
 const chair=obj(seat);
 box(chair,walnut,0,.492,0,.47,.072,.46);box(chair,walnut,0,.876,-.207,.472,.76,.048);
 for(let d of [-1,1])for(let q of [-1,1])cyl(chair,walnut,d*.178,.25,q*.182,.027,.49);
 bake(chair);
 candles(group,[{x:-.373,y:.007,z:-.267,h:.194,r:.029},{x:-.374,y:.007,z:-.194,h:.135,r:.025}]);
 const options=['Nessun aiuto','1 regina fissa','2 regine fisse'].map((l,i)=>plaque(group,l,.416,.106,0,.016,(i-1)*.153,true));
 const board=Array.from({length:64},(_,k)=>hitbox(group,coord(k%8),.007,coord(k>>3),tile,.012,tile));
 const cursor=mesh(group,new T.PlaneGeometry(.079,.079),new T.MeshBasicMaterial({color:0xffbe4c,transparent:true,opacity:.48,depthWrite:false}),0,.01,0);
 cursor.rotation.x=-pi/2;
 let age=0,lastCue=-10,hint=false,taunt=false,mistake=false;
 let api,level=-1,placed=[],blink=0;
 function refresh(){
  options.forEach(o=>o.visible=level<0&&!!api);
  queens.forEach((q,i)=>{
   const k=placed[i];q.visible=k!=null;if(k==null)return;
   q.position.set(coord(k%8),.004,coord(k>>3));
   q.children.forEach((o,j)=>o.material=banks[i<level?1:0].children[j].material)
  })
 }
 refresh();cursor.visible=false;
 return {group,crownPoint,world:true,eye:[42.246,-1.62,-5.51],at:[42.73,-2.62,-5.51],span:1.04,
  reset(){api=null;placed=[];level=-1;cursor.visible=false;refresh()},
  begin(a){lastCue=-10;age=0;hint=taunt=mistake=false;api=a;placed=[];level=-1;refresh();api.bind(options);api.say('Otto regine · Scegli la difficoltà')},
  select(k){
   if(level<0){level=k;age=0;placed=givens.slice(0,k);api.bind(board);refresh();api.say('Disponi otto regine. Nessuna può condividere riga, colonna o diagonale.');return}
   const i=placed.indexOf(k);
   if(i>=0&&i<level){api.say('La regina d’oro è fissa.');return}
   if(i>=0)placed.splice(i,1);
   else if(placed.some(q=>clash(k,q))){
    mistake=true;blink=.39;cursor.position.set(coord(k%8),.01,coord(k>>3));cursor.visible=true;api.say('Casella sotto attacco. Tocca una regina bianca per rimuoverla.');return
   }else placed.push(k);
   refresh();cursor.visible=false;
   if(crowned(placed)){api.finish();return}
   api.say(placed.length+' / 8 regine · Tocca una regina bianca per ritirarla.')
  },
  tick(dt){
   if(level>=0){
    age+=dt;
    if(!taunt&&(mistake||age>=35)&&age-lastCue>6.6){
     this.onVoice?.('04-Errore-Attesa');taunt=true;lastCue=age
    }else if(!hint&&age>=12&&age-lastCue>7.5){this.onVoice?.('02-Enigma');hint=true;lastCue=age}
   }
   blink-=dt;if(blink<=0)cursor.visible=false},
  exit(){this.onVoice?.(null);api=null;cursor.visible=false;if(placed.length<8)placed=[];refresh()}
 }
}
