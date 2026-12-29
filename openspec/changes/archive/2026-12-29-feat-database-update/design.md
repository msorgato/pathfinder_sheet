# Design

## Context

- `public/data/feats.json` contiene 1232 talenti con id derivati dal nome. Gli id compaiono in `char.feats`, `featChoices`, `featPatches` e `hiddenFeatIds`, quindi in dati salvati su Firestore.
- La fonte è una tabella wiki con nome, nome originale, tipo, prerequisiti, beneficio e manuale: 1574 righe. Il sito esclude l'accesso automatico dell'assistente, quindi la pagina arriva da una copia salvata a mano dal browser.
- `scripts/import-items.ts` è il precedente: script Node senza dipendenze, con correzioni manuali in un file JSON.
- `checkPrerequisites` cerca i talenti per nome e riconosce il bonus di attacco base solo con il «+».

## Goals / Non-Goals

**Goals:**
- Un'importazione ripetibile e verificabile, che si ferma invece di produrre dati ambigui.

**Non-Goals:**
- Migliorare il controllo dei prerequisiti o segnalare quelli non verificabili: è in `feat-picker`.
- Gestire categorie mitiche, punti eroe o obiettivi di trama. I talenti compaiono con i loro requisiti in testo.
- Indicare quali talenti sono ripetibili: la fonte non lo dice.
- Scaricare la pagina dallo script.

## Decisions

1. **Lo script legge un file, non la rete.** `node scripts/import-feats.ts <pagina.html>`. La pagina salvata non serve all'app e non va nel repository.
2. **Id dal nome, con eccezioni esplicite.** L'id si calcola come per i talenti attuali. `scripts/feat-overrides.json` contiene gli id dei talenti rinominati e i nomi distintivi degli omonimi, con chiave «nome|manuale». Lo script si interrompe se un id si ripete, se un nome si ripete o se sparirebbe un id già pubblicato. *Alternativa scartata:* una migrazione dei personaggi salvati, rischiosa e non necessaria.
3. **Talenti fuori dalla fonte conservati.** La lista `keep` contiene «Innominato», ancora citato come prerequisito da quattro talenti.
4. **Correzioni in due livelli.** Regole generali per i casi sistematici: resti di markup, apostrofi, «+» del bonus di attacco base. Sostituzioni puntuali per i refusi singoli. Una sostituzione che non trova più il suo testo interrompe lo script: così, se la fonte viene corretta, l'eccezione si toglie.
5. **`type` più `subtype` facoltativo.** «Combattimento, Stile» diventa `type: 'Combat'`, `subtype: 'Style'`. Il filtro dei talenti bonus su `type` continua a funzionare e i talenti personalizzati salvati non cambiano forma. *Alternativa scartata:* un elenco di tipi, che richiederebbe di convertire i dati salvati.
6. **`description` uguale a `benefit`, come oggi.** La fonte ha un solo testo; togliere il campo toccherebbe anche i talenti personalizzati.

## Risks / Trade-offs

- [I talenti mitici non hanno un requisito che l'app sappia bloccare e compaiono tra quelli sceglibili.] → `feat-picker` li mette in una sezione separata e li segnala «Da verificare».
- [Un admin ha personalizzato un talento che ora cambia.] → Le personalizzazioni si applicano sopra i dati di base e restano prevalenti.
- [Correzioni manuali precedenti perse.] → Le differenze con la versione attuale sono state riviste; dove il nostro testo era quello giusto, la correzione è nelle eccezioni.
