# Tasks

## 1. Stato iniziale

- [x] 1.1 Eseguire npm ci, npm ls --depth=0 e npm outdated --include=dev nella radice e in functions. Registrare versioni e incompatibilità.
- [x] 1.2 Registrare gli esiti di npm run lint, npm run build, npm test con emulatore Firestore e npm --prefix functions run build. Annotare su dati di prova valori della scheda e flussi del punto 4.1.

## 2. Client e strumenti

- [x] 2.1 Aggiornare React, DOM, tipi, router e Zustand. Verificare build, navigazione e ricarica della scheda.
- [x] 2.2 Aggiornare Vite, plugin, Tailwind, PostCSS, font e Three con tipi. Controllare in preview layout, font e animazione dei dadi senza errori console.
- [x] 2.3 Allineare TypeScript, tipi Node, ESLint, plugin, Vitest e coverage secondo peer ed engines. Verificare npm ls, lint, build e test senza disattivare controlli.
- [x] 2.4 Aggiornare SDK Firebase e rules-unit-testing compatibili. Verificare npm run test:rules con emulatore e accesso con account di prova.

## 3. Cloud Functions

- [x] 3.1 Verificare engines e peer dei candidati inclusi i tipi e il compilatore. Aggiornare il pacchetto compatibile con Node 18 e controllare npm ci e npm run build in functions. Documentare eventuali rinvii.
- [x] 3.2 Verificare in emulazione con dati fittizi che throttleMessages, auditLog e deleteUserAccount conservino trigger ed effetti iniziali.

## 4. Integrazione

- [x] 4.1 Ripetere in preview accesso, modifica e riapertura di una scheda, confronto dei valori calcolati, tiro in lobby, chat e aggiornamento PWA. Confrontare con lo stato iniziale.
- [x] 4.2 Ripetere 1.1 e 1.2 dai lockfile aggiornati. Riportare differenze, aggiornamenti esclusi e verifiche bloccate. Controllare nel diff che ogni modifica al codice sia un adattamento API equivalente.
