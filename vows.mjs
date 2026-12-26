// The index is shared with the film pairs, portraits 21–27 and the bell score.
export const souls=[
 ['Superbia','Lord Valerian Drakov','La figura senza ombra · La corona è tornata a Valerian.'],
 ['Avarizia','Barone Edmund Vargan','Le paghe dei minatori · La borsa è tornata a Edmund.'],
 ['Lussuria','Lady Seraphina Morcant','I desideri della cena · Seraphina si immaginava al posto di Emily.'],
 ['Ira','Sir Viktor Radu','La campana dei minatori · Il pugnale è tornato a Viktor.'],
 ['Gola','Conte Balthazar Orlov','La promessa di libertà · Balthazar ha aiutato l’Innominato senza saperlo.'],
 ['Invidia','Lady Isolde Vesper','Il velo della sposa · L’occhio è tornato a Isolde.'],
 ['Accidia','Lord Lucien Noctis','I tre colpi · La clessidra è tornata a Lucien.']
];
export const gifts=['Corona d’oro','Borsa di monete','Rosa scarlatta','Pugnale insanguinato','Mela morsa','Occhio verde','Clessidra'];
export const colors=[0xc776ff,0xffef55,0xff3554,0xff7926,0xe5a344,0x45ef98,0x448eff];
export const places=['Botola sotto il tappeto del custode · prima cella a destra, dietro le sbarre','Capanno a est del viale · banco degli attrezzi','Sportello della carrozza davanti alla casa','Cappella laterale a est · davanti ai sei lumini','Tavola del banchetto nella cucina del custode','Specchio al piano superiore della casa · camera a est','Portone del campanile · aggira il Pozzo XVII da sinistra e cerca la chiesa in rovina'];
export const count=s=>s.mask.toString(2).split('1').length-1;
export function record(raw){
 const v=raw?.version===317?raw:{}, asked=(v.asked|0)&127, solved=(v.solved|0)&asked,taken=(v.taken|0)&solved,mask=(v.mask|0)&taken;
 const open=mask===127&&!!v.open,legend=open&&!!v.legend,crystal=legend&&!!v.crystal;
 return {version:317,asked,solved,taken,mask,open,legend,crystal,complete:crystal&&!!v.complete,letters:!!raw?.letters,depth:open?{...v.depth}:{},run:v.run||Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
}
export function advance(s,i,field){
 const need={asked:127,solved:s.asked,taken:s.solved,mask:s.taken}[field],bit=1<<i;
 if(i<0||i>6||!(need&bit)||(s[field]&bit))return false;
 s[field]|=bit;return true
}
export function objective(s){
 if(s.complete)return 'Prima della firma del contratto  ·  Livello IV concluso';
 if(s.crystal)return 'Al mulino  ·  inserisci il cristallo nel regolatore al piano superiore';
 if(s.legend){
  if(s.depth.ore!==3)return 'Pozzo XVII  ·  estrai i tre minerali al fronte di scavo';
  if(!s.depth.delivered)return 'Riporta il carrello con i tre minerali in officina';
  return s.depth.free?'Torna dall’infermiera nella Vena di Eco':'Archivio  ·  libera l’infermiera nella Vena di Eco'
 }
 if(s.open)return s.depth.key?'Cappella centrale  ·  scendi alla cripta della sposa':'Raggiungi la miniera  —  Pozzo XVII';
 return 'Anime liberate  '+count(s)+'/7   ·   '+(s.taken!==s.mask?'Restituisci i doni alle lapidi':s.solved!==s.taken?'Raccogli il dono svelato':s.asked!==s.mask?'Segui gli indizi nel diario':'Cerca i lumini a ovest del viale')
}
export function journal(state,items,close){
 const sheet=document.createElement('dialog');sheet.id='archivio297';
 sheet.style.cssText='position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(94vw,640px);max-height:85dvh;overflow:auto;touch-action:pan-y;padding:24px;background:#171716;color:#f7e9cf;border:1px solid #bc975d;font:17px/1.5 Georgia;z-index:9999';
 document.body.append(sheet);sheet.onclose=()=>close?.();
 function show(){
 const v=state(),bag=items().concat(gifts.filter((_,i)=>v.taken&(1<<i)&&!(v.mask&(1<<i))));
 if(v.legend)bag.push('Leggenda della sposa · Il sangue dei minatori purifica i tre frammenti');
 if(v.depth.ore&&!v.crystal)bag.push('Minerali '+v.depth.ore+'/3');
 if(v.depth.plate)bag.push('Lastra VIII');if(v.crystal&&!v.complete)bag.push('Cristallo purificato');
 sheet.innerHTML='<button style="transform:none;position:static;float:right;padding:8px;width:auto;background:#443323;color:#ffe4ae;border:1px solid #ba9561">Chiudi ×</button><small>POZZO XVII　 /　 MEMORIE</small><h3 style="color:#eec587">'+objective(v)+'</h3><p>'+[...new Set(bag)].join(' · ')+'</p>';
 sheet.querySelector('button').onclick=()=>sheet.close();
 for(const [i,[sin,name,line]] of souls.entries()){
 const b=1<<i,done=v.mask&b;
 sheet.insertAdjacentHTML('beforeend','<section style="border-top:1px solid #665547;padding:10px 0"><b style="color:#'+colors[i].toString(16).padStart(6,'0')+'">'+(done?'◆ ':'◇ ')+sin+'</b>　'+(v.asked&b?name:'Lapide da scoprire')+'<br><small>'+(done?line:v.taken&b?'Consegna · '+gifts[i]:v.asked&b?gifts[i]+' — '+places[i]:'Bagna e pulisci la lapide.')+'</small></section>')}
 if(v.letters)sheet.insertAdjacentHTML('beforeend','<article style="background:#d7bf96;color:#361d14;padding:16px"><b>Due fotografie · 1897</b><div><img width="42%" src="assets/photos/portrait-sposa.webp" alt="La sposa"><img width="42%" src="minatore283.png" alt="Arthur"></div><i>Arthur mio, ancora pochi giorni e siamo insieme. Ho cucito una campana nel velo, come quella che suonavi per dirmi che eri tornato. Ti aspetto alla cappella. Emily</i><hr>Emily, amore mio, non venire al pozzo. Stamattina il capoturno ha strappato una pagina dal registro. Sul banco è rimasto un solo chiodo vuoto. Ricordati del mio numero, il 17. Arthur</article>');
 sheet.scrollTop=0;if(!sheet.open)sheet.showModal()
 }
 return {show,sheet}
}
