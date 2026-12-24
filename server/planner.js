import { routeBetween, resolvePlace } from "./googleMapsService.js";

function haversineKm(a, b) {
  const R = 6371, toRad = d => d * Math.PI / 180;
  const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(h));
}

const MAX_EXACT_STOPS = 7;

export function parseTime(value) {
  if (!value) return null;
  const match = String(value).match(/(\d{1,2})[:.](\d{2})|^(\d{1,2})$/);
  if (!match) return null;
  const hours = Number(match[1] ?? match[3]);
  const minutes = Number(match[2] ?? 0);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function formatTime(totalMinutes) {
  if (totalMinutes === null || totalMinutes === undefined || Number.isNaN(totalMinutes)) return "";
  const minutes = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = String(Math.floor(minutes / 60)).padStart(2, "0");
  const m = String(minutes % 60).padStart(2, "0");
  return `${h}:${m}`;
}

function minutesToHours(minutes) {
  return Math.round((minutes / 60) * 100) / 100;
}

function addDriveBuffer(baseMinutes, markupMinPerHour = 10) {
  const minutes = Number(baseMinutes || 0);
  return Math.max(1, Math.ceil(minutes + (minutes / 60) * markupMinPerHour));
}

// Recapiti della tappa. Una tappa provvisoria o di un giro ricevuto non ha un contatto in archivio
// da cui rileggerli: se non viaggiano con lei, al primo ricalcolo si perdono.
const contactOf = (stop) => ({
  phone: stop.phone || "", phoneType: stop.phoneType || "", phoneName: stop.phoneName || "",
  phone2: stop.phone2 || "", phone2Type: stop.phone2Type || "", phone2Name: stop.phone2Name || "",
  phonePreferred: stop.phonePreferred || "", email: stop.email || ""
});

function normalizeStop(stop, index, dayOfWeek = null) {
  // Resolve day-specific hours from weeklyHours when available
  let openMorning = stop.openMorning || "";
  let closeMorning = stop.closeMorning || "";
  let openAfternoon = stop.openAfternoon || "";
  let closeAfternoon = stop.closeAfternoon || "";
  let continuous = false;
  let closedToday = false;

  const wh = stop.weeklyHours;
  if (wh && dayOfWeek !== null) {
    const day = wh[String(dayOfWeek)] || wh[dayOfWeek];
    if (day) {
      closedToday = !!day.closed;
      continuous = !!day.continuous;
      openMorning = day.openMorning || "";
      closeMorning = continuous ? "" : (day.closeMorning || "");
      openAfternoon = continuous ? "" : (day.openAfternoon || "");
      closeAfternoon = day.closeAfternoon || day.closeMorning || "";
    }
  }

  return {
    uid: stop.uid || stop.stopUid || `stop-${index}`,
    id: stop.id ?? stop.addressId ?? `new-${index}`,
    addressId: stop.addressId ?? stop.id ?? null,
    customer: stop.customer || stop.label || `Tappa ${index + 1}`,
    location: stop.location || "",
    fullAddress: stop.fullAddress || stop.address || "",
    notes: stop.notes || "",
    ...contactOf(stop),
    durationMinutes: Number(stop.durationMinutes || stop.defaultDuration || 45),
    openMorning,
    closeMorning,
    openAfternoon,
    closeAfternoon,
    continuous,
    closedToday,
    weeklyHours: wh || null,
    lat: stop.lat ?? null,
    lng: stop.lng ?? null,
    ignoreHours: stop.ignoreHours === true,
    fixedFirst: stop.fixedFirst === true,
    timeFrom: stop.timeFrom || "",
    timeTo: stop.timeTo || "",
    timeWindowMode: stop.timeWindowMode || "available",
    breakOrigin: stop.breakOrigin || null,
    userPicked: stop.userPicked === true
  };
}

const DAY_END = 24 * 60;

// Un pezzo di intervento più corto di così non vale la pena: non si spezza per farlo.
const SHORT_SLICE = 15;
// Sforamento della chiusura che un cliente di solito tollera.
const CLOSE_TOLERANCE = 10;

// Orario di chiusura in minuti. Le chiusure a mezzanotte ("00:00") o a notte fonda valgono
// "fine giornata": prima davano una finestra rovesciata, scartata in silenzio, e un locale
// aperto fino a mezzanotte risultava "orari non indicati".
export function closingMinutes(value, start) {
  const end = parseTime(value);
  if (end === null) return null;
  return start !== null && end <= start && end <= 5 * 60 ? DAY_END : end;
}

// Finestre di apertura della sede nel giorno del giro (senza i vincoli messi dall'utente).
function openingWindows(stop) {
  if (stop.closedToday) return [];
  const windows = [];

  if (stop.continuous) {
    // Single unbroken window: openMorning → closeAfternoon
    const start = parseTime(stop.openMorning);
    const end = closingMinutes(stop.closeAfternoon, start);
    if (start !== null && end !== null && end > start) {
      windows.push({ label: "Orario continuato", start, end });
    }
    return windows;
  }

  const morningStart = parseTime(stop.openMorning);
  const morningEnd = closingMinutes(stop.closeMorning, morningStart);
  const afternoonStart = parseTime(stop.openAfternoon);
  const afternoonEnd = closingMinutes(stop.closeAfternoon, afternoonStart);

  if (morningStart !== null && morningEnd !== null && morningEnd > morningStart) {
    windows.push({ label: "Mattina", start: morningStart, end: morningEnd });
  }
  if (afternoonStart !== null && afternoonEnd !== null && afternoonEnd > afternoonStart) {
    windows.push({ label: "Pomeriggio", start: afternoonStart, end: afternoonEnd });
  }
  return windows.sort((a, b) => a.start - b.start);
}

// Vincolo orario scelto dall'utente sulla tappa ("Dalle" / "Alle"): può averne messo anche
// uno solo dei due. null = nessun vincolo valido.
function userLimits(stop) {
  const from = parseTime(stop.timeFrom);
  const to = parseTime(stop.timeTo);
  if (from === null && to === null) return null;
  if (from !== null && to !== null && to <= from) return null;
  return { from, to, both: from !== null && to !== null };
}

// Appuntamento a orario fisso. Con un solo orario l'altro si ricava dalla durata.
function fixedWindowOf(stop) {
  if (stop.timeWindowMode !== "fixed") return null;
  const lim = userLimits(stop);
  if (!lim) return null;
  if (lim.both) return { start: lim.from, end: lim.to };
  const start = lim.from ?? Math.max(0, lim.to - stop.durationMinutes);
  return { start, end: start + stop.durationMinutes, fromDuration: true };
}

// Applica il vincolo dell'utente alle finestre di apertura:
// - due orari → sostituiscono gli orari della sede (scelta esplicita);
// - uno solo → restringe gli orari della sede ("Dalle 11" non cancella la chiusura delle 18);
//   se la sede non ha orari (o non ne resta nessuno) vale da solo.
export function limitWindows(stop, hours) {
  const lim = userLimits(stop);
  if (!lim) return hours;
  const label = "Disponibilità";
  if (lim.both) return [{ label, start: lim.from, end: lim.to, userFrom: true, userTo: true }];
  const clipped = (stop.ignoreHours ? [] : hours)
    .map((w) => ({
      ...w,
      start: lim.from !== null ? Math.max(w.start, lim.from) : w.start,
      end: lim.to !== null ? Math.min(w.end, lim.to) : w.end,
      userFrom: lim.from !== null && lim.from > w.start,
      userTo: lim.to !== null && lim.to < w.end
    }))
    .filter((w) => w.end > w.start);
  if (clipped.length) return clipped;
  return lim.from !== null
    ? [{ label, start: lim.from, end: DAY_END, userFrom: true }]
    : [{ label, start: 0, end: lim.to, userTo: true }];
}

function getWindows(stop) {
  const fixed = fixedWindowOf(stop);
  if (fixed) return [{ label: "Orario fisso", ...fixed, userFrom: true, userTo: true }];
  return limitWindows(stop, openingWindows(stop));
}

// Prima apertura utile per "arriva prima dell'apertura". Un locale aperto dalla mezzanotte
// (24 ore) o un semplice "entro le" non hanno un'apertura da anticipare.
function firstOpening(stop) {
  const start = getWindows(stop)[0]?.start ?? null;
  return start === 0 ? null : start;
}

function openingLabel(stop) {
  if (stop.closedToday) return "Chiuso";
  const parts = [];
  if (stop.continuous) {
    if (stop.openMorning === "00:00" && ["00:00", "23:59"].includes(stop.closeAfternoon)) parts.push("Aperto 24 ore");
    else if (stop.openMorning && stop.closeAfternoon) parts.push(`${stop.openMorning}-${stop.closeAfternoon} (continuato)`);
  } else {
    if (stop.openMorning && stop.closeMorning) parts.push(`${stop.openMorning}-${stop.closeMorning}`);
    if (stop.openAfternoon && stop.closeAfternoon) parts.push(`${stop.openAfternoon}-${stop.closeAfternoon}`);
  }
  return parts.join(" / ") || "Non indicato";
}

function scheduleStop(arrival, stop, opts = {}) {
  const { lunchEnabled = false, lunchOpen = null, lunchDuration = 45, lunchClose = null } = opts;
  // Fixed time window set by user (timeFrom/timeTo): overrides all opening hours
  const fixed = fixedWindowOf(stop);
  if (fixed) {
    // Lavoro DEVE iniziare a wStart e finire a wEnd — durata implicita
    const { start: wStart, end: wEnd } = fixed;
    if (arrival > wStart) {
      // In ritardo sull'appuntamento: il lavoro inizia quando si arriva davvero e dura quanto
      // previsto. Prima la tappa restava segnata all'orario fisso (anche se si arrivava dopo),
      // senza alcun avviso, e le tappe successive partivano da un orario impossibile.
      return {
        split: false, serviceStart: arrival, serviceEnd: arrival + (wEnd - wStart), waitMinutes: 0,
        warnings: [{ msg: arrival > wEnd ? "arrivo dopo la finestra fissa impostata" : "arrivo dopo l'orario fisso impostato", level: "error" }],
        effectiveDuration: wEnd - wStart, fixedWindow: true
      };
    }
    const waitMinutes = wStart - arrival;

    // Lunch split: if the fixed window spans the lunch break (con un solo orario indicato la
    // fine dipende dalla durata: il lavoro non va accorciato per farci stare il pranzo)
    if (!fixed.fromDuration && lunchEnabled && lunchOpen !== null && wStart < lunchOpen && wEnd > lunchOpen + lunchDuration) {
      const morningWork = lunchOpen - wStart;
      const afternoonWork = wEnd - (lunchOpen + lunchDuration);
      return {
        split: true,
        morningStart: wStart, morningEnd: lunchOpen, morningWork,
        afternoonStart: lunchOpen + lunchDuration, afternoonEnd: wEnd, afternoonWork,
        waitMinutes, warnings: [],
        effectiveDuration: morningWork + afternoonWork,
        fixedWindow: true, lunchIncluded: true
      };
    }

    return {
      split: false, serviceStart: wStart, serviceEnd: wEnd, waitMinutes, warnings: [],
      effectiveDuration: wEnd - wStart, fixedWindow: true
    };
  }

  const limits = userLimits(stop);
  if (limits?.both) {
    // Disponibilità: lavoro dura durationMinutes, può iniziare in qualsiasi momento in [from, to]
    const warnings = [];
    const serviceStart = Math.max(arrival, limits.from);
    const waitMinutes = Math.max(0, serviceStart - arrival);
    const serviceEnd = serviceStart + stop.durationMinutes;
    if (arrival > limits.to) warnings.push({ msg: "arrivo dopo la finestra di disponibilità", level: "error" });
    else if (arrival < limits.from) warnings.push({ msg: "arrivo prima della finestra disponibile", level: "info" });
    if (arrival <= limits.to && serviceEnd > limits.to) warnings.push({ msg: "intervento oltre la finestra di disponibilità", level: "warn" });
    return { split: false, serviceStart, serviceEnd, waitMinutes, warnings };
  }

  // ignoreHours: work starts at arrival regardless of opening hours
  if (stop.ignoreHours && !limits) {
    return { split: false, serviceStart: arrival, serviceEnd: arrival + stop.durationMinutes, waitMinutes: 0, warnings: [] };
  }

  const windows = getWindows(stop);
  const warnings = [];

  if (stop.closedToday && !stop.ignoreHours) {
    const serviceStart = Math.max(arrival, limits?.from ?? arrival);
    return { split: false, serviceStart, serviceEnd: serviceStart + stop.durationMinutes, waitMinutes: serviceStart - arrival,
      warnings: [{ msg: "sede chiusa in questo giorno", level: "error" }] };
  }

  if (windows.length === 0) {
    return { split: false, serviceStart: arrival, serviceEnd: arrival + stop.durationMinutes, waitMinutes: 0,
      warnings: [{ msg: "orari non indicati", level: "info" }] };
  }

  let overflowStart = null; // primo inizio possibile se l'intervento non entra in nessuna finestra
  for (let wi = 0; wi < windows.length; wi++) {
    const win = windows[wi];
    // "<" e non "<=": chi arriva esattamente alla chiusura va alla finestra successiva.
    if (arrival < win.end) {
      const serviceStart = Math.max(arrival, win.start);
      const waitMinutes = Math.max(0, serviceStart - arrival);
      if (arrival < win.start) {
        warnings.push(win.userFrom
          ? { msg: "arrivo prima dell'orario richiesto", level: "info" }
          : { msg: "arrivo prima dell'apertura", level: "warn" });
      }

      if (serviceStart + stop.durationMinutes <= win.end) {
        return { split: false, serviceStart, serviceEnd: serviceStart + stop.durationMinutes, waitMinutes, warnings };
      }

      // Work overflows this window — try split across next window
      let nextWin = windows[wi + 1];
      // If no explicit next window but lunch is enabled, infer afternoon start after lunch
      if (!nextWin && !win.userTo && lunchEnabled && lunchOpen !== null && win.end <= (lunchClose ?? lunchOpen + lunchDuration)) {
        const inferredAfternoonStart = lunchClose ?? lunchOpen + lunchDuration;
        nextWin = { start: inferredAfternoonStart, end: inferredAfternoonStart + 240, inferred: true };
      }
      if (nextWin && serviceStart < win.end) {
        const morningWork = win.end - serviceStart;
        const afternoonWork = stop.durationMinutes - morningWork;
        const splitFits = afternoonWork > 0 && nextWin.start + afternoonWork <= nextWin.end;
        const afternoonOnlyFits = nextWin.start + stop.durationMinutes <= nextWin.end;
        const buildSplit = () => ({
          split: true,
          morningStart: serviceStart,
          morningEnd: win.end,
          morningWork,
          afternoonStart: nextWin.start,
          afternoonEnd: nextWin.start + afternoonWork,
          afternoonWork,
          waitMinutes,
          warnings
        });
        // Substantial morning slice that fits across both windows → split.
        if (morningWork >= 45 && splitFits) return buildSplit();
        // Thin morning slice but the whole job fits after the closure → do it all there
        // (avoids leaving a useless sliver in the morning).
        if (afternoonOnlyFits) {
          return { split: false, serviceStart: nextWin.start, serviceEnd: nextWin.start + stop.durationMinutes,
            waitMinutes: nextWin.start - arrival, warnings: [...warnings, { msg: "intervento spostato al pomeriggio", level: "info" }] };
        }
        // The afternoon alone can't hold the whole job → split anyway, even with a thin
        // morning slice: it's the only way to respect the closing hours, and the closure
        // gap then becomes the natural lunch break.
        if (splitFits) return buildSplit();
      }

      overflowStart ??= serviceStart;
      warnings.push(win.userTo
        ? { msg: "intervento oltre l'orario massimo richiesto", level: "error" }
        : { msg: `intervento oltre chiusura ${win.label.toLowerCase()}`, level: "error" });
    }
  }

  // Troppo lungo per qualunque finestra: si comincia appena possibile (mai prima dell'apertura)
  // e resta l'avviso che si sfora la chiusura.
  if (overflowStart !== null) {
    return { split: false, serviceStart: overflowStart, serviceEnd: overflowStart + stop.durationMinutes,
      waitMinutes: overflowStart - arrival, warnings };
  }

  // Safety net: arrival falls in a gap between two windows (e.g. lunch closure after timeShift)
  for (let i = 0; i < windows.length - 1; i++) {
    const curr = windows[i];
    const next = windows[i + 1];
    if (arrival > curr.end && arrival < next.start) {
      const waitMin = next.start - arrival;
      warnings.push({ msg: "arrivo durante chiusura — spostato all'apertura pomeridiana", level: "info" });
      if (next.start + stop.durationMinutes <= next.end) {
        return { split: false, serviceStart: next.start, serviceEnd: next.start + stop.durationMinutes, waitMinutes: waitMin, warnings };
      }
      // Overflows next window too — schedule from next.start anyway with overflow warning
      warnings.push({ msg: "intervento supera la chiusura pomeridiana", level: "warn" });
      return { split: false, serviceStart: next.start, serviceEnd: next.start + stop.durationMinutes, waitMinutes: waitMin, warnings };
    }
  }

  return { split: false, serviceStart: arrival, serviceEnd: arrival + stop.durationMinutes, waitMinutes: 0,
    warnings: [...warnings, windows.at(-1)?.userTo
      ? { msg: "arrivo dopo l'orario massimo richiesto", level: "error" }
      : { msg: "arrivo dopo l'orario di chiusura", level: "error" }] };
}

function permute(items) {
  if (items.length <= 1) return [items];
  const result = [];
  for (let index = 0; index < items.length; index += 1) {
    const current = items[index];
    const rest = [...items.slice(0, index), ...items.slice(index + 1)];
    for (const tail of permute(rest)) result.push([current, ...tail]);
  }
  return result;
}

// Oltre le 7 tappe non si possono provare tutti gli ordini: si parte da quello "vai sempre alla più
// vicina" e lo si migliora spostando una tappa alla volta, o percorrendo un tratto al contrario,
// finché scende il punteggio REALE del giro (guida, attese, sedi chiuse). Prima ci si fermava al
// primo passo, che lascia le tappe scomode in fondo e fa tornare indietro.
const IMPROVE_BUDGET_MS = 1500;

function improveOrder(order, scoreOf) {
  let best = order, bestScore = scoreOf(order);
  const deadline = Date.now() + IMPROVE_BUDGET_MS;
  const attempt = (candidate) => {
    const score = scoreOf(candidate);
    if (score >= bestScore - 0.01) return false;
    best = candidate; bestScore = score;
    return true;
  };
  for (let improved = true; improved && Date.now() < deadline;) {
    improved = false;
    for (let from = 0; from < best.length; from += 1) {
      for (let to = 0; to < best.length; to += 1) {
        if (from === to) continue;
        const moved = best.filter((_, i) => i !== from);
        moved.splice(to, 0, best[from]);
        if (attempt(moved)) improved = true;
        if (to > from && attempt([...best.slice(0, from), ...best.slice(from, to + 1).reverse(), ...best.slice(to + 1)])) improved = true;
      }
    }
  }
  return best;
}

// Inserisce le tappe nuove in un ordine già deciso, ognuna nel punto dove costa meno.
function insertStops(order, added, scoreOf) {
  return added.reduce((current, stop) => {
    let best = null, bestScore = Infinity;
    for (let at = 0; at <= current.length; at += 1) {
      const candidate = [...current.slice(0, at), stop, ...current.slice(at)];
      const score = scoreOf(candidate);
      if (score < bestScore) { best = candidate; bestScore = score; }
    }
    return best;
  }, order);
}

async function buildLegMatrix(nodes, driveMarkupMinPerHour = 10) {
  const matrix = new Map();
  const pairs = [];
  for (let from = 0; from < nodes.length; from += 1) {
    for (let to = 0; to < nodes.length; to += 1) {
      if (from === to) continue;
      pairs.push({ from, to });
    }
  }

  const concurrency = Number(process.env.ROUTE_MATRIX_CONCURRENCY || 8);
  let cursor = 0;
  async function worker() {
    while (cursor < pairs.length) {
      const pair = pairs[cursor];
      cursor += 1;
      const leg = await routeBetween(nodes[pair.from], nodes[pair.to]);
      const adjustedDriveMinutes = addDriveBuffer(leg.driveMinutes, driveMarkupMinPerHour);
      matrix.set(`${pair.from}:${pair.to}`, {
        ...leg,
        baseDriveMinutes: leg.driveMinutes,
        driveBufferMinutes: adjustedDriveMinutes - leg.driveMinutes,
        driveMinutes: adjustedDriveMinutes
      });
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, pairs.length) }, () => worker())
  );
  return matrix;
}

