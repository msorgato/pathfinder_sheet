# Spec Delta

## Purpose

Scelta della classe di un personaggio, in creazione e al passaggio di livello: tipologie, descrizione di ogni classe e selezione.

## ADDED Requirements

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
