# V258 – DevLAN qualità e prestazioni
Prima revisione conservativa della V257. Tutti gli asset originali sono inclusi.
- Antialiasing anche in modalità cel su dispositivi con puntatore fine.
- Risoluzione adattiva con gradini più piccoli e minimo 70% (50% iOS safe).
- LOD mulino anticipato con isteresi; geometrie originali e logica enigmi mantenute.
- Geometrie toroidali identiche condivise; acqua suddivisa in quattro settori con stessa tessellazione e shader.
- Filtraggio texture esteso a PC e cellulare; limite 4x cellulare, 8x PC/VR (non riduce anisotropia già superiore).
- Test Node: sintassi moduli e script principale, budget risoluzione e logica enigma mulino.
Non sono stati effettuati test WebGL, FPS, visivi o Quest. Il minimo di risoluzione privilegia la nitidezza e potrebbe ridurre gli FPS su GPU lente. Il mulino distante usa il LOD semplificato già presente. La miniera non è stata aggiunta.
Avviare su server HTTP, usare ?mode=pc su PC e ?mode=vr per Quest. F8 mostra il profiler. Confrontare stessa posizione e impostazioni con V257.
