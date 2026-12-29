# class-selection Specification

## Purpose

Scelta della classe di un personaggio, in creazione e al passaggio di livello: tipologie, descrizione di ogni classe e selezione.

## Requirements

### Requirement: Same class selection everywhere
Character creation and level-up SHALL offer classes with the same selector, with the same groups and descriptions. At level-up the classes the character already has SHALL come first, with their current and next level, and SHALL not be repeated among the new ones.

#### Scenario: Creation
- **WHEN** the user reaches the class step of character creation
- **THEN** all built-in and published custom classes can be chosen

#### Scenario: Level-up of a multiclass character
- **WHEN** a fighter 3 / rogue 1 levels up
- **THEN** fighter (3 → 4) and rogue (1 → 2) come first, and neither appears among the new classes

### Requirement: Classes grouped by type
New classes SHALL be grouped in the sections Base, Avanzate, Alternative, Ibride, Occulte, Rivisitate and Personalizzate, in this order, sorted by name inside each section. A section with no classes SHALL not be shown.

#### Scenario: Only base classes
- **WHEN** the application has only base classes and no custom class is published
- **THEN** only the section "Base" is shown

#### Scenario: Custom class published
- **WHEN** a custom class is published
- **THEN** it appears in the section "Personalizzate"

### Requirement: Collapsible class sections
Each section SHALL open and close independently and show how many classes it contains. On entry, the section of the selected class SHALL be open; when no class listed in the sections is selected, "Base" SHALL be open in creation and every section SHALL be closed at level-up.

#### Scenario: Going back to the class step
- **WHEN** the user has chosen a custom class and goes back to the class step
- **THEN** the section "Personalizzate" is open and the class is shown as selected

#### Scenario: Level-up in the current class
- **WHEN** a single-class character opens the level-up
- **THEN** their class is selected and the sections of the new classes are closed

### Requirement: Class description
When a class is selected, its detail box SHALL show its introduction and, when available, its role, in full. A class with no extended introduction SHALL show its short description; a class with no text at all SHALL show none. The selector itself SHALL contain no descriptions.

#### Scenario: Reading a description
- **WHEN** the user selects the wizard
- **THEN** the detail box shows the introduction and the role of the wizard

#### Scenario: Level-up
- **WHEN** the user selects a class in the level-up
- **THEN** a detail box under the selector shows its description

#### Scenario: Custom class
- **WHEN** the user selects a custom class
- **THEN** the description written by the administrator is shown

#### Scenario: Custom class without description
- **WHEN** the selected custom class has an empty description
- **THEN** no description is shown

### Requirement: Accessible selection
Selection and expanded state of the sections SHALL be exposed to assistive technologies and be usable with the keyboard. Opening or closing a section SHALL not change the selected class.

#### Scenario: Keyboard
- **WHEN** the user moves with the Tab key through the selector
- **THEN** each class is one command that reports whether it is selected

### Requirement: Class choices at 1st level
Character creation SHALL ask for every choice the class grants at 1st level, except bonus combat feats, which are chosen with the other feats. Deity and domains SHALL be asked in a separate step "Scelte di classe" that follows the class step; the other choices SHALL be asked in the class step. The choices SHALL be saved with the character as those made at level-up.

#### Scenario: Cleric
- **WHEN** the user creates a cleric and chooses two domains in the step "Scelte di classe"
- **THEN** both domains are saved with the character

#### Scenario: Class with no choices
- **WHEN** the user selects the rogue
- **THEN** no choice is asked, the step "Scelte di classe" is not shown and the user can go on

#### Scenario: Fighter
- **WHEN** the user selects the fighter
- **THEN** the class step asks for nothing, and the bonus feat is asked in the feat step

#### Scenario: First cleric level at level-up
- **WHEN** a fighter takes a first level of cleric
- **THEN** the level-up asks for deity and domains in the same step "Scelte di classe"

### Requirement: Missing class choices block creation
While a 1st-level class choice is missing, the step that asks for it (the class step, or "Scelte di classe" for deity and domains) SHALL say which one and "Avanti" SHALL be disabled.

#### Scenario: One domain missing
- **WHEN** the user has chosen only one domain
- **THEN** a message asks for one more domain and "Avanti" is disabled

### Requirement: Choices follow the class
Choices of a class that is no longer selected SHALL not be saved. Going back to the class step without changing class SHALL keep them.

#### Scenario: Class changed
- **WHEN** the user chooses an arcane school, then changes class to fighter
- **THEN** the saved character has no arcane school

#### Scenario: Going back
- **WHEN** the user returns to the class step from a later one
- **THEN** the choices already made are shown

### Requirement: Choices from the same list are made together
When a level grants several choices from the same options, such as the two domains, they SHALL be asked in a single list that says how many to pick and how many are picked, in creation and at level-up. The same option SHALL not be picked twice.

#### Scenario: Two domains
- **WHEN** the user creates a cleric
- **THEN** one list of domains asks to pick two, and no "first" or "second" domain is shown

#### Scenario: Changing a domain
- **WHEN** two domains are picked and the user presses one of them
- **THEN** it is removed and another can be picked

#### Scenario: Later level
- **WHEN** a barbarian chooses a rage power at 4th level
- **THEN** the powers chosen at earlier levels are still selectable, as before this change

### Requirement: Scelte delle classi Avanzate e Alternative
Il sistema SHALL chiedere le scelte dei privilegi al livello in cui la classe le concede, in creazione e al level up, e non SHALL lasciar proseguire se ne manca una.

#### Scenario: Scelte di 1° livello
- **WHEN** l'utente crea un Oracolo
- **THEN** deve scegliere mistero, maledizione, cura o infliggi e una rivelazione prima di proseguire

#### Scenario: Scelta a un livello successivo
- **WHEN** un Alchimista sale al 2° livello
- **THEN** il level up chiede una scoperta

### Requirement: Spiegazione delle opzioni
Il sistema SHALL mostrare accanto a ogni opzione delle nuove classi una breve spiegazione.

#### Scenario: Scelta dell'ordine
- **WHEN** l'utente sceglie l'ordine di un Cavaliere
- **THEN** ogni ordine mostra cosa concede

### Requirement: Opzioni disponibili
Il sistema SHALL offrire solo le opzioni consentite dal livello di classe e dalle scelte precedenti, ed escludere quelle già prese, salvo quelle ripetibili.

#### Scenario: Rivelazioni del mistero
- **WHEN** l'utente ha scelto il Mistero della Fiamma
- **THEN** le rivelazioni offerte sono quelle di quel mistero

#### Scenario: Livello minimo
- **WHEN** un Fattucchiere è sotto il 10° livello
- **THEN** le fatture maggiori non sono offerte

#### Scenario: Opzione già presa
- **WHEN** un personaggio ha già un talento o una scoperta non ripetibile
- **THEN** a un livello successivo quell'opzione non è selezionabile

### Requirement: Effetti delle scelte
Il sistema SHALL applicare alle statistiche gli effetti numerici di BAB e abilità di classe determinati da una scelta.

#### Scenario: Vendicatore
- **WHEN** un Vigilante sceglie la specializzazione Vendicatore
- **THEN** il suo BAB da Vigilante è pari al livello da Vigilante

#### Scenario: Abilità di un ordine
- **WHEN** un ordine aggiunge un'abilità di classe
- **THEN** quell'abilità riceve il bonus di classe con almeno un grado
