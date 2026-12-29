# concentration-checks Specification

## Purpose

Consultazione a richiesta per le prove di Concentrazione degli incantatori: il bonus per ogni classe che lancia incantesimi, il tiro rapido della prova e la tabella di riferimento delle CD, così da risolvere le distrazioni durante il lancio senza calcoli a mano.

## Requirements

### Requirement: Concentration bonus of a caster class
For each class of the character that casts spells, the system SHALL compute a concentration bonus equal to the caster level for that class plus the effective modifier of the class's casting ability, the ability that grants its bonus spells. Ability damage and drain SHALL count through the effective modifier. A custom class SHALL use its configured or inherited casting ability.

#### Scenario: Wizard
- **WHEN** a character is a 5th-level wizard with Intelligence 18
- **THEN** their wizard concentration bonus is +9 (5 caster level + 4 Intelligence)

#### Scenario: Paladin with reduced progression
- **WHEN** a character is a 7th-level paladin with Charisma 14
- **THEN** their paladin concentration bonus is +6 (4 caster level + 2 Charisma)

#### Scenario: Custom class inheriting its ability
- **WHEN** a 3rd-level custom class has source list cleric and no ability of its own, and the character has Wisdom 16
- **THEN** its concentration bonus is +6 (3 caster level + 3 Wisdom)

#### Scenario: Ability damage
- **WHEN** a 5th-level sorcerer with Charisma 16 takes 4 points of Charisma damage
- **THEN** their sorcerer concentration bonus drops from +8 to +6

#### Scenario: Multiclass caster
- **WHEN** a character is a 4th-level cleric with Wisdom 14 and a 2nd-level wizard with Intelligence 16
- **THEN** their cleric concentration bonus is +6 and their wizard concentration bonus is +5

### Requirement: Negative levels reduce the concentration bonus
Each negative level, temporary or permanent, SHALL reduce every concentration bonus of the character by 1, consistently with the reduction of the effective caster level.

#### Scenario: Two negative levels
- **WHEN** a 5th-level wizard with Intelligence 18 has 2 negative levels
- **THEN** their wizard concentration bonus is +7

### Requirement: Concentration consultation on request
The spells panel SHALL offer one "Concentrazione" command that opens the concentration consultation for the selected caster class. Until the user opens it, the sheet SHALL NOT show the concentration bonus, the roll or the DCs. The user SHALL be able to close it at any time. A character with no caster class SHALL NOT have the command.

#### Scenario: Not requested
- **WHEN** the owner of a wizard opens the spells panel
- **THEN** only the "Concentrazione" command is visible, with no concentration bonus and no DC

#### Scenario: Opened on request
- **WHEN** the owner activates the "Concentrazione" command
- **THEN** the consultation opens with the concentration bonus, the roll and the DC reference

#### Scenario: Closed
- **WHEN** the user closes the consultation
- **THEN** the spells panel is back as before, and no concentration information stays visible

#### Scenario: Fresh consultation
- **WHEN** the user reopens the consultation after choosing a spell level and entering damage
- **THEN** the spell level is back to its initial value and the damage field is empty

#### Scenario: No caster class
- **WHEN** a character is only a fighter
- **THEN** the "Concentrazione" command is not offered

### Requirement: Concentration command is marked as informative
The "Concentrazione" command SHALL carry a round "i" information badge next to its label, so it reads as a support tool and not as an action on the character. Badge and label SHALL be a single control. Assistive technologies SHALL announce the label and that it opens information, not the letter "i".

#### Scenario: Badge visible
- **WHEN** the owner of a caster opens the spells panel in any theme
- **THEN** the "Concentrazione" command shows the "i" badge next to its label, legible against the panel

#### Scenario: Activating the badge
- **WHEN** the user clicks or taps the badge
- **THEN** the consultation opens, as when activating the label

#### Scenario: Screen reader
- **WHEN** a screen reader reaches the command
- **THEN** it announces "Concentrazione: informazioni sulla prova", without reading the badge separately

### Requirement: Concentration bonus is shown with its breakdown
The consultation SHALL show the concentration bonus of the caster class selected in the spells panel, with its breakdown: caster level, casting ability modifier and, when present, the negative level penalty.

#### Scenario: Multiclass caster consults the selected class
- **WHEN** a cleric/wizard selects the wizard class in the spells panel and opens the consultation
- **THEN** it shows the wizard concentration bonus with the Intelligence modifier in its breakdown

### Requirement: Quick concentration roll
When the sheet offers quick rolls, the consultation SHALL let the user roll 1d20 plus the concentration bonus with the sheet's dice roller. The roll SHALL be labelled as a concentration check of the class and list the bonus components. Rolling SHALL close the consultation so the result is visible, and SHALL NOT change slots, prepared spells or any other character data.

