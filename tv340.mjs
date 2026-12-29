import maps from './tv/maps.mjs?v=340';
import {installAppleMobileTextures} from './devlan-ios.mjs?v=254';

export function setup(T){
 document.documentElement.dataset.devlanProfile='tv';
 const style=document.createElement('style');
 style.textContent=`#quest-hint[data-tv-action]::before,#use:not([hidden])::before{content:"●";color:#ff3434;font-size:1.25em;margin-right:.45em;vertical-align:middle}
 #quest-hint[data-tv-action],#use:not([hidden]){font-size:clamp(16px,2.2vh,28px)}
 `+'#touchpad,#villa-menu .platforms,#hud{display:none!important} #villa-menu button:focus,dialog button:focus,.tv-pause button:focus{outline:3px solid #ffd583!important;outline-offset:2px;background:#572420!important}';
 document.head.append(style);
 const base=new URL('./',import.meta.url);
 T.DefaultLoadingManager.setURLModifier(url=>{
  if(!url||/^(data|blob):/.test(url))return url;
  const path=new URL(url,document.baseURI);
  if(path.origin!==base.origin||!path.pathname.startsWith(base.pathname))return url;
  const small=maps[path.pathname.slice(base.pathname.length)];
  return small?new URL(small,base).href:url;
 });
 installAppleMobileTextures(T,{maxSide:256});
}
export function display(renderer){
 const set=renderer.setPixelRatio.bind(renderer);
 renderer.setPixelRatio=r=>set(Math.min(r,854/innerWidth,480/innerHeight));
 const resize=()=>renderer.setPixelRatio(1);
 resize();addEventListener('resize',resize);
 renderer.domElement.addEventListener('webglcontextlost',()=>{
  const msg=document.createElement('div');
  msg.style='position:fixed;inset:0;background:#100e10;color:white;padding:25vh 10vw;font:4vh Georgia;z-index:2147483647';
  msg.textContent='La TV ha interrotto la grafica 3D. Chiudi il gioco e riapri il browser.';
  document.body.append(msg);
 });
}
export function remote(look){
 const menu=document.querySelector('#villa-menu');
 const visible=el=>el&&el.getClientRects().length;
 const controls=el=>Array.from(el.querySelectorAll('button:not(:disabled),input:not(:disabled),select')).filter(visible);
 function focus(){
  if(!visible(menu)||menu.contains(document.activeElement))return;
  const list=controls(menu);
  (list.find(b=>b.classList.contains('primary'))||list[0])?.focus();
 }
 if(menu){new MutationObserver(focus).observe(menu,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});focus()}
 const aliases={403:'ColorF0Red',13:'Enter',37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown',461:'Back',10009:'Back'};
 const send=(code,type='keydown')=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}));
 function input(e){
  if(!e.isTrusted)return;
  const k=aliases[e.keyCode]||e.key,down=e.type==='keydown';
  const red=k==='ColorF0Red'||k==='Red'||k==='VK_RED'||e.code==='ColorF0Red'||e.keyCode===window.KeyEvent?.VK_RED&&e.keyCode>0;
  if(!red&&!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','OK','Back','0','1','2','8'].includes(k))return;
  const panel=Array.from(document.querySelectorAll('dialog[open],#villa-menu,.tv-pause')).find(visible);
  if(panel&&e.target.matches?.('input[type=text]'))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(red){
   if(down&&!e.repeat&&!panel)send('KeyE');
   return;
  }
  if(!down){if(k==='ArrowUp'||k==='ArrowDown')send(k,'keyup');return}
  if(k==='Back'||k==='0'){if(!e.repeat)send('Escape');return}
  if(panel){
   const list=controls(panel),i=list.indexOf(document.activeElement);
   if(!list.length)return;
   if(k==='Enter'||k==='OK'){if(!e.repeat)(list[i]||list[0]).click()}
   else if(k.startsWith('Arrow'))list[i<0?0:(i+list.length+(['ArrowLeft','ArrowUp'].includes(k)?-1:1))%list.length].focus();
   return
  }
  if(k==='ArrowLeft'||k==='ArrowRight')look(k==='ArrowLeft'?.14:-.14,0);
  else if(k==='2'||k==='8')look(0,k==='2'?.12:-.12);
  else if(k==='ArrowUp'||k==='ArrowDown')send(k);
  else if(!e.repeat)send(k==='1'?'KeyI':'KeyE');
 }
 addEventListener('keydown',input,true);addEventListener('keyup',input,true);
}
