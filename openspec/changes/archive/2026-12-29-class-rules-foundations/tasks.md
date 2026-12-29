# Tasks

## 1. Tabelle degli incantesimi

- [x] 1.1 Correggere `BARD_SLOTS`, `BARD_KNOWN` e `PALADIN_SLOTS` in `src/data/spellSlots.ts`. Verificare in `src/__tests__/spellProgressions.test.ts` che tutti i 20 livelli coincidano con i valori delle pagine di Bardo e Paladino riportati nel test.
- [x] 1.2 Aggiungere `MAGUS_SLOTS` e usarla per la progressione media preparata in `spellProgressions.ts`. Verificare con un test i trucchetti a tutti i livelli e gli slot di 1°-6° uguali a quelli del Bardo.
- [x] 1.3 Verificare con un test di rendering la scheda di un Bardo di 9° livello e di un Paladino di 12° con incantesimi di 4° già conosciuti o preparati: nessun errore e nessun dato rimosso. La scheda li nascondeva: con l'accordo dell'utente, mostrarli in una card «nessuno slot».

## 2. Scelte di 1° livello

- [x] 2.1 Estrarre da `LevelUpWizard` il componente `ClassFeatureChoices`, con l'esclusione dei doppioni nello stesso livello. Verificare con un test che il passaggio di livello salvi le scelte come prima e che lo stesso dominio non si possa prendere due volte entrando in Chierico in multiclasse.
- [x] 2.2 Aggiungere le scelte allo stato di `CharacterWizard` e a `buildCharacterDraft`, tenendo solo quelle della classe selezionata. Verificare con un test il cambio di classe e il personaggio salvato.
- [x] 2.3 Mostrare le scelte in `Step2_Class` e bloccare «Avanti» finché ne manca una. Verificare con un test Chierico, Mago, Ladro e Guerriero, compreso il messaggio per la scelta mancante.

## 3. Verifica di integrazione

- [x] 3.1 Eseguire da PowerShell `npm run lint`, `npm run build` e `npx vitest run --exclude "tests/**"`, tutti senza errori.
- [x] 3.2 In `npm run dev`, creare un Chierico e controllare le scelte su desktop e mobile, nei tre temi.

## Workflow follow-up

- Applicare dopo `class-selector`, che modifica lo stesso passo della creazione.
- Archiviare il change con `/opsx:archive` dopo la revisione, dopo `class-selector`.
