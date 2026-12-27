# Istruzioni per Claude — Organizzatore Percorsi

> **Nota per Claude**: questo file va letto all'inizio di ogni sessione.
> Durante il lavoro, se scopri qualcosa di importante che potrebbe servire in futuro
> (un bug ricorrente, una regola implicita dell'utente, un'architettura non ovvia,
> una preferenza stilistica), **aggiornalo in autonomia** prima di fare il commit finale.
> Non serve chiedere permesso — è tuo compito tenerlo aggiornato.

---

## Setup obbligatorio — eseguire subito in ogni nuovo container/sessione

```bash
bash scripts/install-hooks.sh
```

Questo installa il hook `pre-commit` che blocca il commit se le regole non sono rispettate:
- versione app non aggiornata in app.js
- CHANGELOG.md non aggiornato
- service-worker.js e index.html non allineati
- multiplo di 10: sezione "Novità" mancante in renderMenuInfo()

---

## Regole operative — da seguire SEMPRE

### 1. Versione app
- La versione corrente è in `public/app.js` → funzione `renderMenuInfo()`.
- **Ad ogni fix o modifica**, incrementa il patch di 1: `v4.002` → `v4.003`
- Formato: `v[major].[patch tre cifre]` — es. `v4.001`, `v4.002`, …
- Il major cambia solo se l'app cambia radicalmente (nuova struttura, refactor totale).
- Aggiorna anche la data se il mese è cambiato (es. `giugno 2026`).
- Aggiorna anche l'etichetta "Novità vX.XXX" nella stessa funzione se hai aggiunto funzionalità.

### 1b. Changelog — regola OBBLIGATORIA
- **Ad ogni fix**, aggiungi una riga in `CHANGELOG.md` con versione, data e descrizione breve.
- **Ogni 10 fix** (v4.010, v4.020, …): aggiorna la sezione "Novità" in `renderMenuInfo()` con un riassunto dei fix degli ultimi 10.
- **Ogni 100 fix** (v4.100, v4.200, …): scrivi un riassunto totale nella stessa sezione, sostituendo i riepiloghi parziali.
- Il `CHANGELOG.md` è la fonte di verità — non affidarti al contesto della sessione.

### 2. Service Worker e asset versioning
Ad ogni modifica a `public/app.js` o `public/styles.css`, aggiorna **sempre**:
- `public/service-worker.js`: incrementa `CACHE_NAME` (es. `v200` → `v201`) **e** le query string (`?v=20260608-771` → `?v=20260608-772`)
- `public/index.html`: aggiorna le stesse query string — devono essere **identiche** a quelle in `service-worker.js`

Se dimentichi questo passaggio, gli utenti continuano a vedere la versione vecchia dalla cache PWA.

### 3. Sicurezza — non committare mai
- Chiave Google Maps API (`AIzaSy...`) — solo Vercel env vars (`GOOGLE_MAPS_API_KEY`)
- `OPENAI_API_KEY` — solo Vercel env vars (dalla v5.130 non la usa più nessuno: comandi vocali eliminati)
- `ADMIN_SECRET` — solo Vercel env vars
- Indirizzi personali, coordinate di casa o dati identificativi dell'utente

### 4. Branch e deploy
- **Push direttamente su `main`** — deploy automatico su Vercel, visibile a tutti gli utenti.
- Esiste anche il branch `dev` (anteprima Vercel separata), ma si usa **solo quando l'utente chiede esplicitamente** di lavorare in staging prima di rilasciare.
- Non creare PR a meno che l'utente non lo chieda esplicitamente.
- **Vercel è sul piano gratuito (Hobby)**: da un repository PRIVATO pubblica solo i commit il cui autore è il titolare
  dell'account (documentazione Vercel, "Troubleshoot project collaboration"); da uno pubblico accetta qualunque autore,
  com'è stato finora. Se il repository diventa privato: commit a nome del titolare, con il suo consenso, e controllare
  subito che il primo rilascio arrivi davvero online (stato `BLOCKED` = rifiutato).

### 5. Stile UI — preferenze dell'utente
- L'app ha uno stile coerente e minimalista. **Non introdurre** card con titolo in grande, sfondi pesanti o badge decorativi non presenti altrove nell'app.
- I componenti nuovi devono sembrare nativi all'app: stessi colori CSS var, stesso border-radius, stessa densità visiva.
- L'utente nota subito quando qualcosa "non è in linea col resto" — prima di aggiungere un nuovo componente, guarda come sono fatti quelli simili già esistenti.
- **Proposte di nuova interfaccia (dicembre 2026)**: chieste dall'utente ("non è molto intuitiva"), consegnate come bozza cliccabile privata "App percorsi: proposte interfaccia" (nei suoi artifact). **Le quattro schermate sono approvate e realizzate**: "Nuovo giro" (v5.132), "Giro calcolato" (v5.133), "Oggi" (v5.134), "Salvati" e "Archivio" (v5.135). Anche gli ultimi due punti (testi più scuri in tutta l'app, scheda "Percorso" → "Nuovo") sono approvati e realizzati (v5.136): la proposta è completa.
- Niente emoji nell'UI (se non già presenti) — usare icone SVG inline tramite la funzione `_svg()` e l'oggetto `I` già definiti in `app.js`.

