# Design

## Context

`ClassDefinition` descrive bene dati di classe, privilegi e scelte fisse (`choices` come lista di nomi). Non copre: spiegazioni delle opzioni, opzioni che dipendono da un'altra scelta, effetti di una scelta, incantesimi concessi, differenze nel libro degli incantesimi. Lo Stato salvato ha già `classFeatureChoices` (nome del privilegio → opzione).

## Goals / Non-Goals

**Goals:**

- Estendere il modello in modo dichiarativo: le regole stanno nei file di classe, non in `if` sugli id.
- Poter implementare le classi a gruppi, secondo le pagine disponibili.

**Non-Goals:**

- Prerequisiti fra opzioni diversi dal livello di classe e dalla scelta da cui dipendono: restano nel testo dell'opzione.
- Privilegi che vincolano l'allineamento o la divinità.

## Decisions

1. **Opzioni come oggetti.** Accanto a `choices` un campo facoltativo `options: ClassOption[]` con `name`, `description`, `repeatable`, `bab`, `classSkills`, `grantedSpells`. `choices` resta per le classi base. Scartato: una mappa nome → descrizione, perché gli effetti richiederebbero altre mappe parallele.
2. **Opzioni dipendenti.** `ClassFeature.optionsFrom` indica il privilegio da cui dipende; le opzioni sono raggruppate per il valore scelto lì. Serve a rivelazioni, e a doti del Vigilante legate alla specializzazione.
3. **Effetti derivati, non salvati.** BAB, abilità di classe e incantesimi concessi si calcolano da `classFeatureChoices` in un solo punto (`utils/classChoices.ts`). Nessuna migrazione, e cambiando una scelta non restano residui.
4. **Incantesimi concessi per nome.** I file di classe elencano gli id di `spells.json`. Un test verifica che ogni id esista. Gli incantesimi non presenti nel catalogo si citano nel testo dell'opzione.
5. **Libro e formulario in configurazione.** `spellcasting.spellbook = { startingFirstLevel, perLevelUp, cantrips }` al posto delle costanti 3 e 2 di creazione e level up.
6. **Alchimista senza trucchetti.** Tabella slot propria, derivata da quella media azzerando il livello 0.
7. **Fallimento arcano.** `spellcasting.armorAllowance` indica il tipo di armatura e lo scudo consentiti, con il livello da cui vale. Assente = avviso come oggi.
8. **Cavaliere e Samurai.** Gli ordini sono definiti una volta sola e usati da entrambi; il Samurai aggiunge Ordine del Samurai e Ronin.
9. **Armi da fuoco.** Tre voci nel catalogo con il gruppo di competenza `firearm`. L'attacco di contatto e l'inceppamento restano testo.
10. **Testi.** Trafiletti e nomi come nelle pagine salvate; le spiegazioni delle opzioni sono riassunte in una o due frasi, per contenere il peso dell'app.

## Risks / Trade-offs

- [Dimensione del bundle: 13 classi con molte opzioni] → misurare la build prima e dopo; se il chunk principale cresce troppo, caricare le opzioni su richiesta.
- [Errori di trascrizione su tabelle lunghe] → estrarre le tabelle dalle pagine con uno script e confrontarle nei test.
- [Pagine mancanti] → le classi che non ne dipendono si implementano subito; una classe entra nell'indice solo quando è completa.
- [Bonus numerici di ordini, maledizioni e doti non applicati] → sono nel testo dell'opzione; si possono aggiungere come modificatori in un change successivo.
- [Personaggi con una coppia vietata creata con classi personalizzate] → il blocco vale solo per le classi incorporate.
