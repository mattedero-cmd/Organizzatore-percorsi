// Pianificazione multi-giorno (V5): divide tante tappe in più giornate, ognuna con partenza e rientro a casa dentro
// la finestra oraria (startTime → maxReturnTime). Il numero di giornate è automatico: meno giornate, poi meno guida.
//
// 1. Tempi di strada veri fra casa e tutte le tappe (buildLegTimeMatrix).
// 2. Giornate costruite zona per zona, poi unite e svuotate dove conviene (buildDayClustersOnce).
// 3. Che cosa sta in un giorno lo decide SEMPRE il motore del giro singolo (evaluateDayTiming): niente stime a parte.
//    Ogni volta che una stima ha preso il suo posto le giornate sono uscite sbagliate (docs/MULTI_GIORNO.md).

import { planRoute, parseTime, formatTime, closingMinutes, endMinutes, evaluateDayTiming, hasLunch, offHours, todayInItaly } from "./planner.js";
import { isLocated, resolvePlace, routeBetween } from "./googleMapsService.js";

// Nome leggibile di una tappa per la Diagnostica: la LOCALITÀ (paese) distingue i clienti, mentre
// il campo customer è spesso identico (es. tutte le filiali "Intesa S. Paolo IOL").
function nameOf(s) { return s?.location || s?.customer || s?.label || "?"; }

function haversineKm(a, b) {
  if (a?.lat == null || a?.lng == null || b?.lat == null || b?.lng == null) return 0;
  const R = 6371, toRad = d => d * Math.PI / 180;
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(h));
}

