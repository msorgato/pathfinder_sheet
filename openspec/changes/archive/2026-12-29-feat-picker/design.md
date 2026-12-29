# Design

## Context

- I talenti si scelgono in tre punti, ognuno con il proprio elenco: `Step5_Feats` (creazione), passo `feat` e passo `classfeature` di `LevelUpWizard`. `Step5_Feats` non chiama `checkPrerequisites`. Gli altri due nascondono i talenti senza requisiti e cercano solo per nome.
- `checkPrerequisites` valuta ogni termine come vero, falso o indeterminato. Gli indeterminati oggi vengono scartati. Molti talenti ne hanno almeno uno: privilegi di classe, razze non giocabili nell'app, talenti con una specifica come «Arma Focalizzata (stritolare)».
- `LevelUpWizard` controlla i prerequisiti su `char`, cioè prima del livello, e chiede l'aumento di caratteristica dopo i talenti.
- Ogni talento ha `type` e, se serve, `subtype` (vedi `feat-database-update`); le etichette italiane sono in `src/data/featLabels.ts`. Per la sezione conta `subtype ?? type`: Combattimento ne ha circa 500, Generali circa 630, le altre al massimo 159.
- Controllare 1232 talenti ha richiesto circa 45 ms in una prova con Vitest su questa macchina.

## Goals / Non-Goals

**Goals:**
- Un solo componente per i tre punti, con la logica in funzioni pure testabili.
- Etichette affidabili: un talento è «Non disponibile» solo se un requisito manca con certezza.

**Non-Goals:**
- Modificare `feats.json`.
- Insegnare al controllo nuovi tipi di prerequisito, come competenze, privilegi di classe o livello dell'incantatore.
- Consentire una deroga del GM per scegliere un talento non disponibile.
- Cambiare la scheda «Capacità», che elenca i talenti già posseduti, o l'elenco talenti dell'admin.
- Ricalcolare i punti abilità del livello in base all'aumento di Intelligenza.

## Decisions

1. **`checkPrerequisites` restituisce anche `unverifiedTerms`.** Il campo si aggiunge a `met` e `unmetTerms`, che non cambiano significato. Un termine finisce lì se nessuna alternativa è vera e almeno una è indeterminata; segnaposto come «-» e testo vuoto si ignorano. *Alternativa scartata:* bloccare gli indeterminati, che renderebbe non disponibili centinaia di talenti legittimi.
2. **Logica in `src/utils/featCatalog.ts`.** `evaluateFeats(feats, char)` calcola lo stato di ogni talento (`available`, `verify`, `unavailable`) con i termini mancanti o da verificare. `groupFeats(evaluated, { query, onlyAvailable })` filtra, raggruppa per tipologia, ordina e conta. Un talento mitico riceve sempre «personaggio mitico» tra i termini da verificare. Il primo passaggio, il più costoso, sta in un `useMemo` che dipende dal personaggio e dal catalogo; digitare nella ricerca ripete solo il secondo. Qui sta anche l'ordine delle sezioni.
3. **Componente `FeatPicker` in `src/components/feats/`.** Riceve i talenti offerti, il personaggio su cui controllare, i talenti selezionati, il massimo e `onChange`. Con massimo 1 al passaggio di livello, scegliere un altro talento sostituisce il precedente, come oggi; in creazione, al raggiungimento del massimo bisogna prima rimuovere. Lo distingue la prop `replaceWhenFull`.
4. **Sezioni con pulsante `aria-expanded`, non `<details>`.** Lo stato aperto dipende anche dalla ricerca e va controllato da React; `StatusPanel` usa già lo stesso schema. Le sezioni aperte a mano e quelle chiuse durante la ricerca sono due stati separati: così svuotare la ricerca ripristina la situazione precedente, e durante la ricerca una sezione si può comunque richiudere.
5. **Blocchi da 50 con «Mostra altri».** Una sezione può avere oltre 600 talenti. I blocchi bastano, perché la strada principale per trovare un talento è la ricerca. *Alternativa scartata:* una libreria di virtualizzazione, cioè una dipendenza in più e altezze variabili da misurare. Il conteggio dei blocchi riparte quando cambiano ricerca o filtro.
6. **Talento non disponibile come elemento non interattivo.** È un `<div>` e non un pulsante disabilitato: i pulsanti disabilitati ricevono stili e trattamento diversi tra browser, e qui il testo che spiega cosa manca deve restare leggibile. L'attenuazione usa i colori del tema (`--ink-mute`, bordo tratteggiato), non l'opacità, che ridurrebbe il contrasto.
7. **Personaggio di riferimento.** In creazione `CharacterWizard` costruisce la bozza con la stessa funzione usata al salvataggio, estratta da `finish`, così le due non divergono. Al passaggio di livello una funzione pura `projectLevelUp` aggiunge livello di classe, gradi, aumento di caratteristica e talenti già scelti; non passa dallo store. Il talento in esame non è mai tra quelli posseduti: per valutare una selezione si usano solo gli altri.
8. **Aumento di caratteristica prima dei talenti.** Il passo `ability` si sposta prima di `classfeature`. È l'ordine del manuale e serve ai guerrieri, che ai livelli 4, 8, 12, 16 e 20 ricevono insieme aumento e talento bonus. *Alternativa scartata:* lasciare l'ordine e avvisare, che mostrerebbe etichette sbagliate.
9. **Selezione non più valida.** `FeatPicker` mostra il motivo accanto al talento selezionato. Il blocco dell'avanzamento sta nei due wizard, che usano la stessa funzione di valutazione per `nextDisabled` e `canProceed`. *Alternativa scartata:* rimuovere il talento in automatico, che cancellerebbe una scelta senza avviso.
10. **Un solo scorrimento al passaggio di livello.** I due elenchi con altezza fissa dentro il dialogo spariscono: scorre il contenuto del dialogo.

## Risks / Trade-offs

- [In creazione alcuni talenti oggi selezionabili non lo saranno più.] → È lo scopo della modifica. I personaggi già creati non cambiano.
- [Il testo dei prerequisiti è libero: un errore di interpretazione può bloccare un talento legittimo.] → Il requisito mancante è sempre mostrato, quindi l'errore si vede; i termini non riconosciuti non bloccano. Un test esegue il controllo su tutto `feats.json`.
- [«Da verificare» comparirà su molti talenti.] → È una riga discreta sotto il beneficio, non un avviso. Diminuirà quando il controllo riconoscerà altri tipi di prerequisito.
- [Il ricalcolo a ogni selezione costa decine di millisecondi, di più sui telefoni.] → Avviene solo quando cambia una scelta, non durante la digitazione.
