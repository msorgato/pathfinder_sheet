# Tasks

## 1. Prerequisiti e catalogo

- [x] 1.1 Aggiungere `unverifiedTerms` al risultato di `checkPrerequisites` in `src/utils/prerequisiteChecker.ts`, ignorando segnaposto come «-». Verificare in `src/__tests__/featPrerequisites.test.ts` gli scenari della spec: «Drow» e un talento sconosciuto da verificare, «personaggio mitico» sempre da verificare per un talento mitico, «Orco o Mezzorco» soddisfatto per un mezzorco, «-» senza prerequisiti; i test esistenti restano verdi.
- [x] 1.2 Creare `src/utils/featCatalog.ts` con l'ordine delle sezioni, `evaluateFeats` e `groupFeats`. Verificare in `src/__tests__/featCatalog.test.ts`: ogni talento in una sola sezione secondo `subtype ?? type`, sezioni vuote assenti, conteggi, disponibili prima dei non disponibili, ricerca per nome italiano, inglese e beneficio senza maiuscole né accenti, filtro «Solo disponibili», numero di non disponibili nascosti.
- [x] 1.3 Aggiungere un test che valuta tutti i talenti di `public/data/feats.json` per un guerriero umano e un mago elfo di 1° livello. Verificare che nessun talento sia insieme non disponibile e senza requisiti mancanti elencati, e che ogni tipologia presente abbia un posto nell'ordine delle sezioni.

## 2. Componente FeatPicker

- [x] 2.1 Creare `src/components/feats/FeatPicker.tsx` con sezioni collassabili, conteggi e blocchi da 50 con «Mostra altri». Verificare con test di rendering in `src/__tests__/featPicker.test.tsx` (jsdom): sezioni chiuse all'avvio, aperta se la sezione è una sola, apertura indipendente, `aria-expanded` corretto, 50 talenti mostrati su una sezione più lunga.
- [x] 2.2 Aggiungere ricerca e filtro «Solo disponibili». Verificare con test: le sezioni con risultati si aprono e le altre spariscono, svuotando la ricerca torna la situazione precedente, compaiono i messaggi senza risultati e con talenti nascosti.
- [x] 2.3 Aggiungere gli stati «Non disponibile», con i requisiti mancanti, e «Da verificare», con gli stili in `src/index.css`. Verificare con test che un talento non disponibile non sia selezionabile e che uno da verificare lo sia. Verificare che `contrast.test.ts` e `typography.test.ts` passino, estendendo il primo alla coppia di colori del testo attenuato se non è già coperta.
- [x] 2.4 Aggiungere l'area dei selezionati, il massimo, `replaceWhenFull` e il motivo per una selezione non più valida. Verificare con test: la selezione resta visibile durante la ricerca, al massimo gli altri talenti non sono selezionabili ma mantengono il loro stato, un talento il cui prerequisito è stato rimosso mostra cosa manca.

## 3. Creazione del personaggio

- [x] 3.1 Estrarre da `finish` in `src/pages/CharacterWizard.tsx` la funzione che costruisce la bozza del personaggio e passarla a `Step5_Feats`. Verificare con un test che la bozza contenga razza, bonus razziali, classe di 1° livello e gradi, e che il personaggio salvato sia uguale a prima.
- [x] 3.2 Usare `FeatPicker` in `Step5_Feats`, togliendo filtri ed elenco attuali, e disabilitare «Avanti» con una selezione non valida. Verificare con un test: Destrezza 13 con +2 razziale soddisfa Destrezza 15, un umano può scegliere Schivare e poi un talento che lo richiede, e togliendo Schivare «Avanti» si disabilita.

## 4. Passaggio di livello

- [x] 4.1 Aggiungere la funzione pura `projectLevelUp` in `src/utils/calculations.ts`. Verificare con test unitari: guerriero dal 5° al 6° livello con BAB +6, 5° grado in Acrobazia, aumento di Forza da 12 a 13, nuova classe in multiclasse, personaggio originale non modificato.
- [x] 4.2 Spostare il passo `ability` prima di `classfeature` in `LevelUpWizard.tsx`. Verificare con un test che un guerriero che arriva al 4° livello scelga prima l'aumento e poi il talento bonus, e che il personaggio salvato abbia entrambi.
- [x] 4.3 Usare `FeatPicker` nei passi `feat` e `classfeature`, con il personaggio di `projectLevelUp`, senza elenchi ad altezza fissa, e bloccare «Avanti» con una selezione non valida. Verificare con un test: il talento bonus offre solo talenti da combattimento, compresi Stile, Critico e Squadra, un talento scelto come bonus conta come prerequisito per quello di livello e non vi è riproposto.

- [x] 4.4 Mostrare nel `LevelUpWizard` perché un passo è bloccato e dare a `.pf-btn:disabled` un aspetto disabilitato. Verificare con un test il messaggio di ogni passo.
- [x] 4.5 Mostrare il motivo del blocco anche nei passi della creazione del personaggio, tramite `blockReason` di `WizardLayout`. Verificare con un test il messaggio di ogni passo.
- [x] 4.6 Nella creazione richiedere tutti i gradi di abilità e tutti i talenti prima di proseguire. Verificare con test.
- [x] 4.7 Chiedere nella creazione il talento bonus di combattimento della classe e disattivare tutte le abilità non scelte a gradi esauriti. Verificare con test.

## 5. Verifica di integrazione

- [x] 5.1 Eseguire da PowerShell `npm run lint`, `npm run build` e `npx vitest run --exclude "tests/**"`, tutti senza errori. I test delle regole Firestore richiedono l'emulatore e non sono toccati da questa modifica.
- [x] 5.2 In `npm run dev`, creare un personaggio e fare un passaggio di livello su una scheda di prova. Controllare su desktop e mobile, nei tre temi, sezioni, ricerca, filtro e leggibilità dei talenti non disponibili, e che digitare nella ricerca resti fluido.

## Workflow follow-up

- Archiviare il change con `/opsx:archive` dopo la revisione.
