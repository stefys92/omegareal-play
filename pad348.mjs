export function controllers({menu,pause,canvas,look,interact,inventory}){
 const en=document.documentElement.lang==='en',tr=(it,eng)=>en?eng:it;
 const label=tr('Collega periferiche','Connect devices');
 const box=document.createElement('dialog');
 box.id='pad348';
 box.innerHTML=`<style>
 #pad348{box-sizing:border-box;width:min(92vw,660px);max-height:90vh;overflow:auto;background:linear-gradient(145deg,#241a17,#0b0b0e);color:#ffeac7;border:1px solid #aa8552;padding:clamp(16px,4vh,36px);font:clamp(15px,2.4vh,20px)/1.45 system-ui;text-align:left;box-shadow:0 20px 70px #000}
 #pad348::backdrop{background:#050305d9}
 #pad348 h2{margin:0;color:#ffdea4;font:1.75em Georgia}
 #pad348 p{margin:.8em 0}
 #pad348 output{display:block;background:#080708;padding:12px;border-left:3px solid #bd8846;overflow-wrap:anywhere;white-space:pre-line}
 #pad348 small{display:block;color:#ecd1aa;margin:.65em 0}
 #pad348 button{position:static;font:inherit;background:#291915;color:#ffe9ca;border:1px solid #c69354;padding:.35em 1em;margin:.4em .5em 0 0}
 #pad348 button:focus{outline:2px solid #ffd18b}
 </style><h2>${label}</h2><p>${tr('Collega il controller con un cavo USB dati. Premi ✕ e muovi le levette.','Connect using a USB data cable. Press ✕ and move the sticks.')}</p>
 <output></output><small></small><div></div>
 <p>${tr('Levetta sinistra per camminare, destra per guardare. ✕ interagisci · △ zaino · START menu.','Left stick to move, right stick to look. ✕ interact · △ bag · START menu.')}</p>
 <button>${tr('Cerca di nuovo','Rescan')}</button><button>${tr('Chiudi','Close')}</button>`;
 document.body.append(box);
 const status=box.querySelector('output'),keys=box.querySelector('small'),readout=box.querySelector('div');
 const [scan,close]=box.querySelectorAll('button');
 const visible=e=>e&&e.getClientRects().length;
 let origin,previous=[],id='',then=0,timer,buttonsHeld=new Set();
 const emit=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}));
 function move(codes=[]){
  for(const key of buttonsHeld)if(!codes.includes(key))emit(key,false);
  for(const key of codes)if(!buttonsHeld.has(key))emit(key,true);
  buttonsHeld=new Set(codes);
 }
 function show(){
  if(box.open)return;
  if(!visible(menu)&&!visible(pause)){
   if(document.querySelector('dialog[open]')||visible(document.querySelector('#inventory-panel')))return;
   emit('Escape',true);
  }
  if(!visible(menu)&&!visible(pause))return;
  move();origin=document.activeElement;box.showModal();close.focus();refresh();
 }
 function refresh(){learning=true;keys.textContent=tr('In ascolto dei tasti…','Listening for input…');update()}
 scan.onclick=refresh;close.onclick=()=>box.close();
 box.onclose=()=>{if(visible(origin))origin.focus()};
 function add(){
  const anchor=menu?.querySelector('[data-action="options"]')||pause?.querySelector('button');
  if(!anchor||anchor.parentNode.querySelector('[data-pad348]'))return;
  const btn=anchor.cloneNode(false);btn.removeAttribute('data-action');btn.removeAttribute('id');btn.dataset.pad348='';btn.textContent=label+'  [9]';
  btn.onclick=e=>{e.stopPropagation();show()};anchor.after(btn);
 }
 add();if(menu)new MutationObserver(add).observe(menu,{subtree:true,childList:true});
 window.addEventListener('keydown',e=>{
  if(!e.isTrusted||e.target.matches?.('input,textarea'))return;
  if(e.key==='9'||e.keyCode===57||e.code==='Numpad9'){
   e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)box.open?box.close():show();return
  }
  if(!box.open)return;
  e.stopImmediatePropagation();
  keys.textContent=tr('Tasto ricevuto · ','Key received · ')+(e.key||e.code||e.keyCode);
  if(e.key==='Tab')return;
  e.preventDefault();
  if(e.repeat)return;
  if(['Escape','Back','Backspace','0'].includes(e.key)||[461,10009].includes(e.keyCode))box.close();
  else if(['Enter','OK','Select'].includes(e.key)||[13,23].includes(e.keyCode))document.activeElement.click();
  else if(e.key.startsWith('Arrow')||[37,38,39,40].includes(e.keyCode))(document.activeElement===close?scan:close).focus();
 },true);
 let customX=null,learning=false;
 const binding=pad=>'omega.cross.'+pad.id+'.'+pad.buttons.length;
 function update(){
  let pad=null,error='';
  try{
   if(typeof navigator.getGamepads!=='function')error=tr('Il browser non offre la funzione Gamepad.','Gamepad API unavailable.');
   else pad=Array.from(navigator.getGamepads()).find(p=>p&&p.connected);
  }catch{error=tr('Accesso ai controller bloccato dal browser.','Controller access blocked.')}
  if(!pad){
   move();previous=[];id='';
   if(box.open){status.textContent=error||tr('Nessun controller rilevato dal browser. Prova un altro cavo dati o una porta USB diversa.','No gamepad detected. Check the data cable and USB port.');readout.textContent=''}
   return;
  }
  if(!box.open&&document.querySelector('#villa-boot:not([hidden])')){move();return}
  const b=pad.buttons.map(x=>x.pressed),a=pad.axes;
  const standard=pad.mapping==='standard';
  if(id!==pad.id){
   move();previous=b.slice();id=pad.id;customX=null;
   try{const saved=localStorage.getItem(binding(pad));if(saved!==null&&Number.isInteger(+saved)&&+saved>=0&&+saved<b.length)customX=+saved}catch{}
  }
  // Raw Sony layouts may put Cross at 14. Never overlay virtual D-pad buttons on raw indices.
  const legacy=/playstation.*3|dualshock.*3|054c.*0268/i.test(id)&&b.length>=17;
  const cross=standard?0:(customX??(legacy?14:0));
  const old=previous;previous=b;
  // Let the left stick navigate menus like a D-pad.
  if(standard&&!box.open){
   b[12] ||= a[1]<-.6;b[13] ||= a[1]>.6;
   b[14] ||= a[0]<-.6;b[15] ||= a[0]>.6;
  }
  const edge=i=>b[i]&&!old[i];
  if(box.open){
   status.textContent=pad.id+'\n'+(standard?tr('Connesso','Connected'):tr('Rilevato · mappatura non standard','Detected · nonstandard mapping'));
   readout.textContent=tr('Tasti ','Buttons ')+(b.map((v,i)=>v?i:null).filter(n=>n!==null).join(', ')||'—')+' · '+tr('Assi ','Axes ')+a.slice(0,6).map(n=>n.toFixed(2)).join('  ');
   if(!standard){
    const pressed=b.findIndex((down,i)=>down&&!old[i]);
    if(learning&&pressed>=0){
     learning=false;
     customX=pressed;
     try{localStorage.setItem(binding(pad),String(pressed))}catch{}
    }
    status.textContent+='\n'+(learning?tr('Premi ✕ per assegnare Interagisci','Press ✕ to bind Use'):tr('✕ Interagisci · tasto ','✕ Use · button ')+customX);
   }
   move();if(standard&&(edge(1)||edge(9)))box.close();return
  }
  if(document.hidden||!document.hasFocus()){move();return}
  const panel=document.querySelector('dialog[open]')||(visible(menu)?menu:visible(pause)?pause:null);
  if(!standard){
   move();
   if(!edge(cross))return;
   if(panel){
    const selected=panel.contains(document.activeElement)?document.activeElement:null;
    (selected||panel.querySelector('button:not(:disabled)'))?.click();
   }else if(!visible(document.querySelector('#inventory-panel')))interact();
   return;
  }
  if(panel){
   move();
   const list=Array.from(panel.querySelectorAll('button:not(:disabled)')).filter(visible),i=list.indexOf(document.activeElement);
   if(edge(1)||edge(9)){if(panel.tagName==='DIALOG')panel.close();else emit('Escape',true)}
   else if(edge(0))(list[i]||list[0])?.click();
   else if(list.length&&[12,13,14,15].some(edge))list[(Math.max(0,i)+list.length+(edge(12)||edge(14)?-1:1))%list.length].focus();
   return;
  }
  if(edge(3)){move();inventory();return}
  if(visible(document.querySelector('#inventory-panel'))){move();if(edge(1))inventory();return}
  if(edge(9)){move();emit('Escape',true);return}
  if(edge(0)||(document.documentElement.dataset.devlanProfile==='tv'&&edge(2))){interact();return}
  const axis=i=>Math.abs(a[i]||0)>.19?a[i]:0;
  const dt=Math.min(.07,(performance.now()-then)/1000);
  look(-axis(2)*dt*2, -axis(3)*dt*1.6);
  move([axis(1)<-.3||b[12]?'KeyW':'',axis(1)>.3||b[13]?'KeyS':'',axis(0)<-.3||b[14]?'KeyA':'',axis(0)>.3||b[15]?'KeyD':''].filter(Boolean));
 }
 function poll(){
  clearTimeout(timer);
  if(!document.hidden){update();then=performance.now()}else move()
  timer=setTimeout(poll,box.open?95:id?32:800);
 }
 addEventListener('blur',()=>move());document.addEventListener('visibilitychange',()=>move());addEventListener('gamepadconnected',poll);addEventListener('gamepaddisconnected',poll);
 poll();
}