function readLeg(matrix, from, to) {
  return matrix.get(`${from}:${to}`) || { km: 0, driveMinutes: 0, source: "none" };
}

const MAX_RETURN_MSG = "rientro oltre l'orario massimo";

function evaluateOrder(order, context) {
  const { nodes, matrix, startMinutes, firstArrivalRequired, rates, timingMode, arrivalLeadMinutes, maxReturnMinutes,
          lunchEnabled = false, lunchOpen = null, lunchClose = null, lunchDuration = 45 } = context;
  const lunchOpts = { lunchEnabled, lunchOpen, lunchClose, lunchDuration };
  const rows = [];
  let currentNodeIndex = 0;
  let currentTime = startMinutes;
  let dayStart = startMinutes;
  let totalKm = 0;
  let totalDriveMinutes = 0;
  let totalWorkMinutes = 0;
  let totalWaitMinutes = 0;
  const allWarnings = [];

  let targetArrival = firstArrivalRequired;
  if ((timingMode === "first_open_minus" || timingMode === "first_open") && order.length > 0) {
    const firstWindowStart = firstOpening(order[0]);
    if (firstWindowStart !== null) {
      targetArrival = timingMode === "first_open_minus"
        ? firstWindowStart - arrivalLeadMinutes
        : firstWindowStart;
    }
  }
  // If the first stop has a user-defined fixed time window, back-calculate departure to arrive at wStart
  if (targetArrival === null && timingMode !== "depart_at" && order.length > 0) {
    const fixedFirstWindow = fixedWindowOf(order[0]);
    if (fixedFirstWindow) targetArrival = fixedFirstWindow.start;
  }

  if (timingMode !== "depart_at" && targetArrival !== null && order.length > 0) {
    const firstNodeIndex = order[0].nodeIndex;
    const firstLeg = readLeg(matrix, 0, firstNodeIndex);
    // Use buffered driveMinutes so departure accounts for traffic markup
    // and arrival lands exactly at targetArrival
    currentTime = targetArrival - (firstLeg.driveMinutes ?? firstLeg.baseDriveMinutes);
    dayStart = currentTime;
  }
  if (currentTime === null) {
    currentTime = parseTime("07:30");
    dayStart = currentTime;
  }

  for (let index = 0; index < order.length; index += 1) {
    const stop = order[index];
    const leg = readLeg(matrix, currentNodeIndex, stop.nodeIndex);
    const departure = currentTime;
    const arrival = departure + leg.driveMinutes;
    const warnings = [];

    if (index === 0 && targetArrival !== null) {
      if (arrival < targetArrival) warnings.push({ msg: "arrivo prima dell'orario target", level: "warn" });
      if (arrival > targetArrival) warnings.push({ msg: "arrivo dopo l'orario target", level: "warn" });
    }

    const scheduled = scheduleStop(
      index === 0 && targetArrival !== null ? Math.max(arrival, targetArrival) : arrival,
      stop,
      lunchOpts
    );
    // Deduplicate by msg
    const seen = new Set();
    let rowWarnings = [...warnings, ...scheduled.warnings].filter(w => {
      const key = w.msg || w;
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });
    if (index === 0 && timingMode === "first_open_minus") {
      rowWarnings = rowWarnings.filter((w) => (w.msg || w) !== "arrivo prima dell'apertura");
    }

    const baseRow = {
      stopNumber: index + 1,
      stopUid: stop.uid,
      addressId: stop.addressId,
      customer: stop.customer,
      location: stop.location,
      address: stop.fullAddress,
      lat: stop.lat,
      lng: stop.lng,
      notes: stop.notes,
      ...contactOf(stop),
      openMorning: stop.openMorning,
      closeMorning: stop.closeMorning,
      openAfternoon: stop.openAfternoon,
      closeAfternoon: stop.closeAfternoon,
      continuous: stop.continuous || false,
      closedToday: stop.closedToday || false,
      weeklyHours: stop.weeklyHours || null,
      openingHours: openingLabel(stop),
      timeFrom: stop.timeFrom || null,
      timeTo: stop.timeTo || null,
      timeWindowMode: stop.timeWindowMode || null,
      fixedFirst: stop.fixedFirst || false,
      ignoreHours: stop.ignoreHours || false,
      breakOrigin: stop.breakOrigin || null,
      userPicked: stop.userPicked || false,
      departureTime: formatTime(departure),
      driveMinutes: leg.driveMinutes,
      baseDriveMinutes: leg.baseDriveMinutes ?? leg.driveMinutes,
      driveBufferMinutes: leg.driveBufferMinutes ?? 0,
      km: Number(leg.km.toFixed(1)),
      arrivalTime: formatTime(arrival),
      targetArrivalTime: index === 0 && targetArrival !== null ? formatTime(targetArrival) : "",
      legSource: leg.source
    };

    if (scheduled.split) {
      const fwProps = scheduled.fixedWindow ? { fixedWindow: true, lunchIncluded: !!scheduled.lunchIncluded } : {};
      rows.push({ ...baseRow, ...fwProps, stopPart: "morning", serviceStartTime: formatTime(scheduled.morningStart), durationMinutes: scheduled.morningWork, serviceEndTime: formatTime(scheduled.morningEnd), warnings: rowWarnings });
      rows.push({ ...baseRow, ...fwProps, stopPart: "afternoon", departureTime: formatTime(scheduled.morningEnd), driveMinutes: 0, baseDriveMinutes: 0, driveBufferMinutes: 0, km: 0, arrivalTime: formatTime(scheduled.afternoonStart), serviceStartTime: formatTime(scheduled.afternoonStart), durationMinutes: scheduled.afternoonWork, serviceEndTime: formatTime(scheduled.afternoonEnd), warnings: [], targetArrivalTime: "" });
      totalWaitMinutes += scheduled.waitMinutes;
      if (!scheduled.lunchIncluded) {
        totalWaitMinutes += (scheduled.afternoonStart - scheduled.morningEnd);
      }
      currentTime = scheduled.afternoonEnd;
    } else {
      const effDur = scheduled.effectiveDuration ?? stop.durationMinutes;
      const fwProps = scheduled.fixedWindow ? { fixedWindow: true } : {};
      rows.push({ ...baseRow, ...fwProps, serviceStartTime: formatTime(scheduled.serviceStart), durationMinutes: effDur, serviceEndTime: formatTime(scheduled.serviceEnd), warnings: rowWarnings });
      totalWaitMinutes += scheduled.waitMinutes;
      currentTime = scheduled.serviceEnd;
    }

    totalKm += leg.km;
    totalDriveMinutes += leg.driveMinutes;
    totalWorkMinutes += scheduled.effectiveDuration ?? stop.durationMinutes;
    allWarnings.push(...rowWarnings);
    currentNodeIndex = stop.nodeIndex;
  }

  const endNodeIndex = nodes.length - 1;
  const finalLeg = readLeg(matrix, currentNodeIndex, endNodeIndex);
  const finalDeparture = currentTime;
  const finalArrival = finalDeparture + finalLeg.driveMinutes;
  totalKm += finalLeg.km;
  totalDriveMinutes += finalLeg.driveMinutes;

  const costKm = totalKm * rates.kmRate;
  const costDrive = (totalDriveMinutes / 60) * rates.driveHourRate;
  const costWork = (totalWorkMinutes / 60) * rates.workHourRate;
  const totalCost = costKm + costDrive + costWork;
  // "Rientro max" del giro: era confrontato con la PARTENZA, quindi non avvisava mai. Qui serve
  // a preferire gli ordini che rientrano in tempo; l'avviso con l'orario vero lo mette planRoute
  // dopo aver inserito le pause.
  if (maxReturnMinutes != null && finalArrival > maxReturnMinutes) {
    allWarnings.push({ msg: MAX_RETURN_MSG, level: "warn" });
  }
  const warningPenalty = allWarnings.filter((w) => (w.level || w) === "error" || /chiusa|dopo|oltre/.test(w.msg || w)).length * 500;
  const waitPenalty = totalWaitMinutes * 0.4;
  const score = totalDriveMinutes + totalKm * 1.2 + warningPenalty + waitPenalty;

  return {
    rows,
    finalLeg: {
      departureTime: formatTime(finalDeparture),
      arrivalTime: formatTime(finalArrival),
      driveMinutes: finalLeg.driveMinutes,
      baseDriveMinutes: finalLeg.baseDriveMinutes ?? finalLeg.driveMinutes,
      driveBufferMinutes: finalLeg.driveBufferMinutes ?? 0,
      km: Number(finalLeg.km.toFixed(1)),
      source: finalLeg.source
    },
    summary: {
      totalKm: Number(totalKm.toFixed(1)),
      totalDriveMinutes,
      totalDriveHours: minutesToHours(totalDriveMinutes),
      totalWorkMinutes,
      totalWorkHours: minutesToHours(totalWorkMinutes),
      totalWaitMinutes,
      totalDayMinutes: Math.max(0, finalArrival - dayStart),
      dayStart: formatTime(dayStart),
      dayEnd: formatTime(finalArrival),
      costKm: Number(costKm.toFixed(2)),
      costDrive: Number(costDrive.toFixed(2)),
      costWork: Number(costWork.toFixed(2)),
      totalCost: Number(totalCost.toFixed(2)),
      warnings: allWarnings.filter((w, i, arr) => arr.findIndex(x => (x.msg || x) === (w.msg || w)) === i)
    },
    score
  };
}

function nearestOrders(stops, context) {
  const remaining = [...stops];
  const order = [];
  let currentNodeIndex = 0;
  let currentTime = context.startMinutes ?? parseTime("07:30");

  while (remaining.length) {
    remaining.sort((a, b) => {
      const legA = readLeg(context.matrix, currentNodeIndex, a.nodeIndex);
      const legB = readLeg(context.matrix, currentNodeIndex, b.nodeIndex);
      const windowA = getWindows(a)[0]?.start ?? 0;
      const windowB = getWindows(b)[0]?.start ?? 0;
      return legA.driveMinutes + Math.max(0, windowA - currentTime) * 0.1 -
        (legB.driveMinutes + Math.max(0, windowB - currentTime) * 0.1);
    });
    const next = remaining.shift();
    order.push(next);
    const leg = readLeg(context.matrix, currentNodeIndex, next.nodeIndex);
    const scheduled = scheduleStop(currentTime + leg.driveMinutes, next);
    currentTime = scheduled.serviceEnd;
    currentNodeIndex = next.nodeIndex;
  }
  return [order];
}

