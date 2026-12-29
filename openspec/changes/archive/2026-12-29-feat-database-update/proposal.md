# Proposal

## Why

Al database dei talenti mancano 343 voci presenti nel [Database Talenti di Golarion Insider](https://golarion.altervista.org/wiki/Database_Talenti), tra cui talenti fondamentali come Attacco Poderoso, Mobilità, Tiro Preciso e Iniziativa Migliorata. Mancano intere tipologie, come Creazione Oggetto e Mitici. Diversi nomi, prerequisiti e benefici già presenti differiscono dalla fonte aggiornata.

## What Changes

- Aggiungere i talenti mancanti, compresi quelli mitici, di trama, mostruosi, di allineamento e di incanalare energia.
- Allineare alla fonte nome, prerequisiti, beneficio e tipologia dei talenti già presenti. Cinque cambiano nome, per esempio «Pilota Attento» diventa «Volatore Prudente».
- Conservare gli id esistenti, così i personaggi salvati e le personalizzazioni dell'admin continuano a riconoscere i propri talenti. Nessun talento viene eliminato.
- Non riportare i refusi della fonte: parole incollate, resti di markup e bonus di attacco base senza «+», che il controllo dei prerequisiti non riconosce.
- Registrare la tipologia completa: oltre al tipo, un sottotipo (Stile, Squadra, Critico, Grinta e altri) e il nome originale inglese.
- Mostrare le tipologie in italiano nella scheda del personaggio e nel pannello admin.
- Generare `feats.json` con uno script ripetibile, a partire da una copia della pagina salvata dal browser.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

- `builtin-database`: si aggiungono la copertura e l'allineamento dei talenti alla fonte, la stabilità degli id e la tipologia con sottotipo.

## Impact

- `scripts/import-feats.ts` e `scripts/feat-overrides.json` (nuovi), `public/data/feats.json` (rigenerato).
- `src/types/index.ts`: nuovi tipi di talento, `subtype` e `originalName` facoltativi. I talenti personalizzati già salvati restano validi.
- `src/data/featLabels.ts` (nuovo), `src/components/sheet/FeaturesPanel.tsx`, `src/pages/AdminPanel.tsx`: etichette e modifica del sottotipo.
- Otto talenti di squadra diventano «Combattimento, Squadra» e rientrano tra i talenti bonus del guerriero, come da regole.
- Il change `feat-picker` usa le nuove tipologie per le sue sezioni.
