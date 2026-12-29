# Tasks

## 1. Modello ed etichette

- [x] 1.1 Estendere `FeatDefinition` con i nuovi tipi, `subtype` e `originalName`, e aggiungere `src/data/featLabels.ts` con le etichette italiane. Verificare con `npm run build` e con un test che ogni tipo abbia un'etichetta.
- [x] 1.2 Usare le etichette in `FeaturesPanel` e `AdminPanel`, e aggiungere il sottotipo all'editor dell'admin. Verificare con un test di rendering che la scheda mostri «Combattimento, Stile».

## 2. Importazione

- [x] 2.1 Creare `scripts/import-feats.ts` e `scripts/feat-overrides.json`. Verificare con test sulle funzioni pure: lettura di una riga, tipi doppi, regole di correzione, errore su id ripetuto, su id scomparso e su sostituzione non trovata.
- [x] 2.2 Rigenerare `public/data/feats.json`. Verificare con test sul file: tutti i 1232 id precedenti presenti, id e nomi unici, Attacco Poderoso, Mobilità, Iniziativa Migliorata e Scrivere Pergamene presenti con i prerequisiti giusti, nessun resto di markup e nessun bonus di attacco base senza «+».

## 3. Verifica di integrazione

- [x] 3.1 Rivedere le differenze tra la versione precedente e quella nuova per i talenti già presenti, e controllare che ogni cambiamento venga dalla fonte o da un'eccezione dichiarata.
- [x] 3.2 Eseguire da PowerShell `npm run lint`, `npm run build` e `npx vitest run --exclude "tests/**"`, tutti senza errori.

## Workflow follow-up

- Archiviare il change con `/opsx:archive` dopo la revisione, prima o dopo `feat-picker`.