// Perpendicular distance (km) from point P to segment A→B, plus t parameter.
function perpDistToSegment(pLat, pLng, aLat, aLng, bLat, bLng) {
  const dLat = bLat - aLat, dLng = bLng - aLng;
  const len2 = dLat * dLat + dLng * dLng;
  const t = len2 < 1e-12 ? 0 : Math.max(0, Math.min(1,
    ((pLat - aLat) * dLat + (pLng - aLng) * dLng) / len2));
  const projLat = aLat + t * dLat, projLng = aLng + t * dLng;
  const R = 6371, toRad = d => d * Math.PI / 180;
  const dlat = toRad(pLat - projLat), dlng = toRad(pLng - projLng);
  const a = Math.sin(dlat/2)**2 + Math.cos(toRad(projLat)) * Math.cos(toRad(pLat)) * Math.sin(dlng/2)**2;
  return { perpKm: R * 2 * Math.asin(Math.sqrt(a)), t };
}

// Orario di chiusura (in minuti) del candidato d'archivio per scheduledDate, considerando
// la finestra che copre arrivalMin. null se sconosciuto. Usa weeklyHours o open/close.
function candidateCloseMin(candidate, scheduledDate, arrivalMin) {
  const targetDay = (scheduledDate && arrivalMin != null)
    ? (() => { const [y, m, d] = scheduledDate.split("-").map(Number); return new Date(y, m - 1, d).getDay(); })()
    : null;
  if (targetDay === null) return null;
  if (candidate.weeklyHours) {
    const day = candidate.weeklyHours[String(targetDay)] || candidate.weeklyHours[targetDay];
    if (!day || day.closed) return null;
    const normalized = normalizeStop(candidate, 0, targetDay);
    for (const w of getWindows(normalized)) {
      if (arrivalMin >= w.start && arrivalMin < w.end) return w.end;
    }
    return null;
  }
  if (candidate.openMorning || candidate.closeAfternoon || candidate.closeMorning) {
    const normalized = normalizeStop(candidate, 0, null);
    for (const w of getWindows(normalized)) {
      if (arrivalMin >= w.start && arrivalMin < w.end) return w.end;
    }
    return null;
  }
  return null;
}

// Soste/ristoranti salvati in archivio più vicini al segmento [from → to], ordinati per
// distanza, scartando quelli definitivamente chiusi all'orario della pausa.
function findNearestRestStop(restStops, fromLat, fromLng, toLat, toLng, maxPerpKm = 2.0, breakTimeMin = null, scheduledDate = null, maxDirectKm = null) {
  if (!restStops.length) return [];
  if (!fromLat || !fromLng) return [];
  const hasSegment = toLat != null && toLng != null;
  const targetDay = (breakTimeMin != null && scheduledDate)
    ? (() => { const [y, m, d] = scheduledDate.split("-").map(Number); return new Date(y, m - 1, d).getDay(); })()
    : null;

  const candidates = [];
  for (const s of restStops) {
    if (!s.lat || !s.lng) continue;
    if (maxDirectKm != null) {
      const directKm = haversineKm({ lat: fromLat, lng: fromLng }, { lat: s.lat, lng: s.lng });
      if (directKm > maxDirectKm) continue;
    }
    let distKm;
    if (hasSegment) {
      const { perpKm } = perpDistToSegment(s.lat, s.lng, fromLat, fromLng, toLat, toLng);
      if (perpKm > maxPerpKm) continue;
      distKm = perpKm;
    } else {
      distKm = haversineKm({ lat: fromLat, lng: fromLng }, { lat: s.lat, lng: s.lng });
      if (distKm > 15) continue;
    }
    let openAtBreak = null;
    if (targetDay !== null && breakTimeMin != null && s.weeklyHours) {
      const day = s.weeklyHours[String(targetDay)] || s.weeklyHours[targetDay];
      if (day?.closed) openAtBreak = false;
      else if (day) {
        const windows = getWindows(normalizeStop(s, 0, targetDay));
        openAtBreak = windows.length === 0 ? null
          : windows.some(w => breakTimeMin >= w.start && breakTimeMin < w.end);
      }
    }
    candidates.push({ s, distKm, openAtBreak });
  }
  if (!candidates.length) return [];
  const open = candidates.filter(c => c.openAtBreak === true).sort((a, b) => a.distKm - b.distKm);
  const unknown = candidates.filter(c => c.openAtBreak === null).sort((a, b) => a.distKm - b.distKm);
  return [...open, ...unknown].map(c => c.s);
}

function shiftRowTimes(row, minutes) {
  if (!minutes) return row;
  // Afternoon split parts have absolute service times — anchored to the shop's
  // afternoon opening (opening-hours split) or to a user fixed window. Any breaks
  // inserted before them sit inside the midday closure gap and are absorbed by it,
  // so these rows must NOT shift. (dynamicSplit afternoon parts use relative times.)
  if (row.stopPart === "afternoon" && !row.dynamicSplit) return row;
  // dynamicSplit rows are created inside insertBreaks and need full shifting like normal rows.
  if (row.fixedWindow && !row.dynamicSplit) {
    // First/only part of a fixed-window stop: shift only the travel leg (dep + arr), keep service times fixed.
    const newArr = parseTime(row.arrivalTime) + minutes;
    const moved = {
      ...row,
      departureTime: formatTime(parseTime(row.departureTime) + minutes),
      arrivalTime: formatTime(newArr)
    };
    // Le pause precedenti hanno mangiato tutto l'anticipo: l'appuntamento non può iniziare
    // prima dell'arrivo.
    if (newArr > parseTime(row.serviceStartTime)) {
      const lateMsg = "arrivo dopo l'orario fisso impostato";
      moved.serviceStartTime = formatTime(newArr);
      // Mattina di un appuntamento spezzato dal pranzo: finisce comunque all'ora del pranzo.
      if (row.stopPart) moved.durationMinutes = Math.max(0, parseTime(row.serviceEndTime) - newArr);
      else moved.serviceEndTime = formatTime(newArr + Number(row.durationMinutes));
      if (!(row.warnings || []).some(w => (w.msg || w) === lateMsg)) {
        moved.warnings = [...(row.warnings || []), { msg: lateMsg, level: "error" }];
      }
    }
    return moved;
  }
  // Stops with opening-hour wait time: shift arrival but re-anchor service start to max(newArrival, origServiceStart).
  // This prevents breaks inserted before the stop from pushing the service into closed hours.
  const origArr = parseTime(row.arrivalTime);
  const origSvc = parseTime(row.serviceStartTime);
  if (origSvc != null && origArr != null && origSvc > origArr) {
    const newArr = origArr + minutes;
    const newSvc = Math.max(newArr, origSvc);
    const newEnd = newSvc + Number(row.durationMinutes);
    let warnings = row.warnings || [];
    // Se dopo lo spostamento l'arrivo cade comunque prima dell'apertura (attesa residua),
    // segnalalo: lo si vede solo qui, perché scheduleStop calcola il warning sull'orario
    // di arrivo precedente alle pause inserite (che possono averlo posticipato).
    const preOpenMsg = "arrivo prima dell'apertura";
    if (newSvc > newArr && !warnings.some(w => (w.msg || w) === preOpenMsg)) {
      warnings = [...warnings, { msg: preOpenMsg, level: "warn" }];
    }
    return {
      ...row,
      departureTime: formatTime(parseTime(row.departureTime) + minutes),
      arrivalTime: formatTime(newArr),
      serviceStartTime: formatTime(newSvc),
      serviceEndTime: formatTime(newEnd),
      warnings
    };
  }
  return {
    ...row,
    departureTime: formatTime(parseTime(row.departureTime) + minutes),
    arrivalTime: formatTime(parseTime(row.arrivalTime) + minutes),
    serviceStartTime: formatTime(parseTime(row.serviceStartTime) + minutes),
    serviceEndTime: formatTime(parseTime(row.serviceEndTime) + minutes)
  };
}

