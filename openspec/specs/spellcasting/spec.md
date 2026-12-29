# spellcasting Specification

## Purpose

Regole comuni della magia di una classe, base o personalizzata: progressione, slot e incantesimi conosciuti, livello dell'incantatore, livello di un incantesimo per la classe.

## Requirements

### Requirement: Spellcasting progressions
A spellcasting class SHALL have a progression (full, up to 9th level; medium, up to 6th; reduced, up to 4th) and a type (prepared or spontaneous). Together they SHALL set the spell slots per day, the spells known for spontaneous casters, and the highest spell level, using the existing tables: full prepared as the wizard, full spontaneous as the sorcerer, medium as the bard, reduced prepared as the paladin. Reduced spontaneous SHALL not be available.

#### Scenario: Built-in classes keep their tables
- **WHEN** a 5th-level wizard, sorcerer, bard and paladin are shown
- **THEN** their slots per day are the same as before this change

#### Scenario: Medium prepared
- **WHEN** a class has a medium progression and prepared spells
- **THEN** it uses the bard slots per day from 1st to 6th level, with no spells known

### Requirement: Caster level
The caster level of a character for a class SHALL be the class level for full and medium progressions, and the class level minus 3 (minimum 0) for the reduced progression. Every place that needs a caster level SHALL use this rule.

#### Scenario: Paladin
- **WHEN** a character is a 7th-level paladin
- **THEN** their paladin caster level is 4

#### Scenario: Wizard
- **WHEN** a character is a 7th-level wizard
- **THEN** their wizard caster level is 7

