# Tasks

## 1. Modello

- [x] 1.1 Aggiungere `options` e `optionsFrom` ai privilegi, con esclusione delle opzioni già prese; test in `classChoices.test.tsx`
- [x] 1.2 Mostrare la spiegazione delle opzioni in creazione e level up; test sul testo mostrato
- [x] 1.3 Calcolare BAB e abilità di classe dalle scelte; test in `derivedStats.test.ts`
- [x] 1.4 Gestire gli incantesimi concessi, fuori dal limite dei conosciuti; test sulla scheda incantesimi
- [x] 1.5 Rendere configurabili libro e formulario in creazione e level up; test per Mago invariato e per i nuovi valori
- [x] 1.6 Limitare l'avviso di fallimento arcano con `armorAllowance`, Bardo compreso; test per Magus, Bardo e Mago
- [x] 1.7 Bloccare le coppie alternativa/origine al level up; test sul motivo mostrato

## 2. Classi senza pagine aggiuntive

- [x] 2.1 Cavaliere e Samurai con ordini condivisi; test su tabella, scelta dell'ordine e abilità
- [x] 2.2 Antipaladino e Ninja con crudeltà e trucchi; test su tabelle e livello minimo delle opzioni
- [x] 2.3 Convocatore con forma base dell'eidolon; test su tabella e incantesimi conosciuti
- [x] 2.4 Aggiornare indice, icone, riconoscimento nei prerequisiti e test del selettore; `npm test`, `npm run lint` e `npm run build` puliti

## 3. Classi con pagine aggiuntive

- [x] 3.1 Verificare in `docs/` le 9 pagine elencate nella proposta ed estrarne il testo
- [x] 3.2 Alchimista con scoperte, senza trucchetti; test su slot e formule
- [x] 3.3 Magus con segreti; test su slot
- [x] 3.4 Fattucchiere con patroni e fatture; test sugli incantesimi concessi dal patrono
- [x] 3.5 Oracolo con misteri, maledizioni e rivelazioni; test su opzioni dipendenti e incantesimi concessi
- [x] 3.6 Inquisitore con dominio o inquisizione; test sulla scelta
- [x] 3.7 Morfico con aspetti; test sulla tabella
- [x] 3.8 Vigilante con specializzazione e doti; test sul BAB del Vendicatore
- [x] 3.9 Pistolero e le tre armi da fuoco; test su competenza e catalogo

## 4. Verifica

- [x] 4.1 Test che ogni classe abbia 20 livelli, categoria, trafiletto e id di incantesimi esistenti; `npm test`, `npm run lint` e `npm run build` puliti
- [x] 4.2 Confrontare la dimensione della build con quella precedente e annotarla
  - JS principale: 1.371,02 kB (393,66 kB gzip) → 1.594,27 kB (451,97 kB gzip), cioè +223 kB (+58 kB gzip). Precache PWA: 2.750 KiB. Le opzioni restano nel pacchetto principale; se pesa, si possono caricare su richiesta.
- [x] 4.3 Prova manuale in app: creazione e level up di un Oracolo, un Vigilante e un Alchimista
