# Proposal

## Why

L'app offre solo le 11 classi base: chi gioca una classe Avanzata o Alternativa deve ricrearla a mano come classe personalizzata. Le pagine delle 13 classi sono in `docs/`, e le tabelle degli incantesimi e le scelte di 1° livello sono state sistemate con `class-rules-foundations`.

## What Changes

- Aggiungere 10 classi Avanzate (Alchimista, Cavaliere, Convocatore, Fattucchiere, Inquisitore, Magus, Morfico, Oracolo, Pistolero, Vigilante) e 3 Alternative (Antipaladino, Ninja, Samurai), con privilegi fino al 20° livello, competenze, incantesimi e trafiletto.
- Chiedere le scelte delle nuove classi in creazione e al level up (ordine, mistero, patrono, fatture, scoperte, segreti, doti, trucchi, crudeltà), con una riga di spiegazione per opzione.
- Applicare gli effetti che dipendono da una scelta: BAB pieno del Vendicatore, abilità di classe di ordine e mistero, incantesimi concessi da mistero, patrono e cura/infliggi dell'Oracolo.
- Gestire le differenze negli incantesimi: l'Alchimista non ha trucchetti e conosce meno formule; Magus e Convocatore lanciano in armatura leggera senza fallimento arcano.
- Aggiungere al catalogo Pistola, Moschetto e Trombone, necessari al Pistolero.
- Impedire il multiclasse tra una classe alternativa e la sua classe d'origine: Antipaladino e Paladino, Ninja e Ladro, Samurai e Cavaliere.
- Non far scegliere di nuovo, a un livello successivo, un'opzione già presa. Vale anche per le classi base.
- Il Bardo non riceve più l'avviso di fallimento arcano con armatura leggera e scudo.

Fuori da questo change:

- Schede per eidolon, compagni animali, cavalcature e famigli: restano descrizioni, e per l'eidolon si sceglie solo la forma base.
- Archetipi, e classi Ibride, Occulte e Rivisitate.
- Automazione di bombe, grinta, giudizio, forme del Morfico e inceppamento delle armi da fuoco.

## Capabilities

### New Capabilities

- `builtin-classes`: quali classi incorporate offre l'app, con quali dati e quali vincoli.

### Modified Capabilities

- `class-file-structure`: non più solo 11 classi.
- `class-selection`: scelte ai livelli successivi, scelte dipendenti ed effetti delle scelte. La capability nasce con il change `class-selector`.
- `spellcasting`: incantatori nuovi, formulario, incantesimi concessi e fallimento arcano.

## Impact

- `src/data/classes/`: 13 file nuovi e indice.
- `src/types/index.ts`, `src/utils/classChoices.ts`, `src/utils/derivedStats.ts`, `src/utils/prerequisiteChecker.ts`.
- Creazione, level up, scheda incantesimi e catalogo oggetti.
- Formato dei personaggi salvati invariato.
- Si archivia dopo `class-selector` e `class-rules-foundations`.
- **Servono altre pagine in `docs/`**, salvate a mano: `Alchimista/Scoperte`, `Fattucchiere/Patroni`, `Inquisitore/Inquisizioni`, `Magus/Segreti`, `Morfico/Aspetti`, `Oracolo/Misteri`, `Vigilante/Doti_Sociali`, `Vigilante/Doti_da_Vigilante`, `Armi_da_Fuoco`. Cavaliere, Samurai, Antipaladino, Ninja e Convocatore non ne hanno bisogno.