function addDaysISO(isoDate, n) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + n);
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${dt.getFullYear()}-${mm}-${dd}`;
}

// Giorno della settimana, 0 = domenica
const weekdayOf = isoDate => new Date(isoDate + "T12:00:00").getDay();

// Feste nazionali, chiuse come le domeniche (il 4 ottobre dal 2026, legge 151/2025), più il lunedì di Pasqua.
const HOLIDAYS = ["01-01", "01-06", "04-25", "05-01", "06-02", "08-15", "10-04", "11-01", "12-08", "12-25", "12-26"];
function easterMondayISO(year) { // formula di Gauss, valida fino al 2099
  const a = year % 19, d = (19 * a + 24) % 30, e = (2 * (year % 4) + 4 * (year % 7) + 6 * d + 5) % 7;
  return addDaysISO(`${year}-03-23`, d + e - (e === 6 && (d === 29 || (d === 28 && a > 10)) ? 7 : 0));
}

function isRestDayISO(isoDate) {
  return [0, 6].includes(weekdayOf(isoDate)) || HOLIDAYS.includes(isoDate.slice(5)) || isoDate === easterMondayISO(Number(isoDate.slice(0, 4)));
}

// Data dell'n-esimo GIORNO LAVORATIVO (n=0 → il primo a partire da isoDate). Le banche e i clienti sono chiusi nel fine
// settimana e nelle feste: senza questo i piani lunghi ci finivano sopra.
export function addWorkdaysISO(isoDate, n) {
  let d = isoDate;
  while (isRestDayISO(d)) d = addDaysISO(d, 1);
  let added = 0;
  while (added < n) { d = addDaysISO(d, 1); if (!isRestDayISO(d)) added++; }
  return d;
}

// Giorni lavorativi di fila che bastano a incontrare ogni giorno della settimana, anche con qualche festa in mezzo.
const ANY_DAY = 10;

// Tempo di guida (min) tra due punti. Se opts.distMin è disponibile (matrice tempi reali
// su strada da Google), lo usa — essenziale in montagna dove la linea d'aria è fuorviante
// (es. la Val di Fassa sembra "sulla strada" Trento→San Candido, ma su strada è un vallone
// laterale). Altrimenti fallback alla stima haversine × roadFactor / velocità.
function legMin(a, b, opts = {}) {
  const buffer = 1 + (opts.bufferPerHour ?? 10) / 60;
  if (opts.distMin) {
    const raw = opts.distMin(a, b);
    if (raw != null) return raw * buffer;
  }
  const km = haversineKm(a, b) * (opts.roadFactor ?? 1.35);
  return (km / (opts.speedKmh ?? 50) * 60) * buffer;
}

// Matrice dei tempi di guida reali (min) tra casa e tutte le tappe, via routeBetween.
// Restituisce distMin(a,b) → minuti (o null se ignoto, così legMin ricade sul fallback haversine).
// I tempi sono quelli "grezzi" di Google; il buffer traffico viene applicato in legMin.
// Ogni coppia si chiede in un senso solo, dal più lontano al più vicino a casa (più il rientro da ogni tappa): è il senso in
// cui si percorrono le giornate, così quasi tutti i tragitti che servono dopo ci sono già.
async function buildLegTimeMatrix(home, stops) {
  const nodes = [home, ...[...stops].sort((a, b) => haversineKm(home, b) - haversineKm(home, a))];
  const index = new Map(nodes.map((n, i) => [n, i])); // gli oggetti sono sempre gli stessi: le fasi spostano, non copiano
  const time = new Map();
  const pairs = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) pairs.push([i, j]);
    if (i) pairs.push([i, 0]);
  }
  let cursor = 0, googlePairs = 0;
  const worker = async () => {
    while (cursor < pairs.length) {
      const [i, j] = pairs[cursor++];
      try {
        const leg = await routeBetween(nodes[i], nodes[j]);
        if (leg && Number.isFinite(leg.driveMinutes)) {
          time.set(`${i}_${j}`, leg.driveMinutes);   // memorizza sempre (google o stima locale)
          if (leg.source === "google") googlePairs++; // copertura = quanti tempi REALI Google
        }
      } catch { /* gestito dal fallback in distMin */ }
    }
  };
  await Promise.all(Array.from({ length: Math.min(8, pairs.length) }, () => worker()));
  const distMin = (a, b) => {
    const i = index.get(a), j = index.get(b);
    if (i == null || j == null) return null;
    if (i === j) return 0;
    const v = time.get(i < j ? `${i}_${j}` : `${j}_${i}`);
    return v == null ? null : v;
  };
  return { distMin, realPairs: googlePairs, totalPairs: pairs.length };
}

// Ordina le tappe di una giornata "far-first": prima il punto più lontano da casa, poi via
// via il più vicino al precedente (rientro verso casa). Così il lungo viaggio si fa presto,
// quando i negozi sono ancora chiusi, e si arriva alle tappe quando aprono — più tempo utile
// al lavoro. È l'ordine che verrà bloccato nel giro della giornata.
function orderDayFarFirst(dayStops, home, opts = {}) {
  if (dayStops.length <= 1) return [...dayStops];
  let fi = 0, fd = -1;
  dayStops.forEach((s, i) => { const d = legMin(home, s, opts); if (d > fd) { fd = d; fi = i; } });
  const order = [dayStops[fi]];
  const rest = dayStops.filter((_, i) => i !== fi);
  let cur = order[0];
  while (rest.length) {
    let bi = 0, bd = Infinity;
    rest.forEach((s, i) => { const d = legMin(cur, s, opts); if (d < bd) { bd = d; bi = i; } });
    cur = rest[bi]; order.push(cur); rest.splice(bi, 1);
  }
  return order;
}

// Come va davvero una giornata, nell'ordine migliore fra quelli ammessi. L'ordine è "far-first"; se così un orario chiesto
// dall'utente (Dalle, Alle, appuntamento) non si rispetta, quella tappa entra nel punto in cui si rispetta allungando
// meno. Messe in fila solo per distanza, un appuntamento alle 9 vicino a casa finiva in una giornata tutta sua.
async function bestOrder(stops, home, opts, timing) {
  const plan = orderDayFarFirst(stops, home, opts), first = await timing(plan);
  const asked = plan.filter(s => s.timeFrom || s.timeTo).map(s => s.uid);
  if (first.ok || !asked.length) return first;
  const tries = [first, await timing(plan, asked), await timing([...plan].reverse(), asked)];
  return tries.sort((a, b) => a.late.length - b.late.length || a.shut.length - b.shut.length || b.ok - a.ok || a.driveMin - b.driveMin)[0];
}

// Le giornate si fanno dalla più vicina a casa alla più lontana (richiesta dell'utente), salvo scambi per trovare aperti i
// clienti (`ratePlan`): il posto fra le altre dice la data che avrebbero, e quindi gli orari di apertura.
const farthest = (dayStops, home, opts) => Math.max(...dayStops.map(s => legMin(home, s, opts)));
const placeAmong = (dayStops, others, home, opts) => {
  const far = farthest(dayStops, home, opts);
  return others.filter(o => o.length && farthest(o, home, opts) < far).length;
};

// Raggruppa in gruppi atomici le tappe co-locate: stesso paese (stessa località) OPPURE
// molto vicine per strada (entro CO_LOCATION_MIN minuti). Non verranno mai divise tra
// giornate diverse, salvo che in una sola non ci stiano (splitBigGroups). Single-link.
// La sede è un testo libero: due "Magazzino" a cento chilometri non sono lo stesso paese, quindi la
// stessa etichetta conta solo entro SAME_TOWN_MIN minuti.
const CO_LOCATION_MIN = 6;
const SAME_TOWN_MIN = 30;
function sameTown(a, b) {
  const la = (a.location || "").trim().toLowerCase();
  const lb = (b.location || "").trim().toLowerCase();
  return !!la && la === lb;
}
function groupColocated(stops, opts = {}) {
  const groups = [];
  for (const s of stops) {
    const g = groups.find(grp => grp.some(t => legMin(t, s, opts) <= (sameTown(t, s) ? SAME_TOWN_MIN : CO_LOCATION_MIN)));
    if (g) g.push(s); else groups.push([s]);
  }
  return groups;
}

// Un gruppo che da solo non sta in nessun giorno della settimana (venti clienti nello stesso paese) si divide in
// parti che ci stanno: ogni tappa va nella prima parte che la regge. Prima restavano tutte in un giorno, fino a notte.
async function splitBigGroups(groups, home, opts, tryDay) {
  const fits = async stops => { for (let i = 0; i < ANY_DAY; i++) if ((await tryDay(stops, i)).ok) return true; return false; };
  const out = [];
  for (const g of groups) {
    if (g.length === 1 || await fits(g)) { out.push(g); continue; }
    const parts = [];
    for (const s of orderDayFarFirst(g, home, opts)) {
      let room = null;
      for (const part of parts) if (await fits([...part, s])) { room = part; break; }
      if (room) room.push(s); else parts.push([s]);
    }
    if (opts.log) opts.log(`"${nameOf(g[0])}": ${g.length} tappe vicine non stanno in un giorno → divise in ${parts.map(p => p.length).join("+")}`);
    out.push(...parts);
  }
  return out;
}

// Partiziona i GRUPPI co-locati in ZONE (valli/corridoi). Modello dell'utente: prima si individuano
// gli ESTREMI delle varie zone, poi ogni tappa va nella zona del suo estremo. Un gruppo apre una
// NUOVA zona se è più vicino a CASA che a qualunque seme (estremo) già scelto — cioè è in una sua
// direzione, non "dietro" un estremo esistente sulla via di casa; altrimenti entra nella zona del
// seme più vicino su strada. Evita il partner-eating (Cles+Mezzolombardo restano una zona, non
// vengono assorbiti dal Nord) e tiene separate le valli. I semi si trovano dal più lontano da casa.
// Raggio (min di strada da casa) entro cui le tappe sono considerate "vicino casa" e accorpate in
// un'unica zona/giornata (hop brevi attorno a casa). Tarabile sulla Diagnostica.
const NEAR_HOME_RADIUS = 35;
export function assignZones(groups, home, opts = {}) {
  const homeT = g => Math.min(...g.map(s => legMin(home, s, opts)));
  const between = (g, k) => {
    let m = Infinity;
    for (const a of g) for (const b of k) { const t = legMin(a, b, opts); if (t < m) m = t; }
    return m;
  };
  const sorted = [...groups].sort((a, b) => homeT(b) - homeT(a));
  const zones = []; // { seed, members: [groups], seedHome }
  for (const g of sorted) {
    const gh = homeT(g);
    let bestK = -1, bestD = Infinity;
    zones.forEach((z, i) => { const d = between(g, z.seed); if (d < bestD) { bestD = d; bestK = i; } });
    if (bestK < 0 || bestD > gh) zones.push({ seed: g, members: [g], seedHome: gh });
    else zones[bestK].members.push(g);
  }
  // Le tappe VICINO CASA (entro NEAR_HOME_RADIUS) sono tutte raggiungibili in una giornata sola con
  // hop brevi attorno a casa: senza questo accorpamento ognuna diventerebbe una zona/giornata a sé
  // (Rovereto, Trento, Levico, Pergine...). Le uniamo in un'unica zona vicino-casa.
  //
  // v5.120 — DUE MODALITA', si tengono entrambe e vince la migliore (vedi buildDayClusters).
  //   "seed"    (storica, <= v5.117): la zona e' "vicino casa" se il suo SEME — che per costruzione
  //             e' il membro piu' LONTANO — sta entro il raggio.
  //   "nearest" (v5.118): basta che il membro piu' VICINO stia entro il raggio.
  // La modalita' "seed" contraddice se stessa sui dati reali: Diagnostica 2026-09-06, la zona
  // seminata da San Michele a/A (37', DUE minuti oltre il raggio) espelle dal vicinato Trento 26' e
  // Trento 27'; quella seminata da Ala (54') espelle Rovereto 33' e 40'. Nove tappe entro un'ora da
  // casa finiscono in TRE zone, e il numero di zone e' un PAVIMENTO sul numero di giornate.
  // La modalita' "nearest" pero' NON e' sicura in generale: su geometrie "a stella" (valli che si
  // toccano solo passando da casa) accorpa valli opposte, e growDays NON sa rimediare — spezza per
  // FATTIBILITA', mai per direzione o per economia (il criterio di corridoio di v5.014 e' stato
  // revertito). Verifica avversaria v5.119: 21 regressioni su 180 geometrie casuali, fino a +81 km
  // e a una giornata in piu'. Per questo la scelta non e' cablata qui: si costruiscono ENTRAMBI i
  // piani e vince il migliore (`compare`).
  // NB unita': sono minuti BUFFERATI (legMin applica il markup traffico), non minuti Google grezzi.
  const nearHomeT = z => Math.min(...z.members.map(g => homeT(g)));
  const isNearZone = opts.nearHomeMode === "seed"
    ? (z => z.seedHome <= NEAR_HOME_RADIUS)
    : (z => nearHomeT(z) <= NEAR_HOME_RADIUS);
  const far = zones.filter(z => !isNearZone(z));
  const near = zones.filter(isNearZone);
  // v5.123 — variante "estremi" (opts.extremes): le zone LONTANE e POVERE (al massimo TRE gruppi)
  // si fondono in un'unica zona. (Soglia 2 non basta: nel caso ENI la zona di Canazei ha 3 gruppi.)
  // NON confrontare i gruppi col membro piu' vicino della zona invece che col seme: provato, incatena
  // tutta la regione in una zona sola (Canazei→Cavalese→San Michele→Trento→…) e dà 5/2/10. E' la "giornata Estremi" che l'utente costruisce a mano: i punti
  // TERMINALI di valli diverse (Male' in Val di Sole, Canazei in Fassa) raccolti in un solo anello,
  // invece di una giornata quasi vuota per ciascuno (Diagnostica ENI 202609: Male' da sola, 472'
  // di margine). growDays accresce poi la zona con l'oracolo reale: se le tappe non ci stanno in
  // una giornata, la spezza — quindi la fusione non puo' mai creare una giornata infattibile.
  // Il numero di zone e' un PAVIMENTO sul numero di giornate: fonderle e' l'unico modo di scendere.
  if (opts.extremes) {
    // Solo le DUE zone piu' povere (a parita', le piu' lontane): fondere tutte le zone lontane
    // (Diagnostica reale 2026-09-06) produceva una zona da 8 gruppi che growDays spezzava lasciando
    // insieme i due terminali OPPOSTI (Vipiteno + Male', 383 km in una giornata).
    const poor = far.filter(z => z.members.length <= 3)
      .sort((a, b) => a.members.length - b.members.length || b.seedHome - a.seedHome).slice(0, 2);
    if (poor.length === 2) {
      for (const z of poor) far.splice(far.indexOf(z), 1);
      const seedZone = poor.reduce((a, b) => (b.seedHome > a.seedHome ? b : a));
      const terminals = poor.map(z => z.seed);
      const fused = { seed: seedZone.seed, members: poor.flatMap(z => z.members), seedHome: seedZone.seedHome, extremes: true, terminals };
      // v5.125 — i membri NON terminali della zona fusa che stanno piu' vicini a un'altra zona
      // lontana che ai terminali cambiano zona (Diagnostica reale 2026-09-06: Vipiteno era in
      // {Male', Canazei, Vipiteno, Cavalese} perche' a 115' dal seme Canazei, ma sta a 67' da
      // ENIMOOV/Bolzano; restava fuori dalla giornata Estremi e la giornata di Silandro nel
      // frattempo si era gia' fusa con la Val d'Adige). Regola LOCALE: guarda solo dentro la zona
      // fusa e solo verso zone lontane, quindi non incatena la regione come il "membro piu' vicino".
      if (far.length) {
        const keep = [];
        for (const g of fused.members) {
          if (terminals.includes(g)) { keep.push(g); continue; }
          const dTerm = Math.min(...terminals.map(t => between(g, t)));
          let bestZ = null, bestD = dTerm;
          for (const z of far) { const d = between(g, z.members.flat()); if (d < bestD) { bestD = d; bestZ = z; } }
          if (bestZ) bestZ.members.push(g); else keep.push(g);
        }
        fused.members = keep;
      }
      far.push(fused);
    }
  }
  if (near.length) {
    // seme della zona unita = il gruppo piu' lontano fra tutti (resta l'estremo da cui partire)
    const seedZone = near.reduce((a, b) => (b.seedHome > a.seedHome ? b : a));
    const merged = { seed: seedZone.seed, members: near.flatMap(z => z.members), seedHome: seedZone.seedHome };
    far.push(merged);
  }
  return far; // zone lontane (estremi prima) + un'unica zona vicino-casa in coda
}

// Un'unione è ammessa se la DEVIAZIONE IN PIÙ PER TAPPA aggiunta è piccola: cioè quanto allunga il
// viaggio includere l'altra giornata, diviso il numero di tappe aggiunte. È scale-free (non scala con
// la distanza, a differenza di "2× estremo"): distingue le unioni "sulla via" (Tione/Riva+Rovereto
// ~7'/tappa, Primiero+Valsugana ~18'/tappa) dalle deviazioni in un'altra valle (San Candido+Cavalese
// ~27'/tappa, Sen Jan+Merano ~71'/tappa). Tarabile sulla Diagnostica.
const MERGE_DETOUR_PER_STOP = 22;

// ── UNIONE PARZIALE SUL CORRIDOIO (fillPartial) ───────────────────────────────────────────────
// Riempie le giornate lontane "povere" (che finiscono molto prima del limite) assorbendo singoli
// GRUPPI atomici "sulla via" da zone adiacenti, lasciando il resto LIBERO (unione PARZIALE, non
// tutto-o-niente come fillDays). È il pezzo che mancava a v5.029.
//
// METRICA: directness(seme, g) = legMin(seme,g) / (legMin(seme,casa) + legMin(g,casa)). È il savings
// di Clarke-Wright in forma adimensionale. Bassa = direttamente collegati (stesso corridoio); ~1 =
// per andare da seme a g passi da casa (direzioni diverse). ANCORATA AL SEME FISSO (estremo lontano
// della giornata ricevente), MAI alla frontiera mobile: è l'unico ancoraggio che l'hub vicino casa
// NON inganna. Reali: Ortisei→Pergine 0.85 (escluso, niente snake), San Candido→Trento 0.79 (escluso,
// niente salto), Tione→Riva 0.39 / Cavalese→SenJan 0.19 (inclusi). Vedi docs/MULTI_GIORNO.md.
const TAU_PARTIAL = 0.45;     // soglia directness per assorbire un gruppo cross-zona
const SLACK_MIN = 75;         // una giornata è "povera" se finisce > SLACK_MIN prima di maxReturnTime
const CORRIDOR_DETOUR = 25;   // detour max (min) del gruppo rispetto al corridoio seme→casa (pavimento)
// Il detour ammesso SCALA col corridoio: per un corridoio lungo (San Candido 169') una diramazione
// da ~50' (Ortisei) è legittima (modello utente: "brevi rami dell'asse → giornata del Nord"),
// mentre 25' fissi la escludevano. Per i corridoi corti resta il pavimento di 25'.
// detourMax = max(CORRIDOR_DETOUR, frazione × tempo(seme→casa)).
// TARATA sulla Diagnostica reale 2026-07-12: Ortisei→Nord det 53' (dentro con 0.35×169=59');
// restano esclusi Cavalese→Merano 70'>31', Bressanone→Fassa 89'>38', Riva→Rovereto 69'>25'.
const CORRIDOR_DETOUR_FRACTION = 0.35;
// Tolleranza (min) del gate di economia globale di fillPartial: riempire una giornata povera ha un
// valore suo (permette alle fasi successive di eliminare giornate), quindi la mossa e' ammessa
// anche se costa al ricevente un filo piu' di quanto risparmia al donatore. Oltre questa soglia
// e' solo spreco: si sposta guida da una giornata all'altra peggiorando il totale.
const PARTIAL_GLOBAL_TOLERANCE = 10;

// ── DISSOLUZIONE GIORNATE (dissolveDays) ─────────────────────────────────────────────────────
// Dopo fillPartial/fillDays può sopravvivere una MEZZA GIORNATA (es. Cles+Mezzolombardo chiusa alle
// 10:52 con 458' di margine): fillPartial per progetto non svuota mai un donatore (gate anti-furto)
// e fillDays la respinge col gate per-tappa. Questa fase prova a SVUOTARE l'intera giornata
// distribuendo TUTTI i suoi gruppi nelle altre giornate (commit-or-rollback): si accetta solo se
// OGNI gruppo trova posto (oracolo reale + margine sul rientro) e la guida totale aggiunta ai
// riceventi è NETTAMENTE inferiore alla guida della giornata eliminata (guadagno km reale, non
// una soglia geometrica). La directness verso il seme ricevente resta come guardia anti-mescolanza
// (le valli in direzioni diverse hanno directness ≥ ~0.7 e restano escluse).
// TAU_DISSOLVE: backstop grossolano — le vere guardie sono la REGOLA DI ZONA e l'economia.
// La directness ancorata al seme lontano penalizza intrinsecamente i gruppi vicino casa
// (per una tappa SUL corridoio a detour zero vale t_seme/(t_seme+t_g) → alta se g è vicina):
// Diagnostica 2026-07-12: Cles→giornata Sen Jan dir 0.69 è il caso BUONO voluto dall'utente,
// mentre le direzioni davvero sbagliate stanno ≥ ~0.9 (passano da casa). 0.75 le separa.
const TAU_DISSOLVE = 0.75;          // guardia anti-mescolanza (backstop; decidono zona+economia)
const DISSOLVE_GROUP_DETOUR = 60;   // Δguida reale max (min) per singolo gruppo spostato
const DISSOLVE_MIN_GAIN = 30;       // guadagno minimo di guida (min) perché la dissoluzione convenga
// Entro questo scarto di Δguida due giornate riceventi si considerano equivalenti in costo: a quel
// punto decide la COERENZA DI VALLE (detour dal corridoio), non un pugno di minuti. Vedi lo spareggio
// in dissolveDays.
const DISSOLVE_TIE_MIN = 20;

const homeMinG = (g, home, opts) => Math.min(...g.map(s => legMin(home, s, opts)));
const groupGapMin = (a, b, opts) => { let m = Infinity; for (const x of a) for (const y of b) { const t = legMin(x, y, opts); if (t < m) m = t; } return m; };
function directnessGG(seedGroup, g, home, opts) {
  const denom = homeMinG(seedGroup, home, opts) + homeMinG(g, home, opts);
  return denom > 0 ? groupGapMin(seedGroup, g, opts) / denom : 1;
}
function savingsGG(seedGroup, g, home, opts) {
  return homeMinG(seedGroup, home, opts) + homeMinG(g, home, opts) - groupGapMin(seedGroup, g, opts);
}
function corridorDetourGG(seedGroup, g, home, opts) {
  return groupGapMin(seedGroup, g, opts) + homeMinG(g, home, opts) - homeMinG(seedGroup, home, opts);
}
// Gruppo atomico (in allGroups) che contiene la tappa più LONTANA da casa della giornata = il seme.
function seedGroupOf(dayStops, allGroups, home, opts) {
  let far = dayStops[0], fd = -1;
  for (const s of dayStops) { const d = legMin(home, s, opts); if (d > fd) { fd = d; far = s; } }
  return allGroups.find(grp => grp.includes(far)) || [far];
}

// Sposta gruppi-prefisso "sul corridoio" dalle zone adiacenti nelle giornate povere lontane.
// allGroups = groupColocated(stops); ogni giornata è un array PIATTO di tappe.
async function fillPartial(days, allGroups, home, opts, check) {
  const without = (...skip) => days.filter(d => !skip.includes(d));
  const groupsInDay = d => allGroups.filter(g => g.some(s => d.includes(s)));
  // ANTI-PING-PONG: un gruppo assorbito da una giornata povera non può essere ri-rubato da
  // un'altra povera nella stessa fase (Diagnostica reale: Egna faceva Merano→Fassa→Merano).
  const moved = new Set();
  // Ordine deterministico: giornate dal seme più LONTANO al più vicino (riempi prima le lontane).
  const order = days.map((d, i) => ({ i, far: Math.max(...d.map(s => legMin(home, s, opts))) }))
    .sort((a, b) => b.far - a.far).map(x => x.i);
  for (const i of order) {
    let P = days[i];
    if (!P || !P.length) continue;
    const f0 = await check(P, without(P));
    if (!f0.ok) continue;
    let curDriveP = f0.driveMin;   // guida attuale del ricevente (per il gate di economia)
    let slack = f0.spare;
    if (slack <= SLACK_MIN) continue;                 // giornata già piena
    const seedG = seedGroupOf(P, allGroups, home, opts);  // FISSO per tutta la fase
    const detourMax = Math.max(CORRIDOR_DETOUR, CORRIDOR_DETOUR_FRACTION * homeMinG(seedG, home, opts));
    // Candidati = gruppi NON-seme di OGNI altra giornata, sul corridoio del seme.
    const cand = [], rejected = [];
    for (let j = 0; j < days.length; j++) {
      if (j === i || !days[j].length) continue;
      const seedJ = seedGroupOf(days[j], allGroups, home, opts);
      for (const g of groupsInDay(days[j])) {
        if (g === seedJ) continue;                    // mai cedere il seme del donatore
        if (moved.has(g)) continue;                   // già assorbito da una povera: non si ri-ruba
        const dir = directnessGG(seedG, g, home, opts);
        if (dir > TAU_PARTIAL) continue;
        const det = corridorDetourGG(seedG, g, home, opts);
        if (det > detourMax) { rejected.push({ g, det }); continue; }
        cand.push({ g, j, dir, det, sav: savingsGG(seedG, g, home, opts) });
      }
    }
    cand.sort((a, b) => b.sav - a.sav);               // savings decrescente (Clarke-Wright)
    if (opts.log && (cand.length || rejected.length)) {
      opts.log(`UNIONE PARZIALE — giornata "${nameOf(seedG[0])}" povera (slack ${Math.round(slack)}min, detourMax ${Math.round(detourMax)}'), candidati: ${cand.map(c => `${nameOf(c.g[0])}(dir ${c.dir.toFixed(2)},det ${Math.round(c.det)}',sav ${Math.round(c.sav)})`).join(", ") || "nessuno"}`);
      for (const r of rejected) opts.log(`   · "${nameOf(r.g[0])}" fuori corridoio (det ${Math.round(r.det)}' > max ${Math.round(detourMax)}')`);
    }
    for (const c of cand) {
      if (!days[c.j].some(s => c.g.includes(s))) continue;   // già spostato altrove
      // GATE ANTI-FURTO: il donatore SENZA g deve restare non-vuoto e fattibile.
      const donor = days[c.j], donorRest = donor.filter(s => !c.g.includes(s)), wider = [...P, ...c.g], rest = without(P, donor);
      if (donorRest.length === 0) { if (opts.log) opts.log(`   ✗ "${nameOf(c.g[0])}": svuoterebbe il donatore → lasciato`); continue; }
      const fDonor = await check(donorRest, [...rest, wider]);
      if (!fDonor.ok) { if (opts.log) opts.log(`   ✗ "${nameOf(c.g[0])}": donatore resterebbe infattibile → lasciato`); continue; }
      const fDonorFull = await check(donor, [...rest, P]);   // donatore CON g
      // Prova ad aggiungere g alla giornata povera.
      const fP = await check(wider, [...rest, donorRest]);
      if (!fP.ok) {
        if (opts.log) opts.log(`   ✗ "${nameOf(c.g[0])}": non fattibile nella povera (rientro ${formatTime(fP.endMin)}) → lasciato`);
        continue;
      }
      // GATE DI ECONOMIA GLOBALE (v5.118): la mossa deve costare al ricevente MENO di quanto fa
      // risparmiare al donatore. Il vecchio gate anti-furto guardava solo che il donatore restasse
      // non-vuoto e fattibile, mai quanto gli costasse la cessione. Diagnostica reale 2026-09-06:
      // la giornata di Canazei si è presa ENIMOOV+Bolzano ed Eni Station dalla giornata di Silandro
      // pagandole ~22'+35' di detour, mentre il donatore risparmiava quasi nulla (Bolzano è
      // letteralmente sulla via di casa da Eni Station: 1'). Silandro è rimasta SOLA con 242' di
      // guida per una tappa, ed è finita accoppiata a Malé in una giornata da 357 km. La fase
      // pensata per riempire le giornate povere ne creava una nuova, più povera.
      // Se `opts.partialGate === false` il gate e' spento: e' la variante storica (<= v5.117), messa a
      // confronto in buildDayClusters. Il gate ottimizza i minuti di guida LOCALI, mentre l'obiettivo
      // dichiarato e' "meno giornate, poi meno km": verifica avversaria v5.119, esiste un giro reale
      // (lo stesso senza tre clienti) in cui il gate costa una giornata intera. Per questo non e'
      // cablato: si prova acceso e spento e vince il piano migliore.
      const costRecv = fP.driveMin - curDriveP, gainDonor = fDonorFull.driveMin - fDonor.driveMin;
      if (opts.partialGate !== false && costRecv > gainDonor + PARTIAL_GLOBAL_TOLERANCE) {
        if (opts.log) opts.log(`   ✗ "${nameOf(c.g[0])}": antieconomico (costa ${Math.round(costRecv)}' al ricevente, ne fa risparmiare ${Math.round(gainDonor)}' al donatore) → lasciato`);
        continue;
      }
      P = wider; days[i] = P; days[c.j] = donorRest;
      curDriveP = fP.driveMin;
      moved.add(c.g);   // bloccato: non può essere ri-rubato in questa fase
      if (opts.log) opts.log(`   ✓ "${nameOf(c.g[0])}" spostato da "${nameOf(seedGroupOf(days[c.j].length ? days[c.j] : c.g, allGroups, home, opts)[0])}" → "${nameOf(seedG[0])}"`);
      slack = fP.spare;
      if (slack <= SLACK_MIN) break;                  // povera ora piena
    }
  }
  return days.filter(d => d.length);
}

