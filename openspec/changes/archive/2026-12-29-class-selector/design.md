# Design

## Context

- `Step2_Class` mostra tutte le classi in una griglia a due colonne e, sotto, un pannello con i dettagli della classe scelta, compresa `description`. `LevelUpWizard` ha due elenchi propri, senza descrizioni.
- `ClassDefinition.description` è una frase breve, usata anche altrove. Le classi personalizzate hanno `description`, scritta dall'admin.
- Le pagine salvate in `docs/` hanno una struttura comune: uno o più paragrafi di presentazione, poi «Ruolo». Fanno eccezione il Convocatore Rivisitato, senza ruolo, e il Morfico, con una presentazione molto più lunga delle altre. Le pagine delle 11 classi base sono state aggiunte dopo la proposta; il Chierico ha due paragrafi di ruolo e il Ladro e il Paladino hanno una «Nota» sulle classi alternative, che resta fuori dal trafiletto.
- `FeatPicker` usa già sezioni collassabili con pulsante `aria-expanded` e la classe CSS `feat-section-toggle`.

## Goals / Non-Goals

**Goals:**
- Un solo componente per i due punti, pronto per 44 classi.
- Un posto definito nei dati per il trafiletto, che le importazioni successive riempiranno.

**Non-Goals:**
- Aggiungere le 33 classi nuove o correggere i privilegi di quelle esistenti.
- Aggiungere una ricerca: con le tipologie, ogni sezione ha al massimo 11 classi, a parte Personalizzate.
- Impedire combinazioni vietate, come Samurai e Cavaliere: riguarda l'importazione delle classi alternative.
- Spostare il pannello dei dettagli in creazione, che resta sotto il selettore.
- Aggiungere lo stato di caricamento delle classi personalizzate: la spec attuale lo prevede ma il codice non lo mostra già oggi. La sezione «Personalizzate» compare quando i dati arrivano.

## Decisions

1. **Due campi nuovi in `ClassDefinition`.** `category` (`base`, `advanced`, `alternative`, `hybrid`, `occult`, `unchained`) è obbligatorio, così il compilatore segnala una classe senza tipologia. `lore?: { intro: string; role?: string }` è facoltativo; i paragrafi si separano con una riga vuota. `description` resta la frase breve. *Alternativa scartata:* allungare `description`, che renderebbe pesante il pannello dei dettagli.
2. **Trafiletti nei file delle classi.** Stanno in `src/data/classes/<id>.ts`, accanto al resto. Sono circa 1 KB per classe. *Alternativa scartata:* un JSON scaricato a parte, che aggiungerebbe uno stato di caricamento per pochi KB.
3. **Componente `ClassPicker` in `src/components/classes/`.** Riceve le classi, la classe selezionata, `onSelect` e, al passaggio di livello, le classi possedute con il loro livello. Raggruppamento e ordinamento stanno in una funzione pura.
4. **Scheda come unico pulsante** (`aria-pressed`). Il selettore serve solo a scegliere.
5. **Descrizione nel box di dettaglio**, con un componente `ClassDescription` usato dai due wizard, mostrata per intero. *Scartato dopo la prova:* una sezione «Descrizione» collassabile dentro ogni scheda.
6. **Stile delle sezioni condiviso con i talenti.** Si riusano le classi CSS di `FeatPicker` per l'intestazione delle sezioni.
7. **Testo trattato come testo semplice.** Le descrizioni si mostrano senza interpretare HTML, anche quelle scritte dall'admin. Dai testi estratti si tolgono i trattini invisibili di sillabazione, presenti per esempio nel Convocatore Rivisitato.

## Risks / Trade-offs

- [Con una sola tipologia, l'intestazione «Base» sembra superflua.] → È aperta all'avvio in creazione e diventa utile con la prima importazione.
- [Al passaggio di livello serve un tocco in più per il multiclasse.] → È la scelta meno frequente, e l'elenco completo di 44 classi allungherebbe molto il dialogo.
