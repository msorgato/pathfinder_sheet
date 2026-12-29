# Spec Delta

## Purpose

Scelta della classe di un personaggio, in creazione e al passaggio di livello: tipologie, descrizione di ogni classe e selezione.

## ADDED Requirements

### Requirement: Class choices at 1st level
Character creation SHALL ask, in the class step, for every choice the class grants at 1st level, except bonus combat feats, which are chosen with the other feats. The choices SHALL be saved with the character as those made at level-up.

#### Scenario: Cleric
- **WHEN** the user creates a cleric and chooses two domains
- **THEN** both domains are saved with the character

#### Scenario: Class with no choices
- **WHEN** the user selects the rogue
- **THEN** no choice is asked and the user can go on

#### Scenario: Fighter
- **WHEN** the user selects the fighter
- **THEN** the class step asks for nothing, and the bonus feat is asked in the feat step

### Requirement: Missing class choices block creation
While a 1st-level class choice is missing, the class step SHALL say which one and "Avanti" SHALL be disabled.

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