// FASE DI RIEMPIMENTO: le giornate per-zona finiscono presto (una valle = poche tappe). Si UNISCONO
// le GIORNATE INTERE adiacenti (mai singole tappe → le tappe dello stesso paese non si separano e le
// valli non si mescolano), purché l'unione resti FATTIBILE (motore reale, con margine) E la deviazione
// in più PER TAPPA aggiunta sia piccola (sulla via, non un'altra valle). Si procede dalla giornata più
// lontana, unendo la più vicina compatibile. Regola utente: «fare prima il seme più lontano e poi unire
// il più vicino; se necessario spezzare». Esempi: Tione/Riva+Rovereto sì, Primiero+Valsugana sì,
// San Candido+Cavalese no, Sen Jan+Merano no.
async function fillDays(daysIn, home, opts, check) {
  const maxHome = d => farthest(d, home, opts);
  let days = [...daysIn];
  let changed = true;
  while (changed) {
    changed = false;
    days.sort((a, b) => maxHome(b) - maxHome(a)); // dalla più lontana
    for (let i = 0; i < days.length && !changed; i++) {
      // guida del giorno i DA SOLO (per la deviazione marginale per tappa)
      const { driveMin: curDrive } = await check(days[i], days.filter((_, k) => k !== i));
      let bestJ = -1, bestGap = Infinity;
      for (let j = 0; j < days.length; j++) {
        if (j === i) continue;
        // gap (tempo-strada minimo) tra le due giornate: si preferisce unire la più vicina
        let gap = Infinity;
        for (const a of days[i]) for (const b of days[j]) { const t = legMin(a, b, opts); if (t < gap) gap = t; }
        if (gap >= bestGap) continue;
        const f = await check([...days[i], ...days[j]], days.filter((_, k) => k !== i && k !== j));
        if (!f.ok) continue;
        // deviazione in più PER TAPPA aggiunta: piccola ⇒ l'altra giornata è "sulla via"
        if ((f.driveMin - curDrive) / days[j].length > MERGE_DETOUR_PER_STOP) continue;
        bestGap = gap; bestJ = j;
      }
      if (bestJ >= 0) {
        days[i] = [...days[i], ...days[bestJ]];
        days.splice(bestJ, 1);
        changed = true;
      }
    }
  }
  return days;
}

