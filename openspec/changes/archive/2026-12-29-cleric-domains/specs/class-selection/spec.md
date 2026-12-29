# Spec Delta

## MODIFIED Requirements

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
