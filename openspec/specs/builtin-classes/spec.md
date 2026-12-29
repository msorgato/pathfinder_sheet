# builtin-classes Specification

## Purpose

Descrive le classi incorporate nell'app oltre alle regole di base: quali sono, quali dati hanno e quali vincoli le legano fra loro.

## Requirements

### Requirement: Classi Avanzate e Alternative
Il sistema SHALL offrire come classi incorporate Alchimista, Cavaliere, Convocatore, Fattucchiere, Inquisitore, Magus, Morfico, Oracolo, Pistolero e Vigilante nella sezione Avanzate, e Antipaladino, Ninja e Samurai nella sezione Alternative.

#### Scenario: Selezione in creazione
- **WHEN** l'utente apre la scelta della classe
- **THEN** trova 10 classi sotto Avanzate e 3 sotto Alternative, e selezionandone una ne legge il trafiletto nel box di dettaglio

#### Scenario: Uso in gioco
- **WHEN** l'utente crea un personaggio di una di queste classi e lo porta al 20° livello
- **THEN** punti ferita, BAB, tiri salvezza, gradi, abilità di classe, competenze e privilegi seguono la tabella della classe

### Requirement: Classi alternative e classi d'origine
Il sistema SHALL impedire a un personaggio di avere insieme Antipaladino e Paladino, Ninja e Ladro, oppure Samurai e Cavaliere.

#### Scenario: Level up
- **WHEN** un personaggio con livelli da Ladro sceglie la classe al level up
- **THEN** il Ninja non è selezionabile e viene indicato il motivo

### Requirement: Classi nei prerequisiti dei talenti
Il sistema SHALL riconoscere i nomi delle nuove classi nei prerequisiti dei talenti che richiedono un livello di classe.

#### Scenario: Prerequisito soddisfatto
- **WHEN** un talento richiede un livello da Magus e il personaggio lo ha
- **THEN** il talento risulta disponibile

### Requirement: Armi da fuoco del Pistolero
Il catalogo SHALL contenere Pistola, Moschetto e Trombone, e il Pistolero SHALL esserne competente.

#### Scenario: Attacco con arma da fuoco
- **WHEN** un Pistolero equipaggia una Pistola del catalogo
- **THEN** l'attacco non ha la penalità per non competenza
