# Tasks

## 1. Divinità e passo

- [x] 1.1 Estrarre le divinità dalla pagina Domini in `src/data/deities.ts`; test che ogni divinità abbia domini validi e che le armi risolte esistano nel catalogo
- [x] 1.2 Passo condizionale «Scelte di classe» in creazione con la divinità, precompilata nell'ultimo passo; test di navigazione per Chierico e Ladro
- [x] 1.3 Impostare l'arma preferita in `characterDraft`; test per Sarenrae e per un'arma assente

## 2. Domini

- [x] 2.1 Estrarre dalle 35 pagine in `docs/` `src/data/domains.ts`; test che ogni dominio abbia poteri, nove incantesimi e id esistenti
- [x] 2.2 Sostituire la lista in `cleric.ts`, correggere la descrizione e leggere i nomi vecchi; test su «Animali» e «Nobile»
- [x] 2.3 Scelta con dettagli e filtro per divinità; test su filtro, cambio di divinità e apertura dei dettagli
- [x] 2.4 Stesso passo nel level up per il primo livello da Chierico; test sul multiclasse

- [x] 2.5 Abilità di classe e talenti bonus dei domini, derivati dalle scelte; test per Inganno, Rune e Nobiltà all'8°

## 3. Scheda

- [x] 3.1 Poteri sbloccati tra le capacità di classe; test per livello
- [x] 3.2 Slot di dominio nella scheda incantesimi; test su preparazione, uso, recupero e orazioni
- [x] 3.3 Sostituzione di un dominio non riconosciuto; test con «Nebbia»

## 4. Verifica

- [x] 4.1 `npm test`, `npm run lint` e `npm run build` puliti
- [x] 4.2 Prova manuale in app: creare un Chierico, preparare uno slot di dominio, aprire un Chierico esistente
