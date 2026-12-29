# Design

## Context

- `resolveSpellcasting` restituisce già per ogni classe, base o personalizzata, la caratteristica di lancio (`ability`), la progressione e il livello massimo di incantesimo. `casterLevelFor(progression, classLevel)` applica la regola del livello dell'incantatore, che per la progressione ridotta è il livello di classe meno 3.
- `useDerivedStats` espone `mods` effettivi, con danni e risucchi di caratteristica già applicati, e `negativeLevels`. `SpellsPanel` usa già `derived.mods[ability]` per la CD degli incantesimi e mostra «Liv. incantatore effettivo −N» quando ci sono livelli negativi.
- I tiri rapidi passano da `onQuickRoll(RollRequest)` con `label`, `modifier` e `parts`. `SheetBody` lo passa ad abilità, combattimento, attacchi e abilità del personaggio, ma non a `SpellsPanel`. Il pannello lobby non mostra la scheda Incantesimi.
- `SheetModal` è il dialogo già usato dalla scheda: si chiude con ✕, con un clic fuori o con Esc. Il suo overlay ha `z-index: 9999`, mentre il reveal del tiro ha `z-index: 80` e quindi resterebbe coperto.

## Goals / Non-Goals

**Goals:**
- Tenere il calcolo in una funzione pura e testabile, separata dal componente.
- Riusare il formato `RollRequest` con `parts`, così il reveal del tiro mostra le componenti come per gli altri tiri.

**Non-Goals:**
- Talenti o capacità che modificano la Concentrazione, come Incantesimi in Combattimento o i bonus di razza: oggi non esistono né nei dati né tra i modificatori personalizzati.
- Confronto automatico tra tiro e CD, o perdita automatica dell'incantesimo.
- Prove di Concentrazione per mantenere incantesimi a durata «concentrazione»: la regola fornita copre il lancio. La stessa voce di bonus resta comunque usabile al tavolo.
- Il tiro di Concentrazione nel pannello lobby.

## Decisions

1. **Funzione `concentrationBonus` in `src/utils/spellcasting.ts`.** Riceve la classe risolta, il livello di classe, il modificatore effettivo e i livelli negativi. Restituisce `{ total, parts }`, con `parts` composto da `Livello incantatore`, il modificatore etichettato con la caratteristica e, se diverso da zero, `Livelli negativi`. Il risultato si traduce direttamente in `RollRequest.parts` e nella scomposizione mostrata. *Alternativa scartata:* aggiungerlo a `derivedStats`, che è per personaggio mentre il bonus dipende dalla classe. Calcolarlo per ogni classe in `derivedStats` duplicherebbe la risoluzione già fatta nel pannello.
2. **Livelli negativi sottratti al bonus, senza toccare `casterLevel()`.** La spec `negative-levels` lascia il livello dell'incantatore nominale e mostra a parte quello effettivo. La sottrazione resta quindi una voce separata della scomposizione. *Alternativa scartata:* modificare `casterLevel()`, che cambierebbe slot e altri usi esistenti.
3. **Consultazione a richiesta in un dialogo.** Un nuovo componente `ConcentrationModal`, basato su `SheetModal`, contiene bonus, tiro e tabella delle CD. `SpellsPanel` aggiunge alla barra informativa solo il pulsante «Concentrazione», senza valori, e monta il componente quando serve. Smontarlo alla chiusura azzera livello scelto e danni. *Alternative scartate:* un badge con il bonus sempre visibile e una sezione espandibile nel pannello, che occupano spazio fisso per una prova occasionale; un'opzione per attivare la funzione nelle impostazioni, che andrebbe salvata e non corrisponde a una consultazione al momento del bisogno.
4. **Il tiro chiude il dialogo.** Il pulsante «Tira» chiama `onQuickRoll` e poi `onClose`, altrimenti il dialogo coprirebbe il reveal. L'etichetta del tiro è «Concentrazione (‹Classe›)». Senza `onQuickRoll` il pulsante non compare. `SheetBody` passa `onQuickRoll` a `SpellsPanel`. *Alternativa scartata:* cambiare gli `z-index`, che toccherebbe tutti gli altri dialoghi.
5. **Tabella delle CD come dati statici.** Le righe stanno in `src/data/concentrationDCs.ts`: `{ id, label, base?, multiplier?, formula? }`. Una riga con `base` si calcola come `base + multiplier × livello`, una con `formula` mostra il testo con il livello sostituito. Fa eccezione «Ferimento», che diventa un numero quando ci sono i danni (decisione 7). Il selettore va dal livello minimo della classe (0 se la tabella degli slot del livello 20 ha il livello 0, altrimenti 1) al massimo, con il livello 1 selezionato all'avvio.
6. **Etichette e ordine del manuale.** Le righe riprendono alla lettera la tabella riportata nella spec, da «Lanciare sulla difensiva» a «Intralciato».
7. **Danni subiti come campo della riga «Ferimento».** Un campo numerico intero, vuoto all'avvio, tenuto nello stato locale del componente: con un valore positivo la riga mostra la CD, altrimenti la formula. *Alternativa scartata:* leggere i danni dai punti ferita della scheda, che non dicono quali danni sono arrivati durante il lancio. «Danni continuati», BMC dell'aggressore e CD dell'incantesimo che distrae restano formule, per non riempire la tabella di campi.
8. **Bollino «i» dentro il pulsante.** Il bollino è uno `<span aria-hidden="true">` con una classe `info-badge` in `src/index.css`, basata sui colori del tema come `.stat-breakdown-btn`. Il pulsante ha `aria-label` «Concentrazione: informazioni sulla prova». Nel progetto non esiste un bollino informativo da riusare; la classe resta generica, così altre voci di supporto potranno adottarla. *Alternative scartate:* un pulsante «i» separato dall'etichetta, che darebbe due comandi per la stessa azione e un bersaglio piccolo su mobile; l'emoji ℹ️, che cambia aspetto da un sistema all'altro e non segue il tema.

## Risks / Trade-offs

- [Un futuro talento come Incantesimi in Combattimento richiederà un bonus condizionale, valido solo sulla difensiva.] → `parts` è già una lista: un bonus situazionale si potrà aggiungere come nota della riga «Lanciare sulla difensiva» senza cambiare la firma.
- [Dopo il tiro la CD non è più in vista.] → Il giocatore la legge prima di tirare e può riaprire la consultazione, che riparte però dai valori iniziali.
- [Tabella di 12 righe su schermi piccoli.] → `SheetModal` scorre già al suo interno e su mobile si apre dal basso.
- [Bonus negativo con caratteristica molto bassa.] → È ammesso dalle regole. Il segno viene mostrato esplicitamente con il formato `modStr` già in uso.

## Migration Plan

Nessuna migrazione: valori derivati, nessun dato salvato. Il rollback consiste nel ripristinare il commit.
