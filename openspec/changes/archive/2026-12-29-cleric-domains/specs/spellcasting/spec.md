# Spec Delta

## ADDED Requirements

### Requirement: Slot di dominio
Il Chierico SHALL avere uno slot di dominio per ogni livello di incantesimo dal 1° in su che può lanciare, preparabile solo con gli incantesimi di quel livello dei suoi domini.

#### Scenario: 1° livello
- **WHEN** un Chierico con Fuoco e Sole apre gli slot di 1° livello
- **THEN** vede uno slot di dominio oltre agli slot normali, che offre i due incantesimi di dominio di 1° livello

#### Scenario: Trucchetti
- **WHEN** si guardano le orazioni
- **THEN** non c'è slot di dominio

#### Scenario: Incantesimo assente dal catalogo
- **WHEN** un incantesimo di dominio non è nel catalogo dell'app
- **THEN** si può preparare e usare con il solo nome
