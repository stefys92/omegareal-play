# OmegaReal Play · Capitolo IV · V320

## Come provarla

Estrai tutta la cartella e apri **AVVIA-V320.cmd** su Windows con Python 3 installato. Il gioco usa la porta locale 8317. Se è ancora aperto il server di una versione precedente, chiudilo prima di avviare questa. Il file **Confronto-V319-V320.html** si può aprire anche senza server.

Il pacchetto completo contiene il gioco. Il pacchetto di aggiornamento contiene solo le differenze da applicare a una copia della V319. Le missioni, gli oggetti, gli enigmi e il formato dei salvataggi seguono la [guida della V319](LEGGIMI-V319.md). Le istruzioni di avvio di questa pagina sostituiscono quelle della guida precedente.

I salvataggi del sito GitHub e quelli del server locale sono separati. Per riprendere una partita locale usa lo stesso indirizzo, browser e profilo. Seleziona **Carica partita** per conservare i progressi.

## Cosa guardare

- **Casa del custode.** Accendi la lanterna davanti al lavello e voltati verso il tavolo. L’ottone usa le mappe di Nightlow anche con la cache vuota. I barattoli hanno coperchi torniti, le mensole seguono il verso del legno. Sul tavolo trovi ceramica decorata e posate. Il trascinamento della visuale non aziona più i cassetti al rilascio del mouse.
- **Cimitero.** Le rose hanno petali ripiegati e foglie appuntite. Conservano il cambiamento di colore e l’appassimento. La lanterna occupa meno spazio sullo schermo del PC.
- **Valerian ed Edmund.** Le mani del prigioniero lasciano visibile la scacchiera. I registri hanno fermagli, piega, segnalibri e cifre più leggibili. La cassaforte ha un interno rivestito.
- **Seraphina e Viktor.** Il cuscino è in damasco con impunture, cordone e cursori incastonati. Il pugnale ha bordi metallici, guardia e incavo sagomato.
- **Balthazar e Isolde.** Il forno ha conci a cuneo, sportello in ferro e quattro piatti decorati. Lo specchio poggia su una base con intarsi e pietre verdi.
- **Lucien.** Le fibre del legno seguono la rampa, i montanti e i corrimani. I contrappesi e gli ingranaggi hanno profili e perni. Il quadrante è visto dall’interno, quindi le cifre romane si leggono al contrario.
- **Pozzo XVII.** Roccia, rotaie e struttura del portale usano materiali distinti. Arthur indossa tessuto, cuoio e metallo. Nell’infermeria i flaconi sono etichettati. Al ritorno dal fronte di scavo i minerali entrano in uno zaino con fibbie e marchio XVII.

## Verifiche tecniche

Dalla cartella del gioco, esegui `node verifica319.mjs` per ricontrollare le regole della campagna e `node tests/superfici320.mjs` per la scala e la direzione delle texture. Non servono pacchetti npm aggiuntivi per questi due test.

I confronti mostrano immagini del motore ottenute in scene di collaudo con posizione e stato della missione impostati. La risoluzione dinamica, la luce e il tempo dell’animazione possono cambiare fra le due versioni. Il collaudo automatico delle scene non equivale a una partita manuale completa. Restano da provare la resa sul visore e sul telefono reali e le prestazioni sui dispositivi di destinazione.
