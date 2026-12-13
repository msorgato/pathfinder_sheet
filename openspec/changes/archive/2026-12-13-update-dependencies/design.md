# Design

## Context

Il frontend usa Node locale 25.9.0. Il pacchetto functions dichiara Node 18 e manca di node_modules. Il suo lockfile fissa firebase-admin 12.7.0, firebase-functions 6.6.0, TypeScript 5.9.3 e tipi Node 20.19.42.

## Goals / Non-Goals

Riprodurre entrambi gli ambienti con npm ci e verificare la parità funzionale. Escludere modifiche al runtime di produzione, ai calcoli, alla persistenza e ai contratti Firebase.

## Decisions

- Procedere per gruppi per isolare regressioni che un aggiornamento cumulativo renderebbe difficili da attribuire. Prima le 21 dipendenze entro intervallo, tra cui React e DOM 19.3.1, Router 7.18.7, Zustand 5.1.0, Vite 8.4.2 e Tailwind con plugin 4.3.5. Poi valutare i pin dei font 5.3.1 e Three con tipi 0.187.0 mantenendo versioni esatte.
- Verificare peer ed engines prima di superare i vincoli. Valutare Firebase 13.5.0 insieme a rules-unit-testing 6, TypeScript 7 con typescript-eslint e tipi coerenti con Node. Il registro propone coverage 5.1.2 e Vitest 4.1.12. Preferire una coppia compatibile verificata, senza forzare la risoluzione.
- Per functions confrontare Admin 14.6.0 e Functions 7.4.0 con Node 18 e le firme dei tre handler. Scegliere la versione stabile più recente compatibile per ogni gruppo. Rinviare e motivare ogni salto che richieda cambi di comportamento o runtime.

## Risks / Trade-offs

- Differenze grafiche o cache obsolete → confrontare scheda, dadi 3D e aggiornamento PWA in preview.
- Test Firestore dipendenti da servizi esterni → usare l'emulatore locale con dati di prova e distinguere blocchi ambientali da regressioni.

## Migration Plan

Conservare il diff di ogni gruppo. In caso di regressione ripristinare solo le modifiche del gruppo a manifest, lockfile e integrazioni, ripetere npm ci e rieseguire il controllo fallito. Nessun deploy.
