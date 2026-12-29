# Spec Delta

## ADDED Requirements

### Requirement: Incantatori delle nuove classi
Il sistema SHALL gestire gli incantesimi di Alchimista, Convocatore, Fattucchiere, Inquisitore, Magus, Oracolo e Antipaladino secondo le tabelle, la caratteristica e la lista di ciascuna classe.

#### Scenario: Incantesimi al giorno
- **WHEN** si apre la scheda incantesimi di uno di questi personaggi
- **THEN** livelli disponibili e slot corrispondono alla tabella della classe, bonus di caratteristica compresi

### Requirement: Libri e formulari
Il sistema SHALL assegnare alle classi con libro o formulario le voci iniziali e quelle di avanzamento previste dalla classe.

#### Scenario: Alchimista
- **WHEN** si crea un Alchimista
- **THEN** non ha trucchetti, sceglie 2 + modificatore di Intelligenza formule di 1° livello e al level up ne impara 1

#### Scenario: Magus e Fattucchiere
- **WHEN** si crea un Magus o un Fattucchiere
- **THEN** riceve tutti i trucchetti, sceglie 3 + modificatore di Intelligenza incantesimi di 1° livello e al level up ne impara 2

### Requirement: Incantesimi concessi da una scelta
Il sistema SHALL aggiungere agli incantesimi conosciuti quelli concessi da mistero, patrono e cura o infliggi al livello di classe previsto, senza contarli nel limite di quelli conosciuti.

#### Scenario: Cura dell'Oracolo
- **WHEN** un Oracolo che ha scelto cura può lanciare un nuovo livello di incantesimi
- **THEN** l'incantesimo di cura di quel livello compare tra i conosciuti

### Requirement: Fallimento arcano in armatura
Il sistema SHALL segnalare il fallimento arcano solo quando armatura o scudo superano quanto la classe consente di indossare lanciando incantesimi. Gli estratti dell'Alchimista non lo subiscono mai.

#### Scenario: Magus in armatura leggera
- **WHEN** un Magus di 1° livello indossa un'armatura leggera senza scudo
- **THEN** non compare l'avviso

#### Scenario: Mago in armatura
- **WHEN** un Mago indossa un'armatura con probabilità di fallimento
- **THEN** compare l'avviso