---

## Architettura del progetto

```
public/
  app.js              # SPA intera — tutta la logica frontend
  styles.css          # CSS unico
  index.html          # Entry point PWA
  service-worker.js   # Cache PWA
  manifest*.webmanifest  # uno per stile di icona (vedi "Impostazioni, colori e icona")
  icons/              # icon-180|192|512|maskable (PNG, 4 stili) + icon-192*.svg per le anteprime
  admin/
    index.html        # Pannello admin separato
    app.js            # Logica admin

server/
  index.js            # Tutte le route API in requestHandler (esportato); http.Server SOLO in locale
  db.js               # Accesso DB: SQLite (locale) / PostgreSQL (Vercel)
  auth.js             # hashPassword, verifyPassword, generateToken
  planner.js          # Logica pianificazione percorso e soste
  multiDayPlanner.js  # Pianificazione multi-giorno (V5) — vedi sotto

api/
  index.js            # Entry Vercel (v5.080): funzione serverless nativa → requestHandler
```

> **Deploy su Vercel (v5.080)**: `vercel.json` usa `functions` + `rewrites` (NON più
> `builds`/`routes` legacy): `/api/(.*)` → `api/index.js` (maxDuration 60), `/share/(.*)` →
> `/index.html`, statici serviti dalla piattaforma da `public/`; `headers` dà a quelle pagine le stesse intestazioni
> di sicurezza che il server mette alle sue (v5.137). NON reintrodurre l'export
> di un `http.Server` con `listen()`: era il livello dove le richieste restavano appese
> (il bridge del runtime le proxava e ogni errore fuori handler le lasciava senza risposta).
> In `server/index.js` restano: watchdog per-richiesta (25s/60s), `forceEnd`/`sendJson`
> mai-throw, URL parse con base fissa `http://internal` dentro try.

> **Multi-giorno (V5):** prima di toccare `server/multiDayPlanner.js`, l'endpoint
> `/api/plan-multiday` o la UI `renderResultMultiDay`, **leggi SEMPRE `docs/MULTI_GIORNO.md`**
> (fonte di verità: modello mentale dell'utente, vincolo sui test offline, criterio "sul corridoio",
> approcci già falliti da non ripetere) e **aggiornalo** dopo ogni modifica.

---

## Database

- **Locale**: SQLite in `./data/work-routes.sqlite`
- **Produzione** (Vercel): PostgreSQL via env var `DATABASE_URL`
- Il codice in `db.js` gestisce entrambi — usa `getDbMode()` per distinguere
- Le migrazioni sono in `migrateAuth()` in `db.js` — vengono eseguite all'avvio
- Per aggiungere una colonna: aggiungi `ALTER TABLE ... ADD COLUMN ...` dentro `migrateAuth()` con `IF NOT EXISTS` (SQLite) o `DO $$ ... EXCEPTION WHEN duplicate_column` (Postgres)
- ⚠️ **REGOLA CRITICA (v5.077)**: le migrazioni girano SOLO quando `SCHEMA_VERSION` (in cima a `db.js`) cambia — l'esito è registrato nella tabella `schema_meta` e i cold start successivi le saltano (1 query invece di ~100: era la causa dei 504 a catena e del consumo folle di operazioni Prisma). **Se aggiungi/modifichi una migrazione DEVI incrementare `SCHEMA_VERSION`**, altrimenti in produzione non verrà mai eseguita.
- ⚠️ **Postgres (v5.078)**: lo schema Postgres vive SOLO in **`PG_SCHEMA_DDL`** (db.js) — un'unica stringa idempotente applicata in 1 round-trip. Per aggiungere una colonna in Postgres: aggiungi `ALTER TABLE ... ADD COLUMN IF NOT EXISTS ...` dentro `PG_SCHEMA_DDL` **e** la corrispondente migrazione SQLite in `migrate*()`, **e** incrementa `SCHEMA_VERSION`. (`initPostgresDb` non esiste più.)
- Il pool pg ha `query_timeout: 8000`: query appese → errore leggibile, non 504. Un boot fallito viene ritentato dopo 30s (`ensureInit` in `index.js`).
- **`ensureInit` è UNA sola inizializzazione condivisa** (v5.132) dalle richieste che arrivano insieme: prima ognuna faceva la sua e, se una falliva, l'istanza rispondeva 503 a tutti anche se un'altra era riuscita.
- **`/api/health` (v5.078) NON fa init/migrazioni**: usa `quickDbCheck()` (connessione dedicata, timeout 4s+4s) → risponde sempre entro ~8s con l'errore DB reale in `dbError`. È lo strumento di diagnosi principale quando "l'app non va".

---

## Soste e pause pranzo — architettura (v5.053)

Le soste (`type:"rest"`) e le pause pranzo (`type:"lunch"`) sono **vere tappe del giro**, con comportamento **uniforme** tra riempimento automatico da archivio e scelta manuale da Maps.

