# Tasks

## 1. Dati delle classi

- [x] 1.1 Aggiungere `category` e `lore` a `ClassDefinition` in `src/types/index.ts` e `category: 'base'` alle 11 classi. Verificare con `npm run build` e con un test che ogni classe abbia una tipologia.
- [x] 1.2 Ricavare presentazione e ruolo delle classi base dalle pagine salvate in `docs/` e metterli in `lore`. Verificare con un test che i testi non contengano tag HTML, entità o trattini invisibili, e confrontare a mano due classi con la pagina.

## 2. Selettore

- [x] 2.1 Creare la funzione che raggruppa le classi per tipologia. Verificare con test unitari: ordine delle sezioni, ordine alfabetico, sezioni vuote assenti, classi personalizzate in «Personalizzate», classi possedute escluse.
- [x] 2.2 Creare `src/components/classes/ClassPicker.tsx` con sezioni collassabili, selezione e stili in `src/index.css`. Verificare con test di rendering (jsdom): sezione aperta all'avvio, apertura indipendente, conteggio, classe selezionata esposta con `aria-pressed`.
- [x] 2.3 Aggiungere la «Descrizione» collassabile. Verificare con test: chiusa all'avvio, due aperte insieme, nessun cambio di selezione, frase breve se manca `lore`, nessun comando se manca ogni testo. Verificare che `contrast.test.ts` e `typography.test.ts` passino.

## 3. Uso nei due wizard

- [x] 3.1 Usare `ClassPicker` in `Step2_Class`, mantenendo il pannello dei dettagli. Verificare con un test che si scelga una classe, si prosegua e, tornando indietro, la sua sezione sia aperta.
- [x] 3.2 Usare `ClassPicker` nel passo `class` di `LevelUpWizard`, con le classi possedute per prime. Verificare con un test il multiclasse: classe posseduta con livello attuale e successivo, nuova classe scelta e salvata.

- [x] 3.3 Spostare la descrizione dalle schede del selettore al box di dettaglio dei due wizard (sostituisce 2.3). Verificare con test: nessuna descrizione nel selettore, testo nel box per classi incorporate e personalizzate.

## 4. Verifica di integrazione

- [x] 4.1 Eseguire da PowerShell `npm run lint`, `npm run build` e `npx vitest run --exclude "tests/**"`, tutti senza errori.
- [x] 4.2 In `npm run dev`, controllare creazione e passaggio di livello su desktop e mobile, nei tre temi: leggibilità dei trafiletti, lunghezza del box di dettaglio, uso da tastiera.

## Workflow follow-up

- Completare questo change prima di `class-rules-foundations`: entrambi modificano `Step2_Class`.
- Archiviare il change con `/opsx:archive` dopo la revisione.
