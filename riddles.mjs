import {souls,colors} from './vows.mjs';
const ink='#ead9b7', brass='#d7aa69',mint='#9ce1ca';
const titles=['La partita del prigioniero','Il registro delle paghe','Il segreto del velluto','Il cero delle esequie','La Tavola dei Dannati','Il riflesso di Isolde','L’ora del silenzio'];
export function puzzles({T,head,renderer,fx,reset},win){
 const wrap=document.createElement('div'),c=document.createElement('canvas'),g=c.getContext('2d');
 c.width=1080;c.height=720;
 wrap.style.cssText='position:fixed;inset:0;background:#03070ad6;z-index:2147483645;display:none;align-items:center;justify-content:center;touch-action:none';
 c.style.cssText='display:block;width:min(99vw,147vh);height:auto;max-height:99vh;cursor:pointer;touch-action:none';
 wrap.append(c);document.body.append(wrap);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter;
 const plane=new T.Mesh(new T.PlaneGeometry(1.38,.92),new T.MeshBasicMaterial({map,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,fog:false}));
 plane.visible=false;plane.renderOrder=9900;head.add(plane);plane.position.set(0,0,-1.23);
 const ray=new T.Raycaster(),dot=new T.Mesh(new T.CircleGeometry(.011,12),new T.MeshBasicMaterial({color:0xffffff,depthTest:false,transparent:true}));
 dot.renderOrder=9901;plane.add(dot);
 let index=-1,buttons=[],seq=[],notice='',round=0,flash=-1,pattern=[],knight=12,latched=[0,0,0],angle=0,wait=0,watch=false,until=0,pointer;
 const rect=(x,y,w,h,col,stroke)=>{g.fillStyle=col;g.fillRect(x,y,w,h);if(stroke){g.strokeStyle=stroke;g.lineWidth=2;g.strokeRect(x,y,w,h)}};
 function txt(s,x,y,size,color=ink,font='Georgia',max=970){g.font=size+'px '+font;g.fillStyle=color;g.textAlign='center';g.fillText(s,x,y,max)}
 function btn(x,y,w,h,label,cb,lit=false,n=32){
  rect(x,y,w,h,lit?'#ebbf77':'#282628',lit?'#fff9ce':'#a47c51');
  txt(label,x+w/2,y+h/2+n*.32,n,lit?'#251d15':ink,'Georgia',w-13);buttons.push({x,y,w,h,cb})
 }
 function resetBoard(){seq=[];knight=12;latched=[0,0,0];notice='';watch=false;round=0;angle=9;wait=0;flash=-1;until=0}
 function open(i){reset();index=i;resetBoard();pattern=Array.from({length:6},()=>Math.floor(4*Math.random()));wrap.style.display=renderer.xr.isPresenting?'none':'flex';plane.visible=renderer.xr.isPresenting;draw()}
 function close(){if(index<0)return;index=-1;plane.visible=false;wrap.style.display='none';reset();pointer=null}
 function solve(){let id=index;close();win(id)}
 function fail(s='Il sigillo resiste. Riprova.'){notice=s;seq=[];fx('drop')}
 function input(n,answer){if(n!==answer[seq.length])return fail();seq.push(n);notice='';if(seq.length===answer.length)solve()}
 function draw(){
  if(index<0)return;
  buttons=[];const a=g.createRadialGradient(540,370,60,540,370,625);a.addColorStop(0,'#2c2828');a.addColorStop(1,'#0c1015');rect(0,0,1080,720,a);
  g.strokeStyle=brass;g.lineWidth=2;g.strokeRect(14,14,1052,692);g.strokeRect(21,21,1038,678);
  txt('◆   '+souls[index][1].toUpperCase()+'     /     '+souls[index][0].toUpperCase()+'   ◆',540,64,22,'#'+colors[index].toString(16),'Georgia',790);
  txt(titles[index],540,125,48);btn(962,38,72,65,'×',close);
  const hint=s=>txt(s,540,181,28,ink);
  if(index===0){
   hint('«Due salti di cavallo. Raggiungi il re senza toccare le croci.»');
   for(let j=0;j<16;j++){
    const u=j%4,v=j>>2,dead=[1,6,9,14].includes(j),x=334+104*u,y=205+104*v;
    rect(x,y,102,102,(u+v)%2?'#624637':'#ac8c68');
    if(dead||j===3||j===knight)txt(dead?'✠':knight===j?'♞':'♚',x+51,y+75,67,j===knight?'#fcf3df':dead?'#531f1f':'#161115','Segoe UI Symbol');
    buttons.push({x,y,w:102,h:102,cb:()=>{
     if(dead||(u-knight%4)**2+(v-(knight>>2))**2!==5){notice='Il cavallo si muove a L, due caselle e una.';return}
     knight=j;seq.push(j);notice='';if(j===3)solve();else if(seq.length===2){knight=12;fail('Il re è salvo. Riparti dal basso.')}
    }})
   }
   txt('MOSSE',184,383,24,brass);txt(seq.length+' / 2',184,440,48)
  }else if(index===1){
   hint('Ricava il netto di ogni turno. Unisci le tre paghe, dall’alto al basso.');
   rect(66,232,482,302,'#d7c299','#886139');
   ['TURNO    PAGA    OLIO    NETTO','I            17         4           ?','II             9         2           ?','III            6         1           ?'].forEach((s,j)=>txt(s,307,292+j*65,26,'#322219','Georgia',454));
   for(let k=0;k<12;k++){let n=[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'][k];btn(615+k%3*118,283+Math.floor(k/3)*86,106,77,n,()=>{
    if(n==='⌫')seq.pop();else if(n==='✓'){if(seq.join('')==='1375')solve();else fail('I conti non tornano.')}else if(seq.length<4)seq.push(n)
   })}
   txt(seq.join('  ')||'—  —  —  —',785,257,38,brass)
  }else if(index===2){
   hint('Allinea i tre fermi con la cucitura. Ogni leva muove anche la successiva.');
   const target=[1,3,2];
   for(let j=0;j<3;j++){
    const x=269+j*270;rect(x-25,244,50,229,'#110f12',brass);
    rect(x-75,267+target[j]*57,150,4,'#e76a76');
    rect(x-58,256+latched[j]*57,116,26,latched[j]===target[j]?mint:brass);
    btn(x-83,514,166,78,['I','II','III'][j],()=>{for(const k of [j,(j+1)%3])latched[k]=(latched[k]+1)%4;if(latched.every((v,k)=>v===target[k]))solve()})
   }
  }else if(index===3){
   hint('«Dal cero più consumato al più alto. L’ira non tollera errori.»');
   const order=[1,4,0,5,2,3];
   for(let j=0;j<6;j++){
    const x=160+j*152,h=80+order.indexOf(j)*37,y=513-h,on=seq.includes(j);
    rect(x-26,y,52,h,'#cfbca0',ink);rect(x-2,y-18,4,18,'#574033');
    if(on){g.fillStyle='#ffda79';g.shadowBlur=44;g.shadowColor='#ff980f';g.beginPath();g.ellipse(x,y-37,13,28,0,0,7);g.fill();g.shadowBlur=0}
    btn(x-55,533,110,66,j+1,()=>input(j,order),on);
    buttons.push({x:x-55,y:214,w:110,h:306,cb:()=>input(j,order)})
   }
  }else if(index===4){
   hint('Ripeti i bagliori dei piatti. Tre brindisi, ogni volta un ricordo in più.');
   txt('BRINDISI   '+(round+1)+' / 3',540,253,27,brass);
   const play=()=>{seq=[];watch=true;notice='Osserva…';wait=performance.now()+350;flash=-1};
   for(let j=0;j<4;j++){
    const x=205+222*j,y=396;
    g.beginPath();g.arc(x,y,91,0,7);g.fillStyle=flash===j?['#c590ff','#ffdb68','#f66e59','#59d0ab'][j]:'#343137';g.fill();g.strokeStyle=brass;g.stroke();
    txt(['I','II','III','IV'][j],x,y+14,43,flash===j?'#101119':ink);
    buttons.push({x:x-97,y:y-100,w:194,h:200,cb:()=>{
     if(watch||!wait)return;
     if(j!==pattern[seq.length]){fail('Hai perso il ritmo. Riascolta il brindisi.');wait=0;flash=-1;return}
     flash=j;until=performance.now()+195;seq.push(j);
     if(seq.length===round+3){if(++round===3)solve();else play()}
    }})
   }
   btn(368,538,344,69,watch?'Ascolta…':wait?'Ripeti la serie':'Inizia',play)
  }else if(index===5){
   hint('Leggi i simboli nello specchio, poi toccali nel loro ordine reale.');
   const signs=['☾','♢','☼','✧','♧'];
   g.save();g.translate(540,373);g.scale(-1,1);
   g.beginPath();g.ellipse(0,0,369,137,0,0,7);g.fillStyle='#183133';g.fill();g.strokeStyle=brass;g.stroke();
   txt('→   '+[3,1,4,0,2].map(j=>signs[j]).join('   '),0,21,54,mint,'Segoe UI Symbol');g.restore();
   signs.forEach((v,j)=>btn(155+j*160,536,132,79,v,()=>input(j,[3,1,4,0,2]),seq.includes(j),44))
  }else{
   hint('«A mezzanotte bussarono due volte. Una pausa… poi il terzo colpo.»');
   for(let j=0;j<12;j++){const a=j*Math.PI/6;txt(j||12,370+158*Math.sin(a),419-158*Math.cos(a),30,j===angle?mint:ink)}
   g.save();g.translate(370,407);g.rotate(angle*Math.PI/6);rect(-5,-130,10,140,brass);g.restore();
   btn(620,248,298,78,'Gira la lancetta',()=>{angle=(angle+1)%12;seq=[];notice=''});
   btn(620,360,298,78,'Bussa',()=>input(1,[1,1,0,1]));
   btn(620,472,298,78,'Pausa',()=>input(0,[1,1,0,1]));
   for(const b of buttons.slice(-2)){const hit=b.cb;b.cb=()=>{if(angle!==0)return fail('Le lancette devono segnare mezzanotte.');hit()}}
  }
  txt(notice|| (index===6?seq.map(x=>x?'●':'—').join('   '):'Seleziona un elemento  ·  × per tornare'),540,670,26,notice?mint:brass);
  map.needsUpdate=true
 }
 function click(x,y){
  const b=buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
  if(b){fx('touch');b.cb();draw()}
 }
 for(const type of ['keydown','pointerdown','pointermove','mousedown','mousemove','touchstart','touchmove','click','wheel']){
  window.addEventListener(type,e=>{
   if(index<0)return;
   e.stopImmediatePropagation();if(e.cancelable&&type!=='pointerdown'&&type!=='touchstart'&&type!=='mousedown')e.preventDefault();
   if(e.code==='Escape')close();
   if(type==='click'){
    const r=c.getBoundingClientRect();
    click((e.clientX-r.left)*1080/r.width,(e.clientY-r.top)*720/r.height)
   }
  },{capture:true,passive:false})
 }
 function cast(controller){
  if(!controller)return;
  controller.updateWorldMatrix(true,false);plane.updateWorldMatrix(true,false);ray.setFromXRController(controller);
  return ray.intersectObject(plane,false)[0]?.uv
 }
 function tick(t){
  if(index<0)return;
  if(plane.visible!==renderer.xr.isPresenting)return close();
  if(plane.visible){
   pointer=cast(renderer.xr.getController(0))||cast(renderer.xr.getController(1));
   dot.visible=!!pointer;if(pointer)dot.position.set((pointer.x-.5)*1.38,(pointer.y-.5)*.92,.002)
  }
  if(index===4&&watch&&t>=wait){
   const stage=Math.floor((t-wait)/840);
   if(stage>=round+3){watch=false;notice='Adesso tocca a te.';flash=-1;draw()}
   else {const next=(t-wait)%840<570?pattern[stage]:-1;if(next!==flash){flash=next;if(flash>=0)fx('click');draw()}}
  }else if(!watch&&until&&t>=until){until=0;flash=-1;draw()}
 }
 return {get active(){return index>=0},open,close,tick,press(e){
  if(!plane.visible)return;
  const uv=cast(e?.target)||pointer;if(uv)click(uv.x*1080,(1-uv.y)*720)
 }}
}
