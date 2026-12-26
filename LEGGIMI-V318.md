# OmegaReal Play · La Villa di Sangue
## Livello IV — Il cimitero perduto · V318

### Avvio su Windows

Estrai tutta la cartella e apri **AVVIA-V318.cmd** con un doppio clic. Occorrono Python 3.9 o successivo e un browser con WebGL 2. Lo script apre la versione PC su [127.0.0.1](http://127.0.0.1:8317/?mode=pc&v=318). Mantieni aperto il terminale durante la partita. Ctrl+C arresta il server locale. In alternativa avvia `python avvia318.py`.

Per aggiornare una V317 con il pacchetto ridotto, estrai i file nella cartella che contiene index.html, sostituisci gli omonimi e usa **AVVIA-V318.cmd**. Chiudi il server precedente prima di riaprire il gioco. I vecchi file di avvio e la guida V317 eventualmente rimasti non servono più.

Per la campagna seleziona la partita singola. Usa WASD o le frecce per muoverti, Maiusc per correre, trascina la visuale ed esamina con E o con un clic. Negli enigmi seleziona gli elementi disegnati. La × chiude l’enigma. Lo zaino contiene il pulsante **Lettere e indizi**. Su schermo tattile usa joystick, trascinamento e tocco. Le pagine /pc/, /cel/ e /vr/ selezionano la modalità. Per un visore esterno occorre servire la cartella tramite un’origine sicura compatibile con WebXR.

I progressi restano nel browser, associati all’indirizzo usato. Conserva browser, profilo, indirizzo e porta per ritrovarli. Avviare una nuova partita sostituisce il salvataggio corrente. Il diario V318 tiene distinti richiesta, soluzione, raccolta e restituzione. La V318 legge il salvataggio della V317 senza azzerare le missioni. La ripresa da una versione antecedente alla V317 riporta davanti alla casa, conserva gli strumenti compatibili e ricomincia le missioni delle tombe. Al primo salvataggio, se lo spazio del browser lo permette, la V318 conserva anche una copia della vecchia partita nella voce locale villa4-prima-v317. Durante una transizione interrotta riparti dall’ultimo passaggio confermato. Nella miniera rientri dal ponte con le riparazioni, gli oggetti e gli indizi già ottenuti. Durante la fusione il salvataggio si completa raccogliendo il cristallo.

### Prima della miniera

1. Prendi la lanterna nella carrozza e i fiammiferi nel cassetto della casa. Accendi la lanterna. Recupera le tenaglie e la spugna al piano superiore. Prendi l’innaffiatoio in bagno e riempilo al pozzo una volta sola. Conserva la pala del capanno per il mulino.
2. Apri il cancello. A ovest del viale cerca le sette tombe con due lumini e i fiori freschi. Avvicinati dal davanti. Dopo la pulizia aspetta il primo filmato. Ogni richiesta abilita il suo nascondiglio. Puoi seguire più richieste insieme.
3. Risolvi l’enigma e interagisci di nuovo per raccogliere il dono. Torna alla tomba e aspetta il secondo filmato. La nube sale, i lumini si spengono e i fiori appassiscono. Il contatore aumenta al termine della liberazione.
4. La settima liberazione avvia i 30 secondi del campanile. L’ordine dei colori è fisso anche quando le consegne cambiano. Alla fine riprendi il controllo al cimitero. Raggiungi l’ingresso vicino al campanile e premi E.

### Soluzioni degli enigmi

| Anima | Dono e luogo | Soluzione |
| --- | --- | --- |
| Valerian · viola | Corona d’oro nella prima cella a destra, oltre il tappeto e la botola del custode | Apri la grata. Sulla scacchiera 8 × 8 muovi il cavallo bianco da b3 a d4, poi a f5 per prendere il re. Tocca le destinazioni oppure muovi il cursore con le frecce e conferma con Invio. |
| Edmund · giallo | Borsa di monete nella cassaforte del capanno | Sottrai l’olio da ciascuna paga. Digita 1375 e conferma. |
| Seraphina · rosso | Rosa scarlatta sotto il cuscino della carrozza | Apri lo sportello. Premi I, II, II. |
| Viktor · arancione | Pugnale insanguinato nella cappella laterale | Ordina i ceri dal più corto al più alto. Premi 2, 5, 1, 6, 3, 4. |
| Balthazar · ambra | Mela morsa sulla tavola nella casa del custode | Con la lanterna accesa, ripeti tre serie di bagliori di lunghezza crescente. La serie è casuale. |
| Isolde · verde | Occhio verde nella Sala degli Specchi | Attraversa lo specchio ovale nella camera a est al secondo piano della casa. Segui i corridoi fino al mosaico e avvicinati al piedistallo. Premi i simboli nelle posizioni 4, 2, 5, 1, 3 da sinistra. Per uscire senza il dono torna alla soglia. |
| Lucien · blu | Clessidra al portone del campanile, dietro il Pozzo XVII sulla sinistra | Gira la lancetta tre volte, poi Bussa, Bussa, Pausa, Bussa. |

### Pozzo XVII, cripta e mulino

- Scendi con il montacarichi e accendi la lanterna. Nella galleria occidentale, presso lo scheletro di Arthur, prendi la chiave e la piastrina 17 con due interazioni. Arthur era il promesso sposo di Emily.
- Puoi tornare al cimitero dal ponte o dal menu della miniera. Apri la cappella centrale, scendi nella cripta e avvicinati alla bara della sposa per ascoltare la leggenda.
- Per i minerali ripara leva e rotaia in officina. Sali sul carrello e al fronte di scavo recupera il piccone e il candelotto. Estrai i tre minerali, caricali, libera il passaggio e riporta il carrello in officina. Puoi completare lo scavo anche prima della visita alla sposa.
- Dalla galleria orientale passa dall’Archivio. Nell’infermeria della Vena di Eco raccogli gli oggetti sui ripiani e ripeti la routine della donna in quest’ordine. Prima l’orologio da tasca, poi il flacone e infine le bende. Aspetta il racconto. Con la leggenda e il carico riportato in officina, attiva la fusione e raccogli il cristallo. L’acqua resterà limpida.
- Al mulino installa le pale e l’ingranaggio di ricambio. Usa la pala per liberare il canale, aziona la chiusa e lascia caricare il regolatore per otto secondi. Inserisci il cristallo al piano superiore. Il vortice porta alla scena del contratto ancora senza firma, che chiude il livello.

### Contenuti e prestazioni

La base è OmegaReal Play V309, commit 0156000. I modelli Corona, Borsa, Rosa, Pugnale, Mela, Occhio e Clessidra provengono dai file doni.glb e doni-lod.glb di Nightlow. Il gioco seleziona il dettaglio in base alla distanza. Le nuove strutture riutilizzano materiali DevLAN con mappe di colore, normali e rugosità. Il labirinto misura 22 × 32 m, con specchi alti 2,8 m e corridoi di 2 m. Il calcolo dei riflessi segue la griglia delle pareti, con meno passaggi su telefono e in VR. Riproduce l’architettura e le luci in modo approssimato. Non riflette il corpo del giocatore o tutti gli oggetti dinamici. Lo scheletro e le fiamme sono adattati dai materiali di Nightlow. Le parti statiche sono raggruppate per materiale. Three.js 0.170.0 è incluso localmente con la relativa licenza.

I 14 video della V309 sono invariati. Per le apparizioni nel cielo un filmato muto raccoglie i sette volti in una singola traccia. Durante il caricamento restano visibili gli aloni. Liberazioni, campanile, leggenda, fusione e finale sono scene in tempo reale. Per la leggenda e «Arthur…» si usa la sintesi vocale italiana del dispositivo con sottotitoli. Timbro, tempi e disponibilità della voce dipendono dal sistema. Il gioco mantiene la modalità multiplayer esistente separata dalla campagna singola.

Per verificare le regole del salvataggio con Node esegui `node verifica318.mjs`. Il controllo percorre i 5.040 ordini di liberazione e verifica le dipendenze fra le tappe. Non richiede una partita salvata.

### Collaudo eseguito

Tra V317 e V318, in Edge su Windows, con WebGL in modalità software, sono stati provati i sette enigmi tramite i comandi del gioco, la zona di interazione di ogni nascondiglio, il percorso di Valerian con i due filmati, le fasi del campanile, la chiave e la piastrina, il dialogo della sposa, i blocchi della fusione, il ripristino dell’infermeria e l’attivazione del mulino col cristallo. Le verifiche hanno usato anche posizioni e stati di prova, con avanzamento controllato del tempo per le scene. I 14 file originali hanno traccia audio e video e durano circa 8,04 secondi ciascuno.

Restano da verificare la partita continuativa senza salti dall’inizio alla fine, i comandi sui dispositivi fisici touch e Quest, la resa delle voci italiane sui diversi sistemi e le prestazioni sulle GPU di destinazione. La galleria separata mostra 28 fotogrammi acquisiti durante le prove, con il tempo di scena controllato. Nelle tavole di Isolde il pulsante «Mostra il percorso di Isolde» apre la pianta ricavata dalle stesse pareti del gioco. Il tracciato verde misura 84 metri fino al punto di interazione.
