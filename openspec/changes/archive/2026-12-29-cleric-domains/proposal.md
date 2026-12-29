# Proposal

## Why

Chi crea un Chierico sceglie i domini vedendo solo un nome, senza sapere quali poteri e incantesimi concedono. Inoltre la lista dell'app non corrisponde al regolamento: mancano per esempio Bene, Male, Fortuna e Charme, e ci sono domini che non esistono, come Bugie o Nebbia.

## What Changes

- Aggiungere il passo «Scelte di classe», che compare solo quando serve: per ora per il Chierico, in creazione e al primo livello da Chierico preso al level up.
- Nel passo, scegliere la divinità e due domini, vedendo di ciascuno i poteri concessi e gli incantesimi dal 1° al 9° livello.
- Filtrare i domini in base alla divinità (pantheon di Golarion e dell'antico Osirion). Restano «Nessuna divinità» e «Altra divinità», con tutti i domini.
- Impostare l'arma preferita della divinità scelta, che oggi va indicata a mano nella scheda.
- Sostituire i 29 domini attuali con i 35 del regolamento.
- Mostrare nella scheda i poteri dei domini e aggiungere lo slot di dominio: uno per livello di incantesimo, riempito con un incantesimo di uno dei due domini.
- **BREAKING** per i Chierici esistenti con un dominio che non esiste: il nome resta, senza poteri né incantesimi, finché non se ne sceglie un altro dalla scheda.
- Applicare ciò che alcuni domini concedono: abilità di classe (Animale, Inganno, Conoscenza) e talenti bonus (Oscurità, Rune, e Nobiltà dall'8° livello).
- Correggere la descrizione attuale, che promette uno slot bonus per ogni dominio.

Fuori da questo change:

- Sottodomini.
- Domini di Druido e Inquisitore: il Druido resta com'è, l'Inquisitore userà questi dati con `import-advanced-classes`.
- Vincoli di allineamento, che viene chiesto solo all'ultimo passo.
- Usi giornalieri e altri bonus numerici dei poteri: restano nel testo.

## Capabilities

### New Capabilities

- `deities-and-domains`: divinità, domini e ciò che concedono, dalla scelta alla scheda.

### Modified Capabilities

- `class-selection`: le scelte del Chierico si spostano nel nuovo passo.
- `spellcasting`: slot di dominio.

## Impact

- Dati nuovi: domini e divinità in `src/data/`.
- Creazione, level up, scheda (capacità e incantesimi), `characterDraft`.
- `PreparedSpell` guadagna un campo facoltativo per lo slot di dominio.
- Si archivia dopo `class-rules-foundations`, di cui modifica un requisito.
- Le pagine dei 35 domini sono in `docs/`: tutti i 315 incantesimi di dominio sono nel catalogo (Rimuovi Maledizione, che mancava, è stato aggiunto).
