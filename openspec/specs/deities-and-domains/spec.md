# deities-and-domains Specification

## Purpose

Descrive come un personaggio sceglie divinità e domini, quali domini sono disponibili e che cosa concedono nella scheda.

## Requirements

### Requirement: Scelta della divinità
Il sistema SHALL far scegliere al Chierico una divinità dei pantheon di Golarion e dell'antico Osirion, «Nessuna divinità» oppure «Altra divinità» con nome libero. La divinità scelta SHALL comparire nei dettagli del personaggio.

#### Scenario: Divinità in elenco
- **WHEN** l'utente sceglie Iomedae
- **THEN** il personaggio ha Iomedae come divinità anche nell'ultimo passo e nella scheda

#### Scenario: Altra divinità
- **WHEN** l'utente sceglie «Altra divinità» e scrive un nome
- **THEN** quel nome è salvato e sono offerti tutti i domini

### Requirement: Domini filtrati per divinità
Il sistema SHALL offrire solo i domini della divinità scelta, e SHALL scartare le scelte non più valide quando la divinità cambia.

#### Scenario: Filtro
- **WHEN** l'utente sceglie Sarenrae
- **THEN** sono offerti Bene, Fuoco, Gloria, Guarigione e Sole

#### Scenario: Cambio di divinità
- **WHEN** ha scelto Fuoco e Sole e poi cambia divinità in Torag
- **THEN** le due scelte vengono rimosse e non si può proseguire

### Requirement: Dettagli del dominio
Il sistema SHALL mostrare di ogni dominio, prima della scelta, i poteri concessi con il livello a cui si ottengono e gli incantesimi di dominio dal 1° al 9° livello.

#### Scenario: Lettura senza scelta
- **WHEN** l'utente apre i dettagli di un dominio
- **THEN** legge poteri e incantesimi e la sua selezione non cambia

### Requirement: Arma preferita
Il sistema SHALL impostare l'arma preferita della divinità scelta, se il catalogo la contiene, lasciandola modificabile nella scheda.

#### Scenario: Arma impostata
- **WHEN** si crea un Chierico di Sarenrae
- **THEN** la sua arma preferita è la scimitarra

### Requirement: Poteri nella scheda
La scheda SHALL mostrare i poteri dei domini scelti che il livello da Chierico ha già sbloccato.

#### Scenario: Potere di livello superiore
- **WHEN** un Chierico di 1° livello apre le capacità di classe
- **THEN** vede i poteri di 1° livello dei suoi domini e non quelli successivi

### Requirement: Domini non riconosciuti
Per un personaggio con un dominio assente dall'elenco il sistema SHALL mostrare il nome salvato e permettere di sceglierne un altro.

#### Scenario: Dominio inesistente
- **WHEN** si apre un Chierico con il dominio Nebbia
- **THEN** la scheda mostra «Nebbia», segnala che non ha dati e offre di sostituirlo

#### Scenario: Nome cambiato
- **WHEN** il dominio salvato è «Animali» o «Nobile»
- **THEN** vale come Animale o Nobiltà senza chiedere nulla

### Requirement: Abilità di classe dei domini
Le abilità che un dominio rende di classe SHALL ricevere il bonus di classe con almeno un grado, finché il dominio è scelto.

#### Scenario: Inganno
- **WHEN** un Chierico con il dominio Inganno mette un grado in Furtività
- **THEN** riceve il bonus di abilità di classe

### Requirement: Talenti bonus dei domini
Il sistema SHALL aggiungere il talento concesso da un dominio al livello previsto, senza consumare i talenti del personaggio e anche senza i prerequisiti.

#### Scenario: Rune
- **WHEN** si crea un Chierico con il dominio Rune
- **THEN** ha Scrivere Pergamene oltre ai talenti normali

#### Scenario: Nobiltà
- **WHEN** un Chierico con il dominio Nobiltà raggiunge l'8° livello
- **THEN** ottiene il talento Autorità
