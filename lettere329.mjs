// The two prints belong to the same folded letter kept by the caretaker.
export function showLetters(sheet){
 if(!document.getElementById('lettere329-style')){
  const style=document.createElement('style');style.id='lettere329-style';
  style.textContent=`
  #archivio297.lettere329{width:min(94vw,870px)!important;max-height:92dvh!important;max-width:96vw;padding:0!important;border:1px solid #bca278!important;background:#241914!important;box-shadow:0 12px 70px #080403e0!important;color:#361f11!important;line-height:1.35;touch-action:pan-y;overscroll-behavior:contain}
  #archivio297.lettere329::backdrop{background:rgba(7,4,3,.78)}
  .lettere329 header{position:sticky;top:0;z-index:3;display:flex;align-items:center;justify-content:space-between;padding:7px 16px;color:#edcf9f;background:#291c16;border-bottom:1px solid #ae8754;font:14px Georgia,serif;letter-spacing:.13em}
  #archivio297.lettere329 button{display:inline-flex;align-items:center;justify-content:center;position:static;transform:none;border:1px solid #977655;color:#ffe9ca;background:#39261a;border-radius:4px;padding:7px 13px;width:auto;height:auto;min-height:36px;font:16px Georgia,serif;touch-action:manipulation;cursor:pointer}
  .lettere329 .folio{display:grid;grid-template-columns:1fr 1fr;align-items:stretch}
  .lettere329 .page329{min-width:0;background:linear-gradient(92deg,#61432432,transparent 11%,transparent 90%,#5f43264f),radial-gradient(ellipse at 42% 42%,#f5e8cb,#e6d1a9 70%,#c9ac7e);padding:clamp(16px,3.8vw,40px);font:clamp(17px,2.24vw,21px)/1.44 Georgia,serif;text-shadow:none;text-align:left}
  .lettere329 .page329+article{border-left:1px solid #7d613d;box-shadow:inset 8px 0 12px #50382133}
  .lettere329 figure{margin:0 auto 22px;width:clamp(108px,15vw,150px);background:#faf0d7;border:1px solid #b39a73;padding:7px 7px 11px;box-shadow:1px 5px 10px #50381c66;transform:rotate(-3deg)}
  .lettere329 .page329+article figure{transform:rotate(3deg)}
  .lettere329 figure img{display:block;width:100%;aspect-ratio:4/5;object-fit:cover;object-position:50% 20%;background:#463528;filter:sepia(.67) saturate(.62) contrast(1.05)}
  .lettere329 p{margin:0 0 .58em;white-space:normal}
  .lettere329 footer{text-align:right;font-size:1.28em;font-style:italic;color:#59351a}
  @media(min-height:586px) and (max-height:740px){.lettere329 figure{width:clamp(105px,17vh,126px);margin-bottom:16px}.lettere329 .page329{padding:22px;font-size:18px}}
  @media(max-width:650px){.lettere329 .folio{display:block}.lettere329 .page329+article{border-top:1px solid #b69769;border-left:0}.lettere329 figure{float:right;width:29%;margin:2px 0 10px 12px}.lettere329 footer{clear:both}.lettere329 header{letter-spacing:.05em}}
  @media(max-height:585px) and (min-width:651px){.lettere329 figure{float:right;width:32%;margin:2px 0 10px 14px}.lettere329 .page329{padding:clamp(16px,3vw,26px);font-size:clamp(16px,2.1vw,20px)}.lettere329 footer{clear:both}}
  `;document.head.append(style)
 }
 sheet.classList.add('lettere329');
 sheet.innerHTML=`<header><span>CARTE DEL CUSTODE　·　1897</span><button type="button" autofocus>Chiudi ×</button></header>
 <div class="folio"><article class="page329">
 <figure><img src="assets/photos/portrait-sposa.webp" alt="Emily in abito da sposa"></figure>
 <p>Arthur mio,</p><p>mancano pochi giorni. Ho provato il velo stamattina. Avrei voluto che mi vedessi.</p><p>Ti aspetto alla cappella, come promesso.</p><footer>Emily</footer></article>
 <article class="page329"><figure><img src="minatore283.png" alt="Arthur, minatore del Pozzo XVII"></figure>
 <p>Emily, amore mio,</p><p>non venire al pozzo. Stamattina il capoturno ha strappato una pagina dal registro.</p><p>Sulla parete è rimasto un solo gancio vuoto. Il mio.</p><p>Ricorda il mio numero, il 17.</p><footer>Arthur</footer></article></div>`;
 sheet.querySelector('button').onclick=()=>sheet.close();
 sheet.scrollTop=0;if(!sheet.open)sheet.showModal()
}
