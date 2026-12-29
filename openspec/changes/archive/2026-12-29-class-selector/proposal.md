# Proposal

## Why

Chi sceglie una classe vede solo una frase di presentazione, in fondo alla pagina in creazione e per niente al passaggio di livello. Inoltre le classi stanno in un'unica griglia: con le 33 classi in arrivo diventerebbero 44, difficili da scorrere e da confrontare.

## What Changes

- Mostrare nel box di dettaglio della classe selezionata il trafiletto di presentazione e il ruolo nel gruppo. Al passaggio di livello il box viene aggiunto sotto il selettore.
- Raggruppare le classi per tipologia in sezioni collassabili: Base, Avanzate, Alternative, Ibride, Occulte, Rivisitate e Personalizzate. Le sezioni vuote non compaiono, quindi per ora si vedono solo Base e, se ce ne sono, Personalizzate.
- Usare lo stesso selettore nella creazione del personaggio e al passaggio di livello, sia per le classi già possedute sia per una nuova classe in multiclasse.
- Aggiungere i trafiletti delle 11 classi base, presi dalle loro pagine salvate. Finché una classe non ha il trafiletto, il box mostra la frase breve attuale. Le classi personalizzate mostrano la descrizione scritta dall'admin.

## Capabilities

### New Capabilities

- `class-selection`: scelta della classe in creazione e al passaggio di livello, con tipologie collassabili e descrizione della classe selezionata.

### Modified Capabilities

- `custom-class-character-integration`: le classi personalizzate pubblicate compaiono in una sezione propria del selettore, invece che in un unico elenco alfabetico con le altre.

## Impact

- `src/components/classes/ClassPicker.tsx` (nuovo): selettore condiviso.
- `src/components/wizard/Step2_Class.tsx` e `src/components/levelup/LevelUpWizard.tsx`: usano il nuovo selettore.
- `src/types/index.ts` e `src/data/classes/*.ts`: tipologia e trafiletto di ogni classe.
- `src/index.css`: stile delle schede e della descrizione.
- Test Vitest per raggruppamento, descrizione e selezione.
- I trafiletti vengono dalle pagine delle classi salvate in `docs/`, che non vanno nel repository.
- Nessuna modifica ai personaggi salvati, a Firestore o all'editor delle classi personalizzate.
