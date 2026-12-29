# Tasks

## 1. Calcolo del bonus

- [x] 1.1 Aggiungere `concentrationBonus` in `src/utils/spellcasting.ts`. La funzione restituisce `{ total, parts }` con livello dell'incantatore, modificatore della caratteristica di lancio e, se presenti, livelli negativi. Verificare in `src/__tests__/spellcasting.test.ts` gli scenari della spec: mago 5° con Int 18 = +9, paladino 7° con Car 14 = +6, classe personalizzata con lista chierico e Sag 16 = +6, danni a Carisma, multiclasse chierico/mago, 2 livelli negativi = +7.
- [x] 1.2 Aggiungere `src/data/concentrationDCs.ts` con le righe della tabella delle CD (base e moltiplicatore, oppure formula), con nomi e ordine della tabella nella spec, e una funzione che le risolve per un livello di incantesimo e per gli eventuali danni subiti. Verificare con un test che ci siano tutte e 12 le righe, che i valori ai livelli 2 e 3 siano quelli degli scenari della spec e che «Ferimento» valga 25 con 12 danni al livello 3 e torni alla formula senza danni o con 0.

## 2. Consultazione a richiesta

- [x] 2.1 Creare `src/components/sheet/ConcentrationModal.tsx` su `SheetModal`, con bonus della classe, scomposizione e pulsante «Tira» presente solo se c'è `onQuickRoll`. Il pulsante invia `RollRequest { label: 'Concentrazione (‹Classe›)', numDice: 1, dieType: 20, modifier, parts }` e chiude il dialogo. Verificare con un test di rendering la richiesta inviata, la chiusura dopo il tiro e l'assenza del pulsante senza `onQuickRoll`.
- [x] 2.2 Aggiungere al dialogo il selettore del livello di incantesimo, dal minimo della classe (0 o 1) al massimo, con il livello 1 all'avvio, e la tabella delle CD. Verificare con un test di rendering che un paladino 7° offra i livelli da 1 a 4 e che il livello 3 mostri CD 21 per «Lanciare sulla difensiva».
- [x] 2.3 Aggiungere alla riga «Ferimento» il campo numerico «Danni subiti», vuoto all'avvio e tenuto solo nello stato del componente. Verificare con un test di rendering che 12 danni al livello 3 mostrino CD 25, che passando al livello 1 la CD diventi 23, che svuotando il campo torni la formula e che i punti ferita del personaggio non cambino.
- [x] 2.4 Aggiungere alla barra informativa di `SpellsPanel` il pulsante «Concentrazione», senza valori, che apre il dialogo per la classe selezionata, e passare `onQuickRoll` da `SheetBody` come prop facoltativa. Verificare con un test di rendering che prima dell'apertura non compaiano né bonus né CD, che il dialogo segua la classe selezionata, che alla riapertura livello e danni siano quelli iniziali e che un guerriero non abbia il pulsante.
- [x] 2.5 Aggiungere la classe `info-badge` in `src/index.css` e il bollino «i» nel pulsante «Concentrazione», nascosto agli screen reader, con `aria-label` «Concentrazione: informazioni sulla prova» sul pulsante. Verificare con un test di rendering che il bollino sia dentro il pulsante e che il nome accessibile sia quello indicato, e in `npm run dev` che sia leggibile in tutti i temi.

## 3. Verifica di integrazione

- [x] 3.1 Eseguire da PowerShell `npm run lint`, `npm run build` e `npx vitest run`, tutti senza errori.
- [x] 3.2 In `npm run dev`, aprire una scheda con mago e chierico. Controllare che il pannello mostri solo il pulsante «Concentrazione» con il bollino «i». Dal dialogo controllare bonus e scomposizione per ciascuna classe, il tiro con il reveal visibile e le sue componenti, slot e incantesimi preparati invariati dopo il tiro, la tabella delle CD su desktop e mobile e la riduzione del bonus aggiungendo un livello negativo.

## Workflow follow-up

- Archiviare il change con `/opsx:archive` dopo la revisione.
