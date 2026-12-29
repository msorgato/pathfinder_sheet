# Spec Delta

## ADDED Requirements

### Requirement: Built-in feats match the reference database
The built-in feats SHALL include every feat of the reference feat database (Golarion Insider, Database Talenti), with its name, prerequisites, benefit, type and original English name. Evident typing or markup errors of the reference SHALL be corrected instead of copied.

#### Scenario: Core feats
- **WHEN** the built-in feats are loaded
- **THEN** they include Attacco Poderoso (Forza 13, Bonus di Attacco Base +1), Mobilità (Schivare), Iniziativa Migliorata and Scrivere Pergamene

#### Scenario: Renamed feat
- **WHEN** a feat was stored as "Pilota Attento" and the reference calls it "Volatore Prudente"
- **THEN** the built-in feat is named "Volatore Prudente"

#### Scenario: Error in the reference
- **WHEN** the reference writes a prerequisite as "Bonus di Attacco Base 9"
- **THEN** the built-in feat has "Bonus di Attacco Base +9"

### Requirement: Feat ids are stable
Updating the built-in feats SHALL NOT remove or change the id of a feat already published, even when its name changes or the reference no longer lists it. Two different feats SHALL NOT share an id or a name.

#### Scenario: Character with a renamed feat
- **WHEN** a character saved before the update has the feat "Pilota Attento"
- **THEN** the sheet shows it as "Volatore Prudente", without changes to the saved character

#### Scenario: Feat no longer in the reference
- **WHEN** the reference no longer lists "Innominato"
- **THEN** the feat is still available

#### Scenario: Homonyms in the reference
- **WHEN** the reference has two different feats called "Incanalare Forza"
- **THEN** both are available, with distinct ids and names

### Requirement: Feat type and subtype
Each feat SHALL have a type and, when the reference gives two, a subtype. A combat feat with a subtype, such as style, critical or teamwork, SHALL still count as a combat feat. Types SHALL be shown in Italian. Custom feats saved without a subtype SHALL remain valid.

#### Scenario: Combat teamwork feat
- **WHEN** a fighter chooses a bonus combat feat
- **THEN** Muro di Scudi, a combat and teamwork feat, is among those considered

#### Scenario: Italian labels
- **WHEN** a character has a combat style feat
- **THEN** the sheet shows its type as "Combattimento, Stile"