#### Scenario: Roll from the consultation
- **WHEN** the owner of a 5th-level wizard with Intelligence 18 rolls from the consultation
- **THEN** the consultation closes and the dice roller rolls 1d20 + 9, labelled as a wizard concentration check, with parts caster level 5 and Intelligence 4

#### Scenario: No quick roll available
- **WHEN** the consultation is opened where no quick roll is available
- **THEN** it shows the bonus and the DC reference, without the roll command

### Requirement: Concentration DC reference
The consultation SHALL offer the table of concentration DCs for a spell level the user chooses, from the class's lowest spell level (0 when it has cantrips or orisons, otherwise 1) up to its highest.

#### Scenario: Levels limited by the class
- **WHEN** the consultation is opened for a 7th-level paladin
- **THEN** the spell level choice goes from 1 to 4

### Requirement: Concentration DC values
The reference SHALL list every casting situation of the concentration DC table, with the names and in the order of the manual. A situation that depends only on the spell level SHALL show its DC computed for the chosen level. A situation that depends on an external value SHALL show its formula with the chosen level filled in and the external value named.

#### Scenario: Complete table
- **WHEN** the user opens the consultation
- **THEN** it lists these situations, each following this rule:

| Situazione del lancio | CD della prova di Concentrazione |
|---|---|
| Lanciare sulla difensiva | 15 + livello dell'incantesimo raddoppiato |
| Ferimento | 10 + danni subiti + livello dell'incantesimo |
| Danni continuati | 10 + ½ danni subiti + livello dell'incantesimo |
| Distratto da un incantesimo | CD dell'incantesimo che non danneggia + livello dell'incantesimo |
| In Lotta o Immobilizzato | 10 + BMC dell'aggressore + livello dell'incantesimo |
| Movimento vigoroso | 10 + livello dell'incantesimo |
| Movimento violento | 15 + livello dell'incantesimo |
| Movimento estremamente violento | 20 + livello dell'incantesimo |
| Vento con pioggia o nevischio | 5 + livello dell'incantesimo |
| Vento con grandine e detriti | 10 + livello dell'incantesimo |
| Disturbato da un incantesimo | Vedi incantesimo |
| Intralciato | 15 + livello dell'incantesimo |

#### Scenario: DCs that depend only on the spell level
- **WHEN** the user chooses spell level 3 in the reference
- **THEN** the reference shows: Lanciare sulla difensiva 21, Movimento vigoroso 13, Movimento violento 18, Movimento estremamente violento 23, Vento con pioggia o nevischio 8, Vento con grandine e detriti 13, Intralciato 18

#### Scenario: DCs that depend on an external value
- **WHEN** the user chooses spell level 2 in the reference and enters no damage
- **THEN** the reference shows: Ferimento "10 + danni subiti + 2", Danni continuati "10 + ½ danni subiti + 2", Distratto da un incantesimo "CD dell'incantesimo che non danneggia + 2", In Lotta o Immobilizzato "10 + BMC dell'aggressore + 2"

#### Scenario: Disturbed by a spell
- **WHEN** the user chooses any spell level in the reference
- **THEN** the row Disturbato da un incantesimo shows "Vedi incantesimo" instead of a DC

### Requirement: Injury while casting
A caster injured while casting SHALL need a concentration check to still cast the spell, with DC 10 + damage taken + level of the spell being cast. The reference SHALL let the user enter the damage taken and SHALL then show the resulting DC in the Ferimento row. The damage entered SHALL NOT change the character's hit points and SHALL NOT be saved.

#### Scenario: Damage entered
- **WHEN** the user chooses spell level 3 and enters 12 damage taken
- **THEN** the Ferimento row shows DC 25 (10 + 12 + 3)

#### Scenario: Spell level changed after the damage
- **WHEN** 12 damage is entered and the user changes the spell level from 3 to 1
- **THEN** the Ferimento row shows DC 23

#### Scenario: Damage cleared
- **WHEN** the user clears the damage field, or enters 0
- **THEN** the Ferimento row shows the formula again

#### Scenario: Hit points unchanged
- **WHEN** the user enters 12 damage taken in the reference
- **THEN** the character's current hit points do not change

### Requirement: Concentration DC reference is informative only
The DC reference SHALL not compare a roll with a DC or record whether the spell was lost. Losing the spell SHALL stay a manual action of the owner, using the existing slot and prepared spell controls.

#### Scenario: Failed check
- **WHEN** the owner rolls a concentration check below the DC they chose
- **THEN** no slot is spent and no prepared spell is marked as used until the owner does it