async function insertBreaks(rows, options) {
  const {
    lunchBreakEnabled, lunchBreakMinutes = 45,
    restStops = [], restaurantStops = [],
    dayStart = 7 * 60,
    finalArrival = 20 * 60,
    scheduledDate = null,
    lunchFixedTime = null,
    lunchFixedSpot = null, // locale scelto a mano dall'utente: forza SOLO la posizione geografica del pranzo, non l'orario
    lunchBeforeStopUid = null, // posizione scelta dall'utente: pranzo PRIMA di questa tappa (ordine, non orario)
    restBreaksEnabled = true, // false → nessuna sosta automatica (l'utente le ha disattivate/eliminate per questo giro)
    homeLat = null, homeLng = null
  } = options;

  // ── constants ────────────────────────────────────────────────────────────────
  const _lunchOpen = options?.lunchOpenTime ? (typeof options.lunchOpenTime === "number" ? options.lunchOpenTime : (() => { const [h,m] = String(options.lunchOpenTime).split(":"); return Number(h)*60+Number(m||0); })()) : (11*60+30);
  const _lunchClose = options?.lunchCloseTime ? (typeof options.lunchCloseTime === "number" ? options.lunchCloseTime : (() => { const [h,m] = String(options.lunchCloseTime).split(":"); return Number(h)*60+Number(m||0); })()) : (14*60);
  const LUNCH_OPEN = _lunchOpen;
  const LUNCH_CLOSE = _lunchClose;
  const interval = Number(options?.restIntervalMin ?? 120);
  const deviation = Number(options?.restMaxDeviationMin ?? 40);
  const REST_MIN = interval - Math.floor(deviation / 4);
  const REST_MAX = interval + Math.floor(deviation * 3 / 4);
  const REST_DUR = Number(options?.restDurationMin ?? 15);
  const NO_BREAK_EARLY = Number(options?.noBreakEarlyMin ?? 120);
  const NO_BREAK_BEFORE_HOME = Number(options?.noBreakBeforeHomeMin ?? 60);
  const EARLIEST_BREAK = options?.earliestBreakTime ?? (8 * 60);
  const NO_BREAK_BEFORE_LUNCH = Number(options?.noBreakBeforeLunchMin ?? 60);
  const NO_BREAK_AFTER_LUNCH = Number(options?.noBreakAfterLunchMin ?? 120);
  // Converti deviazione max da minuti a km (velocità media 50 km/h)
  const maxDetourMin = Number(options?.maxDetourMin ?? options?.maxDetourKm ?? 10);
  const maxDetourKm = maxDetourMin / 60 * 50;

  // ── insertions list ──────────────────────────────────────────────────────────
  const insertions = [];

  // ── debug log ────────────────────────────────────────────────────────────────
  const debugLog = [];
  const L = (...parts) => debugLog.push(parts.join(" "));
  L(`=== PIANO SOSTE ${scheduledDate || "?"} ===`);
  L(`dayStart=${formatTime(dayStart)} finalArrival=${formatTime(finalArrival)}`);
  L(`REST_MIN=${REST_MIN}min REST_MAX=${REST_MAX}min maxDetourKm=${maxDetourKm.toFixed(1)}km`);

  // ── 1. Pausa pranzo ──────────────────────────────────────────────────────────
  // Cerca un ristorante salvato in ARCHIVIO vicino al punto del pranzo: se trovato, la pausa
  // diventa una vera tappa (dati + travel reale del detour). Altrimenti scheda neutra
  // (posizione stimata) che l'utente può riempire toccandola e scegliendo su Maps.
  const ON_ROUTE_PERP_KM = 2.0;
  const makeLunchEntry = async (beforeIndex, refRow, nextRow, lunchTimeMin, effectiveLunchClose = LUNCH_CLOSE, maxDetourKmOverride = null) => {
    const fromRow = refRow || (beforeIndex > 0 ? rows[beforeIndex - 1] : null);
    const toRow   = nextRow  || (beforeIndex < rows.length ? rows[beforeIndex] : null);
    const _maxDetourKmL = maxDetourKmOverride ?? maxDetourKm;
    // Posizione stimata (midpoint) — usata sia come fallback neutro sia come centro ricerca
    let estLat = null, estLng = null;
    if (fromRow?.lat && toRow?.lat) { estLat = (fromRow.lat + toRow.lat) / 2; estLng = (fromRow.lng + toRow.lng) / 2; }
    else if (fromRow?.lat) { estLat = fromRow.lat; estLng = fromRow.lng; }
    else if (toRow?.lat) { estLat = toRow.lat; estLng = toRow.lng; }

    const calcTravelMin = (cand, from, to) => {
      if (!from?.lat || !from?.lng || !cand.lat || !cand.lng) return 0;
      if (to?.lat && to?.lng) {
        const { perpKm, t } = perpDistToSegment(cand.lat, cand.lng, from.lat, from.lng, to.lat, to.lng);
        if (perpKm <= ON_ROUTE_PERP_KM) {
          const segKm = haversineKm({ lat: from.lat, lng: from.lng }, { lat: to.lat, lng: to.lng });
          return Math.round(t * segKm / 50 * 60);
        }
        const rawKm = haversineKm({ lat: from.lat, lng: from.lng }, { lat: cand.lat, lng: cand.lng });
        return rawKm > _maxDetourKmL ? Infinity : Math.round(rawKm / 50 * 60);
      }
      return Math.round(haversineKm({ lat: from.lat, lng: from.lng }, { lat: cand.lat, lng: cand.lng }) / 50 * 60);
    };

    // Strada in più per passare dal locale invece di andare diritti alla tappa seguente (a/r se
    // si torna dallo stesso cliente). Serve al pranzo a ORARIO FISSO, che non usa travelMin:
    // senza, un ristorante a 10 minuti dal cliente non faceva perdere nemmeno un minuto.
    const detourTo = (cand) => {
      if (cand.lat == null || cand.lng == null || fromRow?.lat == null) return { detourMin: 0, detourKm: 0 };
      const a = { lat: fromRow.lat, lng: fromRow.lng }, r = { lat: cand.lat, lng: cand.lng };
      const b = toRow?.lat != null ? { lat: toRow.lat, lng: toRow.lng }
        : homeLat != null && homeLng != null ? { lat: homeLat, lng: homeLng } : a;
      const km = Math.max(0, haversineKm(a, r) + haversineKm(r, b) - haversineKm(a, b));
      return { detourMin: Math.round(km / 50 * 60), detourKm: Number(km.toFixed(1)) };
    };

    // Locale scelto a mano: usa QUESTO (posizione fissa), mantenendo la posizione temporale
    // calcolata dal planner. Niente ricerca in archivio, niente filtro deviazione: l'utente
    // ha scelto esplicitamente questo ristorante.
    if (lunchFixedSpot && lunchFixedSpot.lat != null && lunchFixedSpot.lng != null) {
      const tm = calcTravelMin(lunchFixedSpot, fromRow, toRow);
      // Locale fuori corridoio (calcTravelMin = Infinity): conta comunque il tragitto reale
      // (haversine dalla tappa precedente), non azzerarlo, così la giornata non è sottostimata.
      const travelMin = Number.isFinite(tm) ? tm
        : (fromRow?.lat != null && fromRow?.lng != null
            ? Math.round(haversineKm({ lat: fromRow.lat, lng: fromRow.lng }, { lat: lunchFixedSpot.lat, lng: lunchFixedSpot.lng }) / 50 * 60)
            : 0);
      L(`  → PRANZO scelto a mano "${lunchFixedSpot.customer || lunchFixedSpot.address || ""}" travelMin=${travelMin}`);
      return { beforeIndex, type: "lunch", duration: lunchBreakMinutes, travelMinutes: travelMin, travelKm: travelMin / 60 * 50,
        ...detourTo(lunchFixedSpot),
        customer: lunchFixedSpot.customer || "Pausa pranzo", location: lunchFixedSpot.location || "",
        address: lunchFixedSpot.address || lunchFixedSpot.fullAddress || "",
        lat: lunchFixedSpot.lat, lng: lunchFixedSpot.lng, weeklyHours: lunchFixedSpot.weeklyHours || null,
        notes: lunchFixedSpot.notes || "", addressId: lunchFixedSpot.addressId ?? null,
        placeAssigned: true, userPicked: true };
    }

    const savedSpots = findNearestRestStop(restaurantStops, fromRow?.lat, fromRow?.lng, toRow?.lat, toRow?.lng, _maxDetourKmL, lunchTimeMin, scheduledDate);
    for (const spot of savedSpots) {
      const tm = calcTravelMin(spot, fromRow, toRow);
      if (tm === Infinity) continue;
      const arrivalMin = lunchTimeMin + tm;
      if (arrivalMin > effectiveLunchClose) continue;
      const spotClose = candidateCloseMin(spot, scheduledDate, arrivalMin);
      if (spotClose !== null && arrivalMin + lunchBreakMinutes > spotClose) continue;
      L(`  → PRANZO da archivio "${spot.customer}" travelMin=${tm}`);
      return { beforeIndex, type: "lunch", duration: lunchBreakMinutes, travelMinutes: tm, travelKm: tm / 60 * 50,
        ...detourTo(spot),
        customer: spot.customer, location: spot.location || "", address: spot.fullAddress || "",
        lat: spot.lat ?? null, lng: spot.lng ?? null, weeklyHours: spot.weeklyHours || null,
        notes: spot.notes || "", addressId: spot.id ?? spot.addressId ?? null, placeAssigned: true };
    }
    L(`  pranzo: nessun ristorante in archivio — scheda neutra (${estLat?.toFixed(4)||"?"},${estLng?.toFixed(4)||"?"})`);
    return { beforeIndex, type: "lunch", duration: lunchBreakMinutes, customer: "", travelMinutes: 0, travelKm: 0, lat: estLat, lng: estLng };
  };

  // Chiusura che riguarda l'intervento: la fine dell'orario in cui è stato messo.
  // null = orari sconosciuti o ignorati, appuntamento fisso, oppure fuori orario già in partenza.
  const closesAt = (r) => {
    if (r.type || r.breakOrigin || r.ignoreHours || r.closedToday || r.fixedWindow) return null;
    const from = parseTime(r.serviceStartTime ?? r.arrivalTime), to = parseTime(r.serviceEndTime);
    return getWindows(r).find((w) => w.start <= from && to <= w.end)?.end ?? null;
  };

  // Spezza la tappa in rows[splitIdx] a `lunchMin` (mattina: arrivo→lunchMin, pomeriggio:
  // lunchMin→fine) e inserisce il pranzo nel mezzo, all'orario esatto. Stessa logica
  // dell'orario fisso (sezione 2), riusabile anche dal fallback automatico.
  const splitStopForLunch = async (splitIdx, lunchMin) => {
    const row = rows[splitIdx];
    const svcStart = parseTime(row.serviceStartTime ?? row.arrivalTime);
    const svcEnd = parseTime(row.serviceEndTime);
    // `departureTime` è la partenza VERSO la tappa: la tiene la mattina (che contiene la guida);
    // il pomeriggio riparte dal pranzo. Erano invertite: una sosta lungo la strada finiva
    // segnata dopo le 12:30 e la distanza minima sosta-pranzo si misurava dall'ora sbagliata.
    const morningRow = { ...row, stopPart: "morning", dynamicSplit: true, lunchIncluded: true,
      durationMinutes: lunchMin - svcStart, serviceEndTime: formatTime(lunchMin) };
    const afternoonRow = { ...row, stopPart: "afternoon", dynamicSplit: true, lunchIncluded: true,
      durationMinutes: svcEnd - lunchMin, arrivalTime: formatTime(lunchMin), serviceStartTime: formatTime(lunchMin),
      serviceEndTime: formatTime(svcEnd), departureTime: formatTime(lunchMin), driveMinutes: 0, baseDriveMinutes: 0, driveBufferMinutes: 0, km: 0,
      warnings: [] };
    rows.splice(splitIdx, 1, morningRow, afternoonRow);
    const lunchEntry = await makeLunchEntry(splitIdx + 1, morningRow, afternoonRow, lunchMin);
    lunchEntry.lunchForFixed = true;
    lunchEntry.fixedLunchAt = lunchMin;
    insertions.push(lunchEntry);
  };

  // La pausa pranzo va inserita SOLO se la giornata lavorativa tocca davvero la finestra
  // pranzo. Se la giornata finisce prima dell'apertura della finestra, o inizia dopo la sua
  // chiusura (o comunque non si sovrappone), NON va inserita — nemmeno se il pranzo è
  // selezionato o ha un orario fisso. (Es. giornata 08:50–10:30 con finestra 11:30–14:00.)
  const _lunchFirstStop = rows.find(r => !r.type);
  const _lunchLastStop = [...rows].reverse().find(r => !r.type);
  const _dayStart = _lunchFirstStop ? parseTime(_lunchFirstStop.arrivalTime ?? _lunchFirstStop.serviceStartTime) : null;
  const _dayEnd = _lunchLastStop ? parseTime(_lunchLastStop.serviceEndTime) : null;
  const dayTouchesLunch = _dayStart != null && _dayEnd != null
    && Math.max(_dayStart, LUNCH_OPEN) < Math.min(_dayEnd, LUNCH_CLOSE);

  // 0. POSIZIONE SCELTA DALL'UTENTE (riordino manuale): il pranzo va PRIMA di una tappa
  //    precisa. È una scelta esplicita sull'ORDINE, quindi vince su tutto e vale anche se la
  //    giornata non tocca la finestra pranzo (l'utente sa cosa vuole). L'inserimento è quello
  //    "in guida" (stessa logica della sez. 3), così l'assorbimento della guida resta corretto.
  let placed = false;
  if (lunchBreakEnabled && lunchBeforeStopUid) {
    const idx = rows.findIndex(r => !r.type && (r.stopUid === lunchBeforeStopUid || r.uid === lunchBeforeStopUid));
    if (idx >= 0) {
      const dep = parseTime(rows[idx].departureTime) ?? parseTime(rows[idx].arrivalTime) ?? LUNCH_OPEN;
      const entry = await makeLunchEntry(idx, rows[idx - 1] ?? null, rows[idx], dep);
      entry.userPlaced = true;   // esente dal filtro "mai come prima attività": l'ha chiesto l'utente
      insertions.push(entry);
      placed = true;
      L(`  → PRANZO posizionato dall'utente PRIMA di "${rows[idx].customer}" (@${formatTime(dep)})`);
    } else {
      L(`  → pranzo: tappa di ancoraggio "${lunchBeforeStopUid}" non più nel giro, posizione automatica`);
    }
  }

  if (lunchBreakEnabled && dayTouchesLunch && !placed) {

    // 1. Fixed-window stop spanning lunch: insert lunch at fixed time (no timeShift)
    for (let i = 0; i < rows.length; i++) {
      if (rows[i].lunchIncluded && rows[i].stopPart === "morning") {
        const lunchAt = parseTime(rows[i].serviceEndTime);
        const lunchEntry = await makeLunchEntry(i + 1, rows[i], rows[i + 1] ?? null, lunchAt);
        lunchEntry.lunchForFixed = true;
        lunchEntry.fixedLunchAt = lunchAt;
        lunchEntry.noTimeShift = true;
        insertions.push(lunchEntry);
        placed = true;
        break;
      }
    }

    // 2. User-specified fixed lunch time
    if (!placed && lunchFixedTime != null) {
      const fixedMin = typeof lunchFixedTime === "number" ? lunchFixedTime
        : (() => { const [h, m] = String(lunchFixedTime).split(":"); return Number(h) * 60 + Number(m || 0); })();

      const addFixedLunch = async (beforeIndex, at, props = {}) => {
        const entry = await makeLunchEntry(beforeIndex, rows[beforeIndex - 1] ?? null, rows[beforeIndex] ?? null, at);
        insertions.push(Object.assign(entry, { lunchForFixed: true, fixedLunchAt: at }, props));
      };
      // Chiusura di mezzogiorno fra le due parti di una tappa: [fine mattina, riapertura]
      const closureAfter = (i) => {
        const m = rows[i], p = rows[i + 1];
        if (m?.stopPart !== "morning" || p?.stopPart !== "afternoon" || p.dynamicSplit || p.stopUid !== m.stopUid) return null;
        const from = parseTime(m.serviceEndTime), to = parseTime(p.serviceStartTime);
        return from != null && to != null && to - from >= lunchBreakMinutes ? { from, to } : null;
      };

      // Tappa in corso all'ora del pranzo
      const at = rows.findIndex(r => r.stopPart !== "afternoon"
        && parseTime(r.serviceStartTime ?? r.arrivalTime) < fixedMin && fixedMin < parseTime(r.serviceEndTime));
      const rowEnd = at >= 0 ? parseTime(rows[at].serviceEndTime) : null;
      if (at >= 0 && closureAfter(at)) {
        // Il cliente chiude a pranzo poco dopo: si finisce la mattina e si mangia nella chiusura
        // (prima la mattina veniva spezzata e un pezzo di lavoro finiva a cliente chiuso).
        await addFixedLunch(at + 1, rowEnd, { noTimeShift: true });
      } else if (at >= 0 && rows[at].fixedWindow && !rows[at].stopPart && rowEnd <= LUNCH_CLOSE + 30) {
        // Appuntamento a orario fisso: non si interrompe, si mangia appena finito.
        await addFixedLunch(at + 1, rowEnd);
      } else if (at >= 0) {
        // Intervento in corso all'ora del pranzo: lo si interrompe solo se ne vale la pena e se
        // il resto si fa a cliente aperto. Prima si spezzava sempre, anche per 5 minuti, e la
        // seconda parte poteva finire dentro la chiusura senza nessun avviso.
        const row = rows[at];
        const begun = parseTime(row.serviceStartTime ?? row.arrivalTime);
        const closes = closesAt(row);
        const fitsAfterLunch = closes == null || rowEnd + lunchBreakMinutes <= closes;
        const justBegun = fixedMin - begun <= SHORT_SLICE;
        const canFinishFirst = !row.stopPart && rowEnd <= LUNCH_CLOSE + 30;
        if (canFinishFirst && (rowEnd - fixedMin <= SHORT_SLICE || !fitsAfterLunch || (justBegun && at === 0))) {
          L(`  → pranzo alle ${formatTime(rowEnd)} e non alle ${formatTime(fixedMin)}: prima si finisce "${row.customer}"`);
          await addFixedLunch(at + 1, rowEnd);
        } else if (!row.stopPart && justBegun && fitsAfterLunch && at > 0) {
          L(`  → pranzo alle ${formatTime(begun)} e non alle ${formatTime(fixedMin)}: "${row.customer}" si comincia dopo`);
          await addFixedLunch(at, begun);
        } else {
          await splitStopForLunch(at, fixedMin);
        }
      } else {
        // fixedMin falls in a gap between stops
        let insertIdx = 0;
        for (let i = 0; i < rows.length; i++) {
          const end = parseTime(rows[i].serviceEndTime);
          if (end != null && end <= fixedMin) insertIdx = i + 1;
        }
        const closure = closureAfter(insertIdx - 1);
        if (closure) {
          // Durante la chiusura del cliente: si finisce di mangiare prima della riapertura.
          await addFixedLunch(insertIdx, Math.min(fixedMin, closure.to - lunchBreakMinutes), { noTimeShift: true });
        } else if (rows[insertIdx]?.fixedWindow && !rows[insertIdx].stopPart
            && parseTime(rows[insertIdx].serviceStartTime) < fixedMin + lunchBreakMinutes) {
          // Subito dopo c'è un appuntamento a orario fisso che il pranzo farebbe saltare: si
          // mangia nell'attesa prima, se basta, altrimenti appena finito l'appuntamento.
          const appt = rows[insertIdx];
          const startsAt = parseTime(appt.serviceStartTime), arr = parseTime(appt.arrivalTime);
          const before = await makeLunchEntry(insertIdx, rows[insertIdx - 1] ?? null, appt, startsAt - lunchBreakMinutes);
          const needed = lunchBreakMinutes + (before.detourMin || 0);
          if (startsAt - arr >= needed) insertions.push(Object.assign(before, { lunchForFixed: true, fixedLunchAt: startsAt - needed, noTimeShift: true }));
          else await addFixedLunch(insertIdx + 1, parseTime(appt.serviceEndTime));
        } else if (closesAt(rows[insertIdx] ?? {}) != null && !rows[insertIdx].stopPart
            && parseTime(rows[insertIdx].serviceEndTime) <= LUNCH_CLOSE + 30
            && Math.max(parseTime(rows[insertIdx].serviceStartTime), parseTime(rows[insertIdx].arrivalTime) + lunchBreakMinutes)
              + Number(rows[insertIdx].durationMinutes) > closesAt(rows[insertIdx]) + CLOSE_TOLERANCE) {
          // Mangiando prima si troverebbe chiuso il prossimo cliente: prima lui, poi il pranzo.
          L(`  → pranzo dopo "${rows[insertIdx].customer}", che altrimenti si troverebbe chiuso`);
          await addFixedLunch(insertIdx + 1, parseTime(rows[insertIdx].serviceEndTime));
        } else if (insertIdx === rows.length && fixedMin >= finalArrival) {
          // Dopo l'ultima tappa e già rientrati: a quell'ora la giornata è finita, niente pausa.
          L(`  → pranzo alle ${formatTime(fixedMin)} non inserito: rientro già alle ${formatTime(finalArrival)}`);
        } else {
          await addFixedLunch(insertIdx, fixedMin);
        }
      }
      placed = true;
    }

    // 3. Normal window-based scanning (only if not already placed)
    if (!placed) {
      L(`--- PRANZO finestra [${formatTime(LUNCH_OPEN)}-${formatTime(LUNCH_CLOSE)}] ---`);
      for (let i = 0; i < rows.length; i++) {
        const dep = parseTime(rows[i].departureTime);
        L(`  row[${i}] "${rows[i].customer}" dep=${formatTime(dep)} ${dep >= LUNCH_OPEN && dep <= LUNCH_CLOSE ? "IN_FINESTRA ✓" : "fuori"}`);
        if (dep >= LUNCH_OPEN && dep <= LUNCH_CLOSE) {
          const svcEnd = parseTime(rows[i].serviceEndTime);
          const nextRow = rows[i + 1];
          const isSplitPair = rows[i].stopPart === "morning"
            && nextRow?.stopPart === "afternoon" && nextRow.addressId === rows[i].addressId;
          const gapStart = isSplitPair ? parseTime(rows[i].serviceEndTime) : null;
          const gapEnd   = isSplitPair ? parseTime(nextRow.arrivalTime) : null;
          const gapMin   = (gapStart != null && gapEnd != null) ? gapEnd - gapStart : 0;
          if (isSplitPair && gapMin >= lunchBreakMinutes) {
            // Tappa spezzata per chiusura: il pranzo va nel GAP di chiusura (fra mattina e
            // pomeriggio), non prima della tappa — così si lavora il mattino, si mangia
            // durante la chiusura, e il pomeriggio riparte all'apertura. Limiti del gap
            // come nella Sezione 4 (andata+pranzo+ritorno devono stare nel gap).
            const maxTravelOneWay = Math.max(0, Math.floor((gapMin - lunchBreakMinutes) / 2));
            const gapMaxDetourKm  = Math.min(maxDetourKm, maxTravelOneWay / 60 * 50);
            const gapLunchClose   = gapStart + maxTravelOneWay;
            L(`  → tappa spezzata "${rows[i].customer}": pranzo nel gap chiusura ${formatTime(gapStart)}-${formatTime(gapEnd)} (${gapMin}min)`);
            insertions.push(await makeLunchEntry(i + 1, rows[i], nextRow, gapStart, gapLunchClose, gapMaxDetourKm));
          } else if (!rows[i].stopPart && svcEnd != null && svcEnd >= LUNCH_OPEN && svcEnd <= LUNCH_CLOSE) {
            // Tappa non spezzata che finisce in finestra: fai PRIMA l'intervento e mangia
            // DOPO (vicino alla tappa). Evita di deviare a mangiare per poi tornare a
            // lavorare e che le pause spingano la tappa nella sua chiusura.
            L(`  → pranzo DOPO "${rows[i].customer}" (fine intervento ${formatTime(svcEnd)} in finestra)`);
            insertions.push(await makeLunchEntry(i + 1, rows[i], rows[i], svcEnd));
          } else {
            // Tappa lunga (fine oltre la finestra) o caso generico: pranzo "in guida".
            insertions.push(await makeLunchEntry(i, rows[i - 1] ?? null, rows[i], dep));
          }
          placed = true;
          break;
        }
      }
      if (!placed && rows.length > 0) {
        const lastEnd = parseTime(rows[rows.length - 1].serviceEndTime);
        L(`  fallback: lastEnd=${formatTime(lastEnd)} ${lastEnd >= LUNCH_OPEN && lastEnd <= LUNCH_CLOSE ? "IN_FINESTRA" : "fuori → nessun pranzo"}`);
        if (lastEnd >= LUNCH_OPEN && lastEnd <= LUNCH_CLOSE) {
          insertions.push(await makeLunchEntry(rows.length, rows[rows.length - 1], null, lastEnd));
        }
      }
    }

    // 3b. Fallback finestra: nessuno slot naturale, ma una tappa è in servizio a cavallo della
    //     finestra pranzo (es. tappa lunga che scavalca le 14:00). Senza questo, togliendo
    //     l'orario fisso il pranzo spariva del tutto.
    if (!placed && !insertions.some(ins => ins.type === "lunch")) {
      const idealMin = Math.round((LUNCH_OPEN + LUNCH_CLOSE) / 2); // ~12:45
      for (let i = 0; i < rows.length; i++) {
        if (rows[i].stopPart === "afternoon" || rows[i].type) continue;
        const svcStart = parseTime(rows[i].serviceStartTime ?? rows[i].arrivalTime);
        const svcEnd = parseTime(rows[i].serviceEndTime);
        const arrival = parseTime(rows[i].arrivalTime ?? rows[i].serviceStartTime);
        if (svcStart == null || svcEnd == null) continue;

        // 0) ATTESA prima della tappa che cade nella finestra pranzo (es. si arriva mentre il
        //    cliente è chiuso per pranzo e si aspetta la riapertura) → si mangia NELL'attesa,
        //    senza spostare la tappa. Copre anche il caso "inizia in finestra con attesa".
        if (arrival != null && (svcStart - arrival) >= lunchBreakMinutes && arrival < LUNCH_CLOSE && svcStart > LUNCH_OPEN) {
          // orario pranzo: ~12:45 se ci sta, comunque dentro l'attesa e concluso prima dell'inizio tappa
          let lunchAt = Math.max(arrival, Math.min(idealMin, LUNCH_CLOSE - lunchBreakMinutes));
          lunchAt = Math.max(arrival, Math.min(lunchAt, svcStart - lunchBreakMinutes));
          L(`  → PRANZO nell'attesa prima di "${rows[i].customer}" @${formatTime(lunchAt)} (arrivo ${formatTime(arrival)}, tappa alle ${formatTime(svcStart)})`);
          const lunchEntry = await makeLunchEntry(i, rows[i - 1] ?? null, rows[i], lunchAt);
          lunchEntry.lunchForFixed = true;
          lunchEntry.fixedLunchAt = lunchAt;
          lunchEntry.noTimeShift = true; // sta nell'attesa: la tappa non si sposta
          insertions.push(lunchEntry);
          placed = true;
          break;
        }

        // Le regole "in servizio" valgono solo per tappe che finiscono DOPO la finestra e
        // iniziano PRIMA della sua fine. ("finisce dentro" → sezione 3, pranzo DOPO).
        if (svcEnd <= LUNCH_CLOSE || svcStart >= LUNCH_CLOSE) continue;
        // Un appuntamento a orario fisso non si sposta e non si spezza per mangiare.
        if (rows[i].fixedWindow) { L(`  → "${rows[i].customer}" è a orario fisso: il pranzo non la sposta`); continue; }

        // A) INIZIA dentro la finestra e finisce DOPO, SENZA attesa utile → pranzo PRIMA facendo
        //    slittare la tappa, ma solo se non sfora l'orario di chiusura del cliente; altrimenti split.
        if (svcStart >= LUNCH_OPEN) {
          const closeMin = Math.max(parseTime(rows[i].closeAfternoon) ?? -1, parseTime(rows[i].closeMorning) ?? -1);
          const shiftFits = closeMin < 0 || (svcEnd + lunchBreakMinutes) <= closeMin;
          if (shiftFits) {
            L(`  → PRANZO prima di "${rows[i].customer}" @${formatTime(svcStart)} (inizia in finestra, finisce dopo)`);
            const lunchEntry = await makeLunchEntry(i, rows[i - 1] ?? null, rows[i], svcStart);
            lunchEntry.lunchForFixed = true;
            lunchEntry.fixedLunchAt = svcStart;
            insertions.push(lunchEntry);
            placed = true;
            break;
          }
          // slittare sforerebbe la chiusura → spezza (sotto)
        }
        // C) SCAVALCA la finestra (o A che non entra "prima") → spezzala a metà giornata
        //    (~12:45, dentro il suo servizio e nella finestra).
        if ((svcEnd - svcStart) > lunchBreakMinutes) {
          const lunchMin = Math.min(Math.max(idealMin, svcStart + 1), Math.min(svcEnd - 1, LUNCH_CLOSE));
          L(`  → PRANZO spezzando "${rows[i].customer}" a ${formatTime(lunchMin)} (a cavallo della finestra)`);
          await splitStopForLunch(i, lunchMin);
          placed = true;
          break;
        }
      }
    }

    // 4. Gap split-stop: se c'è una tappa spezzata (mattina/pomeriggio) e il pranzo
    //    non è ancora stato piazzato, usa il gap tra chiusura mattina e apertura pomeridiana.
    if (!placed) {
      for (let i = 0; i < rows.length - 1; i++) {
        const morRow = rows[i];
        const aftRow = rows[i + 1];
        if (morRow.stopPart !== "morning") continue;
        if (aftRow.stopPart !== "afternoon") continue;
        if (morRow.addressId !== aftRow.addressId) continue;
        const gapStart = parseTime(morRow.serviceEndTime);
        const gapEnd   = parseTime(aftRow.arrivalTime);
        if (gapStart == null || gapEnd == null) continue;
        const gapMin = gapEnd - gapStart;
        L(`  gap split "${morRow.customer}": ${formatTime(gapStart)}-${formatTime(gapEnd)} (${gapMin}min disponibili)`);
        if (gapMin > lunchBreakMinutes + 10) {
          // Abbastanza tempo per pranzo: calcola distanza max raggiungibile
          const maxTravelOneWay = Math.floor((gapMin - lunchBreakMinutes) / 2);
          const gapMaxDetourKm = Math.min(maxDetourKm, maxTravelOneWay / 60 * 50);
          const gapLunchClose  = gapStart + maxTravelOneWay;
          L(`    travelMax=${maxTravelOneWay}min detourMax=${gapMaxDetourKm.toFixed(1)}km`);
          const entry = await makeLunchEntry(i + 1, morRow, aftRow, gapStart, gapLunchClose, gapMaxDetourKm);
          if (entry) { insertions.push(entry); placed = true; }
        } else {
          L(`    gap troppo breve per pranzo (${gapMin}min < ${lunchBreakMinutes + 10}min) — sosta nel gap gestita dalle soste automatiche`);
        }
        break; // gestisce solo il primo gap della giornata
      }
    }

    // ── Sezione 5: pranzo durante attesa prima dell'apertura ─────────────────
    // Quando una tappa ha wait time lungo (arrivo prima dell'apertura), usa quel tempo per il pranzo
    if (!placed) {
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        if (row.stopPart) continue; // gestisce solo righe non-split
        const arrMin = parseTime(row.arrivalTime);
        const svcMin = parseTime(row.serviceStartTime);
        if (arrMin == null || svcMin == null) continue;
        const waitMin = svcMin - arrMin;
        if (waitMin < lunchBreakMinutes + 10) continue;
        // L'attesa deve sovrapporsi alla finestra pranzo
        const lunchAt = Math.max(arrMin, LUNCH_OPEN);
        const lunchEnd = Math.min(svcMin, LUNCH_CLOSE);
        if (lunchAt + lunchBreakMinutes > lunchEnd) continue;
        const maxTravelOneWay = Math.floor((lunchEnd - lunchAt - lunchBreakMinutes) / 2);
        if (maxTravelOneWay < 0) continue;
        const gapMaxDetourKm = Math.min(maxDetourKm, maxTravelOneWay / 60 * 50);
        const gapLunchClose = lunchAt + maxTravelOneWay;
        // Il cliente è GIÀ arrivato alla tappa (row) e qui attende l'apertura: il pranzo
        // va cercato vicino alla tappa stessa, non lungo la tratta percorsa per arrivarci
        // (altrimenti finisce a metà strada, es. a Bolzano invece che a Riva del Garda).
        L(`  wait-time pranzo "${row.customer}": attesa=${waitMin}min lunchAt=${formatTime(lunchAt)} travelMax=${maxTravelOneWay}min`);
        const entry = await makeLunchEntry(i, row, row, lunchAt, gapLunchClose, gapMaxDetourKm);
        if (entry) {
          // Place the lunch at the right time within the drive-to-stop leg:
          // driveOffset = how many minutes after the previous stop's departure the lunch starts
          entry.driveOffset = lunchAt - parseTime(row.departureTime);
          insertions.push(entry);
          placed = true;
        }
        break;
      }
    }
  }

  // ── 2. Soste automatiche ─────────────────────────────────────────────────────

  // Orario effettivo della pausa pranzo (per le regole no-break ±pranzo)
  const lunchIns = insertions.find(ins => ins.type === "lunch");
  const lunchTime = lunchIns != null
    ? (lunchIns.fixedLunchAt ??
       parseTime(rows[lunchIns.beforeIndex]?.departureTime ?? "") ??
       parseTime(rows[lunchIns.beforeIndex - 1]?.serviceEndTime ?? ""))
    : null;

  const isValidBreakTime = (t) => {
    if (t < EARLIEST_BREAK) return false;
    if (t < dayStart + NO_BREAK_EARLY) return false;
    if (t > finalArrival - NO_BREAK_BEFORE_HOME) return false;
    if (lunchTime != null) {
      // Block the window from 1h before lunch to 2h after lunch (range, not two thresholds)
      if (t >= lunchTime - NO_BREAK_BEFORE_LUNCH && t <= lunchTime + NO_BREAK_AFTER_LUNCH) return false;
    }
    return true;
  };

  let cumulative = 0;
  let lastLat = null, lastLng = null;
  // prevServiceEnd tracks wall-clock time at the end of the last activity (used for mid-leg timing)
  let prevServiceEnd = dayStart;

  // driveOffset: minutes into the drive-to-row-i where the break is inserted.
  // 0 = at the start of the leg (end of previous stop); >0 = mid-leg.
  const tryInsert = async (beforeIndex, refLat, refLng, fromLat, fromLng, toLat, toLng, driveOffset = 0, breakTimeMin = null) => {
    // Soste automatiche disattivate per questo giro → non inserire nessuna sosta
    if (!restBreaksEnabled) return false;
    // Skip if already have an insertion at this exact position
    if (insertions.some(ins => ins.beforeIndex === beforeIndex && Math.abs((ins.driveOffset||0) - driveOffset) < 5)) {
      cumulative = 0;
      return true;
    }
    // Don't insert rest stops before a fixed-window afternoon continuation
    if (rows[beforeIndex]?.fixedWindow && rows[beforeIndex]?.stopPart === "afternoon") {
      return false;
    }
    if (wouldMissAppointment(beforeIndex)) {
      L(`    → sosta saltata: farebbe arrivare tardi a un appuntamento a orario fisso`);
      return false;
    }
    if (wouldMissClosing(beforeIndex)) {
      L(`    → sosta rimandata: porterebbe un intervento oltre la chiusura del cliente`);
      return false;
    }
    // Cerca una sosta salvata in ARCHIVIO sul percorso (perp ≤ 2km, entro maxDetourKm):
    // se trovata → vera tappa con dati + travel reale. Altrimenti scheda neutra tappabile.
    // findNearestRestStop restituisce un array ordinato per distanza: prendi la più vicina
    // non ancora usata in questa giornata (evita doppioni della stessa sosta).
    const spots = findNearestRestStop(restStops, refLat, refLng, toLat, toLng, 2.0, breakTimeMin, scheduledDate, maxDetourKm);
    const spot = spots.find(s => !insertions.some(ins => ins.lat === s.lat && ins.lng === s.lng)) || null;
    if (spot) {
      let travelKm = 0;
      if (refLat != null && refLng != null && spot.lat != null && spot.lng != null && toLat != null && toLng != null) {
        const { perpKm } = perpDistToSegment(spot.lat, spot.lng, refLat, refLng, toLat, toLng);
        if (perpKm > 2.0) travelKm = haversineKm({ lat: refLat, lng: refLng }, { lat: spot.lat, lng: spot.lng });
      }
      const travelMin = Math.round(travelKm / 50 * 60);
      const warnings = spot.openAtBreak === false
        ? [{ msg: `La sosta "${spot.customer}" potrebbe essere chiusa all'orario previsto`, level: "warn" }] : [];
      insertions.push({
        beforeIndex, type: "rest", duration: REST_DUR,
        driveOffset, travelMinutes: travelMin, travelKm,
        customer: spot.customer, location: spot.location || "", address: spot.fullAddress || "",
        lat: spot.lat ?? null, lng: spot.lng ?? null, weeklyHours: spot.weeklyHours || null,
        notes: spot.notes || "", addressId: spot.id ?? spot.addressId ?? null,
        placeAssigned: true, openAtBreak: spot.openAtBreak ?? null, warnings
      });
      L(`    → SOSTA da archivio "${spot.customer}" travelMin=${travelMin} before[${beforeIndex}]`);
      cumulative = 0;
      return true;
    }
    insertions.push({
      beforeIndex, type: "rest", duration: REST_DUR,
      driveOffset, travelMinutes: 0, travelKm: 0,
      customer: "", location: "", address: "",
      lat: refLat ?? null, lng: refLng ?? null
    });
    L(`    → SOSTA neutra before[${beforeIndex}] @ (${refLat?.toFixed(4)||"?"},${refLng?.toFixed(4)||"?"})`);
    cumulative = 0;
    return true;
  };

  // Ritardo (oltre l'attesa già prevista) con cui si arriverebbe a rows[target] con queste pause.
  const lateAt = (target, breaks) => {
    let delay = 0;
    for (let i = 0; i <= target; i++) {
      for (const ins of breaks) {
        if (ins.beforeIndex === i && !ins.noTimeShift) delay += ins.duration + (ins.lunchForFixed ? ins.detourMin || 0 : ins.travelMinutes || 0);
      }
      const arr = parseTime(rows[i].arrivalTime), svc = parseTime(rows[i].serviceStartTime);
      delay = rows[i].stopPart === "afternoon" && !rows[i].dynamicSplit ? 0
        : Math.max(0, delay - (arr != null && svc != null ? Math.max(0, svc - arr) : 0));
    }
    return delay;
  };
  // Una sosta automatica non deve far arrivare tardi a un appuntamento a orario fisso.
  const wouldMissAppointment = (beforeIndex) => rows.some((r, k) => k >= beforeIndex
    && r.fixedWindow && !r.dynamicSplit && r.stopPart !== "afternoon"
    && lateAt(k, [...insertions, { beforeIndex, duration: REST_DUR }]) > lateAt(k, insertions));
  // Né spingere oltre la chiusura un intervento che ci stava: la pausa si fa dopo.
  const wouldMissClosing = (beforeIndex) => rows.some((r, k) => {
    const closes = k >= beforeIndex && !r.stopPart ? closesAt(r) : null;
    if (closes == null) return false;
    const end = parseTime(r.serviceEndTime);
    return end + lateAt(k, insertions) <= closes
      && end + lateAt(k, [...insertions, { beforeIndex, duration: REST_DUR }]) > closes;
  });

  for (let i = 0; i < rows.length; i++) {
    // If lunch is inserted before this row, reset cumulative — lunch resets the rest-stop clock
    if (lunchIns && lunchIns.beforeIndex === i) {
      cumulative = 0;
      // Advance prevServiceEnd past lunch duration + travel to restaurant (for accurate post-lunch timings)
      prevServiceEnd = prevServiceEnd + lunchBreakMinutes + (lunchIns.travelMinutes || 0);
    }

    const row = rows[i];

    // User-picked break embedded as a regular stop: treat as break already taken.
    // Reset cumulative, advance time, skip rest-stop logic for this row.
    if (row.breakOrigin) {
      cumulative = 0;
      prevServiceEnd = parseTime(row.serviceEndTime) || prevServiceEnd;
      lastLat = row.lat ?? lastLat;
      lastLng = row.lng ?? lastLng;
      continue;
    }

    let remainingDrive = row.driveMinutes || 0;
    const workMin = row.durationMinutes || 0;
    let driveConsumed = 0;
    let noSpotFound = false;
    L(`[i=${i}] "${row.customer}" part=${row.stopPart||"-"} hours="${row.openingHours||""}" drive=${remainingDrive}min work=${workMin}min cumul=${cumulative}`);

    // Mid-leg breaks
    while (remainingDrive > 0 && cumulative + remainingDrive >= REST_MIN) {
      const needed = Math.max(0, REST_MIN - cumulative);
      const fraction = needed / (row.driveMinutes || 1);
      const interpLat = (lastLat != null && row.lat != null) ? lastLat + (row.lat - lastLat) * fraction : (row.lat ?? lastLat);
      const interpLng = (lastLng != null && row.lng != null) ? lastLng + (row.lng - lastLng) * fraction : (row.lng ?? lastLng);
      const breakTime = prevServiceEnd + driveConsumed + needed;
      const valid = isValidBreakTime(breakTime);
      L(`  mid-leg needed=${needed}min breakTime=${formatTime(breakTime)} valid=${valid}`);
      if (!valid) break;
      const inserted = await tryInsert(i, interpLat, interpLng, lastLat, lastLng, row.lat, row.lng, driveConsumed + needed, breakTime);
      if (!inserted) { noSpotFound = true; break; }
      driveConsumed += needed;
      remainingDrive -= needed;
    }

    if (noSpotFound) {
      const minutesTried = Math.max(0, REST_MIN - cumulative);
      cumulative += Math.min(minutesTried, remainingDrive);
      L(`  noSpot: cumul→${cumulative}`);
    } else {
      cumulative += remainingDrive;
    }

    cumulative += workMin;
    prevServiceEnd = parseTime(row.serviceEndTime) || prevServiceEnd;
    L(`  post-work: cumul=${cumulative} prevEnd=${formatTime(prevServiceEnd)}`);

    // Gap tra mattina e pomeriggio (tappa spezzata per chiusura pranzo)
    // Se pranzo già piazzato oppure gap troppo breve per pranzo, usa il gap per una sosta
    const nextRow = rows[i + 1];
    if (row.stopPart === "morning" && nextRow?.stopPart === "afternoon" && nextRow.addressId === row.addressId) {
      const gapStart = parseTime(row.serviceEndTime);
      const gapEnd   = parseTime(nextRow.arrivalTime);
      const gapMin   = (gapStart != null && gapEnd != null) ? gapEnd - gapStart : 0;
      const lunchAlreadyPlaced = insertions.some(ins => ins.type === "lunch");
      const lunchPlannedInGap  = lunchAlreadyPlaced && insertions.find(ins => ins.type === "lunch")?.beforeIndex === i + 1;
      L(`  gap split: ${formatTime(gapStart)}-${formatTime(gapEnd)} (${gapMin}min) pranzo=${lunchAlreadyPlaced ? "già piazzato" : "non ancora"}`);
      if (!lunchPlannedInGap && gapMin >= REST_DUR + 5) {
        const breakTime = gapStart != null ? gapStart : prevServiceEnd;
        const valid = isValidBreakTime(breakTime);
        L(`  gap break: gapMin=${gapMin}min breakTime=${formatTime(breakTime)} valid=${valid}`);
        if (valid) {
          await tryInsert(i + 1, row.lat, row.lng, row.lat, row.lng, nextRow.lat, nextRow.lng, 0, breakTime);
        }
      }
    } else if (cumulative >= REST_MIN && i < rows.length - 1 && !nextRow?.breakOrigin) {
      const breakTime = prevServiceEnd;
      const valid = isValidBreakTime(breakTime);
      L(`  post-work break: breakTime=${formatTime(breakTime)} valid=${valid}`);
      if (valid) {
        // Cerca la sosta lungo il percorso verso la prossima tappa, non al punto di partenza.
        const nextDrive = nextRow?.driveMinutes || 60;
        const frac = Math.min(0.5, 20 / nextDrive);
        const searchLat = (row.lat != null && nextRow?.lat != null) ? row.lat + (nextRow.lat - row.lat) * frac : row.lat;
        const searchLng = (row.lng != null && nextRow?.lng != null) ? row.lng + (nextRow.lng - row.lng) * frac : row.lng;
        await tryInsert(i + 1, searchLat, searchLng, row.lat, row.lng, nextRow?.lat, nextRow?.lng, 0, breakTime);
      }
    }

    lastLat = row.lat;
    lastLng = row.lng;
  }

  // Ultima tratta verso casa: se cumulative >= REST_MIN e il momento è valido, prova una sosta
  if (cumulative >= REST_MIN) {
    const breakTime = prevServiceEnd;
    const valid = isValidBreakTime(breakTime);
    L(`  post-loop (finale): cumul=${cumulative} breakTime=${formatTime(breakTime)} valid=${valid}`);
    if (valid) {
      const lastRow = rows[rows.length - 1];
      // Cerca lungo la tratta verso casa, non al punto dell'ultima tappa
      const finalDrive = Math.max(30, finalArrival - prevServiceEnd);
      const frac = homeLat != null ? Math.min(0.5, 20 / finalDrive) : 0;
      const searchLat = (lastRow?.lat != null && homeLat != null) ? lastRow.lat + (homeLat - lastRow.lat) * frac : lastRow?.lat;
      const searchLng = (lastRow?.lng != null && homeLng != null) ? lastRow.lng + (homeLng - lastRow.lng) * frac : lastRow?.lng;
      await tryInsert(rows.length, searchLat, searchLng, lastRow?.lat, lastRow?.lng, homeLat, homeLng, 0, breakTime);
    }
  }

  // Il pranzo non può essere la PRIMA attività della giornata: se la giornata inizia dentro
  // la finestra pranzo, un pranzo verrebbe piazzato "in guida" prima della prima tappa
  // (beforeIndex 0) — prima si lavora, poi si mangia. Va scartato SOLO se è un pranzo in
  // guida (non `noTimeShift`): il pranzo consumato durante un'ATTESA forzata alla prima tappa
  // (arrivo anticipato / cliente chiuso) NON è "la prima attività" e resta valido.
  for (let k = insertions.length - 1; k >= 0; k--) {
    if (insertions[k].type === "lunch" && insertions[k].beforeIndex === 0
        && !insertions[k].noTimeShift && !insertions[k].userPlaced) {
      insertions.splice(k, 1);
    }
  }

  // ── 3. Applica inserzioni ────────────────────────────────────────────────────
  // Più pause sulla stessa tratta: in ordine di tempo. Il pranzo a orario fisso non ha un
  // driveOffset, la sua posizione nella tratta si ricava dall'ora.
  const offsetInLeg = (ins) => {
    if (!ins.lunchForFixed) return ins.driveOffset || 0;
    const legStart = parseTime(rows[ins.beforeIndex]?.departureTime ?? rows[ins.beforeIndex - 1]?.serviceEndTime ?? "");
    return legStart == null ? 0 : ins.fixedLunchAt - legStart;
  };
  const sortInsertions = () => insertions.sort((a, b) => a.beforeIndex - b.beforeIndex || offsetInLeg(a) - offsetInLeg(b));
  sortInsertions();

  const applyInsertions = () => {
  const result = [];
  let timeShift = 0;
  let extraDrive = 0, extraKm = 0; // guida e km in più dovuti alle deviazioni delle pause
  const shiftBefore = [];          // ritardo accumulato prima di ogni riga (serve al riallineamento del pranzo)
  let pending = [...insertions];
  // Un break "in guida" (pranzo/sosta a un locale sul percorso verso la tappa seguente)
  // condivide il tragitto con quella tappa: il tratto precedente→locale è parte del
  // tratto precedente→tappa. Senza assorbirlo, la guida verrebbe contata due volte
  // (travel del break + guida piena della tappa) creando un "vuoto" dopo il break.
  // Qui accumuliamo, per indice di tappa, i minuti di guida già "consumati" dal break.
  const driveAbsorb = new Map();
  let toAfternoon = null; // lavoro tolto alla mattina di una tappa spezzata: { minutes, row? }

  for (let i = 0; i <= rows.length; i++) {
    while (pending.length && pending[0].beforeIndex === i) {
      const brk = pending.shift();
      let refDep, brkEnd;
      const travelMin = brk.lunchForFixed ? 0 : (brk.travelMinutes || 0);
      const travelKm = brk.lunchForFixed ? 0 : (brk.travelKm || 0);
      const detourMin = brk.lunchForFixed ? (brk.detourMin || 0) : 0; // a/r, si recupera dopo il pranzo
      const detourKm = brk.lunchForFixed ? (brk.detourKm || 0) : 0;
      if (brk.lunchForFixed) {
        // Pranzo a orario fisso: all'ora indicata, ma mai prima che sia finito quello che lo
        // precede (le soste inserite prima possono aver fatto tardi: si accavallavano).
        const anchored = rows[i - 1]?.fixedWindow && rows[i - 1]?.stopPart === "morning" && !rows[i - 1]?.dynamicSplit;
        const prevEnd = toAfternoon?.row ? parseTime(toAfternoon.row.arrivalTime)
          : result.length ? parseTime(result.at(-1).serviceEndTime) : null;
        refDep = anchored || prevEnd == null ? brk.fixedLunchAt : Math.max(brk.fixedLunchAt, prevEnd);
        brkEnd = refDep + brk.duration;
      } else {
        const baseDep = i < rows.length
          ? parseTime(rows[i].departureTime) + timeShift
          : parseTime(rows[rows.length - 1].serviceEndTime) + timeShift;
        refDep = baseDep + (brk.driveOffset || 0);
        brkEnd = refDep + travelMin + brk.duration;
      }
      result.push({
        type: brk.type,
        stopNumber: null,
        customer: brk.customer || "",
        location: brk.location || "",
        address: brk.address || "",
        lat: brk.lat ?? null,
        lng: brk.lng ?? null,
        weeklyHours: brk.weeklyHours || null,
        notes: brk.notes || "",
        addressId: brk.addressId ?? null,
        placeAssigned: brk.placeAssigned === true,
        userPicked: brk.userPicked === true, // locale pranzo scelto a mano: persiste per il replan/riapertura
        departureTime: formatTime(refDep),
        arrivalTime: formatTime(refDep + travelMin),
        serviceStartTime: formatTime(refDep + travelMin),
        serviceEndTime: formatTime(brkEnd),
        durationMinutes: brk.duration,
        warnings: brk.warnings || [],
        driveMinutes: travelMin + detourMin,
        baseDriveMinutes: travelMin + detourMin,
        driveBufferMinutes: 0,
        km: Number((travelKm + detourKm).toFixed(1)),
        legSource: "break"
      });
      // Assorbimento guida: se il break è "in guida" verso la tappa rows[i] (locale sul
      // percorso, non orario fisso), il tratto precedente→locale sovrappone la guida
      // precedente→tappa. Riduciamo la guida residua della tappa e NON contiamo travelMin
      // due volte nello shift (solo l'eventuale extra fuori corridoio + la durata pausa).
      let absorb = 0;
      const followStop = i < rows.length ? rows[i] : null;
      const canAbsorb = !brk.lunchForFixed && travelMin > 0 && followStop && !followStop.type
        && !(followStop.stopPart === "afternoon" && !followStop.dynamicSplit)
        && !followStop.fixedWindow;
      if (canAbsorb) {
        const already = driveAbsorb.get(i) || 0;
        absorb = Math.min(travelMin, Math.max(0, (followStop.driveMinutes || 0) - already));
        if (absorb > 0) driveAbsorb.set(i, already + absorb);
      }
      if (!brk.noTimeShift) timeShift += (travelMin - absorb) + brk.duration + detourMin;
      extraDrive += travelMin - absorb + detourMin;
      extraKm += detourKm + (travelMin > 0 ? travelKm * (travelMin - absorb) / travelMin : 0);
      // La tappa che segue non può cominciare finché il pranzo non è finito.
      if (brk.lunchForFixed && followStop && !followStop.fixedWindow
          && !(followStop.stopPart === "afternoon" && !followStop.dynamicSplit)) {
        const arr = parseTime(followStop.arrivalTime), svc = parseTime(followStop.serviceStartTime);
        const freeAt = brkEnd + detourMin;
        if (arr != null && svc != null && Math.max(arr + timeShift, svc) < freeAt) timeShift = freeAt - arr;
      }
    }
    if (i < rows.length) {
      const r = rows[i];
      let retimed = false; // inizio o fine scelti qui sotto, non solo spostati del ritardo
      shiftBefore[i] = timeShift;
      if (r.breakOrigin) {
        // Emit user-picked break as a break row (type:"rest"/"lunch") with shifted times
        const s = shiftRowTimes(r, timeShift);
        result.push({
          type: r.breakOrigin,
          stopUid: r.stopUid, // la riconosce il riordino manuale
          stopNumber: null,
          customer: r.customer || "",
          location: r.location || "",
          address: r.address || "",
          lat: r.lat ?? null,
          lng: r.lng ?? null,
          weeklyHours: r.weeklyHours || null,
          notes: r.notes || "",
          addressId: r.addressId ?? null,
          placeAssigned: true,
          userPicked: true,
          departureTime: s.departureTime,
          arrivalTime: s.arrivalTime,
          serviceStartTime: s.serviceStartTime,
          serviceEndTime: s.serviceEndTime,
          durationMinutes: r.durationMinutes,
          warnings: r.warnings || [],
          driveMinutes: r.driveMinutes,
          baseDriveMinutes: r.baseDriveMinutes ?? r.driveMinutes,
          driveBufferMinutes: r.driveBufferMinutes ?? 0,
          km: r.km,
          legSource: r.legSource
        });
      } else {
        let shifted = shiftRowTimes(rows[i], timeShift);
        const closes = closesAt(r);
        // Tappa a cavallo della chiusura: le pause accorciano la mattina, non la chiusura (il
        // lavoro finiva "a negozio chiuso"). Quello che manca si fa alla riapertura.
        const cutsMorning = timeShift > 0 && closes != null && r.stopPart === "morning" && !r.dynamicSplit
          && rows[i + 1]?.stopPart === "afternoon" && !rows[i + 1].dynamicSplit && rows[i + 1].stopUid === r.stopUid;
        if (cutsMorning) {
          const left = parseTime(r.serviceEndTime) - parseTime(shifted.serviceStartTime);
          const minutes = Number(r.durationMinutes) - Math.max(0, left);
          if (left >= SHORT_SLICE) {
            if (minutes > 0) toAfternoon = { minutes };
            shifted = { ...shifted, durationMinutes: Number(r.durationMinutes) - Math.max(0, minutes), serviceEndTime: r.serviceEndTime };
            retimed = true;
          } else {
            toAfternoon = { minutes: Number(r.durationMinutes), row: shifted };
          }
        }
        if (r.stopPart === "afternoon" && toAfternoon) {
          const total = Number(r.durationMinutes) + toAfternoon.minutes;
          shifted = { ...shifted, durationMinutes: total, serviceEndTime: formatTime(parseTime(r.serviceStartTime) + total) };
        }
        // Le pause l'hanno spinta dentro la chiusura: si comincia alla riapertura.
        if (timeShift > 0 && closes != null && !r.stopPart) {
          const from = parseTime(shifted.serviceStartTime), len = Number(r.durationMinutes), wins = getWindows(r);
          const next = wins.some((w) => w.start <= from && from + len <= w.end + CLOSE_TOLERANCE) ? null
            : wins.find((w) => w.start > from && w.start + len <= w.end);
          if (next) {
            shifted = { ...shifted, serviceStartTime: formatTime(next.start), serviceEndTime: formatTime(next.start + len),
              warnings: [...(shifted.warnings || []), { msg: "intervento spostato alla riapertura", level: "info" }] };
            retimed = true;
          }
        }
        // Ripresa pomeridiana a orario assoluto: se quello che la precede finisce più tardi
        // (pranzo più lungo della chiusura, soste del mattino), si riprende solo dopo.
        if (r.stopPart === "afternoon" && !r.dynamicSplit && result.length) {
          const late = parseTime(result.at(-1).serviceEndTime) - parseTime(r.serviceStartTime);
          if (late > 0) {
            const plus = (t) => formatTime(parseTime(t) + late);
            shifted = { ...shifted, arrivalTime: plus(r.arrivalTime), serviceStartTime: plus(r.serviceStartTime), serviceEndTime: plus(shifted.serviceEndTime) };
          }
        }
        // Pausa fatta a metà strada: si riparte quando è finita, non all'inizio della tratta.
        if (result.length && parseTime(result.at(-1).serviceEndTime) > parseTime(shifted.departureTime)) {
          shifted = { ...shifted, departureTime: result.at(-1).serviceEndTime };
        }
        const ab = driveAbsorb.get(i) || 0;
        if (ab > 0) {
          const origDrive = shifted.driveMinutes || 0;
          const nd = Math.max(0, origDrive - ab);
          shifted = {
            ...shifted,
            driveMinutes: nd,
            baseDriveMinutes: Math.max(0, (shifted.baseDriveMinutes ?? origDrive) - ab),
            km: origDrive > 0 ? Number(((shifted.km || 0) * nd / origDrive).toFixed(1)) : (shifted.km || 0)
          };
        }
        if (toAfternoon?.row && r.stopPart === "morning") {
          // Della mattina non resta nulla di utile: la tappa si fa tutta alla riapertura.
          toAfternoon.row = shifted;
          continue;
        }
        if (toAfternoon?.row) {
          const { stopPart, ...whole } = toAfternoon.row;
          shifted = { ...whole, serviceStartTime: shifted.serviceStartTime, serviceEndTime: shifted.serviceEndTime, durationMinutes: shifted.durationMinutes,
            warnings: [...(whole.warnings || []), { msg: "intervento spostato alla riapertura", level: "info" }] };
        }
        // Qualunque pausa può portare un intervento fuori dall'orario del cliente: va sempre
        // detto (prima succedeva solo per le tappe con un'attesa davanti).
        if (closes != null) {
          const from = parseTime(shifted.serviceStartTime), to = parseTime(shifted.serviceEndTime), wins = getWindows(r);
          if (to > from && !wins.some((w) => w.start <= from && to <= w.end)
              && !(shifted.warnings || []).some((w) => /chiusura|orario massimo/.test(w.msg || w))) {
            const msg = wins.some((w) => w.userTo && w.end === closes)
              ? "intervento oltre l'orario massimo richiesto" : "le pause portano l'intervento oltre la chiusura";
            shifted = { ...shifted, warnings: [...(shifted.warnings || []), { msg, level: "warn" }] };
          }
        }
        result.push(shifted);
      }
      // An afternoon split part (opening-hours or fixed-window) has absolute service
      // times, and subsequent stops were planned from its absolute end. Breaks before
      // it are absorbed by the midday closure gap → reset the shift. Same for a
      // non-split fixed-window stop.
      const absoluteAfternoon = r.stopPart === "afternoon" && !r.dynamicSplit;
      const fixedSingle = r.fixedWindow && !r.dynamicSplit && !r.stopPart;
      if (r.stopPart === "afternoon") toAfternoon = null;
      if (absoluteAfternoon || fixedSingle || retimed) {
        // Orario rispettato → il ritardo è assorbito; altrimenti resta quello residuo.
        timeShift = Math.max(0, parseTime(result.at(-1).serviceEndTime) - parseTime(r.serviceEndTime));
      }
      // After a stop with opening-hour wait time, the wait absorbs part of the accumulated timeShift.
      // Reduce timeShift by the wait time so subsequent stops aren't over-shifted.
      else if (!r.fixedWindow) {
        const origArr = parseTime(r.arrivalTime);
        const origSvc = parseTime(r.serviceStartTime);
        if (origSvc != null && origArr != null && origSvc > origArr) {
          const waitMin = origSvc - origArr;
          timeShift = Math.max(0, timeShift - waitMin);
        }
      }
    }
  }

  return { result, timeShift, shiftBefore, extraDrive, extraKm };
  };

  let applied = applyInsertions();
  // Tappa spezzata dal pranzo a orario fisso, con soste PRIMA della tappa: il ritardo delle
  // soste va tolto alla parte del mattino e aggiunto al pomeriggio, così il pranzo resta
  // all'ora chiesta e la durata totale non cambia. Se del mattino non resta quasi nulla, la
  // tappa si fa tutta dopo il pranzo.
  const fixedLunch = insertions.find(ins => ins.type === "lunch" && ins.lunchForFixed && !ins.noTimeShift);
  const mIdx = fixedLunch ? fixedLunch.beforeIndex - 1 : -1;
  if (mIdx >= 0 && rows[mIdx]?.dynamicSplit && rows[mIdx].stopPart === "morning") {
    const mor = rows[mIdx], aft = rows[mIdx + 1];
    const total = Number(mor.durationMinutes) + Number(aft.durationMinutes);
    const planned = parseTime(mor.serviceStartTime);
    const actual = parseTime(shiftRowTimes(mor, applied.shiftBefore[mIdx] || 0).serviceStartTime);
    const delay = actual - planned;
    if (delay > 0) {
      const morningLen = fixedLunch.fixedLunchAt - actual;
      if (morningLen >= 15) {
        const cut = fixedLunch.fixedLunchAt - delay; // in tempi "senza pause": dopo lo slittamento cade all'ora del pranzo
        rows[mIdx] = { ...mor, durationMinutes: morningLen, serviceEndTime: formatTime(cut) };
        rows[mIdx + 1] = { ...aft, durationMinutes: total - morningLen, departureTime: formatTime(cut), arrivalTime: formatTime(cut), serviceStartTime: formatTime(cut) };
        L(`  riallineo il pranzo: ${delay}min di soste prima di "${mor.customer}" → mattina ${morningLen}min, pomeriggio ${total - morningLen}min`);
      } else {
        const { stopPart, dynamicSplit, lunchIncluded, ...whole } = mor;
        rows.splice(mIdx, 2, { ...whole, durationMinutes: total, serviceEndTime: aft.serviceEndTime });
        for (const ins of insertions) if (ins.beforeIndex > mIdx) ins.beforeIndex -= 1;
        sortInsertions();
        L(`  riallineo il pranzo: soste prima di "${mor.customer}" per ${delay}min → pranzo e poi tappa intera`);
      }
      applied = applyInsertions();
    }
  }

  L(`=== FINE: ${insertions.length} inserzioni timeShift=${applied.timeShift}min ===`);
  return { rows: applied.result, addedMinutes: applied.timeShift, extraDrive: applied.extraDrive, extraKm: applied.extraKm, debugLog };
}

