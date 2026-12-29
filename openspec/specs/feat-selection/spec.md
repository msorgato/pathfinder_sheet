# feat-selection Specification

## Purpose

Scelta dei talenti da un catalogo molto lungo: tipologie collassabili, ricerca e stato di disponibilità, uguali in creazione del personaggio e al passaggio di livello.

## Requirements

### Requirement: Same feat selection everywhere
The choice of a feat SHALL work the same way in character creation, in the feat gained by level and in the bonus combat feat of a class. The bonus combat feat SHALL offer only combat feats, whatever their subtype.

#### Scenario: Level-up feat
- **WHEN** a character reaches 3rd level and gets to the feat step
- **THEN** feats are grouped, searchable and marked by availability as in character creation

#### Scenario: Bonus combat feat
- **WHEN** a fighter gains a bonus combat feat
- **THEN** only combat feats are offered, in the sections Combattimento, Stile, Critico, Squadra and the other combat subtypes

### Requirement: Feats grouped by type
Feats SHALL be grouped in sections by subtype or, without one, by type, so each feat appears once. The order SHALL be: Combattimento, Stile, Critico, Squadra, Generali, Metamagia, Creazione Oggetto, Incanalare Energia, Grinta, Eleganza, Occhiata, Eroici, Allineamento, Mostruosi, Trama, Mitici. A section with no feats to offer SHALL NOT be shown. Feats already owned and not repeatable SHALL NOT be listed.

#### Scenario: Feat with a subtype
- **WHEN** a feat is of type Combattimento with subtype Stile
- **THEN** it is listed in the Stile section and not in Combattimento

#### Scenario: Empty type
- **WHEN** the feats to offer include no item creation feat
- **THEN** the Creazione Oggetto section is not shown

#### Scenario: Owned feat
- **WHEN** the character already has Schivare
- **THEN** Schivare is not listed

### Requirement: Collapsible sections
Each section SHALL open and close by activating its header, independently of the others, and SHALL be closed at first. When a single section is offered, it SHALL be open at first. Headers SHALL be operable by keyboard and expose whether the section is open.

#### Scenario: First view
- **WHEN** the user reaches the feat step in character creation
- **THEN** all sections are closed and only their headers are visible

#### Scenario: Open a section
- **WHEN** the user activates the Metamagia header
- **THEN** the metamagic feats are shown and the other sections stay closed

#### Scenario: Single section
- **WHEN** all the feats to offer belong to Metamagia
- **THEN** the Metamagia section is already open

### Requirement: Section counts
Each section header SHALL show how many of its feats can be chosen and how many it holds. During a search the counts SHALL refer to the matching feats.

#### Scenario: Counts
- **WHEN** a section holds 44 feats, 4 of which are not available to the character
- **THEN** its header shows 40 available out of 44

### Requirement: Order and gradual display
Inside a section, feats that can be chosen SHALL come first, followed by the unavailable ones, each group in alphabetical order. An open section SHALL show at most 50 feats at first and SHALL let the user show more.

#### Scenario: Order
- **WHEN** a section holds Affondo (unavailable), Schivare and Allerta (both available)
- **THEN** the order is Allerta, Schivare, Affondo

#### Scenario: Long section
- **WHEN** the user opens a section with 500 feats
- **THEN** 50 feats are shown, with a command to show more that says how many are left

### Requirement: Search across types
A search field SHALL filter the feats of all sections by name, original English name or benefit, ignoring case and accents. While searching, sections with matches SHALL open and sections without matches SHALL be hidden. Clearing the search SHALL restore the sections as they were.

#### Scenario: Match in two types
- **WHEN** all sections are closed and the user searches a word found in a combat feat and in a general feat
- **THEN** Combattimento and Generali are shown open with only the matching feats, and the other sections are hidden

#### Scenario: Accents and case
- **WHEN** the user searches "volonta"
- **THEN** "Volontà di Ferro Migliorata" is found

#### Scenario: English name
- **WHEN** the user searches "power attack"
- **THEN** "Attacco Poderoso" is found

#### Scenario: Search cleared
- **WHEN** the user had only Metamagia open, searches and then clears the search
- **THEN** only Metamagia is open again

#### Scenario: No match
- **WHEN** no feat matches the search
- **THEN** a message says that no feat was found

### Requirement: Unavailable feats
A feat with an unmet prerequisite SHALL be shown as unavailable: visibly muted, with a "Non disponibile" label and the list of the prerequisites that are missing. It SHALL NOT be selectable. The state SHALL NOT be conveyed by colour alone, and its text SHALL stay legible in every theme.

#### Scenario: Missing prerequisites
- **WHEN** a character with Forza 12 and base attack bonus +1 sees a feat that requires Forza 13 and base attack bonus +1
- **THEN** the feat is labelled "Non disponibile" and lists only Forza 13 as missing

