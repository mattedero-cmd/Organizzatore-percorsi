## v5.139 — 2026-12-27
"Dividi su più giorni": le giornate si scambiano di data quando serve a trovare aperto un cliente (approvato dall'utente).
- **Ordine delle giornate**: resta dalla più vicina alla più lontana. Se così un cliente si trova chiuso, l'app cambia l'ordine il meno possibile (di solito due giornate) e in alto nel piano scrive per chi. Con le giornate divise a mano l'ordine non si tocca.
- **Giornate in meno**: due giornate che non si univano, perché in quella data un cliente era chiuso, ora possono unirsi in un'altra data.
- **Bug — Rientro tardi di lunedì**: un cliente lontano chiuso il lunedì mattina veniva messo lo stesso di lunedì, con rientro oltre il limite. Ora si guarda il giorno migliore per lui.
- **Misure** su 1200 piani inventati: clienti trovati chiusi da 359 a 47, 141 giornate in meno, nessun piano con più giornate tranne due che prima rientravano tardi. Sono tempi di strada simulati, non quelli veri di Google.
- **Diagnostica**: una riga per ogni piano diverso, con i nomi delle varianti che lo hanno trovato.
- Il criterio con cui si raggruppano le zone non è cambiato. Nessuna modifica al database.

## v5.138 — 2026-12-26
Caccia ai difetti di "Dividi su più giorni": come si compongono le giornate, la schermata del piano, le tappe spostate a mano.
- **Bug grave — Giornate infinite**: una giornata che passava la mezzanotte sembrava finire al mattino presto, quindi ci entrava di tutto. 14 clienti da un'ora e mezza diventavano UN giorno da 34 ore, mostrato "07:00–17:06"; ora sono 5 giornate.
- **Bug — Clienti trovati chiusi**: gli orari si controllavano su date provvisorie. Ora ogni giornata si ricontrolla alla data vera e le tappe si spostano, se costa poco; altrimenti accanto al cliente c'è scritto il motivo. Prima c'era un "chiuso" generico, a volte sbagliato.
- **Bug — Pomeriggio inventato**: a un cliente chiuso il mercoledì pomeriggio, o con "Alle" prima della chiusura, il lavoro finiva alle 14 senza avvisi. Succedeva anche nel giro di un giorno.
- **Bug — Dopo mezzanotte** un giro restava senza pranzo e senza soste, e il rientro all'una di notte sembrava in orario.
- **Giornate in più**: un appuntamento alle 9 vicino a casa, o un cliente lontano disponibile solo dalle 15, apriva una giornata tutta sua. Una giornata impossibile contava zero minuti di guida, e il piano sbagliato sembrava il migliore.
- **Stesso paese**: un paese con troppe tappe si divide in più giorni; due sedi scritte uguali ma lontane non finiscono più insieme.
- **Festività**: le feste nazionali si saltano come le domeniche, Pasquetta compresa (dal 2026 anche il 4 ottobre).
- **Pranzo e soste** contano davvero nella durata della giornata (prima erano una stima) e se nel giro sono spenti lo sono anche qui.
- **Spostare le tappe**: due tocchi di fila su una freccia muovono la stessa tappa; prima il secondo la rimetteva dov'era, anche in "Ordine" del giro. Trascinando si vede dove andrà, la pagina scorre e si può creare un giorno nuovo; lasciata altrove torna al suo posto. La tappa "per prima" spostata a mano non torna più in testa.
- **Dopo "Crea i giri"** il modulo si svuota, come dopo un giro singolo. I piani salvati si ricalcolano con le tariffe di adesso.
- **Tempi stimati**: se Google non dà la strada di qualche tratto, piano e giro lo dicono. Se non risponde affatto, il messaggio lo dice invece di incolpare gli indirizzi.
- **Meno richieste a Google** e piani grandi più veloci: con l'ordine già deciso si chiedono solo i tragitti che servono.
- **Modulo**: "Se i suoi orari mancano parti alle" al posto di un'etichetta che, su più giorni, non diceva il vero.
- Il criterio con cui si raggruppano le zone non è cambiato. Nessuna modifica al database.

## v5.137 — 2026-12-24
Seconda caccia ai difetti: pannello di amministrazione, avvio, Impostazioni, Account, piano di più giorni, stampa.
- **Bug — Pannello di amministrazione bloccato**: contava anche gli accessi riusciti, quindi dopo tre ingressi in mezz'ora si restava fuori. Ora conta solo quelli sbagliati e un accesso giusto azzera il conto.
- **Pannello di amministrazione**: un nome utente con l'apostrofo rendeva inutilizzabili i pulsanti della sua riga; eliminando un utente restavano cartelle, piani e link condivisi; l'importazione dal vecchio database poteva dare i dati di una persona a un'altra se i numeri interni non coincidevano. Senza chiave configurata il pannello resta chiuso.
- **Bug — "Accedi" al posto di "Il server non risponde"**: se all'avvio il server dava errore, l'app mostrava la schermata di accesso come se la sessione fosse finita. Ora l'accesso compare solo quando serve davvero, e ciò che non è arrivato si richiede da solo.
- **Bug — Impostazioni che cambiavano il giro in composizione**: salvandole (o premendo "Sincronizza ora") pranzo e durata del giro che si stava scrivendo tornavano ai valori predefiniti. Se le impostazioni non erano arrivate, salvarle le sostituiva con quelle di fabbrica.
- **Impostazioni**: un numero scritto a mano fuori dai passi (per esempio 95 minuti) bloccava "Salva" senza dire niente; uscendo senza salvare le modifiche sparivano in silenzio, ora c'è "Salva" nell'avviso.
- **Colori aziendali**: scegliendo solo il primo, il secondo diventava viola. Ora il secondo si può non mettere.
- **Icona dell'app**: la scelta in Account non aveva effetto e su iPhone l'icona non era mai quella giusta. Ora ci sono le immagini per ogni telefono, in quattro stili.
- **Bug — WhatsApp verso il numero sbagliato**: i cellulari che iniziano per 39 (391, 392, 393…) scritti senza prefisso perdevano le prime due cifre e risultavano "fissi"; ai numeri esteri si aggiungeva il 39.
- **Piano di più giorni**: "Salva giro" conserva la divisione fatta a mano e propone il nome che il piano ha già; "Ricalcola" tiene la data futura; spostando le tappe non compaiono più sabato e domenica; "Crea i giri" interrotto dalla rete riprende da dov'era; nuovo "Dividi in automatico"; le tappe che l'app non sa localizzare non spariscono ricalcolando.
- **Stampa**: mancavano la sede, le note delle tappe e le note del giro; orari e telefoni non vanno più a capo.
- **Mappa del giro**: se Google non si carica lo dice, prima il riquadro spariva.
- **Giro condiviso**: senza rete il link non si perde più; un link scaduto non ripete l'errore a ogni apertura.
- **Messaggi**: niente più testi tecnici in inglese quando la rete o il server non rispondono.
- **Note di un giro eliminato altrove**: ora si dice che non c'è più, prima sembravano salvate.
- **Dati rimasti sul telefono dai mesi senza rete**: Account li propone solo se ci sono e solo se mancano all'account, senza toccare il resto. Eliminato il vecchio motore senza rete.
- **Meteo di riserva**: se il giorno richiesto non c'era, si prendeva quello di un altro.
- **Accesso**: tolto il riquadro sbiadito dietro il modulo. Niente più scorrimento inutile sui telefoni piccoli.
- **Sicurezza**: intestazioni di protezione anche sulle pagine dell'app; tolte due vie di esportazione che nessuno usava. Nessuna modifica al database.

## v5.136 — 2026-12-24
Scritte leggibili in tutta l'app e scheda "Percorso" rinominata "Nuovo" (ultimi due punti della proposta di interfaccia, approvati dall'utente).
- **Testi più scuri di giorno, più chiari di notte**: schede in basso, accesso, menu, Impostazioni, Statistiche, Account, guida, piano di più giorni, mappa. Prima una scritta su quattro nelle schermate vecchie era sotto 4,5:1 di contrasto, con i nomi delle schede fermi a 1,3–2,1; ora nessuna, nei 14 temi e con i colori aziendali.
- **Scheda "Nuovo"**, con il segno +, al posto di "Percorso": il contenuto non cambia.
- **Stampa**: numeri, indirizzi, meteo ed etichette del foglio erano in grigio chiaro; nella finestra delle opzioni si leggono anche le spiegazioni e il pulsante.
- **Rosso vero** per errori, problemi ed "Elimina" nei temi chiari: scurendolo era diventato marrone, quasi uguale all'ambra degli avvisi.
- **Bug — Pulsante principale bianco al tocco**: toccandolo prendeva lo sfondo dei pulsanti normali, e nei temi chiari la scritta bianca per un attimo spariva.
- **Pannello di amministrazione**: stesse correzioni per testi grigi e pulsanti.
- **Pulizia**: tolte le regole di stile che nessuno usava più.

