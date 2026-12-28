# OmegaReal Play · La Villa di Sangue · Capitolo IV · V322

## Avvio

Su Windows estrai tutto il pacchetto completo in una nuova cartella. Con Python 3.9 o successivo e un browser WebGL 2, fai doppio clic su **AVVIA-V322.cmd**. Lascia aperto il terminale durante la partita. Ctrl+C arresta il server locale sulla porta 8322. Puoi anche eseguire `python avvia322.py`.

Se usi il solo aggiornamento, estrailo nella cartella di una copia della V321 e sostituisci i file omonimi. Avvia **AVVIA-V322.cmd**. Gli eventuali lanciatori precedenti aprono il gioco sulla loro vecchia porta. Sul server web mantieni i percorsi relativi della versione completa.

La V322 mantiene le regole e il formato dei progressi della V321. I dati del browser restano associati all’indirizzo su cui hai giocato. La porta 8322 ha una memoria separata dalla 8321 e dal sito online. F9 mostra le statistiche su PC. Esc apre il menu.

## Gli otto interventi

- **R015 · Cancello.** Lucchetto con occhielli, serratura passante, rilievi e metallo ossidato. L’indicazione durante il taglio segue le ganasce.
- **R021 · Cappella.** Sei ceri di altezze diverse, candelieri e urne modellati in Blender, cornici sul sarcofago. Gli arredi immobili sono raggruppati per materiale.
- **R038 · Lente.** Davanti al foro nel ritratto alza la lente e mantienila in posizione. Il primo sguardo inquadra la tomba, il secondo rivela la campanella. In VR il puntamento resta manuale.
- **R049 · Campanile.** Zoccolo e gradini, contrafforti in pietra, battenti in legno, cerniere e battenti ad anello. Quadrante immerso nella nebbia, castello di travi, campana di bronzo e battaglio con perno proprio. Onde luminose sfumate durante i rintocchi.
- **R056 · Arthur.** Posa del minatore, giacca, stivali, casco, lampada, piccone e medaglione XVII. Correzione della proiezione della roccia intorno alla frana. La chiave continua a provenire dalla dinamo.
- **R059 · Archivio e infermeria.** Lastre con fughe sfalsate e smussi, più il bordo dello scolo. Il piano di calpestio è invariato.
- **R065 · Documenti.** Registro con presenze, timbro e note aggiornate in base ai progressi. Sulla Lastra VIII, il secondo soggetto deriva da un ritratto già presente nel gioco. L’abito resta visibile sotto il volto cancellato.
- **R070 · Emily.** Apparizione spostata oltre la tomba, ricamo sullo strascico, velo cucito e cornici del sarcofago.

Le quattro geometrie prodotte con Blender sono incluse nel modulo fonderia322.mjs. Per giocare bastano i file della distribuzione.

## Controlli tecnici

Prove su PC in locale. Sono stati caricati stati e inquadrature di prova per confrontare le scene, le interazioni e alcuni momenti dei filmati. Il collaudo non comprende una partita continua, un visore fisico o uno smartphone. Le misure della galleria sono brevi campioni del rendering su PC.

Per ripetere i controlli automatici dalla cartella del gioco con Node 26 esegui

```
node tests/verifica322.mjs
node tests/miniera321.mjs
node verifica319.mjs
```