- **Planner** (`insertBreaks` in `planner.js`): decide *dove* va la pausa (in base a guida/lavoro cumulati e finestra pranzo) e prova a riempirla dall'**ARCHIVIO** (`addressType:"rest"` / `"restaurant"`, oppure `isRestStop`/`isLunchStop`). **Solo archivio, niente Places API** (rimossa in v5.048 su richiesta utente).
  - `findNearestRestStop(restStops, ...)` → **ritorna un ARRAY** ordinato per distanza (aperti prima, poi orario sconosciuto). `tryInsert` prende il primo spot non già usato.
  - `makeLunchEntry` cerca tra `restaurantStops`, calcola il travel reale del detour (haversine /50km/h, "sul percorso" se perp ≤ 2 km), valida orari con `candidateCloseMin`.
  - Break riempito da archivio → `placeAssigned:true`, `addressId`, `weeklyHours`, `notes`, travel reale. Nessun match → break **neutro** (`placeAssigned:false`, posizione stimata midpoint).
- **Client (v5.133)**: ogni pausa è una riga dell'elenco (`[data-pause="<indice riga>"]`) che apre `openPauseSheet(i)`: posto sulla mappa (`openBreakPicker(i)` → `openMapPicker`), spostamento nell'ordine, ora e durata del pranzo, "Togli". Con un luogo ha anche il pulsante "Naviga".
- **Conversione** (`rebuildStopsFromResultRows`):
  - **SOSTA** scelta **manualmente da Maps** (`userPicked:true`) → diventa una **tappa fissa persistente** (il planner non può ri-derivarla, non è in archivio).
  - **PRANZO scelto a mano (v5.085)**: NON diventa una tappa. Cambiare il locale del pranzo deve tenere l'**orario** invariato (bug storico: diventava una tappa senza finestra e, se un cliente era spezzato dalla chiusura, il merge lo spostava a fine giornata). Ora il locale scelto viaggia come **`lunchFixedSpot`** nel payload `/api/plan` e il replan usa **`lunchBreak:true`**: il planner (`makeLunchEntry`, short-circuit in cima) tiene la posizione **temporale** calcolata (metà giornata / gap chiusura) e forza **solo** la posizione geografica. Persistenza: la riga pranzo materializzata porta `userPicked:true`; `buildReplanPayload` ri-deriva `lunchFixedSpot` da quella riga (nessuno stato globale, quindi niente residui tra giri diversi). Eliminare il pranzo → `lunchBreak` segue lo stato corrente del giro (eliminato resta eliminato).
  - break da **archivio o neutri** → scartati e **ri-derivati** dal planner ad ogni replan (restano gestiti automaticamente e modificabili).
- Le righe break materializzate (`planner.js`, blocco `result.push`) propagano `weeklyHours`, `notes`, `addressId`, `placeAssigned`, `userPicked`.
- **Soste automatiche on/off per giro (v5.087)**: le soste (`type:"rest"`) sono ri-derivate a ogni replan dalla guida cumulata, quindi eliminarne una la faceva **ritornare**. Ora esiste il flag di giro **`restBreaks`** (default `true`): il payload `/api/plan` lo passa, `insertBreaks` salta ogni sosta automatica se `false` (guardia in cima a `tryInsert`), e `planRoute` lo **echo-a** nel risultato (persiste al salvataggio). Client: interruttore "Soste automatiche" in "Modifica giro"; il valore vive nel giro (`result.restBreaks`), non nello `state`; eliminare una sosta **automatica** (`!userPicked`) disattiva `restBreaks` per il giro (le soste **scelte a mano** restano tappe reali e si eliminano singolarmente).

> Non reintrodurre la ricerca automatica via Places API: l'utente vuole esplicitamente solo l'archivio in automatico, e la scelta manuale via picker.

### Pause e orari dei clienti (v5.127) — regola: una pausa non fa trovare chiuso un cliente
- **Pranzo a orario fisso** (predefinito "alle 12:30") con un lavoro in corso: si finisce prima se
  mancano ≤15 min (`SHORT_SLICE`), se il resto cadrebbe a cliente chiuso o se è la prima tappa appena
  iniziata; si mangia prima se è iniziato da ≤15 min e poi ci sta ancora; altrimenti si divide.
- **Soste automatiche**: `wouldMissClosing`/`wouldMissAppointment` le rimandano se spingono un
  intervento oltre la chiusura (`closesAt`) o fanno tardare un appuntamento a orario fisso.
- In `applyInsertions` il lavoro tolto alla mattina di una tappa a cavallo della chiusura si recupera
  alla riapertura; se resta uno sforamento c'è SEMPRE un avviso. Tolleranza sulla chiusura: 10 min.
- Orari richiesti: `limitWindows` è l'unico posto che combina "Dalle"/"Alle" (anche da soli) con gli
  orari della sede; lo usa anche il multi-giorno. `closingMinutes` tratta "00:00" come fine giornata.
- Oltre 7 tappe l'ordine passa da `improveOrder` (punteggio reale, max 1,5 s): non tornare al solo
  "vai alla più vicina".
