# Spec Delta

## MODIFIED Requirements

### Requirement: Le classi custom pubblicate sono selezionabili nel character sheet
Il character sheet SHALL mostrare le classi custom pubblicate accanto alle classi built-in nel selettore di classe, in una sezione propria chiamata "Personalizzate", ordinate alfabeticamente.

#### Scenario: Classe custom visibile nel selettore
- **WHEN** un utente apre il selettore di classe nel character sheet
- **THEN** tutte le classi pubblicate in `library/classes/entries` appaiono nella sezione "Personalizzate", oltre alle sezioni delle classi built-in

#### Scenario: Nessuna classe custom pubblicata
- **WHEN** la collezione `library/classes/entries` è vuota
- **THEN** il selettore mostra solo le classi built-in senza errori

#### Scenario: Caricamento asincrono classi custom
- **WHEN** il character sheet si carica e le classi custom non sono ancora state recuperate da Firestore
- **THEN** viene mostrato uno stato di caricamento nel selettore, senza bloccare la UI
