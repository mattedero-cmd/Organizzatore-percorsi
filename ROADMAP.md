# ROADMAP

## V5 - Pianificazione multi-giorno (in corso)

Obiettivo: dato un insieme di tappe troppo grande per una sola giornata, suddividerle
automaticamente in più giornate e organizzarle per fare meno chilometri possibile.

Scelte di progetto (decise con l'utente il 2026-06-15):
- Base unica: ogni giornata parte e rientra a casa/ufficio (nessun pernottamento).
- Capienza giornata: finestra oraria esistente (startTime -> maxReturnTime), pranzo e soste inclusi.
- Numero di giornate: automatico.
- Ottimizzazione: minimizzare i chilometri totali (giornate anche sbilanciate).

Come funziona oggi, cosa e' stato provato e cosa no: `docs/MULTI_GIORNO.md` (fonte di verita').

Fatto: motore + API (v5.000), elenco giornate (v5.001), orari di apertura (v5.002), tappe spostate a mano (v5.003,
rifatto in v5.138), "Crea i giri" in una cartella (v5.106), piani salvati (v5.028 e v5.137), date e orari controllati
col motore del giro singolo (v5.138).

Da fare:
- [ ] Scambiare l'ordine delle giornate quando evita un cliente chiuso (da decidere con l'utente).
- [ ] Meteo per giornata nel piano (ora si vede solo nei giri creati).

## Fase 0 - Ordine progetto

Stato: in corso.

- Creare `PROJECT.md`.
- Creare `VISIONE_PROGETTO.md`.
- Creare `ROADMAP.md`.
- Creare `DECISIONI.md`.
- Stabilire che Codex aggiorna questi file dopo modifiche importanti.
- Riallineare una cartella Git vera con GitHub.

## Fase 1 - Rubrica clienti evoluta

Priorita: alta.

Obiettivo: trovare una tappa anche se l'utente ricorda il nome del locale o dell'attivita, non solo il cliente.

Attivita:

- Fatto 2026-06-02: fix stabile `v22`: la normalizzazione delle risposte API e stata spostata dentro `public/app.js`. Indirizzi, giri salvati, meteo, riepilogo e risultato percorso vengono convertiti in strutture sicure prima del render, evitando crash tipo `state.addresses.map is not a function`.
- Nota 2026-06-02: `address-response-guard.js` e stato un tentativo precedente e non deve essere ricaricato dall'HTML; la difesa corretta ora vive in `app.js`.
- Fatto 2026-06-02: aggiunto filtro archivio compatibile con l'attuale `app.js`, con lista chiusa di default, filtro cliente/sede e filtro citta. Il modulo `archive-filter-lite.js` non intercetta piu gli eventi dell'app e nasconde realmente le card visibili.
- Fatto 2026-06-02: aggiunto `contact-actions-lite.js` per telefono/email in modo compatibile con lo schema attuale. I dati vengono salvati nelle note come `Tel:`/`Email:` e mostrati con pulsanti `Chiama`/`Email` nella scheda contatto.
- Fatto 2026-06-02: aggiunto `route-stop-contact-lite.js` per mostrare `Naviga`, `Chiama` e `Email precompilata` nelle tappe del giro calcolato o aperto dai giri salvati. L'email usa data giro, orario di arrivo e nome tappa.
- Da completare: migrazione database nativa per campi `phone` ed `email`, cosi i contatti non dipendono piu dalle note.
- Aggiungere campi rubrica: `businessName`, `aliases`, `phone`, `email`, `favorite`, `lastUsedAt`.
- Aggiornare database SQLite/Postgres con migrazione.
- Aggiornare form archivio clienti.
- Aggiornare ricerca archivio.
- Aggiornare import Excel/clienti.
- Migliorare import contatti da `.vcf`, `.vcard` e `.csv`.
- Aggiungere creazione manuale veloce cliente da telefono.
- Aggiungere preferiti e recenti.

## Fase 2 - Ricerca vocale intelligente (annullata)