### Requirement: Spell list and spell level of a class
The spell list of a class SHALL be: for a built-in class, the spells that list the class with a level; for a custom class, the union of the spells of its source list (at the source list's level) and of its additional spells (at the level set for each). When a spell is in both, the additional spell's level SHALL prevail. Spells above the class's highest spell level SHALL not be selectable.

#### Scenario: Union
- **WHEN** a custom class has source list cleric and Palla di Fuoco as an additional spell at 3rd level
- **THEN** its list contains the cleric spells and Palla di Fuoco at 3rd level

#### Scenario: Above the highest level
- **WHEN** a custom class with reduced progression has source list wizard
- **THEN** wizard spells above 4th level are not selectable

### Requirement: Legacy custom spellcasting
A custom class with spellcasting enabled, a source list and no ability, type, tradition or progression SHALL inherit them from the built-in class of its source list. A custom class with spellcasting enabled, no source list and an incomplete configuration SHALL not be shown as a caster.

#### Scenario: Old class with a source list
- **WHEN** a custom class saved before this change has spellcasting enabled and source list sorcerer only
- **THEN** it casts with Charisma, spontaneous, arcane, full progression, like the sorcerer

### Requirement: Medium progression values
A medium caster SHALL gain spell levels 1 to 6 at class levels 1, 4, 7, 10, 13 and 16, with the slots per day and spells known of the rules.

#### Scenario: Bard at 9th level
- **WHEN** a 9th-level bard is shown, before bonus spells
- **THEN** they have 5, 4 and 3 slots of 1st to 3rd level and none of 4th
- **AND** they know 5, 4 and 4 spells of those levels

#### Scenario: Bard at 10th level
- **WHEN** a bard reaches 10th level, before bonus spells
- **THEN** they have 5, 4, 3 and 1 slots of 1st to 4th level

#### Scenario: Highest spell level
- **WHEN** a bard goes from 15th to 16th level
- **THEN** they gain 6th-level spells

### Requirement: Reduced progression values
A reduced caster SHALL gain spell levels 1 to 4 at class levels 4, 7, 10 and 13, with the slots per day of the rules. At the first level of each, only bonus spells SHALL be available.

#### Scenario: Paladin at 12th level
- **WHEN** a 12th-level paladin is shown, before bonus spells
- **THEN** they have 2, 2 and 1 slots of 1st to 3rd level and no 4th-level spells, not even bonus ones

#### Scenario: Paladin at 13th level
- **WHEN** a 13th-level paladin has Charisma 18
- **THEN** they have one 4th-level slot, from the bonus spells

#### Scenario: Ranger at 20th level
- **WHEN** a 20th-level ranger is shown, before bonus spells
- **THEN** they have 4, 4, 3 and 3 slots of 1st to 4th level

### Requirement: Cantrips of medium prepared casters
A medium prepared caster SHALL prepare 3 cantrips or orisons per day at 1st class level, 4 from 2nd to 5th and 5 from 6th.

#### Scenario: Custom medium prepared class
- **WHEN** a custom class with medium progression and prepared spells is at 6th level
- **THEN** it prepares 5 cantrips per day

### Requirement: Prepared spells without slots stay visible
A prepared spell of a level for which the character has no slots SHALL still be listed, in a card for that level marked as having no slots. It SHALL not be usable and SHALL not be removed.

#### Scenario: Paladin at 12th level
- **WHEN** a 12th-level paladin has a 4th-level spell already prepared
- **THEN** the spell is listed under "4° Livello", marked "nessuno slot"

### Requirement: Slot di dominio
Il Chierico SHALL avere uno slot di dominio per ogni livello di incantesimo dal 1° in su che può lanciare, preparabile solo con gli incantesimi di quel livello dei suoi domini.

#### Scenario: 1° livello
- **WHEN** un Chierico con Fuoco e Sole apre gli slot di 1° livello
- **THEN** vede uno slot di dominio oltre agli slot normali, che offre i due incantesimi di dominio di 1° livello

#### Scenario: Trucchetti
- **WHEN** si guardano le orazioni
- **THEN** non c'è slot di dominio

#### Scenario: Incantesimo assente dal catalogo
- **WHEN** un incantesimo di dominio non è nel catalogo dell'app
- **THEN** si può preparare e usare con il solo nome

### Requirement: Incantatori delle nuove classi
Il sistema SHALL gestire gli incantesimi di Alchimista, Convocatore, Fattucchiere, Inquisitore, Magus, Oracolo e Antipaladino secondo le tabelle, la caratteristica e la lista di ciascuna classe.

#### Scenario: Incantesimi al giorno
- **WHEN** si apre la scheda incantesimi di uno di questi personaggi
- **THEN** livelli disponibili e slot corrispondono alla tabella della classe, bonus di caratteristica compresi

### Requirement: Libri e formulari
Il sistema SHALL assegnare alle classi con libro o formulario le voci iniziali e quelle di avanzamento previste dalla classe.

#### Scenario: Alchimista
- **WHEN** si crea un Alchimista
- **THEN** non ha trucchetti, sceglie 2 + modificatore di Intelligenza formule di 1° livello e al level up ne impara 1

#### Scenario: Magus e Fattucchiere
- **WHEN** si crea un Magus o un Fattucchiere
- **THEN** riceve tutti i trucchetti, sceglie 3 + modificatore di Intelligenza incantesimi di 1° livello e al level up ne impara 2

### Requirement: Incantesimi concessi da una scelta
Il sistema SHALL aggiungere agli incantesimi conosciuti quelli concessi da mistero, patrono e cura o infliggi al livello di classe previsto, senza contarli nel limite di quelli conosciuti.

#### Scenario: Cura dell'Oracolo
- **WHEN** un Oracolo che ha scelto cura può lanciare un nuovo livello di incantesimi
- **THEN** l'incantesimo di cura di quel livello compare tra i conosciuti

### Requirement: Fallimento arcano in armatura
Il sistema SHALL segnalare il fallimento arcano solo quando armatura o scudo superano quanto la classe consente di indossare lanciando incantesimi. Gli estratti dell'Alchimista non lo subiscono mai.

#### Scenario: Magus in armatura leggera
- **WHEN** un Magus di 1° livello indossa un'armatura leggera senza scudo
- **THEN** non compare l'avviso

#### Scenario: Mago in armatura
- **WHEN** un Mago indossa un'armatura con probabilità di fallimento
- **THEN** compare l'avviso
