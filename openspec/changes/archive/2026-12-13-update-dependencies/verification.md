# Verifica del 13 dicembre 2026

## Ambiente e portata

Installazione pulita con npm ci e controllo npm ls --depth=0 e npm outdated --include=dev in entrambi i pacchetti. Client su Node 25.9.0. Compilazione e prova degli handler aggiornati anche su Node 18.20.8 temporaneo. Nessun deploy. I quattro file npm contengono tutte le modifiche di prodotto.

## Risultati

| Controllo | Prima | Dopo |
| --- | --- | --- |
| Build client e Functions | riuscite | riuscite |
| Vitest con Firestore | 377/377 | 377/377 |
| ESLint | 28 errori | stessi file, righe e regole |
| Scheda Ada | FOR 16 (+3), CA 10 | invariata |
| Modifica e ricarica | +5 PF temporanei | invariata |
| Lobby, messaggio e tiro in chat | 15 + 3 = 18 | 20 + 3 = 23 |
| Service worker aggiornato | in attesa | in attesa |

Un primo tentativo post-aggiornamento ha segnalato un errore in clearFirestore. La ripetizione isolata delle regole (8/8) e quella completa sono riuscite. Le prove in Edge headless hanno usato le build locali, una sessione Firebase simulata, Firestore emulato con lingua Java inglese e una nuova revisione simulata del service worker. Verificati caricamento font, scheda, canvas dei dadi e risultato del tiro. Esclusi OAuth reale, attivazione finale della revisione e servizi di produzione.

Con eventi sintetici sui gestori e Firestore locale, throttleMessages rimuove il messaggio 11 e auditLog registra library.created in entrambe le versioni. deleteUserAccount elimina le sottocollezioni iniziali e fallisce sul percorso documento non valido users/{uid}/profile in entrambe le versioni. Nessuna correzione della logica di cancellazione in questo intervento.

## Compatibilità

- Client aggiornato in 25 dipendenze dirette. TypeScript resta 6.0.3 perché typescript-eslint 8.75.0 richiede una versione inferiore a 6.1. Vitest e coverage restano allineati a 4.1.12 perché Vitest 5.1.2 esclude Node 25. Tipi Node aggiornati nella serie 24. Firebase 13 e i test delle regole richiedono un ambiente di sviluppo recente (Node almeno 24.12 per rules-unit-testing 6).
- Functions aggiornate in tre dipendenze dirette. Admin 14 richiede Node 22. Con Admin 13.10.0, due vincoli sulle dipendenze indirette mantengono compatibile l’intero lockfile con Node 18.20.8. Conservate le serie esistenti dei tipi Node e di TypeScript per evitare migrazioni del compilatore e del runtime. npm in esecuzione su Node 25 segnala la differenza dal runtime 18 dichiarato.