I comandi vocali sono stati eliminati il 2026-12-23 su richiesta del titolare: vedi D012 in `DECISIONI.md`.

## Fase 3 - Nuovo design mobile-first

Priorita: media-alta.

Obiettivo: avvicinare l'app al modello visivo allegato.

Schermate:

- Home/Dashboard.
- Archivio clienti.
- Percorso ottimizzato.
- Storico lavori.

Attivita:

- Ridisegnare navigazione inferiore con icone.
- Aggiungere dashboard con riepilogo giorno.
- Riorganizzare archivio in clienti, preferiti, recenti.
- Migliorare pagina percorso con mappa, tappe e navigazione.

## Fase 4 - Percorso e navigazione

Priorita: media.

Obiettivo: percorso piu vicino a Maps, senza perdere ottimizzazione e costi.

Attivita:

- Fatto 2026-06-02: disattivata la mappa interattiva interna nel risultato percorso, per evitare percorsi visivi incoerenti.
- Fatto 2026-06-02: aggiunta preferenza navigatore `Google Maps`/`Mappe Apple`, salvata nel browser e modificabile dal risultato e dalle impostazioni.
- Fatto 2026-06-02: sostituiti i doppi pulsanti Google/Mappe con un solo pulsante `Naviga` per ogni tappa e `Apri percorso` per il giro completo.
- Fatto 2026-06-03: eliminato il blocco su `Calcolo...` e `Carico giro e meteo` con fallback locale distanze, matrice tratte parallela, refresh meteo automatico con timeout e fallback per tappa.
- Fatto 2026-06-03: corretto `addressQuery()` per usare l'indirizzo completo quando non ci sono campi strutturati; prima trasformava molti indirizzi in sola `Italia`, producendo distanze da 0,2 km.
- Continuare a migliorare formato indirizzi per MapQuest.
- Valutare integrazione Google Maps solo se MapQuest resta impreciso.
- Salvare ordine manuale quando l'utente lo modifica.

## Fase 5 - Storico e gestione giri

Priorita: media.

Attivita:

- Fatto 2026-06-02: rinomina/elimina giri salvati sono gia presenti nell'app principale; disattivato `route-management-lite.js` per evitare pulsanti duplicati.
- Nota 2026-06-02: `saved-route-guard.js` e `saved-route-open-lite.js` sono stati tentativi precedenti e non devono essere caricati dall'HTML. Il render robusto dei giri salvati ora passa da `normalizeRouteResult()` in `app.js`.
- Eliminare giri salvati.
- Rinominare giri salvati.
- Filtrare per data, cliente, completato/annullato.
- Salvare meteo storico reale per giri passati.

## Fase 6 - Qualita dati

Priorita: continua.

Attivita:

- Pulire import Excel.
- Separare bene cliente, attivita, sede e indirizzo.
- Evitare duplicati.
- Aggiungere correzione guidata degli indirizzi.

## Fase 7 - Eventuale app iOS nativa

Priorita: futura.

Obiettivo: accedere alla rubrica iPhone con consenso nativo, se la sola importazione file non basta.

Attivita:

- Valutare wrapper Capacitor o app iOS dedicata.
- Richiedere permesso Contatti in modo nativo.
- Permettere scelta contatti dalla rubrica iPhone.
- Sincronizzare i contatti scelti con l'archivio clienti dell'app.

## Fase 8 - Menu impostazioni e guida

Priorita: prossima.

Obiettivo: sostituire la scheda separata `Impostazioni tariffe` con un menu a tendina/impostazioni generale.

Attivita:

- Creare un pulsante menu impostazioni nell'header.
- Spostare tariffe giornata dentro il menu.
- Spostare preferenza navigatore dentro il menu.
- Aggiungere sezione guida rapida: come creare un giro, usare archivio, aprire navigazione, modificare tariffe.
- Valutare se rimuovere la tab `Impostazioni tariffe` dalla barra inferiore dopo il nuovo menu.
