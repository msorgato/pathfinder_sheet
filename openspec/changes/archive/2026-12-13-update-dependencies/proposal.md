# Proposal

## Why

Il registro npm segnala 26 aggiornamenti diretti nel frontend. Occorre verificarne la compatibilità e controllare separatamente le dipendenze delle Cloud Functions per preservare il comportamento della scheda.

## What Changes

- Aggiornare le dipendenze compatibili e i due lockfile, motivando le versioni rinviate.
- Limitare gli adattamenti a import, tipi, configurazione e chiamate equivalenti.
- Confrontare build, lint, test e flussi utente prima e dopo.

## Capabilities

### New Capabilities

Nessuna.

### Modified Capabilities

Nessuna. Restano invariati requisiti, logiche e dati.

## Impact

Sono interessati il client React, la pipeline Vite, i test Firestore e il pacchetto functions. Sono esclusi deploy, migrazioni dei dati e modifiche alle regole di accesso.
