import {showLetters} from './lettere329.mjs';
// The index is shared with the film pairs, portraits 21–27 and the bell score.
export const souls=[
 ['Superbia','Lord Valerian Drakov','La figura senza ombra · La corona è tornata a Valerian.'],
 ['Avarizia','Barone Edmund Vargan','Le paghe dei minatori · La borsa è tornata a Edmund.'],
 ['Lussuria','Lady Seraphina Morcant','I desideri della cena · Seraphina si immaginava al posto di Emily.'],
 ['Ira','Sir Viktor Radu','Dopo sette pugnalate, il sangue era il suo.'],
 ['Gola','Conte Balthazar Orlov','Balthazar ha trovato l’anello della sposa fra i denti.'],
 ['Invidia','Lady Isolde Vesper','Qualcuno le ha promesso il volto della sposa.'],
 ['Accidia','Lord Lucien Noctis','Sentiva le urla. Ha chiuso gli occhi.']
];
export const gifts=['Corona d’oro','Borsa di monete','Rosa scarlatta','Pugnale insanguinato','Mela morsa','Occhio verde','Clessidra'];
export const colors=[0xc776ff,0xffef55,0xff3554,0xff7926,0xe5a344,0x45ef98,0x448eff];
export const places=['Botola sotto il tappeto del custode · prima cella a destra, dietro le sbarre','Capanno a est del viale · banco degli attrezzi','Sportello della carrozza davanti alla casa','Cappella laterale a est · davanti ai sei lumini','Mulino · cerca il forno al piano terreno','Specchio al piano superiore della casa · camera a est','Campanile a sinistra dell’ingresso del Pozzo XVII · entra e sali al quadrante'];
export const hints=['Il custode calpesta ogni giorno il mio regno.','Dove riposano gli strumenti di chi scavava la terra.','Ad ogni sobbalzo… È lì che persi la mia rosa.','Piantai il mio pugnale dove loro pregavano.','Là dove il grano diventa polvere.','Dove ogni donna contempla ciò che vorrebbe essere.','Lassù, dove il tempo scandiva le ore del villaggio.'];
export const count=s=>s.mask.toString(2).split('1').length-1;
export function record(raw){
 const v=raw?.version===317?raw:{}, asked=(v.asked|0)&127, solved=(v.solved|0)&asked,taken=(v.taken|0)&solved,mask=(v.mask|0)&taken;
 const open=mask===127&&!!v.open,legend=open&&!!v.legend,crystal=legend&&!!v.crystal;
 return {version:317,asked,solved,taken,mask,open,legend,crystal,complete:crystal&&!!v.complete,letters:!!raw?.letters,portraitSeen:!!v.portraitSeen,bread:v.bread===2?2:v.bread===1?1:0,candles:Math.max(0,Math.min(6,v.candles|0)),depth:open?{...v.depth}:{},run:v.run||Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
}
export function advance(s,i,field){
 const need={asked:127,solved:s.asked,taken:s.solved,mask:s.taken}[field],bit=1<<i;
 if(i<0||i>6||!(need&bit)||(s[field]&bit))return false;
 s[field]|=bit;return true
}
export function objective(s,powered=false){
 if(s.complete)return 'Prima della firma del contratto  ·  Livello IV concluso';
 if(s.crystal&&!powered)return 'Mulino · verifica che la ruota giri e attendi la carica del regolatore';
 if(s.crystal)return 'Al mulino  ·  inserisci il cristallo nel regolatore al piano superiore';
 if(s.legend){
  if(s.depth.ore!==3)return 'Pozzo XVII  ·  estrai i tre minerali al fronte di scavo';
  if(!s.depth.delivered)return 'Riporta il carrello con i tre minerali in officina';
  return s.depth.free?'Torna dall’infermiera nella Vena di Eco':'Archivio  ·  libera l’infermiera nella Vena di Eco'
 }
 if(s.open){
  const d=s.depth;
  if(!d.found){
   if(!d.light)return 'Raggiungi la miniera — Pozzo XVII';
   if(!(d.clues&4))return 'Archivio · cerca il capoturno nella sala turni';
   if(!d.register)return 'Sala turni · apri il registro del capoturno';
   return 'Scavo III · cerca Arthur nella galleria a ovest'
  }
  if(!d.spent||!d.key)return 'Sala pompe · riattiva la dinamo con la piastrina';
  if(!d.free)return 'Archivio · aiuta l’anima sofferente';
  if(!d.plate)return 'Archivio · ascolta le testimonianze e cerca la lastra';
  return 'Cappella centrale · scendi alla cripta di Emily'
 }
 return 'Anime liberate  '+count(s)+'/7   ·   '+(s.taken!==s.mask?'Restituisci i doni alle lapidi':s.solved!==s.taken?'Raccogli il dono svelato':s.asked!==s.mask?'Segui gli indizi nel diario':'Cerca i lumini a ovest del viale')
}
export function journal(state,items,close){
 const sheet=document.createElement('dialog');sheet.id='archivio297';
 sheet.style.cssText='position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(94vw,640px);max-height:85dvh;overflow:auto;touch-action:pan-y;padding:24px;background:#171716;color:#f7e9cf;border:1px solid #bc975d;font:17px/1.5 Georgia;z-index:9999';
 // Consume the modal shortcut before the global pause/menu shortcuts.
 window.addEventListener('keydown',e=>{
  if(!sheet.open)return;
  e.stopImmediatePropagation();
  if(e.code==='Escape'){e.preventDefault();sheet.close()}
 },true);
 document.body.append(sheet);sheet.onclose=()=>close?.();
 function show(){
 sheet.classList.remove("lettere329");
 const v=state(),bag=items().concat(gifts.filter((_,i)=>v.taken&(1<<i)&&!(v.mask&(1<<i))));
 if(v.bread===1)bag.push('Pane del custode');
 if(v.legend)bag.push('Leggenda della sposa · Il sangue dei minatori purifica i tre frammenti');
 if(v.depth.ore&&!v.crystal)bag.push((v.depth.packed?'Nello zaino · ':'Estratti · ')+v.depth.ore+'/3 minerali');
 if(v.depth.plate)bag.push('Lastra VIII');if(v.crystal&&!v.complete)bag.push('Cristallo purificato');
 sheet.innerHTML='<button style="transform:none;position:static;float:right;padding:8px;width:auto;background:#443323;color:#ffe4ae;border:1px solid #ba9561">Chiudi ×</button><small>POZZO XVII　 /　 MEMORIE</small><h3 style="color:#eec587">'+objective(v)+'</h3><p>'+[...new Set(bag)].join(' · ')+'</p>';
 sheet.querySelector('button').onclick=()=>sheet.close();
 for(const [i,[sin,name,line]] of souls.entries()){
 const b=1<<i,done=v.mask&b;
 if(!(v.asked&b))continue;
 sheet.insertAdjacentHTML('beforeend','<section style="border-top:1px solid #665547;padding:10px 0"><b style="color:#'+colors[i].toString(16).padStart(6,'0')+'">'+(done?'◆ ':'◇ ')+sin+'</b>　'+(v.asked&b?name:'Lapide da scoprire')+'<br><small>'+(done?line:v.taken&b?'Consegna · '+gifts[i]:v.solved&b?'Raccogli '+gifts[i]:v.asked&b?gifts[i]+' · «'+hints[i]+'»'+(i===4&&v.bread===2?' · «Pane freddo? Portami qualcosa di caldo… o la mia mela!»':'')+'<details><summary style="cursor:pointer;color:#deb77b">Aiuto · mostra il luogo</summary>'+places[i]+'</details>':'')+'</small></section>')}
 if(v.portraitSeen)sheet.insertAdjacentHTML('beforeend','<section style="border-top:1px solid #665547;padding:10px 0"><b>Dietro il ritratto</b><p>Attraverso gli occhi del quadro ho visto la cripta. Sulla parete di fronte c’è una targa di ottone.</p></section>');
 if(v.depth.plate)sheet.insertAdjacentHTML('beforeend','<section><b>Lastra VIII</b><p>Sul vetro, dietro il velo di Emily, qualcuno ha raschiato via un volto.'+(v.legend?' Se tornassi a prima della firma, potrei impedire all’Innominato di legare i minatori alla maledizione.':'')+'</p></section>');
 if(v.letters){
  const read=document.createElement('button');read.type='button';
  read.style.cssText='position:static;transform:none;display:block;width:100%;height:auto;padding:14px 12px;color:#432a17;background:#e1c99b;border:1px solid #7f5e31;font:18px Georgia;cursor:pointer;text-align:left';
  read.textContent='Emily e Arthur · Lettere del 1897';
  read.onclick=()=>showLetters(sheet);sheet.querySelector('p')?.after(read)
 }
 sheet.scrollTop=0;if(!sheet.open)sheet.showModal()
 }
 return {show,sheet,letters:()=>showLetters(sheet)}
}