- **Nel motore gli orari sono MINUTI (v5.138)**: `evaluateOrder`, `insertBreaks` e ciò che chiamano lavorano in minuti,
  che dopo mezzanotte continuano a crescere; solo l'ultima riga di `planRoute` li scrive "HH:MM". Mai `parseTime` su un
  orario calcolato: un giro finito di notte restava senza pranzo e senza soste. Fine della giornata: `endMinutes(summary)`;
  nel client `minutesLate(giro)`.
- **Pomeriggio non indicato** (`knowsAfternoon`, v5.138): si suppone la ripresa dopo pranzo solo per chi non ha un pomeriggio
  in nessun giorno. A chi chiude il mercoledì pomeriggio si finiva il lavoro alle 14 a porte chiuse.
- **Tempi stimati** (v5.138): se Google non dà la strada di un tratto, `mapMode` contiene `local-estimate` e le due schermate
  lo dicono (`hasGuesses`).

---

## Sessioni utente e modello dati (ONLINE-FIRST, v5.080)

- **L'app è ONLINE-FIRST per decisione del titolare** (dopo il guasto dell'era local-first
  v5.065-5.079): il server è la fonte dei dati, il login è la porta d'ingresso. NON
  reintrodurre modalità locale/utenti fittizi/sync in background senza sua richiesta esplicita.
- **Il motore senza rete è stato ELIMINATO (v5.137)**: niente più `_isLocal`, `localApi`, outbox, sync. Resta solo il
  recupero dei dati che il guasto poteva aver lasciato sul telefono: `checkDevice` guarda il vecchio IndexedDB
  (`readOldDb`) e, SOLO se c'è qualcosa che manca al server, Account lo propone con i numeri (`offerDevice`). Si aggiunge
  soltanto ciò che manca (`loadFromDevice`): mai sovrascrivere contatti, giri o impostazioni più recenti.
- **Avvio** (`init` → `start`): la schermata di accesso compare SOLO con un 401 da `/api/auth/me`. Ogni altro errore, o
  nessuna risposta, è "Il server non risponde — Riprova" (`renderServerDown`, MAI silenzio): prima un errore del server
  sembrava una disconnessione.
- Senza sessione: `render()` mostra `renderAuthScreen` (body.auth-only nasconde header/tab). Un 401 da `api()` passa da
  `signedOut(motivo)`, che chiude anche pannelli, menu e avvisi rimasti aperti sopra l'accesso.
- **Impostazioni e configurazione che non arrivano**: `state.settingsLoaded` dice se le impostazioni a schermo sono quelle
  vere; il modulo si apre solo passando da `settingsReady()`, che le richiede se mancano (salvare senza averle ricevute
  scriverebbe i valori di fabbrica al posto dei suoi). `loadMissing`
  richiede ciò che manca al ritorno della rete, alla ripresa e aprendo "Nuovo".
- **`applySettings(s)`** è l'unico punto che applica le impostazioni arrivate dal server; non tocca il giro che si sta
  scrivendo (prima salvarle riaccendeva il pranzo appena spento).
- Lato server il fallback `user_id=1` è RIMOSSO: endpoint dati → 401 senza sessione.
  `/api/config` e `/api/health` pubblici (health usa `quickDbCheck`, niente init).
- Token casuale 32 byte hex, cookie `HttpOnly; SameSite=Lax`, 30 giorni sliding
  (ogni `/api/auth/me` estende la sessione).
- **Errori del server (v5.137)**: `userError(status, frase)` per ciò che l'utente deve leggere; tutto il resto diventa un
  500 con una frase in italiano, e il testo tecnico va in `detail` e nei log. Mai far arrivare a schermo un errore del
  database.
- **Limite accessi (v5.129)**: conta solo i tentativi FALLITI, per indirizzo+utente (`clientIp`
  legge `X-Forwarded-For`: `socket.remoteAddress` su Vercel è il proxy, uguale per tutti).
- **Ripresa dell'app** (`onAppResume`, da `visibilitychange`/`pageshow`): riallinea la data proposta, "Oggi" e
  gli elenchi e controlla se c'è una versione nuova. Il service worker nuovo fa comparire l'avviso
  `showUpdateNotice` (mai ricaricare da soli: si perderebbe il percorso che si sta scrivendo).

## Indirizzi che Google non trova (v5.129)

- `resolvePlace` (googleMapsService.js) può restituire il **segnaposto** `source:"local-estimate"`:
  chi pianifica deve controllare **`isLocated(c)`** e fermarsi. `/api/plan` risponde **422** con il nome
  della tappa se l'indirizzo è sconosciuto, **503** se è Google a non rispondere. Mai calcolare un giro
  su una posizione inventata (succedeva in silenzio: km e orari falsi).
- `googleLocate`: geocodifica → ricerca luoghi (`findplacefromtext`) → cache in memoria (500 voci).
- Nel multi-giorno le tappe non localizzabili restano fuori ed elencate in `unassignedNoCoords`.

---

## Frontend — pattern importanti in app.js

