# Design

## Context

I domini sono due privilegi («Dominio (1°)» e «Dominio (2°)») con una lista di nomi in `cleric.ts`, salvati in `classFeatureChoices`. La divinità è un testo libero in `Character.deity`, chiesto all'ultimo passo. `CLERIC_SLOTS` non comprende lo slot di dominio.

## Goals / Non-Goals

**Goals:**

- Dati di domini e divinità riutilizzabili da Inquisitore e Druido.
- Un passo adatto anche ad altre scelte corpose di 1° livello.

**Non-Goals:**

- Spostare nel nuovo passo le scelte delle altre classi: si valuterà con `import-advanced-classes`.

## Decisions

1. **Dati separati dalla classe**: `src/data/domains.ts` (poteri con livello, nove incantesimi) e `src/data/deities.ts` (allineamento, domini, arma preferita). Entrambi ricavati con uno script dalle pagine salvate.
2. **Formato salvato invariato**: restano i nomi «Dominio (1°)/(2°)» e la divinità in `deity`. «Animali» e «Nobile» si leggono come «Animale» e «Nobiltà».
3. **Passo condizionale**: un privilegio dichiara `step: 'classChoices'`; la creazione mostra il passo se la classe ne ha, e il totale dei passi si adegua.
4. **Scheda del dominio**: la selezione resta a due scelte; ogni voce ha un comando «Dettagli» distinto dalla selezione.
5. **Slot di dominio come incantesimo preparato** con `domain: true`, uno per livello. Uso e recupero seguono quelli dei preparati. *Scartato:* aumentare di 1 il totale degli slot, che permetterebbe di metterci qualsiasi incantesimo.
6. **Incantesimi per id** di `spells.json`; quelli mancanti restano con il solo nome. Un test elenca i nomi non risolti.

7. **Abilità e talenti dei domini dichiarati nei dati** (`classSkills`, `bonusFeats` con livello). Si calcolano dalle scelte, senza salvarli: cambiando dominio non restano residui.

## Risks / Trade-offs

- [Le pagine dei domini possono avere strutture diverse] → lo script segnala i domini senza nove incantesimi o senza poteri; si correggono a mano.
- [Il passo aggiuntivo cambia la numerazione della creazione] → test di navigazione avanti e indietro.
- [Armi preferite assenti dal catalogo, come il colpo senz'armi] → l'arma resta da indicare a mano.
