# builtin-database Specification

## Purpose

Caricamento automatico del dataset di base all'avvio, senza import manuale.

## Requirements

### Requirement: Built-in dataset is loaded lazily at app startup
The app SHALL include the full Pathfinder 1e spells and feats database as lazy-loaded built-in data. The dataset SHALL be loaded once during app bootstrap via dynamic import (Vite chunk). While loading, the app SHALL display a loading indicator and SHALL NOT render components that depend on spell/feat data.

#### Scenario: First app load — data loads and becomes available
- **WHEN** the app bootstraps
- **THEN** the built-in JSON chunks are fetched once
- **THEN** `useMergedSpells()` and `useMergedFeats()` return the full dataset merged with any user patches/extras/hidden

#### Scenario: Loading indicator during data fetch
- **WHEN** the built-in data has not yet finished loading
- **THEN** a loading state is visible (spinner or placeholder) and spell/feat-dependent panels are not rendered

#### Scenario: User patches apply on top of built-in data
- **WHEN** a user has previously patched or hidden a built-in spell/feat
- **THEN** `useMergedSpells()` / `useMergedFeats()` returns the patched version respecting `featPatches`, `hiddenFeatIds`, `spellPatches`, `hiddenSpellIds` from Firestore

### Requirement: No manual JSON import required for standard dataset
The app SHALL NOT require users to upload any JSON file to access the standard Pathfinder 1e spell and feat lists. The import-from-file buttons for the built-in dataset SHALL be removed from the AdminPanel.

#### Scenario: AdminPanel import buttons are removed
- **WHEN** an admin opens the AdminPanel
- **THEN** the "Importa Dati", "+ Importa Talenti", and "+ Importa Incantesimi" buttons are NOT present

#### Scenario: Spell browse works without manual import
- **WHEN** a user with a caster class opens the Incantesimi tab
- **THEN** the full list of spells for that class is available in the "Sfoglia" tab without any prior import action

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
