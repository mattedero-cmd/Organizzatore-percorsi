# VISIONE PROGETTO

## Visione

L'app deve diventare un assistente pratico per tecnici e installatori che fanno piu interventi nella stessa giornata.

L'utente deve poter scrivere poche parole, ad esempio:

```text
Aggiungi Bar Centrale Rovereto
Aggiungi Rossi Mario
Aggiungi Banca Intesa Trento
Domani parto da casa e voglio essere alla prima tappa 10 minuti prima dell'apertura
```

L'app deve riconoscere il cliente anche se l'utente ricorda solo:

- nome cliente;
- nome attivita;
- nome locale;
- sede/comune;
- indirizzo;
- alias o parole nelle note.

## Inserimento tappe desiderato

(I comandi vocali sono stati eliminati il 2026-12-23 su richiesta del titolare.)

Il flusso ideale e:

1. L'utente scrive poche lettere nella ricerca.
2. L'app cerca nella rubrica clienti usando cliente, attivita, sede, alias, note e indirizzo.
3. Se trova una corrispondenza buona, aggiunge la tappa.
4. Se trova piu possibili clienti, mostra una scelta rapida.
5. Se non trova nulla, propone di creare un nuovo cliente.

## Struttura rubrica desiderata

Ogni voce rubrica deve avere:

- nome cliente;
- nome attivita o locale;
- sede/comune;
- indirizzo completo;
- via e numero;
- CAP;
- provincia;
- nazione;
- alias/parole chiave;
- note;
- telefono opzionale;
- email opzionale;
- orari mattina;
- orari pomeriggio;
- durata abituale intervento;
- coordinate, se note;
- data ultimo utilizzo;
- preferito si/no.

## Esperienza utente desiderata

Stile mobile-first, vicino all'immagine allegata dall'utente:

- dashboard iniziale con lavori del giorno, km totali e prossimo appuntamento;
- archivio clienti con ricerca rapida, preferiti e recenti;
- percorso ottimizzato con mappa vera, tappe numerate e pulsanti di navigazione;
- storico lavori con giri completati, annullati e passati;
- palette blu/turchese, bianco e nero, con tema chiaro/scuro;
- icone semplici e leggibili;
- schermate meno dense, piu guidate.

## Problemi aperti

- La rubrica attuale non distingue ancora bene cliente, attivita/locale e alias.
- Serve una ricerca fuzzy piu robusta.
- Serve gestione dei casi ambigui: piu clienti simili.
- L'import Excel e utile ma va pulito con attenzione per fogli con colonne spostate.

## Stato infrastruttura (aggiornato 2026-06-02)

- GitHub: `mattedero-cmd/Organizzatore-percorsi`, branch principale `main`.
- Vercel: deploy automatico da GitHub su push a `main`.
- Database: Prisma Postgres su Vercel, nome `prisma-postgres-cobalt-globe`.
  Variabili: `RouteOrg_DATABASE_URL`, `RouteOrg_POSTGRES_URL`, `RouteOrg_PRISMA_DATABASE_URL`.
- PWA: cache v18, service worker attivo.
- Il progetto gira senza dipendenze di build: Node.js puro, no bundler.