function targetArrivalOf(payload, timingMode) {
  return timingMode === "arrive_at"
    ? parseTime(payload.firstArrivalTime || payload.firstArrivalRequired || "")
    : null;
}

// Data di oggi in Italia: il server gira in UTC, e tra mezzanotte e l'1-2 "oggi" era ieri.
export function todayInItaly(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export async function planRoute(payload, settings, restStops = []) {
  const scheduledDate = payload.scheduledDate || todayInItaly();
  // JS getDay(): 0=Sun,1=Mon,...,6=Sat — matches Google Places periods
  const dayOfWeek = new Date(scheduledDate + "T12:00:00").getDay();
  const stops = (payload.stops || []).map((s, i) => normalizeStop(s, i, dayOfWeek));
  if (!payload.start?.address && !payload.start?.fullAddress) {
    throw Object.assign(new Error("Inserisci un punto di partenza."), { status: 400 });
  }
  if (!stops.length) {
    throw Object.assign(new Error("Aggiungi almeno una tappa."), { status: 400 });
  }

  const end = payload.end?.sameAsStart
    ? payload.start
    : payload.end?.address || payload.end?.fullAddress
      ? payload.end
      : payload.start;

  const nodes = [
    {
      label: payload.start?.label || "Partenza",
      fullAddress: payload.start?.address || payload.start?.fullAddress,
      lat: payload.start?.lat ?? null,
      lng: payload.start?.lng ?? null
    },
    ...stops.map((stop) => ({
      label: `${stop.customer} ${stop.location}`.trim(),
      customer: stop.customer,
      location: stop.location,
      fullAddress: stop.fullAddress,
      lat: stop.lat,
      lng: stop.lng
    })),
    {
      label: end?.label || "Arrivo",
      fullAddress: end?.address || end?.fullAddress,
      lat: end?.lat ?? null,
      lng: end?.lng ?? null
    }
  ];

  const stopsWithNodeIndex = stops.map((stop, index) => ({ ...stop, nodeIndex: index + 1 }));

  // Ensure every stop has coordinates so Places API searches the right area.
  // resolvePlace geocodes from the stop's address when lat/lng are missing/zero.
  await Promise.all(stopsWithNodeIndex.map(async stop => {
    if (!stop.lat || !stop.lng) {
      try {
        const coord = await resolvePlace(stop);
        stop.lat = coord.lat;
        stop.lng = coord.lng;
      } catch { /* leave as null */ }
    }
  }));

  const matrix = await buildLegMatrix(nodes, settings?.driveMarkupMinPerHour ?? 10);
  const startMinutes = parseTime(payload.startTime || payload.start?.time || "");
  const timingMode = payload.timingMode || "first_open_minus";
  const arrivalLeadMinutes = Number(payload.arrivalLeadMinutes ?? 10);
  // L'orario di arrivo target vale SOLO in "arrivo a orario fisso". In ogni altra modalità un
  // firstArrivalTime residuo nel payload (giro nato in quella modalità, valore predefinito
  // mandato dal client) spostava la partenza e bloccava la prima tappa: il giro risultava
  // "non ottimizzato".
  const firstArrivalRequired = targetArrivalOf(payload, timingMode);
  const rates = {
    kmRate: Number(payload.rates?.kmRate ?? settings.kmRate),
    driveHourRate: Number(payload.rates?.driveHourRate ?? settings.driveHourRate),
    workHourRate: Number(payload.rates?.workHourRate ?? settings.workHourRate)
  };

  // Tappe in testa che non si spostano: quelle già fatte oggi, nell'ordine in cui sono, e subito dopo
  // quella da fare per prima. Si sistema solo il resto della giornata.
  const alreadyDone = new Set(payload.doneStopUids || []);
  let locked = 0;
  while (locked < stopsWithNodeIndex.length && alreadyDone.has(stopsWithNodeIndex[locked].uid)) locked += 1;
  const fixedFirstIdx = stopsWithNodeIndex.findIndex(s => s.fixedFirst === true);
  if (fixedFirstIdx >= locked) {
    stopsWithNodeIndex.splice(locked, 0, ...stopsWithNodeIndex.splice(fixedFirstIdx, 1));
    locked += 1;
  }
  if (firstArrivalRequired !== null) locked = Math.max(locked, 1);
  const head = stopsWithNodeIndex.slice(0, locked);
  const reorderable = stopsWithNodeIndex.slice(locked);

  const maxReturnMinutes = parseTime(payload.departureLatest || ""); // "Rientro max" del giro
  const _lb = payload.lunchBreak;
  const lunchBreakEnabled = (_lb === false || _lb === "false" || _lb === "off") ? false
    : (_lb === true || _lb === "true" || _lb === "on") ? true
    : settings.lunchBreakEnabled !== false;
  const lunchBreakMinutes = Number(payload.lunchBreakMinutes ?? settings.lunchBreakMinutes ?? 45);
  const _parseLunchT = v => { if (v == null) return null; if (typeof v === "number") return v; const [h, m] = String(v).split(":"); return Number(h) * 60 + Number(m || 0); };
  const lunchOpenMin = _parseLunchT(settings?.lunchOpenTime) ?? (11 * 60 + 30);
  const lunchCloseMin = _parseLunchT(settings?.lunchCloseTime) ?? (14 * 60);
  const lunchFixedTime = payload.lunchFixedTime && String(payload.lunchFixedTime).trim() ? payload.lunchFixedTime : null;
  const context = { nodes, matrix, startMinutes, firstArrivalRequired, rates, timingMode, arrivalLeadMinutes, maxReturnMinutes,
                    lunchEnabled: lunchBreakEnabled, lunchOpen: lunchOpenMin, lunchClose: lunchCloseMin, lunchDuration: lunchBreakMinutes };
  const manualOrder = Boolean(payload.manualOrder || payload.lockOrder);
  const withHead = (partial) => [...head, ...partial];
  const scoreOf = (partial) => evaluateOrder(withHead(partial), context).score;
  // Tappe aggiunte a un giro già fatto: l'ordine esistente non si tocca, loro vanno dove conviene
  // (prima finivano sempre in fondo, anche se erano accanto alla prima).
  const added = new Set(manualOrder ? payload.insertStopUids || [] : []);
  const candidateOrders = manualOrder
    ? [insertStops(reorderable.filter(s => !added.has(s.uid)), reorderable.filter(s => added.has(s.uid)), scoreOf)]
    : reorderable.length <= MAX_EXACT_STOPS
      ? permute(reorderable)
      : nearestOrders(reorderable, context).map(order => improveOrder(order, scoreOf));

  let best = null;
  for (const partial of candidateOrders) {
    const evaluated = evaluateOrder(withHead(partial), context);
    if (!best || evaluated.score < best.score) best = evaluated;
  }

  // Insert lunch break and rest stops into the timeline.
  // Soste/ristoranti salvati in archivio: usati per riempire le pause come vere tappe.
  const activeRestStops = restStops.filter(s => s.addressType === "rest" || s.isRestStop);
  const activeRestaurantStops = restStops.filter(s => s.addressType === "restaurant" || s.isLunchStop);
  const { rows: enrichedRows, addedMinutes, extraDrive, extraKm, debugLog } = await insertBreaks(best.rows, {
    lunchBreakEnabled, lunchBreakMinutes, lunchFixedTime,
    lunchFixedSpot: payload.lunchFixedSpot || null,
    lunchBeforeStopUid: payload.lunchBeforeStopUid || null, // posizione del pranzo scelta col riordino
    restBreaksEnabled: payload.restBreaks !== false, // false → nessuna sosta automatica per questo giro

    restStops: activeRestStops,
    restaurantStops: activeRestaurantStops,
    dayStart: parseTime(best.summary.dayStart),
    // Rientro VERO: col "rientro massimo" al suo posto, "niente pause nell'ultima ora prima di
    // rientrare" non valeva più (sosta a mezz'ora da casa in ogni giro che finiva presto).
    finalArrival: parseTime(best.finalLeg.arrivalTime),
    restIntervalMin: settings?.restIntervalMin ?? 120,
    restMaxDeviationMin: settings?.restMaxDeviationMin ?? 40,
    restDurationMin: settings?.restDurationMin ?? 15,
    earliestBreakTime: settings?.earliestBreakTime != null ? parseTime(settings.earliestBreakTime) : (8 * 60),
    maxDetourMin: settings?.maxDetourMin ?? 10,
    lunchOpenTime: settings?.lunchOpenTime ?? "11:30",
    lunchCloseTime: settings?.lunchCloseTime ?? "14:00",
    noBreakEarlyMin: settings?.noBreakEarlyMin ?? 120,
    noBreakBeforeHomeMin: settings?.noBreakBeforeHomeMin ?? 60,
    noBreakBeforeLunchMin: settings?.noBreakBeforeLunchMin ?? 60,
    noBreakAfterLunchMin: settings?.noBreakAfterLunchMin ?? 120,
    scheduledDate,
    homeLat: end?.lat ?? null,
    homeLng: end?.lng ?? null
  });
  best = {
    ...best,
    rows: enrichedRows,
    finalLeg: {
      ...best.finalLeg,
      departureTime: enrichedRows.at(-1).serviceEndTime, // si riparte quando finisce l'ultima attività
      arrivalTime: formatTime(parseTime(best.finalLeg.arrivalTime) + addedMinutes)
    },
    summary: (() => {
      // Solo la guida IN PIÙ delle deviazioni: il tratto verso un locale lungo la strada è già
      // dentro la guida verso la tappa successiva, e le soste scelte a mano sono già tappe.
      const totalDriveMinutes = best.summary.totalDriveMinutes + extraDrive;
      const totalKm = Number((best.summary.totalKm + extraKm).toFixed(1));
      const costKm = Number((best.summary.costKm + extraKm * rates.kmRate).toFixed(2));
      const costDrive = Number((best.summary.costDrive + (extraDrive / 60) * rates.driveHourRate).toFixed(2));
      const homeAt = parseTime(best.summary.dayStart) + best.summary.totalDayMinutes + addedMinutes;
      const warnings = (best.summary.warnings || []).filter(w => (w.msg || w) !== MAX_RETURN_MSG);
      if (maxReturnMinutes != null && homeAt > maxReturnMinutes) {
        warnings.push({ msg: `rientro alle ${formatTime(homeAt)}, oltre il massimo delle ${formatTime(maxReturnMinutes)}`, level: "warn" });
      }
      return {
        ...best.summary,
        warnings,
        totalKm,
        costKm,
        costDrive,
        totalCost: Number((costKm + costDrive + best.summary.costWork).toFixed(2)),
        totalDriveMinutes,
        totalDriveHours: minutesToHours(totalDriveMinutes),
        dayEnd: formatTime(parseTime(best.summary.dayEnd) + addedMinutes),
        totalDayMinutes: best.summary.totalDayMinutes + addedMinutes
      };
    })()
  };

  return {
    id: null,
    generatedAt: new Date().toISOString(),
    scheduledDate,
    start: payload.start,
    end,
    startTime: payload.startTime || payload.start?.time || "",
    timingMode,
    arrivalLeadMinutes,
    firstArrivalTime: payload.firstArrivalTime || payload.firstArrivalRequired || "",
    firstArrivalRequired: payload.firstArrivalRequired || "",
    manualOrder,
    userOrder: payload.userOrder === true, // ordine deciso dall'utente: resta anche cambiando data
    rows: best.rows,
    // plannedStops rappresenta le tappe ORIGINALI del giro (una per tappa), non le
    // righe interne del programma: le tappe spezzate mattina/pomeriggio vanno riunite
    // in una sola voce con la durata TOTALE, altrimenti i percorsi che ricostruiscono
    // il giro da plannedStops (riprogramma data, cambio data) perderebbero la durata
    // personalizzata trattando i due tronconi come tappe separate.
    plannedStops: (() => {
      const byStop = new Map();
      const order = [];
      for (const row of best.rows) {
        if (row.type) continue; // salta pause/soste
        const key = row.stopUid || `idx-${order.length}`;
        if (!byStop.has(key)) {
          byStop.set(key, {
            uid: row.stopUid,
            addressId: row.addressId,
            customer: row.customer,
            location: row.location,
            fullAddress: row.address,
            notes: row.notes,
            ...contactOf(row),
            durationMinutes: 0,
            openMorning: row.openMorning,
            closeMorning: row.closeMorning,
            openAfternoon: row.openAfternoon,
            closeAfternoon: row.closeAfternoon,
            weeklyHours: row.weeklyHours || null,
            timeFrom: row.timeFrom || "",
            timeTo: row.timeTo || "",
            timeWindowMode: row.timeWindowMode || "available",
            ignoreHours: row.ignoreHours === true,
            fixedFirst: row.fixedFirst === true,
            lat: row.lat,
            lng: row.lng,
            recognized: Boolean(row.addressId)
          });
          order.push(key);
        }
        byStop.get(key).durationMinutes += Number(row.durationMinutes || 0);
      }
      return order.map((k) => {
        const s = byStop.get(k);
        if (!s.durationMinutes) s.durationMinutes = 45;
        return s;
      });
    })(),
    finalLeg: best.finalLeg,
    summary: best.summary,
    rates,
    lunchBreak: lunchBreakEnabled,
    lunchBreakMinutes,
    lunchFixedTime: lunchFixedTime || "",
    // Posizione del pranzo scelta col riordino: va restituita (e quindi salvata) o si
    // perderebbe al ricalcolo successivo, tornando alla posizione automatica.
    lunchBeforeStopUid: payload.lunchBeforeStopUid || "",
    restBreaks: payload.restBreaks !== false, // stato soste automatiche del giro (persiste al salvataggio/riapertura)
    maxReturnTime: payload.departureLatest || "",
    mapMode: [...new Set(best.rows.map((row) => row.legSource).concat(best.finalLeg.source))].join(", "),
    debugLog: debugLog || []
  };
}

// Valutazione "solo tempi" di una giornata con ordine BLOCCATO, per il multi-giorno.
// Riusa la STESSA logica di scheduling del motore reale (normalizeStop → buildLegMatrix con cache
// → evaluateOrder → scheduleStop: orari di apertura, chiusure, tolleranza, spezzare interventi)
// ma SALTA insertBreaks: niente lookup Places per ristoranti/soste, così può essere chiamata molte
// volte come oracolo di fattibilità senza moltiplicare le chiamate. Pranzo e soste sono conteggiati
// come ALLOWANCE di tempo — coerente col motore reale, dove le pause spostano in avanti l'orario di
// fine mentre le chiusure sono già valutate da scheduleStop sul programma pre-pause.
// Restituisce: dayEndMin (fine pre-pause), dayEndWithBreaks (con allowance pause), driveMin e le
// tappe servite oltre la chiusura (stesse warning del motore reale). I tempi sono quelli reali (cache).
export async function evaluateDayTiming(payload, settings = {}) {
  const scheduledDate = payload.scheduledDate || todayInItaly();
  const dayOfWeek = new Date(scheduledDate + "T12:00:00").getDay();
  const stops = (payload.stops || []).map((s, i) => normalizeStop(s, i, dayOfWeek));
  if (!stops.length) return { ok: false, dayEndMin: null, dayEndWithBreaks: null, driveMin: 0, lateStops: [] };
  const start = payload.start || {};
  const end = payload.end?.sameAsStart ? start : (payload.end?.address || payload.end?.fullAddress ? payload.end : start);
  const nodes = [
    { label: "Partenza", fullAddress: start.address || start.fullAddress, lat: start.lat ?? null, lng: start.lng ?? null },
    ...stops.map((stop) => ({ label: `${stop.customer} ${stop.location}`.trim(), customer: stop.customer, location: stop.location, fullAddress: stop.fullAddress, lat: stop.lat, lng: stop.lng })),
    { label: "Arrivo", fullAddress: end.address || end.fullAddress, lat: end.lat ?? null, lng: end.lng ?? null }
  ];
  const stopsWithNodeIndex = stops.map((stop, index) => ({ ...stop, nodeIndex: index + 1 }));
  await Promise.all(stopsWithNodeIndex.map(async (stop) => {
    if (!stop.lat || !stop.lng) { try { const c = await resolvePlace(stop); stop.lat = c.lat; stop.lng = c.lng; } catch { /* leave null */ } }
  }));
  const matrix = await buildLegMatrix(nodes, settings?.driveMarkupMinPerHour ?? 10);
  const context = {
    nodes, matrix,
    startMinutes: parseTime(payload.startTime || payload.start?.time || ""),
    firstArrivalRequired: targetArrivalOf(payload, payload.timingMode || "first_open_minus"),
    rates: { kmRate: 0, driveHourRate: 0, workHourRate: 0 },
    timingMode: payload.timingMode || "first_open_minus",
    arrivalLeadMinutes: Number(payload.arrivalLeadMinutes ?? 10),
    maxReturnMinutes: parseTime(payload.departureLatest || ""),
    lunchEnabled: false, lunchOpen: 0, lunchClose: 0, lunchDuration: 0
  };
  // Ordine BLOCCATO: il multi-giorno passa già le tappe nell'ordine far-first da valutare.
  const evaluated = evaluateOrder(stopsWithNodeIndex, context);
  const dayEndMin = parseTime(evaluated.summary.dayEnd);

  // Allowance pause (come il motore reale): pranzo se abilitato + soste sui tragitti lunghi.
  const lunchEnabled = settings.lunchBreakEnabled !== false && payload.lunchBreak !== false;
  let lunchMin = lunchEnabled ? Number(payload.lunchBreakMinutes ?? settings.lunchBreakMinutes ?? 45) : 0;
  // PRANZO NELL'ATTESA (v5.105): il motore reale consuma il pranzo dentro un'ATTESA forzata
  // (arrivo prima dell'apertura pomeridiana, es. Ortisei: arrivi ~13:05, apre 14:45) SENZA
  // spostare la fine giornata (noTimeShift). Senza questo, l'oracolo sommava pranzo+attesa e
  // sovrastimava di ~1h (Diagnostica 2026-07-12: oracolo "rientro 18:50" vs planRoute reale
  // 17:20 sulla giornata Nord+Ortisei). Se il programma contiene un'attesa capiente che
  // interseca la finestra pranzo, il pranzo NON si aggiunge in coda.
  if (lunchMin > 0) {
    const lunchOpen = parseTime(settings.lunchOpenTime || "11:30") ?? 690;
    const lunchClose = parseTime(settings.lunchCloseTime || "14:00") ?? 840;
    for (const r of evaluated.rows) {
      if (r.type) continue;
      const arr = parseTime(r.arrivalTime), svc = parseTime(r.serviceStartTime);
      if (arr == null || svc == null) continue;
      const wait = svc - arr;
      // stessa regola del planner reale (sez. 3b): attesa ≥ pranzo, arrivo prima della chiusura
      // della finestra pranzo, inizio servizio dopo la sua apertura → pranzo assorbito.
      if (wait >= lunchMin && arr < lunchClose && svc > lunchOpen) { lunchMin = 0; break; }
    }
  }
  const restInterval = Number(settings.restIntervalMin ?? 120);
  const restDur = Number(settings.restDurationMin ?? 15);
  const restMin = restInterval > 0 ? Math.floor((evaluated.summary.totalDriveMinutes || 0) / restInterval) * restDur : 0;
  const breakAllowance = lunchMin + restMin;

  const lateStops = [...new Set(
    evaluated.rows
      .filter((r) => !r.type && (r.warnings || []).some((w) => /chius|dopo l'orario|finestra|sede chiusa|orario massimo/.test(w.msg || w)
        && (w.msg || w) !== "arrivo prima della finestra disponibile"))
      .map((r) => r.location || r.customer || r.label)
  )];

  return {
    ok: true,
    dayEndMin,
    dayEndWithBreaks: dayEndMin != null ? dayEndMin + breakAllowance : null,
    breakAllowance,
    driveMin: evaluated.summary.totalDriveMinutes || 0,
    lateStops
  };
}
