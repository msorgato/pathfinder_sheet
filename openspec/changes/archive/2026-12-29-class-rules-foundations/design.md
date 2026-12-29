# Design

## Context

- `BARD_SLOTS`, `BARD_KNOWN` e `PALADIN_SLOTS` in `src/data/spellSlots.ts` alimentano le classi e `PROGRESSION_TABLES`; `RANGER_SLOTS` è la stessa tabella del Paladino. Un test controlla che le due fonti coincidano, ma non che i valori siano giusti.
- Confronto con le pagine salvate in `docs/`:
  - Gli incantesimi al giorno di 1°-6° sono identici in Alchimista, Cacciatore, Convocatore, Convocatore Rivisitato, Inquisitore, Investigatore, Magus, Mesmerista, Occultista, Sacerdote Guerriero, Scaldo e Spiritista. `BARD_SLOTS` ne differisce dall'8° al 20° livello.
  - Gli incantesimi conosciuti sono identici nelle 7 di queste classi che li hanno in tabella. `BARD_KNOWN` ne differisce dal 7° al 20°.
  - `PALADIN_SLOTS` differisce dalla tabella dell'Antipaladino ai livelli 12, 13, 14 e dal 16 al 20.
  - Le tabelle piene coincidono: quella del Mago con Fattucchiere e Sciamano, quella dello Stregone con Oracolo e Parapsichico.
- Le pagine di Bardo, Paladino e Ranger, aggiunte dopo la proposta, riportano le stesse tabelle: Bardo come l'Inquisitore, Paladino e Ranger come l'Antipaladino.
- Gli slot si calcolano a ogni visualizzazione da `computeSpellSlots`; il personaggio salva solo quelli usati.
- `LevelUpWizard` chiede già le scelte `class_list` e le salva in `classFeatureChoices`. La creazione gestisce solo `combat_feat`.

## Goals / Non-Goals

**Goals:**
- Tabelle verificate contro valori presi dalla fonte, non solo coerenti tra loro.
- Una sola presentazione delle scelte di classe per creazione e passaggio di livello.

**Non-Goals:**
- Importare classi nuove, o aggiungere le tabelle di Arcanista, Iracondo di Stirpe e Medium e la magia parapsichica: arrivano con le classi che le usano.
- Correggere i privilegi delle classi base, che richiede le loro pagine.
- Dare effetti meccanici alle scelte, come gli incantesimi di dominio o il talento bonus del Monaco: restano testo, come al passaggio di livello.
- Chiedere le scelte mancanti ai personaggi già creati.
- Rimuovere incantesimi conosciuti in eccesso dai personaggi esistenti.

## Decisions

1. **Correggere le costanti esistenti.** I nomi e la struttura non cambiano, quindi classi base e personalizzate si aggiornano insieme.
2. **Nuova `MAGUS_SLOTS` per la progressione media preparata.** Prende i livelli 1-6 da `BARD_SLOTS` e cambia solo la colonna dei trucchetti: 3, poi 4 dal 2° livello e 5 dal 6°, come nelle pagine di Magus e Sacerdote Guerriero.
3. **Valori attesi scritti nel test.** Il test riporta le tabelle di Bardo, Paladino e Magus. *Alternativa scartata:* leggere le pagine da `docs/`, che non vanno nel repository.
4. **Scelte nel passo della classe, sotto i dettagli.** Dipendono solo dalla classe. *Alternativa scartata:* un passo dedicato, che comparirebbe solo per alcune classi e cambierebbe la numerazione dei passi.
5. **Componente `ClassFeatureChoices` condiviso.** Si estrae da `LevelUpWizard` la parte `class_list` e la si usa anche in creazione. Le scelte da uno stesso elenco, come i due domini, hanno un `group`: si mostrano come una voce sola con una sola lista, anche nella scheda. Restano due privilegi distinti, così il formato salvato non cambia. *Alternativa scartata:* due liste uguali con «1°» e «2°», che sembrano due livelli.
6. **Scelte filtrate al salvataggio.** `buildCharacterDraft` tiene solo quelle che corrispondono a un privilegio di 1° livello della classe selezionata, come già fa per i talenti bonus. Cambiare classe e tornare indietro non fa perdere le scelte.

## Risks / Trade-offs

- [I personaggi di livello medio-alto vedranno meno incantesimi di livello alto.] → È la correzione voluta. Nessun dato salvato si perde: gli incantesimi conosciuti o preparati oltre il nuovo limite restano nel personaggio.
- [Un incantesimo preparato di un livello che non ha più slot potrebbe non comparire o dare errore.] → Succedeva: la scheda li elenca ora in una card «nessuno slot», senza pallini né comandi. «Svuota preparati» li rimuove come gli altri.
- [La griglia di opzioni dei domini è lunga su mobile.] → È la stessa del passaggio di livello; si controlla nella verifica finale.
