# Proposal

## Why

Prima di aggiungere le 33 classi nuove vanno corretti due errori che erediterebbero. Le tabelle degli incantesimi del Bardo e di Paladino e Ranger danno alcuni livelli di incantesimo troppo presto: 12 delle classi nuove userebbero quella del Bardo. Inoltre la creazione del personaggio non chiede le scelte di 1° livello, come i domini del Chierico, e lo stesso accadrebbe con il mistero dell'Oracolo o l'ordine del Cavaliere.

## What Changes

- Correggere incantesimi al giorno e conosciuti della progressione media, fino al 6° livello: il 4°, 5° e 6° si ottengono al 10°, 13° e 16° livello di classe, invece che al 9°, 11° e 13°.
- Correggere gli incantesimi al giorno della progressione ridotta, fino al 4° livello: il 4° si ottiene al 13° livello di classe invece che al 12°, e cambiano alcuni valori dal 12° al 20°.
- Dare agli incantatori preparati con progressione media il loro numero di trucchetti o orazioni al giorno, invece di quello del Bardo.
- Chiedere in creazione le scelte dei privilegi di 1° livello, nel passo della classe: domini, scuola arcana, eredità dello Stregone, talento bonus del Monaco, nemico e terreno prediletto del Ranger. Senza le scelte non si prosegue.
- Impedire di scegliere due volte la stessa opzione nello stesso livello, per esempio due domini uguali.
- **BREAKING** per i personaggi esistenti: Bardi dall'8° livello, Paladini e Ranger dal 12° e classi personalizzate con le stesse progressioni vedranno cambiare gli incantesimi al giorno. Per i Bardi cambiano anche quelli conosciuti, dal 7°.

## Capabilities

### New Capabilities

- `class-selection`: si aggiungono le scelte dei privilegi di 1° livello. La capability nasce con il change `class-selector`.

### Modified Capabilities

- `spellcasting`: valori corretti delle progressioni media e ridotta, e trucchetti degli incantatori preparati con progressione media.

## Impact

- `src/data/spellSlots.ts` e `src/data/spellProgressions.ts`: tabelle.
- `src/components/wizard/Step2_Class.tsx`, `src/pages/CharacterWizard.tsx`, `src/utils/characterDraft.ts`: scelte in creazione.
- `src/components/levelup/LevelUpWizard.tsx`: stessa presentazione delle scelte e nessun doppione nello stesso livello.
- Test Vitest per tabelle e scelte.
- Fonte dei valori: le pagine salvate in `docs/`.
- Nessuna modifica al formato dei personaggi salvati: le scelte usano il campo `classFeatureChoices`, già esistente.