// DISSOLUZIONE: prova a SVUOTARE le giornate marginali (mezze giornate sopravvissute a
// fillPartial/fillDays) distribuendo TUTTI i loro gruppi nelle altre giornate. Commit-or-rollback:
// la giornata sparisce solo se OGNI gruppo trova posto (oracolo reale, margine sul rientro,
// Δguida per gruppo contenuto, directness anti-mescolanza) E la guida totale aggiunta ai riceventi
// è nettamente minore della guida della giornata eliminata (guadagno reale ≥ DISSOLVE_MIN_GAIN).
// Es. Diagnostica 2026-07-11: Cles+Mezzolombardo (giornata da 135' di guida, chiusa alle 10:52)
// → assorbiti dalla giornata Merano/Bolzano sul corridoio A22 con ~55' di guida in più: −1 giornata.
async function dissolveDays(daysIn, allGroups, home, opts, check, zoneIdxOfStop) {
  let days = [...daysIn];
  const loggedFail = new Set();   // niente righe "NON svuotata" duplicate tra i passi
  let changed = true;
  while (changed && days.length > 1) {
    changed = false;
    // Solo le vere MEZZE GIORNATE sono candidate: povere (slack > SLACK_MIN) e piccole (≤3 gruppi).
    // Evita di smontare giornate sane e tiene basso il costo oracolo.
    const info = [];
    for (let i = 0; i < days.length; i++) {
      const f = await check(days[i], days.filter((_, k) => k !== i));
      const nGroups = allGroups.filter(g => g.some(s => days[i].includes(s))).length;
      const marginal = f.ok && f.spare > SLACK_MIN && nGroups > 0 && nGroups <= 3;
      info.push({ i, driveMin: f.ok ? f.driveMin : null, marginal });
    }
    const order = info.filter(x => x.marginal && x.driveMin != null)
      .sort((a, b) => a.driveMin - b.driveMin).map(x => x.i);
    for (const di of order) {
      const D = days[di];
      if (!D?.length) continue;
      const dDrive = info.find(x => x.i === di)?.driveMin;
      if (dDrive == null) continue;
      const dGroups = allGroups.filter(g => g.some(s => D.includes(s)));
      // REGOLA DI ZONA (anti-mescolanza, es. Cavalese NON può finire nella giornata del Nord):
      // un gruppo può andare SOLO in una giornata che contiene già gruppi della SUA zona (i suoi
      // partner naturali), OPPURE ovunque se la sua INTERA zona sta nella giornata che si dissolve
      // (una zona-resto intera che si aggancia al corridoio, es. Cles+Mezzolombardo → Merano).
      const zoneOf = (g) => zoneIdxOfStop ? zoneIdxOfStop.get(g[0]) : null;
      const wholeZoneInD = (g) => {
        const z = zoneOf(g);
        if (z == null) return true;
        for (const [s, zi] of zoneIdxOfStop) if (zi === z && !D.includes(s)) return false;
        return true;
      };
      // Prova (su copia) in DUE ordini di piazzamento: far-first (i lontani ancorano) e
      // near-first (il corridoio del ricevente si estende verso casa un gruppo alla volta —
      // Diagnostica 2026-07-12: Cles da solo costa Δ62' > 60, ma piazzando PRIMA Mezzolombardo
      // il corridoio arriva a Mezzolombardo e Cles diventa una diramazione da Δ49').
      const attempt = async (gOrder) => {
        const trial = days.map((d, k) => (k === di ? [] : [...d]));
        const trialDrive = new Map();   // driveMin di base per giornata (null = infattibile, NON ricalcolare)
        const moves = [];
        let totalDelta = 0, okAll = true, failWhy = "";
        // BUDGET RESIDUO (v5.118) invece del tetto piatto DISSOLVE_GROUP_DETOUR: il tetto assoluto
        // di 60' scavalcava il criterio economico gia' presente (`gain = dDrive - totalDelta >=
        // DISSOLVE_MIN_GAIN`). Diagnostica reale 2026-09-06: la giornata di Male' costa 203' di
        // guida, quindi ricollocarla puo' costarne fino a 173' restando conveniente — ma essendo UN
        // SOLO gruppo, il tetto di 60' pretendeva un guadagno di 143' invece dei 30' voluti, cioe'
        // 4,8 volte piu' severo. Ora il budget per gruppo e' quello che l'economia concede davvero,
        // meno quanto gia' speso dai gruppi precedenti; DISSOLVE_GROUP_DETOUR resta come pavimento
        // (una giornata poco costosa concede comunque i 60' storici). Il criterio economico
        // aggregato resta l'unico giudice: questo cambio non puo' accettare nulla che l'economia
        // non accetterebbe.
        for (const g of gOrder) {
          const freeZone = wholeZoneInD(g);
          const gz = zoneOf(g);
          let best = null;
          for (let j = 0; j < trial.length; j++) {
            if (j === di || !trial[j].length) continue;
            if (!freeZone && gz != null && !trial[j].some(s => zoneIdxOfStop.get(s) === gz)) continue; // zona diversa
            const seedJ = seedGroupOf(trial[j], allGroups, home, opts);
            if (directnessGG(seedJ, g, home, opts) > TAU_DISSOLVE) continue;   // altra valle
            const others = trial.filter((_, k) => k !== j && k !== di);
            let base;
            if (trialDrive.has(j)) base = trialDrive.get(j);
            else {
              const fb = await check(trial[j], others);
              base = fb.ok ? fb.driveMin : null;
              trialDrive.set(j, base);
            }
            if (base == null) continue;
            const f = await check([...trial[j], ...g], others);
            if (!f.ok) continue;
            const delta = f.driveMin - base;
            if (delta > Math.max(DISSOLVE_GROUP_DETOUR, dDrive - DISSOLVE_MIN_GAIN - totalDelta)) continue;
            // SPAREGGIO DI COERENZA (v5.120): la scelta della giornata ricevente era un puro argmin
            // di Δguida, quindi a parità sostanziale di costo poteva vincere una giornata di un'altra
            // valle. Diagnostica reale 2026-09-06: Malé (Val di Sole) finiva nella giornata della Val
            // Venosta — Silandro→Malé costa 138', nessun passo breve li unisce, e l'imbocco naturale
            // di Malé è San Michele a/A (71'). A parità di Δ entro DISSOLVE_TIE_MIN vince la giornata
            // con il DETOUR DAL CORRIDOIO minore, cioè quella sulla cui via di casa il gruppo si trova
            // davvero. È il criterio che il progetto già dichiara come definizione di "sul corridoio"
            // (vedi fillPartial), qui usato come spareggio e non come veto: non può far fallire una
            // dissoluzione, può solo indirizzarla meglio.
            const det = corridorDetourGG(seedJ, g, home, opts);
            if (!best || delta < best.delta - DISSOLVE_TIE_MIN
                || (delta <= best.delta + DISSOLVE_TIE_MIN && det < best.det)) best = { j, delta, f, det };
          }
          if (!best) { okAll = false; failWhy = `"${nameOf(g[0])}" senza giornata ricevente`; break; }
          trial[best.j] = [...trial[best.j], ...g];
          trialDrive.set(best.j, best.f.driveMin);
          totalDelta += best.delta;
          moves.push({ g, j: best.j, delta: best.delta });
        }
        return { trial, moves, totalDelta, okAll, failWhy };
      };
      const farFirst = [...dGroups].sort((a, b) => homeMinG(b, home, opts) - homeMinG(a, home, opts));
      let att = await attempt(farFirst);
      if (!att.okAll || dDrive - att.totalDelta < DISSOLVE_MIN_GAIN) {
        const att2 = await attempt([...farFirst].reverse());   // near-first
        if (att2.okAll && dDrive - att2.totalDelta >= DISSOLVE_MIN_GAIN) att = att2;
      }
      const { trial, moves, totalDelta, okAll, failWhy } = att;
      const gain = dDrive - totalDelta;
      if (okAll && gain >= DISSOLVE_MIN_GAIN) {
        if (opts.log) opts.log(`DISSOLUZIONE — giornata "${nameOf(D[0])}" (guida ${Math.round(dDrive)}') svuotata: ${moves.map(m => `"${nameOf(m.g[0])}"→[${nameOf((days[m.j] || [])[0])}] (Δ${Math.round(m.delta)}')`).join(", ")} · guida risparmiata ~${Math.round(gain)}'`);
        days = trial.filter(d => d.length);
        changed = true;
        break;   // indici cambiati: ricomincia il giro
      } else {
        const sig = D.map(nameOf).join("|");
        if (opts.log && !loggedFail.has(sig)) {
          loggedFail.add(sig);
          opts.log(`DISSOLUZIONE — giornata "${nameOf(D[0])}" (guida ${Math.round(dDrive)}') NON svuotata: ${okAll ? `guadagno ${Math.round(gain)}' < ${DISSOLVE_MIN_GAIN}'` : failWhy}`);
        }
      }
    }
  }
  return days;
}

// Un piano alle date vere, una giornata per giorno lavorativo: dalla più vicina a casa alla più lontana, come chiede
// l'utente. Con `swap`, se così un cliente si trova chiuso le giornate si scambiano di data, quel tanto che basta a trovarlo
// aperto (deciso con l'utente, v5.139): la strada resta la stessa. `wrong` conta ciò che non sta in piedi: tappe servite
// fuori orario e giornate oltre il rientro massimo. `plain`: come andrebbero le giornate senza scambi.
async function ratePlan(days, home, opts, tryDay, swap) {
  const far = new Map(days.filter(d => d.length).map(d => [d, farthest(d, home, opts)])), near = [...far.keys()].sort((a, b) => far.get(a) - far.get(b));
  const plain = await Promise.all(near.map((d, i) => tryDay(d, i)));
  let list = near, checks = plain;
  if (swap && plain.some(f => !f.ok)) {
    const table = await Promise.all(near.map(d => Promise.all(near.map((_, i) => tryDay(d, i))))); // ogni giornata in ogni data
    // Prima conta quante cose non vanno; a parità, l'ordine più simile a vicino→lontano e col minor numero di giornate spostate
    const order = assign(table.map((row, d) => row.map((f, i) =>
      (f.late.length + (f.spare < 0 ? 1 : 0)) * 1e6 + Math.abs(far.get(near[d]) - far.get(near[i])) + (d === i ? 0 : 0.01))));
    list = order.map(d => near[d]);
    checks = order.map((d, i) => table[d][i]);
  }
  const sum = count => checks.reduce((n, f) => n + count(f), 0);
  // Fra due giornate lontane uguale (entro 5 minuti) l'ordine non conta
  const swapped = list.some((d, i) => i && far.get(d) < far.get(list[i - 1]) - 5);
  return { days: list, checks, plain, swapped, wrong: sum(isWrong), closed: sum(f => f.closed.length), drive: sum(f => f.driveMin) };
}
const isWrong = f => f.late.length - f.closed.length + (f.spare < 0 ? 1 : 0);

// Assegnazione di costo minimo (metodo ungherese): dato cost[riga][colonna], dice per ogni colonna quale riga le tocca. Provare
// a scambiare due giornate per volta non basta: con le mezze giornate di chiusura a volte ne devono ruotare tre.
function assign(cost) {
  const n = cost.length, u = new Array(n + 1).fill(0), v = [...u], row = [...u], way = [...u]; // si conta da 1: 0 = libera
  for (let i = 1; i <= n; i++) {
    const least = u.map(() => Infinity), used = u.map(() => false);
    let j = 0;
    row[0] = i;
    do {
      used[j] = true;
      let step = Infinity, next = 0;
      for (let k = 1; k <= n; k++) {
        if (used[k]) continue;
        const c = cost[row[j] - 1][k - 1] - u[row[j]] - v[k];
        if (c < least[k]) { least[k] = c; way[k] = j; }
        if (least[k] < step) { step = least[k]; next = k; }
      }
      for (let k = 0; k <= n; k++) if (used[k]) { u[row[k]] += step; v[k] -= step; } else least[k] -= step;
      j = next;
    } while (row[j]);
    for (; j; j = way[j]) row[j] = row[way[j]];
  }
  return row.slice(1).map(i => i - 1);
}

// Qual è il piano migliore: quello che sta in piedi, poi con meno giornate, poi il meno costoso in minuti di guida. Un cliente
// chiuso proprio nel giorno che gli tocca vale un'ora: si evita se costa poco, altrimenti resta e viene segnalato. L'ordine
// vicino→lontano vale mezz'ora: non si cambia per risparmiare qualche minuto.
const cost = p => p.drive + p.closed * 60 + (p.swapped ? 30 : 0);
const by = size => (a, b) => a.wrong - b.wrong || size(a) - size(b) || cost(a) - cost(b);
const compare = by(p => p.days.length);
// Alla fine, fra i piani pronti, due clienti chiusi pesano come una giornata in più: per servirli ci vorrebbe comunque. Uno solo
// no: si legge accanto al nome, e lo si può spostare a mano.
const choose = by(p => p.days.length + (p.closed > 1 ? 1 : 0));

// Dalle giornate con qualcosa che non va si sposta ciò che migliora il piano: prima un gruppo intero, poi, se non basta, una
// tappa da sola; in un'altra giornata oppure in una nuova.
async function moveStops(days, allGroups, home, opts, tryDay, swap) {
  const notes = [];
  let now = await ratePlan(days, home, opts, tryDay, swap);
  for (let best = now; best; ) {
    now = best; best = null;
    for (const alone of [false, true]) {
      for (const [i, day] of now.days.entries()) {
        const f = now.checks[i];
        if (f.ok) continue;
        const wrong = f.spare < 0 ? day : day.filter(s => f.late.includes(s.uid));
        const units = alone ? wrong.map(s => [s]) : [...new Set(wrong.map(s => allGroups.find(g => g.includes(s))))].map(g => g.filter(s => day.includes(s)));
        for (const unit of units) for (const to of [...now.days, []]) { // la giornata vuota in fondo è quella nuova
          if (to === day) continue;
          const target = [...to, ...unit];
          const next = await ratePlan([...now.days.filter(d => d !== day && d !== to), day.filter(s => !unit.includes(s)), target], home, opts, tryDay, swap);
          if (isWrong(next.checks[next.days.indexOf(target)]) || compare(next, best || now) >= 0) continue;
          best = { ...next, note: `DATE — "${unit.map(nameOf).join(", ")}" non si può servire il giorno ${i + 1}: ${to.length ? "spostata" : "in una giornata nuova"} (guida ${Math.round(next.drive - now.drive)}')` };
        }
      }
      if (best) break;
    }
    if (best) notes.push(best.note);
  }
  return { ...now, notes };
}

// ULTIMA FASE: le date vere si conoscono solo a giornate fatte e messe in ordine. Se tutto torna non cambia niente. Altrimenti
// si provano due strade, e alla fine si sceglie: spostare le tappe e poi scambiare le giornate (a volte due diventano una),
// oppure scambiarle subito (di solito meno guida). Nessuna delle due, da sola, dà sempre il piano migliore.
async function fixDates(days, allGroups, home, opts, tryDay) {
  const move = (list, swap) => moveStops(list, allGroups, home, opts, tryDay, swap);
  const moved = await move(days, false), after = await move(moved.days, true);
  return [{ ...after, notes: [...moved.notes, ...after.notes] }, await move(days, true)];
}

// PIÙ PIANI, VINCE IL MIGLIORE (dalla v5.120). Quale modo di accorpare le tappe vicino a casa convenga non si può sapere
// prima: "nearest" sblocca il giro reale (da 5 giornate a 3), ma dove le valli si toccano solo passando da casa unisce
// quelle opposte. Si costruiscono tutte le varianti e si tiene la migliore secondo `compare`. Costa solo calcolo: i tempi
// di strada ci sono già tutti (buildLegTimeMatrix, e la memoria di routeBetween).
export async function buildDayClusters(stops, home, opts, tryDay) {
  // A parita' di giornate e guida vince la PRIMA di questa lista: "gate acceso" per primo perche'
  // sul giro reale, a parita' di giornate e km, distribuisce meglio le tappe fra le giornate lontane;
  // "seed" prima di "nearest" perche' e' il comportamento storico gia' validato con l'utente.
  const runs = [];
  // v5.123: terza dimensione "estremi" (zone per membro piu' vicino + fusione delle zone lontane
  // povere). Sta in CODA alla lista: a parita' di giornate e guida vince sempre il piano storico.
  // v5.139: quarta dimensione "date libere": mentre si formano, le giornate possono contare sugli scambi di data. Senza, due
  // giornate non si univano perché il giorno provvisorio era quello di chiusura di un cliente; da sola, a volte ne perde una.
  for (const anyDate of [false, true]) for (const extremes of [false, true]) for (const gate of [true, false]) for (const mode of ["seed", "nearest"]) {
    const lines = [], name = `${mode}/${gate ? "ON" : "OFF"}${extremes ? "/ESTREMI" : ""}${anyDate ? "/DATE LIBERE" : ""}`;
    const vOpts = { ...opts, nearHomeMode: mode, partialGate: gate, extremes, anyDate, log: opts.log ? (m => lines.push(m)) : undefined };
    for (const plan of await buildDayClustersOnce(stops, home, vOpts, tryDay)) runs.push({ ...plan, name, lines });
  }
  // (Fino alla v5.137 una giornata che non stava in piedi contava zero minuti di guida: il piano sbagliato sembrava il
  // migliore.)
  runs.sort(choose);
  const best = runs[0];
  if (opts.log) {
    // Una riga per ogni piano diverso, coi nomi di chi lo ha trovato: vicinato (seed, nearest) / gate di economia / …
    const plans = new Map(), told = new Set(best.lines);
    for (const r of runs) {
      const key = r.days.map(d => d.map(s => s.uid).sort()).join("|");
      if (!plans.has(key)) plans.set(key, { r, names: new Set() });
      plans.get(key).names.add(r.name);
    }
    for (const { r, names } of plans.values()) {
      opts.log(`VARIANTE ${[...names].join(", ")}: ${r.days.length} giornate (${r.days.map(d => d.length).join("/")} tappe), guida ${Math.round(r.drive)}'${r.wrong ? `, ${r.wrong} FUORI ORARIO` : ""}${r.closed ? `, ${r.closed} A SEDE CHIUSA` : ""}${r.swapped ? ", GIORNATE SCAMBIATE" : ""}${r === best ? "  <<< SCELTA" : ""}`);
    }
    // Perche' una variante ha perso? Le sue righe dicono come aveva raggruppato (ognuna una volta sola).
    for (const r of runs) for (const line of r.lines) {
      if (!/^(ZONE|DOPO RIEMPIMENTO) /.test(line) || told.has(line)) continue;
      told.add(line);
      opts.log(`   ${r.name} → ${line}`);
    }
    for (const line of [...best.lines, ...best.notes]) opts.log(line);
  }
  return best;
}

async function buildDayClustersOnce(stops, home, opts, tryDay) {
  // Una giornata alla data che avrebbe fra queste altre. Con le "date libere", se lì non va, alla prima in cui va: le date poi
  // si scambiano.
  const check = async (dayStops, others) => {
    const here = await tryDay(dayStops, placeAmong(dayStops, others, home, opts));
    for (let i = 0; opts.anyDate && !here.ok && i <= others.length; i++) { const f = await tryDay(dayStops, i); if (f.ok) return f; }
    return here;
  };
  const allGroups = await splitBigGroups(groupColocated(stops, opts), home, opts, tryDay);
  const zones = assignZones(allGroups, home, opts);
  // Ordine dei giri: dall'estremo PIÙ VICINO a casa, allontanandosi (richiesta dell'utente).
  const orderedZones = [...zones].sort((a, b) => a.seedHome - b.seedHome);
  const days = [];
  const flat = arr => arr.flat();

  if (opts.log) {
    opts.log(`ZONE (${orderedZones.length}, dal più vicino a casa): ` + orderedZones.map((z, i) =>
      `Z${i + 1}[${nameOf(z.seed[0])} ${Math.round(z.seedHome)}']={${z.members.flat().map(nameOf).join(", ")}}`).join("  ·  "));
  }

  // Costruisce le giornate da una lista di GRUPPI: seme = gruppo più LONTANO da casa, poi accresce
  // il più VICINO finché la giornata resta FATTIBILE (motore reale). Una lista troppo grande si
  // spezza in più giornate (estremo → casa). Aggiunge a `days`. Niente mescolanze: la lista è
  // già una zona/corridoio coerente (o i resti accorpati).
  const growDays = async (groupList, label, terminals = []) => {
    const unassigned = [...groupList];
    // v5.123: in una zona ESTREMI i TERMINALI (i semi delle zone fuse) entrano per primi nella
    // giornata: e' il senso della giornata "Estremi" (Male' + Canazei insieme). Senza priorita'
    // la crescita "il piu' vicino prima" prendeva Vipiteno al posto di Male' e la fusione era vana.
    const isTerminal = g => terminals.includes(g);
    let guard = 0;
    while (unassigned.length && guard++ < 5000) {
      let seedI = 0, seedD = -1;
      for (let i = 0; i < unassigned.length; i++) {
        const d = legMin(home, unassigned[i][0], opts);
        if (d > seedD) { seedD = d; seedI = i; }
      }
      const dayGroups = [unassigned.splice(seedI, 1)[0]];
      // La data è ancora provvisoria: se quel giorno il seme è chiuso si ragiona sul primo giorno in cui è aperto,
      // altrimenti la giornata non potrebbe crescere e resterebbe di una tappa sola. Le date vere le sistema fixDates.
      let dayIndex = placeAmong(dayGroups[0], days, home, opts);
      for (let k = 0; k < ANY_DAY; k++) if ((await tryDay(dayGroups[0], dayIndex + k)).ok) { dayIndex += k; break; }
      const feasible = async dayStops => (await tryDay(dayStops, dayIndex)).ok;
      if (opts.log) opts.log(`Giorno ${days.length + 1} (${label}) — seme "${nameOf(dayGroups[0][0])}" (da casa ${Math.round(seedD)}min)`);

      let added = true;
      while (added && unassigned.length) {
        added = false;
        const dayStops = flat(dayGroups);
        let best = -1, bestDist = Infinity;
        const pendingTerminals = unassigned.some(isTerminal);
        for (let i = 0; i < unassigned.length; i++) {
          if (pendingTerminals && !isTerminal(unassigned[i])) continue;
          let d = Infinity;
          for (const cs of unassigned[i]) for (const ds of dayStops) { const t = legMin(ds, cs, opts); if (t < d) d = t; }
          if (d >= bestDist - 1e-6) continue;
          const tentative = [...dayStops, ...unassigned[i]];
          if (!(await feasible(tentative))) continue;
          bestDist = d; best = i;
        }
        // nessun terminale ci sta piu': si torna alla crescita normale (i terminali restanti
        // apriranno la giornata successiva come semi, essendo i piu' lontani)
        if (best < 0 && pendingTerminals) {
          for (let i = 0; i < unassigned.length; i++) {
            if (isTerminal(unassigned[i])) continue;
            let d = Infinity;
            for (const cs of unassigned[i]) for (const ds of dayStops) { const t = legMin(ds, cs, opts); if (t < d) d = t; }
            if (d >= bestDist - 1e-6) continue;
            if (!(await feasible([...dayStops, ...unassigned[i]]))) continue;
            bestDist = d; best = i;
          }
        }
        if (best >= 0) { dayGroups.push(unassigned.splice(best, 1)[0]); added = true; }
      }

      const dayStops = flat(dayGroups);
      days.push(dayStops);

      if (opts.log) {
        opts.log(`Giorno ${days.length} chiuso: ${dayStops.length} tappe [${dayStops.map(nameOf).join(" → ")}]`);
        if (unassigned.length) {
          const ranked = unassigned.map(g => {
            let d = Infinity;
            for (const cs of g) for (const ds of dayStops) { const t = legMin(ds, cs, opts); if (t < d) d = t; }
            return { g, d };
          }).sort((a, b) => a.d - b.d).slice(0, 6);
          for (const { g, d } of ranked) {
            const f = await tryDay([...dayStops, ...g], dayIndex);
            const why = f.ok ? "VALIDA ma non aggiunta (?)"
              : `rientro ${formatTime(f.endMin)}${f.spare < 0 ? " OLTRE ORARIO" : ""}${f.late.length ? `, FUORI CHIUSURA: ${f.order.filter(s => f.late.includes(s.uid)).map(nameOf).join(", ")}` : ""}`;
            opts.log(`   ✗ "${nameOf(g[0])}" (+${Math.round(d)}min dal giorno, da casa ${Math.round(legMin(home, g[0], opts))}min): ${why}`);
          }
        }
      }
    }
  };

  // Una zona alla volta (niente mescolanze tra valli), dalla più vicina a casa alla più lontana.
  for (let zi = 0; zi < orderedZones.length; zi++) {
    await growDays(orderedZones[zi].members, `Z${zi + 1} ${nameOf(orderedZones[zi].seed[0])}`, orderedZones[zi].terminals || []);
  }

  // UNIONE PARZIALE SUL CORRIDOIO: una giornata lontana POVERA assorbe singoli gruppi "sulla via" da
  // zone adiacenti (directness ancorata al seme + anti-furto), lasciando il resto libero. Additivo:
  // se nessuna giornata è povera è un no-op (output = v5.029). Vedi docs/MULTI_GIORNO.md.
  {
    const before = days.length;
    const partial = await fillPartial(days, allGroups, home, opts, check);
    days.length = 0;
    for (const d of partial) days.push(d);
    if (opts.log && days.length !== before) {
      opts.log(`DOPO UNIONE PARZIALE (${days.length} giornate): ` +
        days.map((d, i) => `G${i + 1}[${d.map(nameOf).join(", ")}]`).join("  ·  "));
    }
  }

  // FASE DI RIEMPIMENTO: unisci le giornate adiacenti per sfruttarle appieno (dal seme più lontano,
  // assorbendo le più vicine, finché fattibile). Le valli opposte non si uniscono (gap + fattibilità).
  {
    const filled = await fillDays(days, home, opts, check);
    days.length = 0;
    for (const d of filled) days.push(d);
    if (opts.log) {
      opts.log(`DOPO RIEMPIMENTO (${days.length} giornate): ` +
        days.map((d, i) => `G${i + 1}[${d.map(nameOf).join(", ")}]`).join("  ·  "));
    }
  }

  // DISSOLUZIONE delle giornate marginali: svuota le mezze giornate residue distribuendo i loro
  // gruppi nelle altre (solo se ogni gruppo trova posto e la guida totale risparmiata è reale).
  if (days.length > 1) {
    // Mappa tappa→indice zona per la regola anti-mescolanza della dissoluzione.
    const zoneIdxOfStop = new Map();
    zones.forEach((z, zi) => { for (const g of z.members) for (const s of g) zoneIdxOfStop.set(s, zi); });
    const before = days.length;
    const dissolved = await dissolveDays(days, allGroups, home, opts, check, zoneIdxOfStop);
    days.length = 0;
    for (const d of dissolved) days.push(d);
    if (opts.log && days.length !== before) {
      opts.log(`DOPO DISSOLUZIONE (${days.length} giornate): ` +
        days.map((d, i) => `G${i + 1}[${d.map(nameOf).join(", ")}]`).join("  ·  "));
    }
  }

  // "Tappe rimaste indietro": le giornate da UNA sola tappa che NON si sono unite a nessuna (sono
  // isolate). Se ne restano ≥2 le riempio insieme in una giornata (al bisogno due); una tappa
  // davvero sola resta isolata (inevitabile). `growDays` riempie un giorno e sfora solo al bisogno.
  const singles = days.filter(d => d.length <= 1);
  if (singles.length > 1) {
    const solid = days.filter(d => d.length > 1);
    days.length = 0;
    for (const d of solid) days.push(d);
    if (opts.log) opts.log(`RESTI: ${singles.flat().length} tappe rimaste indietro, le riempio in una giornata (al bisogno due) [${singles.flat().map(nameOf).join(", ")}]`);
    await growDays(singles, "resti accorpati");
  }

  // Ordine finale delle giornate, con le date vere.
  return fixDates(days, allGroups, home, opts, tryDay);
}

// Per l'avviso sulla giornata: cliente e sede, una volta sola anche se la tappa è divisa fra mattina e pomeriggio
const labels = rows => [...new Set(rows.map(r => r.location ? `${r.customer} (${r.location})` : r.customer))];

// Perché le giornate non vanno dalla più vicina alla più lontana: chi, in quell'ordine, si sarebbe trovato chiuso
function swapNote({ swapped, plain, checks }, byUid) {
  if (!swapped) return "";
  const late = checks.flatMap(f => f.late), names = labels(plain.flatMap(f => f.late).filter(uid => !late.includes(uid)).map(uid => byUid.get(uid)));
  const list = names.length > 4 ? [...names.slice(0, 3), `altri ${names.length - 3}`] : names;
  return `Ordine delle giornate cambiato per ${list.length ? `trovare apert${list.length > 1 ? "i" : "o"} ${list.join(", ").replace(/, ([^,]*)$/, " e $1")}` : "rientrare in orario"}.`;
}

// Posizione di un indirizzo. Se Google non risponde ci si ferma, come per il giro singolo: prima diceva che la partenza
// mancava o che gli indirizzi erano sbagliati. null = indirizzo che Google non conosce.
async function locate(place) {
  if (place.lat && place.lng) return place;
  const c = await resolvePlace(place);
  if (isLocated(c)) return { ...place, lat: c.lat, lng: c.lng };
  if (c?.notFound) return null;
  throw userError(503, `Google Maps non risponde: non riesco a trovare la posizione di ${place.customer || place.fullAddress || place.address}. Riprova tra poco.`);
}
const userError = (status, message) => Object.assign(new Error(message), { status });

export async function planMultiDay(payload, settings = {}, restStops = []) {
  const from = payload.start || {}, address = from.address || from.fullAddress || "";
  if (!address) throw userError(400, "Inserisci un punto di partenza.");
  const home = await locate({ ...from, fullAddress: address });
  if (!home) throw userError(422, `Indirizzo non trovato: ${address}. Correggilo o scegli il punto sulla mappa.`);

  const startMin = parseTime(payload.startTime || settings.startTime || "08:00") ?? parseTime("08:00");
  // Il "Rientro max" scritto nel giro vince su quello predefinito delle impostazioni
  const endMin = closingMinutes(payload.departureLatest || settings.maxReturnTime || "18:30", 0) ?? parseTime("18:30");
  const baseDate = payload.scheduledDate || todayInItaly();

  const debugLog = [];
  const log = (m) => debugLog.push(m);

  const lunchMin = hasLunch(payload, settings) ? Number(payload.lunchBreakMinutes ?? settings.lunchBreakMinutes ?? 45) : 0;
  const opts = { bufferPerHour: Number(settings.driveMarkupMinPerHour ?? 10), log };
  log(`=== PIANO MULTI-GIORNO ${baseDate} ===`);
  // Elenca le FASI realmente attive invece di una versione scritta a mano: quella restava
  // indietro (diceva ancora "v5.105" alla v5.120) proprio nella riga che serve a capire se
  // il server è aggiornato. Le fasi cambiano col motore, quindi la riga non può più mentire.
  log(`MOTORE: per-zona + unione parziale + riempimento + dissoluzione + date vere + varianti a confronto`);
  log(`finestra ${formatTime(startMin)}–${formatTime(endMin)} · pranzo ${lunchMin}min`);

  // Tappe con la posizione, ognuna col suo nome interno: due voci dello stesso cliente restano due tappe.
  const noCoords = [], uids = new Set();
  const withPlace = async list => {
    const found = await Promise.all(list.map(locate));
    noCoords.push(...list.filter((_, i) => !found[i]));
    return found.filter(Boolean).map(s => {
      const uid = s.uid && !uids.has(s.uid) ? s.uid : `tappa-${uids.size + 1}`;
      uids.add(uid);
      return { ...s, uid };
    });
  };
  // La giornata `i` del piano come giro singolo, con le tappe in quest'ordine
  const dayRequest = (stops, i) => ({ ...payload, id: null, stops, scheduledDate: addWorkdaysISO(baseDate, i), start: home,
    end: { sameAsStart: true }, manualOrder: true, lockOrder: true, departureLatest: formatTime(endMin) });

  // Modalità manuale: l'utente ha riorganizzato le giornate sullo schermo. Rispettiamo
  // l'assegnazione e l'ordine forniti (niente clustering, ordine bloccato per giornata).
  const manualMode = Array.isArray(payload.manualDays) && payload.manualDays.length > 0;
  let ordered = [], orderNote = ""; // le giornate, con le tappe nell'ordine di visita; perché non vanno da vicino a lontano
  if (manualMode) {
    // "Falla per prima" vale finché è la prima: spostata a mano più avanti, tornava sempre in testa.
    for (const list of payload.manualDays) ordered.push((await withPlace(list || [])).map((s, k) => (k ? { ...s, fixedFirst: false } : s)));
    ordered = ordered.filter(d => d.length);
  } else {
    if (!payload.stops?.length) throw userError(400, "Aggiungi almeno una tappa.");
    const withCoords = await withPlace(payload.stops);
    // Matrice dei tempi di guida reali su strada (casa + tappe): essenziale in montagna,
    // dove la linea d'aria raggrupperebbe male. Calcolata una volta e usata dal clustering.
    try {
      const mtx = await buildLegTimeMatrix(home, withCoords);
      opts.distMin = mtx.distMin;
      const pct = mtx.totalPairs ? Math.round(mtx.realPairs / mtx.totalPairs * 100) : 0;
      log(`MATRICE tempi reali: ${mtx.realPairs}/${mtx.totalPairs} coppie (${pct}%)` +
        (pct < 90 ? ` — ATTENZIONE: ${100 - pct}% in linea d'aria (Google non ha risposto): raggruppamenti meno precisi` : ""));
    } catch (e) { opts.distMin = null; log(`MATRICE tempi reali: ERRORE (${e.message}) → tutto in linea d'aria`); }

    // GEOMETRIA reale (per diagnosticare i corridoi senza ricalcolarli): tempo-strada da casa a
    // ogni paese (estremi → vicini) e, per ogni paese, il vicino più prossimo su strada.
    const byHome = withCoords.map(s => ({ s, h: legMin(home, s, opts) })).sort((a, b) => b.h - a.h);
    log(`GEOMETRIA da casa (lontano→vicino): ${byHome.map(({ s, h }) => `${nameOf(s)} ${Math.round(h)}'`).join(", ")}`);
    const nnLines = withCoords.map(s => {
      let nn = null, nd = Infinity;
      for (const o of withCoords) { if (o === s) continue; const t = legMin(s, o, opts); if (t < nd) { nd = t; nn = o; } }
      return `${nameOf(s)}→${nn ? nameOf(nn) : "?"} ${Math.round(nd)}'`;
    });
    log(`VICINI più prossimi su strada: ${nnLines.join(", ")}`);

    // Come andrebbe davvero una giornata con queste tappe in quel giorno: motore del giro singolo, orari e pause compresi.
    // Gli stessi gruppi tornano molte volte fra una prova e l'altra, e per gli orari conta solo il giorno della settimana.
    const place = new Map(withCoords.map((s, i) => [s, i])), byUid = new Map(withCoords.map(s => [s.uid, s])), seen = new Map(), alone = new Map();
    const realDay = (stops, i) => {
      const list = [...stops].sort((a, b) => place.get(a) - place.get(b));
      const key = `${weekdayOf(addWorkdaysISO(baseDate, i))}|${list.map(s => place.get(s))}`;
      if (!seen.has(key)) seen.set(key, bestOrder(list, home, opts, async (order, insertStopUids = []) => {
        const t = await evaluateDayTiming({ ...dayRequest(order, i), insertStopUids }, settings, restStops);
        return { ...t, order: t.order.map(uid => byUid.get(uid)), ok: t.endMin <= endMin && !t.late.length };
      }));
      return seen.get(key);
    };
    // Una tappa che non si può servire nemmeno da sola (aperta solo il sabato, o con un lavoro più lungo del suo orario) o
    // che da sola fa già rientrare tardi (un appuntamento lontano a fine giornata) resta segnalata, ma non impedisce di
    // riempire la giornata in cui finisce: basta che lì non vada peggio che da sola, nel giorno migliore per lei.
    const trouble = (f, uid) => f.shut.includes(uid) ? 2 : f.late.includes(uid) ? 1 : 0; // trova chiuso, finisce tardi, va bene
    const atBest = uid => {
      if (!alone.has(uid)) alone.set(uid, Promise.all(Array.from({ length: ANY_DAY }, async (_, i) => {
        const f = await realDay([byUid.get(uid)], i);
        return { trouble: trouble(f, uid), endMin: f.endMin };
      })).then(all => all.sort((a, b) => a.trouble - b.trouble || a.endMin - b.endMin)[0]));
      return alone.get(uid);
    };
    const tryDay = async (stops, i) => {
      const f = await realDay(stops, i), best = new Map(await Promise.all(stops.map(async s => [s.uid, await atBest(s.uid)])));
      const late = f.late.filter(uid => trouble(f, uid) > best.get(uid).trouble);
      const spare = Math.max(endMin, ...[...best.values()].map(b => b.endMin)) - f.endMin; // minuti che avanzano prima del rientro massimo
      return { ...f, late, closed: f.closed.filter(uid => late.includes(uid)), spare, ok: spare >= 0 && !late.length };
    };
    if (withCoords.length) {
      const best = await buildDayClusters(withCoords, home, opts, tryDay);
      ordered = best.checks.map(f => f.order);
      orderNote = swapNote(best, byUid);
      if (orderNote) log(orderNote);
    }
  }
  if (!ordered.length) throw userError(422, "Nessuna tappa ha un indirizzo che Google conosce: correggili o scegli i punti sulla mappa.");
  const days = [];
  for (const [i, orderedStops] of ordered.entries()) {
    const request = dayRequest(orderedStops, i), dayDate = request.scheduledDate;
    const plan = await planRoute(request, settings, restStops);
    const dayEndMin = endMinutes(plan.summary), overBudget = dayEndMin > endMin;
    // Diagnostica: tappe servite fuori orario (warning di chiusura dal planner reale).
    const realRows = (plan.rows || []).filter(r => !r.type);
    const late = realRows.filter(offHours);
    log(`Giorno ${i + 1} (${dayDate}): ${orderedStops.length} tappe [${orderedStops.map(nameOf).join(" → ")}], ${plan.summary?.dayStart}–${plan.summary?.dayEnd}, ${Number(plan.summary?.totalKm || 0).toFixed(0)}km` +
      `${overBudget ? " · OLTRE ORARIO" : ""}${late.length ? ` · FUORI CHIUSURA: ${[...new Set(late.map(nameOf))].join(", ")}` : ""}`);
    // Margine/attese/pranzo: distingue "giornata corta perché i clienti chiudono presto" da buchi.
    const waitMin = realRows.reduce((s, r) => s + (Number(r.waitMinutes) || 0), 0);
    const lunchRow = (plan.rows || []).find(r => r.type === "lunch");
    log(`  → margine fino a max ${endMin - dayEndMin}min, attesa totale ${Math.round(waitMin)}min` +
      `${lunchRow ? `, pranzo ~${lunchRow.arrivalTime || lunchRow.serviceStartTime || "?"}` : ", nessun pranzo inserito"}`);
    // Diagnostica timing 1ª tappa: spiega le partenze "tardi" (es. San Candido alle 9:50).
    const f = realRows[0];
    if (f) {
      const backCalc = f.targetArrivalTime ? `arrivo target ${f.targetArrivalTime}` : "NESSUN calcolo a ritroso (parte all'orario fisso)";
      log(`  → 1ª tappa "${nameOf(f)}": orari [${f.openingHours || "Non indicato"}], arrivo ${f.arrivalTime}, ${backCalc}`);
    }
    days.push({
      dayNumber: i + 1,
      scheduledDate: dayDate,
      stopCount: orderedStops.length,
      stops: orderedStops,
      overBudget,
      late: late.map(r => r.stopUid), // tappe servite fuori orario, o a sede chiusa: nell'app si legge il perché accanto a ognuna
      lateStops: labels(late), // coi nomi, per chi ha ancora aperta l'app fino alla v5.137
      plan,
    });
  }

  const totalKm = days.reduce((s, d) => s + (Number(d.plan.summary?.totalKm) || 0), 0);
  const totalDriveMinutes = days.reduce((s, d) => s + (Number(d.plan.summary?.totalDriveMinutes) || 0), 0);
  const totalWorkMinutes = days.reduce((s, d) => s + (Number(d.plan.summary?.totalWorkMinutes) || 0), 0);

  return {
    multiDay: true,
    generatedAt: new Date().toISOString(),
    baseDate,
    home,
    summary: {
      totalDays: days.length,
      totalKm: Number(totalKm.toFixed(1)),
      totalDriveMinutes,
      totalWorkMinutes,
      totalStops: ordered.flat().length,
      window: `${formatTime(startMin)}–${formatTime(endMin)}`,
      unassignedNoCoords: noCoords.map(s => s.customer || s.label || s.fullAddress || "tappa senza indirizzo"),
    },
    dates: Array.from({ length: ordered.flat().length }, (_, i) => addWorkdaysISO(baseDate, i)), // le prossime giornate possibili
    orderNote,
    unassigned: noCoords, // intere: salvando o ricalcolando il piano non devono sparire
    days,
    debug: debugLog,
  };
}
