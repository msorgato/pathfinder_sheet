# Spec Delta

## MODIFIED Requirements

### Requirement: Spellcasting progressions
A spellcasting class SHALL have a progression (full, up to 9th level; medium, up to 6th; reduced, up to 4th) and a type (prepared or spontaneous). Together they SHALL set the spell slots per day, the spells known for spontaneous casters, and the highest spell level, using the existing tables: full prepared as the wizard, full spontaneous as the sorcerer, medium as the bard, reduced prepared as the paladin. Reduced spontaneous SHALL not be available.

#### Scenario: Built-in classes keep their tables
- **WHEN** a 5th-level wizard, sorcerer, bard and paladin are shown
- **THEN** their slots per day are the same as before this change

#### Scenario: Medium prepared
- **WHEN** a class has a medium progression and prepared spells
- **THEN** it uses the bard slots per day from 1st to 6th level, with no spells known

## ADDED Requirements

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