#### Scenario: Selection attempt
- **WHEN** the user clicks an unavailable feat or activates it by keyboard
- **THEN** nothing is selected

### Requirement: Filter by availability
The user SHALL be able to hide unavailable feats with a "Solo disponibili" filter, off at first. It SHALL combine with the search. When the filter hides every match, the message SHALL say how many unavailable feats are hidden.

#### Scenario: Filter on
- **WHEN** the user turns on "Solo disponibili"
- **THEN** no unavailable feat is listed, and sections left without feats are hidden

#### Scenario: Only unavailable matches
- **WHEN** the filter is on and the search matches 3 feats, all unavailable
- **THEN** the message says that 3 unavailable feats are hidden

### Requirement: Prerequisites to verify
A feat with no unmet prerequisite, but with some that the app cannot check, SHALL be selectable and SHALL list them as "Da verificare". It SHALL count as available for order, counts and filter.

#### Scenario: Class feature the app cannot check
- **WHEN** a feat requires "privilegio di classe Ira" and the character meets its other prerequisites
- **THEN** the feat can be selected and shows "Da verificare: privilegio di classe Ira"

#### Scenario: Mythic feat
- **WHEN** a character with Schivare sees "Schivare (Mitico)", whose only prerequisite is Schivare
- **THEN** the feat can be selected and shows "Da verificare: personaggio mitico"

#### Scenario: Unmet and unverifiable together
- **WHEN** a feat requires Forza 15 and "privilegio di classe Ira", and the character has Forza 12
- **THEN** the feat is unavailable, with Forza 15 as missing

### Requirement: Selected feats stay visible
The selected feats SHALL be shown above the sections, whatever the search, the filter and the open sections. In character creation they SHALL be removable from there. When the number of feats to choose is reached, the other feats SHALL NOT be selectable but SHALL NOT be labelled "Non disponibile" for this reason.

#### Scenario: Selection and search
- **WHEN** the user selects Schivare and then searches another feat
- **THEN** Schivare is still shown as selected

#### Scenario: All feats chosen
- **WHEN** a non-human character has chosen their only 1st-level feat
- **THEN** the other feats cannot be selected until the chosen one is removed, and keep their own availability state

### Requirement: Selection no longer valid
When a selected feat stops meeting its prerequisites, or becomes a duplicate, because of another choice, the selection SHALL keep it, mark it with the reason and prevent moving forward until it is changed.

#### Scenario: Prerequisite feat removed
- **WHEN** a human character has chosen Schivare and a feat that requires Schivare, and removes Schivare
- **THEN** the remaining feat is marked as missing Schivare and the user cannot go to the next step

#### Scenario: Abilities changed
- **WHEN** the user goes back, lowers Forza from 13 to 12 and returns with a selected feat that requires Forza 13
- **THEN** the feat is marked as missing Forza 13 and the user cannot go to the next step

### Requirement: A blocked wizard step says why
While a step of character creation or level-up cannot be left, the wizard SHALL show next to the navigation what is still missing or wrong, and the command to go on SHALL look disabled.

In character creation every skill rank and every feat to choose SHALL be assigned before going on, as at level-up.

#### Scenario: Feat still to choose
- **WHEN** a human character in creation has chosen only one of the two feats
- **THEN** a message asks for one more feat and "Avanti" is disabled

#### Scenario: Character details missing
- **WHEN** the last step of character creation has no name
- **THEN** a message asks for the name of the character

#### Scenario: Skill ranks left
- **WHEN** the user has 2 skill ranks still to assign
- **THEN** a message asks to assign 2 more ranks and "Avanti" looks disabled

#### Scenario: Step completed
- **WHEN** the user completes what the step asks
- **THEN** the message disappears and "Avanti" is enabled

#### Scenario: Selection no longer valid
- **WHEN** the chosen level feat loses a prerequisite
- **THEN** the message names the feat and what is missing

### Requirement: Bonus combat feat in character creation
When the class grants a bonus combat feat at 1st level, character creation SHALL ask for it besides the other feats. Prerequisites of each choice SHALL count the other choices, and the bonus feat SHALL be dropped if the class changes to one that does not grant it.

#### Scenario: Human fighter
- **WHEN** a human fighter reaches the feat step
- **THEN** three feats are to be chosen, one of them among combat feats

#### Scenario: Class changed
- **WHEN** the user chooses a bonus feat, then changes class to rogue
- **THEN** the saved character does not have the bonus feat

### Requirement: No skill rank beyond the available ones
In character creation, with no ranks left, no further skill SHALL be selectable, trained-only skills included.

#### Scenario: Ranks exhausted
- **WHEN** all ranks are assigned
- **THEN** only the already selected skills can be toggled