- **`state`**: oggetto globale con tutto lo stato dell'app
- **`render()`**: funzione di re-render principale — chiamata dopo ogni cambio di stato
- **`api(path, options)`**: wrapper fetch con gestione 401/errori
- **`_svg(path, size)`**: genera SVG inline da path SVG; `I` è l'oggetto con le icone nominate
- **`showToast(msg)`**: mostra un toast temporaneo
- **`normalizeSavedRoute(r)`**: normalizza un giro salvato per la visualizzazione
- **Ricalcolo di un giro — UN SOLO percorso (v5.128)**: `buildReplanPayload(route, changes)` costruisce la richiesta partendo dal giro salvato, `runReplan(payload)` la esegue. Li usano tutti: `replanFromResult`, cambio data dalla scheda salvata, pranzo, soste. `changes` accetta anche `stopEdits` (tappe modificate: chiave → tappa), `addStops` e `leadStopUid` (quale tappa è "per prima"). **Non costruire mai un payload `/api/plan` a mano per un giro esistente**: prima ce n'erano cinque versioni e ognuna perdeva qualche impostazione. Finché il server non risponde, a schermo non cambia nulla.
- Aprire/mostrare un giro passa sempre da `showRouteResult(route)`, che azzera le modifiche in sospeso di un altro giro.
- Elenchi dal server (`savedRoutes`, `folders`, `allAddresses`): `refreshList(key, path)` — se la rete manca tiene quelli che c'erano (mai svuotarli) e scarta le risposte arrivate in ritardo. Dopo una modifica confermata dal server si scrive la voce con **`setInList(key, id, voce)`**, mai a mano in `state`: un elenco chiesto prima la riporterebbe indietro. I contatti si salvano con `saveContact`, si rileggono con `refreshContacts`.
- **Eliminare**: `deleteWithUndo(key, id, …)` toglie subito la voce e la cancella sul server dopo 6 secondi, cambiando schermata o uscendo (`finishRemoval`). Nelle prove: cambiare scheda prima di guardare il server.
- **Testo o HTML**: ciò che arriva dal server (anche da un giro ricevuto da altri) passa sempre da `escapeHtml`, `isTime` o `Number`. Le funzioni che finiscono in `Html` (e `nameWithPlace`) danno HTML già pronto: non ripassarle in `escapeHtml`, si vedrebbe il codice (successo con l'orario di lavoro in "Oggi").
- **Comandi vocali eliminati (v5.130, richiesta dell'utente)**: non riproporli.
- **Telefoni**: `formatPhoneForWhatsApp`/`detectPhoneType`. Un numero di 9-10 cifre che comincia per 3 è un cellulare
  italiano ANCHE se comincia per 39 (391, 392, 393…): il 39 è un prefisso solo se il numero è più lungo. Con `+` o `00`
  il prefisso è quello scritto (prima un +43 diventava 3943).

### Impostazioni, colori e icona (v5.137)
- `state.preview` = tema e colori che si stanno provando: `applyTheme()` li mostra ma non li salva da nessuna parte.
  Uscendo senza salvare tornano quelli di prima (`leaveSettings`), con l'avviso "Impostazioni non salvate — Salva".
- Il modulo è `novalidate`: un numero fuori dai passi (95 minuti) bloccava "Salva" senza dire niente. I limiti li
  applica il modulo quando si lascia il campo.
- I colori aziendali si salvano solo se scelti; il secondario si può togliere.
- **Icona dell'app**: 4 stili, ognuno con PNG 180/192/512/maskable (iPhone non usa gli SVG per la schermata Home) e un
  manifest suo con lo stesso `id`. `setAppIcon` (in `index.html`) sceglie prima che la pagina si disegni, `useIconStyle`
  dopo. Un'icona già sulla schermata Home non cambia da sola: va tolta e aggiunta di nuovo.

### Schermata "Nuovo giro" (v5.132)
- Blocco `── render: nuovo giro ──` di `app.js`; stili `ui-*` in fondo a `styles.css`. Sono i comandi da **riusare** nelle prossime schermate: `lineHtml`, `stepperHtml`+`bindSteppers` (− valore +, passi di 5 min, il campo orario vero è trasparente sopra la scritta), `switchHtml`, `segHtml`, `openSheet`/`closeSheet` (pannello dal basso), `showActionToast` (avviso con "Annulla").
- **Si scrive direttamente in `state.route`**: niente lettura del modulo all'invio. Dopo una modifica si ridisegna solo il pezzo toccato (`refreshRouteDays`, `refreshRouteOptions`, `refreshRouteStops`, `refreshRouteResults`), mai `render()`: farebbe perdere il fuoco a chi scrive.
- **Una sola ricerca** (`createFinder`): archivio + Google (`googleSuggestions`: 3 lettere, attesa 300 ms, sessione unica per ricerca e dettagli, limite 12 s, messaggi propri se Google tace). La usano le tappe e la scelta di partenza/arrivo.
- **Archivio solo se lo chiede l'utente**: "Salva e aggiungi" o "Salva anche in archivio". Passano tutti da `manualStop`/`saveContact` (uno alla volta: niente doppioni con due tocchi).
- `state.archiveLoaded`: "contatti non ancora arrivati" non è "archivio vuoto"; aprendo la ricerca si riprova.
- **Colori**: solo le variabili `--ui-*`, che derivano da quelle del tema (14 temi, giorno e notte). Contrasto dei testi ≥ 4,5:1, in tutta l'app (v5.136):
  - testo secondario → `--muted` (o `--ui-sub`, che è lo stesso): in ogni tema è 54% testo + 46% del grigio di una volta, almeno 6,8:1 sul fondo. **Mai schiarire una scritta con `opacity`**;
  - scritte colorate → `--ui-strong`, non `--accent` né `--primary` (nei temi chiari non si leggono);
  - rosso di errori ed "Elimina" → `--ui-bad`/`--ui-del`; ambra degli avvisi → `--ui-alert`; interruttore spento → `--ui-off`.
- I colori aziendali li calcola `applyBrandColors`: sfondo appena tinto, scritte schiarite o scurite finché si leggono, testo dei pulsanti (`--ui-main-text`) bianco o scuro. Quindi: mai bianco fisso su `--ui-main`, e provare anche con un giallo e un blu scuro, giorno e notte.
- `.ui-bar` ("Calcola il giro") è `fixed` sopra la barra delle schede (`--tabs-h`): `sticky` finiva dietro o staccata. Avvisi e pannelli ne tengono conto.

### Schermata "Giro calcolato" (v5.133)
- Blocco `── render: giro calcolato ──` di `app.js`; stili `giro-*` e gli `ui-*` di "Nuovo giro". `renderResult` disegna la cornice una volta, `refreshGiro()` ridisegna elenco/mappa/ordine e la barra: mai `render()` per una modifica.
- **Le modifiche non toccano `state.result`**: vivono in `state.giro` (`newGiro()`: `form`, `stops`, `added`, `order`, `lunchMoved`). `pendingChanges()` le traduce per `buildReplanPayload` contando solo le DIFFERENZE; `applyGiro()` ricalcola, `cancelGiro()` le butta. Il giro a schermo cambia solo quando il server ha risposto.
- **Comandi in comune con "Nuovo giro"**, che ricevono l'oggetto su cui scrivere (`state.route` o la copia): `dayPickerHtml`/`bindDays`, `routeOptionsHtml`/`optionClick`, `openEndpointSheet`, `openStopSheet`, `openManualSheet`, `stopResultsHtml`/`addFoundStop`. Una modifica lì vale per tutte e due le schermate: provarle entrambe.
- **`routeLegs`/`asShown`**: il planner scrive tutta la guida sulla tappa dopo la pausa; qui si divide fra prima e dopo, così strada e orari tornano. Elenco, stampa, WhatsApp ed email usano `asShown(normalizeSavedRoute(...))`: non leggere `arrivalTime`/`driveMinutes` grezzi per mostrarli.
- Una tappa divisa (mattina/pomeriggio) ha i comandi solo nella prima parte, con lo stesso numero.
- Testi dei pannelli: il titolo è `sticky` (`.ui-sheet-head`), X e "Ricalcola" sempre visibili.

### Schede e schermate (v5.134)
- Schede in basso: `today`, `route` (dalla v5.136 si chiama **"Nuovo"**, prima "Percorso"), `saved`, `archive`. **La scheda "Risultato" non esiste più**: `result` (il giro) e `multiday` (il piano di più giorni) sono schermate aperte DENTRO una scheda. `state.giroTab` dice in quale è aperto il giro, `state.planOpen` se il piano è aperto in "Nuovo".
- `setActiveTab(x)` mostra una schermata; `openTab(scheda)` è il tocco sulla barra (riprende ciò che era aperto lì, ricerca compresa; un secondo tocco torna all'inizio); `goBack()` è la freccia in alto. Per aprire un giro: `showRouteResult(route, { sameRoute, tab, stop })` o `openSavedRoute(id)`; per il piano: `showMultiDayPlan(res)`.
- Lo stesso giro con modifiche in attesa si riapre com'era (`reopenGiro`), senza rileggerlo dal server.

### Schermata "Più giorni" (rifatta in v5.138)
- Sezione `── render: piano su più giorni ──` di `app.js`; stili `plan-*`. Come funziona e perché: `docs/MULTI_GIORNO.md`.
- `renderResultMultiDay` disegna la cornice, `refreshPlan()` il resto. Le giornate a schermo stanno in `state.mdEdit`:
  le cambia solo `setPlanDays`; `planMoved()` dice se vanno ricalcolate.
- **Ordine delle giornate** (v5.139): dalla più vicina alla più lontana (richiesta dell'utente); il server le scambia solo se
  serve a trovare aperto un cliente (approvato), e lo spiega in `orderNote`. Quelle divise a mano non si toccano.
- **Frecce**: passano da `onArrow` (anche in "Ordine" del giro singolo). La riga si sposta sotto il dito: senza, il secondo
  tocco nello stesso punto rimetteva tutto com'era.

### Schermata "Oggi" (v5.134)
- Blocchi `── tappe fatte ──` e `── render: oggi ──` di `app.js`; stili `oggi-*`. `refreshToday()` ridisegna solo se l'HTML è cambiato (passa anche ogni minuto: alcune scritte dipendono dall'ora).
- I dati arrivano con l'elenco: `GET /api/routes?day=AAAA-MM-GG` dà il giro INTERO (`payload`) solo per quel giorno, gli altri in breve. `state.routesDay` = giorno in cui l'elenco è arrivato: "Oggi non hai giri" si dice solo se è di oggi, altrimenti si carica o si offre "Riprova".
- `keepInList(route)`: ogni giro letto o ricalcolato aggiorna subito la sua voce in `state.savedRoutes`. `refreshList` scarta le risposte arrivate in ritardo.
- **"Fatto"**: `setStopDone` → `_marks` (in memoria e in `localStorage.pl_done`) → `sendMarks()` → `PATCH /api/routes/:id/done`. I segni restano sul telefono finché il server non conferma; `doneOf(id)` unisce server e telefono. Non è una modalità offline: è solo una coda di segni.
- Sul server stanno in `planned_routes.done_json` (`{ day, stops }`), fuori dal payload: un ricalcolo non li tocca, cambiare data li azzera. Nel ricalcolo dello stesso giorno viaggiano come `doneStopUids`: `planRoute` tiene ferme in testa le tappe già fatte.
- Con più giri oggi: `todayEntry()` sceglie quello guardato, poi quello scelto (`pl_today`), poi il più recente da finire.

### Schermate "Salvati" e "Archivio" (v5.135)
- Blocchi `── render: giri salvati ──`, `── cartelle ──`, `── un giro dell'elenco ──`, `── render: archivio ──`, `── scheda del contatto ──`, `── modulo del contatto ──`, `── importare contatti ──` di `app.js`; stili `salvati-*`, `archive-*`, `contact-*`, `visits-*`.
- `renderSaved`/`renderArchive` disegnano la cornice una volta; `refreshSaved()`/`refreshArchive()` ridisegnano l'elenco (la ricerca non perde il fuoco).
- La riga di un giro è un pulsante (`[data-open-route]`) e i tre puntini un altro, **accanto e non dentro** (`[data-route-menu]` → `openRouteMenu`): niente più ordine dei click da rispettare. Lo stesso per i contatti (`[data-contact]` → `openContact`).
- `savedListStart()`/`archiveStart()`: come si presenta l'elenco appena aperto (secondo tocco sulla scheda, nuovo accesso).
- Modulo del contatto: ciò che si scrive sta in `state.contactDrafts[id o "new"]` finché non lo si salva; lo stesso modulo serve all'importazione (`state.importWizard`). `fillContact` riempie solo i campi vuoti.
- In archivio la sede si mostra sempre, anche quando manca ("sede non indicata"): richiesta esplicita dell'utente.

---

## Condivisione giri (v5.080)

- Tabella `shared_routes`: `(token, user_id, route_json, created_at, expires_at)` — `route_json`
  è uno SNAPSHOT embedded del giro (copia indipendente, non un link vivo).
- Scadenza 5 giorni; pulizia automatica ogni 6h con `setInterval`
- `/share/:token` (rewrite → `index.html`): il client salva il token in
  `sessionStorage.pendingShareImport`; se non loggato → login, poi `onLoginOk` riprende l'import.
- `GET /api/share/:token` — pubblico (sola lettura dello snapshot)
- `POST /api/routes/:id/share` — richiede sessione; il client legge il giro DAL SERVER
- **Import (client, `handleShareImport`)**: richiede login; la copia viene salvata SUL SERVER
  del destinatario via `POST /api/routes` con `source:"imported"` e tappe SELF-CONTAINED
  (`addressId` azzerati: gli id dell'archivio del mittente non hanno senso per il destinatario;
  nome/indirizzo/coordinate restano dentro il giro). L'originale del mittente resta intatto.
- I giri importati appaiono in viola nell'UI

---

## Admin panel (`/admin/`)

- Autenticazione: `POST /api/admin/login` con `{ secret: ADMIN_SECRET }`
- Il token admin è un HMAC SHA-256 con scadenza 2h, passato in header `x-admin-token`
- Rate limit login: 3 tentativi SBAGLIATI, lock 30 min, azzerato da un accesso riuscito (v5.137: prima contava anche
  quelli giusti e dopo tre accessi il titolare restava fuori) — usa `X-Forwarded-For` per l'IP reale (fix per Vercel/proxy che avrebbero tutti lo stesso IP socket)
- Senza `ADMIN_SECRET` il pannello è chiuso (503), mai aperto. I nomi degli utenti vanno in `data-*`, mai dentro
  `onclick`: un apostrofo rompeva i pulsanti.
- `/api/backup` e l'esportazione completa non esistono più: nessuno li usava.
- Auto-refresh ogni 30 secondi — `startAutoRefresh()` viene chiamato dopo il login E al boot se c'è già un token in `sessionStorage`

---

## Bug noti e fix già applicati (non riaprire)

| Bug | Fix applicato |
|-----|---------------|
| Prove con l'orologio finto: "Fatto" sembra non rispondere (v5.134) | Non è un difetto: `setStopDone` ignora un secondo "Fatto" entro 700 ms (doppio tocco). Nelle prove far avanzare l'orologio |
| Utenti loggati fuori su iOS bfcache | `pageshow` + `visibilitychange` → `onAppResume` in `app.js` |
| Cookie bloccato su iOS PWA | `SameSite=Lax` (era `Strict`) |
| Admin login bloccato su Vercel | Rate limit usa `X-Forwarded-For` |
| Admin auto-refresh non partiva | `startAutoRefresh()` aggiunto dopo `doLogin()` |
| Autofill Safari blocca pulsante Accedi | `novalidate` sui form, lettura valori diretta dagli input |
| Data/ora sovrapposti o tagliati sul telefono | I campi data/ora veri si vedono solo negli orari settimanali e in Impostazioni: `min-width: 0` e `min-height: unset`. Altrove ci sono i comandi − valore + e i giorni da toccare. Dopo ogni modifica guardare 390, 360 e 320px |
| Sosta/ristorante chiuso inserito comunque | `googleMapsService.js`: quando tutti i candidati sono chiusi all'orario previsto, restituisce `null` invece di inserire con warning |
| Login impossibile su Safari PWA con Face ID | `fetch()` con URL relativo lancia `TypeError: "The string did not match the expected pattern."` in Safari PWA — fix: `window.location.origin + path` in **tutti** i fetch, inclusi `api()`, `fetch('/api/auth/me')` e il form di login |
| Server crash ad avvio su Vercel (forced login) | `runSql` e `sqlValue` non erano `export` in `db.js` — import da `apiStats.js` crashava il server; **esportare sempre** le funzioni DB usate da moduli esterni |
| Impostazioni tappa mancanti per tappe spezzate | `getRvStopRow` escludeva `stopPart === "morning"` — fix: includere morning nel filtro, calcolare `rvStopIdx` solo per morning/undefined |
| Flag "Prima tappa" ignorato dal planner | Planner cercava `fixedFirst` solo in pos. 0 — fix: `findIndex` su tutta la lista + `splice`/`unshift` |
| Pranzo non prioritario sulle soste | `cumulative` non si azzerava al punto pranzo — fix: reset a 0 e avanzamento `prevServiceEnd` quando `lunchIns.beforeIndex === i` |
| Finestra fissa prima tappa non ritarda partenza | Planner non back-calcolava da `timeFrom` — fix: se prima tappa ha `timeWindowMode="fixed"`, impostare `targetArrival = parseTime(timeFrom)` |
| Ricalcolo crea nuovo giro invece di aggiornare | `/api/plan` con `body.id` ora chiama `updateRoutePayload` se il giro esiste già |
| Durata personalizzata tappa torna al default | Le tappe spezzate mattina/pomeriggio venivano ricostruite come 2 tappe con durate parziali. Fix: `plannedStops` (planner.js) riunisce i tronconi in 1 voce con durata totale; helper frontend `rebuildStopsFromResultRows` riunisce per `stopUid` e preserva la durata. **Per ricostruire tappe da `result.rows`/`plannedStops` usare SEMPRE questo helper** |
| Tappe temporanee scartate al ricalcolo | `replanFromResult` deduplicava per `addressId`; le tappe temporanee (addressId null) collassavano in una. Fix: dedup per `stopUid` |
| Note del giro vuote riaprendolo (v5.133) | Le note hanno una colonna loro (`PATCH /api/routes/:id`): `GET /api/routes/:id` le aggiunge al giro (`notes: stored.notes`). Chi restituisce un giro salvato deve fare lo stesso |
| "Scegli sulla mappa" non compila la tappa o cancella ciò che si era scritto | Un solo selettore: `openMapPicker({ lat, lng, query, breakType, saveAs, pointOnly, onPick })`. `onPick` riempie i campi VUOTI e non tocca nome/sede già scritti; senza un punto scelto non si può confermare |

---

## Architettura aggiuntiva (moduli server)

```
server/
  apiStats.js         # Tracciamento chiamate API esterne — buffer in memoria, flush ogni 60s
                      # initApiStatsTable() chiamato in index.js dopo initDb()
                      # trackCall(service, endpoint) importato da googleMapsService, mapService, weatherService, index.js
  googleMapsService.js  # Places API, Geocoding, Directions — usa trackCall("google_maps", ...)
  mapService.js         # OpenRoute / MapQuest fallback — usa trackCall("openroute", ...)
  weatherService.js     # Open-Meteo — usa trackCall("open_meteo", ...)
```

### Tabella `api_calls`
```sql
(day TEXT, service TEXT, endpoint TEXT, count INTEGER, PRIMARY KEY (day, service, endpoint))
```
Upsert atomico: `INSERT ... ON CONFLICT DO UPDATE SET count = count + excluded.count`

---

## WhatsApp — pattern messaggi (v4.048)

- Funzione `buildWhatsAppMessage(result, row)` in `app.js`
- Data futura → conferma appuntamento con data italiana e ora arrivo
- Data odierna → ETA = orario pianificato + ritardo accumulato rispetto all'ultima tappa con `serviceEndTime` ≤ ora attuale
- Numero formattato da `formatPhoneForWhatsApp(phone)`: strip spazi/trattini, prefisso 39 se assente
- URL: `https://wa.me/{phone}?text={encoded}`
- Pulsante `[data-wa="<chiave tappa>"]` → `sendWhatsApp(key)` (in `onGiroClick`)
