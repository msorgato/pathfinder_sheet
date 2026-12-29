# Proposal

## Why

Il database contiene 1575 talenti, mostrati in un unico elenco. Trovarne uno significa scorrere centinaia di schede. I prerequisiti inoltre non aiutano: al passaggio di livello i talenti senza requisiti spariscono senza spiegazione, mentre nella creazione del personaggio si può scegliere qualsiasi talento, anche senza averne i requisiti.

## What Changes

- Raggruppare i talenti per tipologia in sezioni collassabili, chiuse all'avvio, con il numero di talenti disponibili sul totale: Combattimento, Stile, Critico, Squadra, Generali, Metamagia, Creazione Oggetto e le altre tipologie del database, fino a Trama e Mitici. Le sezioni vuote non compaiono.
- Cercare in tutte le tipologie insieme, per nome italiano o inglese e per beneficio. Le sezioni con risultati si aprono da sole e le altre si nascondono.
- Mostrare come «Non disponibile» i talenti di cui manca un prerequisito, con l'elenco di ciò che manca. Non si possono selezionare. Un filtro «Solo disponibili» li nasconde.
- Segnalare con «Da verificare» i prerequisiti che l'app non sa controllare, per esempio un privilegio di classe o, per i talenti mitici, l'essere un personaggio mitico. Il talento resta selezionabile.
- Usare la stessa selezione nei tre punti in cui si sceglie un talento: creazione del personaggio, talento di livello e talento bonus di combattimento.
- **BREAKING** per l'uso attuale: nella creazione del personaggio i talenti senza prerequisiti soddisfatti non si possono più scegliere.
- Al passaggio di livello, controllare i prerequisiti sul personaggio come sarà dopo il livello: nuovo livello di classe, gradi appena assegnati, aumento di caratteristica e altri talenti scelti nello stesso livello. Per questo la scelta dell'aumento di caratteristica viene prima di quella dei talenti, come nel manuale.

## Capabilities

### New Capabilities

- `feat-selection`: elenco dei talenti da scegliere, con tipologie collassabili, ricerca, stato di disponibilità e filtro.

### Modified Capabilities

- `feat-prerequisites`: si aggiungono i prerequisiti non verificabili, segnalati invece che ignorati, e il personaggio su cui si fa il controllo in creazione e al passaggio di livello. La regola sui punteggi base non cambia.

## Impact

- `src/components/feats/FeatPicker.tsx` e `src/utils/featCatalog.ts` (nuovi): componente e logica condivisi per la selezione dei talenti.
- `src/components/wizard/Step5_Feats.tsx`, `src/pages/CharacterWizard.tsx`, `src/components/levelup/LevelUpWizard.tsx`: usano il nuovo componente e forniscono il personaggio su cui controllare i prerequisiti.
- `src/utils/prerequisiteChecker.ts`: restituisce anche i prerequisiti non verificabili.
- `src/index.css`: stile delle sezioni e dei talenti non disponibili.
- Test Vitest per raggruppamento, ricerca, prerequisiti e interazione.
- Dipende da `feat-database-update`, che ha aggiunto tipologie complete, nomi inglesi e talenti mancanti.
- Nessuna modifica a `feats.json`, al modello dati salvato, a Firestore o ai personaggi esistenti.
