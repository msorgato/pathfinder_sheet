# Proposal

## Why

In Pathfinder ogni incantatore deve superare una prova di Concentrazione quando una distrazione lo interrompe mentre lancia un incantesimo: se fallisce, l'incantesimo va perso come se fosse stato lanciato senza effetto. Oggi la scheda non mostra né il bonus di Concentrazione né le CD da superare. Il giocatore deve calcolarli a mano durante il combattimento, proprio quando la prova serve più spesso: se viene colpito, se lancia sulla difensiva o se è afferrato o intralciato.

## What Changes

- Calcolare per ogni classe incantatrice il bonus di Concentrazione: livello dell'incantatore della classe più il modificatore effettivo della caratteristica di lancio. È la stessa caratteristica che determina gli incantesimi bonus: Saggezza per Chierico, Druido e Ranger, Carisma per Bardo, Paladino e Stregone, Intelligenza per il Mago. Una classe personalizzata usa la caratteristica configurata o ereditata. I livelli negativi riducono il bonus di 1 ciascuno, come riducono il livello dell'incantatore effettivo.
- Aggiungere al pannello Incantesimi un comando «Concentrazione» che apre una consultazione a richiesta. Finché non viene aperta, la scheda non mostra bonus, tiro o CD: la prova serve solo in alcune situazioni e non deve occupare spazio fisso.
- Contrassegnare il comando con il bollino «i» di Informazioni, per chiarire che è uno strumento di consultazione e non un'azione sul personaggio.
- Mostrare nella consultazione il bonus della classe selezionata, con il dettaglio delle componenti, e un comando per tirare 1d20 + bonus con il lanciadadi della scheda. Il tiro chiude la consultazione e lascia in vista il risultato.
- Includere nella consultazione la Tabella delle CD delle prove di Concentrazione. Per un livello di incantesimo scelto, la tabella calcola le CD che dipendono solo da quel livello (lanciare sulla difensiva, intralciato, movimento vigoroso, maltempo) e mostra la formula di quelle che dipendono da un valore esterno (danni subiti, BMC dell'aggressore, CD dell'incantesimo che distrae).
- Gestire il ferimento dell'incantatore durante il lancio: per lanciare comunque l'incantesimo serve una prova con CD 10 + danni subiti + livello dell'incantesimo. Il giocatore inserisce i danni nella tabella e legge la CD già calcolata. I danni inseriti non modificano i punti ferita.
- Il tiro non registra né il successo né l'incantesimo perso. Le conseguenze restano decise al tavolo, come per gli altri tiri.

## Capabilities

### New Capabilities

- `concentration-checks`: la consultazione a richiesta con il bonus di Concentrazione per classe incantatrice, il tiro rapido della prova e la tabella di riferimento delle CD.

### Modified Capabilities

Nessuna. Il livello dell'incantatore (`spellcasting`) e la penalità dei livelli negativi sull'incantatore effettivo (`negative-levels`) restano come sono. La nuova capacità li usa senza modificarli.

## Impact

- `src/utils/spellcasting.ts`: nuova funzione pura per il bonus di Concentrazione con le sue componenti.
- `src/components/sheet/SpellsPanel.tsx`: comando «Concentrazione» che apre la consultazione. Il pannello riceve la callback `onQuickRoll`.
- `src/components/sheet/ConcentrationModal.tsx` (nuovo): bonus, tiro e tabella delle CD, sulla base di `SheetModal`.
- `src/data/concentrationDCs.ts` (nuovo): righe della tabella delle CD.
- `src/components/sheet/SheetBody.tsx`: passaggio di `onQuickRoll` a `SpellsPanel`.
- `src/index.css`: stile del bollino «i».
- Test Vitest per il calcolo e per il rendering del pannello e della consultazione.
- Nessuna modifica al modello dati, a Firestore o alle regole di accesso.
