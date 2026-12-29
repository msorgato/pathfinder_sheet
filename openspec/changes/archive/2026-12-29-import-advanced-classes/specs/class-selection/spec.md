# Spec Delta

## ADDED Requirements

### Requirement: Scelte delle classi Avanzate e Alternative
Il sistema SHALL chiedere le scelte dei privilegi al livello in cui la classe le concede, in creazione e al level up, e non SHALL lasciar proseguire se ne manca una.

#### Scenario: Scelte di 1° livello
- **WHEN** l'utente crea un Oracolo
- **THEN** deve scegliere mistero, maledizione, cura o infliggi e una rivelazione prima di proseguire

#### Scenario: Scelta a un livello successivo
- **WHEN** un Alchimista sale al 2° livello
- **THEN** il level up chiede una scoperta

### Requirement: Spiegazione delle opzioni
Il sistema SHALL mostrare accanto a ogni opzione delle nuove classi una breve spiegazione.

#### Scenario: Scelta dell'ordine
- **WHEN** l'utente sceglie l'ordine di un Cavaliere
- **THEN** ogni ordine mostra cosa concede

### Requirement: Opzioni disponibili
Il sistema SHALL offrire solo le opzioni consentite dal livello di classe e dalle scelte precedenti, ed escludere quelle già prese, salvo quelle ripetibili.

#### Scenario: Rivelazioni del mistero
- **WHEN** l'utente ha scelto il Mistero della Fiamma
- **THEN** le rivelazioni offerte sono quelle di quel mistero

#### Scenario: Livello minimo
- **WHEN** un Fattucchiere è sotto il 10° livello
- **THEN** le fatture maggiori non sono offerte

#### Scenario: Opzione già presa
- **WHEN** un personaggio ha già un talento o una scoperta non ripetibile
- **THEN** a un livello successivo quell'opzione non è selezionabile

### Requirement: Effetti delle scelte
Il sistema SHALL applicare alle statistiche gli effetti numerici di BAB e abilità di classe determinati da una scelta.

#### Scenario: Vendicatore
- **WHEN** un Vigilante sceglie la specializzazione Vendicatore
- **THEN** il suo BAB da Vigilante è pari al livello da Vigilante

#### Scenario: Abilità di un ordine
- **WHEN** un ordine aggiunge un'abilità di classe
- **THEN** quell'abilità riceve il bonus di classe con almeno un grado
