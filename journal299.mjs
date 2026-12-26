export const souls=[
['Superbia','Lord Valerian Drakov','Avvicina lo specchio. Ecco… quella sera il Conte fece coprire tutti gli specchi della Villa. Nel mio bicchiere, però, vidi ancora qualcuno in piedi alle sue spalle.'],
['Avarizia','Barone Edmund Vargan','Questa moneta… pagai sette coperti. Sul conto il Conte ne aveva aggiunto un ottavo. Al pozzo, il primo richiamo del turno era la campana. L’ho pagata io.'],
['Lussuria','Lady Seraphina Morcant','Riconosco il profumo su questa rosa. Saliva la scala quando tutti erano a tavola. In cucina, nel cassetto dei fiammiferi, ho nascosto due fotografie e le lettere che lui non doveva leggere.'],
['Ira','Sir Viktor Radu','Restituiscimi il guanto. Sotto il tavolo mi sanguinavano le nocche. Dalla cantina risposero alla campana con un colpo di piccone. Secondo segnale. Il Conte continuò a tagliare la carne.'],
['Gola','Conte Balthazar Orlov','Pane… finalmente. Il padrone di casa spezzò il suo in sette parti. Nessuno lo vide mangiare. Prima del dolce sentii il terzo segnale, un casco battuto contro la ringhiera.'],
['Invidia','Lady Isolde Vesper','Volevo la sua perla. A cena la portava il Conte, appuntata al polsino. Sul tovagliolo di lei era ricamato un numero. Diciassette. Cerca il posto vuoto nella sala turni.'],
['Accidia','Lord Lucien Noctis','Il mio orologio è fermo. Eppure quella notte sentii suonare due volte la mezzanotte. Oltre il mulino, quando avrai ascoltato tutti, ripeti sulle piastre i tre segnali del turno.']
];
export const gifts=['Specchio','Moneta','Rosa','Guanto','Panino','Perla','Orologio'];
export const requests=['Fammi vedere il mio viso. Portami lo specchio.','Prima pagami. Una moneta sarà sufficiente.','Voglio ancora una rosa, come quella di quella sera.','Mi manca il guanto. Trovalo, prima che perda la pazienza.','Ho fame… portami un panino, poi parlerò.','Lei aveva una perla. Ora la voglio io.','Lasciami dormire. Solo il mio orologio potrà svegliarmi.'];
export function record(v={}){
 return {taken:(Number(v?.taken)||0)&127,mask:(Number(v?.mask)||0)&127,letters:!!v?.letters,open:v?.mask===127&&!!v?.open}
}
export function journal(state,items,close){
 const sheet=document.createElement('dialog');
 sheet.id='archivio297';sheet.style.cssText='position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(94vw,600px);max-height:85dvh;overflow:auto;touch-action:pan-y;padding:20px;background:#1a1411;color:#f0d7ae;border:1px solid #bc975d;font:17px/1.45 Georgia;z-index:9999';
 document.body.append(sheet);
 const style=document.createElement('style');style.textContent='#archivio297::backdrop{background:#050303ac}#archivio297 button{position:static;transform:none;width:auto;height:auto;display:inline-block;color:#ffe4ae;background:#43291d;padding:10px;margin:6px;border:1px solid #b78a54;font:17px Georgia}#archivio297 details{padding:9px 0;border-bottom:1px solid #70553b}#archivio297 summary{cursor:pointer}#archivio297 img{position:static;width:42%;height:160px;object-fit:contain;filter:sepia(.75);background:#cbb183;padding:5px;margin:4px}';document.head.append(style);
 sheet.onclose=()=>close?.();
 function show(lock){
  const v=state(),bag=items();
  sheet.innerHTML='<button style="float:right">Chiudi ×</button><strong>'+(lock?'POZZO XVII · Il segnale':'ZAINO · Memorie')+'</strong><p></p><section></section>';
  sheet.querySelector('button').onclick=()=>sheet.close();
  sheet.querySelector('p').textContent=bag.concat(gifts.filter((_,i)=>v.taken&(1<<i)&&!(v.mask&(1<<i)))).join(' · ')||'Nessun attrezzo raccolto';
  const area=sheet.querySelector('section');
  if(lock){
   const out=document.createElement('p');out.textContent='Batti il segnale di fine turno.';area.append(out);
   let seq=[];
   for(const name of ['Casco','Campana','Piccone']){
    const b=document.createElement('button');b.textContent=name;area.append(b);b.onclick=()=>{
     seq.push(name);out.textContent=seq.join(' · ');
     if(seq.length===3){
      if(seq.join() ==='Campana,Piccone,Casco'){sheet.close();lock()}
      else{seq=[];out.textContent='La serratura tace. Rileggi le tre testimonianze.'}
     }
    }
   }
  }
  area.insertAdjacentHTML('beforeend','<small>Bagna ogni lapide con l’innaffiatoio e puliscila con la spugna. Solo allora apparirà lo spirito. Cerca sulle altre tombe ciò che desidera.</small><h3>L’ultima cena · '+souls.filter((_,i)=>v.mask&(1<<i)).length+'/7</h3>');
  for(const [i,[sin,name,line]] of souls.entries()){
   const known=v.mask&(1<<i);
   area.insertAdjacentHTML('beforeend',known?'<details><summary>'+sin+' · '+name+'</summary>'+line+'</details>':'<div>◇ '+name+' · '+gifts[i]+'</div>')
  }
  if(v.letters)area.insertAdjacentHTML('beforeend','<article style="margin-top:16px;background:#d7bf96;color:#361d14;padding:18px"><b>Due fotografie · 1897</b><div><img src="assets/photos/portrait-sposa.webp" alt="La sposa"><img src="minatore283.png" alt="Arthur"></div><i>Arthur mio, ancora pochi giorni e siamo insieme. Ho cucito una campana nel velo, come quella che suonavi per dirmi che eri tornato. Ti aspetto alla cappella. Emily</i><hr><i>Emily, amore mio, non venire al pozzo. Stamattina il capoturno ha strappato una pagina dal registro. Sul banco è rimasto un solo chiodo vuoto. Ricordati del mio numero, il 17.</i></article>');
  sheet.scrollTop=0;if(!sheet.open)sheet.showModal()
 }
 return {show,sheet}
}