## v5.135 — 2026-12-24
Nuove schermate "Salvati" e "Archivio" (quarta e ultima delle proposte di interfaccia, approvata dall'utente).
- **Salvati, i giri in ordine di giorno**: oggi, prossimi e passati (chiusi all'inizio, poi 20 per volta). Ogni giro occupa una riga: giorno, nome, tappe, chilometri, orari, cartella, note e chi l'ha condiviso. Prima erano schede alte, tutte in fila.
- **Tre puntini** accanto al giro: cambia data con ricalcolo, condividi, duplica, sposta in una cartella, rinomina, elimina.
- **Cartelle** in alto, con i totali di chilometri, ore e costi; eliminandone una i suoi giri restano in "Tutti".
- **Archivio, elenco compatto**: nome e sede in evidenza, sotto attività e via; la sede si vede sempre, anche quando manca. Si parte dall'elenco completo, senza "Mostra tutti".
- **Scheda del contatto**: "Aggiungi al nuovo giro", "Naviga", "Chiama", "WhatsApp"; orari di oggi e della settimana, durata, ultima e prossima visita, telefoni con nome, email, note, "Modifica contatto", "Elimina".
- **Modulo del contatto** in un pannello, con "Salva" sempre visibile. Chiudendolo senza salvare non si perde niente: riaprendolo si ritrova tutto.
- **"Annulla"** dopo aver eliminato un giro o un contatto: il server lo cancella solo quando l'avviso è sparito.
- **Ricerche**: più parole in qualunque ordine, senza badare ad accenti e maiuscole; fra i giri si cerca anche nelle note, nella sede e nella via delle tappe.
- **Tornando su una scheda** la si ritrova com'era, ricerca compresa (l'Archivio la perdeva); un secondo tocco sulla scheda ricomincia da capo.
- **Importazione**: si può interrompere e riprendere, e avvisa se un nome è già in archivio. Si leggono bene le rubriche di Android (nomi con accenti divisi su più righe, contatti senza nome completo) e gli elenchi di Excel con gli accenti.
- **Elenchi**: aprendo la scheda si aggiornano da soli; una risposta arrivata in ritardo non riporta indietro una modifica appena fatta.
- **Sicurezza**: un giro ricevuto da altri poteva contenere codice nel numero della tappa, un contatto negli orari. Ora lì si scrivono solo numeri e orari veri.
- **Bug — Colori aziendali illeggibili**: lo sfondo prendeva il colore quasi pieno invece di una sfumatura, quindi di notte i testi sparivano e di giorno si leggevano male pannelli, campi e barra in basso. Ora lo sfondo ha solo una sfumatura, le scritte si schiariscono o si scuriscono finché si leggono (almeno 4,5:1 nelle schermate nuove) e il testo dei pulsanti è bianco o scuro secondo il colore. Verificato con 9 combinazioni, giorno e notte.
- **Server**: `GET /api/routes` dà anche l'ora di rientro e la via delle tappe scritte a mano. Nessuna modifica al database.
- **Pulizia**: circa 440 righe di codice e 415 di stile in meno.

## v5.134 — 2026-12-23
Nuova schermata "Oggi" (terza delle proposte di interfaccia, approvata dall'utente).
- **"Oggi"** è la prima scheda e la schermata su cui si apre l'app: la prossima tappa in grande (sede, indirizzo, arrivo previsto, strada, lavoro, meteo, avvisi, note) con "Naviga", "Chiama", "WhatsApp" e "Fatto"; sotto, il resto della giornata.
- **"Fatto"** passa alla tappa dopo, con "Annulla". Vale subito anche senza rete: i segni restano sul telefono e partono da soli appena il server risponde, anche dopo aver chiuso l'app. Un doppio tocco non segna due tappe.
- **Pranzo e soste** compaiono sopra la prossima tappa finché è ora di farli, con "Naviga" se hanno un posto.
- **Più giri nello stesso giorno**: "Cambia" passa dall'uno all'altro e l'app ricorda quale si sta usando.
- **Giro finito o nessun giro oggi**: si vedono i prossimi, con giorno, orario di partenza, tappe e chilometri.
- **Scheda "Risultato" eliminata**: il giro si apre dentro la scheda da cui lo si tocca (Oggi, Salvati, Archivio) e resta lì con le sue modifiche in attesa; la freccia in alto, o ritoccare la scheda, torna indietro. Il piano di più giorni si apre dentro "Percorso" e si riprende con "Riapri" (prima aprire un giro lo faceva perdere).
- **Giro completo**: le tappe fatte si riconoscono ("Fatta alle 09:41"); da lì se ne può segnare una fuori ordine o rimetterla da fare.
- **Ricalcolo a giornata iniziata**: le tappe già fatte restano in testa nell'ordine in cui sono, si sistemano solo le altre.
- **Meteo di oggi** aggiornato durante la giornata (ogni mezz'ora, con l'app aperta).
- **App lasciata aperta**: il giorno dopo mostra il giro nuovo, non quello di ieri.
- **Elenchi**: una risposta del server arrivata in ritardo non riporta più indietro l'elenco; un giro ricalcolato si vede subito aggiornato fra i salvati.
- **Scritte rosse** degli avvisi e scritta piccola in alto con contrasto di almeno 4,5:1 in tutti i 14 temi; pulsante del menu da 44 px.
- **Database**: colonna `planned_routes.done_json` (schema 4), `PATCH /api/routes/:id/done`, `GET /api/routes?day=`.

## v5.133 — 2026-12-23
Nuova schermata del giro calcolato (seconda delle proposte di interfaccia, approvata dall'utente).
- **Linea del tempo**: partenza, strada, tappe, pranzo, soste e rientro in ordine, ognuno con il suo orario; prima ogni tappa era una scheda alta e la giornata non si vedeva insieme. In alto giorno, orari, tappe e chilometri, con "indietro" e "condividi".
- **La strada torna con gli orari**: il tempo di guida è diviso fra prima e dopo la pausa (prima era scritto tutto sulla tappa dopo il pranzo, e l'arrivo a volte risultava prima della partenza dal locale).
- **Tappa**: "Naviga" sempre a portata di dito; con un tocco indirizzo, meteo all'arrivo, orari della sede (e tutta la settimana), note, telefoni con nome, email, "Chiama", "WhatsApp", "Modifica".
- **"Modifica giro"**: un solo pulsante per tappe nuove, ordine, giorno, partenza e rientro, pranzo, soste, note, nome, copia, stampa, costi e log. Stessi comandi di "Nuovo giro".
- **Modifiche in attesa**: una barra dice quali sono ("data, ordine, 1 tappa in più") e "Ricalcola" le applica insieme; prima cambiando data con un ordine da applicare se ne perdeva una. Rimettendo tutto com'era la barra sparisce.
- **Pranzo e soste** si aprono con un tocco: posto sulla mappa, ora e durata, posizione, "Togli" (anche quelle senza un luogo, prima non si poteva).
- **"Annulla"** dopo aver tolto una tappa o una pausa: il giro torna com'era.
- **"Falla per prima"** funziona anche insieme a un ordine fatto a mano; vale per una tappa sola.
- **Bug — note del giro sparite alla riapertura**: il server restituiva il giro senza le note salvate; il campo era vuoto e scrivendoci si cancellavano quelle di prima. Le note ora entrano sempre anche nelle copie e nei link condivisi.
- **"Rientro entro un'ora"** si chiama "Ora massima di rientro" (sembrava "entro 60 minuti"), anche in "Nuovo giro".
- **Pannelli**: titolo, X e "Ricalcola" restano visibili scorrendo.
- **Giri molto vecchi** con dati mancanti: si aprono senza errori.
- **Pulizia**: tolti circa 1.000 righe di stile e 170 regole della vecchia schermata.

## v5.132 — 2026-12-23
Nuova schermata "Nuovo giro" (prima delle proposte di interfaccia, approvata dall'utente).
- **Giorno con un tocco**: oggi, domani e i prossimi giorni lavorativi, "Altra" per il calendario.
- **Riepilogo al posto dei moduli**: "Da Casa a Casa · Arrivo 10 min prima dell'apertura · Pranzo 45 min verso le 12:30"; con "Cambia" si aprono partenza, arrivo, orari, rientro e pranzo.
- **Una sola ricerca** per archivio e Google Maps (telefono, orari e punto compresi): si aggiunge con un tocco, si scorre oltre i primi risultati ("Mostra altri"), e la sede si vede sempre, anche quando manca. In archivio va solo ciò che si sceglie di salvare ("Salva e aggiungi", "Salva anche in archivio").
- **Tappe compatte**: una riga ciascuna invece di una scheda alta 270 px; toccandola si cambiano durata, "Qualsiasi ora / Appuntamento / In una fascia", note, "Falla per prima", "Vai anche se è chiuso". Novità: le note della visita si scrivono già qui.
- **Orari e durate** con − e + (tenendoli premuti scorrono) o toccando il valore; sempre a passi di 5 minuti.
- **"Annulla"** dopo aver aggiunto o tolto una tappa; una tappa già presente non si raddoppia per sbaglio ("Aggiungi ancora" se serve davvero).
- **"Calcola il giro" e "Dividi su più giorni"** sempre in vista in basso; toccando di nuovo "Percorso" si esce dalla ricerca.
- **Testi** di questa schermata con contrasto di almeno 4,5:1 in tutti i 14 temi; comandi alti almeno 40 px; niente fuori schermo da 320 px in su.
- **Contatti non ancora arrivati** (rete assente all'avvio): l'app lo dice e riprova, prima sembrava che l'archivio fosse vuoto.
- **Server, avvio**: le prime richieste contemporanee facevano ognuna la propria inizializzazione, e se una falliva l'istanza rispondeva "database non raggiungibile" a tutti per 30 secondi. Ora ce n'è una sola, condivisa.
- **Uso locale (SQLite)**: se il database è occupato si aspetta invece di rispondere errore.

## v5.131 — 2026-12-23
Piccoli difetti visti fotografando le schermate sul telefono.
- **Intestazione**: senza nickname il titolo andava a capo e la barra in alto copriva l'inizio della pagina; ora le due scritte restano su una riga (un nickname lungo si accorcia con i puntini).
- **Pausa pranzo "alle"**: l'ora si vedeva tagliata ("12:3"), nel nuovo percorso e in "Modifica impostazioni giro"; ora "alle" e l'orario stanno insieme e per intero.
- **Data**: l'anno si vedeva tagliato ("28/12/202") nel nuovo percorso, in "Modifica impostazioni giro" e nei filtri dei giri salvati; la colonna della data ora è più larga e sui telefoni molto piccoli sta su una riga sua. "Orario partenza" si chiama "Partenza" come nel nuovo percorso: andava a capo e disallineava i campi.
- **"Carico giro…"** sparisce appena il giro si apre: prima copriva per qualche secondo i pulsanti in basso.

## v5.130 — 2026-12-23
Comandi vocali eliminati, Guida corretta, pulizia.
- **Comandi vocali tolti del tutto (richiesta dell'utente)**: pannello nel nuovo percorso, sezione della Guida, riga in "Info app", endpoint `/api/voice/parse|understand|transcribe`, `server/voiceParser.js`, uso di OpenAI, permesso del microfono (`Permissions-Policy: microphone=()`). La variabile `OPENAI_API_KEY` su Vercel non è più usata da nessuna parte.
- **Guida**: tolte le istruzioni non più vere (ricerca automatica delle soste su Google Maps, pulsante "⋯" sulle tappe, classifica dei clienti nelle statistiche); aggiunto che nel link condiviso ci sono anche i telefoni.
- **Pulizia**: rimossi variabili, funzioni e importazioni inutilizzate.

## v5.129 — 2026-12-23
Server: indirizzi sconosciuti, accessi, date e salvataggi.
- **Bug grave — indirizzi inventati**: se Google non trovava un indirizzo (o non rispondeva) il giro veniva calcolato in silenzio usando un punto fisso: chilometri e orari erano falsi. Ora il calcolo si ferma e dice quale indirizzo correggere (422) o che Google non risponde (503). Prima di arrendersi si prova anche la ricerca dei luoghi; le posizioni trovate restano in memoria, quindi la partenza predefinita non viene più richiesta a Google a ogni calcolo.
- **Bug — accesso bloccato per tutti**: il limite dei tentativi usava l'indirizzo del proxy di Vercel, uguale per ogni utente: 10 accessi in 15 minuti (anche riusciti) bloccavano chiunque. Ora contano solo i tentativi falliti, per persona.
- **Contatti senza posizione** salvati a coordinate 0,0 (in mezzo all'Atlantico): ora restano senza coordinate.
- **Città riconosciuta dentro altre parole** ("arco" in "Via Marconi"): ora solo parole intere.
- **Impostazioni**: salvare una parte delle impostazioni riportava le altre ai valori predefiniti; i numeri con la virgola venivano scartati.
- **Cambio data**: il nome automatico del giro ("Trento — 28 dic") segue la nuova data; la scheda salvata mostra partenza e arrivo aggiornati.
- **"Verifica orari di apertura"** rispondeva quasi sempre "chiuso" (controllava la mezzanotte); giorno e ora sono quelli italiani.
- **Distanze stimate** usate quando Google non risponde: valgono 3 minuti invece che finché il server resta acceso.
- **Meteo**: niente più previsioni di un altro giorno oltre i 16 giorni, niente "possibile ghiaccio" quando la temperatura manca; previsioni aggiornate ogni mezz'ora; descritti anche nevischio, pioggia gelata e rovesci di neve.

## v5.128 — 2026-12-23
App: dati che sparivano, impostazioni perse ai ricalcoli, errori silenziosi, schermate tagliate.
- **Un solo percorso di ricalcolo**: cinque punti dell'app ricostruivano il giro ognuno a modo suo, e ognuno perdeva qualcosa. Ora passano tutti da `buildReplanPayload`/`runReplan`: cambiando data, ordine, pranzo o soste restano modalità di partenza, anticipo, arrivo fisso, rientro massimo, pranzo a orario fisso, ristorante e soste scelti a mano, telefoni delle tappe provvisorie.
- **Cambiare la data di un giro** cancellava le tappe che si stavano componendo in "Nuovo percorso", e se la rete cadeva il giro successivo sovrascriveva quello salvato.
- **Nuovo percorso**: scrivendo "Dalle/Alle" la data tornava indietro e il campo perdeva il fuoco; togliendo una tappa si azzeravano i dati della tappa scritta a mano; "Rientro max" cancellato ricompariva; "Arrivo a orario fisso" si apriva con l'ora vuota; su computer non si riuscivano a scrivere i minuti; l'app lasciata aperta proponeva la data di ieri.
- **Risultato**: "Ricalcola" senza modifiche spostava la partenza; "Rientro max" e pranzo "alle" non si potevano togliere; una partenza scritta a mano restava con l'etichetta "Casa"; una tappa spezzata dal pranzo mostrava solo la durata del mattino; le note non salvate sparivano; la tappa aggiunta finiva sempre ultima.
- **Rete assente o debole**: "Aggiorna" svuotava gli elenchi e diceva "Aggiornato"; le tappe in attesa si perdevano; elimina, rinomina, duplica e condividi fallivano senza dire nulla; "+ Salva e aggiungi" annunciava un salvataggio non avvenuto.
- **Mappa e luoghi**: scegliere un punto cancellava nome e sede già scritti; si poteva confermare senza aver scelto niente; i locali aperti 24 ore risultavano chiusi da lunedì a sabato; "Completa con Maps" non trovava gli orari se il contatto aveva già le coordinate; "Salva" nella scelta del ristorante lo archiviava come cliente e non lo usava nel giro.
- **Contatti**: con coordinate a 7 decimali il salvataggio era bloccato senza spiegazioni; aprire e salvare un contatto vecchio ne cancellava gli orari; il modulo a metà veniva svuotato dall'aggiornamento dell'elenco; eliminazione in blocco senza conferma; doppioni non segnalati durante l'importazione.
- **Navigazione**: "Naviga" apriva un segnaposto invece delle indicazioni; "Apri percorso completo" e la mappa contenevano le posizioni stimate delle soste senza luogo.
- **Condivisione**: chi riceveva un giro non aveva i telefoni dei clienti (ora sono nel link, valido 5 giorni); titolo sbagliato condividendo dall'elenco.
- **Più giorni**: date sbagliate quando il piano salta il fine settimana.
- **Storico visite** apriva un giro vuoto; "Clienti unici" era sempre 0; uscendo e rientrando con un altro utente restava il giro del precedente.
- **Telefono**: pannello delle impostazioni del giro, orari settimanali e "Info app" tagliati o fuori schermo; pulsanti delle schede schiacciati; i messaggi coprivano il menu in basso; cambiando scheda restava lo scorrimento di prima; nelle pagine del menu il testo che scorre si leggeva dietro al titolo e nei temi chiari il pannello era grigio (ora sfondo pieno).
- **Avviso "nuova versione"** quando l'app resta aperta durante un aggiornamento; senza rete si vede "Il server non risponde — Riprova" invece della pagina di errore del browser.

## v5.127 — 2026-12-23
Pianificatore: ordine, orari richiesti e pause.
- **Bug — oltre 7 tappe nessuna vera ottimizzazione**: ci si fermava al criterio "vai sempre alla più vicina". Ora quell'ordine viene migliorato spostando tappe e invertendo tratti finché scende il punteggio reale (guida, attese, sedi chiuse), entro 1,5 secondi. Su 60 giri simulati da 12 tappe: sedi trovate chiuse da 70 a 2, guida media da 521' a 491'.
- **"Dalle" o "Alle" da soli** venivano ignorati in silenzio: ora restringono l'orario della sede. Un orario di arrivo rimasto da un'altra modalità non blocca più una tappa al primo posto.
- **Appuntamenti a orario fisso**: pranzo e soste non li spostano e non li spezzano; se non si fa in tempo ad arrivare, l'intervento parte all'arrivo vero e lo si dice.
- **Pranzo a orario fisso** (l'impostazione predefinita, 12:30): spezzava qualsiasi lavoro in corso anche per 5 minuti, e la seconda parte poteva finire a cliente chiuso senza avviso. Ora il lavoro si finisce prima se manca poco o se il cliente chiude; si mangia prima se è appena cominciato; si divide solo quando conviene. La strada per il ristorante viene contata.
- **Soste automatiche**: non spingono più un intervento oltre la chiusura del cliente (vengono rimandate); nessuna sosta nell'ultima ora prima del rientro.
- **Lavoro a cavallo della chiusura**: i minuti persi al mattino si recuperano alla riapertura invece di finire a sede chiusa. Qualunque sforamento rimasto viene segnalato.
- **Rientro massimo**: era confrontato con l'ora di partenza, quindi non avvisava mai.
- **Chiusura a mezzanotte e apertura 24 ore** interpretate correttamente.
- **Verificato**: oltre 11.000 giri casuali senza orari incoerenti; replay ENI invariato (9/5/3); con le nuove regole delle pause, su 1000 giornate realistiche gli interventi a cliente chiuso scendono da 333 a 123 (quelli rimasti sono inevitabili e segnalati).

## v5.126 — 2026-09-06
Meteo: si torna a Open-Meteo come fonte principale, i bollettini regionali solo come riserva.
- **Problema (segnalato dall'utente)**: con giornata di sole l'app annunciava pioggia alla prima tappa, raggiungibile in 40 minuti. Non era la prima volta.
- **Causa**: dopo il passaggio ai bollettini regionali (Meteo Trentino / Meteo Bolzano) il meteo della tappa era un dato **GIORNALIERO**: una sola descrizione per l'intera giornata e per un'intera località, temperatura interpolata fra tMin e tMax, millimetri di pioggia sempre assenti. Se pioveva nel pomeriggio o in un'altra parte della valle, la tappa del mattino risultava "pioggia".
- **Fix**: `weatherForRow` chiama **Open-Meteo per prima**, che dà il valore **ORARIO alle coordinate esatte della tappa** (temperatura, millimetri di pioggia, vento, codice meteo). I bollettini regionali, OpenWeather e Weatherbit restano come riserva se Open-Meteo non risponde: meglio un dato giornaliero che nessun dato.
- **Verificato con stub**: tappa alle 09:40 con pioggia prevista dalle 15:00 → prima "pioggia (Trento)" dal bollettino, ora "Sereno, 0 mm" da Open-Meteo, e il bollettino non viene nemmeno interrogato. Con Open-Meteo in errore 503 la catena ripiega correttamente su Meteo Trentino.

## v5.125 — 2026-09-06
Multi-giorno: Vipiteno va nella giornata Nord, non negli Estremi (Diagnostica reale della v5.124).
- **Bug**: con i tempi reali la zona fusa Estremi era {Malé, Canazei, Vipiteno, Cavalese}: Vipiteno sta a 115' dal seme Canazei ma a 67' da ENIMOOV/Bolzano. Restava fuori dalla giornata Estremi (Canazei+Malé+Cavalese), e quando le fasi successive provavano a sistemarlo la giornata di Silandro si era già fusa con la Val d'Adige (13 tappe, 52' di margine): nessun posto. Le varianti ESTREMI davano 13/1/3 e 10/2/5 e perdevano contro il 1/13/3.
- **Fix**: al momento della fusione, i membri NON terminali della zona fusa che stanno più vicini a un'altra zona lontana che ai terminali cambiano zona (Vipiteno → zona Silandro). Regola locale: guarda solo dentro la zona fusa e solo verso zone lontane, quindi non incatena la regione come il "membro più vicino" scartato in v5.123.
- **Replay fedele**: 9/5/3 con 1035' in entrambe le varianti ESTREMI, con Vipiteno nella giornata Nord già dalla zonizzazione. Log 19 tappe e 40 stelle: identici alla v5.124.
- Diagnostica: per le varianti perdenti stampa anche la riga "DOPO RIEMPIMENTO", per vedere come avevano composto le giornate.

## v5.124 — 2026-09-06
Multi-giorno: la giornata ESTREMI ora è quella giusta (Canazei + Cavalese + Malé), non Vipiteno→Malé.
- **Bug (Diagnostica reale della v5.123)**: la fusione univa TUTTE le zone lontane povere (Malé + Silandro/Bolzano + Canazei, 8 gruppi); `growDays` la spezzava lasciando insieme i due terminali OPPOSTI: giornata "Vipiteno → Malé" da 383 km. Risultato 9/2/6 con 1042': meglio del 1/13/3 ma geograficamente assurdo.
- **Fix 1**: si fondono solo le DUE zone lontane più povere (a parità le più lontane): Malé + Canazei.
- **Fix 2**: nella zona fusa i **terminali** (i semi delle zone fuse) entrano per primi nella giornata; la crescita "il più vicino prima" prendeva Vipiteno al posto di Malé e vanificava la fusione. Esauriti i terminali, la crescita torna normale.
- **Replay fedele**: **9/5/3 con 1035'** — Val d'Adige (9) · Nord = Vipiteno+ENIMOOV+Bolzano×2+Silandro · Estremi = Canazei+Cavalese+Malé. È la struttura del piano dell'utente (7/4/4), con San Michele in Val d'Adige invece che negli Estremi. Log 19 tappe: identico a prima (5 giornate, 1111 km). 40 stelle: 3 casi con meno giornate, 0 con più, km identici.

## v5.123 — 2026-09-06
Multi-giorno: la variante "ESTREMI" — le zone lontane e povere si fondono in una giornata sola.
- **Problema**: sul giro reale ENI 202609 l'app dava 1/13/3 tappe (Malé da sola con 472' di margine, una giornata da 13) contro il 7/4/4 costruito a mano dall'utente con la sua "giornata Estremi" (i punti terminali di più valli in un solo anello). `assignZones` apriva una zona per Malé e il numero di zone è un pavimento sul numero di giornate: nessuna fase successiva poteva rimediare.
- **Fix**: nuova dimensione delle varianti a confronto (v5.120): con `extremes` le zone LONTANE con al massimo 3 gruppi si fondono in un'unica zona; `growDays` la spezza con l'oracolo reale se non ci sta in una giornata, quindi la fusione non può creare giornate infattibili. Il criterio di scelta resta "meno giornate, poi meno guida": la variante vince solo se conviene davvero.
- **Risultati (replay fedele `scripts/replay-multiday-eni.mjs`)**: da 1/13/3 con 1078' di guida a **3/6/8 con 1023'** (−55'). Sull'altro log reale (19 tappe): **da 5 a 3 giornate a km invariati** (1111→1115). Su 40 geometrie a stella: 38 casi con meno giornate, 0 con più, 0 tappe fuori chiusura.
- **Falsificato e scartato**: confrontare i gruppi col MEMBRO più vicino della zona invece che col seme incatena tutta la regione in una zona sola (5/2/10, +39'). Annotato in `docs/MULTI_GIORNO.md`.
- Diagnostica: la riga VARIANTE mostra la composizione (tappe per giornata) e, per le varianti perdenti, la loro riga ZONE se diversa da quella scelta.

## v5.122 — 2026-09-06
Replay fedele del giro reale: finalmente si può provare offline una modifica al clustering.
- **Il problema di fondo**: `docs/MULTI_GIORNO.md` avverte da sempre che i test offline (linea d'aria) non riproducono la produzione, e la storia del progetto è piena di modifiche "buone offline" che sul giro vero peggioravano. Mancava lo strumento per chiudere il cerchio.
- **Nuovo `scripts/replay-multiday-eni.mjs`**: ricostruisce i tempi REALI dal log ENI 202609 (tempi da casa + vicini stampati + ancoraggi imposti dai fatti del log, Floyd-Warshall), sostituisce Google con uno stub su quella matrice e fa girare il **motore vero**. Confronta anche una variante: `node scripts/replay-multiday-eni.mjs /percorso/alt.js`.
- **Fedeltà verificata** (5 controlli su 5, `DUR=10`): 4 zone identiche al log, composizione **1/13/3**, Malé isolata 07:00–10:32 (log 10:38) e **partenza della giornata da 13 tappe alle 05:22 identica al log** — firma forte: casa→Silandro e il calcolo a ritroso combaciano. Km 886 contro 939 (−5,6%), scarto dovuto alla conversione tempo→km dello stub, che non tocca le decisioni di clustering.
- **Caso "giornata Estremi" — indagato, nessuna modifica al motore**: sul giro reale l'app produce 1/13/3 (una giornata da 1 tappa con 472' di margine, una da 13) contro il 7/4/4 costruito a mano dall'utente. Il piano dell'utente è **fattibile e migliore** (992–1002' di guida contro 1052'), confermato da quattro verifiche indipendenti. Ma i quattro rimedi sviluppati sono stati **falsificati con controesempi eseguiti** (ricerca locale sui km = `improveClusters`: 7 nuovi zigzag e 13 giornate da 1 tappa su 100 geometrie; pavimento sulla partenza: sull'altro giro reale 5→6 giornate e +138 km; fase "estremi": guadagno consegnato zero) e il prototipo, provato col nuovo replay, è risultato un **no-op** (stesso identico 1/13/3). Diagnosi, numeri e vicoli ciechi sono ora in `docs/MULTI_GIORNO.md` perché non si ripercorrano alla cieca.

## v5.121 — 2026-09-06
Diagnostica: la riga "MOTORE" non mente più sulla versione del server.
- **Bug**: la prima riga della Diagnostica multi-giorno annunciava `MOTORE: … (v5.105)` mentre il server girava la **v5.120** — la versione era scritta a mano e nessuno l'aveva aggiornata per 15 rilasci. Proprio la riga che serve a capire *"il server è aggiornato o no?"* dava la risposta sbagliata: leggendo un log si sarebbe concluso che il server fosse vecchio di quindici versioni, quando invece nello stesso log comparivano le "VARIANTE …" introdotte in v5.120.
- **Fix**: la riga ora elenca le **fasi realmente attive** del motore (per-zona + unione parziale + riempimento + dissoluzione + varianti a confronto) invece di una versione hardcoded. Le fasi cambiano insieme al motore, quindi la riga non può più restare indietro.

## v5.120 — 2026-09-06
Multi-giorno: la correzione di v5.118 non è più una scommessa — si calcolano più piani e vince il migliore.
- **Perché**: una revisione avversaria di v5.118 (5 agenti in worktree isolati, ~400 esecuzioni) ha **falsificato** la giustificazione della correzione principale, pur confermandone il guadagno sul giro reale. Tre reperti eseguiti, non ipotizzati.
- **Reperto 1 — l'affermazione di sicurezza era falsa.** Il commento diceva «sovra-accorpare vicino casa è sicuro per costruzione, growDays rispezza da solo con l'oracolo reale». Non è vero: `growDays` spezza per **fattibilità oraria**, mai per direzione o per economia (il criterio di corridoio di v5.014 fu revertito), e nessuna fase a valle sa smontare una giornata vicino-casa già compatta. Su geometrie "a stella" — valli che si toccano solo passando da casa, cioè esattamente il modello dell'utente — v5.118 regrediva in **21 casi su 180**, fino a +81 km e a una giornata in più.
- **Reperto 2 — la guardia era vacua.** `NEAR_HOME_DIAMETER = 70` non è mai entrata in azione: per disuguaglianza triangolare un gruppo entra nella zona di un seme solo se `d(g,seme) ≤ d(g,casa)`, quindi `seedHome ≤ 2 × nearHomeT`; con `nearHomeT ≤ 35` la seconda clausola è sempre soddisfatta. Verificato su **4000 matrici metriche casuali: 0 attivazioni**, rapporto massimo osservato 1,989 contro il limite teorico 2. Rimossa invece di lasciare una falsa protezione.
- **Reperto 3 — il gate di `fillPartial` non era il motore del risultato**, e in un giro reale plausibile (lo stesso senza tre clienti) **costava una giornata intera**.
- **Il fix — niente più scommesse**: si costruiscono **quattro piani** (accorpamento vicino-casa "storico" o "membro più vicino" × gate di economia acceso o spento) e si tiene quello con **meno giornate**; a parità, meno guida; a parità di tutto vince il comportamento storico. Poiché una delle quattro varianti *è* l'algoritmo di prima, il risultato **non può mai essere peggiore di prima** per numero di giornate. Costo: zero chiamate Google in più (la matrice è già in cache), 0,14 s in più sul giro reale.
- **Misurato su 180 geometrie casuali a stella**: −21 giornate (437 → 416) a +150 km totali su 60.750 (+0,25%), e **nessun caso con più giornate di prima** (erano 21). La Diagnostica ora stampa una riga per variante con giornate e guida, così la scelta è verificabile.
- **Spareggio di coerenza di valle** in `dissolveDays`: la giornata ricevente era un puro argmin di Δguida, quindi a parità sostanziale di costo poteva vincere un'altra valle. Ora, entro 20 minuti di Δ, vince quella con il **detour dal corridoio** minore — cioè quella sulla cui via di casa il gruppo si trova davvero. È uno spareggio, non un veto: non può far fallire una dissoluzione.
- **Tappe a sede chiusa finalmente visibili**: il piano su più giorni calcolava `lateStops` per ogni giornata ma **non le mostrava da nessuna parte** — finivano solo nel log della Diagnostica. Ora ogni giornata che serve una tappa fuori orario lo dice in chiaro. Serve perché il giorno della settimana di una giornata dipende da quante giornate la precedono: eliminarne una sposta tutte le successive, e una composizione identica può passare da martedì a lunedì e trovare chiuso (misurato: 4 scenari su 20 con orari settimanali reali).
- Rimosso un blocco di commento duplicato lasciato da v5.118, e documentato che il gate di `fillPartial` lascia passare la mossa quando una delle due misure manca.

## v5.119 — 2026-09-06
Le modifiche in anagrafica si vedono subito nei giri già salvati, senza rifarli.
- **Bug**: un giro salvato conserva una **fotografia** delle tappe presa al momento della pianificazione. Correggendo poi il cliente in anagrafica — indirizzo, telefono, orari di apertura, coordinate — il giro continuava a mostrare i dati vecchi, e l'unico modo per vederli aggiornati era **ricreare il giro**.
- **Fix**: l'**archivio è la fonte di verità** per i dati del contatto. Ogni riga di un giro con `addressId` viene ri-allineata al contatto nel momento in cui il giro si mostra (`hydrateRowFromArchive`, agganciata a `normalizeSavedRoute`, che è il passaggio obbligato di tutte le viste: risultato, stampa/PDF, WhatsApp, elenco giri). Niente da salvare e niente da ricreare: si apre il giro e i dati sono quelli giusti.
- **Cosa si aggiorna e cosa no**: si aggiornano solo i campi del **contatto** (cliente, attività, sede, indirizzo, coordinate, telefono, email, orari settimanali e i relativi orari piatti). Restano intatti quelli del **giro**: durata dell'intervento, finestra oraria, "ignora orari", "prima tappa", **note della tappa** (che dalla v5.097 sono per-giro, non del contatto) e tutti i valori calcolati (orari, km, tempi di guida).
- **Cosa non viene toccato**: le pause pranzo e le soste, le tappe provvisorie (senza `addressId`) e i **giri importati**, che per progetto hanno gli `addressId` azzerati e sono self-contained — non hanno un contatto in archivio a cui allinearsi. Se il contatto è stato **eliminato**, la fotografia resta com'era invece di svuotarsi.
- **Avviso quando serve ricalcolare**: se è cambiato il **punto** (indirizzo o coordinate), orari e chilometri calcolati non valgono più. Invece di mostrare numeri sbagliati in silenzio, la vista risultato dice *"L'indirizzo di X è cambiato in anagrafica: orari e chilometri qui sotto sono ancora quelli vecchi"* con un pulsante **Ricalcola il giro**. Il ricalcolo resta una scelta dell'utente, perché consuma chiamate API. Se cambia solo il telefono o il nome, nessun avviso: non c'è nulla da ricalcolare.
- **Anche il multi-giorno**: `recalcSavedMultiDay` riallinea le tappe salvate all'archivio prima di ripianificare, altrimenti il ricalcolo di un giro salvato usava indirizzi, orari e coordinate vecchi.
- Verificato con 24 casi eseguiti sul sorgente reale: aggiornamento di cliente/indirizzo/telefono/email/coordinate/orari; durata, finestra oraria, flag e note della tappa preservati; valori calcolati intatti; pause, tappe provvisorie e giri importati non toccati; contatto eliminato → fotografia conservata; solo-telefono-cambiato → nessun avviso; forma "tappa" (`fullAddress`) del multi-giorno gestita senza inventare chiavi.

## v5.118 — 2026-09-06
Multi-giorno: da 5 giornate e 997 km a 3 giornate e 940 km sul giro reale della Diagnostica.
- **Il problema (Diagnostica reale 2026-09-06, 17 tappe)**: 5 giornate, di cui **tre quasi vuote** — chiuse alle 08:59, 07:18 e 10:38 con 571/672/472 minuti di margine su una finestra 07:00–18:30. L'utente: «può essere diviso in 3 giornate e 100 km in meno».
- **Metodo — prima l'harness, poi il codice**: il vincolo storico «offline non c'è la chiave Google, quindi i test non riproducono la produzione» è stato superato con un **replay** che intercetta `globalThis.fetch` sulle Directions e ricostruisce la matrice (grafo stradale + Floyd-Warshall, ancorata ai valori esatti del log). Col codice **pre-fix** riproduce la Diagnostica reale: **20/20 fatti, 43/44 righe byte-identiche, km per giornata a scarto 0,0%, fine giornata a scarto 0 minuti**. Ogni correzione è stata misurata su quello. Vedi `docs/MULTI_GIORNO.md`.
- **Causa 1 (decisiva) — `assignZones` guardava il membro sbagliato**: il merge "vicino casa" testava `seedHome`, cioè il tempo-casa del **seme**, che per costruzione è il gruppo **più LONTANO** della zona. Così una zona era "vicino casa" solo se il suo membro più lontano stava entro 35': San Michele a/A a **37'** — due minuti oltre — trascinava fuori dal vicinato Trento 26' e Trento 27', e Ala a 54' trascinava fuori Rovereto 33' e 40'. Nove tappe tutte entro un'ora da casa finivano in TRE zone e quindi in TRE giornate, perché `growDays` lavora una zona alla volta e **il numero di zone è un pavimento sul numero di giornate**. **Fix**: si testa il membro più VICINO, con una guardia di diametro (70') perché un corridoio lungo che sfiora casa non venga inghiottito. Sovra-accorpare vicino casa è sicuro (growDays rispezza da solo con l'oracolo reale); sotto-accorpare no, perché nessuna fase a valle sa ricomporre.
- **Causa 2 — `fillPartial` non guardava il prezzo**: il gate anti-furto verificava solo che il donatore restasse non-vuoto e fattibile. La giornata di Canazei si è presa ENIMOOV+Bolzano ed Eni Station da quella di Silandro pagandole 37' e 50' di guida, mentre il donatore ne risparmiava **5' e 9'** (Bolzano è sulla via di casa da Eni Station: 1'). Silandro restava **sola con 242' di guida** e finiva accoppiata a Malé in una giornata da 357 km: la fase nata per riempire le giornate povere ne creava una più povera. **Fix**: gate di **economia globale** — la mossa è respinta se costa al ricevente più di quanto risparmia al donatore (tolleranza 10'), col conto stampato in Diagnostica.
- **Causa 3 — `dissolveDays`, tetto piatto contro criterio economico**: `DISSOLVE_GROUP_DETOUR` = 60' assoluti scavalcava `gain = dDrive − totalDelta ≥ 30'`, che invece scala. La giornata di Malé costa 203' di guida ed è **un solo gruppo**: l'economia avrebbe concesso 173' di Δ, il tetto ne concedeva 60 → serviva un guadagno di 143' invece di 30, **4,8× più severo**. Da qui il «senza giornata ricevente». **Fix**: budget **residuo** `max(60, dDrive − MIN_GAIN − speso)`; il criterio economico aggregato resta l'unico giudice, quindi non può accettare nulla che l'economia non accetti già. Esito: Malé assorbita nella giornata di Silandro, **~66' di guida risparmiati**.
- **Risultato misurato**: G1[9 tappe vicino casa] 187 km · G2[Silandro, Eni Station, ENIMOOV, Bolzano, Malé] 386 km · G3[Canazei, Cavalese, Vipiteno] 366 km = **3 giornate, 940 km** (da 5 e 997).
- **Provato e RIMOSSO**: scegliere l'estremo di partenza fra i k più lontani in `orderDayFarFirst`. Sembrava valere ~68 km sulla giornata Fassa/Isarco, ma sull'harness Canazei→Cavalese→Vipiteno e il suo inverso costano **entrambi 393'**: la stima si reggeva su una congettura geografica non supportata dai dati. Non si tiene un cambiamento che non guadagna nulla sull'unico giro validabile.
- ⚠️ **CORRETTO in v5.120 dopo verifica avversaria**: due affermazioni di questa voce erano sbagliate. (a) Il salto 5→3 giornate e i −57 km sono **interamente della Causa 1**; il gate di `fillPartial` (Causa 2), da solo sopra la Causa 1, era anzi una **regressione di una giornata**, mascherata dalla Causa 3 spedita nello stesso commit. (b) La frase «Silandro è rimasta SOLA con 242' di guida ed è finita accoppiata a Malé in una giornata da 357 km» descrive uno stato che nella Diagnostica reale **non esiste**: lì Silandro finisce con San Michele/Trento/Trento/Ravina in 264 km. Quella giornata compare solo DOPO la Causa 1 ed è una delle tre del piano che questa versione rivendica.
- **Documentato ma NON corretto** (in `docs/MULTI_GIORNO.md`): (a) la directness è **strutturalmente cieca vicino casa** — per un gruppo perfettamente sul corridoio il minimo possibile è `(S−g)/(S+g)`, quindi `dir ≤ TAU` equivale a `g ≥ S·(1−TAU)/(1+TAU)`: con TAU 0.45 e seme a 127', **nessuna tappa a meno di 48' da casa può passare, nemmeno a detour zero** (erano 8 tappe su 17, escluse in silenzio); (b) il calcolo a ritroso di `planner.js` non ha pavimento a `startTime`, per questo il Giorno 2 partiva alle **04:26** con orario impostato 07:00 — tocca il motore della giornata singola, quindi va deciso insieme.

## v5.117 — 2026-09-06
Se una tappa ha le coordinate GPS, il navigatore ci va SEMPRE sopra (non più sull'indirizzo scritto).
- **Bug**: "Naviga" e "Apri percorso completo" costruivano gli URL del navigatore **solo dal testo** (`row.address`, oppure `cliente + sede`), buttando via le coordinate salvate sulla tappa. Con insegne diffuse ("Eni", decine di sedi), civici che Maps non trova o frazioni omonime, il navigatore poteva portare **a chilometri di distanza** dal punto scelto sulla mappa. (Le schede di sosta/pranzo usavano già il GPS: era un'incoerenza.)
- **Fix**: nuovo `navPoint()` — se la tappa ha lat/lng valide si passa `lat,lng` al navigatore, altrimenti si ripiega sul testo. Usato da `routePoints()` (percorso completo: partenza, tutte le tappe, arrivo), da `stopNavUrl()` (pulsante Naviga della singola tappa) e dalle schede sosta/pranzo, ora tutte sulla stessa strada.
- **Waze**: con le coordinate si usa `ll=` (il parametro dedicato al GPS) invece di `q=`, che è una ricerca testuale. Inoltre il pulsante **Naviga** della singola tappa rispetta finalmente Waze: prima, con Waze impostato come navigatore, apriva comunque Google Maps (il ramo mancava).
- **Ricalcolo**: `rebuildStopsFromResultRows` recupera lat/lng dall'archivio quando la riga non le ha (come già faceva per telefono e orari) — una tappa salvata prima che il contatto fosse geocodificato torna così ad avere il GPS.
- Già corretti e lasciati invariati: il motore di pianificazione (`resolvePlace` restituisce subito le coordinate salvate, quindi Google Directions riceve già `lat,lng`) e la mappa del risultato (usa le coordinate della riga, poi l'archivio, e geocodifica solo come ultima risorsa).
- Verificato con 14 casi eseguiti sul sorgente reale: indirizzo+GPS → GPS; solo indirizzo → testo; `null`/`0,0`/stringhe numeriche gestiti; percorso completo con GPS dove c'è e testo dove manca, pranzo escluso; URL Google/Apple/Waze per percorso intero e singola tappa.

## v5.116 — 2026-09-06
Un luogo scelto da Maps viene salvato con le sue coordinate (lat/lng).
- **Bug**: nel form "Nuovo percorso", il pannello "+ Manuale" con "Scegli sulla mappa" compilava anche i campi nascosti `rp-custom-lat`/`rp-custom-lng`, ma il pulsante **"+ Salva e aggiungi"** (`#add-custom-stop`) le **buttava via**: la POST a `/api/addresses` non le inviava e nemmeno la tappa aggiunta al giro le portava. Il contatto finiva in archivio **senza coordinate**, pur essendo stato scelto sulla mappa. (Il gemello nella vista risultato, `#rv-add-custom-stop`, le inviava già: era un'incoerenza fra i due pannelli.)
- **Conseguenze**: ogni pianificazione doveva rigeocodificare quel contatto lato server (v5.102) e il **multi-giorno** perdeva precisione — la matrice dei tempi reali si costruisce dalle coordinate, e in montagna una posizione approssimata sposta la tappa di valle.
- **Fix 1 (client)**: `#add-custom-stop` ora legge lat/lng come fa già "+ Usa senza salvare" e le invia sia nella POST sia nella tappa aggiunta al giro; se il server ha geocodificato lui, vincono le sue.
- **Fix 2 (server, rete di sicurezza)**: `POST` e `PUT /api/addresses` ora chiamano `ensureAddressCoords()` — se c'è l'indirizzo ma mancano le coordinate, il contatto viene **geocodificato prima di scriverlo sul DB**. Vale per **ogni** via di salvataggio: scheda archivio compilata a mano, "+ Salva e aggiungi", import contatti Google, comando vocale, client vecchi.
- **Prudenza sul fallback**: si accetta solo una geocodifica **vera** di Google. `resolvePlace` ha due ripieghi — il centroide di città e, come ultima spiaggia, **le coordinate di casa** (46.004, 11.196): salvare quelle metterebbe il contatto a casa in silenzio, molto peggio del non averle. Verificato: con chiave e risposta valida → `source:"google"` accettato; senza chiave, "Via Qualunque 3, Silandro" → `local-estimate` con le coordinate di casa, **scartato**. Un errore di geocodifica non blocca mai il salvataggio.

## v5.115 — 2026-07-24
La pausa pranzo si sposta nell'ordine, senza doverle imporre un orario.
- **Bug/limite**: dopo il calcolo la pausa pranzo era "immobile": per metterla prima di un intervento preciso bisognava per forza fissarle un **orario** (`alle`), cosa scomoda e spesso sbagliata. Nell'elenco "Riordina tappe manualmente" la pausa non compariva proprio.
- **Fix**: la pausa pranzo ora è **nell'elenco riordinabile**, con le sue frecce su/giù come le tappe (distinta dall'icona e non numerata, perché non è una tappa). La si sposta dove serve e si preme "Ricalcola con quest'ordine".
- Il planner riceve la posizione come **ancoraggio all'ordine** (`lunchBeforeStopUid` = "pranzo prima di questa tappa"), non come orario: l'orario resta calcolato, con l'assorbimento della guida già introdotto in v5.094. La scelta **vince sulla logica automatica** e vale anche fuori dalla finestra pranzo — è una decisione esplicita dell'utente.
- L'ancoraggio **persiste**: viene restituito dal planner, salvato col giro e riproposto nei ricalcoli successivi (anche da altri pannelli). Se la tappa di riferimento viene eliminata, si torna in automatico alla posizione calcolata, senza errori. "Ottimizzato" azzera l'ancoraggio.
- Verificato: pranzo ancorato prima di A/B/C → finisce esattamente lì, ancoraggio restituito; uid inesistente → posizione automatica; E2E dall'interfaccia (sposta la pausa con la freccia → ricalcola → il pranzo è fra B e C).

## v5.114 — 2026-07-23
Ricerca per parole: con insegne diffuse (es. "Eni", decine di sedi) si restringe scrivendo anche la città.
- **Bug**: la ricerca cercava la **frase intera** dentro un unico blocco di testo (nome + attività + sede + indirizzo). Poiché fra i campi c'è un separatore — e l'attività è spesso vuota — cercare `"Eni Cles"` restituiva **0 risultati** pur avendo decine di "Eni" con sede "Cles". Il modo naturale per restringere semplicemente non funzionava, e con molti omonimi si era costretti a scorrere.
- **Fix**: ricerca per **parole** in AND, sia lato server (SQLite e PostgreSQL) sia lato client — ogni parola digitata deve comparire da qualche parte nel contatto, **in qualsiasi ordine**. Il punteggio di ordinamento tiene conto della parola messa peggio, quindi i match sul nome restano in cima.
- **Avviso invece del troncamento silenzioso**: se i risultati superano i 40 mostrati, in coda alla tendina compare *"Altri N risultati — aggiungi la città per restringere"* con un esempio pronto, invece di tagliare senza dirlo.
- Verificato con 60 contatti "Eni": `"Eni"` → 40 mostrati + avviso "altri 20"; `"Eni Cles"` → **1**; `"cles eni"` (ordine invertito) → **1**; `"Eni Paese 42"` → **1**; `"Eni Sassari"` (inesistente) → 0.

## v5.113 — 2026-07-23
Ricerca tappe da cellulare: si arriva finalmente ai risultati in fondo.
- **Causa 1 — tetto di 8 risultati**: i suggerimenti erano limitati a 8 (6 in un caso). Con molti contatti omonimi (es. 20 filiali "Mediolanum FBO" in sedi diverse) quelle che servivano **non erano proprio nell'elenco**. Ora il limite è `MAX_SUGGESTIONS` = 40, condiviso da tutte le tendine (tappe, partenza/arrivo, vista risultato).
- **Causa 2 — tendina più alta dello schermo**: l'altezza era fissa (240px), così su cellulare il fondo dell'elenco finiva **fuori dallo schermo** e le ultime voci restavano irraggiungibili anche se la lista scorreva. Ora `fitSuggestions()` calcola l'altezza sullo spazio reale sotto al campo (ricalcolata a ogni digitazione, a ogni render e al ruotare del telefono), con scorrimento fluido su iOS (`-webkit-overflow-scrolling`) e senza trascinare la pagina sotto (`overscroll-behavior: contain`).
- Verificato su viewport iPhone con 20 contatti omonimi: **20 suggerimenti su 20**, elenco scorrevole, e scorrendo fino in fondo l'ultima voce è realmente visibile e cliccabile (prima restava oltre il bordo).

## v5.112 — 2026-07-23
Archivio: nei risultati la SEDE è sempre visibile (e si vede quando manca).
- Le schede dell'archivio mostravano nome/attività e indirizzo, ma **non la sede** (`location`) — proprio il dato che distingue fra loro i contatti con lo stesso nome.
- Ora ogni scheda mostra **sempre** la sede, con icona dedicata e in evidenza; se manca, lo dice esplicitamente: *"Sede non indicata"*.
- Stessa cosa per l'**attività**: se c'è è il titolo della scheda (invariato), se manca compare *"Attività non indicata"*.
- Aggiunte le icone `pin` (sede) e `briefcase` (attività) allo stile SVG inline già in uso; il dato mancante usa la classe discreta `.archive-missing` (corsivo attenuato), senza badge decorativi estranei allo stile dell'app.
- Verificato sui 4 casi: con attività+sede, con attività senza sede, senza attività con sede, senza nessuna delle due.

## v5.111 — 2026-07-23
Ricerca archivio a prova di spazi (segnalazione utente: uno spazio in fondo al nome invalidava la ricerca).
- **Salvataggio pulito**: nome, attività, sede e indirizzo dei contatti vengono normalizzati prima di salvarli — NBSP (lo spazio "invisibile" che arriva copiando da Google Maps) convertito in spazio normale, spazi multipli collassati, estremi tagliati. Non si creano più contatti con uno spazio in coda al nome.
- **Ricerca tollerante**: anche il testo cercato viene normalizzato allo stesso modo, quindi uno spazio di troppo (davanti, in fondo, o doppio in mezzo) non fa più sparire i risultati.
- **Pulizia una-tantum dei contatti già salvati** (`normalizeAddressText`, SCHEMA_VERSION → 3): all'avvio gli spazi ai bordi dei contatti esistenti vengono ripuliti — l'UPDATE tocca solo le righe effettivamente sporche, su SQLite e PostgreSQL.
- Verificato: contatti salvati come `"Intesa Sanpaolo "` e `"Intesa  Sanpaolo"` finiscono entrambi come `"Intesa Sanpaolo"`; le ricerche `"Intesa"`, `"Intesa Sanpaolo"`, `"Intesa Sanpaolo "` e `" Intesa"` restituiscono tutte i risultati corretti; un contatto già sporco in archivio viene ripulito all'avvio e ridiventa trovabile.

## v5.110 — 2026-07-23
Ricerca in archivio: i contatti senza note (quasi tutti) erano invisibili.
- **Bug (grave, SQLite)**: la ricerca concatenava i campi con `||` proteggendo con `coalesce` **solo** `activity`. In SQLite `'testo' || NULL` è **NULL**, e `NULL LIKE '%x%'` non è mai vero: bastava UNA colonna NULL — tipicamente `notes`, ma anche `location`/`activity` sui contatti creati da Maps — perché il contatto **sparisse del tutto dalla ricerca**.
- Aggravante: `sqlValue("")` salva le stringhe vuote come **NULL**, quindi ogni contatto senza note aveva `notes = NULL` → praticamente **tutti** i contatti erano irraggiungibili cercando per nome.
- **Fix**: ogni colonna della ricerca è protetta con `coalesce(...,'')`. Riprodotto e verificato: 20 contatti con lo stesso nome e sedi diverse → prima **0 risultati**, ora **20**; ricerca per sede ("Sede 7") e per indirizzo ("Via Roma") corrette.
- Nota: il ramo **PostgreSQL** (produzione su Vercel) usa `concat_ws`, che ignora i NULL, e non era affetto da questo difetto.

## v5.109 — 2026-07-23
Tappa manuale da Maps: niente più contatti doppi in archivio.
- **Bug (grave)**: scegliendo un luogo sulla mappa dal pannello "+ Manuale", il pulsante **"💾 Salva"** del picker salvava SUBITO il contatto in archivio col nome grezzo di Google. L'utente poi correggeva nome cliente e sede nella scheda e premeva **"+ Salva e aggiungi"**, che salvava una **seconda volta** → ogni tappa manuale creava **due contatti** per lo stesso cliente.
- **Fix — il flusso ora è quello giusto**: dal pannello tappa manuale (sia in "Nuovo percorso" sia nella vista risultato) il picker **compila soltanto** la scheda e si chiude (`fillOnly`), riportandoti ai campi con indirizzo, coordinate, orari e telefono già inseriti. Correggi nome cliente e sede, e **solo alla fine** decidi: "+ Salva e aggiungi" (un unico contatto in archivio, coi dati corretti) oppure "+ Usa senza salvare" (tappa provvisoria).
- Il pulsante "💾 Salva" del picker non compare più in quel contesto (creava il doppione); resta invece dove ha senso, cioè scegliendo il locale di **soste e pausa pranzo**.
- Il picker non aggiunge più la tappa "al volo" dal pannello manuale (prima "✓ Usa come tappa" la inseriva subito, senza darti modo di correggere nulla): quella funzione resta disponibile come "+ Usa senza salvare", ma **dopo** la revisione.
- Verificato E2E: compilazione → correzione di nome e sede → "+ Salva e aggiungi" → **un solo** contatto in archivio, coi dati corretti.

## v5.108 — 2026-07-23
Tappa manuale + "Scegli sulla mappa": il pannello non si richiude più e non perde i campi.
- **Bug 1 — il pannello si "compattava"**: l'apertura del pannello "+ Manuale" viveva solo nel DOM (`manualPanel.style.display`), non in `state`. Ogni `render()` — incluso quello che chiude la scelta del luogo su Maps — ricostruiva l'HTML con `display:none`, quindi bisognava riaprirlo a mano ogni volta. Ora l'apertura sta in `state.rpManualOpen` e sopravvive al render.
- **Bug 2 — cancellava il nome della Sede** (e ogni campo digitato a mano): `onConfirm` del map picker salvava solo i dati di Maps in `state.route` e poi chiamava `render()`, che ricostruisce gli input **dai valori di `state.route`** — la Sede (e la Durata), digitate ma non ancora salvate, tornavano vuote. Ora prima di aprire la mappa si chiama `updateRouteFromForm()`, quindi quello che hai già scritto viene preservato.
- **Il nome scritto a mano vince su Maps**: il Cliente viene compilato da Maps solo se il campo è **vuoto** (prima il nome del luogo Google sovrascriveva sempre quello inserito da te). Indirizzo e coordinate invece vengono sempre aggiornati — è il motivo per cui si apre la mappa.
- **Orari più chiari**: un avviso dice se da Maps sono arrivati anche gli orari o se quel luogo non li espone (prima, col pannello che si chiudeva, non si vedeva nulla).
- Verificato E2E (A/B col codice precedente): pannello e campi sopravvivono al render; prima il pannello si chiudeva.

## v5.107 — 2026-07-12
Fix: i giri creati da "Crea i giri" si aprono come vere giornate singole.
- **Bug**: dopo "Crea i giri" il piano multi-giorno restava in memoria (`state.resultMultiDay`) e `renderResult` gli dà precedenza: toccando un giro creato ("Giorno 2 — …") nei salvati si riapriva il PIANO multi-giorno invece della scheda del giro. Il giro salvato era corretto, ma la sua scheda non si vedeva mai (finché non ricaricavi l'app).
- **Fix**: aprire un giro salvato (e importare un giro condiviso) azzera lo stato multi-giorno → si apre la **scheda giro vera**: tappe con Naviga/telefono/WhatsApp, percorso completo, pause, ricalcolo — una giornata singola a tutti gli effetti.
- Verificato E2E sul flusso reale: piano → Crea i giri → tocca "Giorno 2" → scheda singola con navigazione (niente più vista piano).

## v5.106 — 2026-07-12
Multi-giorno: spostare le tappe è finalmente facile + "Crea i giri" in cartella dedicata.
- **Trascinamento tappe**: il drag ora parte da TUTTA la riga (non più solo dalla minuscola maniglia): col mouse subito, su touch con PRESSIONE PROLUNGATA (350ms, con vibrazione) così lo scroll resta libero; se il dito si muove prima, vince lo scroll. La selezione del testo sulle righe è disattivata (era lei a "vincere" sul drag); la maniglia ha un'area di tocco ~44px e resta la via per il drag touch immediato. Verificato E2E: drag dal corpo riga senza selezione.
- **"Crea i giri"** (nuovo pulsante nella vista multi-giorno, era l'ultimo punto della to-do): ogni giornata del piano diventa un VERO giro salvato — navigabile, modificabile, ricalcolabile — con nome "Giorno N — data" e la sua data; tutti dentro una **cartella dedicata** col nome scelto (default "Più giorni <data>"). Al termine si apre la cartella nei giri salvati. Verificato E2E: 4 giornate → 4 giri nella cartella, visibili nella UI.

## v5.105 — 2026-07-12
Multi-giorno: l'oracolo impara il "pranzo nell'attesa" — Ortisei entra nella giornata del Nord.
- **Diagnostica reale v5.104**: Ortisei era finalmente CANDIDATO del Nord (dir 0.41, det 53'≤59') ma l'oracolo lo respingeva con "rientro 18:50", mentre il piano manuale dell'utente mostrava che il motore REALE chiude quella giornata alle **17:20** (90' di divergenza, ~85km sprecati).
- **Causa**: `evaluateDayTiming` sommava SEMPRE il pranzo in coda alla giornata, ma il motore reale lo assorbe nell'ATTESA forzata dell'apertura pomeridiana (Ortisei: arrivi ~13:05, apre 14:45 — in quell'attesa si mangia, regola v5.09x del planner reale) senza spostare la fine.
- **Fix**: se il programma valutato contiene un'attesa ≥ pranzo che interseca la finestra pranzo (stessa regola del planner reale: arrivo < chiusura finestra, inizio servizio > apertura), il pranzo NON si aggiunge in coda. Verificato: oracolo 17:31 vs reale 17:01 (residuo = allowance soste, prudente); prima 18:31.
- Regressioni: E2E multi-giorno identico; suite pranzo giornata singola invariate.

## v5.104 — 2026-07-12
Multi-giorno: tarature dalla Diagnostica reale — Ortisei candidato del Nord, dissoluzione sbloccata.
- **Diagnostica reale 2026-07-12 (v5.103)**: Ortisei respinto dal corridoio Nord con det 53' > max 34'; la dissoluzione di Cles+Mezzolombardo falliva ("senza giornata ricevente"). L'utente: «Se Ortisei finisse nel giro di San Candido allora Mezzolombardo e Cles potrebbero andare nel giro di Sen Jan e si risolverebbe».
- **`CORRIDOR_DETOUR_FRACTION` 0.20 → 0.35**: Ortisei (det 53' ≤ 0.35×169=59') diventa candidato del Nord. Coi numeri REALI del log restano esclusi tutti gli altri respinti (Cavalese→Merano 70'>31', Bressanone→Fassa 89'>38', Riva→Rovereto 69'>25').
- **`TAU_DISSOLVE` 0.65 → 0.75**: la directness ancorata al seme lontano penalizza intrinsecamente i gruppi vicino casa (Cles→giornata Sen Jan dir 0.69 è il caso BUONO); le direzioni sbagliate stanno ≥~0.9. Le vere guardie restano regola di zona + economia + oracolo.
- **Dissoluzione a doppio ordine**: si tenta far-first e poi near-first — piazzando prima Mezzolombardo il corridoio si estende e Cles diventa una diramazione da Δ49' (far-first da solo costava Δ62' > 60).
- Sim con matrice reale aggiornata (coppie rivelate dal log: SC↔Ortisei 115', SenJan↔Bressanone 94', Merano↔Cavalese 76', Merano↔Ortisei 78'): zone identiche al reale, 6→5 giornate, E2E generico invariato.

## v5.103 — 2026-07-11
Multi-giorno: DISSOLUZIONE delle mezze giornate + corridoio scalare + anti-ping-pong.
- **Dissoluzione (`dissolveDays`)**: le mezze giornate sopravvissute a fillPartial/fillDays (es. Cles+Mezzolombardo chiusa alle 10:52 con 458' di margine — Diagnostica 2026-07-11) vengono SVUOTATE distribuendo tutti i loro gruppi nelle altre giornate. Commit-or-rollback con criterio ECONOMICO: ogni gruppo deve trovare posto (oracolo reale + margine rientro, Δguida ≤ 60'/gruppo, directness ≤ 0.65 anti-mescolanza) e la guida totale aggiunta deve essere inferiore alla guida della giornata eliminata di ≥ 30'. Richiesta utente: «vengono ancora 5,5 giornate, possono diventare 4,5 con 200km in meno».
- **Corridoio scalare (fillPartial)**: `detourMax = max(25', 0.20 × tempo(seme→casa))` — per il corridoio del Nord (169') ammette diramazioni fino a ~34' (Ortisei/Merano, modello utente); per i corridoi corti nulla cambia. La Diagnostica ora logga anche i candidati respinti con det/detMax per tarare sul giro reale.
- **Anti-ping-pong (fillPartial)**: un gruppo assorbito da una giornata povera è bloccato per il resto della fase (prima Egna faceva Merano→Fassa→Merano).
- Validato su simulazione offline con la MATRICE REALE del log (coppie esatte + shortest-path): il vecchio motore riproduce esattamente le 6 giornate reali; il nuovo → 5 giornate (Cles+Mezzolombardo dissolti nella giornata Merano/Bolzano/Egna). E2E generico: output identico al vecchio. docs/MULTI_GIORNO.md aggiornato.

## v5.102 — 2026-07-09
Fix: "Ottimizza" non riordinava le tappe per alcuni utenti (tappe senza coordinate).
- **Bug**: se le tappe non avevano coordinate (lat/lng) — es. contatti d'archivio salvati senza geocodifica, o client senza chiave Google Maps che non geocodifica — il planner non poteva calcolare le distanze e l'ottimizzazione lasciava l'ordine invariato ("il giro si crea ma le tappe non sono ottimizzate"). Per chi aveva già le coordinate (archivio geocodificato da Maps) funzionava.
- **Fix (server)**: in `/api/plan` ora partenza/arrivo/tappe **senza coordinate vengono geocodificate lato server** (`resolvePlace`: Google se configurato, altrimenti stima locale per città) prima della pianificazione. `resolvePlace` ritorna subito quando le coordinate ci sono già → nessun costo per chi le ha.
- Verificato: giro con tappe senza coordinate (Milano/Verona/Rovereto) ora viene riordinato lungo il corridoio geografico invece di restare nell'ordine di inserimento.

## v5.101 — 2026-07-09
Pausa pranzo non più forzata quando la giornata non tocca la finestra pranzo.
- **Bug**: con il pranzo selezionato (o con orario fisso), se nessuna tappa entrava nella finestra pranzo — es. giornata 08:50–10:30 con finestra 11:30–14:00 — il pranzo veniva comunque inserito forzatamente (a 12:30, fuori dalla giornata). Ora: se la giornata lavorativa (dalla prima tappa all'ultima) NON si sovrappone alla finestra pranzo, il pranzo NON viene inserito.
- **Pranzo mai come prima attività**: se la giornata inizia dentro la finestra pranzo, il pranzo non viene più piazzato "in guida" prima della prima tappa — prima si lavora, poi si mangia. (Il pranzo consumato durante un'ATTESA forzata alla prima tappa — arrivo anticipato o cliente chiuso — resta valido: lì la prima attività è l'attesa, non il pranzo.)
- Verificato: giornata fuori finestra → niente pranzo; tappa lunga a cavallo → pranzo ok; prima tappa a mezzogiorno → pranzo dopo; casi attesa/prima/dopo/split invariati.

## v5.100 — 2026-07-09
Fix: anche il titolo del menu (impostazioni) finiva sotto l'ora del telefono.
- `.bsheet-header` (header sticky del menu a tendina/impostazioni) non teneva conto della status bar iOS: il titolo restava dietro l'orologio. Aggiunto `env(safe-area-inset-top)` al padding-top; lo sfondo sticky copre anche l'area della status bar. Completa il fix v5.098 sull'header principale — ora ogni superficie a tutto schermo (topbar, menu, map picker) sta sotto la barra di sistema.
- Aggiornata la sezione "Novità v5.100" in renderMenuInfo (riepilogo v5.091–5.100).

## v5.099 — 2026-07-09
Fix al flusso "tappa da Maps" nel form nuovo giro: durata di default, telefono, arrotondamento.
- **Durata di default ignorata**: `state.route.customDuration` era inizializzato a `45`, quindi mascherava sempre la "Durata intervento di default" delle impostazioni. Ora parte da `null` → le nuove tappe manuali/da Maps del nuovo giro usano davvero la durata di default impostata.
- **Telefono da Maps non caricato (nuovo giro)**: il picker `rp-custom-map-btn` non recuperava/passava il numero. Ora `onConfirm`/`onUseDirectly` ricevono il telefono dalla scheda Google e lo attaccano alla tappa (hidden `rp-custom-phone`) → Chiama/WhatsApp funzionano. *(L'email non è esposta da Google Places.)*
- **Durata usata ≠ durata mostrata (3 min invece di 5)**: l'arrotondamento a 5 min avveniva solo su `change`, che scattava DOPO il click sul pulsante "Usa senza salvare" → veniva usato il valore non arrotondato. Ora si arrotonda anche su `input` (un `type="time"` ha sempre un valore completo, quindi è sicuro) e in `updateRouteFromForm`: il valore salvato coincide sempre con quello mostrato.

## v5.098 — 2026-07-09
Fix header sotto la status bar iOS.
- La barra del menu (`.topbar`, fixed, con `viewport-fit=cover`) finiva sotto l'ora/segnale del telefono su iPhone con notch/isola. Ora il padding-top include `env(safe-area-inset-top)` (base + media query mobile), e la spaziatura del contenuto (`.tabs`, `.app`) cresce di conseguenza per non nascondere nulla sotto l'header.

## v5.097 — 2026-07-08
Telefono dalla scheda Google sulle tappe da Maps + note per singola tappa.
- **Telefono da Maps**: scegliendo una tappa sulla mappa (anche "Usa senza salvare"), il numero di telefono della scheda Google viene ora recuperato e associato alla tappa — pulsante Chiama e WhatsApp funzionano subito. *(Nota: le Places API di Google NON espongono l'email, quindi la mail non può essere recuperata da Maps; resta compilabile a mano / dall'archivio.)*
- **Note per singola tappa**: nel pannello "Impostazioni tappa" (dentro il risultato) c'è ora un campo **Note tappa**, oltre alle note del giro. Le note si salvano al Ricalcolo e persistono con il giro; vengono mostrate nel dettaglio della tappa.
- Plumbing `phone`/`email`/`notes` propagato attraverso il planner (normalizeStop → righe risultato → ricostruzione) e preservato nei replan.

## v5.096 — 2026-07-08
Durata intervento di default personalizzabile nelle impostazioni.
- Nuovo campo **"Durata intervento di default"** in Impostazioni → Partenza e rientro. Le nuove tappe (aggiunta manuale/"Usa senza salvare", tappe personalizzate, contatti d'archivio senza durata propria) partono da questo valore invece del fisso 45 min. Utile per giri di consegne con durata breve ripetuta.
- DB: nuova colonna `default_stop_duration` in `user_settings` (SCHEMA_VERSION → 2; migrazione SQLite + Postgres). Roundtrip verificato.

## v5.095 — 2026-07-08
Tre comodità: scatti da 5 minuti, WhatsApp senza numero, ricalcolo automatico all'eliminazione.
- **Orari a scatti di 5 minuti**: durata intervento, orari di arrivo/partenza e ogni campo orario ora si arrotondano al multiplo di 5 più vicino. (`step="300"` non bastava: la ruota nativa iOS lo ignora e mostra scatti da 1 min — ora arrotondiamo al volo al `change`.)
- **WhatsApp senza numero**: se la tappa non ha un numero associato, il pulsante non apre più un link rotto (`wa.me/?text=` → "impossibile aprire questo link"): mostra un avviso "Nessun numero WhatsApp per questa tappa".
- **Eliminazione tappa → ricalcolo automatico**: rimuovendo una tappa dal risultato, orari e rientro si aggiornano subito, senza dover premere Ricalcola a mano.

## v5.094 — 2026-07-08
Pranzo "in guida": il tragitto verso il ristorante ora è valutato — niente doppio conteggio.
- **Bug**: quando il pranzo veniva messo a un locale sul percorso verso una tappa lunga (es. Albergo Aida, a 2 minuti da QC Terme), la guida precedente→ristorante veniva contata IN PIÙ rispetto alla guida piena precedente→tappa. Risultato: un "vuoto" (fino a 40 min) tra fine pranzo e inizio tappa, che variava con l'orario di partenza. La posizione reale del ristorante (vicino alla tappa) non veniva mai valutata.
- **Fix (planner)**: un break "in guida" (pranzo/sosta a un locale sul corridoio) ora ASSORBE la guida della tappa seguente: il tratto precedente→locale è parte del tratto precedente→tappa, non un'aggiunta. La guida residua della tappa si riduce di conseguenza e lo shift temporale conta solo la durata pausa (+ eventuale extra fuori corridoio). Tempo aggiunto = solo la durata del pranzo, a qualsiasi partenza.
- Sostituisce l'approccio v5.093 (deferimento "a destinazione"), che nascondeva la guida invece di attribuirla.
- Verificato: Sanae 12:09 → pranzo (guida 23) → QC 13:34 (guida 17) = +45 min netti (la sola pausa), identico a 08:00/08:20/08:40; casi prima/dopo/split/attesa, pick e delete invariati.

## v5.093 — 2026-07-06
Pranzo prima di una tappa lunga: niente più "vuoto" al variare della partenza.
- **Bug**: con una tappa lunga (es. QC Terme, che scavalca la finestra pranzo) raggiunta da una guida lunga, spostando la partenza avanti di 20 min il pranzo veniva messo "in guida" verso la tappa e restava la guida (40 min) come vuoto tra fine pranzo e inizio tappa; con la partenza prima invece il pranzo finiva subito prima della tappa, senza vuoto.
- **Fix (planner)**: se si sta guidando verso una tappa lunga che inizia nella finestra e finisce dopo, il pranzo viene messo A DESTINAZIONE (subito prima della tappa), non a metà tratta — così il pranzo slitta insieme alla partenza e non lascia buchi. Solo quando altrimenti resterebbe il vuoto (tappa lunga, guida ≥ 20 min).
- Verificato: il vuoto sparisce a tutte le partenze (08:00/08:20/08:40); casi prima/dopo/split/attesa e pranzo naturale invariati.

## v5.083 — 2026-07-06
FIX: giri salvati che si duplicano quando li modifichi + pausa pranzo non rispettata.
- **Duplicazione (mai più)**: cambiare la DATA di un giro salvato — sia dall'input data dentro il risultato, sia dal campo data sulla scheda del giro (reschedule) — ricostruiva `state.route` SENZA l'`id`, quindi `planCurrentRoute` inviava `id: undefined` e il server CREAVA un nuovo giro invece di aggiornare quello esistente. Ora entrambe le strade preservano l'`id` → ricalcolo IN PLACE. (Il reschedule ricostruiva anche le tappe da `plannedStops`, assente nel payload → tappe vuote: ora usa `rebuildStopsFromResultRows(rows)`.)
- **Pausa pranzo #1**: `updateRouteFromForm` leggeva `Boolean(v.lunchBreak)`; con l'input nascosto `value="off"`, da spuntato togliere il pranzo dava comunque la stringa "off" → `Boolean("off") === true`. Il form non poteva MAI disattivare il pranzo. Fix: `v.lunchBreak === "on"`.
- **Pausa pranzo #2**: riordinando le tappe (`replanWithOrder`) il payload non includeva `lunchBreak`, così il server reinseriva il pranzo dal default impostazioni. Ora inoltra `lunchBreak/lunchBreakMinutes/lunchFixedTime` del giro → la pausa non "risorge".
- Verificato end-to-end sul server reale: reschedule con id → nessun duplicato (senza id se ne creava uno, confermato); giro senza pranzo che resta senza pranzo dopo modifica e dopo riordino.

## v5.092 — 2026-07-06
Pranzo nell'attesa: se si arriva a un cliente CHIUSO per pranzo (o comunque c'è un'attesa che cade nella finestra 11:30–14:00), ora si mangia nell'attesa.
- **Caso aggiunto**: arrivo a locale chiuso (es. cliente chiuso 12–15, si arriva alle 12:30) → il pranzo viene messo nell'attesa (~12:45) senza spostare la tappa, che parte alla riapertura. Prima in questo caso il pranzo non veniva messo.
- Generalizzato: qualsiasi attesa prima di una tappa che cade nella finestra pranzo → si mangia lì. Copre anche il caso "inizia in finestra con attesa" già presente.
- Verificato col planner (arrivo a locale chiuso → pranzo @12:45 nell'attesa; casi prima/dopo/split invariati; regressione ok; pranzo disattivato assente).

## v5.091 — 2026-07-06
Pranzo flessibile su tappa lunga: ora segue la logica reale (prima / dopo / spezza) invece di spezzare sempre.
- **Inizia dentro la finestra (11:30–14:00) e finisce dopo** → pranzo PRIMA della tappa, senza spezzarla (se c'è attesa il pranzo sta nell'attesa e la tappa non slitta; altrimenti la tappa slitta dopo il pranzo, solo se non sfora l'orario di chiusura del cliente — se sforerebbe, ripiega sullo split).
- **Inizia prima della finestra e finisce dopo (a cavallo)** → spezza a metà giornata (~12:45).
- **Inizia prima e finisce dentro** → pranzo DOPO l'intervento (già così).
- Gli orari di apertura/chiusura del cliente restano vincolanti (chiusura pranzo del cliente → si mangia nella chiusura, come già avviene). Il locale del pranzo tiene conto degli orari del ristorante (ricerca in archivio).
- Verificato col planner su tutti i casi (prima/dopo/split, con e senza attesa, cliente aperto/chiuso) + regressione (pranzo naturale invariato, pranzo disattivato assente).

## v5.090 — 2026-07-06
Pausa pranzo flessibile: NON sparisce più su una tappa lunga che scavalca la finestra pranzo.
- **Bug (riprodotto)**: giro salvato con pranzo a orario FISSO su una tappa lunga (es. inizia alle 12:05 e dura 4h). Togliendo la spunta "alle" (orario fisso) e ricalcolando, il pranzo SPARIVA: il planner metteva il pranzo flessibile solo se una tappa "finiva" dentro la finestra 11:30–14:00, ma una tappa che la scavalca non offriva alcuno slot naturale.
- **Fix (planner)**: nuovo fallback — se il pranzo è attivo ma nessuno slot naturale esiste e una tappa è in servizio a cavallo della finestra pranzo (ed è più lunga della pausa), la tappa viene SPEZZATA a metà giornata (~12:45, dentro il suo orario) e il pranzo inserito nel mezzo. Riusa la stessa logica di split dell'orario fisso. È puramente additivo: si attiva solo quando altrimenti non ci sarebbe pranzo, quindi i giri con pranzo già piazzato non cambiano.
- Verificato col planner (caso tappa 12:05/4h e tappa lunga 420min → pranzo @12:45; caso normale invariato) e con browser reale (giro salvato: tolta "alle" + Ricalcola → il pranzo resta, flessibile).

## v5.089 — 2026-07-06
Pausa pranzo — spunta "alle" (orario fisso) più coerente nel form Percorso.
- La spunta "alle" nel form Percorso non veniva salvata nello stato: toglierla poteva essere annullata al primo re-render (l'orario fisso "tornava"). Ora togliere/mettere "alle" viene memorizzato subito (come già avviene dentro il risultato) e NON tocca la spunta "Pausa pranzo".
- Nota: nel risultato togliere "alle" già funziona (il pranzo resta, a orario libero) — verificato con browser reale su un giro con pranzo a orario fisso: tolta "alle" la pausa resta e il ricalcolo la mette a orario flessibile.

## v5.088 — 2026-07-06
Due fix su riordino tappe e impostazioni:
- **Riordino con tappa spezzata dal pranzo**: riordinando le tappe, una tappa spezzata dalla pausa pranzo prendeva come durata solo quella della MATTINA — mezzo intervento andava perso. Causa: `replanWithOrder` inviava `row.durationMinutes` (solo il troncone mattutino) invece di riunire mattina+pomeriggio come già fa il ricalcolo normale. Ora la durata viene riunita (e vengono preservati anche finestra oraria personalizzata e flag "prima tappa" dopo il riordino).
- **Impostazioni che resettavano partenza/arrivo**: salvare le Impostazioni sovrascriveva la partenza/arrivo del percorso col "punto di partenza predefinito", anche se ne avevi impostato uno a mano. Ora il predefinito pre-compila SOLO quando il campo è vuoto: salvare le impostazioni non cancella più una partenza/arrivo scelti a mano.
- Verificato col planner: tappa spezzata da 180 min che dopo il riordino resta 180 (prima diventava ~169, solo la mattina); tappa non spezzata invariata.

## v5.087 — 2026-07-06
Soste automatiche: ora si possono togliere (prima "risorgevano").
- **Bug**: eliminare una sosta automatica non funzionava — il planner la re-inseriva a ogni ricalcolo (le soste sono derivate dalla guida cumulata, senza soppressione).
- **Fix**: flag di giro `restBreaks` (default on). Nella vista risultato c'è il pulsante **"Togli soste" / "Soste auto"**; eliminare una sosta automatica disattiva le soste per quel giro. Lo stato viene salvato col giro (persiste a riapertura e ricalcolo). Le soste **scelte a mano** restano tappe reali ed eliminabili singolarmente.
- Verificato col planner (togli → 0 soste, persiste, riattiva → tornano) e con browser reale (pulsante che toglie/rimette le soste su un giro salvato).

> Nota: la SOSTA scelta a mano può ancora spostarsi se cade nel "buco" di un cliente spezzato dagli orari (stesso caso limite del pranzo pre-v5.085) — non toccato qui, è un caso raro.

## v5.086 — 2026-07-06
Rifinitura pranzo scelto a mano: se il ristorante scelto è LONTANO dal corridoio del giro, il tragitto reale (andata) viene ora conteggiato nei tempi invece di essere azzerato — così la giornata (e l'orario di rientro) non risulta sottostimata. Il caso normale (locale sul percorso) è invariato.

## v5.085 — 2026-07-06
FIX: cambiare il LUOGO del pranzo non deve cambiare l'ORARIO.
- **Bug**: creato un giro con pranzo a metà giornata, cambiando il ristorante il pranzo finiva a fine giornata e l'orario usciva dalla finestra. Causa (riprodotta col planner): il pranzo scelto a mano diventava una "tappa" senza finestra oraria; se un cliente era spezzato dalla chiusura (mattina/pomeriggio), `rebuildStopsFromResultRows` riuniva le due parti e il pranzo — che stava nel mezzo — finiva DOPO tutta la tappa, trascinando i tempi.
- **Fix**: il pranzo scelto a mano non è più una tappa. Il locale scelto viaggia come `lunchFixedSpot` e il replan usa `lunchBreak:true`: il planner mantiene la POSIZIONE TEMPORALE (metà giornata / gap chiusura) e forza SOLO il locale (`makeLunchEntry` short-circuit, bypassa ricerca archivio e limite deviazione). Persistenza via la riga pranzo `userPicked:true` (ri-derivata al replan/riordino/riapertura, senza contaminare altri giri).
- **Gestione pranzo**: eliminare il pranzo ora lo tiene eliminato (non "risorge" al replan); lo stato pranzo (acceso/spento) del giro viene preservato ai ricalcoli; il toggle pranzo conserva/dimentica coerentemente il locale scelto.
- Verificato col planner reale: creazione (pranzo a metà giornata), cambio locale (resta a metà giornata col ristorante scelto), persistenza tra replan, eliminazione.

> Nota: restano da valutare a parte alcuni casi limite pre-esistenti del planner sulle tappe spezzate e la gestione delle SOSTE (sosta scelta a mano che deriva fuori posto, sosta d'archivio non eliminabile) — non toccati qui per non rischiare regressioni sulla logica di creazione.

## v5.084 — 2026-07-06
FIX: caccia a TUTTI i bug di duplicazione (una scheda/giro non si deve mai duplicare quando lo modifichi).
- **Cliente in anagrafica (il bug segnalato)**: modificando un contatto (es. il "tempo abituale") poteva crearsi un doppione. Causa: dopo il salvataggio (PUT) l'id del form veniva azzerato PRIMA del refresh dei dati (round-trip di rete lento); un secondo tap su "Salva" in quella finestra ripartiva come POST → nuova scheda. Fix: guardia anti doppio-submit in `saveAddressForm` + refresh PRIMA di azzerare l'id + guardia in apertura modifica (mai un form senza id).
- **Giri multi-giorno**: ri-salvare un giro caricato creava un doppione (c'era solo POST, nessun update). Aggiunto `PUT /api/multiday-plans/:id` + `updateMultiDayPlan`; il client ora tiene l'id del giro caricato e aggiorna in place.
- **Ricalcolo giro (single-day)**: se un replan puntava a un id inesistente/di altro utente, il server creava un nuovo giro. Ora risponde 404 e non crea nulla (una modifica non genera mai un doppione).
- **Recupero dati dispositivo**: due piani multi-giorno locali con lo stesso nome venivano importati entrambi; aggiunta la dedup mancante.
- Tutto verificato: server reale (multi-day in place, /api/plan 404) e browser reale via Playwright (modifica cliente in place, niente doppione anche col doppio tap su server lento).

## v5.082 — 2026-07-02
RECUPERO DEL DATABASE PRECEDENTE (la scoperta chiave: il 25/6, durante la crisi, al progetto è stato agganciato un database Prisma NUOVO e vuoto — emerald-engine; tutti i dati e gli utenti sono rimasti in quello vecchio del 1/6 — cobalt-globe, mai cancellato):
- **`server/dbImport.js`**: trova i database "candidati" tra le env var (valori postgres:// diversi da quello attivo), li ISPEZIONA in sola lettura (conteggi + username, per riconoscerli) e su conferma ne COPIA i dati nel database attivo. Idempotente (`ON CONFLICT DO NOTHING`, rilanciabile senza doppioni), a blocchi (max 40 righe/400KB per statement), sequenze id riallineate, SORGENTE MAI MODIFICATA. L'utente id-1 del vecchio DB si fonde con l'account admin attuale (id-1): i suoi giri passano all'account attuale; gli altri utenti vengono ricreati con le loro password.
- **Admin panel**: nuova sezione "Recupero database precedente" — pulsante Cerca → schede per candidato (host, env var, conteggi, account trovati) → Importa con conferma → report per tabella. Endpoint `GET /api/admin/old-dbs` e `POST /api/admin/import-old-db` (token admin; inclusi nel budget watchdog lungo).
- Verificato end-to-end con due Postgres reali: ispezione corretta, merge id-1 → admin attuale (4 giri + 3 contatti visibili), login del vecchio utente "collega" con la SUA password, nuovo insert senza collisioni id, re-import = 0 copie, sorgente intatta.

## v5.081 — 2026-07-02
RECUPERO DATI DISPOSITIVO (il caso reale post-v5.080: login ok ma account server VUOTO — i giri dell'era local-first sono rimasti solo in IndexedDB sul telefono, mai riusciti a salire durante il guasto):
- **`recuperaDatiDispositivo()`**: carica sull'account corrente contatti, giri, cartelle, piani e impostazioni rimasti in IndexedDB. IDEMPOTENTE (match per indirizzo+cliente / nome+data / nome): rilanciabile senza doppioni. Gli `addressId` delle tappe vengono RIMAPPATI sui nuovi id d'archivio del server (preserva lo storico visite); i giri vengono riassegnati alle cartelle ricreate.
- **Proposta automatica al login**: se l'account sul server è vuoto ma il dispositivo ha dati locali, l'app propone il recupero (il no viene ricordato). Pulsante manuale sempre disponibile: Menu → Account → "Carica i dati salvati su questo dispositivo".
- Verifica browser: 7/7 (prompt, recupero completo, remap addressId, cartella, niente doppioni al secondo giro) + suite online-first 16/16 invariata.

## v5.080 — 2026-07-02
**RITORNO ONLINE-FIRST** (richiesta esplicita del titolare dopo le settimane di guasto dell'era local-first) + entry Vercel nativa:
- **Server = fonte dei dati, login = porta d'ingresso** (come prima della v5.065): rimosso l'instradamento IndexedDB (`_isLocal` → false), l'utente fittizio `{username:"locale", id:0}`, il sync bidirezionale in background e il backup settimanale. Una 401 riporta al login; senza sessione l'app mostra SOLO la schermata di accesso; se il server è irraggiungibile → schermata "Riprova" esplicita (mai silenzio). `syncNow` = ricarica dal server.
- **Fallback `user_id=1` RIMOSSO anche lato server**: endpoint dati → 401 senza sessione (niente bucket condiviso anonimo). `/api/config` e `/api/health` restano pubblici. `POST /api/routes` persiste `source`.
- **Entry Vercel NATIVA**: nuova `api/index.js` che esporta direttamente `requestHandler` (estratto da `server/index.js`); `vercel.json` passa da `builds`+`routes` legacy a `functions`+`rewrites` (statici serviti dalla piattaforma da `public/`, maxDuration 60). Eliminato l'`http.Server` esportato + `listen()` intercettato dal bridge del runtime — il livello dove le richieste restavano appese. In locale nulla cambia (`node server/index.js`).
- **Bonifica outbox una-tantum**: le modifiche accodate offline durante il guasto vengono inviate al server al primo login (`_bonificaOutbox`); FIX CONFERMATO dalla diagnostica: una entry rifiutata permanentemente dal server (4xx) ora viene SCARTATA invece di avvelenare la coda e riprovare all'infinito (`_serverFetch` ora espone `err.status`); il remap id locale è best-effort e non blocca più la coda.
- **Zombie-killer**: `uncaughtException` ora esce (`process.exit(1)`) dopo il log — un processo corrotto non resta a ricevere richieste senza mai rispondere; `pgPool.on("error")` evita che un client idle uccida il processo. Condivisione: link generato leggendo il giro dal server; import → copia salvata sul server del destinatario con `source:"imported"` e tappe self-contained (`addressId` azzerati), richiede login.
- **Verifica**: suite browser end-to-end 16/16 (login gate, CRUD dal server su contesto vergine, isolamento utenti, condivisione+import self-contained con originale intatto, bonifica outbox, server giù→Riprova→login).

## v5.079 — 2026-07-02
TROVATA la causa del sito "appeso per sempre" (diagnostica multi-agente + riproduzione locale): richieste che non ricevevano MAI una risposta.
- **Bug 1 (critico)**: `new URL(request.url, http://Host)` era FUORI dal try/catch (sia in `handleApi` sia in `serveStatic`): un header `Host` malformato (i bot che scansionano *.vercel.app ne mandano di continuo) lanciava `Invalid URL` PRIMA di ogni risposta; la rejection veniva inghiottita da `unhandledRejection` e il socket restava aperto per sempre. Su Vercel ogni richiesta così appesa tiene occupata un'invocazione ~300s → le istanze Fluid si saturano → anche le richieste legittime restano "in caricamento" all'infinito (senza nemmeno un 504). Spiega il consumo anomalo: 222 GB-Hrs provisioned con 22 minuti di CPU. **Riprodotto in locale, poi verificato il fix: risposta in 45ms.** Fix: base URL fissa (`http://internal`, l'Host non serve per il path) + parse dentro try.
- **Bug 2 (critico)**: `sendJson` nel catch finale poteva rilanciare (`ERR_HTTP_HEADERS_SENT` se l'errore arrivava a risposta iniziata) → di nuovo socket appeso. Fix: `sendJson` non lancia mai; nuova `forceEnd()` che chiude la risposta in modo infallibile.
- **Bug 3 (critico)**: la promise di `handleApi` (e di `serveIndex`) non era mai awaitata/catchata nel callback di `createServer`. Fix: `.catch(...)` con `forceEnd` su tutti i punti d'ingresso.
- **WATCHDOG**: timer per OGNI richiesta — se il server non ha risposto entro il budget (25s; 60s per plan/multiday/voice/backup), risposta 503 forzata e leggibile. Nessuna richiesta può più restare appesa, qualunque bug futuro ci sia. Verificato (503 esatto al millisecondo col budget di test).
- Timeout aggiunti alle fetch OpenAI (voice understand 25s, transcribe 50s — prima NESSUNO). `/api/backup`: `listFolders` letta una volta sola (era N+1 nel ciclo cartelle).

## v5.078 — 2026-07-01
Il DB Prisma strozzato mandava in 504 anche la v5.077 (persino il primo init non completava). Due contromisure radicali:
- **`/api/health` istantaneo e indipendente**: nuova `quickDbCheck()` (db.js) — connessione dedicata con timeout 4s+4s, NIENTE init/migrazioni. Health risponde SEMPRE entro ~8s (anche su piano Vercel Hobby 10s), con l'errore DB reale in `dbError`. Misurato: 0,05-0,1s con DB su/giù in locale.
- **Schema Postgres in UNA query**: `PG_SCHEMA_DDL` (db.js) — tutte le tabelle + tutte le colonne storiche in un'unica stringa idempotente (`IF NOT EXISTS` ovunque, incluso `ADD COLUMN IF NOT EXISTS`). Il primo init passa da ~100 round-trip a **3** (check versione + DDL + marcatura; +1 SELECT backfill orari). Con un DB che risponde lento, ora l'init ce la fa comunque. `initPostgresDb` rimossa (lo schema Postgres vive SOLO in `PG_SCHEMA_DDL`); le `migrate*()` restano per SQLite. **Verificato: schema generato dalla DDL unica = identico colonna per colonna a quello del vecchio percorso** (diff su information_schema).

## v5.077 — 2026-07-01
FIX 504 a catena + consumo operazioni Prisma (100k/mese bruciate):
- **Causa trovata nei runtime log**: ogni chiamata `/api/*` moriva in **504**. Ad ogni cold start Vercel il server rifaceva TUTTE le migrazioni schema (~50 query: CREATE + decine di ALTER/controlli colonne) prima di rispondere; col DB Prisma lento/freddo sforava il limite funzione → richiesta uccisa a metà → l'app riprovava → altre ~50 query. Circolo vizioso: nessuna risposta all'utente E ~7.000 operazioni Prisma bruciate in un giorno (100k sforate a giugno → DB bloccato da Prisma → "app rotta").
- **Fix — migrazioni una volta sola**: nuova tabella `schema_meta` + costante `SCHEMA_VERSION` in `db.js`. Le migrazioni girano solo quando la versione cambia; i cold start successivi fanno UNA query di verifica. ⚠️ Regola nuova: chi aggiunge una migrazione DEVE incrementare `SCHEMA_VERSION` (vedi CLAUDE.md).
- **Fix — errori leggibili invece di 504**: `query_timeout: 8000` sul pool pg — un DB che accetta la connessione ma non risponde alle query ora produce un errore esposto da `/api/health` in `dbError`, invece di appendere la funzione fino al 504.
- **Fix — boot error non permanente**: un'istanza col boot fallito riprova dopo 30s (prima restava avvelenata a 503 finché non veniva riciclata, anche a DB risvegliato).

## v5.076 — 2026-06-28
- Visibilità sincronizzazione (l'utente non aveva modo di sapere se l'app fosse connessa/sincronizzata). Menu Account → nuova sezione "Sincronizzazione": Stato (Collegato al server / Solo locale), Ultima sincronizzazione (quando), Distanze (Google Maps reali / stima locale), e pulsante "Sincronizza ora". `syncNow()` ricontrolla connessione (health/config), scarica i dati dal server, aggiorna l'UI e mostra l'esito con un toast esplicito ("Sincronizzato col server ✓" o "Server non raggiungibile — riprova"). Così si vede subito se sta funzionando. `_lastSyncLabel()` legge `_lastSync`.

## v5.075 — 2026-06-28
- Login/sync: alzato il timeout a 30s (un DB Postgres "in pausa" può metterci 20-30s a svegliarsi al primo accesso; prima 15s/20s abortivano con "Fetch is aborted"). Messaggio d'errore amichevole in caso di abort ("Server non raggiungibile — si sta avviando, riprova tra qualche secondo") invece dell'errore tecnico. Così, con DB freddo, basta riprovare il login e riesce.

## v5.074 — 2026-06-28
- FIX "intrappolato in locale, non posso loggarmi né uscire": in modalità local-first l'app apre con un utente fittizio "locale", quindi non mostra il login; e i pulsanti Esci/Accedi facevano `fetch` SENZA timeout → col server lento restavano appesi e non succedeva nulla. Fix: (1) logout con timeout 6s + prosegue comunque (svuota utente e mostra la schermata di accesso anche se il server non risponde); (2) login/registrazione/setup con timeout 15s + al successo `syncFromServer` scarica subito i dati e ri-renderizza; (3) nuovo pulsante "Accedi / Sincronizza" nel menu Account quando NON autenticati (`!state._authVerified`), che porta direttamente all'accesso senza dover prima uscire. Così dopo un avvio in locale l'utente può accedere al proprio account e riavere i dati.

## v5.073 — 2026-06-28
- FIX dati "spariti" dopo il fix avvio v5.072: se il server era lento l'app si apriva in locale (IndexedDB vuota) e i dati non tornavano. NB: i dati sul server (Postgres) NON erano persi — `syncFromServer` SOLO scarica dal server, `_applyPull` scrive SOLO in locale (`_idbReplaceAll`), non cancella mai il server; e senza mutazioni utente la coda è vuota → server intatto. Fix: (1) `syncFromServer` ora parte SEMPRE in background dopo l'avvio (non solo se l'auth veloce entro 6s è riuscita), così col cookie valido scarica i dati e ri-renderizza appena il server risponde → i dati RITORNANO da soli; (2) timeout 20s su `_serverFetch` (prima nessuno). Con v5.072+5.073 l'app si apre sempre e recupera i dati non appena il server è raggiungibile.

## v5.072 — 2026-06-28
- FIX CRITICO avvio: l'app restava bloccata sullo splash iniziale. Causa: nel boot (`init` → `loadInitialData`) le fetch a `/api/auth/me`, `/api/health`, `/api/config`, `/api/settings` NON avevano timeout — con server lento/bloccato (cold start o deploy Vercel in corso) l'`await` non ritornava mai e `hideSplash()` non veniva chiamato (i `.catch` intercettano i reject, non gli hang). Fix: helper `timeoutSignal(ms)` (AbortController+setTimeout, universale, non `AbortSignal.timeout` che è iOS 16+); `api()` applica un timeout (default 60s; 6s per le chiamate di boot); `/api/auth/me` 6s; SAFETY NET che forza `hideSplash()` dopo 9s comunque vada. Così l'app si apre SEMPRE (in locale via IndexedDB se il server non risponde), coerente col design local-first.

## v5.071 — 2026-06-28
- Multi-giorno: aggiunta una riga di versione nella Diagnostica (`MOTORE: per-zona + fillPartial (v5.071)`) per capire a colpo d'occhio se il server sta girando la nuova logica o un build vecchio (deploy Vercel in ritardo/collisioni tra sessioni). Nessun cambio alla logica di raggruppamento. Bump per forzare un deploy pulito.

## v5.070 — 2026-06-28
- Multi-giorno: `server/multiDayPlanner.js` riportato alla costruzione PER-ZONA (v5.029) + aggiunta UNIONE PARZIALE sul corridoio (`fillPartial`). NB: su `main` era finita (sessione parallela) la versione a greedy globale "gate sul corridoio", che sul giro reale faceva SNAKE (Ortisei→…→Valsugana) e FRAMMENTAVA (4 giornate da 1 tappa) — vedi `docs/MULTI_GIORNO.md`, "greedy globale" tra gli approcci falliti. Si torna a: `assignZones` (zone = valli, corrette) → `growDays` per-zona → `fillPartial` (NUOVO) → `fillDays`. `fillPartial`: una giornata lontana POVERA (slack > `SLACK_MIN` 75') assorbe singoli GRUPPI atomici "sulla via" da zone adiacenti (resto LIBERO), con metrica DIRECTNESS = `legMin(seme,g)/(legMin(seme,casa)+legMin(g,casa))` (savings di Clarke-Wright) ANCORATA AL SEME FISSO — l'unico ancoraggio che l'hub vicino casa non inganna (Ortisei→Pergine 0.85 escluso, San Candido→Trento 0.79 escluso, Tione→Riva 0.39 incluso); soglie `TAU_PARTIAL` 0.45, `CORRIDOR_DETOUR` 25'; GATE ANTI-FURTO (il donatore resta non-vuoto e fattibile); sposta gruppi interi (co-locate mai separate). Additivo: no-op se nessuna giornata è povera. Mantenuto il fix `if→while` in `dayHoursFeasible` dalla v5.069. Esito di un design-panel multi-agente. Da validare/tarare sulla Diagnostica del giro reale.

## v5.069 — 2026-06-28
Sync offline affidabile — outbox durabile + merge non distruttivo (IndexedDB v2):
- **Le cancellazioni offline non “risorgono” più**: ogni modifica/cancellazione viene messa in una coda durabile (`outbox`) che sopravvive a reload e mancanza di rete; alla riconnessione viene inviata al server PRIMA di ri-scaricare i dati, così un giro/indirizzo cancellato offline resta cancellato.
- **Niente più perdita di scritture offline**: creazioni e modifiche fatte senza rete vengono inviate appena torna la connessione (al riavvio e sull'evento `online`), con riconciliazione dell'id assegnato dal server.
- **Pull non distruttivo**: al sync iniziale i record con operazioni ancora in coda non vengono sovrascritti dal server (le modifiche locali non sincronizzate vincono), e i record con una cancellazione in sospeso non vengono re-importati.
- Verificato con simulazione dei casi critici (cancella offline, crea offline, crea+modifica offline, delete/update in sospeso durante il pull).

> Nota: la deduplica perfetta tra PIÙ dispositivi che modificano lo STESSO record contemporaneamente offline richiederebbe un id stabile lato server (`client_uid`): è un irrobustimento futuro. I casi reali a singolo utente (un device, o device diversi non in conflitto simultaneo) sono coperti.

## v5.068 — 2026-06-28
Giri salvati offline + sync dettaglio (fix regressione local-first):
- **Apertura giri salvati**: prima, da sincronizzati, il sync scaricava solo un riassunto dei giri → aprendo un giro salvato si vedevano 0 tappe / niente meteo. Ora ogni giro pianificato viene messo in cache COMPLETO in IndexedDB (tappe, meteo, costi) e il sync usa `/api/routes?full=1`, quindi lista e apertura funzionano anche offline.
- **Server `/api/routes?full=1`**: nuova opzione che restituisce i giri completi da un'unica query (`listRoutes(full)`), senza N+1.
- **Rinomina giro**: la PUT locale faceva un replace che cancellava il dettaglio del giro dalla cache fino al sync successivo; ora fa merge e preserva tappe/meteo.
- **Condivisione / Duplica / Import / Backup**: i giri vengono sempre normalizzati nella forma "piatta" che il server e l'import si aspettano (helper `_routeRecordToFlat`), così il giro condiviso/importato/duplicato/ripristinato mantiene nome, partenza/arrivo e tappe (prima poteva risultare vuoto o senza nome).
- `/api/plan` restituisce ora anche il nome assegnato, così la cache locale mostra subito il nome reale.

> Restano da affrontare, come intervento di sync dedicato e testato a parte: cancellazioni offline che “risorgono” al sync, collisioni di id tra dispositivi diversi nel backup, e merge non distruttivo durante il sync iniziale.

## v5.067 — 2026-06-28
Audit discrepanze tra funzioni simili + fix bug e pulizia (nessuna funzione rimossa):
- **Pranzo (planner)**: i limiti di detour/orario del gap di chiusura (`gapMaxDetourKm`, `gapLunchClose`) ora vengono effettivamente passati a `makeLunchEntry` nei tre rami split-gap/wait-time — prima erano calcolati ma ignorati, così un ristorante troppo lontano poteva spingere la tappa pomeridiana.
- **`/opening` locale (offline)**: ritornava `{status}` con chiavi sbagliate e logica errata (chiave giorno `mon`/`tue` invece che numerica) → badge sempre "Sconosciuto". Ora ritorna `{isOpen, weekdayText}` come il server, con calcolo aperto/chiuso orario-aware e testo settimanale lunedì-first.
- **`deriveHoursFromWeekly`**: se il lunedì era "chiuso" azzerava gli orari legacy invece di prendere il primo giorno feriale aperto. Corretto.
- **Ricerca indirizzi offline**: ora ordinata come il server (attività, cliente, località, id).
- **Piani multi-giorno offline**: calcolato `stopCount` → niente più "undefined tappe".
- **`dayHoursFeasible` (multi-giorno)**: modello soste allineato agli altri stimatori (`while` invece di `if`).
- **`stopHoursHint`**: giorno "continuo" senza orari completi ora mostra "—" come `weeklyHoursSummary`.
- **WhatsApp/telefono**: `formatPhoneForWhatsApp` semplificato (rimosso handling `+` morto); `parseTimeToMinutes` ora valida i range e accetta `:`/`.` come il planner; tipo telefono dedotto con helper condiviso `detectPhoneType` anche nell'autocomplete del form (prima solo nel picker mappa).
- **Admin login**: niente più crash 500 con body senza `secret` → 401 corretto.
- **Condivisione giri**: non marca più il payload del creatore come `imported` (il tag lo mette il client all'import) e registra l'autore reale invece di `user_id=0`.
- **Pulizia**: rimosso codice morto (`_scSave/_scLoad/_scApply`, `showNicknameSetup`, guardia `t < -0.05` irraggiungibile); schede break pranzo/sosta unificate in `renderBreakCard`; `readWeeklyHours()` chiamata una volta sola; default `max_detour_km` allineato (1.5) tra SQLite e Postgres.

## v5.066 — 2026-06-26
- Sync bidirezionale IndexedDB ↔ server: all'avvio (se login disponibile) scarica tutti i dati dal server e aggiorna IndexedDB; ogni scrittura viene replicata al server in background (fire-and-forget). Backup settimanale automatico: se l'ultimo backup ha più di 7 giorni, l'intero IndexedDB viene inviato al server via `/api/backup`. L'app si avvia sempre con i dati locali — il login non è più bloccante: se il server non risponde, continua offline senza errori.

## v5.065 — 2026-06-26
- Architettura local-first: tutti i dati (indirizzi, giri salvati, impostazioni, cartelle, piani multi-giorno) ora sono in IndexedDB nel browser. Il server è mantenuto solo per la pianificazione percorso (chiave Google Maps lato server) e le API di condivisione. Login e registrazione rimossi — nessun account necessario. Il server non richiede più autenticazione per le API di pianificazione. La funzione di condivisione giri invia ora il JSON del giro direttamente al server invece di recuperarlo dal DB server-side.

## v5.064 — 2026-06-25
- Diagnostica crash Vercel: handler `uncaughtException`/`unhandledRejection` logga l'errore esatto nei Function Logs. `export default server` per compatibilità @vercel/node ESM. `server.on('error')` per non crashare su EADDRINUSE.

## v5.063 — 2026-06-25
- Fix definitivo FUNCTION_INVOCATION_FAILED: init DB ora lazy (alla prima richiesta HTTP) invece che top-level await nel modulo. Su Vercel serverless, un top-level await che aspetta Postgres può durare 30s+; Vercel uccide la funzione dopo ~10s prima che il catch possa girare → crash opaco su ogni richiesta. Con lazy init il modulo si carica istantaneamente; se il DB non risponde, /api/health riporta bootFailed+errore e ogni altra API risponde 503 leggibile. Aggiunto connectionTimeoutMillis:8000 al pool pg per fail-fast.

## v5.062 — 2026-06-25
- Boot resiliente del server: se `initDb`/`initApiStatsTable` lanciano (Postgres irraggiungibile, migrazione fallita), il modulo non fallisce più a caricarsi. Su Vercel un throw al top-level rendeva ogni invocazione un opaco `FUNCTION_INVOCATION_FAILED` ("Serverless Function has crashed") — 500 su tutto, login impossibile. Ora l'errore viene catturato in `bootError`, esposto su `/api/health` (`bootFailed:true` + dettaglio) e ogni altra API risponde 503 leggibile invece di crashare.

## v5.061 — 2026-06-25
- Diagnostica DB su `/api/health`: l'endpoint ora esegue un `SELECT 1` reale e restituisce `dbOk`, `dbError`, `dbMode` e `databaseUrlConfigured`. Permette di distinguere un 500 da database irraggiungibile (provider sospeso, `DATABASE_URL` scaduta) — che si manifesta come schermata di login — da un errore del codice applicativo.

## v5.060 — 2026-06-24
- Segnaposti nearby nel picker con InfoWindow stile Google Maps: tocca un segnaposto e vedi nome, rating (stelle), numero recensioni e stato aperto/chiuso, con pulsante "Scegli questo locale". Aggiornata sezione Novità (multiplo di 10).

## v5.059 — 2026-06-24
- Card sosta riempita: tap sulla card avvia la navigazione (Google/Apple Maps secondo preferenza); pulsante matita dedicato per cambiare il locale; cestino per eliminare. Estratta `openBreakPicker` come helper condiviso tra tap-neutro e pulsante modifica.

## v5.058 — 2026-06-24
- Card sosta/pranzo — gestione completa: apertura picker con ricerca nearby automatica (bar o ristoranti colorati sulla mappa in base al tipo di sosta); card riempita mostra pulsanti Naviga (link Google Maps) + Elimina; breakType passato al picker per ricerca contestualizzata.

## v5.057 — 2026-06-24
- Fix auto-sosta duplicata dopo import da Maps: il post-work break della tappa precedente ora controlla se la riga successiva ha `breakOrigin` e in quel caso salta l'auto-inserimento, evitando la card "Sosta" vuota affiancata alla card con il locale scelto.

## v5.056 — 2026-06-24
- Fix import sosta da Maps: la sosta scelta non crea più una tappa duplicata separata. Il planner ora tratta i break con `breakOrigin` come "pause già prese" (reset cumulativo, nessuna auto-sosta aggiuntiva) e li emette come row di tipo "rest"/"lunch" con i dati reali del locale. La card sosta nel risultato mostra nome + indirizzo + orari reali e rimane cliccabile per cambiare.

## v5.055 — 2026-06-24
- Fix picker Maps: con viewport-fit=cover il modal a schermo intero si estendeva sotto la status bar. Aggiunto padding-top:env(safe-area-inset-top) all'header del picker e padding-bottom:env(safe-area-inset-bottom) al footer.

## v5.054 — 2026-06-24
- Fix barra nav iOS ancora "troppo in basso": aggiunto `viewport-fit=cover` al meta viewport (necessario affinché `env(safe-area-inset-bottom)` restituisca il valore reale su iPhone); sostituito `height:100%` con `height:100dvh` su html/body/.shell per calcolo corretto dell'altezza senza barre browser; padding-bottom .app aggiorna dinamicamente per l'altezza della home bar.

## v5.053 — 2026-06-24
- Soste/pranzo come vere tappe, comportamento uniforme archivio + Maps:
  - Planner: ripristinato riempimento break da ARCHIVIO (solo archivio, no Places API). `findNearestRestStop`/`candidateCloseMin` ripristinate; `makeLunchEntry`/`tryInsert` cercano ristoranti/soste salvati vicino al punto della pausa e calcolano travel reale del detour. Break riempiti: `placeAssigned:true`, `addressId`, `weeklyHours`, `notes`, type sosta/pranzo. Fallback neutro se nessun match in archivio. Fix: `findNearestRestStop` ritorna un array → `tryInsert` prende il primo spot non duplicato.
  - Client: schede break cliccabili. Riempite da archivio mostrano nome/indirizzo ("Tocca per cambiare"); neutre mostrano "Tocca per scegliere". Tap → picker Maps/Places in-app (`openMapPickerForField`, centrato sulla posizione stimata) → scelta → replan.
  - `rebuildStopsFromResultRows`: i break scelti manualmente da Maps (`userPicked`) diventano tappe fisse persistenti (routing reale); i break da archivio/neutri sono ri-derivati dal planner ad ogni replan. Pranzo manuale → `lunchBreak:false` per evitare doppia pausa.

## v5.052 — 2026-06-24
- Fix definitivo barra nav inferiore iOS: html/body bloccati al viewport (height:100%; overflow:hidden) nella media query mobile; .shell diventa flex-column; .app scorre internamente (overflow-y:auto; flex:1; min-height:0). La tab bar position:fixed non viene più influenzata dallo scroll del body.

## v5.051 — 2026-06-24
- Card Sosta e Pausa pranzo: clic sulla card apre Maps con ricerca bar/ristorante vicino. Rimossi pulsanti separati (Maps + lente). Piccola icona segnaposto come affordance visiva.

## v5.050 — 2026-06-24
- Fix critico: `const routePayloadMatch` dichiarata due volte in server/index.js (merge di due commit v5.048 da agenti paralleli) causava SyntaxError al boot — server non partiva, login dava errore su Safari.

## v5.049 — 2026-06-24
- Fix Safari PWA: URL assoluti (window.location.origin) su tutti i fetch rimasti con URL relativo — logout, cambio password, profilo, condivisione giro, trascrizione vocale. Risolve "The string did not match the expected pattern".

## v5.048 — 2026-06-24
- Card sosta e pranzo neutrali: nessun luogo pre-selezionato, l'utente apre Maps o cerca nell'app

## v5.047 — 2026-06-24
- Fix duplicazione giro: replanWithOrder e toggle-lunch-break passavano /api/plan senza id → creavano nuovo giro. Fix: aggiunto id+name al payload. Aggiunto state.route.id per tracciare il giro in modifica nel tab Percorso; planCurrentRoute usa state.route.id invece di state.result?.id

## v5.046 — 2026-06-24
- "Scegli su Maps" e "Completa con Maps" ora funzionano nel pannello Percorso (non solo archivio): importano nome, indirizzo, coordinate e orari; applyPlaceToRoutePanel aggiorna state.route direttamente; completeFormWithMaps rileva il pannello attivo e applica i dati al contesto corretto

## v5.045 — 2026-06-23
- Multi-giorno: REVERT alla costruzione PER-ZONA della v5.029 (per-zona + unione a giornate INTERE). Il greedy globale "gate sul corridoio" (v5.030–v5.044) sul giro reale faceva SNAKE (Ortisei→…→Pergine/Levico) e FRAMMENTAVA (4 giornate da una tappa: Cles/Tione/Merano/Primiero), perché nessun criterio a sole distanze punto-punto separa le valli: una tappa vicino casa ha detour basso da qualsiasi seme lontano (Pergine da Ortisei 25'<35 → snake) e due estremi-partner lontani hanno detour alto (Tione→Riva 44'>35 → spezzati), con Mezzolombardo/Valsugana rubati ad altre zone. Le ZONE (`assignZones`) sono invece corrette → si torna a costruire SEMPRE per-zona, con unione di riempimento a giornate INTERE adiacenti compatibili (`fillDays`). Documentata la lezione in `docs/MULTI_GIORNO.md` (greedy globale tra gli approcci falliti). `server/multiDayPlanner.js` ripristinato da b64b1a1 (v5.029). NB versione rinumerata sopra v5.044 della sessione parallela.

## v5.044 — 2026-06-23
- Multi-giorno: nuova logica di costruzione delle giornate (greedy "gate sul corridoio" + accrescimento contiguo), sostituisce il riempimento per deviazione-marginale che sul giro reale snakeava (Ortisei→Valsugana), saltava a tappe vicino casa (San Candido→Trento) e impastava gli estremi soli (Primiero+Cles). In `buildDayClusters`: seme = punto più lontano (F, definisce il corridoio F→casa); si aggiunge il gruppo più VICINO al giorno (gap) tra quelli SUL CORRIDOIO — `detour = legMin(F,t)+legMin(t,casa)−legMin(F,casa)` ≤ `ON_CORRIDOR_DETOUR_MAX` (35') — e fattibili (rientro ≤ endMin−15', no oltre chiusura) → riempie il corridoio in modo contiguo dal seme verso casa; le tappe in eccesso restano libere. Orfani: solo gruppi entro `NEAR_HOME_RADIUS` (35'), accorpati con `growDays`; gli estremi lontani isolati restano giornate proprie (non più impastati). Aggiunta `ON_CORRIDOR_DETOUR_MAX`, rimossa `MERGE_DETOUR_PER_STOP`. (Logica era v5.031 in una sessione parallela: rinumerata v5.044 per collisione coi fix meteo/iOS v5.031–v5.043.) Tarabile sui tempi reali.

## v5.043 — 2026-06-23
- Fix menu fisso in basso: rimosso overflow-x:clip da .shell (causava breaking di position:fixed su iOS Safari), spostato su .app
- Fix regressione pausa pranzo: findNearestRestStop ora restituisce tutti i candidati validi in ordine di preferenza; makeLunchEntry li prova tutti prima di passare alla Places API

## v5.042 — 2026-06-23
- Cache sessione senza scadenza: i dati restano validi per tutta la sessione (invalidati solo al logout o chiusura browser)

## v5.041 — 2026-06-23
- Fix pausa pranzo fuori orario: validateSpot ora controlla che arrivo+durata pranzo stia dentro la finestra di apertura del locale (sia per ristoranti salvati che Places API); findNearbyRestaurant restituisce periods per abilitare il controllo

## v5.040 — 2026-06-23
- Fast reload iOS: cache sessionStorage (TTL 5min) — al ritorno da background l'app mostra subito l'UI salvata e aggiorna i dati in background; splash ridotto a 150ms; rimosso ripristino tab pl_nav

## v5.039 — 2026-06-22
- Fix 3bMeteo per tappe importate da Google Maps: il comune viene ora estratto dall'indirizzo completo (CAP + città) invece di usare row.location che contiene il nome dell'attività (es. "Nima s.a.s." → estratto "Trento")

## v5.038 — 2026-06-22
- Fix URL 3bMeteo: spazi sostituiti con + invece di - (es. "spini+di+gardolo")

## v5.037 — 2026-06-22
- Fix regressione meteo: to3bSlug semplificata (solo lowercase + spazi→trattini) — la versione precedente con strip di accenti/apostrofi rompeva le tappe d'archivio

## v5.036 — 2026-06-22
- Fix 3bMeteo 404: URL ora generato con slug (lowercase, spazi→trattini, accenti e apostrofi rimossi) invece di encodeURIComponent — risolve le tappe importate da Google Maps con spazi nel nome città

## v5.035 — 2026-06-22
- Fix meteo: anche le tappe Trentino aprono 3bMeteo al clic (MeteoTrentino resta la fonte dati API, ma il link di consultazione è sempre 3bMeteo)

## v5.034 — 2026-06-22
- Cambio sito meteo: icona meteo apre ora 3bMeteo sul comune della tappa (era ilMeteo.it); MeteoTrentino invariato per tappe in Trentino

## v5.033 — 2026-06-22
- Meteo cliccabile su tutte le tappe: le soste fuori Trentino/Alto Adige aprono ora ilMeteo.it per la città della tappa (prima mancava sourceUrl nei risultati Open-Meteo/OpenWeather/Weatherbit); Alto Adige punta a ilMeteo.it per comune specifico

## v5.032 — 2026-06-22
- Due fix. (1) AVVISO "arrivo oltre l'orario target" errato: ricalcolando un giro creato in "arrivo a orario fisso" e passandolo a "partenza a orario fisso", il payload continuava a trasportare il vecchio `firstArrivalTime`, così il planner manteneva un orario di arrivo target e mostrava l'avviso (e bloccava la prima tappa nell'ottimizzazione dell'ordine). Fix in `planner.js`: in modalità `depart_at` `firstArrivalRequired` è forzato a `null`, quindi nessun orario target e ordine libero; la partenza resta fissata da `startTime`. (2) ORARI DA MAPS per le tappe temporanee: scegliendo una tappa dalla mappa (sia in creazione che in modifica del giro), anche se non salvata in archivio, gli orari di apertura/chiusura vengono ora estratti da Google Places e salvati nel giro, così il planner li rispetta. Nuovo helper `googlePeriodsToWeeklyHours` (estratto dal picker archivio, ora condiviso); `openMapPickerForField` richiede `opening_hours` a Google e passa i `weeklyHours` ai callback; le tappe temporanee (result view e creazione giro) e i luoghi salvati dal picker ereditano gli orari. La durata personalizzata e gli orari sopravvivono al ricalcolo (preservati da `rebuildStopsFromResultRows` e nei `plannedStops`).

## v5.031 — 2026-06-22
- Due fix sulla gestione delle tappe. (1) DURATA PERSONALIZZATA che tornava al default: la durata di una singola tappa veniva persa nella ricostruzione del giro dalle righe di risultato. Causa: `plannedStops` (server) salvava le tappe spezzate mattina/pomeriggio come DUE voci con durate parziali (es. 60+30 invece di 90), e i percorsi "riprogramma"/"cambio data" le trattavano come tappe separate; inoltre `replanFromResult` deduplicava per `addressId`, scartando tutte le tappe temporanee tranne la prima (addressId null condiviso). Fix: `plannedStops` ora riunisce i tronconi in UNA voce per tappa con la durata TOTALE; nuovo helper frontend `rebuildStopsFromResultRows` (usato da `replanFromResult` e dal cambio data) riunisce le parti mattina/pomeriggio per `stopUid` e preserva la durata; il default (45') si applica solo se la tappa non ha alcuna durata. (2) AGGIUNTA TAPPA DALLA MAPPA dentro un giro: il pulsante "Scegli sulla mappa" del pannello manuale chiamava `openMapPickerForField` con un parametro inesistente (`onPick`), quindi i campi (indirizzo, lat, lng, cliente) non venivano mai compilati pur mostrando il toast di conferma. Fix: passati i veri `labelEl/addressEl/latEl/lngEl`, così la selezione compila davvero i campi; il toast ora conferma solo se l'indirizzo è stato risolto (altrimenti avvisa che ci sono solo le coordinate). Le tappe temporanee in attesa di ricalcolo mostrano l'etichetta "provvisoria".

## v5.030 — 2026-06-21
- Multi-giorno RIPROGETTATO: `buildDayClusters` ora è un unico GREEDY far-first con UNIONE PARZIALE, secondo la specifica in 8 fasi dell'utente. Rimossi la costruzione per-zona + `fillDays` (unione a giornate intere), che lasciava le giornate lontane corte quando il cluster adiacente era grande (San Candido non poteva prendere SOLO una parte di Ortisei/Bressanone/Bolzano). Nuovo flusso: (1) `assignZones` resta solo per la Diagnostica `ZONE`; (2) finché restano gruppi lontani (>`NEAR_HOME_RADIUS`), seme = gruppo più lontano, poi accresce il gruppo con la MINIMA deviazione-per-tappa `(driveMin(giorno+g)−driveMin(giorno))/nTappe(g)` ≤ `MERGE_DETOUR_PER_STOP` (22'), fattibile (rientro ≤ endMin − `MERGE_RETURN_MARGIN` 15', nessuna tappa oltre chiusura) — le tappe in eccesso restano LIBERE; (3) orfani vicino casa + eventuali singleton dissolti → accorpati con `growDays` (far-first, senza limite di direzione, "accorpare necessariamente"); (4) ordine finale near→far. Tappe co-locate sempre insieme (gruppi atomici). Fattibilità sempre dal motore reale (`evaluateDayTiming`). Fallback offline invariato. Verificato offline (struttura): co-locate unite, unione parziale Tione/Riva+Rovereto, nessuna giornata vuota; la qualità delle valli dipende dai tempi reali Google (offline la linea d'aria mescola). Tarabili `MERGE_DETOUR_PER_STOP`/`NEAR_HOME_RADIUS`.

## v5.029 — 2026-06-21
- Multi-giorno, criterio di unione delle giornate cambiato da "corridoio = guida ≤ 1.4×2×estremo" a DEVIAZIONE PER TAPPA. Sul giro reale il corridoio-ratio scalava con la distanza: troppo permissivo per i semi lontani (San Candido 169' → univa Cavalese/Fiemme, 391km) e troppo stretto per le zone a "V" (Tione/Riva, estremo 77' ma guida ~200' → bloccava Rovereto che è sulla via). Nuovo metro scale-free `MERGE_DETOUR_PER_STOP` (22'): un'unione è ammessa se `(driveMin(A∪B) − driveMin(A)) / nTappe(B)` ≤ 22'. Verificato sui numeri reali: Tione/Riva+Rovereto ~7'/tappa sì, Primiero+Valsugana ~18'/tappa sì, San Candido+Cavalese ~27'/tappa no, Sen Jan+Merano ~71'/tappa no. `fillDays` calcola la guida del giorno-base da solo per la deviazione marginale. Tarabile.

## v5.028 — 2026-06-21
- Multi-giorno: SALVA e RICALCOLA un giro. Si salva solo l'INPUT (tappe + parametri base), per rifare la suddivisione in giornate senza re-inserire le tappe. Backend: tabella `multiday_plans` (user_id, name, payload_json={baseReq,stops}) in `db.js` (+ `initMultiDayPlansTable` in migrateAuth), funzioni `listMultiDayPlans`/`saveMultiDayPlan`/`deleteMultiDayPlan`, endpoint `GET/POST /api/multiday-plans` e `DELETE /api/multiday-plans/:id`. Frontend: pulsante "Salva giro" nella vista suddivisione (renderResultMultiDay, usa `state.mdStops`), elenco "Giri salvati (più giorni)" nel form percorso (`renderMultiDayPlansList`) con Ricalcola (`recalcSavedMultiDay` → POST /api/plan-multiday con data odierna → vista giornate) ed elimina. `refreshMultiDayPlans` al boot.

## v5.027 — 2026-06-21
- Multi-giorno, `fillDays` RISCRITTA per unire GIORNATE INTERE invece di singole tappe. Sul giro reale il riempimento tappa-per-tappa aveva tre difetti: (1) separava tappe dello stesso paese (le due di Rovereto in giorni diversi); (2) appendeva tappe vicino casa a giorni di direzione sbagliata (Pergine nel giro di Tione/Riva, Trento in quello di Merano → FUORI CHIUSURA Trento); (3) il limite di gap 60' bloccava il collegamento Primiero↔Levico (84', corridoio pulito della Valsugana) lasciando Primiero solo. Ora si uniscono due GIORNATE intere solo se l'unione resta FATTIBILE (con margine `MERGE_RETURN_MARGIN` 15') E un CORRIDOIO (`CORRIDOR_FACTOR` 1.4), procedendo dalla più lontana e unendo la più vicina compatibile. Rimosso il limite di gap fisso (il corridoio + fattibilità sono i veri vincoli; così Primiero+Valsugana, gap 84' ma corridoio pulito, si unisce). Verificato offline: le due Rovereto restano insieme, Trento/Pergine restano in Valsugana, nessun serpente. `dayFeasible` restituisce `driveMin`. Tarabili: `CORRIDOR_FACTOR`, `MERGE_RETURN_MARGIN`.

## v5.026 — 2026-06-21
- Multi-giorno, controllo CORRIDOIO nella fase di riempimento (`CORRIDOR_FACTOR` 1.4). Sul giro reale `fillDays` incatenava troppo: una giornata sommava salti corti e attraversava 4 valli (Ortisei→Bolzano→Egna→Mezzolombardo→Cles→Pergine, 6 tappe, piena ma incoerente). Fix: una tappa viene assorbita solo se la giornata resta un corridoio andata-ritorno, cioè guida totale ≤ `CORRIDOR_FACTOR × 2 × distanza dell'estremo da casa` (un corridoio pulito guida ≈ 2× l'estremo; un serpente molto di più). Oltre a gap (60') e fattibilità reale. `dayFeasible`/`evaluateDayTiming` ora restituiscono `driveMin`. Verificato (offline): l'unione buona Tione/Riva+Rovereto resta, la catena tra valli sparisce. `CORRIDOR_FACTOR` tarabile sulla Diagnostica.

## v5.025 — 2026-06-21
- Multi-giorno, FASE DI RIEMPIMENTO (`fillDays`): le giornate per-zona finivano presto (Cles/Mezzolombardo 10:52, Tione/Riva 11:47, San Candido 13:13 — ore inutilizzate). Su indicazione utente: dopo aver creato i giri, si riempiono unendo le giornate adiacenti. Partendo dalla giornata col punto più LONTANO da casa, assorbe le tappe più vicine (entro `MERGE_MAX_GAP` 60' di strada) dalle altre giornate finché resta FATTIBILE (motore reale: orari/chiusure/pranzo/arrivo). Le valli opposte non si uniscono (gap + fattibilità). Verificato: Tione/Riva assorbe Rovereto (esempio dell'utente). Le giornate da 1 tappa non unite restano "resti": ≥2 riempite insieme, una sola isolata se inevitabile. Ordine finale near→far. Diagnostica: riga "DOPO RIEMPIMENTO". NB: la qualità delle unioni dipende dai tempi reali Google (offline la linea d'aria unisce male); da validare sul giro reale. `MERGE_MAX_GAP` tarabile.

## v5.024 — 2026-06-21
- Multi-giorno, chiarita la regola dei "resti" (su precisazione utente): le tappe rimaste indietro si RIEMPIONO in una giornata; se non ci stanno tutte si usa una seconda (prima si riempie una giornata); una tappa resta isolata solo se inevitabile (non combinabile). Funzionalmente è ciò che già faceva `growDays` in v5.023 (riempie un giorno col motore reale, sfora solo al bisogno): qui solo commento e messaggio Diagnostica più chiari ("le riempio in una giornata, al bisogno due").

## v5.023 — 2026-06-21
- Multi-giorno, affinamenti alla logica per zone (su indicazione dell'utente): (1) ordine dei giri dalla zona con l'estremo PIÙ VICINO a casa, allontanandosi (orderedZones per seedHome crescente); (2) le "tappe rimaste indietro" — le giornate da UNA sola tappa — vengono accorpate in un unico gruppo e ri-clusterizzate insieme alla fine (`growDays` estratto come helper; dissolve i singleton se ≥2, una tappa davvero isolata resta sola). Sempre con orari/chiusure pranzo/logica di arrivo dal motore reale. Diagnostica: riga ZONE "dal più vicino a casa", riga RESTI quando accorpa. NB: la qualità delle zone lontane dipende dai tempi reali Google (offline la linea d'aria mescola).

## v5.022 — 2026-06-21
- Multi-giorno RIDISEGNATO per ZONE (su indicazione dell'utente): prima si individuano gli estremi delle varie zone, poi ogni tappa va nella zona del suo estremo, poi si costruiscono i giri DENTRO ogni zona. Nuova `assignZones(groups, home)`: ordina i gruppi per distanza da casa; un gruppo apre una nuova zona se è più vicino a CASA che a qualunque seme/estremo già scelto (direzione propria), altrimenti entra nella zona del seme più vicino su strada. Evita il partner-eating (Cles+Mezzolombardo non assorbiti dal Nord) e non mescola valli. Le tappe entro `NEAR_HOME_RADIUS` (35') sono accorpate in UN'unica zona vicino-casa (prima ognuna diventava una giornata a sé). `buildDayClusters` costruisce le giornate per-zona col motore reale per la fattibilità (una zona grande si spezza in più giornate, estremo→casa). Aggiunto skip weekend: `addWorkdaysISO` — le giornate sono solo feriali (Lun–Ven), così non si pianificano tappe in giorni di chiusura (prima i piani lunghi sconfinavano nel weekend con tappe FUORI CHIUSURA). `dayFeasible` usa l'indice giornata → data del giorno lavorativo. Diagnostica: riga ZONE con composizione di ogni zona. NB: la QUALITÀ delle zone lontane dipende dai tempi reali di Google (offline la linea d'aria le mescola); da validare sul giro reale.

## v5.021 — 2026-06-21
- Multi-giorno: REVERT del vincolo direzionale `NEAR_HOME_FACTOR` (v5.020). Sul giro reale frammentava il piano in 8 giornate: il vincolo (entra solo se distanza dal gruppo ≤ 1.3×distanza da casa) lasciava le tappe vicino casa senza un giorno valido quando il loro partner naturale era già stato preso (es. Mezzolombardo finiva nel Nord, orfanando Cles a 28') o quando cadevano in giornate di chiusura. Le 8 giornate, partendo da lunedì, sconfinavano nel weekend (sabato/domenica → banche CHIUSE): Pergine e Trento risultavano serviti FUORI CHIUSURA in giornate da una sola tappa. Tornati alla logica v5.019 (accrescimento "più vicino al gruppo" + motore reale per la fattibilità). Diagnostica invariata. Lezione (docs/MULTI_GIORNO.md): il problema vero ora visibile è (1) la scelta del giorno della settimana per evitare le chiusure, e (2) il partner-eating; non un'altra soglia direzionale a tentativi.

## v5.020 — 2026-06-21
- Multi-giorno, VINCOLO DIREZIONALE (causa del "perché salta Ortisei"). Diagnosi dai dati reali: nel giorno del Nord (seme San Candido) finivano Egna e soprattutto Pergine (22' da casa, Valsugana, altra direzione); Pergine veniva servita oltre la chiusura e spingeva fuori Ortisei (che invece è a 46' da Bressanone, sul corridoio). È il problema della "rete a stella": una tappa vicino casa è comoda da appendere a qualsiasi giornata perché vicina al rientro. Fix: in `buildDayClusters` una tappa entra solo se la distanza-strada dal GRUPPO è ≤ `NEAR_HOME_FACTOR` (1.3) × la distanza da CASA; altrimenti è rimandata a un giorno vicino-casa, dove le tappe vicine si raggruppano tra loro. Verificato a mano sui tempi reali del giro: Pergine/Trento/Levico escono dai giorni lontani e formano una giornata dedicata; Ortisei resta col Nord. Diagnostica: i candidati scartati per direzione sono etichettati `ALTRA DIREZIONE (gruppo Xmin > 1.3×casa Ymin)`. Soglia tarabile sulla Diagnostica. Da validare sul giro reale.

## v5.019 — 2026-06-21
- Diagnostica multi-giorno arricchita per iterare sui raggruppamenti coi dati reali (offline non riproducibile): (1) GEOMETRIA — tempo-strada da casa a ogni paese ordinato lontano→vicino, e per ogni paese il vicino più prossimo su strada (per "vedere" i corridoi); (2) SEME di ogni giornata (paese più lontano che la apre — rivela i salti tra valli); (3) a fine giornata l'elenco dei 6 candidati più vicini NON entrati, ognuno con tempo dal gruppo, tempo da casa e verdetto reale (rientro HH:MM, OLTRE ORARIO, FUORI CHIUSURA con paese) — distingue divisione forzata da chiusura/orario vs errore di direzione; (4) per ogni giornata finale: margine fino al rientro max, attesa totale, orario del pranzo inserito. Aggiunto `opts.endMin`. Solo logging, nessun cambio alla logica di raggruppamento.

## v5.018 — 2026-06-21
- Diagnostica multi-giorno leggibile: tutte le tappe usano ora la LOCALITÀ (`location`, il paese) invece del `customer`, che per molti clienti è identico (es. tutte le filiali "Intesa S. Paolo IOL") rendendo il log illeggibile. Nuovo helper `nameOf`. Ogni giornata logga la sequenza dei paesi (`A → B → C`), la prossima tappa scartata col paese e il verdetto reale (rientro pause-incluse, FUORI CHIUSURA). `evaluateDayTiming` restituisce le `lateStops` per località. Necessario per diagnosticare i raggruppamenti su dati reali (corridoi spezzati tra giornate).

## v5.017 — 2026-06-21
- Multi-giorno: la fattibilità di ogni giornata è ora decisa dal MOTORE REALE della giornata singola. Nuova funzione `evaluateDayTiming` (planner.js): riusa la stessa pipeline (`normalizeStop` → `buildLegMatrix` con cache → `evaluateOrder`/`scheduleStop`) per orari di apertura/chiusura, tolleranza, spezzare interventi; pranzo e soste come allowance di tempo (coerente col motore reale: le pause spostano la fine, le chiusure sono valutate sul programma pre-pause). Salta `insertBreaks` → niente lookup Places, quindi è economica come oracolo di fattibilità (resa possibile dalla cache tragitti della v5.016). `buildDayClusters` è ora async e usa questo oracolo come gate (`dayFeasible`): una giornata è valida solo se rientra in maxReturnTime pause-incluse e nessuna tappa è servita oltre la chiusura. Eliminata la divergenza tra l'approssimazione del multi-giorno e il motore reale, causa di bug ricorrenti (es. Bressanone esiliato in una giornata dedicata per l'interazione con il pranzo). Le vecchie `estimateDayMinutes`/`dayHoursFeasible` restano solo come fallback offline. Diagnostica: per ogni giornata chiusa mostra il verdetto reale (orario di rientro pause-incluse, eventuali FUORI CHIUSURA). Da validare sul giro reale con la Diagnostica.

## v5.016 — 2026-06-21
- Routing: aggiunta una cache dei tragitti in `googleMapsService.routeBetween` (chiave = coppia di coordinate arrotondate, direzionale). Prima ogni chiamata colpiva l'API Directions; ora le tratte ripetute (matrice multi-giorno + `planRoute` per ogni giornata, che ricostruisce le stesse tratte) sono servite dalla cache. Riduce chiamate/latenza ed è la base tecnica per far usare al multi-giorno il motore reale `planRoute` come oracolo di fattibilità (obiettivo: il giorno multi-giorno deve comportarsi ESATTAMENTE come la giornata singola — pranzo, soste, spezzare interventi, orari). NB: `insertBreaks` fa lookup Places per ristoranti/soste, quindi usare planRoute come gate richiede una modalità "solo tempi" (prossimo passo) per non moltiplicare le chiamate Places.

## v5.015 — 2026-06-21
- Multi-giorno: REVERT del criterio "sul corridoio/detour" della v5.014. Sul giro reale (tempi Google) FRAMMENTAVA il piano: con seme = tappa più lontana + accrescimento solo "sulla via", ogni valle lontana di direzione diversa (Bressanone N, Cles NO, Primiero E) diventava un seme isolato in una giornata dedicata → 9 giornate inspiegabili. È il fallimento opposto allo swap (che invece mescolava). Ripristinato l'accrescimento "tappa più vicina al gruppo" + swap pass-through/terminale (la versione che l'utente ha valutato come la migliore finora). Aggiornato docs/MULTI_GIORNO.md (corridoio/detour aggiunto agli approcci falliti). Nuova cache (v345). Disciplina: niente altre modifiche all'algoritmo senza la Diagnostica del giro reale.

## v5.014 — 2026-06-21
- Multi-giorno: rimosso lo swap pass-through/terminale (causa principale del mescolamento di valli — tirava dentro tappe "lontane da casa" senza guardare la direzione, es. Cavalese dopo Bressanone, Tione+Riva+Bolzano insieme) e sostituito l'accrescimento "tappa più vicina al gruppo" con il criterio "sul corridoio": una tappa B entra nella giornata del seme/estremo F solo se è sulla via di rientro F→casa, misurato col detour `tempo(F→B)+tempo(B→casa)−tempo(F→casa)`; entra il gruppo col detour minore, entro la soglia `ON_CORRIDOR_FRACTION × tempo(F→casa)` (0.4, tarabile). Così una diramazione breve (Ortisei, Merano) entra ma un'altra valle (Cavalese da Bressanone) no. Diagnostica: per ogni giornata chiusa logga il detour di ogni candidato scartato (FUORI CORRIDOIO / OLTRE BUDGET / ORARI NON ok) per tarare la soglia sul giro reale. Mantenute le correzioni orarie buone (1ª tappa all'apertura, finestra pomeridiana, conteggio soste). Documentato tutto in docs/MULTI_GIORNO.md (da leggere sempre prima di toccare il multi-giorno). NB: i test offline usano la linea d'aria e NON validano i raggruppamenti reali — da verificare in produzione con la Diagnostica.

## v5.013 — 2026-06-16
- Multi-giorno: REVERT alla logica della v5.011. La v5.012 (accrescimento per costo di inserimento con soglia "sulla via") peggiorava i raggruppamenti reali rispetto alla v5.011, quindi è stata annullata con git revert. Tornati a: accrescimento "tappa più vicina al gruppo" + swap pass-through/terminale + verifica oraria accurata (1ª tappa all'apertura, finestra pomeridiana, conteggio soste). Nuova cache (v343) per non servire la v5.012 dalla PWA. Nota di processo: basta modifiche all'algoritmo a tentativi senza dati reali — i prossimi cambi solo su diagnostica del giro vero.

## v5.011 — 2026-06-16
- Multi-giorno: (1) swap pass-through/terminale — dopo l'accrescimento, se resta fuori un gruppo più lontano da casa di una tappa già nel giorno, lo si scambia con la tappa più vicina a casa (se budget+orari reggono). Così le tappe di passaggio (es. Bressanone) entrano nella zona lontana e a saltare è quella terminale vicino a casa, non una di passaggio. (2) dayHoursFeasible reso accurato: la 1ª tappa (più lontana) inizia all'apertura (riproduce il calcolo a ritroso del far-first) invece che a startMin+guida — prima era pessimista di ~ore e scartava tappe valide; inoltre se l'arrivo è a ridosso della chiusura mattutina si prova la finestra pomeridiana (come il planner reale) invece di bocciare; conteggiato anche il tempo soste. Verificato col modello corridoio: Giorno 1 = San Candido+Brunico+Bressanone+Ortisei, Egna/Trento rimandati.

## v5.010 — 2026-06-16
- Multi-giorno: la verifica di fattibilità oraria (dayHoursFeasible) ora conteggia il tempo delle soste durante i tragitti lunghi, come fa il planner reale. Prima la stima era troppo ottimista e poteva assegnare a una giornata una tappa che nella realtà veniva servita dopo la chiusura (caso reale: Giorno 3 con tappa FUORI CHIUSURA e rientro 18:35 > 18:30). Ora quelle tappe vengono rimandate a un altro giorno. Conseguenza: giornate un po' meno piene (per rispettare gli orari, come da regola utente). Aggiornata la sezione Novità (riepilogo v5.001–v5.010).

## v5.009 — 2026-06-16
- Diagnostica multi-giorno: per ogni giornata logga la 1ª tappa con orari risolti (openingHours), orario di arrivo e se è scattato il calcolo a ritroso (targetArrivalTime) o si è partiti all'orario fisso. Serve a diagnosticare le tappe lontane che "partono tardi" (es. San Candido arrivo 9:50 invece di 8:30 = orari non risolti per quel giorno della settimana → nessun back-calc). Reso realRows riutilizzabile nel log.

## v5.008 — 2026-06-16
- Multi-giorno, diagnostica: planMultiDay produce un debug[] (riquadro "Diagnostica" copiabile nella vista) con: copertura matrice tempi reali Google (realPairs = coppie con source "google"; offline/fallback evidenziato), motivo di chiusura di ogni giornata (prossima tappa vicina + se è OLTRE BUDGET o orari NON ok — spiega i giorni con poche tappe tipo "San Candido solitario"), e tappe servite fuori chiusura per giornata. buildLegTimeMatrix ora distingue google vs local-estimate via source.
- Co-locazione per nome paese: groupColocated raggruppa le tappe con stessa località (oltre che entro ~6 min di strada), così due tappe dello stesso comune (es. Rovereto) non vengono più divise tra giornate.

## v5.007 — 2026-06-16
- Multi-giorno, tre richieste utente: (1) ordine giornaliero "far-first" bloccato — orderDayFarFirst mette la tappa più lontana per prima e poi rientra (nearest-neighbor), il giro viene passato a planRoute con manualOrder/lockOrder; così il viaggio lungo si fa a negozi chiusi e si massimizza il tempo utile. (2) dayHoursFeasible ora simula l'ordine far-first reale (non più EDF): una tappa che cadrebbe dopo la chiusura non viene assegnata a quella giornata (finisce in un altro giorno). (3) groupColocated raggruppa in unità atomiche le tappe entro ~6 min di strada (stesso paese/molto vicine) e il clustering lavora su questi gruppi: tappe co-locate mai divise tra giornate. Verificato offline: Bressanone A+B stesso giorno; giro giorno 1 parte dalla più lontana

## v5.006 — 2026-06-16
- Multi-giorno: criterio di accrescimento cambiato da "minimo costo di percorso verso casa" a "tappa più vicina al gruppo del giorno" (per tempo di strada). Il vecchio criterio infilava le tappe vicine a casa (Egna, Trento) nel giro lontano perché "sulla via del ritorno", creando zigzag nord-sud e giornate oltre l'orario. Ora ogni giornata cresce come zona compatta attorno al punto più lontano (tutto il nord, comprese deviazioni di zona tipo Merano/Ortisei) e le tappe vicine a casa restano per gli ultimi giorni. Verificato con matrice stradale simulata (corridoio A22 + diramazioni): Giorno 1 = zona nord, Egna/Trento rimandati

## v5.005 — 2026-06-16
- Multi-giorno: clustering basato sui tempi di guida REALI su strada invece della linea d'aria. La metrica haversine raggruppava male in montagna (es. la Val di Fassa sembra "sulla strada" Trento→San Candido ma su strada è un vallone laterale, mentre Bolzano/Egna sull'A22 venivano ignorati). Ora planMultiDay precalcola una matrice dei tempi reali (routeBetween) tra casa e tutte le tappe e la usa in tutto il clustering (legMin/nearestNeighborOrder/estimateDayMinutes/dayHoursFeasible/seme più lontano/costo di inserimento); fallback haversile×roadFactor offline. Verificato con matrice simulata corridoio-A22-vs-ValFassa: San Candido raggruppato col corridoio (Brunico/Bressanone/Bolzano), non con la Val di Fassa

## v5.004 — 2026-06-16
- Multi-giorno: riscritta la logica di clustering (buildDayClusters) secondo il modo di ragionare dell'utente — far-first con accrescimento a minimo costo di percorso. Ogni giornata semina la tappa più lontana da casa e aggiunge le tappe col minimo costo di inserimento nel giro (quelle "sulla via di casa"), rispettando budget e orari. Conseguenze: il fronte massimo si accorcia ogni giorno (non si torna mai più lontano di dove si è già stati); le tappe co-locate finiscono insieme (costo ~0); le tappe vicine a casa restano per ultime. Rimossa la ri-ottimizzazione globale dei km (improveClusters non più usata) che rompeva questo schema. Verificato con test (3 zone → fronte 52→33→30km monotono; co-locate insieme; orari rispettati)

## v5.003 — 2026-06-16
- Multi-giorno: riorganizzazione manuale. Backend: planMultiDay accetta payload.manualDays (assegnazione+ordine forniti dall'utente, niente clustering, ordine bloccato per giornata) e include stops[] per giornata nel risultato. Frontend: renderResultMultiDay editabile — trascinamento tappe tra/dentro le giornate (Pointer Events: mouse+touch), frecce su/giù (oltre l'ultima giornata creano un nuovo giorno), banner + "Ricalcola giornate" (#md-recalc) che rilancia /api/plan-multiday con manualDays. Verificato il backend offline (assegnazione manuale rispettata); il drag su touch va verificato su dispositivo.

## v5.002 — 2026-06-16
- Multi-giorno: vincolo orari di apertura nel clustering. buildDayClusters/improveClusters ora accettano/spostano una tappa in una giornata solo se è hours-feasible: nuovo dayHoursFeasible simula la giornata in ordine earliest-deadline-first e rifiuta se una tappa arriva dopo la chiusura o finisce oltre la chiusura + 10 min (tolleranza). resolveStopWindows gestisce weeklyHours per giorno della settimana, orario continuato, finestra utente, ignoreHours, closedToday. Le tappe con orari incompatibili finiscono su giornate diverse invece di essere servite oltre l'orario. Verificato con test (due tappe 08-10 lontane → 2 giornate; tappe senza orari → raggruppate)

## v5.001 — 2026-06-15
- UI multi-giorno: pulsante "Pianifica su più giorni" nel form percorso (#plan-multiday) → POST /api/plan-multiday; nuova vista renderResultMultiDay nel tab Risultato (riepilogo totali + elenco giornate con orari, km e tappe). Risultato in state.resultMultiDay (separato da state.result per non interferire col mono-giorno). Stili nativi (.card/.metric/.summary-grid/.badge + inline), nessuna nuova classe CSS

## v5.000 — 2026-06-15
- Nuova versione maggiore: avvio della pianificazione multi-giorno.
- Nuovo modulo server/multiDayPlanner.js: estimateDayMinutes (stima durata giornata), buildDayClusters (clustering farthest-seed + nearest-accretion con budget orario, + improveClusters ricerca locale per ridurre i km), planMultiDay (geocodifica → clustering → planRoute per ogni giornata su date consecutive, base unica casa/ufficio, n. giorni automatico, ottimizzazione km totali). Scelte concordate: rientro a casa ogni sera, capienza = finestra startTime→maxReturnTime, giornate automatiche, meno km totali.
- Nuovo endpoint POST /api/plan-multiday (autenticato, riusa settings + rubrica).
- Verificato con test deterministici (clustering: 12 tappe → 3 giornate coerenti entro budget; end-to-end con planRoute offline: date consecutive, ogni giornata entro la finestra oraria).
- UI, salvataggio del piano e meteo per giornata: prossimi passi (vedi ROADMAP).

## v4.130 — 2026-06-15
- Fix planner: pranzo nel gap di chiusura per le tappe spezzate. Nella scansione finestra (Sezione 3), se la riga in finestra è la parte mattutina di una tappa spezzata (con pomeriggio stessa sede), il pranzo viene inserito nel gap di chiusura (prima della parte pomeridiana, con i limiti del gap come la Sezione 4) invece che prima della tappa. Risolve il caso in cui, guidando verso la tappa spezzata durante la finestra pranzo, il pranzo finiva prima della tappa lasciando vuoto il gap. Verificato con test: mattina 12:29-13:30, pranzo 13:30-14:30 (nel gap), pomeriggio 14:45-16:14
- Info app: aggiornata la sezione Novità con riepilogo v4.121–v4.130

## v4.129 — 2026-06-15
- Fix planner: pranzo collocato DOPO l'intervento quando la tappa si conclude entro la finestra pranzo. La scansione finestra (Sezione 3) ora, se la tappa verso cui si guida finisce entro [LUNCH_OPEN, LUNCH_CLOSE] ed è non-split, inserisce il pranzo dopo la tappa (vicino ad essa) invece che prima sulla guida. Risolve: (1) pranzo a Riva del Garda piazzato prima dell'intervento di Riva — ora si fa prima l'intervento; (2) tappa spinta dentro la propria chiusura di mezzogiorno dallo spostamento del pranzo (Riva lavorava 13:47-14:17 durante chiusura 13:30-14:45) — ora resta nel mattino 12:29-12:59 e si mangia dopo. Tappe lunghe (fine oltre 14:00) usano ancora il pranzo in guida. Verificato con test su insertBreaks (caso corto e caso lungo)

## v4.128 — 2026-06-15
- Fix planner: avviso "arrivo prima dell'apertura" mancante quando le pause spostano l'arrivo. shiftRowTimes ora, se dopo lo spostamento l'arrivo resta prima dell'apertura (attesa residua: newSvc > newArr), aggiunge il warning. Caso: Intesa Riva del Garda, arrivo 14:35 con apertura PM 14:45 — l'attesa di 10min c'era (span arrivo→fine = 40min con 30min di lavoro) ma non era segnalata, perché scheduleStop calcola il warning sull'orario di arrivo precedente alle pause. Verificato con test su shiftRowTimes

## v4.127 — 2026-06-15
- Pranzi (findNearbyRestaurant): soglie qualità su richiesta utente — rating ≥ 4.3 (era 3.8), recensioni ≥ 20 (era 10), fascia prezzo ≤ ~25€/persona (price_level ≤ 2, invariato). Aggiunta "pizzeria" alla keyword di ricerca (ora mensa/trattoria/osteria/ristorante/pizzeria)

## v4.126 — 2026-06-15
- Soste automatiche (findNearbyRestStop): ripristinata una soglia qualità minima su richiesta utente — si scartano i locali con meno di 4 stelle o meno di 5 recensioni. Resta attiva la ricerca per vicinanza (rankby=distance) e l'ordinamento per distanza dal percorso: tra i locali ≥4★/5 recensioni si sceglie il più vicino al tragitto

## v4.125 — 2026-06-15
- Fix soste automatiche (googleMapsService.findNearbyRestStop): la ricerca usava il ranking di prominenza entro un raggio (restituiva le mete più famose, anche lontane dal percorso) e poi ordinava per rating·log(recensioni), scegliendo il locale meglio recensito anche se a km dalla strada (es. Malga Cimana ⭐4.5 a 6.7 km perp). Ora: (1) rankby=distance per ottenere i bar più vicini al punto; (2) filtro qualità abbassato — si scartano solo hotel e locali con rating < 2.5, non più quelli con < 5 recensioni; (3) ordinamento per vicinanza al percorso (bucket 0.5 km) con rating solo come spareggio. Risultato: si preferisce un locale modesto sul tragitto a uno ottimo ma lontano

## v4.124 — 2026-06-14
- Fix planner: soste automatiche fuori portata. Nel retry esteso (raggio 25km) dopo lo scarto per distanza, il travelKm del nuovo spot veniva ricalcolato ma non rivalidato, così una sosta a ~14km/17min (oltre il limite 8.3km×1.5=12.5km, a volte in direzione opposta alla tappa successiva) veniva inserita per una pausa di 10-15min. Ora se la deviazione supera maxDetourKm×1.5 la sosta viene scartata e non inserita

## v4.123 — 2026-06-14
- Nuovo: flag isRestStop e isLunchStop su contatti — un cliente può essere contrassegnato come sosta caffè e/o luogo pranzo; il planner lo include nei pool corrispondenti; badge ☕🍽 sulle card archivio

## v4.122 — 2026-06-14
- Fix planner: la parte pomeriggio di una tappa spezzata per orari di apertura ha orari assoluti (apertura negozio). shiftRowTimes ora la ancora come per le finestre fisse e azzera il timeShift dopo: la pausa pranzo inserita nel gap di chiusura viene assorbita dal gap invece di spingere avanti la ripresa pomeridiana (es. ripresa 14:30 e non 15:30). Verificato con test su insertBreaks (prima 15:30/fine 16:46 oltre chiusura, dopo 14:30/15:46)
- UI: la card della pausa pranzo mostra sempre il tempo di guida — deviazione andata/ritorno per il ristorante, oppure "sul percorso, nessuna deviazione" se è sul tragitto (driveMinutes=0)

## v4.121 — 2026-06-14
- Fix planner: tappa lavorata durante la chiusura → split forzato. In scheduleStop, quando l'intervento non sta interamente nel pomeriggio (es. Mediolanum 09:00–13:00/14:30–16:00, arrivo 12:16, durata 120min: mattina solo 44min, pomeriggio 90min < 120min), la tappa veniva lavorata dritta attraverso la chiusura ignorando gli orari. Ora viene spezzata comunque (mattina 12:16–13:00 + pomeriggio 14:30–15:46) anche se la fetta mattutina è < 45min, perché è l'unico modo di rispettare gli orari — e il gap di chiusura 13:00–14:30 diventa la pausa pranzo che prima non veniva mai inserita. Comportamento v4.117 (fetta sottile ma pomeriggio capiente → tutto al pomeriggio) preservato. Verificato con test su 4 scenari

## v4.120 — 2026-06-14
- Fix planner: pranzo durante attesa apertura — il ristorante viene cercato vicino alla tappa di destinazione (dove si attende), non lungo la tratta percorsa per arrivarci. Section 5 ora passa la tappa stessa come from e to in makeLunchEntry, così il centro ricerca è la destinazione (es. Fineco/Riva del Garda) e non un punto a metà strada (es. New Kurdistan a Bolzano)

## v4.119 — 2026-06-14
- Fix planner: shiftRowTimes segnala un avviso ("intervento oltre l'orario di chiusura per soste accumulate") quando le soste inserite prima di una tappa con attesa spingono l'inizio del servizio oltre l'apertura e la fine supera l'orario di chiusura — prima la tappa sforava la chiusura senza alcun avviso

## v4.118 — 2026-06-14
- Fix planner: shiftRowTimes ora ri-ancora l'orario di servizio all'apertura effettiva per le tappe con attesa (es. Fineco arriva 13:24 ma apre alle 14:00 → lavora 14:00-17:00, non 15:10-18:10)
- Fix planner: dopo una tappa con attesa, il timeShift accumulato viene ridotto dell'attesa assorbita — le tappe successive non vengono più sovra-spostate
- Fix planner: il pranzo "durante attesa" ora usa driveOffset corretto, collocandolo all'orario di arrivo alla tappa (non alla partenza dalla tappa precedente)

## v4.117 — 2026-06-14
- Fix planner: soglia minima 45 min per il lavoro mattutino — se il tempo prima della chiusura è inferiore, l'intervento viene spostato interamente al pomeriggio (risolve Fineco 13:03 che faceva 36min di lavoro durante la chiusura)
- Nuovo planner: pranzo durante attesa apertura — se si arriva vicino a una tappa chiusa con tempo sufficiente nella finestra pranzo, cerca un ristorante in zona

## v4.116 — 2026-06-14
- Fix: ricalcolo giro — gli orari vengono ora recuperati dall'archivio contatti locale (state.allAddresses) come fallback, risolvendo definitivamente il caso Fineco "Non indicato" su giri salvati in precedenza
- Nuovo: tempi di viaggio sempre visibili su ogni card (tappa, sosta, pranzo) — mostra 🚗 Xmin · Ykm senza dover espandere il dettaglio

## v4.115 — 2026-06-14
- Fix: ricalcolo giro (replanFromResult) — le tappe spezzate (es. Fineco 09:00–13:00/14:00–18:00) ora trasmettono openMorning/closeMorning/openAfternoon/closeAfternoon al server, e la durata è la somma mattina+pomeriggio (non solo i 6min mattutini)
- Fix: soste automatiche — le soste salvate vengono ora escluse se la distanza diretta dalla posizione corrente supera maxDetourKm, anche se risultavano "sul percorso" geometricamente (es. Obber in Imer inserita come sosta da Riva del Garda a 2h di distanza)

## v4.114 — 2026-06-14
- Nuovo: gap chiusura pranzo nelle tappe spezzate (mattina/pomeriggio) viene utilizzato produttivamente:
  se il gap è abbastanza lungo cerca un ristorante raggiungibile (andata+pranzo+ritorno entro il gap,
  con distanza max = (gapMin − lunchBreakMin) / 2 × 50km/h); altrimenti inserisce una sosta breve;
  logica: pranzo non ancora fatto → priorità ristorante; pranzo già fatto → sosta se gap ≥ 20min

## v4.113 — 2026-06-14
- Fix: scheduleStop — arrivo nel gap pranzo (es. 13:03 con chiusura 13:00–14:00): l'intervento ora attende l'apertura pomeridiana (14:00) invece di lavorare durante la chiusura
- Fix: scheduleStop — lavoro supera la chiusura mattutina senza split possibile: l'intervento viene spostato al pomeriggio (14:00) invece di sforare
- Debug log insertBreaks: aggiunto stopPart e openingHours per riga per diagnostica split

## v4.112 — 2026-06-14
- Nuovo: icona/riga meteo cliccabile in ogni tappa — apre direttamente MeteoTrentino (per tappe in Trentino) o Suedtirol.info/meteo (per tappe in Alto Adige); link passa il sourceUrl dall'API server

## v4.111 — 2026-06-14
- Fix: ricalcolo da vista risultato non preservava l'ordine del giro caricato — aggiunto manualOrder=true in replanFromResult(); l'ordine originale non viene più rimescolato dall'ottimizzatore
- Fix: timeout fetch meteo aumentato da 2.5s a 6s — MeteoTrentino e Open Data Hub Bolzano non vanno più in timeout e non scatenano il fallback Open-Meteo
- Fix: Open-Meteo 429 su chiamate parallele — aggiunta deduplicazione in-flight (openMeteoInflight Map): più tappe con stesse coordinate condividono un'unica richiesta HTTP

## v4.110 — 2026-06-14
- Fix: Open-Meteo 429 "too many requests" — aggiunta cache in-memory (openMeteoCache) in weatherService.js: stessa combinazione lat/lng/data/mode non ripete la chiamata HTTP
- Fix: sosta salvata (es. Bar Caffè Obber) inserita due volte allo stesso beforeIndex — tryInsert ora salta le soste già presenti in insertions con stessa lat/lng

## v4.109 — 2026-06-14
- Feature: meteo tappe in Provincia di Bolzano/Alto Adige usa Open Data Hub South Tyrol (14 comuni, da Bolzano a San Candido); fallback automatico su Open-Meteo se API non disponibile

## v4.108 — 2026-06-14
- Fix: centro ricerca ristorante pranzo durante la guida ora calcolato in base al tempo disponibile (LUNCH_CLOSE − durata − partenza), non fisso a 20 min; retry con raggio esteso se il primo candidato è scartato

## v4.107 — 2026-06-14
- Fix: retry 25km non scattava quando il posto trovato era oltre maxDetour (ex: Restel De Fer 8.6km > 8.3km); ora il retry avviene anche in questo caso, non solo quando Places API restituisce null

## v4.106 — 2026-06-14
- Fix: pausa pranzo durante la guida cercava il ristorante alla tappa di partenza invece che lungo il percorso; ora usa un centro di ricerca ~20 min avanti sul segmento (proporzionale alla distanza); le tappe spezzate (split) restano vicino alla tappa. Cache ristorante include il raggio nella chiave.

## v4.105 — 2026-06-14
- Fix: post-work break cercava la sosta esattamente alla tappa appena finita — ora cerca ~20 min lungo il prossimo segmento di guida; stessa logica per la sosta post-loop (tratta verso casa) con coordinate di casa passate a insertBreaks

## v4.104 — 2026-06-14
- Fix: filtro keyword soste rimoveva "ristorante", "pizzeria", "trattoria" — tra Bolzano e Arco tutti i bar hanno "ristorante" nel nome e venivano scartati; ora si escludono solo alloggi puri (hotel, albergo, b&b, hostel, agriturismo, resort, spa)

## v4.103 — 2026-06-14
- Info app: sezione "Riepilogo v4.001–v4.100" con 10 punti tematici che riassumono i primi 100 fix; rimossi i blocchi "Novità v4.083" e "v4.090" ora coperti dal riepilogo; da v4.110 in poi riprende il riassunto ogni 10 fix

## v4.102 — 2026-06-14
- Fix: cache sosta includeva solo lat/lng, quindi la retry con raggio 25km colpiva la stessa chiave e restituiva null senza chiamare l'API; ora la chiave include anche il raggio

## v4.101 — 2026-06-14
- Feature: se la ricerca sosta (15km) non trova nulla, retry automatico con raggio esteso 25km e maxDetour ×1.5 — vale per tutte le soste, non solo l'ultima

## v4.100 — 2026-06-14
- Fix: nessuna sosta veniva tentata nell'ultima tratta verso casa anche con cumulative >= REST_MIN; ora dopo il loop principale si tenta un'ultima sosta se l'orario è valido (non nell'ultima ora prima di arrivare)

## v4.099 — 2026-06-14
- Fix: quando il ristorante salvato viene scartato perché l'arrivo supera LUNCH_CLOSE, ora si tenta comunque la Places API per trovare un ristorante più vicino alla posizione attuale

## v4.098 — 2026-06-14
- Fix: pausa pranzo su ristorante "sul percorso" calcolava travelKm=0 anche quando il ristorante era vicino alla fine di un lungo segmento (es. Bolzano dopo 1h19min di guida da San Candido) → orario pranzo irrealistico; ora travelKm = t × segKm dove t è la proiezione del ristorante lungo il segmento (0=inizio, 1=fine)

## v4.097 — 2026-06-14
- Feature: auto-split tappa quando il lavoro sfora la chiusura mattutina senza openAfternoon configurato — il pomeriggio viene inferito da lunchClose (14:00 default), inserendo automaticamente la pausa pranzo

## v4.096 — 2026-06-14
- Fix: sosta salvata "sul percorso" (perp ≤ 2km) aveva travelMin calcolato come haversine dall'inizio del segmento (fino a 57 min fittizi) → orario sosta nel display era sbagliato; ora travelMin=0 per soste on-route (stesso fix già applicato ai ristoranti)

## v4.095 — 2026-06-14
- Fix: backend ora usa GOOGLE_MAPS_SERVER_KEY (senza restrizioni referrer) per Places API e Directions; fallback su GOOGLE_MAPS_API_KEY se non impostata

## v4.094 — 2026-06-14
- Debug: Places API sosta ora logga il motivo di ogni scarto nel log soste (status API, totale risultati, motivo per candidato: no rating, keyword esclusa, distanza > max, tutti chiusi)

## v4.093 — 2026-06-14
- Fix: rimosso else-if residuo che dimezzava cumulative a REST_MAX/2 anche dopo sosta non trovata; fix precedente (v4.092) era incompleto — il dimezzamento ora avviene SOLO dentro tryInsert al momento dell'inserzione effettiva

## v4.092 — 2026-06-14
- Fix: cumulative dimezzato a REST_MAX/2 anche quando la sosta post-lavoro falliva (nessun posto trovato); il dimezzamento ora avviene solo se la sosta viene effettivamente inserita — evita perdita del conteggio ore accumulate

## v4.091 — 2026-06-14
- Fix: ristorante "sul percorso" (perp ≤ 2km) scartato erroneamente perché travelKm misurato dall'inizio del segmento (potenzialmente 100+ km); ora travelMin=0 per ristoranti sul percorso

## v4.090 — 2026-06-14
- Fix: crash "addedMinutes is not defined" nell'ultima riga del log di insertBreaks — variabile corretta è timeShift; il crash impediva il popolamento di debugLog

## v4.089 — 2026-06-14
- Fix: pulsante "Log" sempre visibile nel risultato (non condizionale al debugLog); se il giro non è stato ricalcolato mostra "Ricalcola per generare il log"

## v4.088 — 2026-06-14
- Feature: pulsante "Log" nel risultato — copia negli appunti il log dettagliato di ogni decisione del planner (trigger soste, posti trovati/scartati con motivo, finestra pranzo, orari bloccati)

## v4.087 — 2026-06-14
- Fix: `needed` nel loop mid-leg poteva diventare negativo quando cumulative > REST_MIN → posizione interpolata e orario sosta errati; ora `Math.max(0, ...)`
- Fix: soglia Fix D (30 min prossima tappa) rimossa — bloccava break post-Bolzano quando la tappa successiva era breve; il check post-work ora è sempre tentato
- Fix: ristorante pranzo "sul percorso" ma irraggiungibile entro la finestra — aggiunto controllo `lunchTimeMin + travelMin > LUNCH_CLOSE` → scarta il ristorante e usa "Pausa pranzo" senza luogo

## v4.086 — 2026-06-13
- Fix A: ristorante/sosta "sul percorso" (perp ≤ 2km) accettato senza limite di distanza; il limite maxDetourKm si applica solo a posti fuori percorso
- Fix B: quando tryInsert fallisce per mancanza di posto, cumulative non viene bruciato dall'intero tratto rimanente — la prossima finestra rimane puntuale
- Fix C: rimosso vincolo `cumulative > 0` dal loop mid-leg — soste ora possibili anche con cumulative=0 (es. subito dopo il pranzo)
- Fix D: no sosta post-tappa se la prossima dura < 30 min (lavoro breve → aspetta di finire)
- Fix E: prevServiceEnd dopo il pranzo include anche travelMinutes verso il ristorante

## v4.085 — 2026-06-13
- Fix: ristorante/sosta salvata selezionata anche se a ore di distanza — aggiunto check haversine dalla posizione attuale (non solo distanza perpendicolare al segmento); se la distanza diretta supera maxDetourKm il posto salvato viene ignorato e si usa l'API
- Fix: tempo di viaggio verso sosta/ristorante cappato a 10 min — rimosso Math.min(..., maxDetourMin); per le soste, se il viaggio supera maxDetourKm il posto viene scartato e si cerca il successivo

## v4.084 — 2026-06-13
- Fix: soste e pause pranzo non rispettavano la deviazione effettiva dal percorso — findNearestRestStop() restituiva la prima sosta salvata senza valutare le coordinate; travelKm/travelMin ora calcolati separatamente per ogni sosta/ristorante e inseriti nel percorso come tratto di guida dedicato (driveMinutes, km) anziché sommarsi alla durata della pausa; timeShift include il viaggio verso la sosta

## v4.083 — 2026-06-13
- Feature: ricerca avanzata nei giri salvati — per nome, intervallo di date (Da/A), tappa (cliente/indirizzo, riusa fuzzy-match `rankAddressMatches`) e stato di condivisione; criteri combinabili. La ricerca alla radice opera su tutti i giri, dentro una cartella si limita a quella cartella
- Feature: cartelle sincronizzate lato server — crea, rinomina, elimina; sposta un giro in una cartella o toglilo; eliminando una cartella i giri tornano "senza cartella" (con conferma). Persistenza DB (`folders` table + `planned_routes.folder_id`), sincronizzazione tra dispositivi tramite `/api/folders` e `/api/routes/:id/folder`
- Feature: statistiche per cartella — ore lavoro, km percorsi, ore guida e costo totale (da `total_cost` già presente per giro)

## v4.082 — 2026-06-13
- Fix: badge "Condiviso da [nickname]" non appariva sui giri importati — rowToRouteSummary() in db.js non esponeva il campo sharedBy (era sepolto solo in payload), quindi la lista giri ripiegava sempre su "Importato". Ora sharedBy viene letto da payload.sharedBy e incluso nel sommario. Aggiornati anche i testi della guida.

## v4.081 — 2026-06-13
- Fix: pulsante "Seleziona" non visibile su iPhone — aggiunto flex-wrap alla riga pulsanti header archivio

## v4.080 — 2026-06-13
- Fix: scroll-jump ricerca archivio eliminato definitivamente — il search handler ora aggiorna solo il div .archive-list senza mai distruggere/ricreare l'input (estratto buildArchiveListHTML()). Novità v4.080

## v4.079 — 2026-06-13
- Fix: pulsante "Seleziona" ora sempre visibile in archivio (non solo dopo ricerca/mostra tutti); al click carica automaticamente tutti i contatti se non già mostrati

## v4.078 — 2026-06-13
- Fix: ricerca archivio non saltava più la pagina a ogni lettera — rimosso state.archiveShowAll=Boolean(q) nel handler input; focus() con preventScroll:true; debounce ri-renderizza solo se i risultati cambiano
- Fix: crash eliminando contatti in modalità "mostra tutti" — renderVisitCalendar() ora è lazy: viene chiamato solo all'apertura del <details> tramite capture listener su toggle, non per tutti i contatti insieme durante il render

## v4.077 — 2026-06-12
- Fix: dopo un reload in background su iOS, l'app ripristina invisibilmente la tab e il giro aperti prima dell'interruzione (localStorage pl_nav)

## v4.076 — 2026-06-12
- Feature: calcolo costi multi-operatore — ogni operatore ha la propria tariffa €/h lavoro; ore guida moltiplicate per n. operatori × tariffa guida unica; €/km invariato; pulsante +/× per aggiungere/rimuovere operatori (max 8)

## v4.075 — 2026-06-12
- Feature: giri condivisi mostrano "Condiviso da [nickname]" invece di "Importato" — il nickname viene incluso nel link al momento della condivisione
- Fix: Google Maps in bianco su Safari desktop vecchio — aggiunto trigger resize dopo l'inizializzazione per forzare il rendering delle tile

## v4.074 — 2026-06-12
- Fix: eliminazione contatto crashava l'app su iOS — rimosso confirm() nativo, sostituito con conferma inline sulla card; aggiunto try/catch
- Feature: selezione multipla contatti — pulsante "Seleziona" in archivio attiva la modalità con checkbox; pulsante "Elimina (N)" elimina tutti i selezionati in parallelo

## v4.073 — 2026-06-11
- Feature: costi nascosti di default — toggle "Calcola costi" in fondo al giro attiva la sezione con tariffe modificabili per-giro (non impatta le impostazioni globali)
- Fix: costi rimossi dalle card giri salvati e dall'intestazione risultato (appaiono solo quando il toggle è attivo)
- Fix: PDF — sezione costi inclusa solo se il toggle "Calcola costi" era attivo; nel dialogo stampa l'opzione viene disabilitata se i costi non sono stati calcolati

## v4.072 — 2026-06-11
- Fix: giri salvati con nomi duplicati — il controllo unicità ora si applica anche quando il client invia un nome esplicito
- Fix: nuovo giro sempre nominato "Percorso giornaliero" — rimosso il fallback fisso; il server genera sempre il nome smart (sede/cliente + data)
- Fix: aggiungere tappe a un giro esistente creava un duplicato — planCurrentRoute passa ora l'id del risultato corrente se disponibile
- Fix: sezione "Novità" in Info app aggiornata a v4.070

## v4.071 — 2026-06-11
- Fix: pulsante "Salva impostazioni" sembrava bloccato se l'API restituiva errore — aggiunto try/catch con toast
- Fix: cambio tema nelle impostazioni veniva applicato anche senza salvare — ora l'anteprima è live ma si annulla chiudendo senza salvare
- Fix: errore di rete al riavvio (es. riapertura da background su iOS) mostrava il login screen — ora riprova dopo 2s prima di cedere

## v4.070 — 2026-06-11
- Feature: campi partenza/arrivo in "Modifica impostazioni giro" ora usano la barra di ricerca con archivio indirizzi e selettore su Maps (come nella creazione giro)

## v4.069 — 2026-06-11
- Fix: pausa pranzo non visibile sulla mappa — aggiunto marker arancione (🍽) e waypoint nel tracciato per le pause pranzo con lat/lng

## v4.068 — 2026-06-11
- Fix: tab bar iniziava a scorrere con il contenuto su iOS — overflow-x:hidden su .shell interrompe position:fixed; cambiato in overflow-x:clip
- Fix: "Prima tappa fissa" ora presente su tutte le tappe, non solo la prima
- Fix: aggiunta tappa in giro esistente — pannello "Aggiungi tappa" rimane aperto dopo l'aggiunta e mostra il pulsante Ricalcola
- Fix: checkbox "Pranzo alle" rimossa dai singoli stop (era un'impostazione globale del giro, non della tappa); rimane solo in "Modifica impostazioni giro"
- Fix: selettore disponibilità/fissa nella finestra oraria abilitato appena l'utente inserisce un orario, senza richiedere il ricalcolo
- Fix/Feature: punto di arrivo si aggiorna in tempo reale quando si modifica il punto di partenza e il flag "= partenza" è attivo
- Feature: "Deviazione max" in Impostazioni → Soste automatiche ora si imposta in minuti (non km); applicata anche alla ricerca ristoranti per pausa pranzo
- Feature: tempo di viaggio verso il ristorante incluso nella durata totale della pausa pranzo

## v4.067 — 2026-06-11
- Fix: pausa pranzo con orario fisso (es. 12:30) veniva inserita all'orario di partenza della tappa precedente (es. 11:58) invece che all'orario impostato — il caso "gap tra tappe" non impostava lunchForFixed/fixedLunchAt
- Fix: ricerca tappe (campo "Cerca e aggiungi tappa") e ricerca tappe nel risultato usavano plain .filter().includes() senza ranking — ora usano rankAddressMatches come la ricerca archivio

## v4.066 — 2026-06-11
- Fix: tema Aziendali non sostituiva il turchese di default in molte parti dell'app — applyBrandColor ora override anche --bg, --tab-bg, --tab-border, --tab-text, --card-corner, --btn-primary-text, --btn-primary-shine; in modalità chiara il background diventa una tinta pallida del colore aziendale, in modalità scura una versione quasi nera

## v4.065 — 2026-06-11
- Fix: link condivisi davano 404 NOT_FOUND — aggiunta route /share/(.*) → index.html in vercel.json e fallback SPA nel server Node
- Fix: elemento fantasma in basso a destra — il toast vuoto restava visibile (aggiunti opacity:0 e pointer-events:none nello stato nascosto)
- Fix: id sempre 0/null da SQLite — ogni runSql apre un nuovo processo sqlite3, quindi last_insert_rowid() in chiamata separata valeva 0: corretti saveRoute (id 0 al client), createAddress (rispondeva null) e createUser; ora INSERT+SELECT in unica invocazione
- Fix: giri duplicati da doppio click/retry — guard state.planning nel client e dedup server su /api/plan (richieste identiche entro 10s riusano lo stesso risultato)

## v4.064 — 2026-06-11
- Nuovo: integrazione Meteo Trentino — per le tappe in Trentino il meteo usa il bollettino ufficiale della Provincia (località più vicina tra 22 principali); temperatura all'orario di arrivo interpolata tra min/max del giorno; warning automatici per temporali/pioggia/neve/vento; fallback automatico a Open-Meteo fuori Trentino o in caso di errore

## v4.063 — 2026-06-11
- Nuovo: palette Aziendali con DUE colori — primario (tab, titoli, bottoni principali) e secondario (sottotitolo header, pill di stato, bottoni ghost, etichette metriche, linee decorative); anteprima live e swatch bicolore
- Fix: brandColor non veniva persistito dal server (updateSettings lo scartava) — il colore aziendale si perdeva al ricaricamento; aggiunte colonne brand_color/brand_color2 con validazione hex

## v4.062 — 2026-06-11
- Fix: ricerca archivio — ranking per pertinenza: con 1-3 lettere i contatti il cui nome inizia con la query emergono in cima invece di restare sepolti tra i match casuali in note/indirizzi (ordine: prefisso nome, prefisso parola, nome, città, indirizzo, note)

## v4.061 — 2026-06-09
- Nuovo: palette "Aziendali" — color picker nel menu impostazioni per scegliere il colore primario; tutti i bottoni, accenti, tab e decorazioni cambiano in tempo reale; salvato come brandColor nelle impostazioni

## v4.060 — 2026-06-09
- Fix bug v4.059: pranzo dynamic-split posizionato all'orario sbagliato (es. 09:00 invece di 12:30) — aggiunto lunchForFixed+fixedLunchAt sull'entry del pranzo
- Fix: indirizzo di casa dalle impostazioni non compariva nel form percorso — render() chiamato dopo salvataggio impostazioni
- Fix: lunchFixedTime non inviato al server dalla creazione nuovo giro (mancava nel payload /api/plan)
- Nuovo: pulsante matita su partenza/arrivo nel form percorso per modificare l'indirizzo con testo libero

## v4.059 — 2026-06-09
- Pranzo alle: toggle attiva/disattiva in form percorso, pannello impostazioni giro e card per-tappa
- Planner: se lunchFixedTime è attivo e una tappa attraversa quell'orario, viene spezzata esattamente all'orario del pranzo (stopPart morning/afternoon dinamico)

## v4.058 — 2026-06-09
- Fix logica messaggi: data passata → nessun messaggio; data odierna + orario passato → vuoto; data odierna + orario futuro → ETA; data futura → richiesta disponibilità
- Fix campo lunchFixedTime nel pannello risultato: default "12:30" invece di vuoto per giri pre-v4.051
- Nuovo: campo "Pranzo alle" visibile nella card di ogni tappa (solo per contatti senza orari di apertura/chiusura salvati) — aggiorna l'orario fisso pranzo del giro e attiva il pulsante Ricalcola

## v4.057 — 2026-06-09
- Template messaggio data futura: "...per l'intervento di (specificare) il [data] alle ore [ora]. Grazie, attendo conferma." — placeholder modificabile prima dell'invio

## v4.056 — 2026-06-09
- Nuovo template messaggio data futura: "Buongiorno, la contatto per chiedere disponibilità per un intervento del [data] alle ore [ora]. L'orario attualmente previsto è le [ora]."

## v4.055 — 2026-06-09
- Fix messaggi WhatsApp/mail: rimosso nome cliente dal saluto — entrambi i template usano solo "Buongiorno," senza nome

## v4.054 — 2026-06-09
- Fix ETA WhatsApp/mail per giri odierni: rimosso calcolo ritardo basato su serviceEndTime (produceva delta errati fino a ore). L'orario pianificato è l'ETA; se è già nel passato il messaggio rimane vuoto

## v4.053 — 2026-06-09
- Fix crash "Cannot access 'isAfternoon' before initialization": spostata dichiarazione const isAfternoon prima di phoneBtn

## v4.052 — 2026-06-09
- Fix: pulsanti telefono, email e WhatsApp sempre visibili su ogni tappa (non pomeriggio), anche senza contatto salvato — aprono l'app rispettiva senza destinatario pre-compilato per ricerca manuale

## v4.051 — 2026-06-09
- Nuovo: orario fisso pausa pranzo — campo "alle HH:MM" nel form percorso e nel pannello modifica giro; default 12:30, modificabile; se vuoto usa la finestra dalle impostazioni; il planner inserisce il pranzo esattamente all'orario indicato

## v4.050 — 2026-06-09
- Fix WhatsApp/mail: se l'ETA calcolata è già nel passato viene restituito null → messaggio vuoto (WhatsApp apre senza testo, mail senza body)
- Mail precompilata: il body del mailto segue la stessa logica del messaggio WhatsApp (conferma appuntamento o ETA)
- Novità v4.050 aggiunta in renderMenuInfo()

## v4.049 — 2026-06-09
- Sezione "Novità" in Info app aggiornata con riepiloghi v4.030 e v4.040–v4.048 (erano mancanti); CLAUDE.md aggiornato con architettura apiStats, pattern WhatsApp e tutti i bug fix della sessione

## v4.048 — 2026-06-09
- Nuovo: pulsante WhatsApp nelle card tappa del giro — se data futura invia messaggio precompilato di conferma appuntamento; se data odierna invia ETA calcolata in tempo reale tenendo conto del ritardo accumulato

## v4.047 — 2026-06-09
- Fix critico: runSql e sqlValue non erano esportate da db.js — apiStats.js causava errore di import che mandava in crash il server ad ogni avvio, rendendo impossibile qualsiasi login

## v4.046 — 2026-06-09
- Fix login Safari PWA: tutti i fetch() ora usano URL assoluto (window.location.origin + path) — elimina l'errore "The string did not match the expected pattern." che si verificava con Face ID su iOS installato da home screen

## v4.045 — 2026-06-09
- Smart naming nuovi giri: se tutte le tappe hanno la stessa sede → nome sede; se stesso cliente → nome cliente; altrimenti prima tappa. Sempre con data in italiano (es. "Mediolanum — 9 giu"). Suffisso (2)(3)… se il nome esiste già

## v4.044 — 2026-06-09
- Fix: ricalcolo giro esistente aggiorna il record invece di crearne uno nuovo — nome e note vengono preservati
- Fix: due giri non possono avere lo stesso nome — rinomina restituisce errore 409 se il nome è già in uso

## v4.043 — 2026-06-09
- Nuovo: tracciamento chiamate API esterne — Google Maps (geocode/directions/places), OpenAI (chat/whisper), OpenRoute, Open-Meteo conteggiate in DB con flush ogni minuto
- Admin panel: nuova sezione "Chiamate API esterne" con totali giornalieri per servizio, pill riassuntive pagate/gratuite, filtro 7/30/90 giorni

## v4.042 — 2026-06-09
- Fix finestra oraria fissa su prima tappa: il planner ora retrocede l'orario di partenza per arrivare esattamente a timeFrom — prima ignorava il vincolo e partiva all'orario impostato nel form

## v4.041 — 2026-06-09
- Nuovo: pulsante cestino discreto su ogni card tappa nella vista risultato — rimuove la tappa dal giro; un toast invita a premere Ricalcola per aggiornare il percorso

## v4.040 — 2026-06-09
- Fix priorità pranzo su soste: il contatore cumulativo guida+lavoro viene azzerato quando si supera il punto di inserimento del pranzo — le soste non scattano più per minuti accumulati prima del pranzo
- prevServiceEnd avanzato della durata pranzo per rendere accurate le finestre temporali delle soste successive

## v4.039 — 2026-06-09
- Fix prima tappa: il planner ora sposta in testa qualsiasi tappa con fixedFirst=true, non solo la prima dell'array — il flag funziona indipendentemente dall'ordine corrente del giro

# Changelog — Organizzatore Percorsi

> Ogni fix viene annotato qui. Ogni 10 fix aggiornare le Info app (`renderMenuInfo()` in `public/app.js`).
> Ogni 100 fix fare un riassunto totale nella stessa sezione.

---

## v4.036 — 2026-06-08
- Fix ricerca tappa da giro: 4 campi (cliente/attività/sede/indirizzo), stile identico al form principale, preview e pulsante contestuale dopo selezione
- Fix toggle timing mode nel pannello giro: spostato da click a change — il campo "Arrivo target" appare correttamente; valori pre-popolati dal giro
- Fix selezione tappa: il pulsante "Aggiungi" appare solo dopo aver selezionato un contatto dalla lista

## v4.035 — 2026-06-08
- Mappe (risultato, archivio/contatto, picker) ora usano stile scuro quando il tema app è notte — continuità visiva col tema telefono
- Fix pranzo da risultato: state.resultLunchEnabled traccia la scelta dell'utente separatamente dall'output del planner — render() non reimposta più il checkbox; replanFromResult usa il valore esplicito

## v4.034 — 2026-06-08
- Fix: modifiche nel giro non chiudono più i pannelli — state.expandedPanels traccia quali <details> rv-panel sono aperti e li ripristina dopo render()
- Fix: change handler per timingMode/endSameAsStart/lunchBreak ora guarda solo #route-form, non i pannelli risultato
- Fix: cambio timeWindowMode e blur su Dalle/Alle fanno update inline senza render() — il pannello resta aperto
- Fix: ricerca Google Contacts ripristina il focus dopo render() — ogni lettera non butta fuori dalla barra

## v4.033 — 2026-06-08
- Fix maggiorazione oraria: calcolo orario partenza ora usa driveMinutes con buffer (non base Maps) — gli arrivi alle tappe sono ora puntuali
- Fix pranzo deselezionato: hidden input garantisce che il valore "off" arrivi sempre al server; server ora riconosce "off"/"false" esplicitamente
- Planner ora restituisce lunchBreak, lunchBreakMinutes, maxReturnTime nel risultato
- Fix pannello "Modifica impostazioni giro": campo Rientro max aggiunto e pre-popolato; startTime pre-popolato dall'impostazione originale (non dall'orario calcolato)

## v4.032 — 2026-06-08
- UX: tutti i campi orario (`type="time"`) usano step 5 minuti (step="300") in tutta l'app

## v4.031 — 2026-06-08
- Fix toggle pranzo: passaggio di timeFrom/timeTo/timeWindowMode/fixedFirst/ignoreHours/maxReturnTime nel re-plan — aggiunta e rimozione pranzo ora entrambe funzionanti
- Fix toggle pranzo: durata tappa fissa calcolata da timeFrom/timeTo (non dalla somma delle parti split)
- Fix planner: baseRow ora include timeFrom/timeTo/timeWindowMode/fixedFirst/ignoreHours — le result rows portano sempre i dati della finestra oraria

## v4.030 — 2026-06-08
- Fix "fissa": durata tappa visualizzata come `timeTo − timeFrom` (non modificabile) sia nel form percorso che nella card risultato
- Fix planner: `effectiveDuration` calcolata correttamente per finestre fisse (e split con pranzo), metriche `durationMinutes` e `totalWorkMinutes` ora accurate

## v4.029 — 2026-06-08
- Fix layout pulsanti card giro: Rinomina / Condividi / Duplica / Elimina ora su una sola riga (grid 4 colonne)

## v4.028 — 2026-06-08
- UX: rimosso rinomina su tap del nome giro — aggiunto pulsante "Rinomina" esplicito nella riga azioni della card

## v4.027 — 2026-06-08
- Fix: modifica impostazioni tappa non chiude più la card — stato expanded persistito in `state.expandedStops`
- UX: pulsante Ricalcola tappa diventa accent (tema) non appena si modifica un'impostazione

## v4.026 — 2026-06-08
- Nuovo: impostazioni tappa (durata, finestra oraria Dalle/Alle + modalità, prima tappa, ignora orari) ora modificabili direttamente dalla card tappa nel giro, con pulsante Ricalcola inline
- Rimossa sezione "Finestre orarie tappe" dal pannello impostazioni giro (ora tutto è nelle card tappa)

## v4.025 — 2026-06-08
- Fix auto-ricalcolo: rimosso render() su blur per rv-row (tap fantasma iOS sul bottone Ricalcola)
- UX: sezione "Finestre orarie tappe" spostata dentro "Modifica impostazioni giro", unico bottone Ricalcola

## v4.024 — 2026-06-08
- Fix definitivo picker iOS Dalle/Alle: render() spostato su blur invece di change — il picker non viene più distrutto mentre è aperto

## v4.023 — 2026-06-08
- Layout finestra oraria riordinato: riga 1 "Finestra oraria" + selettore, riga 2 Dalle/Alle

## v4.022 — 2026-06-08
- Nuovo: pannello "Finestre orarie tappe" nella vista risultato — modifica Dalle/Alle/Modalità di ogni tappa e ricalcola senza uscire dal giro

## v4.021 — 2026-06-08
- Fix picker iOS: rimosso autofill su focus che causava chiusura immediata
- UI selettore modalità sempre visibile accanto a "Finestra oraria", grigio/non-cliccabile se nessun orario inserito

## v4.020 — 2026-06-08
- Fix UI selettore modalità finestra oraria: segmented control compatto stile iOS, radio nascosti, testo 0.78rem

## v4.019 — 2026-06-08
- Fix selettore modalità finestra oraria: ora compatto su una riga
- Fix picker orario iOS: render() spostato su evento "change" invece di "input" — il picker non viene più chiuso mentre si scrolla

## v4.018 — 2026-06-08
- Miglioramento finestra oraria tappa: due modalità — "Disponibilità" (lavoro dura X min, può iniziare in qualsiasi momento nella fascia) e "Fissa" (lavoro inizia e finisce esattamente agli orari indicati)

## v4.017 — 2026-06-08
- Nuovo: vincolo orario "Dalle/Alle" per ogni tappa — fissa la tappa in una finestra oraria, il planner pianifica tutto il resto di conseguenza

## v4.016 — 2026-06-08
- Campo "Rientro max" pre-compilato con l'orario default dalle impostazioni (maxReturnTime), modificabile per ogni giro

## v4.015 — 2026-06-08
- Rinominato "Entro le" → "Rientro max" nel form percorso

## v4.014 — 2026-06-08
- Fix strutturale campi Data/Partenza/Entro le: sostituito flex con CSS Grid (repeat 3, 1fr) — i figli non possono più uscire dalla griglia indipendentemente dal contenuto

## v4.013 — 2026-06-08
- Fix definitivo layout campi Data/Partenza/Entro le: min-width:0 su input e overflow:hidden forza il ridimensionamento su Safari iOS

## v4.012 — 2026-06-08
- Fix layout campi Data/Partenza/Entro le: justify-content space-evenly per spaziatura uniforme e centratura

## v4.011 — 2026-06-08
- Fix layout campi Data/Partenza/Entro le: dimensione fissa flex: 0 0 calc(33.33% - 20px) per eliminare sovrapposizioni

## v4.010 — 2026-06-08
- Fix layout campi Data/Partenza/Entro le: ogni card ridotta di ~10px con max-width: calc(33.33% - 10px)

## v4.009 — 2026-06-08
- Fix layout campi Data/Partenza/Entro le: rimosso max-width fisso, ora `flex: 1 1 0` divide lo spazio equamente senza sovrapposizioni

## v4.008 — 2026-06-08
- Fix layout card tappa: campo Durata ora compatto (88px) su riga orizzontale con gli orari alla sua destra
- Fix layout campi Data/Partenza/Entro le: ridotti ulteriormente (~10px) per evitare overflow su schermi piccoli

## v4.001 — 2026-06-08
- Guida app riscritta con icone SVG al posto delle emoji
- Tutte le nuove funzioni documentate nella guida
- Schermata Info app aggiornata: versione 4.001, logo, stato integrazioni, lista novità

## v4.002 — 2026-06-08
- Fix: soste e ristoranti trovati via Places API non vengono più inseriti se tutti i candidati risultano chiusi all'orario previsto (restituisce `null` invece di inserire con warning)

## v4.007 — 2026-06-08
- Fix layout card tappa: Durata e orari ora in colonna, non più fianco a fianco con sovrapposizione
- Fix layout campi Data/Partenza/Entro le: ognuno limitato a 1/3 della riga, non si sovrappongono

## v4.006 — 2026-06-08
- Durata intervento ora in formato HH:MM (es. 00:45, 01:30) in tutti i form: contatti, tappa manuale, pannello risultato

## v4.005 — 2026-06-08
- Fix layout: tre campi orario (Data / Partenza / Entro le) ora sulla stessa riga, gap ridotto a 12px, max-width 100%

## v4.004 — 2026-06-08
- Nuovo: note libere per ogni giro — textarea nel pannello "Note giro" dentro la vista risultato, con salvataggio separato dal ricalcolo
- Nuovo: le note vengono mostrate nella card del giro salvato e nell'header della vista risultato
- Nuovo: campo "Non oltre le" nella sezione orari del form — finestra di partenza; se il calcolo porta a partire dopo quell'ora viene segnalato come warning
- Fix: durata interventi già mostrata in formato h+min in tutta l'app tramite `minutesLabel`

## v4.003 — 2026-06-08
- Fix: anche i contatti salvati come "sosta" o "ristorante" ora rispettano gli orari di apertura — se chiusi all'orario della sosta vengono saltati e si passa al fallback Places API
- Fix login admin: rate limit usa `X-Forwarded-For` per IP reale dietro proxy/Vercel
- Fix login admin: `startAutoRefresh()` ora chiamato subito dopo il login, non solo al boot
- Fix login app: `novalidate` sui form + lettura valori diretta dagli input per compatibilità autofill Safari iOS

- Diagnostica crash Vercel: aggiunto handler `uncaughtException`/`unhandledRejection` che logga l'errore esatto nei Vercel Function Logs prima che la funzione muoia. Aggiunto `export default server` per compatibilità con versioni recenti di `@vercel/node` ESM. Aggiunto error handler su `server.on('error')` per non crashare su EADDRINUSE.
