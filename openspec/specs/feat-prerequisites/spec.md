# feat-prerequisites Specification

## Purpose

Regole con cui si verificano i prerequisiti dei talenti, in particolare quali punteggi di caratteristica contano.

## Requirements

### Requirement: Base ability scores for prerequisites
Ability score prerequisites of feats SHALL be checked against the base scores only: the starting score plus racial modifiers, level increases and age modifiers. Bonuses from items, effects and conditions, ability damage and ability drain SHALL NOT count.

#### Scenario: Magic belt
- **WHEN** a character with Forza 12 wears a Cintura della Forza del Gigante +2 and checks a feat requiring Forza 13
- **THEN** the prerequisite is not met

#### Scenario: Level increase
- **WHEN** a character with Forza 12 takes +1 Forza at 4th level and checks a feat requiring Forza 13
- **THEN** the prerequisite is met

#### Scenario: Ability damage
- **WHEN** a character with Destrezza 15 has 4 points of Destrezza damage and checks a feat requiring Destrezza 15
- **THEN** the prerequisite is met

### Requirement: Unverifiable prerequisites are reported
A prerequisite the app cannot evaluate, such as a class feature, a race it does not know or a feat missing from the database, SHALL be reported as to be verified and SHALL NOT make the feat unavailable. Among alternatives joined by "o", one that is met satisfies the prerequisite; if none is met and at least one cannot be evaluated, the whole prerequisite is to be verified. A placeholder such as "-" SHALL count as no prerequisite.

#### Scenario: Unknown race
- **WHEN** a human character checks a feat that requires "Drow"
- **THEN** the feat is not blocked and "Drow" is reported as to be verified

#### Scenario: Feat missing from the database
- **WHEN** a feat requires a feat whose name is not in the database
- **THEN** that prerequisite is reported as to be verified

#### Scenario: Alternative met
- **WHEN** a half-orc checks a feat that requires "Orco o Mezzorco"
- **THEN** the prerequisite is met and nothing is to be verified

#### Scenario: Placeholder
- **WHEN** the prerequisites of a feat are "-"
- **THEN** the feat has no prerequisites, and nothing is to be verified

### Requirement: Mythic feats need verification
A mythic feat SHALL always report "personaggio mitico" as to be verified, because the app does not track mythic tiers. Its other prerequisites SHALL be checked as for any feat.

#### Scenario: Mythic feat without its base feat
- **WHEN** a character without Schivare checks "Schivare (Mitico)"
- **THEN** the feat is not available, with Schivare missing

### Requirement: Prerequisites in character creation
In character creation, prerequisites SHALL be checked against the character being created: race, 1st-level class, ability scores with racial modifiers, skill ranks assigned and the other feats already selected.

#### Scenario: Racial modifier
- **WHEN** a character with a starting Destrezza of 13 and a +2 racial modifier checks a feat that requires Destrezza 15
- **THEN** the prerequisite is met

#### Scenario: Feat chosen in the same step
- **WHEN** a human character has selected Schivare and checks a feat that requires only Schivare
- **THEN** the prerequisite is met

### Requirement: Prerequisites at level-up
At level-up, prerequisites SHALL be checked against the character as it will be after the level: the new class level and base attack bonus, the ranks and ability increase assigned in this level, and the other feats chosen in earlier choices of this level. The ability increase SHALL be chosen before the feats.

#### Scenario: Base attack bonus of the new level
- **WHEN** a 5th-level fighter gains the 6th level and checks a feat that requires base attack bonus +6
- **THEN** the prerequisite is met

#### Scenario: Ability increase of the same level
- **WHEN** a fighter with Forza 12 reaches 4th level, assigns the increase to Forza and checks a bonus feat that requires Forza 13
- **THEN** the prerequisite is met

#### Scenario: Ranks of the same level
- **WHEN** a character with 4 ranks in Acrobazia assigns a 5th rank at this level and checks a feat that requires Acrobazia 5 gradi
- **THEN** the prerequisite is met
