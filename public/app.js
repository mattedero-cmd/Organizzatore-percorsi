// ── helpers ──────────────────────────────────────────────────────────────────

const app = document.querySelector("#app");
const toastEl = document.querySelector("#toast");

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function euro(value) {
  return new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(Number(value || 0));
}

function minsToHHMM(minutes) {
  const v = Number(minutes || 0);
  return `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
}
function hhmmToMins(str) {
  if (!str) return 0;
  // Accepts HH:MM, H:MM, or plain number (minutes)
  const m = String(str).match(/^(\d{1,2}):(\d{2})$/);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  return Math.max(0, Number(str) || 0);
}

function minutesLabel(minutes) {
  const value = Number(minutes || 0);
  const h = Math.floor(value / 60), m = value % 60;
  if (!h) return `${m} min`;
  if (!m) return `${h} h`;
  return `${h} h ${m} min`;
}

// ── SVG icon system ───────────────────────────────────────────────────────────
const _svg = (paths, s = 16) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const I = {
  trash:    (s) => _svg('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>', s),
  edit:     (s) => _svg('<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>', s),
  copy:     (s) => _svg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', s),
  play:     (s) => _svg('<polygon points="5 3 19 12 5 21 5 3"/>', s),
  navigate: (s) => _svg('<polygon points="3 11 22 2 13 21 11 13 3 11"/>', s),
  refresh:  (s) => _svg('<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/>', s),
  map:      (s) => _svg('<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>', s),
  pin:      (s) => _svg('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0Z"/><circle cx="12" cy="10" r="3"/>', s),
  briefcase:(s) => _svg('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>', s),
  phone:    (s) => _svg('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.28 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>', s),
  phoneLand:(s) => _svg('<path d="M15.05 5A5 5 0 0 1 19 8.95M15.05 1A9 9 0 0 1 23 8.94m-1 7.98v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.28 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>', s),
  email:    (s) => _svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>', s),
  close:    (s) => _svg('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', s),
  minus:    (s) => _svg('<line x1="5" y1="12" x2="19" y2="12"/>', s),
  chevron:  (s) => _svg('<polyline points="9 6 15 12 9 18"/>', s),
  calendar: (s) => _svg('<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/>', s),
  plus:     (s) => _svg('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>', s),
  arrowR:   (s) => _svg('<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>', s),
  arrowUp:  (s) => _svg('<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>', s),
  arrowDown:(s) => _svg('<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>', s),
  check:    (s) => _svg('<polyline points="20 6 9 17 4 12"/>', s),
  print:    (s) => _svg('<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>', s),
  share:    (s) => _svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>', s),
  location: (s) => _svg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>', s),
  contacts: (s) => _svg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', s),
  link:     (s) => _svg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', s),
  eye:      (s) => _svg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', s),
  eyeOff:   (s) => _svg('<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>', s),
  arrowLeft:(s) => _svg('<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>', s),
  save:     (s) => _svg('<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>', s),
  checkCircle:(s)=>_svg('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>', s),
  fork:     (s) => _svg('<line x1="8" y1="6" x2="8" y2="2"/><line x1="16" y1="6" x2="16" y2="2"/><path d="M8 6a4 4 0 0 0 0 8v8"/><path d="M16 6a4 4 0 0 1 0 8v-4h-4"/>', s),
  coffee:   (s) => _svg('<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/>', s),
  list:     (s) => _svg('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>', s),
  folder:   (s) => _svg('<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>', s),
  car:      (s) => _svg('<path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v9a2 2 0 0 1-2 2h-3"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>', s),
  wrench:   (s) => _svg('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>', s),
  upload:   (s) => _svg('<polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>', s),
  clock:    (s) => _svg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', s),
  lock:     (s) => _svg('<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', s),
  key:      (s) => _svg('<path d="m21 2-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"/>', s),
  whatsapp: (s) => _svg('<path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.122 1.532 5.851L0 24l6.318-1.508A11.955 11.955 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.816 9.816 0 0 1-5.034-1.387l-.36-.214-3.742.893.925-3.65-.235-.374A9.773 9.773 0 0 1 2.182 12C2.182 6.57 6.57 2.182 12 2.182c5.43 0 9.818 4.388 9.818 9.818 0 5.43-4.388 9.818-9.818 9.818z"/>', s),
  bookmark: (s) => _svg('<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>', s),
  search:   (s) => _svg('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', s),
  order:    (s) => _svg('<path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/>', s),
  euro:     (s) => _svg('<path d="M18 5.5A8 8 0 1 0 18 18.5M3 10h10M3 14h10"/>', s),
  note:     (s) => _svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>', s),
  mapPin:   (s) => _svg('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>', s),
};

function phoneIcon(type) {
  if (type === "fisso") return I.phoneLand(15);
  return I.phone(15);
}

function preferredPhone(a) {
  if (a.phonePreferred === "phone2" && a.phone2) return { number: a.phone2, type: a.phone2Type, name: a.phone2Name };
  if (a.phone) return { number: a.phone, type: a.phoneType, name: a.phoneName };
  if (a.phone2) return { number: a.phone2, type: a.phone2Type, name: a.phone2Name };
  return null;
}

// Arrotonda un orario "HH:MM" al multiplo di 5 minuti più vicino. L'attributo step="300"
// non vincola la ruota nativa dei time picker su iOS (mostra sempre scatti da 1 min), quindi
// arrotondiamo al volo quando il campo cambia — così gli orari sono sempre multipli di 5.
function snapTime5(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm || "");
  if (!m) return hhmm;
  let h = Number(m[1]), mi = Number(m[2]);
  mi = Math.round(mi / 5) * 5;
  if (mi >= 60) { mi = 0; h = (h + 1) % 24; }
  return String(h).padStart(2, "0") + ":" + String(mi).padStart(2, "0");
}

function formatPhoneForWhatsApp(phone) {
  let n = String(phone || "").replace(/[\s\-().+]/g, ""); // strip anche il '+'
  if (!n) return null;
  if (n.startsWith("00")) n = n.slice(2);
  if (!n.startsWith("39")) n = "39" + n;
  return n;
}

// Tipo telefono dal numero: cellulare IT inizia per 3 (dopo lo strip del prefisso 39).
function detectPhoneType(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  const local = digits.startsWith("39") ? digits.slice(2) : digits;
  return local.startsWith("3") ? "cell" : "fisso";
}

function parseTimeToMinutes(t) {
  // Accetta "HH:MM" o "HH.MM" e valida i range, come parseTime() del planner.
  const m = String(t || "").match(/^(\d{1,2})[:.](\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]), mm = Number(m[2]);
  if (h > 23 || mm > 59) return null;
  return h * 60 + mm;
}

// Data "YYYY-MM-DD" nel fuso del telefono. toISOString() è in UTC: tra mezzanotte e l'1-2 di
// notte "oggi" era ancora ieri.
function toISODate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function buildWhatsAppMessage(result, row) {
  const senderName = state.user?.nickname || state.user?.username || "";
  const scheduledDate = result.scheduledDate || "";
  const todayStr = toISODate();
  const isPast   = scheduledDate && scheduledDate < todayStr;
  const isToday  = scheduledDate === todayStr;
  // Past date or no date → no message
  if (isPast) return null;

  if (isToday) {
    // Use planned arrival as ETA. If already past → empty message.
    const planned = parseTimeToMinutes(row.arrivalTime);
    if (planned === null) return null;
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    if (planned <= nowMin) return null;
    const eta = planned;
    const etaH = Math.floor(eta / 60).toString().padStart(2, "0");
    const etaM = (eta % 60).toString().padStart(2, "0");
    const parts = [
      `Buongiorno,`,
      `sono ${senderName || "in arrivo"}`.trim() + ` e il mio arrivo è previsto intorno alle ore ${etaH}:${etaM}.`,
      "A presto."
    ];
    return parts.join(" ");
  } else {
    // Future date: appointment confirmation request
    const dateStr = scheduledDate ? (() => {
      const [, m, d] = scheduledDate.split("-");
      const MONTHS = ["gennaio","febbraio","marzo","aprile","maggio","giugno","luglio","agosto","settembre","ottobre","novembre","dicembre"];
      return `${Number(d)} ${MONTHS[Number(m) - 1]}`;
    })() : "";
    const timeStr = row.arrivalTime ? row.arrivalTime.slice(0, 5) : "";
    const parts = [
      `Buongiorno,`,
      `la contatto per chiedere disponibilità per l'intervento di (specificare)${dateStr ? " il " + dateStr : ""}${timeStr ? " alle ore " + timeStr : ""}.`,
      `Grazie, attendo conferma.`
    ];
    return parts.join(" ");
  }
}

function showToast(message, duration = 2800) {
  toastEl.textContent = message;
  toastEl.classList.remove("toast--action");
  toastEl.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.remove("show"), duration);
}
function hideToast() {
  clearTimeout(showToast._t);
  toastEl.classList.remove("show");
}
// Avviso con un pulsante (es. "Annulla"): resta di più e riceve i tocchi solo sul pulsante.
function showActionToast(message, label, run) {
  showToast(message, 6000);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = label;
  btn.onclick = () => { hideToast(); run(); };
  toastEl.append(btn);
  toastEl.classList.add("toast--action");
}

function showSpinner(msg = "Calcolo in corso…") {
  let el = document.getElementById("loading-overlay");
  if (!el) {
    el = document.createElement("div");
    el.id = "loading-overlay";
    document.body.appendChild(el);
  }
  el.innerHTML = `<div class="loading-box"><div class="loading-spinner"></div><p>${msg}</p></div>`;
  el.style.display = "flex";
}
function hideSpinner() {
  const el = document.getElementById("loading-overlay");
  if (el) el.style.display = "none";
}

function readForm(form) {
  return Object.fromEntries(new FormData(form).entries());
}

// ── IndexedDB local store ─────────────────────────────────────────────────────

const IDB_NAME = "percorsi-lavoro";
const IDB_VERSION = 2;
let _idb = null;

function openIdb() {
  if (_idb) return Promise.resolve(_idb);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = e => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains("addresses"))
        db.createObjectStore("addresses", { keyPath: "id", autoIncrement: true });
      if (!db.objectStoreNames.contains("routes"))
        db.createObjectStore("routes", { keyPath: "id", autoIncrement: true });
      if (!db.objectStoreNames.contains("settings"))
        db.createObjectStore("settings", { keyPath: "key" });
      if (!db.objectStoreNames.contains("folders"))
        db.createObjectStore("folders", { keyPath: "id", autoIncrement: true });
      if (!db.objectStoreNames.contains("multiday_plans"))
        db.createObjectStore("multiday_plans", { keyPath: "id", autoIncrement: true });
      // v2: coda durabile delle mutazioni da inviare al server (sync offline affidabile)
      if (!db.objectStoreNames.contains("outbox"))
        db.createObjectStore("outbox", { keyPath: "seq", autoIncrement: true });
    };
    req.onsuccess = e => { _idb = e.target.result; resolve(_idb); };
    req.onerror = () => reject(req.error);
  });
}

function idbGetAll(store) {
  return openIdb().then(db => new Promise((res, rej) => {
    const r = db.transaction(store, "readonly").objectStore(store).getAll();
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
}
function idbGet(store, key) {
  return openIdb().then(db => new Promise((res, rej) => {
    const r = db.transaction(store, "readonly").objectStore(store).get(key);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
}
function idbPut(store, value) {
  return openIdb().then(db => new Promise((res, rej) => {
    const r = db.transaction(store, "readwrite").objectStore(store).put(value);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
}
function idbAdd(store, value) {
  return openIdb().then(db => new Promise((res, rej) => {
    const r = db.transaction(store, "readwrite").objectStore(store).add(value);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
}
function idbDelete(store, key) {
  return openIdb().then(db => new Promise((res, rej) => {
    const r = db.transaction(store, "readwrite").objectStore(store).delete(key);
    r.onsuccess = () => res();
    r.onerror = () => rej(r.error);
  }));
}

// ONLINE-FIRST (v5.080, richiesta del titolare): il server è tornato la fonte dei
// dati, come prima della v5.065. NESSUN percorso è più gestito da IndexedDB:
// tutte le chiamate api() vanno al server. Il codice localApi/outbox/sync resta
// sotto, dormiente, solo per la BONIFICA una-tantum dell'outbox al primo login
// (le modifiche fatte offline durante il periodo di guasto non vanno perse).
const _LOCAL_PREFIXES = [];

function _isLocal() {
  return false;
}

function _addrMatches(addr, q) {
  if (!q) return true;
  const lo = q.toLowerCase();
  return ["customer", "activity", "location", "fullAddress", "notes"].some(k => (addr[k] || "").toLowerCase().includes(lo));
}

// Low-level server fetch (bypasses localApi routing, used for sync)
async function _serverFetch(path, options = {}) {
  const res = await fetch(window.location.origin + path, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
    signal: options.signal || timeoutSignal(options.timeoutMs || 30000)
  });
  if (!res.ok) {
    const err = new Error(`sync error ${res.status}`);
    err.status = res.status; // il chiamante distingue rifiuto permanente (4xx) da guasto temporaneo
    throw err;
  }
  return res.json().catch(() => ({}));
}

// Dopo una scrittura locale, accoda la mutazione nell'OUTBOX durabile (sopravvive a
// reload/offline) e prova a svuotarlo. Non più fire-and-forget: una scrittura/cancellazione
// fatta offline NON viene persa e verrà inviata al server al prossimo flush (online).
function _bgSync(path, options, localId) {
  if (!state._syncEnabled) return;
  const method = (options.method || "GET").toUpperCase();
  if (method === "GET") return;
  const store = _pathToStore(path.split("?")[0]);
  // recId: per POST è l'id locale appena creato; per PUT/PATCH/DELETE è l'id nel path.
  let recId = localId ?? null;
  if (recId == null) {
    const m = path.match(/\/(\d+)(?:\/[a-z-]+)?$/);
    if (m) recId = Number(m[1]);
  }
  _outboxEnqueue({ store, method, path, body: options.body || null, recId })
    .then(() => flushOutbox()).catch(() => {});
}

function _pathToStore(bare) {
  if (bare === "/api/addresses" || bare.startsWith("/api/addresses/")) return "addresses";
  if (bare === "/api/routes" || bare.startsWith("/api/routes/")) return "routes";
  if (bare === "/api/folders" || bare.startsWith("/api/folders/")) return "folders";
  if (bare === "/api/multiday-plans" || bare.startsWith("/api/multiday-plans/")) return "multiday_plans";
  return null;
}

function _outboxEnqueue(entry) {
  return idbAdd("outbox", entry); // seq autoincrement → ordine FIFO garantito
}

// Svuota l'outbox in ordine. Riconcilia gli id: quando il server assegna un id diverso
// a una POST, mappa recId→idServer per quel flush e sposta il record locale, così PUT/DELETE
// successivi della stessa entità (stesso flush) colpiscono l'id giusto. Si ferma al primo
// errore di rete e ritenta al flush successivo, preservando l'ordine.
let _flushing = false;
async function flushOutbox() {
  if (!state._syncEnabled || _flushing) return;
  _flushing = true;
  try {
    const entries = (await idbGetAll("outbox")).sort((a, b) => a.seq - b.seq);
    const idMap = {}; // recId locale → id server (entro questo flush)
    for (const e of entries) {
      try {
        let path = e.path;
        if (e.recId != null && idMap[e.recId] != null && idMap[e.recId] !== e.recId) {
          path = path.replace(new RegExp(`/${e.recId}(/|$)`), `/${idMap[e.recId]}$1`);
        }
        const resp = await _serverFetch(path, { method: e.method, body: e.body || undefined });
        if (e.method === "POST" && e.store && resp?.id != null && e.recId != null && resp.id !== e.recId) {
          idMap[e.recId] = resp.id;
          // Il remap del record locale è best-effort: se IndexedDB fa i capricci NON deve
          // bloccare la coda (la scrittura sul server è già riuscita).
          try {
            const rec = await idbGet(e.store, e.recId);
            if (rec) { await idbDelete(e.store, e.recId); await idbPut(e.store, { ...rec, id: resp.id }); }
          } catch { /* remap locale saltato */ }
        }
        await idbDelete("outbox", e.seq);
      } catch (err) {
        // Rifiuto PERMANENTE del server (4xx, tranne 408/429): ritentare è inutile e
        // avvelena la coda per sempre (bug confermato: una entry rifiutata in testa
        // bloccava tutte le successive e riprovava a ogni avvio → tempesta di richieste).
        const st = Number(err?.status || 0);
        if (st >= 400 && st < 500 && st !== 401 && st !== 408 && st !== 429) {
          console.warn(`Outbox: modifica rifiutata dal server (${st}) — scartata:`, e.method, e.path);
          await idbDelete("outbox", e.seq).catch(() => {});
          continue;
        }
        break; // guasto temporaneo (rete/5xx/timeout/401): riprova al prossimo flush mantenendo l'ordine
      }
    }
  } finally {
    _flushing = false;
  }
}

// Sync server → IndexedDB (pull). Chiamata all'avvio quando l'auth riesce.
// Prima svuota l'OUTBOX (così i delete/create/update offline raggiungono il server PRIMA
// del pull → niente "risurrezioni"), poi tira i dati e fa un MERGE NON DISTRUTTIVO:
// salta i record con un delete ancora in coda e preserva i record con create/update non
// ancora sincronizzati.
async function syncFromServer() {
  try {
    await flushOutbox();
    // op rimaste in coda (ancora offline / server ko): non sovrascriverle col server
    const pending = await idbGetAll("outbox");
    const writes = {}, deletes = {};
    for (const e of pending) {
      if (!e.store || e.recId == null) continue;
      (e.method === "DELETE" ? (deletes[e.store] ||= new Set()) : (writes[e.store] ||= new Set())).add(e.recId);
    }
    const [addresses, routes, settings, folders, plans] = await Promise.all([
      _serverFetch("/api/addresses?search=").catch(() => null),
      _serverFetch("/api/routes?full=1").catch(() => null), // full=1: include rows/weather per l'apertura offline
      _serverFetch("/api/settings").catch(() => null),
      _serverFetch("/api/folders").catch(() => null),
      _serverFetch("/api/multiday-plans").catch(() => null),
    ]);
    await Promise.all([
      addresses && _applyPull("addresses", addresses, writes.addresses, deletes.addresses, false),
      routes    && _applyPull("routes", routes, writes.routes, deletes.routes, true),
      folders   && _applyPull("folders", folders, writes.folders, deletes.folders, false),
      plans     && _applyPull("multiday_plans", plans, writes.multiday_plans, deletes.multiday_plans, false),
      // settings: non sovrascrivere se c'è un PUT settings ancora in coda (store null → non in writes)
      (settings && !pending.some(e => e.path === "/api/settings")) && idbPut("settings", { key: "main", value: settings }),
    ].filter(Boolean));
    try { localStorage.setItem("_lastSync", new Date().toISOString()); } catch {}
  } catch { /* offline or server down — silently skip */ }
}

// Applica i dati del server a uno store con merge non distruttivo:
// - scarta i record server che hanno un DELETE locale ancora in coda (non risorgono)
// - mantiene i record locali con CREATE/UPDATE ancora in coda e non presenti sul server
// - preserveDetail (giri): se il record server è solo un riassunto, tiene il dettaglio locale
async function _applyPull(store, serverRecords, pendingWrites, pendingDeletes, preserveDetail) {
  let incoming = pendingDeletes ? serverRecords.filter(r => !pendingDeletes.has(r.id)) : serverRecords.slice();
  if (preserveDetail) {
    const existing = {};
    (await idbGetAll(store)).forEach(r => { existing[r.id] = r; });
    incoming = incoming.map(r => {
      const hasDetail = r.payload || (Array.isArray(r.rows) && r.rows.length);
      if (hasDetail) return r;
      const ex = existing[r.id];
      return ex && (ex.payload || ex.rows)
        ? { ...r, payload: ex.payload, rows: ex.rows, weather: ex.weather, finalLeg: ex.finalLeg }
        : r;
    });
  }
  if (pendingWrites && pendingWrites.size) {
    // i record con create/update non ancora sincronizzato vincono sulla versione server
    const locals = new Map();
    for (const r of await idbGetAll(store)) if (pendingWrites.has(r.id)) locals.set(r.id, r);
    incoming = incoming.map(r => locals.has(r.id) ? locals.get(r.id) : r);
    const present = new Set(incoming.map(r => r.id));
    for (const [id, r] of locals) if (!present.has(id)) incoming.push(r);
  }
  return _idbReplaceAll(store, incoming);
}

// Replace all records in an IndexedDB store with a new array.
async function _idbReplaceAll(store, records) {
  const db = await openIdb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    const s = tx.objectStore(store);
    s.clear();
    records.forEach(r => s.put(r));
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
  });
}

// Record giro per IndexedDB: campi riassuntivi in cima (per la lista) + payload completo
// (rows/weather/finalLeg per l'apertura). Stessa forma che il server restituisce con ?full=1.
function _routeToLocalRecord(result) {
  const stops = (result.rows || result.plannedStops || []).filter(s => !s.type);
  const sum = result.summary || {};
  return {
    id: result.id,
    name: result.name || "Giro salvato",
    scheduledDate: result.scheduledDate || "",
    startLabel: result.start?.label || result.startLabel || "",
    startAddress: result.start?.address || result.startAddress || "",
    endLabel: result.end?.label || result.endLabel || "",
    endAddress: result.end?.address || result.endAddress || "",
    startTime: result.startTime || sum.dayStart || "",
    totalKm: Number(sum.totalKm ?? result.totalKm ?? 0),
    totalDriveMinutes: Number(sum.totalDriveMinutes ?? 0),
    totalWorkMinutes: Number(sum.totalWorkMinutes ?? 0),
    totalCost: Number(sum.totalCost ?? 0),
    plannedStops: stops.map(s => ({ customer: s.customer || "", location: s.location || "", addressId: s.addressId, stopUid: s.uid || s.stopUid, stopPart: s.stopPart, addressType: s.addressType })),
    source: result.source ?? null,
    sharedBy: result.sharedBy ?? null,
    folderId: result.folderId ?? null,
    notes: result.notes ?? "",
    payload: result
  };
}

// Da un record IndexedDB (wrapper {meta..., payload}) al giro "piatto" (rows in cima) che il
// server (saveRoute), la condivisione e l'import si aspettano. I campi meta del wrapper
// (name, label/address, scheduledDate, notes) sovrascrivono il payload perché saveRoute li legge piatti.
function _routeRecordToFlat(rec) {
  if (!rec || !rec.payload) return rec; // già piatto o legacy summary
  return {
    ...rec.payload,
    id: rec.id,
    name: rec.name ?? rec.payload.name,
    scheduledDate: rec.scheduledDate ?? rec.payload.scheduledDate,
    startLabel: rec.startLabel, startAddress: rec.startAddress,
    endLabel: rec.endLabel, endAddress: rec.endAddress,
    source: rec.source ?? rec.payload.source ?? null,
    folderId: rec.folderId ?? null,
    notes: rec.notes ?? ""
  };
}

// Weekly backup: push all IndexedDB data to server.
async function _weeklyBackupIfDue() {
  if (!state._syncEnabled) return;
  try {
    const last = localStorage.getItem("_lastBackup");
    const daysSince = last ? (Date.now() - new Date(last).getTime()) / 86400000 : 999;
    if (daysSince < 7) return;
    await _pushBackupToServer();
    localStorage.setItem("_lastBackup", new Date().toISOString());
  } catch {}
}

async function _pushBackupToServer() {
  const [addresses, routesRaw, settings, folders, plans] = await Promise.all([
    idbGetAll("addresses"),
    idbGetAll("routes"),
    idbGet("settings", "main").then(s => s?.value || {}),
    idbGetAll("folders"),
    idbGetAll("multiday_plans"),
  ]);
  // I record giro hanno il giro completo dentro .payload: il server vuole il giro "piatto"
  // (summary + name/label in cima), quindi spacchettiamo preservando i campi meta del wrapper.
  const routes = routesRaw.map(_routeRecordToFlat);
  await _serverFetch("/api/backup", {
    method: "POST",
    body: JSON.stringify({ addresses, routes, settings, folders, plans })
  }).catch(() => {}); // silently ignore if server down
}

async function localApi(path, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const body = options.body ? JSON.parse(options.body) : null;
  const [bare, qs] = path.split("?");
  const params = new URLSearchParams(qs || "");

  // Settings
  if (bare === "/api/settings") {
    if (method === "GET") { const s = await idbGet("settings", "main"); return s ? s.value : {}; }
    if (method === "PUT") {
      await idbPut("settings", { key: "main", value: body });
      _bgSync(path, options);
      return body;
    }
  }

  // Folders
  if (bare === "/api/folders") {
    if (method === "GET") return idbGetAll("folders");
    if (method === "POST") {
      const id = await idbAdd("folders", { ...body });
      _bgSync(path, options, id);
      return { ...body, id };
    }
  }
  const folderMatch = bare.match(/^\/api\/folders\/(\d+)$/);
  if (folderMatch) {
    const id = Number(folderMatch[1]);
    if (method === "PUT") { await idbPut("folders", { ...body, id }); _bgSync(path, options); return { ...body, id }; }
    if (method === "DELETE") { await idbDelete("folders", id); _bgSync(path, options); return {}; }
  }

  // Addresses — opening hours check (local, no sync needed)
  // Ritorna la STESSA forma del server: { isOpen, openNow, weekdayText, placeId }.
  const openingMatch = bare.match(/^\/api\/addresses\/(\d+)\/opening$/);
  if (openingMatch) {
    const addr = await idbGet("addresses", Number(openingMatch[1]));
    if (!addr) throw new Error("Indirizzo non trovato");
    const date = params.get("date") || new Date().toISOString().slice(0, 10);
    const now = new Date();
    const dayIdx = new Date(date + "T12:00:00").getDay(); // 0=domenica
    const targetMin = now.getHours() * 60 + now.getMinutes();
    const wh = addr.weeklyHours || null; // chiave numerica 0-6 (o stringa dopo round-trip JSON)
    const toMin = t => { if (!t) return null; const [h, m] = String(t).split(/[:.]/).map(Number); return h * 60 + (m || 0); };
    const inSlot = (o, c) => { const a = toMin(o), b = toMin(c); return a != null && b != null && targetMin >= a && targetMin < b; };
    let isOpen = null; // null = sconosciuto, true/false = aperto/chiuso (come il server)
    if (wh) {
      const day = wh[dayIdx] || wh[String(dayIdx)];
      if (day) {
        if (day.closed) isOpen = false;
        else if (day.continuous) isOpen = inSlot(day.openMorning, day.closeAfternoon);
        else if (day.openMorning || day.openAfternoon) isOpen = inSlot(day.openMorning, day.closeMorning) || inSlot(day.openAfternoon, day.closeAfternoon);
      }
    }
    let weekdayText = null;
    if (wh) {
      const NAMES = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
      weekdayText = [1, 2, 3, 4, 5, 6, 0].map(d => { // lunedì-first, come il consumer UI
        const h = wh[d] || wh[String(d)] || {};
        let times = "Chiuso";
        if (!h.closed) {
          if (h.continuous && h.openMorning && h.closeAfternoon) times = `${h.openMorning}–${h.closeAfternoon}`;
          else {
            const parts = [];
            if (h.openMorning && h.closeMorning) parts.push(`${h.openMorning}–${h.closeMorning}`);
            if (h.openAfternoon && h.closeAfternoon) parts.push(`${h.openAfternoon}–${h.closeAfternoon}`);
            times = parts.join(", ") || "Chiuso";
          }
        }
        return `${NAMES[d]}: ${times}`;
      });
    }
    return { isOpen, openNow: isOpen, weekdayText, placeId: null };
  }

  // Addresses
  const addrMatch = bare.match(/^\/api\/addresses\/(\d+)$/);
  if (addrMatch) {
    const id = Number(addrMatch[1]);
    if (method === "GET") { const a = await idbGet("addresses", id); if (!a) throw new Error("Non trovato"); return a; }
    if (method === "PUT") { await idbPut("addresses", { ...body, id }); _bgSync(path, options); return { ...body, id }; }
    if (method === "DELETE") { await idbDelete("addresses", id); _bgSync(path, options); return {}; }
  }
  if (bare === "/api/addresses") {
    if (method === "GET") {
      const all = await idbGetAll("addresses");
      const q = params.get("search") || "";
      // Stesso ordinamento del server: activity, poi customer (vuoti in fondo), poi location, poi id.
      const norm = v => (v || "").trim().toLowerCase();
      const cmpNullsLast = (x, y) => (!x && !y) ? 0 : !x ? 1 : !y ? -1 : x.localeCompare(y);
      return all.filter(a => _addrMatches(a, q)).sort((a, b) =>
        cmpNullsLast(norm(a.activity), norm(b.activity)) ||
        cmpNullsLast(norm(a.customer), norm(b.customer)) ||
        (a.location || "").toLowerCase().localeCompare((b.location || "").toLowerCase()) ||
        (Number(a.id) - Number(b.id))
      );
    }
    if (method === "POST") {
      const id = await idbAdd("addresses", { ...body });
      _bgSync(path, options, id);
      return { ...body, id };
    }
  }

  // Routes
  if (bare === "/api/routes") {
    if (method === "GET") return idbGetAll("routes");
    if (method === "POST") {
      // Localmente salviamo il wrapper canonico (summary in cima + payload completo) così
      // lista e apertura funzionano; al server inviamo il giro "piatto" che saveRoute si aspetta.
      const flat = body?.payload ? _routeRecordToFlat(body) : body;
      const rec = _routeToLocalRecord(flat);
      delete rec.id; // nuovo record: id autoincrement locale
      const id = await idbAdd("routes", rec);
      _bgSync(path, { ...options, body: JSON.stringify(flat) }, id);
      return { ...rec, id };
    }
  }
  const routeMatch = bare.match(/^\/api\/routes\/(\d+)$/);
  if (routeMatch) {
    const id = Number(routeMatch[1]);
    if (method === "GET") { const r = await idbGet("routes", id); if (!r) throw new Error("Giro non trovato"); return r; }
    if (method === "PUT") {
      // PUT può arrivare con solo { name } (rinomina): merge per non perdere il payload.
      const ex = await idbGet("routes", id) || {};
      const upd = { ...ex, ...body, id }; await idbPut("routes", upd); _bgSync(path, options); return upd;
    }
    if (method === "PATCH") {
      const ex = await idbGet("routes", id); if (!ex) throw new Error("Giro non trovato");
      const upd = { ...ex, ...body }; await idbPut("routes", upd); _bgSync(path, options); return upd;
    }
    if (method === "DELETE") { await idbDelete("routes", id); _bgSync(path, options); return {}; }
  }
  const routeFolderMatch = bare.match(/^\/api\/routes\/(\d+)\/folder$/);
  if (routeFolderMatch) {
    const id = Number(routeFolderMatch[1]);
    const ex = await idbGet("routes", id);
    if (ex) { await idbPut("routes", { ...ex, folderId: body?.folderId ?? null }); _bgSync(path, options); }
    return {};
  }

  // Multiday plans
  if (bare === "/api/multiday-plans") {
    // Il server deriva stopCount da payload.stops.length: replichiamo per non mostrare "undefined tappe".
    if (method === "GET") return (await idbGetAll("multiday_plans"))
      .map(rec => ({ ...rec, stopCount: rec.stopCount ?? (Array.isArray(rec.payload?.stops) ? rec.payload.stops.length : 0) }));
    if (method === "POST") {
      const rec = { ...body, stopCount: Array.isArray(body.payload?.stops) ? body.payload.stops.length : 0 };
      const id = await idbAdd("multiday_plans", rec);
      _bgSync(path, options, id);
      return { ...rec, id };
    }
  }
  const mdMatch = bare.match(/^\/api\/multiday-plans\/(\d+)$/);
  if (mdMatch) {
    const id = Number(mdMatch[1]);
    if (method === "DELETE") { await idbDelete("multiday_plans", id); _bgSync(path, options); return {}; }
  }

  throw new Error(`localApi: path non gestito: ${method} ${path}`);
}

// Segnale di timeout universale (AbortController + setTimeout; supportato ovunque, a differenza di
// AbortSignal.timeout che è iOS 16+). Senza timeout, un server lento/bloccato appende l'app allo
// splash o le chiamate restano appese per sempre.
function timeoutSignal(ms) {
  const c = new AbortController();
  setTimeout(() => { try { c.abort(); } catch {} }, ms);
  return c.signal;
}

// I messaggi del browser ("Failed to fetch", "Load failed", "The user aborted a request")
// finivano tali e quali nell'avviso: qui diventano una frase che dice cosa fare.
function networkError(err) {
  const msg = err?.name === "AbortError"
    ? "Il server ci sta mettendo troppo: riprova tra poco"
    : navigator.onLine === false
      ? "Sei senza connessione: riprova quando torna la rete"
      : "Connessione non riuscita: controlla la rete e riprova";
  return Object.assign(new Error(msg), { network: true });
}

async function api(path, options = {}) {
  if (_isLocal(path)) return localApi(path, options);
  let res;
  try {
    res = await fetch(window.location.origin + path, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
      signal: options.signal || timeoutSignal(options.timeoutMs || 60000)
    });
  } catch (err) {
    throw networkError(err);
  }
  const payload = await res.json().catch(() => ({}));
  if (res.status === 401) {
    // Online-first: sessione scaduta = si torna al login (com'era prima della v5.065).
    // Nessuna "modalità locale" silenziosa.
    state.user = null;
    state._authVerified = false;
    state._syncEnabled = false;
    renderAuthScreen(false);
    throw new Error("Sessione scaduta. Effettua di nuovo il login.");
  }
  if (!res.ok) {
    throw Object.assign(new Error(payload.error || `Il server non ha risposto (errore ${res.status}): riprova tra poco`), { status: res.status });
  }
  return payload;
}

// ── state ────────────────────────────────────────────────────────────────────

const emptyForm = {
  id: null, customer: "", activity: "", location: "", fullAddress: "",
  addressType: "customer",
  phone: "", phoneType: "cell", phoneName: "",
  phone2: "", phone2Type: "fisso", phone2Name: "",
  phonePreferred: "phone",
  email: "", notes: "",
  openMorning: "08:30", closeMorning: "12:30",
  openAfternoon: "14:30", closeAfternoon: "18:00",
  weeklyHours: null,
  defaultDuration: 45, lat: "", lng: "",
  isRestStop: false, isLunchStop: false
};

// Pre-load theme from localStorage so applyTheme() uses correct values before settings load
const _savedTheme = (function(){ try { return JSON.parse(localStorage.getItem("pl_theme")||"{}"); } catch(e){ return {}; } })();

const state = {
  user: null,
  activeTab: "today",     // schermata a video: una scheda in basso, o "result" / "multiday" aperti dentro una scheda
  giroTab: null,          // scheda in cui è aperto il giro (null = chiuso)
  planOpen: false,        // il piano di più giorni è aperto dentro "Percorso"
  todayId: null,          // giro mostrato in "Oggi"
  menuOpen: false, menuSection: null,
  theme: "day",
  themeMode: _savedTheme.mode || "auto",
  themePalette: _savedTheme.palette || "default",
  googleMapsKey: "",
  googleMapsReady: false,
  googleClientId: "",
  googleContactsData: null,
  navigatorPref: (() => { try { return localStorage.getItem("navigatorPref") || "google"; } catch { return "google"; } })(),
  mapApiConfigured: false,
  addresses: [],
  allAddresses: [],
  archiveLoaded: false, // false = i contatti non sono ancora arrivati dal server: "archivio vuoto" non si può dire
  savedRoutes: [],
  routesDay: "",          // giorno in cui l'elenco è arrivato: "oggi non hai giri" si dice solo se è di oggi
  routesFailed: false,    // l'ultima richiesta dell'elenco non è riuscita
  folders: [],            // [{ id, name, createdAt }] — sincronizzate via /api/folders
  savedFolderId: null,    // cartella aperta nella vista "salvati" (null = radice)
  savedSearch: { name: "", dateFrom: "", dateTo: "", stop: "", shared: "all" },
  addressSearch: "",
  archiveShowAll: false,
  visitCalendar: {}, // { [addressId]: { year, month } }
  statsTab: "summary", // "summary" | "months"
  addressForm: { ...emptyForm },
  settings: { kmRate: 0.65, driveHourRate: 22, workHourRate: 60 },
  route: {
    scheduledDate: toISODate(),
    startLabel: "Casa",
    startAddress: "",
    startTime: "07:00",
    timingMode: "first_open_minus",
    arrivalLeadMinutes: 10,
    firstArrivalTime: "08:30",
    endSameAsStart: true,
    endLabel: "Casa",
    endAddress: "",
    stops: [],
    lunchBreak: true,
    lunchBreakMinutes: 45,
    lunchFixedTime: "12:30",
    departureLatest: null, // null → rientro massimo delle impostazioni; "" → tolto per questo giro
    startLat: null, startLng: null, endLat: null, endLng: null // punto esatto scelto da mappa/archivio
  },
  result: null,
  giro: newGiro(),           // schermata del giro calcolato: che cosa si vede e le modifiche in sospeso
  // Schermata "Nuovo giro"
  rpSearching: false,        // si vedono solo il campo di ricerca e i risultati
  rpOptionsOpen: false,      // scheda di partenza, rientro e pranzo aperta
  rpManual: {},              // tappa a mano non ancora aggiunta: chiudendo il pannello non si perde
  rpLunchAt: "",             // ora del pranzo da riproporre dopo "Decide l'app"
  showCosts: false,
  resultCostRates: null,
  archiveSelectMode: false,
  archiveSelected: new Set(),
  archiveDeletePending: null,
  planning: false,
  stopFilter: "",
  importWizard: null
};

// ── theme ────────────────────────────────────────────────────────────────────

function _hexToRgb(hex) {
  const h = hex.replace("#", "");
  return { r: parseInt(h.slice(0,2),16), g: parseInt(h.slice(2,4),16), b: parseInt(h.slice(4,6),16) };
}
function _toHex({r,g,b}) { return "#"+[r,g,b].map(v=>Math.min(255,Math.max(0,Math.round(v))).toString(16).padStart(2,"0")).join(""); }
function _rgba({r,g,b},a) { return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`; }
function _mix(c,t,f) { return { r:c.r*f+t.r*(1-f), g:c.g*f+t.g*(1-f), b:c.b*f+t.b*(1-f) }; }

function applyBrandColor(hex) {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) return;
  const el = document.documentElement;
  const isDark = el.dataset.theme === "night";
  const rgb = _hexToRgb(hex);
  const dark = _mix(rgb, {r:0,g:0,b:0}, 0.72);
  const light = _mix(rgb, {r:255,g:255,b:255}, 0.72);
  const darkOk = _mix(rgb, {r:0,g:0,b:0}, 0.58);
  const grey = { r:130, g:150, b:148 };
  const muted = _mix(rgb, grey, 0.35);

  el.style.setProperty("--primary", hex);
  el.style.setProperty("--primary-dark", _toHex(dark));
  el.style.setProperty("--accent", hex);
  el.style.setProperty("--accent-bg", _rgba(rgb, 0.10));
  el.style.setProperty("--accent-border", _rgba(rgb, 0.30));
  el.style.setProperty("--accent-glow", _rgba(rgb, 0.18));
  el.style.setProperty("--ok", _toHex(darkOk));
  el.style.setProperty("--muted", _toHex(muted));
  el.style.setProperty("--line", _rgba(rgb, 0.14));
  el.style.setProperty("--line-strong", _rgba(rgb, 0.30));
  el.style.setProperty("--grid-line", _rgba(rgb, 0.06));
  el.style.setProperty("--tab-active-text", _toHex(dark));
  el.style.setProperty("--tab-active-border", _rgba(rgb, 0.32));
  el.style.setProperty("--tab-active-bg", _rgba(rgb, 0.14));
  el.style.setProperty("--btn-primary-bg", `linear-gradient(135deg,${_toHex(light)} 0%,${hex} 55%,${_toHex(dark)} 100%)`);
  el.style.setProperty("--btn-primary-border", _rgba(rgb, 0.45));
  el.style.setProperty("--btn-primary-glow", _rgba(rgb, 0.28));
  el.style.setProperty("--btn-primary-text", "#ffffff");
  el.style.setProperty("--btn-primary-shine", "rgba(255,255,255,0.28)");
  el.style.setProperty("--top-line-a", _rgba(rgb, 0.90));
  el.style.setProperty("--card-top-a", _rgba(rgb, 0.50));
  el.style.setProperty("--card-corner", _rgba(rgb, 0.10));
  el.style.setProperty("--blob1", _rgba(rgb, 0.26));
  el.style.setProperty("--blob3", _rgba(rgb, 0.18));

  // Background e tab: tinta derivata dal colore aziendale (chiara/scura in base al tema)
  if (isDark) {
    const bgDark = _mix(rgb, {r:5,g:8,b:15}, 0.94);
    el.style.setProperty("--bg", _toHex(bgDark));
    el.style.setProperty("--tab-bg", _rgba(bgDark, 0.85));
    el.style.setProperty("--tab-border", _rgba(rgb, 0.06));
    el.style.setProperty("--tab-text", _toHex(_mix(rgb, {r:0,g:0,b:0}, 0.70)));
  } else {
    const bgLight = _mix(rgb, {r:255,g:255,b:255}, 0.92);
    const tabBgLight = _mix(rgb, {r:255,g:255,b:255}, 0.80);
    el.style.setProperty("--bg", _toHex(bgLight));
    el.style.setProperty("--tab-bg", _rgba(tabBgLight, 0.90));
    el.style.setProperty("--tab-border", _rgba(rgb, 0.14));
    el.style.setProperty("--tab-text", _toHex(_mix(rgb, {r:255,g:255,b:255}, 0.48)));
  }
}

// Secondo colore aziendale: ruoli visibili dedicati (sottotitolo header, pill
// di stato, bottoni ghost, etichette metriche) attivati da html[data-brand2]
function applyBrandColor2(hex2, hex1) {
  const el = document.documentElement;
  if (!hex2 || !/^#[0-9a-fA-F]{6}$/.test(hex2) || hex2.toLowerCase() === (hex1 || "").toLowerCase()) {
    clearBrandColor2();
    return;
  }
  const rgb2 = _hexToRgb(hex2);
  const dark2 = _mix(rgb2, {r:0,g:0,b:0}, 0.70);
  el.style.setProperty("--brand2", _toHex(dark2));
  el.style.setProperty("--brand2-bg", _rgba(rgb2, 0.12));
  el.style.setProperty("--brand2-border", _rgba(rgb2, 0.34));
  el.style.setProperty("--brand2-glow", _rgba(rgb2, 0.18));
  // dettagli decorativi condivisi: seconda metà di linee e blob
  el.style.setProperty("--top-line-b", _rgba(rgb2, 0.7));
  el.style.setProperty("--card-top-b", _rgba(rgb2, 0.4));
  el.style.setProperty("--blob2", _rgba(rgb2, 0.22));
  el.style.setProperty("--blob4", _rgba(rgb2, 0.16));
  el.style.setProperty("--accent2", _rgba(rgb2, 0.12));
  if (hex1 && /^#[0-9a-fA-F]{6}$/.test(hex1)) {
    const rgb1 = _hexToRgb(hex1);
    const light1 = _mix(rgb1, {r:255,g:255,b:255}, 0.72);
    el.style.setProperty("--btn-primary-bg", `linear-gradient(135deg,${_toHex(light1)} 0%,${hex1} 45%,${_toHex(dark2)} 100%)`);
  }
  el.dataset.brand2 = "1";
}

function clearBrandColor2() {
  const el = document.documentElement;
  ["--brand2","--brand2-bg","--brand2-border","--brand2-glow",
   "--top-line-b","--card-top-b","--blob2","--blob4","--accent2"
  ].forEach(v => el.style.removeProperty(v));
  delete el.dataset.brand2;
}

function clearBrandColor() {
  ["--primary","--primary-dark","--accent","--accent-bg","--accent-border","--accent-glow",
   "--ok","--muted","--line","--line-strong","--grid-line","--tab-active-text",
   "--tab-active-border","--tab-active-bg","--btn-primary-bg","--btn-primary-border",
   "--btn-primary-glow","--btn-primary-text","--btn-primary-shine",
   "--top-line-a","--card-top-a","--card-corner","--blob1","--blob3",
   "--bg","--tab-bg","--tab-border","--tab-text"
  ].forEach(v => document.documentElement.style.removeProperty(v));
}

function applyTheme() {
  const mode = state.themeMode || "auto";
  const palette = state.themePalette || "default";
  const isDark = mode === "auto"
    ? window.matchMedia("(prefers-color-scheme: dark)").matches
    : mode === "dark";

  const map = {
    default: isDark ? "night"          : "day",
    neon:    isDark ? "nero"            : "neon-giorno",
    luxury:  isDark ? "luxury-notte"   : "luxury-giorno",
    metallo: isDark ? "metallo"        : "metallo-giorno",
    pietra:  isDark ? "pietra"         : "pietra-giorno",
    foresta: isDark ? "foresta-notte"  : "foresta-giorno",
    legno:   isDark ? "legno"          : "legno-giorno",
  };
  state.theme = map[palette] || (isDark ? "night" : "day");
  if (palette === "custom") state.theme = isDark ? "night" : "day";
  document.documentElement.dataset.theme = state.theme;
  // Applica/rimuovi colori aziendali personalizzati
  if (palette === "custom" && state.settings?.brandColor) {
    applyBrandColor(state.settings.brandColor);
    applyBrandColor2(state.settings.brandColor2, state.settings.brandColor);
  } else {
    clearBrandColor();
    clearBrandColor2();
  }
  try {
    localStorage.setItem("pl_theme", JSON.stringify({ mode, palette }));
    // cookie per il server-side theme injection (no-JS path e primo caricamento)
    const d = isDark ? "1" : "0";
    document.cookie = `pl_dark=${d};path=/;max-age=31536000;samesite=strict`;
  } catch {}
}

// Intestazione: di solito il nickname scelto in Account, con il saluto o le tappe di oggi. In "Oggi" c'è la data,
// mentre si prepara un giro il titolo dice dove si è; con un giro aperto ci sono il giorno, gli orari e i chilometri.
function updateGreeting() {
  const eyebrow = document.querySelector(".topbar .eyebrow");
  const h1 = document.querySelector(".topbar h1");
  if (!eyebrow || !h1) return;
  const view = state.activeTab, plan = view === "multiday", giro = view === "result" ? normalizeSavedRoute(state.result) : null;
  const back = document.getElementById("route-back");
  document.body.classList.toggle("giro-open", Boolean(giro));
  document.body.classList.toggle("has-back", Boolean(giro || plan));
  back.hidden = !giro && !plan;
  back.setAttribute("aria-label", { today: "Torna a Oggi", archive: "Torna all'archivio", route: "Torna al nuovo giro" }[barTab(view)] || "Torna ai giri salvati");
  document.getElementById("route-share").hidden = !giro?.id;
  if (plan || view === "today") {
    eyebrow.textContent = plan ? "Nuovo giro" : "Oggi";
    h1.textContent = plan ? "Più giorni" : dateTitle(toISODate());
    return;
  }
  if (giro) {
    const { rows, summary, finalLeg } = giro, stops = new Set((rows.length ? rows : giro.plannedStops || []).filter(r => !r.type).map(stopKeyOf)).size;
    h1.textContent = dateTitle(giro.scheduledDate) || giro.name || "Giro";
    eyebrow.textContent = [rows.length && `${summary.dayStart}–${finalLeg.arrivalTime}`, tappe(stops), kmText(summary.totalKm)].filter(Boolean).join(" · ");
    return;
  }
  const nick = state.user?.nickname;
  const h = new Date().getHours();
  const today = state.savedRoutes.find(r => r.scheduledDate === toISODate());
  const stops = (today?.plannedStops || []).filter(s => s.stopPart !== "afternoon").length;
  const hello = !nick ? "Pianificazione"
    : stops ? `${stops} ${stops === 1 ? "tappa" : "tappe"} oggi —`
    : h < 5 ? "Meglio dormire.." : h < 6 ? "Di buon'ora oggi," : h < 12 ? "Buongiorno," : h < 14 ? "Buon pranzo,"
    : h < 18 ? "Buon pomeriggio," : h < 22 ? "Buonasera," : "Lavori a quest'ora?";
  const name = nick || "Percorsi lavoro", making = view === "route";
  eyebrow.textContent = !making ? hello : nick ? `${hello} ${nick}` : name;
  h1.textContent = making ? "Nuovo giro" : name;
}

const _splashShown = Date.now();
function hideSplash() {
  const el = document.getElementById("splash");
  if (!el) return;
  const elapsed = Date.now() - _splashShown;
  const delay = Math.max(0, 150 - elapsed);
  setTimeout(() => {
    const bar = document.getElementById("splash-bar");
    if (bar) bar.classList.add("complete");
    setTimeout(() => {
      el.classList.add("hiding");
      el.addEventListener("transitionend", () => el.classList.add("hidden"), { once: true });
      setTimeout(() => el.classList.add("hidden"), 450);
    }, 220);
  }, delay);
}

// Posizione di scorrimento di ogni scheda. Su telefono scorre #app, su computer la pagina: senza
// questo la scheda nuova si apriva a metà, alla posizione lasciata in quella precedente.
const _tabScroll = {};
const getScroll = () => app.scrollTop || window.scrollY || 0;
function setScroll(y) { app.scrollTop = y; window.scrollTo(0, y); }

// Dentro una scheda si può aprire altro: il giro (da "Oggi", "Salvati" o "Archivio") e il piano di più giorni
// (da "Percorso"). Cambiando scheda resta aperto dov'era, con le sue modifiche in sospeso; ritoccando la
// scheda, o con la freccia in alto, si torna alla sua prima schermata.
const barTab = view => view === "result" ? state.giroTab : view === "multiday" ? "route" : view;
const viewIn = tab => tab === state.giroTab ? "result" : tab === "route" && state.planOpen ? "multiday" : tab;
const openTab = tab => setActiveTab(tab === barTab(state.activeTab) ? tab : viewIn(tab));
const goBack = () => setActiveTab(barTab(state.activeTab));
function closeInside(tab) {
  if (tab === "route") state.planOpen = false;
  else if (tab === state.giroTab) state.giroTab = null;
}

function setActiveTab(tab) {
  const changed = state.activeTab !== tab;
  setRouteSearch(false); // anche ritoccando "Percorso" mentre si cerca: si torna al modulo
  if (changed) {
    closeSheet();
    if (toastEl.classList.contains("toast--action")) hideToast(); // "Annulla" vale per la schermata che si lascia
    _tabScroll[state.activeTab] = getScroll();
  }
  state.activeTab = tab;
  closeInside(tab);
  document.querySelectorAll(".tab").forEach(b => {
    const on = b.dataset.tab === barTab(tab);
    b.classList.toggle("active", on);
    if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  if (tab === "route") refreshFormDay();
  updateGreeting();
  render();
  // Negli elenchi e nel giro si torna dove si era; "Oggi" comincia sempre dalla prossima tappa.
  if (changed) setScroll(tab === "today" ? 0 : (_tabScroll[tab] || 0));
  if (tab === "archive") {
    // Lo storico visite usa i giri salvati: si aggiornano dietro le quinte, senza far aspettare
    // l'apertura della scheda (con rete lenta il tocco su "Archivio" sembrava non funzionare).
    refreshSavedRoutes().then(ok => { if (ok) refreshArchiveList(); });
  }
}

// App lasciata aperta dal giorno prima: la data proposta per il nuovo giro deve diventare quella
// di oggi. Si tocca solo se è ancora quella proposta dall'app, mai una data scelta dall'utente.
let _formDay = toISODate();
function refreshFormDay() {
  const today = toISODate();
  if (today === _formDay) return;
  if (state.route.scheduledDate === _formDay) state.route.scheduledDate = today;
  _formDay = today;
  paintDays(document.getElementById("route-form"), state.route.scheduledDate); // "Oggi" e "Domani" sono altri giorni
  refreshRouteStops(); // gli orari di apertura dipendono dal giorno
}

function openMenu(section = null) {
  state.menuOpen = true;
  state.menuSection = section;
  renderMenu();
}

function closeMenu(revertTheme = true) {
  if (revertTheme && state._previewTheme) {
    state.themeMode = state._previewTheme.mode;
    state.themePalette = state._previewTheme.palette;
    if (state._previewTheme.brandColor !== undefined) state.settings.brandColor = state._previewTheme.brandColor;
    if (state._previewTheme.brandColor2 !== undefined) state.settings.brandColor2 = state._previewTheme.brandColor2;
    applyTheme();
    state._previewTheme = null;
  }
  state.menuOpen = false;
  state.menuSection = null;
  const existing = document.getElementById("bsheet-overlay");
  if (!existing) return;
  existing.classList.remove("opening");
  existing.classList.add("closing");
  existing.addEventListener("animationend", () => existing.remove(), { once: true });
  // fallback if animation doesn't fire
  setTimeout(() => existing.remove(), 350);
}

function renderMenu() {
  const existing = document.getElementById("bsheet-overlay");
  if (existing) existing.remove();
  if (!state.menuOpen) return;

  const overlay = document.createElement("div");
  overlay.className = "bsheet-overlay opening";
  overlay.id = "bsheet-overlay";
  overlay.innerHTML = `<div class="bsheet" id="bsheet">${state.menuSection ? renderMenuSection(state.menuSection) : renderMenuRoot()}</div>`;
  document.body.appendChild(overlay);

  const refreshSheet = () => {
    const sheet = document.getElementById("bsheet");
    if (sheet) sheet.innerHTML = state.menuSection ? renderMenuSection(state.menuSection) : renderMenuRoot();
    bindSheetEvents();
  };

  const bindSheetEvents = () => {
    const ov = document.getElementById("bsheet-overlay");
    if (!ov) return;
    ov.querySelectorAll("[data-menu-go]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.dataset.menuGo === "settings" && !state._previewTheme) {
          state._previewTheme = { mode: state.themeMode, palette: state.themePalette, brandColor: state.settings.brandColor, brandColor2: state.settings.brandColor2 };
        }
        state.menuSection = btn.dataset.menuGo;
        refreshSheet();
      });
    });
    ov.querySelectorAll("[data-stats-tab]").forEach(btn => {
      btn.addEventListener("click", () => { state.statsTab = btn.dataset.statsTab; refreshSheet(); });
    });
    ov.querySelector("#bsheet-back")?.addEventListener("click", () => {
      if (state.menuSection === "settings" && state._previewTheme) {
        state.themeMode = state._previewTheme.mode;
        state.themePalette = state._previewTheme.palette;
        if (state._previewTheme.brandColor !== undefined) state.settings.brandColor = state._previewTheme.brandColor;
        if (state._previewTheme.brandColor2 !== undefined) state.settings.brandColor2 = state._previewTheme.brandColor2;
        applyTheme();
        state._previewTheme = null;
      }
      state.menuSection = null;
      refreshSheet();
    });
    ov.querySelector("#bsheet-close")?.addEventListener("click", () => closeMenu());
    ov.querySelector("#logout-btn")?.addEventListener("click", async () => {
      // Timeout obbligatorio: senza, se il server è lento/giù il logout resta appeso e non succede
      // nulla. Si esce comunque in locale e si mostra la schermata di accesso.
      showSpinner("Uscita…");
      try {
        const res = await fetch(window.location.origin + "/api/auth/logout", { method: "POST", signal: timeoutSignal(6000) });
        if (res.ok) { window.location.reload(); return; } // si riparte da zero: niente dell'account resta in memoria
      } catch { /* senza rete: si esce comunque da questa schermata */ }
      hideSpinner();
      state.user = null;
      state._authVerified = false;
      state._syncEnabled = false;
      closeMenu();
      renderAuthScreen(false);
    });
    ov.querySelector("#account-login-btn")?.addEventListener("click", () => {
      // Sei in modalità locale (non autenticato): vai direttamente all'accesso per riconnettere e
      // sincronizzare i tuoi dati dal server, senza dover prima "uscire".
      closeMenu();
      renderAuthScreen(false);
    });
    ov.querySelector("#sync-now-btn")?.addEventListener("click", () => { syncNow(); });
    ov.querySelector("#recover-device-btn")?.addEventListener("click", () => { closeMenu(); recuperaDatiDispositivo(); });
    ov.querySelector("#settings-form")?.addEventListener("submit", async e => {
      e.preventDefault();
      const v = readForm(e.target);
      const newSettings = {
        kmRate: Number(v.kmRate),
        driveHourRate: Number(v.driveHourRate),
        workHourRate: Number(v.workHourRate),
        navigatorPref: v.navigatorPref || "google",
        themeMode: v.themeMode || state.themeMode || "auto",
        themePalette: v.themePalette || state.themePalette || "default",
        lunchBreakMinutes: Number(v.lunchBreakMinutes || 45),
        lunchBreakEnabled: v.lunchBreakEnabled === "on",
        defaultStartLabel: v.defaultStartLabel || "",
        defaultStartAddress: v.defaultStartAddress || "",
        restIntervalMin: Number(v.restIntervalMin || 120),
        restMaxDeviationMin: Number(v.restMaxDeviationMin || 40),
        restDurationMin: Number(v.restDurationMin || 15),
        earliestBreakTime: v.earliestBreakTime || "08:00",
        maxDetourMin: Math.round(Number(v.maxDetourMin) || 10),
        maxReturnTime: v.maxReturnTime || "",
        driveMarkupMinPerHour: Number(v.driveMarkupMinPerHour || 10),
        lunchOpenTime: v.lunchOpenTime || "11:30",
        lunchCloseTime: v.lunchCloseTime || "14:00",
        noBreakEarlyMin: Number(v.noBreakEarlyMin ?? 120),
        noBreakBeforeHomeMin: Number(v.noBreakBeforeHomeMin ?? 60),
        noBreakBeforeLunchMin: Number(v.noBreakBeforeLunchMin ?? 60),
        noBreakAfterLunchMin: Number(v.noBreakAfterLunchMin ?? 120),
        brandColor: v.brandColor || state.settings.brandColor || "",
        brandColor2: v.brandColor2 || state.settings.brandColor2 || "",
        defaultStopDuration: hhmmToMins(v.defaultStopDuration) || 45
      };
      const oldStart = state.settings.defaultStartAddress || "";
      let saved;
      try {
        saved = await api("/api/settings", { method: "PUT", body: JSON.stringify(newSettings) });
      } catch (err) {
        showToast(err.message || "Errore nel salvataggio");
        return;
      }
      state._previewTheme = null;
      state.settings = saved;
      state.navigatorPref = state.settings.navigatorPref;
      try { localStorage.setItem("navigatorPref", state.navigatorPref); } catch {}
      state.themeMode = state.settings.themeMode || "auto";
      state.themePalette = state.settings.themePalette || "default";
      state.route.lunchBreak = state.settings.lunchBreakEnabled !== false;
      state.route.lunchBreakMinutes = state.settings.lunchBreakMinutes || 45;
      // La partenza del nuovo percorso segue quella predefinita solo se è vuota o ancora quella di
      // prima: una partenza (o un arrivo) scelti a mano non si toccano MAI.
      useDefaultStart(oldStart);
      applyTheme();
      render(); // aggiorna il form percorso con i nuovi default
      showToast("Impostazioni salvate");
      closeMenu(false);
    });
    ov.querySelector("#change-pw-form")?.addEventListener("submit", async e => {
      e.preventDefault();
      const errEl = e.target.querySelector(".change-pw-error");
      errEl.textContent = "";
      const v = readForm(e.target);
      if (v.newPassword !== v.confirmPassword) {
        errEl.textContent = "Le nuove password non coincidono";
        return;
      }
      try {
        const res = await fetch(window.location.origin + "/api/auth/change-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ currentPassword: v.currentPassword, newPassword: v.newPassword })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) { errEl.textContent = data.error || "Errore aggiornamento password"; return; }
        showToast("Password aggiornata");
        e.target.reset();
        e.target.closest("details").removeAttribute("open");
      } catch (err) {
        errEl.textContent = "Errore di rete";
      }
    });
    ov.querySelector("#nickname-form")?.addEventListener("submit", async e => {
      e.preventDefault();
      const v = readForm(e.target);
      const errEl = document.getElementById("nickname-error");
      try {
        const res = await fetch(window.location.origin + "/api/auth/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nickname: v.nickname }) });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) { if (errEl) errEl.textContent = data.error || "Errore"; return; }
        state.user = { ...state.user, nickname: data.nickname };
        try { localStorage.removeItem("pl_nickname_prompt_shown"); } catch {}
        updateGreeting();
        showToast("Nickname salvato");
      } catch { if (errEl) errEl.textContent = "Errore di rete"; }
    });
    ov.querySelectorAll("[data-stepper]").forEach(btn => {
      btn.addEventListener("click", () => {
        const name = btn.dataset.stepper;
        const dir = Number(btn.dataset.dir);
        const step = Number(btn.dataset.step || 1);
        const input = ov.querySelector(`[name="${name}"]`);
        if (input) {
          const min = Number(input.min || 0);
          const max = Number(input.max || 9999);
          input.value = Math.min(max, Math.max(min, Number(input.value) + dir * step));
        }
      });
    });

    const startSearch = ov.querySelector("#settings-start-search");
    const startSugg = ov.querySelector("#settings-start-sugg");
    if (startSearch && startSugg) {
      startSearch.addEventListener("input", () => {
        const q = startSearch.value.trim();
        if (!q) { startSugg.style.display = "none"; startSugg.innerHTML = ""; return; }
        const allFiltered = rankAddressMatches(state.allAddresses, q);
        const priority = allFiltered.filter(a => a.addressType === "favorite" || a.addressType === "rest");
        const rest = allFiltered.filter(a => a.addressType !== "favorite" && a.addressType !== "rest");
        const matches = [...priority, ...rest].slice(0, MAX_SUGGESTIONS);
        startSugg.innerHTML = matches.map(a => `<div class="stop-suggestion" data-settings-start="${a.id}">
          ${a.addressType === "favorite" ? "⭐ " : a.addressType === "rest" ? "☕ " : a.addressType === "restaurant" ? "🍽 " : "👤 "}${escapeHtml(a.customer)}${a.location ? ` — ${escapeHtml(a.location)}` : ""}
          <br><small class="stop-meta">${escapeHtml(a.fullAddress || "")}</small>
        </div>`).join("");
        startSugg.style.display = matches.length ? "block" : "none";
      });
      startSugg.addEventListener("click", e => {
        const item = e.target.closest("[data-settings-start]");
        if (!item) return;
        const a = state.allAddresses.find(x => String(x.id) === item.dataset.settingsStart);
        if (!a) return;
        const lbl = ov.querySelector("#settings-start-label");
        const addr = ov.querySelector("#settings-start-address");
        if (lbl) lbl.value = a.customer + (a.location ? ` — ${a.location}` : "");
        if (addr) addr.value = a.fullAddress || "";
        startSugg.style.display = "none";
        startSugg.innerHTML = "";
        startSearch.value = "";
      });
    }
  };

  overlay.addEventListener("click", e => { if (e.target === overlay) closeMenu(); });
  // Icona, tema e colori: ascoltatori sul contenitore, che non cambia passando da una voce all'altra
  // (agganciati a ogni passaggio si sommavano e una scelta veniva salvata più volte).
  overlay.addEventListener("click", e => {
    const iconChip = e.target.closest("[data-icon-style]");
    if (iconChip) {
      const style = iconChip.dataset.iconStyle;
      overlay.querySelectorAll(".icon-style-chip").forEach(c => c.classList.toggle("active", c.dataset.iconStyle === style));
      if (state.settings) state.settings.iconStyle = style;
      // Persist via settings API
      api("/api/settings", { method: "PUT", body: JSON.stringify({ ...state.settings, iconStyle: style }) })
        .then(s => { state.settings = s; }).catch(() => {});
      try { localStorage.setItem("pl_icon_style", style); } catch {}
      showToast("Icona salvata. Per vederla sulla schermata home rimuovi l'app e aggiungila di nuovo dal browser.", 5000);
      return;
    }
    const paletteChip = e.target.closest("[data-palette]");
    if (paletteChip && document.getElementById("themePaletteInput")) {
      document.querySelectorAll(".palette-chip").forEach(c => c.classList.remove("active"));
      paletteChip.classList.add("active");
      document.getElementById("themePaletteInput").value = paletteChip.dataset.palette;
      // Mostra/nascondi color picker aziendali
      const brandRow = document.getElementById("brand-color-row");
      if (brandRow) brandRow.style.display = paletteChip.dataset.palette === "custom" ? "" : "none";
      // live preview
      state.themePalette = paletteChip.dataset.palette;
      applyTheme();
      return;
    }
  });
  overlay.addEventListener("change", e => {
    if (e.target.name === "themeMode") {
      state.themeMode = e.target.value;
      applyTheme();
    }
    // Live preview colori aziendali
    if (e.target.name === "brandColor" || e.target.name === "brandColor2") {
      const c1 = document.getElementById("brandColorInput")?.value || "";
      const c2 = document.getElementById("brandColor2Input")?.value || "";
      const p1 = document.getElementById("brand-color-preview");
      if (p1) p1.textContent = c1;
      const p2 = document.getElementById("brand-color2-preview");
      if (p2) p2.textContent = c2;
      const chip = document.getElementById("palette-chip-custom");
      if (chip) chip.querySelector(".palette-swatch").style.background = `linear-gradient(135deg,${c1} 50%,${c2 || "#1a1a1a"} 50%)`;
      if (state.themePalette === "custom") {
        state.settings = { ...state.settings, brandColor: c1, brandColor2: c2 };
        applyTheme();
      }
    }
  });
  bindSheetEvents();
}

function menuHeader(title, showBack = false) {
  return `<div class="bsheet-header">
    ${showBack ? `<button class="bsheet-back" id="bsheet-back">‹</button>` : ""}
    <h2 class="bsheet-title">${title}</h2>
    <button class="bsheet-close" id="bsheet-close" aria-label="Chiudi">${I.close(14)}</button>
  </div>`;
}

function renderMenuRoot() {
  return `
    ${menuHeader("Menu")}
    <button class="bsheet-menu-item" data-menu-go="stats">
      <span class="bsheet-menu-icon">${_svg('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>', 18)}</span>
      <span class="bsheet-menu-label">Statistiche</span>
      <span class="bsheet-menu-arrow">${I.arrowR(14)}</span>
    </button>
    <button class="bsheet-menu-item" data-menu-go="settings">
      <span class="bsheet-menu-icon">${_svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>', 18)}</span>
      <span class="bsheet-menu-label">Impostazioni</span>
      <span class="bsheet-menu-arrow">${I.arrowR(14)}</span>
    </button>
    <button class="bsheet-menu-item" data-menu-go="guide">
      <span class="bsheet-menu-icon">${_svg('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>', 18)}</span>
      <span class="bsheet-menu-label">Guida</span>
      <span class="bsheet-menu-arrow">${I.arrowR(14)}</span>
    </button>
    <button class="bsheet-menu-item" data-menu-go="info">
      <span class="bsheet-menu-icon">${_svg('<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', 18)}</span>
      <span class="bsheet-menu-label">Info app</span>
      <span class="bsheet-menu-arrow">${I.arrowR(14)}</span>
    </button>
    <div class="bsheet-menu-divider"></div>
    <button class="bsheet-menu-item bsheet-menu-item--account" data-menu-go="account">
      <span class="bsheet-menu-icon bsheet-menu-icon--account">${_svg('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', 18)}</span>
      <span class="bsheet-menu-label">
        <span class="account-menu-name">${escapeHtml(state.user?.username || "Account")}</span>
        <span class="account-menu-sub">Gestisci account</span>
      </span>
      <span class="bsheet-menu-arrow">${I.arrowR(14)}</span>
    </button>`;
}

function renderMenuSection(section) {
  if (section === "stats") return renderMenuStats();
  if (section === "settings") return renderMenuSettings();
  if (section === "guide") return renderMenuGuide();
  if (section === "info") return renderMenuInfo();
  if (section === "account") return renderMenuAccount();
  return renderMenuRoot();
}

const _iconStyles = [
  { id: "color",   label: "Color",    src: "/icons/icon-192.svg" },
  { id: "light",   label: "Light",    src: "/icons/icon-192-light.svg" },
  { id: "bw",      label: "B&W",      src: "/icons/icon-192-bw.svg" },
  { id: "outline", label: "Outline",  src: "/icons/icon-192-outline.svg" },
];

function _lastSyncLabel() {
  let iso = null; try { iso = localStorage.getItem("_lastSync"); } catch {}
  if (!iso) return "mai";
  try {
    const d = new Date(iso);
    const mins = Math.round((Date.now() - d.getTime()) / 60000);
    if (mins < 1) return "adesso";
    if (mins < 60) return `${mins} min fa`;
    return d.toLocaleString("it-IT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  } catch { return "sconosciuta"; }
}

// Sincronizzazione MANUALE con feedback esplicito (l'utente vuole sapere se funziona in background):
// ricontrolla la connessione, scarica i dati dal server, aggiorna l'UI e mostra l'esito con un toast.
async function syncNow() {
  // Online-first: i dati vivono sul server; "Sincronizza ora" = ricarica tutto dal server.
  showToast("Aggiornamento dal server…");
  try {
    await loadInitialData();
    await refreshFolders();
    try { localStorage.setItem("_lastSync", new Date().toISOString()); } catch {}
    render();
    if (state.menuOpen && state.menuSection === "account") openMenu("account");
    showToast("Aggiornato dal server ✓");
  } catch {
    render();
    if (state.menuOpen && state.menuSection === "account") openMenu("account");
    showToast("Server non raggiungibile — riprova tra qualche secondo");
  }
}

function renderMenuAccount() {
  const nick = state.user?.nickname || "";
  const iconStyle = state.settings?.iconStyle || "color";
  return `
    ${menuHeader("Account", true)}
    <div class="bsheet-section-body" style="padding:16px;">
      <div class="account-profile-card">
        <div class="account-avatar">${_svg('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', 36)}</div>
        <div class="account-profile-info">
          <div class="account-profile-name">${escapeHtml(state.user?.username || "")}</div>
          <div class="account-profile-role">${nick ? escapeHtml(nick) : '<span style="color:var(--muted);font-style:italic">Nessun nickname</span>'}</div>
        </div>
      </div>

      ${!state._authVerified ? `
      <div class="card" style="padding:12px;border-color:var(--primary);margin-top:8px;">
        <div class="stop-meta" style="margin-bottom:8px;">Sei in <strong>modalità locale</strong> (non collegato al server). Accedi al tuo account per <strong>riscaricare e sincronizzare</strong> i tuoi giri e contatti.</div>
        <button type="button" class="btn primary" id="account-login-btn" style="width:100%;">${I.arrowR ? I.arrowR(14) : ""} Accedi / Sincronizza</button>
      </div>` : ""}

      <div class="account-section-title">Sincronizzazione</div>
      <div class="card" style="padding:12px;">
        <div class="row" style="justify-content:space-between;gap:8px;"><span class="stop-meta">Stato</span><span><strong>${state._syncEnabled ? "Collegato al server" : "Solo locale"}</strong></span></div>
        <div class="row" style="justify-content:space-between;gap:8px;"><span class="stop-meta">Ultima sincronizzazione</span><span class="stop-meta">${_lastSyncLabel()}</span></div>
        <div class="row" style="justify-content:space-between;gap:8px;"><span class="stop-meta">Distanze</span><span class="stop-meta">${state.mapApiConfigured ? "Google Maps (reali)" : "stima locale"}</span></div>
        <button type="button" class="btn" id="sync-now-btn" style="width:100%;margin-top:8px;">${I.refresh ? I.refresh(14) : ""} Sincronizza ora</button>
        <button type="button" class="btn" id="recover-device-btn" style="width:100%;margin-top:8px;">${I.arrowR ? I.arrowR(14) : ""} Carica i dati salvati su questo dispositivo</button>
        <div class="stop-meta" style="margin-top:6px;">Se sul telefono vedi giri/contatti che qui mancano: questo pulsante li carica sul tuo account (senza creare doppioni).</div>
      </div>

      <div class="account-section-title">Profilo</div>
      <form id="nickname-form" class="change-pw-form" autocomplete="off">
        <label class="field">Nickname <span style="color:var(--muted);font-size:.8rem">(visibile nell'intestazione)</span>
          <input type="text" name="nickname" maxlength="40" placeholder="Come vuoi essere chiamato?" value="${escapeHtml(nick)}" />
        </label>
        <p class="change-pw-error" id="nickname-error"></p>
        <button class="btn primary" type="submit" style="width:100%">Salva nickname</button>
      </form>

      <div class="account-section-title" style="margin-top:24px;">Icona app</div>
      <div class="icon-style-grid">
        ${_iconStyles.map(s => `
          <button type="button" class="icon-style-chip${s.id === iconStyle ? " active" : ""}" data-icon-style="${s.id}">
            <img src="${s.src}" alt="${s.label}" class="icon-style-preview" />
            <span>${s.label}</span>
          </button>`).join("")}
      </div>

      <div class="account-section-title" style="margin-top:24px;">Sicurezza</div>
      <details class="change-pw-details">
        <summary class="change-pw-summary">${I.lock(14)} Cambia password</summary>
        <form id="change-pw-form" class="change-pw-form" autocomplete="off">
          <label class="field">Password attuale<input type="password" name="currentPassword" autocomplete="current-password" required /></label>
          <label class="field">Nuova password<input type="password" name="newPassword" autocomplete="new-password" minlength="6" required /></label>
          <label class="field">Conferma nuova password<input type="password" name="confirmPassword" autocomplete="new-password" minlength="6" required /></label>
          <p class="change-pw-error"></p>
          <button class="btn primary" type="submit" style="width:100%">Aggiorna password</button>
        </form>
      </details>

      <div class="account-section-title" style="margin-top:24px;">Sessione</div>
      <button class="btn danger" id="logout-btn" style="width:100%;margin-top:4px;">${I.arrowLeft(14)} Esci dall'account</button>
    </div>`;
}

function renderMenuSettings() {
  const s = state.settings;
  const nav = s.navigatorPref || "google";

  // stepper: − [val] + unità
  const stp = (name, val, min, max, step) => `
    <div class="settings-stepper">
      <button type="button" data-stepper="${name}" data-dir="-1" data-step="${step}">−</button>
      <input name="${name}" type="number" min="${min}" max="${max}" step="${step}" value="${val}" />
      <button type="button" data-stepper="${name}" data-dir="1" data-step="${step}">+</button>
    </div>`;

  // Riga inline: [etichetta a sinistra] [controllo + unità a destra]
  const irow = (label, control, unit = "") => `
    <div class="si-row">
      <span class="si-label">${label}</span>
      <div class="si-ctrl">${control}${unit ? `<span class="si-unit">${unit}</span>` : ""}</div>
    </div>`;

  // Due colonne simmetriche (solo per campi brevi)
  const pair = (a, b) => `<div class="sg-pair">${a}${b}</div>`;

  // Campo verticale etichetta+controllo (per 2-col)
  const vcol = (label, control, unit = "") => `
    <div class="sg-vcol">
      <span class="sg-label">${label}</span>
      <div class="si-ctrl">${control}${unit ? `<span class="si-unit">${unit}</span>` : ""}</div>
    </div>`;

  const secTitle = (icon, label) =>
    `<h3 class="settings-section-title">${_svg(icon, 15)} ${label}</h3>`;

  const timeInput = (name, val) =>
    `<input name="${name}" type="time" step="300" value="${escapeHtml(val || "")}" class="sg-time" />`;

  return `
    ${menuHeader("Impostazioni", true)}
    <div class="bsheet-section-body">
      <form id="settings-form">

        ${secTitle('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>', "Partenza e rientro")}
        <div class="sg-card">
          <label class="field">Nome punto di partenza
            <input name="defaultStartLabel" id="settings-start-label" value="${escapeHtml(s.defaultStartLabel || "")}" placeholder="Casa, Ufficio…" />
          </label>
          <label class="field">Indirizzo
            <input name="defaultStartAddress" id="settings-start-address" value="${escapeHtml(s.defaultStartAddress || "")}" placeholder="Via, città…" />
          </label>
          <div style="position:relative;">
            <input id="settings-start-search" placeholder="Cerca nell'archivio…" autocomplete="off" class="sg-search" />
            <div id="settings-start-sugg" class="stop-suggestions" style="display:none;"></div>
          </div>
          ${irow("Orario rientro massimo", timeInput("maxReturnTime", s.maxReturnTime))}
          ${irow("Durata intervento di default", timeInput("defaultStopDuration", minsToHHMM(s.defaultStopDuration || 45)))}
        </div>

        ${secTitle('<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/>', "Soste automatiche")}
        <div class="sg-card">
          ${pair(
            vcol("Intervallo", stp("restIntervalMin", s.restIntervalMin || 120, 60, 300, 10), "min"),
            vcol("Tolleranza ±", stp("restMaxDeviationMin", s.restMaxDeviationMin || 40, 10, 90, 5), "min")
          )}
          ${pair(
            vcol("Durata sosta", stp("restDurationMin", s.restDurationMin || 15, 5, 60, 5), "min"),
            vcol("Deviazione max", stp("maxDetourMin", s.maxDetourMin !== undefined ? s.maxDetourMin : 10, 1, 30, 1), "min")
          )}
          ${irow("Prima sosta non prima delle", timeInput("earliestBreakTime", s.earliestBreakTime || "08:00"))}
          ${irow("Pausa vietata nelle prime", stp("noBreakEarlyMin", s.noBreakEarlyMin ?? 120, 0, 240, 10), "min di giornata")}
          ${irow("Pausa vietata nell'ultima", stp("noBreakBeforeHomeMin", s.noBreakBeforeHomeMin ?? 60, 0, 120, 10), "min prima di rientrare")}
        </div>

        ${secTitle('<line x1="8" y1="6" x2="8" y2="2"/><line x1="16" y1="6" x2="16" y2="2"/><path d="M8 6a4 4 0 0 0 0 8v8"/><path d="M16 6a4 4 0 0 1 0 8v-4h-4"/>', "Pausa pranzo")}
        <div class="sg-card">
          <label class="field checkbox-field">
            <input type="checkbox" name="lunchBreakEnabled" ${s.lunchBreakEnabled !== false ? "checked" : ""} />
            <span>Pausa pranzo abilitata di default</span>
          </label>
          ${irow("Durata pausa", stp("lunchBreakMinutes", s.lunchBreakMinutes || 45, 15, 120, 5), "min")}
          <div class="si-row">
            <span class="si-label">Fascia oraria pranzo</span>
            <div class="si-ctrl si-timepair">
              <span class="si-unit">dalle</span>${timeInput("lunchOpenTime", s.lunchOpenTime || "11:30")}
              <span class="si-unit">alle</span>${timeInput("lunchCloseTime", s.lunchCloseTime || "14:00")}
            </div>
          </div>
          ${irow("Pausa vietata nei", stp("noBreakBeforeLunchMin", s.noBreakBeforeLunchMin ?? 60, 0, 120, 10), "min prima del pranzo")}
          ${irow("Pausa vietata nei", stp("noBreakAfterLunchMin", s.noBreakAfterLunchMin ?? 120, 0, 180, 10), "min dopo il pranzo")}
          <p class="sg-hint">Il locale viene scelto tra i ristoranti salvati in archivio. Per usarne un altro tocca la pausa nel giro e sceglilo sulla mappa.</p>
        </div>

        ${secTitle('<path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v9a2 2 0 0 1-2 2h-3"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>', "Guida e tariffe")}
        <div class="sg-card">
          ${irow("Maggiorazione traffico stimata", stp("driveMarkupMinPerHour", s.driveMarkupMinPerHour !== undefined ? s.driveMarkupMinPerHour : 10, 0, 30, 1), "min/ora")}
          <div class="sg-tariffe">
            <label class="field">€ / km<input name="kmRate" type="number" min="0" step="0.01" value="${escapeHtml(s.kmRate)}" /></label>
            <label class="field">€ / ora guida<input name="driveHourRate" type="number" min="0" step="0.01" value="${escapeHtml(s.driveHourRate)}" /></label>
            <label class="field">€ / ora lavoro<input name="workHourRate" type="number" min="0" step="0.01" value="${escapeHtml(s.workHourRate)}" /></label>
          </div>
        </div>

        ${secTitle('<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>', "App")}
        <div class="sg-card">
          <div class="sg-approw">
            <span class="sg-label">Navigatore</span>
            <div class="settings-radio-group">
              <label class="settings-radio"><input type="radio" name="navigatorPref" value="google" ${nav === "google" ? "checked" : ""} /> Google Maps</label>
              <label class="settings-radio"><input type="radio" name="navigatorPref" value="apple" ${nav === "apple" ? "checked" : ""} /> Apple Mappe</label>
              <label class="settings-radio"><input type="radio" name="navigatorPref" value="waze" ${nav === "waze" ? "checked" : ""} /> Waze</label>
            </div>
          </div>
          <div class="sg-approw">
            <span class="sg-label">Tema</span>
            <div class="settings-radio-group">
              <label class="settings-radio"><input type="radio" name="themeMode" value="auto" ${(s.themeMode||"auto") === "auto" ? "checked" : ""} /> Auto</label>
              <label class="settings-radio"><input type="radio" name="themeMode" value="light" ${(s.themeMode||"auto") === "light" ? "checked" : ""} /> Giorno</label>
              <label class="settings-radio"><input type="radio" name="themeMode" value="dark" ${(s.themeMode||"auto") === "dark" ? "checked" : ""} /> Notte</label>
            </div>
          </div>
          <div class="sg-approw">
            <span class="sg-label">Palette colori</span>
            <div class="settings-palette-group">
              <button type="button" class="palette-chip${(s.themePalette||"default")==="default"?" active":""}" data-palette="default"><span class="palette-swatch" style="background:linear-gradient(135deg,#05080f 50%,#e6f2f0 50%)"></span>Default</button>
              <button type="button" class="palette-chip${(s.themePalette||"default")==="neon"?" active":""}" data-palette="neon"><span class="palette-swatch" style="background:linear-gradient(135deg,#000 50%,#e0fff8 50%)"></span>Neon</button>
              <button type="button" class="palette-chip${(s.themePalette||"default")==="luxury"?" active":""}" data-palette="luxury"><span class="palette-swatch" style="background:linear-gradient(135deg,#0a0800 50%,#f5eec8 50%)"></span>Luxury</button>
              <button type="button" class="palette-chip${(s.themePalette||"default")==="metallo"?" active":""}" data-palette="metallo"><span class="palette-swatch" style="background:linear-gradient(135deg,#0c0e10 50%,#dce8f0 50%)"></span>Metallo</button>
              <button type="button" class="palette-chip${(s.themePalette||"default")==="pietra"?" active":""}" data-palette="pietra"><span class="palette-swatch" style="background:linear-gradient(135deg,#0e0d0c 50%,#ede0d0 50%)"></span>Pietra</button>
              <button type="button" class="palette-chip${(s.themePalette||"default")==="foresta"?" active":""}" data-palette="foresta"><span class="palette-swatch" style="background:linear-gradient(135deg,#060d06 50%,#c8e8b0 50%)"></span>Foresta</button>
              <button type="button" class="palette-chip${(s.themePalette||"default")==="legno"?" active":""}" data-palette="legno"><span class="palette-swatch" style="background:linear-gradient(135deg,#0c0800 50%,#f0dcc0 50%)"></span>Legno</button>
              <button type="button" class="palette-chip${(s.themePalette||"default")==="custom"?" active":""}" data-palette="custom" id="palette-chip-custom"><span class="palette-swatch" style="background:${s.brandColor ? `linear-gradient(135deg,${s.brandColor} 50%,${s.brandColor2 || "#1a1a1a"} 50%)` : "linear-gradient(135deg,#1a1a1a 50%,#888 50%)"}"></span>Aziendali</button>
            </div>
          </div>
          <div class="sg-approw" id="brand-color-row" style="${(s.themePalette||"default")==="custom" ? "" : "display:none"}">
            <span class="sg-label">Colori aziendali</span>
            <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
              <label style="display:flex;align-items:center;gap:8px;font-size:0.82rem;">Primario
                <input type="color" name="brandColor" id="brandColorInput" value="${escapeHtml(s.brandColor||"#00a896")}" style="width:44px;height:32px;border:none;padding:0;border-radius:6px;cursor:pointer;background:transparent;" />
                <span class="stop-meta" id="brand-color-preview" style="font-size:0.8rem;">${s.brandColor||"#00a896"}</span>
              </label>
              <label style="display:flex;align-items:center;gap:8px;font-size:0.82rem;">Secondario
                <input type="color" name="brandColor2" id="brandColor2Input" value="${escapeHtml(s.brandColor2||s.brandColor||"#a855f7")}" style="width:44px;height:32px;border:none;padding:0;border-radius:6px;cursor:pointer;background:transparent;" />
                <span class="stop-meta" id="brand-color2-preview" style="font-size:0.8rem;">${s.brandColor2||"—"}</span>
              </label>
            </div>
          </div>
          <input type="hidden" name="themePalette" id="themePaletteInput" value="${s.themePalette||"default"}" />
        </div>

        <div class="actions" style="margin-top:24px;">
          <button class="btn primary" type="submit" style="width:100%">Salva impostazioni</button>
        </div>
      </form>
    </div>`;
}

function renderMenuGuide() {
  const sec = (icon, title, body) => `
    <details class="bsheet-guide-section">
      <summary class="bsheet-guide-summary">${_svg(icon, 15)} ${title}<span class="bsheet-guide-arrow">${I.arrowDown(12)}</span></summary>
      <div class="bsheet-guide-body">${body}</div>
    </details>`;

  return `
    ${menuHeader("Guida", true)}
    <div class="bsheet-section-body">

      ${sec('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18M8 2v4M16 2v4"/>',
        "Oggi: il giro mentre lavori", `
        <ul>
          <li>L'app si apre su <b>Oggi</b>: in grande la prossima tappa, con arrivo previsto, strada, lavoro, meteo e note; sotto, quello che viene dopo.</li>
          <li><b>Naviga</b> apre il navigatore; <b>Chiama</b> e <b>WhatsApp</b> usano il telefono della tappa.</li>
          <li>Finito il lavoro tocca <b>Fatto</b>: compare la tappa successiva. Se l'hai toccato per sbaglio c'è <b>Annulla</b>. Se in quel momento manca la rete non importa: l'app lo registra quando torna.</li>
          <li>Tocca la tappa o <b>Apri il giro completo</b> per vedere e modificare tutta la giornata; la freccia in alto riporta a Oggi.</li>
          <li>Hai fatto una tappa prima delle altre? Aprila nel giro completo e tocca <b>Segna come fatta</b>. Da lì la puoi anche rimettere da fare.</li>
          <li>Se ricalcoli a giornata iniziata, le tappe già fatte restano al loro posto e si riordinano solo le altre.</li>
          <li>Con più giri nello stesso giorno, <b>Cambia</b> passa dall'uno all'altro.</li>
        </ul>
      `)}

      ${sec('<polygon points="3 11 22 2 13 21 11 13 3 11"/>',
        "Creare un giro", `
        <ol>
          <li>Vai nella scheda <b>Percorso</b> e tocca il <b>giorno</b>: oggi, domani, uno dei prossimi o <b>Altra</b> per il calendario.</li>
          <li>Partenza, arrivo, rientro e pranzo sono già impostati: li leggi nel riquadro in alto e li cambi con <b>Cambia</b>.</li>
          <li>Tocca <b>Aggiungi cliente o indirizzo</b> e scrivi il nome: trovi insieme i clienti dell'archivio e i luoghi di Google Maps. Con <b>+</b> si aggiungono, con <b>Fine</b> torni al giro.</li>
          <li>Se non lo trovi, <b>Inseriscilo a mano</b>. In archivio va solo ciò che scegli tu di salvare.</li>
          <li><b>Tocca una tappa</b> per cambiare durata del lavoro, orario (appuntamento o fascia) e note, per farla per prima, per andarci anche se è chiuso o per toglierla.</li>
          <li>Premi <b>Calcola il giro</b>: l'app trova l'ordine migliore rispettando orari, soste e pranzo, e lo salva.</li>
          <li>Se le tappe sono troppe per una giornata, premi <b>Dividi su più giorni</b>. Se esci dal piano lo ritrovi in <b>Percorso</b> con <b>Riapri</b>, finché non chiudi l'app; per tenerlo usa <b>Salva giro</b>.</li>
        </ol>
      `)}

      ${sec('<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
        "Giri salvati", `
        <ul>
          <li>Mostra tutti i giri in ordine cronologico.</li>
          <li><b>Tocca la card</b> del giro per aprirlo. Per tornare all'elenco usa la freccia in alto o tocca di nuovo <b>Salvati</b>.</li>
          <li><b>Tocca il nome</b> del giro per rinominarlo.</li>
          <li>I pulsanti <b>Condividi</b>, <b>Duplica</b> ed <b>Elimina</b> sono visibili sulla card.</li>
          <li>I giri con bordo viola e badge <b>Condiviso da [nome]</b> sono stati ricevuti da un'altra persona tramite link di condivisione.</li>
          <li>Il campo data sulla card permette di riprogrammare il giro a un altro giorno con ricalcolo automatico.</li>
        </ul>
      `)}

      ${sec('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
        "Usare un giro", `
        <ul>
          <li>In alto trovi giorno, orari, tappe e chilometri; sotto la giornata in ordine: partenza, strada, tappe, pause e rientro.</li>
          <li>La <b>freccia</b> accanto a una tappa apre il navigatore: Google Maps, Apple Maps o Waze (si sceglie in Impostazioni).</li>
          <li><b>Tocca una tappa</b> per indirizzo, meteo all'arrivo, orari della sede, note, telefoni ed email, con <b>Chiama</b>, <b>WhatsApp</b> e <b>Modifica</b>.</li>
          <li>Gli avvisi sono scritti sotto la tappa: in <span style="color:var(--ui-bad);font-weight:700">rosso</span> i problemi (sede chiusa, arrivo fuori orario), in <span style="color:var(--ui-alert);font-weight:700">ambra</span> ciò che è meglio sapere (attese, anticipi).</li>
          <li><b>Mappa</b> mostra il percorso e lo apre tutto intero nel navigatore.</li>
        </ul>
      `)}

      ${sec('<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
        "Modificare un giro già calcolato", `
        <ul>
          <li><b>Modifica giro</b>: aggiungere una tappa, cambiare l'ordine, il giorno, la partenza e il rientro, accendere o spegnere pranzo e soste.</li>
          <li><b>Modifica</b> dentro una tappa: durata, orario, note, <b>Falla per prima</b>, <b>Vai anche se è chiuso</b>, oppure toglierla.</li>
          <li><b>Tocca il pranzo o una sosta</b> per scegliere il posto sulla mappa, cambiare ora e durata, spostarla o toglierla.</li>
          <li>Le modifiche aspettano nella barra in basso: <b>Ricalcola</b> le applica tutte insieme, <b>Annulla</b> le lascia perdere.</li>
          <li>Se hai spostato le tappe a mano, <b>Cambia l'ordine → Trova l'ordine migliore</b> lo fa decidere di nuovo all'app.</li>
          <li>Il ricalcolo aggiorna il giro salvato: il nome resta quello che gli hai dato e non se ne crea un altro.</li>
        </ul>
      `)}

      ${sec('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>',
        "Condividere un giro", `
        <ul>
          <li>Premi il pulsante di condivisione in alto a destra nel giro, o <b>Condividi</b> nei Giri salvati.</li>
          <li>Si apre la condivisione del telefono: scegli WhatsApp, mail, AirDrop o qualsiasi altra app.</li>
          <li>Chi riceve il link entra con il proprio account e si salva una copia del giro.</li>
          <li>Nel link ci sono anche le note, gli indirizzi e i telefoni delle tappe: mandalo solo a chi deve averli.</li>
          <li>Il link è valido per <b>5 giorni</b> dalla creazione.</li>
          <li>I contatti del giro condiviso non vengono aggiunti all'archivio del destinatario, ma rimangono incorporati nel giro e sono utilizzabili normalmente.</li>
          <li>I giri importati sono riconoscibili dal bordo viola e dal badge <b>Condiviso da [nome]</b> con il nickname di chi li ha condivisi.</li>
        </ul>
      `)}

      ${sec('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
        "Gestione contatti (Archivio)", `
        <ul>
          <li>Vai su <b>Archivio → + Nuovo</b> per aggiungere un contatto.</li>
          <li>Compila nome, attività, sede e indirizzo. I due campi telefono supportano tipo, numero e nome intestatario.</li>
          <li>Gli <b>orari settimanali</b> si impostano giorno per giorno con mattina/pomeriggio, orario continuato o chiusura. <b>Applica a tutti</b> copia l'orario a tutti i giorni.</li>
          <li>La <b>Durata abituale</b> è il tempo previsto per la visita quando aggiungi il contatto a un giro.</li>
          <li>I tipi contatto <b>Sosta</b> e <b>Ristorante</b> vengono usati per le soste automatiche e la pausa pranzo.</li>
          <li>Con <b>Completa con Maps</b> importi automaticamente indirizzo, telefono, coordinate e orari da Google Maps.</li>
        </ul>
      `)}

      ${sec('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
        "Scegliere sulla mappa", `
        <ul>
          <li>Disponibile durante la creazione di un giro (bottone mappa accanto al campo indirizzo) e nel form contatto.</li>
          <li>Si apre una mappa a schermo intero. Usa la barra di ricerca per trovare un luogo.</li>
          <li>Tocca un segnaposto sulla mappa: compare una scheda con nome e indirizzo.</li>
          <li>Premi <b>Usa</b> per importare l'indirizzo (e gli orari, se disponibili).</li>
          <li>Nel form di creazione giro, <b>Usa senza salvare</b> crea una tappa temporanea senza aggiungere il contatto all'archivio.</li>
        </ul>
      `)}

      ${sec('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
        "Importa contatti da file", `
        <ul>
          <li>Premi <b>Importa</b> nell'Archivio e seleziona un file <b>.vcf</b> (vCard) o <b>.csv</b>.</li>
          <li>L'app mostra una procedura guidata: verifica i dati di ogni contatto e premi <b>Salva contatto</b>.</li>
          <li><b>Salta →</b> passa al successivo senza salvare. <b>Esci</b> interrompe mantenendo i già salvati.</li>
          <li>Dopo l'importazione usa <b>Completa con Maps</b> per aggiungere orari e dati mancanti.</li>
        </ul>
      `)}

      ${sec('<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
        "Storico visite (calendario)", `
        <ul>
          <li>In ogni scheda contatto dell'Archivio premi <b>Storico visite</b>.</li>
          <li><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#f59e0b;vertical-align:middle;margin-right:3px"></span>Arancio = ultimo giro passato con quel cliente.</li>
          <li><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#3b82f6;vertical-align:middle;margin-right:3px"></span>Blu = giri passati.</li>
          <li><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#22c55e;vertical-align:middle;margin-right:3px"></span>Verde = giri futuri pianificati.</li>
          <li>Tocca un giorno colorato per aprire quel giro.</li>
        </ul>
      `)}

      ${sec('<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V8z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/>',
        "Soste automatiche", `
        <ul>
          <li>Il planner inserisce soste ogni <b>2 ore</b> di guida+lavoro cumulati (tolleranza −10 / +30 min).</li>
          <li>Per soste in luoghi specifici aggiungi contatti di tipo <b>Sosta</b> nell'archivio: vengono usati quando sono vicini al percorso.</li>
          <li>Se in archivio non ce n'è una vicina, la pausa resta senza luogo: toccala per sceglierlo sulla mappa.</li>
          <li>In un singolo giro si spengono e si riaccendono da <b>Modifica giro → Soste automatiche</b>.</li>
          <li>Regole automatiche: nessuna sosta nelle prime 2 ore di giornata, nell'ultima ora prima del rientro, nell'ora prima del pranzo né nelle 2 ore dopo. Se una pausa facesse trovare chiuso un cliente, viene spostata.</li>
          <li>Tutti i parametri (intervallo, tolleranza, durata, orario minimo) sono configurabili in <b>Impostazioni → Soste automatiche</b>.</li>
        </ul>
      `)}

      ${sec('<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
        "Stampa PDF", `
        <ul>
          <li>Nel giro tocca <b>Modifica giro → Stampa o PDF</b>.</li>
          <li>Scegli se includere i numeri di telefono e/o il riepilogo dei costi.</li>
          <li>Premi <b>Stampa</b> per aprire la finestra di stampa del browser — salva come PDF o invia direttamente alla stampante.</li>
        </ul>
      `)}

      ${sec('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
        "Statistiche", `
        <ul>
          <li>Apri il menu <b>☰ → Statistiche</b>.</li>
          <li><b>Riepilogo</b>: giri, km, ore di guida e di lavoro, costi e numero di clienti.</li>
          <li><b>Per mese</b>: gli stessi dati, mese per mese.</li>
          <li>I dati vengono calcolati in tempo reale dai giri salvati.</li>
        </ul>
      `)}

      ${sec('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
        "Impostazioni", `
        <ul>
          <li><b>Partenza e rientro</b>: indirizzo e nome del punto di partenza default, orario massimo di rientro.</li>
          <li><b>Soste automatiche</b>: intervallo, tolleranza, durata, deviazione massima dal percorso, orario minimo sosta, limiti temporali da inizio/fine giornata.</li>
          <li><b>Pausa pranzo</b>: abilitazione, durata, fascia oraria, finestre di esclusione soste prima e dopo il pranzo.</li>
          <li><b>Guida e tariffe</b>: maggiorazione traffico, costo al km, costo orario guida, costo orario lavoro.</li>
          <li><b>Navigatore</b>: Google Maps, Apple Maps o Waze.</li>
          <li><b>Tema</b>: chiaro, scuro o automatico con sette palette colori.</li>
        </ul>
      `)}

    </div>`;
}

function renderMenuInfo() {
  return `
    ${menuHeader("Info app", true)}
    <div class="bsheet-section-body">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
        <img src="/icons/icon-192.svg" alt="" style="width:44px;height:44px;border-radius:12px;flex-shrink:0;">
        <div>
          <p style="font-weight:700;font-size:1rem;margin:0;">Percorsi lavoro</p>
          <p class="stop-meta" style="margin:2px 0 0;">Versione 5.134 &mdash; dicembre 2026</p>
        </div>
      </div>

      <p class="stop-meta" style="margin-bottom:14px;">Pianificazione giornaliera giri commerciali con ottimizzazione automatica del percorso, gestione orari di apertura, soste automatiche e stima costi chilometrici.</p>

      <p style="font-weight:600;font-size:0.85rem;margin-bottom:6px;">Integrazioni</p>
      <ul class="info-list info-list-icons">
        <li>${state.mapApiConfigured ? _svg('<polyline points="20 6 9 17 4 12"/>', 14) + " Google Maps attivo — percorsi reali e ottimizzazione avanzata" : _svg('<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', 14) + " Google Maps non configurato — stime distanze locali"}</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.134 — la schermata "Oggi"</p>
      <ul class="info-list">
        <li><b>L'app si apre sulla giornata di oggi</b>: in grande la prossima tappa, con Naviga, Chiama, WhatsApp e Fatto; sotto, quello che viene dopo.</li>
        <li><b>Fatto</b> passa alla tappa successiva, anche quando manca la rete. Se lo tocchi per sbaglio c'è <b>Annulla</b>.</li>
        <li><b>"Oggi" prende il posto di "Risultato"</b>: un giro si apre dentro la scheda da cui lo tocchi e la freccia in alto torna indietro. Il piano di più giorni si apre dentro Percorso.</li>
        <li><b>Ricalcolare a giornata iniziata</b>: le tappe già fatte restano al loro posto, si riordinano solo le altre.</li>
        <li><b>Finito il giro</b>, o se oggi non ne hai, vedi i prossimi.</li>
        <li><b>Meteo</b>: durante la giornata si aggiorna da solo.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.133 — la nuova schermata del giro calcolato</p>
      <ul class="info-list">
        <li><b>La giornata si legge in ordine</b>: partenza, strada, tappe, pranzo, soste e rientro, ognuno con il suo orario. In alto giorno, orari, tappe e chilometri.</li>
        <li><b>Naviga</b> è accanto a ogni tappa. Toccando la tappa si aprono indirizzo, meteo, orari, note e recapiti, con Chiama, WhatsApp e Modifica.</li>
        <li><b>Modifica giro</b> raccoglie tutto il resto: tappe nuove, ordine, giorno, partenza e rientro, pranzo, soste, note, costi e stampa.</li>
        <li><b>Più modifiche insieme</b>: aspettano nella barra in basso finché non tocchi Ricalcola; con Annulla il giro resta com'era.</li>
        <li><b>Pranzo e soste</b> si toccano per scegliere il posto, cambiare ora, spostarli o toglierli. Se togli qualcosa per sbaglio c'è <b>Annulla</b>.</li>
        <li><b>Note del giro</b>: riaprendo un giro il campo era vuoto e si rischiava di cancellarle. Ora si vedono sempre, anche nelle copie e nei giri condivisi.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.132 — la nuova schermata "Nuovo giro"</p>
      <ul class="info-list">
        <li><b>Il giorno</b> si sceglie con un tocco; partenza, arrivo e pranzo sono già impostati e riassunti in un riquadro: <b>Cambia</b> per modificarli.</li>
        <li><b>Una sola ricerca</b> trova i clienti dell'archivio e i luoghi di Google Maps, con telefono e orari: tocchi <b>+</b> e la tappa è aggiunta. In archivio va solo ciò che scegli di salvare.</li>
        <li><b>Tocca una tappa</b> per durata, appuntamento o fascia oraria, note, "Falla per prima" e "Vai anche se è chiuso".</li>
        <li><b>Orari e durate</b> si cambiano con <b>−</b> e <b>+</b> (tenendoli premuti scorrono) o toccando il valore.</li>
        <li><b>Annulla</b> se aggiungi o togli una tappa per sbaglio.</li>
        <li><b>Calcola il giro</b> e <b>Dividi su più giorni</b> restano sempre in basso.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.130 — correzioni in tutta l'app (riepilogo v5.121–5.130)</p>
      <ul class="info-list">
        <li><b>Ordine delle tappe</b>: oltre le 7 tappe il percorso viene ottimizzato davvero, prima ci si fermava al primo tentativo.</li>
        <li><b>Orari richiesti</b>: "Dalle" e "Alle" valgono anche da soli, e un appuntamento a orario fisso non viene più spostato da pranzo e soste.</li>
        <li><b>Pranzo e soste</b>: il pranzo non spezza più un lavoro per pochi minuti; se una pausa porta un intervento oltre la chiusura del cliente, l'app lo evita o lo segnala.</li>
        <li><b>Rientro massimo</b>: l'avviso guarda l'ora vera di rientro, e se lo togli da un giro resta tolto.</li>
        <li><b>Nuovo percorso</b>: data, orari e tappa scritta a mano non si cancellano più mentre li compili; un'app lasciata aperta non propone più il giorno prima.</li>
        <li><b>Modificare un giro</b>: cambiando data, ordine, pranzo o soste non si perdono più le altre impostazioni; le tappe aggiunte vanno nel punto migliore; le note si salvano da sole.</li>
        <li><b>Rete debole</b>: elenchi e tappe in attesa non spariscono più, e quando qualcosa non riesce l'app lo dice.</li>
        <li><b>Indirizzi</b>: se Google non trova un indirizzo l'app si ferma e dice quale, invece di calcolare chilometri inventati.</li>
        <li><b>Naviga</b> avvia le indicazioni invece di mostrare solo il segnaposto; nel percorso completo non ci sono più punti fantasma.</li>
        <li><b>Giri condivisi</b>: chi li riceve può anche chiamare i clienti.</li>
        <li><b>Schermo del telefono</b>: pannelli, orari e pulsanti non escono più dal bordo e i messaggi non coprono il menu in basso.</li>
        <li><b>Più giorni</b>: le località lontane e isolate si raggruppano in una giornata sola.</li>
        <li><b>Meteo</b>: di nuovo da Open-Meteo, ora per ora e nel punto esatto della tappa.</li>
        <li><b>Comandi vocali</b> eliminati.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.120 — archivio, navigazione e più giorni (riepilogo v5.111–5.120)</p>
      <ul class="info-list">
        <li><b>Più giorni, meno giri a vuoto</b>: la suddivisione automatica non lascia più giornate mezze vuote. Sul giro di prova reale: da 5 giornate a 3, con 57 km in meno.</li>
        <li><b>Le modifiche in anagrafica si vedono subito</b> nei giri già salvati — indirizzo, telefono, orari, coordinate — senza doverli rifare. Se cambia l'indirizzo, l'app avvisa che orari e km vanno ricalcolati.</li>
        <li><b>Il navigatore va sul GPS</b>: se la tappa ha le coordinate salvate, Naviga ci porta esattamente lì invece di cercare l'indirizzo scritto. Anche Waze, che prima veniva ignorato sulla singola tappa.</li>
        <li><b>Un luogo scelto sulla mappa si salva con le sue coordinate</b>, e ogni contatto salvato senza coordinate viene geolocalizzato dal server.</li>
        <li><b>Sede sempre visibile</b> nelle schede dell'archivio, e si vede quando manca.</li>
        <li><b>Ricerca per parole</b>: scrivere "Eni Cles" restringe davvero fra decine di omonimi, in qualsiasi ordine; se i risultati sono troppi l'app lo dice invece di troncare in silenzio.</li>
        <li><b>Ricerca da cellulare</b>: fino a 40 risultati e l'elenco arriva fino in fondo allo schermo.</li>
        <li><b>La pausa pranzo si sposta</b> nell'elenco riordinabile, senza doverle imporre un orario.</li>
        <li><b>Tappe a sede chiusa segnalate</b> nel piano su più giorni: prima l'avviso finiva solo nel log.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.090 — meno bug, più controllo (riepilogo v5.081–5.090)</p>
      <ul class="info-list">
        <li><b>Niente più doppioni</b>: modificare un giro salvato (data, tappe) o un cliente in anagrafica non crea più una copia; anche i giri multi-giorno si aggiornano invece di duplicarsi.</li>
        <li><b>Pausa pranzo</b>: cambiare il locale non sposta più l'orario; se togli l'orario fisso "alle", il pranzo resta (spezza una tappa lunga a metà giornata invece di sparire); eliminarlo lo tiene eliminato.</li>
        <li><b>Soste automatiche</b>: ora si possono togliere dal giro ("Togli soste") e non ritornano al ricalcolo.</li>
        <li><b>Riordino tappe</b>: una tappa spezzata dal pranzo non perde più metà durata; si conservano finestra oraria e "prima tappa".</li>
        <li><b>Impostazioni</b>: salvarle non sovrascrive più la partenza/arrivo impostati a mano.</li>
        <li>Recupero dati: importati i giri/contatti rimasti sul dispositivo e dal database precedente.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.080 — l'app torna ONLINE (riepilogo)</p>
      <ul class="info-list">
        <li>Si entra col proprio account: giri, contatti e impostazioni vivono sul server e ti seguono su ogni dispositivo. Sparita la "modalità locale" silenziosa che non sincronizzava.</li>
        <li>Risolto il guasto che teneva l'app "in caricamento per sempre": richieste che non ricevevano mai risposta (aggravate dai bot) intasavano il server. Ora ogni richiesta riceve SEMPRE una risposta entro pochi secondi.</li>
        <li>Avvio del database ~50 volte più leggero: stop al consumo anomalo di operazioni (a giugno aveva superato il limite gratuito e bloccato tutto).</li>
        <li>Se il server è irraggiungibile l'app lo dice chiaramente, con pulsante Riprova — mai più silenzio.</li>
        <li>Le modifiche fatte offline durante il periodo di guasto vengono inviate al server al primo accesso: nessuna perdita.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.070</p>
      <ul class="info-list">
        <li>Multi-giorno: ripristinata la costruzione per ZONA (valle) — che teneva insieme le tappe della stessa valle senza mescolare valli lontane — e aggiunta l'unione parziale sul corridoio: una giornata lontana poco piena prende singole tappe "sulla via" da una valle adiacente, senza svuotarla. Le giornate sono di nuovo coerenti per valle e più piene.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.060 — soste e pause pranzo (riepilogo)</p>
      <ul class="info-list">
        <li>Tocca una scheda Sosta o Pausa pranzo: la mappa mostra subito bar o ristoranti vicini con segnaposti; toccando un segnaposto vedi nome, stelle, numero recensioni e se è aperto, poi scegli il locale.</li>
        <li>Il locale scelto aggiorna la scheda esistente (niente tappa duplicata) e diventa una vera tappa del giro: il percorso si ricalcola con tempi e ETA reali dalla tappa precedente.</li>
        <li>Scheda sosta riempita: tocca per navigare, pulsante matita per cambiare locale, cestino per eliminare.</li>
        <li>Barra di navigazione inferiore stabile su iPhone (safe area) e picker Maps con barra di ricerca sotto la status bar.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.053</p>
      <ul class="info-list">
        <li>Soste e pause pranzo come vere tappe: l'app le riempie dall'archivio (sosta/ristorante salvati) con dati e tempi di percorrenza reali, incluse nel calcolo del giro. Tocca una scheda sosta/pranzo per scegliere o cambiare il locale su Maps; la scelta diventa una tappa fissa e il percorso si ricalcola. Comportamento uniforme tra soste automatiche e scelte manualmente.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.052</p>
      <ul class="info-list">
        <li>Fix definitivo barra navigazione inferiore su iOS: body bloccato al viewport, solo .app scrolla internamente — la tab bar non si muove mai durante lo scroll, neanche con future modifiche al layout.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.051</p>
      <ul class="info-list">
        <li>Schede Sosta e Pausa pranzo: clic sulla card apre direttamente Maps con la ricerca corretta (bar o ristorante vicino). Rimossi i due pulsanti separati; piccola icona segnaposto indica l'azione.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.050</p>
      <ul class="info-list">
        <li>Fix avvio server: rimossa dichiarazione const duplicata in index.js che causava SyntaxError al boot — il server non si avviava e il login restituiva errore su Safari.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.049</p>
      <ul class="info-list">
        <li>Fix URL assoluti in tutti i fetch (logout, cambio password, profilo, condivisione) — risolve l'errore "The string did not match the expected pattern" su Safari PWA.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.048</p>
      <ul class="info-list">
        <li>Card sosta e pranzo neutrali: nessun luogo pre-selezionato, l'utente apre Maps per cercare nelle vicinanze o cerca nell'app per assegnare un luogo specifico e salvarlo in archivio.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.047</p>
      <ul class="info-list">
        <li>Fix duplicazione giro: ricalcolo ordine tappe e toggle pausa pranzo ora aggiornano il giro esistente invece di crearne uno nuovo; state.route.id tiene traccia del giro in modifica nel tab Percorso.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.046</p>
      <ul class="info-list">
        <li>"Scegli su Maps" e "Completa con Maps" ora funzionano anche nel pannello Percorso (non solo nell'archivio): importano nome, indirizzo, coordinate e orari di apertura direttamente nello stato della tappa in fase di inserimento.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.045</p>
      <ul class="info-list">
        <li>Multi-giorno: ripristinata la costruzione per ZONA (valle), che teneva insieme le tappe della stessa valle e univa solo le giornate adiacenti compatibili. Il tentativo successivo (costruzione "a tappe") sul giro reale attraversava valli opposte e separava le tappe gemelle, quindi è stato annullato. Le giornate ora sono di nuovo coerenti per valle.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.040</p>
      <ul class="info-list">
        <li>Caricamento più veloce su iOS: la schermata di avvio sparisce subito e l'app è pronta all'uso; al ritorno da un'altra app non ricomincia da capo</li>
        <li>Meteo cliccabile su tutte le tappe: l'icona meteo apre 3bMeteo sul comune della tappa</li>
        <li>I contatti possono essere taggati come sosta caffè o luogo pranzo anche senza essere di tipo "Sosta" o "Ristorante"</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.030 — pianificazione multi-giorno (riepilogo)</p>
      <ul class="info-list">
        <li><strong>Nuovo motore di costruzione delle giornate.</strong> Ora il programma parte dalla tappa più lontana e costruisce la giornata tirando dentro le tappe che sono <em>sulla via di rientro</em> verso casa, finché la giornata è piena; le tappe in eccesso restano disponibili per le giornate successive (unione parziale). Le giornate non finiscono più a metà mattina e non mescolano valli diverse.</li>
        <li><strong>Come funziona:</strong> ogni giornata rispetta orari, chiusura pranzo, soste e logica di arrivo come un giro singolo; le tappe dello stesso paese restano sempre insieme; le valli vicino casa vengono accorpate in un'unica giornata dedicata; si pianificano solo i giorni feriali; i giri si possono salvare e ricalcolare.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.029</p>
      <ul class="info-list">
        <li>Multi-giorno: l'unione delle giornate ora usa la "deviazione per tappa" (quanto allunga il viaggio includere un'altra giornata, per ogni tappa aggiunta). Così si uniscono le giornate davvero sulla via (Tione/Riva + Rovereto, Primiero + Valsugana) e non quelle che richiederebbero una deviazione in un'altra valle (es. Pusteria + Fiemme). Le giornate si riempiono meglio senza mescolare valli.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.028</p>
      <ul class="info-list">
        <li>Ora puoi <strong>salvare un giro multi-giorno</strong> (le sue tappe) e <strong>ricalcolarlo</strong> quando vuoi, senza re-inserire tutto. Dalla schermata della suddivisione in giorni premi "Salva giro"; lo ritrovi nel form percorso sotto "Giri salvati (più giorni)" con il tasto Ricalcola, che ti riporta direttamente alla suddivisione in giornate aggiornata.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.027</p>
      <ul class="info-list">
        <li>Multi-giorno: l'unione delle giornate ora avviene a <strong>giornate intere</strong>, non più tappa per tappa. Così le tappe dello stesso paese non si separano mai (prima le due di Rovereto finivano in giorni diversi) e le tappe vicino casa non vengono "appese" a giorni di direzione sbagliata (niente più Pergine col giro di Tione/Riva, né tappe servite dopo la chiusura). Si uniscono solo le giornate che insieme restano un corridoio (es. Tione/Riva + Rovereto, oppure Primiero con la Valsugana). Margine di sicurezza sul rientro per non sforare gli orari.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.026</p>
      <ul class="info-list">
        <li>Multi-giorno: l'unione delle giornate ora le mantiene un <strong>corridoio</strong> (andata e ritorno), evitando che, sommando tanti tratti brevi, una giornata attraversi più valli (es. la catena Ortisei → Cles → Pergine). Si uniscono solo le tappe davvero sulla via (es. Tione/Riva + Rovereto); le valli diverse restano separate. Giornate piene ma coerenti.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.025</p>
      <ul class="info-list">
        <li>Multi-giorno: nuova fase di <strong>riempimento</strong> delle giornate. Dopo aver creato i giri per zona, le giornate vengono sfruttate appieno unendo quelle adiacenti che ci stanno (es. Tione/Riva + Rovereto): si parte dalla giornata più lontana e si assorbono le tappe più vicine finché la giornata regge (orari, chiusure, pranzo). Le valli opposte non si uniscono. Così le giornate non finiscono più a metà mattina.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.024</p>
      <ul class="info-list">
        <li>Tappe rimaste indietro: vengono riempite in una sola giornata; se non ci stanno tutte se ne usa una seconda (prima si riempie una giornata), e una tappa resta isolata solo se è inevitabile. Messaggio in Diagnostica più chiaro.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.023</p>
      <ul class="info-list">
        <li>Multi-giorno, due affinamenti alla logica delle zone: i giri ora partono dalla zona il cui estremo è <strong>più vicino a casa</strong> e si allontanano via via; le eventuali tappe <strong>rimaste indietro</strong> (giornate da una sola tappa) vengono accorpate in un unico gruppo alla fine, invece di restare giornate isolate. Sempre con orari, chiusure pranzo e logica di arrivo reali.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.022</p>
      <ul class="info-list">
        <li><strong>Multi-giorno per zone:</strong> ora prima si individuano gli estremi delle varie zone (valli), poi ogni tappa va nella zona del suo estremo, e i giri si costruiscono dentro ogni zona — niente più valli mescolate nella stessa giornata. Le tappe vicino casa fanno una giornata unica (non più una giornata per tappa). Le tappe nello stesso paese restano sempre insieme.</li>
        <li><strong>Salta sabato e domenica:</strong> le giornate sono pianificate solo nei giorni feriali, così non capita più di trovare tappe assegnate a un giorno in cui i negozi sono chiusi.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.021 — riepilogo multi-giorno</p>
      <ul class="info-list">
        <li><strong>Annullato il vincolo direzionale della v5.020:</strong> frammentava il piano in troppe giornate, spingendo le ultime tappe nel weekend (banche chiuse) e creando giornate da una tappa sola. Tornati alla logica della v5.019.</li>
        <li><strong>Come funziona ora il multi-giorno:</strong> ogni giornata parte dalla tappa più lontana e rientra verso casa; la fattibilità (orari, chiusure, pranzo, soste, interventi spezzati) è calcolata dallo stesso motore della giornata singola; le tappe nello stesso paese restano unite. La Diagnostica mostra geometria, semi, tappe scartate col motivo e margini. Ancora da migliorare: scelta del giorno della settimana (evitare i giorni di chiusura) e coerenza delle valli.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.019</p>
      <ul class="info-list">
        <li>Diagnostica multi-giorno molto più dettagliata, per capire e correggere i raggruppamenti: la geometria reale (tempo da casa a ogni paese, vicino più prossimo di ognuno), il paese che apre ogni giornata, l'elenco di <em>tutte</em> le tappe scartate con il motivo esatto (rientro oltre orario / fuori chiusura / altra direzione), e per ogni giornata il margine rimasto, le attese e l'orario del pranzo.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.018</p>
      <ul class="info-list">
        <li>Diagnostica multi-giorno: ora ogni giornata e ogni tappa sono identificate dal <strong>paese</strong> (località) invece che dal nome cliente, che spesso è identico (es. tante filiali con lo stesso nome). Ogni giornata mostra la sequenza dei paesi e il motivo per cui la tappa successiva non è entrata. Serve a capire e correggere i raggruppamenti.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.017</p>
      <ul class="info-list">
        <li>La pianificazione multi-giorno ora decide cosa entra in ogni giornata usando <strong>lo stesso motore della giornata singola</strong>: orari di apertura e chiusura, pranzo, soste e interventi spezzati sono valutati esattamente come in un giro normale. Una giornata è valida solo se rientra nell'orario massimo (pause comprese) e nessuna tappa viene servita dopo la chiusura. Risolve i casi in cui una tappa (es. Bressanone) finiva in una giornata dedicata per via dell'interazione con la pausa pranzo. La Diagnostica mostra il vero orario di rientro e le eventuali tappe fuori chiusura.</li>
      </ul>
      <ul class="info-list">
        <li>I tempi di percorrenza calcolati vengono ora riutilizzati (cache): la pianificazione multi-giorno è più veloce e consuma meno chiamate alle mappe. Base tecnica per far seguire alla pianificazione multi-giorno lo stesso motore della giornata singola.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.015</p>
      <ul class="info-list">
        <li>Multi-giorno: annullato il criterio "sul corridoio" della v5.014, che sul giro reale spezzava il piano in troppe giornate (valli lontane come Bressanone, Cles e Primiero finivano in giornate dedicate). Ripristinata la logica precedente, che riempiva meglio le giornate.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.011</p>
      <ul class="info-list">
        <li>Multi-giorno, due correzioni importanti: (1) quando una giornata è troppo piena, a saltare è la tappa più vicina a casa (terminale, facile da fare un altro giorno), non una tappa di passaggio come Bressanone — che ora resta nella zona lontana col resto del corridoio; (2) la verifica oraria è più precisa: tiene conto che il giro parte presto e arriva all'apertura, e che una tappa a ridosso della chiusura mattutina si fa nel pomeriggio — così le giornate si riempiono correttamente senza sforare gli orari</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.010 — riepilogo pianificazione multi-giorno</p>
      <ul class="info-list">
        <li><strong>Cosa fa:</strong> dato un insieme di tappe troppo grande per un giorno, le suddivide in più giornate (rientro a casa ogni sera, numero di giorni automatico), partendo dalle zone più lontane.</li>
        <li><strong>Distanze reali:</strong> usa i tempi di guida effettivi di Google (non la linea d'aria), fondamentale in montagna.</li>
        <li><strong>Per zona:</strong> ogni giornata cresce compatta attorno al punto più lontano; le tappe nello stesso paese restano sempre insieme; le tappe vicine a casa per ultime.</li>
        <li><strong>Far-first:</strong> il giro parte dalla tappa più lontana (viaggio lungo a negozi chiusi, più tempo utile) anticipando la partenza per arrivare all'apertura.</li>
        <li><strong>Orari rispettati:</strong> una tappa che cadrebbe dopo la chiusura va in un altro giorno (tolleranza 10 min).</li>
        <li><strong>Riorganizzazione manuale:</strong> trascini le tappe tra le giornate e usi le frecce; "Ricalcola" aggiorna orari e km.</li>
        <li><strong>Diagnostica:</strong> riquadro copiabile con copertura tempi reali, motivo di chiusura di ogni giornata e tappe fuori orario.</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.009</p>
      <ul class="info-list">
        <li>Diagnostica più dettagliata: per ogni giornata mostra ora gli orari risolti della prima tappa e se la partenza è stata anticipata per arrivare all'apertura — spiega i casi in cui una tappa lontana "parte tardi" e arriva a metà mattina</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.008</p>
      <ul class="info-list">
        <li>Diagnostica multi-giorno: in fondo al piano c'è ora un riquadro "Diagnostica" (copiabile) che mostra quante coppie casa/tappe hanno usato i tempi di guida reali di Google, perché ogni giornata si è chiusa (budget/orari) e quali tappe risultano fuori chiusura — utile per capire e migliorare i raggruppamenti</li>
        <li>Tappe nello stesso paese: ora vengono tenute insieme anche per nome località (non solo per distanza), così due tappe dello stesso comune non finiscono più in giornate diverse</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.007</p>
      <ul class="info-list">
        <li>Multi-giorno, tre migliorie: (1) ogni giornata parte dalla tappa più lontana e rientra verso casa, così il viaggio lungo si fa quando i negozi sono chiusi e resta più tempo utile al lavoro; (2) se una tappa cadrebbe dopo la chiusura, viene messa in un altro giorno; (3) le tappe vicine o nello stesso paese restano sempre nella stessa giornata, mai divise</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.006</p>
      <ul class="info-list">
        <li>Multi-giorno, giornate per zona: ogni giornata ora cresce come zona compatta attorno al punto più lontano (es. tutto il nord: San Candido, Brunico, Bressanone, Bolzano, Merano, comprese le deviazioni di zona), aggiungendo sempre la tappa più vicina al gruppo. Le tappe vicine a casa restano per gli ultimi giorni invece di essere infilate nel giro lontano "perché sulla via" — niente più zigzag</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.005</p>
      <ul class="info-list">
        <li>Multi-giorno, distanze reali su strada: l'organizzazione delle giornate ora usa i tempi di guida effettivi (non la linea d'aria), fondamentale in montagna. Risolve i raggruppamenti senza senso (es. da San Candido verso la Val di Fassa ignorando Bolzano/Egna sul percorso): ora le tappe sullo stesso corridoio stradale finiscono nella stessa giornata</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.004</p>
      <ul class="info-list">
        <li>Multi-giorno, nuova logica di organizzazione: ogni giornata parte dalle tappe più lontane e raccoglie quelle che si incontrano avvicinandosi a casa, così il punto più lontano si accorcia ogni giorno e non si torna mai oltre dove si è già stati. Tappe nello stesso luogo sempre insieme (salvo orari incompatibili); le tappe vicine a casa restano per ultime. Meno ore di guida e meno avanti-e-indietro</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.003</p>
      <ul class="info-list">
        <li>Riorganizzazione manuale del piano multi-giorno: nella schermata delle giornate puoi trascinare una tappa per spostarla tra i giorni, e usare le frecce su/giù per le regolazioni fini (spostandola oltre l'ultima giornata crei un nuovo giorno). Premi "Ricalcola giornate" per aggiornare ordine, orari e km rispettando la tua organizzazione</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.002</p>
      <ul class="info-list">
        <li>Multi-giorno e orari di apertura: la suddivisione in giornate ora rispetta gli orari delle tappe — una tappa non viene più messa in una giornata dove verrebbe raggiunta o conclusa dopo la chiusura (tolleranza 10 minuti se l'intervento è già iniziato). Le tappe incompatibili vengono spostate su giornate diverse</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.001</p>
      <ul class="info-list">
        <li>Interfaccia multi-giorno: nel form percorso c'è ora il pulsante "Pianifica su più giorni". Calcola la suddivisione automatica delle tappe in più giornate (rientro a casa ogni sera, meno km possibili) e la mostra nel tab Risultato con un riepilogo e l'elenco delle giornate</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v5.000</p>
      <ul class="info-list">
        <li><strong>Pianificazione multi-giorno (avvio V5):</strong> è attivo il motore che suddivide automaticamente molte tappe in più giornate, ognuna con rientro a casa la sera, rispettando la finestra oraria e cercando di fare meno chilometri possibile. Il numero di giornate è calcolato in automatico. L'interfaccia per usarlo dall'app arriva a breve</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.130</p>
      <ul class="info-list">
        <li><strong>Pranzo tappe spezzate:</strong> per una tappa spezzata dalla chiusura di mezzogiorno il pranzo va ora sempre nel gap di chiusura (lavori il mattino, mangi durante la chiusura, riparti all'apertura), anche se stai guidando verso la tappa durante la finestra pranzo</li>
        <li><strong>Pranzo dopo l'intervento:</strong> se concludi una tappa entro la finestra pranzo, prima fai l'intervento e poi mangi vicino — niente più deviazioni per mangiare prima di lavorare, né tappe spinte dentro la propria chiusura</li>
        <li><strong>Soste e pranzi più sensati:</strong> soste cercate sul percorso (le più vicine alla strada, non le mete famose lontane), con soglia qualità 4★/5 recensioni; pranzi solo in ristoranti/trattorie/mense/pizzerie ≥4.3★, 20 recensioni, entro ~25€; scartate le deviazioni eccessive</li>
        <li><strong>Orari e avvisi:</strong> il pomeriggio delle tappe spezzate riparte all'orario giusto (la pausa è assorbita dalla chiusura); avviso "arrivo prima dell'apertura" anche quando sono le pause a spostare l'arrivo; avviso quando un intervento sfora la chiusura per soste accumulate</li>
        <li><strong>Split intelligente:</strong> se l'intervento non sta nel solo pomeriggio la tappa viene spezzata comunque (mattino + pomeriggio) invece di lavorare durante la chiusura; il tempo di guida del pranzo è sempre visibile sulla card</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.129</p>
      <ul class="info-list">
        <li>Pranzo dopo l'intervento, non prima: se arrivi a una tappa e la concludi entro la finestra pranzo, ora fai prima l'intervento e mangi dopo (vicino alla tappa). Evita di deviare a mangiare per poi tornare a lavorare e, soprattutto, evita che la tappa venga spinta dentro la sua chiusura di mezzogiorno. Le tappe lunghe che finirebbero dopo le 14:00 usano ancora il pranzo durante la guida</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.128</p>
      <ul class="info-list">
        <li>Avviso "arrivo prima dell'apertura" ora mostrato anche quando le pause (pranzo, soste) spostano l'arrivo prima dell'orario di apertura della tappa — prima in questi casi l'attesa c'era ma non veniva segnalata</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.127</p>
      <ul class="info-list">
        <li>Criteri pranzo più selettivi: ristoranti, trattorie, mense e pizzerie con almeno 4.3 stelle, 20 recensioni e fascia di prezzo entro ~25€ a persona — esclusi i locali più cari e quelli poco recensiti</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.126</p>
      <ul class="info-list">
        <li>Soglia qualità soste: vengono considerati solo locali con almeno 4 stelle e 5 recensioni — tra questi si sceglie comunque il più vicino al percorso. Un minimo di qualità garantito, senza allontanarsi dal tragitto</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.125</p>
      <ul class="info-list">
        <li>Soste sul percorso, non più mete lontane: il sistema cerca ora i bar più vicini alla strada (non i più famosi della zona) e sceglie quello più vicino al tragitto invece del meglio recensito a chilometri di distanza. Aspettative più basse sul locale, ma sul percorso — meglio un bar normale sotto casa che un rifugio a 7 km</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.124</p>
      <ul class="info-list">
        <li>Soste automatiche non più troppo lontane: se l'unico posto trovato richiede una deviazione superiore al limite (anche in direzione opposta alla tappa successiva), la sosta non viene più inserita — prima poteva comparire una sosta a 14 km / 17 min per una pausa di 10 minuti</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.123</p>
      <ul class="info-list">
        <li>I clienti possono essere contrassegnati come sosta caffè ☕ e/o luogo pranzo 🍽 — nella scheda contatto due nuove caselle attivano l'inclusione automatica nei percorsi; le icone appaiono anche sulle card dell'archivio</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.122</p>
      <ul class="info-list">
        <li>Ripresa pomeriggio all'orario giusto: dopo la pausa pranzo nel gap di chiusura, la tappa riprende esattamente all'apertura pomeridiana (es. 14:30) e non in ritardo — prima il pranzo spingeva avanti l'orario di ripresa di un'ora abbondante</li>
        <li>Tempo di guida del pranzo sempre visibile: la card della pausa pranzo mostra ora la deviazione (andata e ritorno) per raggiungere il ristorante, oppure "sul percorso" se non serve deviare</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.121</p>
      <ul class="info-list">
        <li>Tappa lavorata durante la chiusura: quando l'intervento non sta interamente nel pomeriggio, la tappa viene ora spezzata sulla pausa di chiusura (es. 09:00–13:00 / 14:30–16:00, arrivo 12:16 → lavoro 12:16–13:00 e 14:30–15:46) invece di proseguire ignorando l'orario. Il gap di chiusura diventa così la pausa pranzo naturale, che prima non veniva inserita</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.120</p>
      <ul class="info-list">
        <li><strong>Pranzo durante attesa apertura:</strong> il ristorante viene ora cercato vicino alla tappa dove si attende (la destinazione), non a metà della tratta percorsa per arrivarci — risolve il pranzo collocato a Bolzano mentre si stava andando a Riva del Garda</li>
        <li><strong>Avvisi orari:</strong> nuovo avviso quando le soste accumulate spingono un intervento oltre l'orario di chiusura; arrivo nel gap pranzo spostato all'apertura pomeridiana; soglia minima 45 min per il lavoro mattutino prima dello split</li>
        <li><strong>Tappe con attesa apertura:</strong> orario di servizio ri-ancorato all'apertura effettiva e timeShift ridotto dell'attesa assorbita — le tappe successive non vengono più sovra-spostate</li>
        <li><strong>Gap chiusura pranzo:</strong> il tempo morto tra mattina e pomeriggio di una tappa spezzata viene usato per pranzo (se raggiungibile) o per una sosta breve</li>
        <li><strong>Ricalcolo giro:</strong> tappe spezzate trasmettono orari e durata totale corretti; orari recuperati dall'archivio contatti come fallback; ordine tappe preservato</li>
        <li><strong>Soste automatiche:</strong> soste salvate escluse se troppo lontane dalla posizione corrente; tempi di viaggio sempre visibili su ogni card</li>
        <li><strong>Meteo:</strong> riga meteo cliccabile (MeteoTrentino/Suedtirol); timeout aumentato a 6s; deduplicazione richieste Open-Meteo per evitare errori 429</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.119</p>
      <ul class="info-list">
        <li>Avviso quando un intervento sfora la chiusura: se le soste accumulate spostano l'inizio del lavoro oltre l'apertura e il servizio finisce dopo l'orario di chiusura, la tappa mostra un avviso invece di sforare in silenzio</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.118</p>
      <ul class="info-list">
        <li>Arrivo dopo chiusura mattutina: se non c'è abbastanza tempo prima della chiusura (< 45 min), l'intervento viene spostato interamente al pomeriggio invece di creare uno spicchio di lavoro troppo breve che i ritardi da soste renderebbero impossibile</li>
        <li>Pranzo durante attesa apertura: quando si arriva vicino a una tappa che non è ancora aperta e c'è tempo prima dell'apertura, il planner cerca automaticamente un ristorante in zona per non sprecare quell'attesa</li>
        <li>Ricalcolo giro: gli orari di apertura vengono ora recuperati anche dall'archivio contatti locale quando non presenti nelle righe del risultato salvato — risolve definitivamente Fineco con "Non indicato" al ricalcolo</li>
        <li>Tempi di viaggio sempre visibili: ogni tappa, sosta e pranzo mostra ora il tempo di percorrenza (🚗 Xmin · Ykm) direttamente nella card senza dover espandere il dettaglio</li>
        <li>Ricalcolo giro: le tappe spezzate (es. 09:00–13:00 / 14:00–18:00) ora trasmettono correttamente gli orari e la durata totale al planner</li>
        <li>Soste automatiche: le soste salvate vengono ora scartate se si trovano troppo lontane dalla posizione attuale</li>
        <li>Gap chiusura pranzo: se la tappa è spezzata e nel gap c'è tempo sufficiente, cerca automaticamente un ristorante raggiungibile</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.113</p>
      <ul class="info-list">
        <li>Fix orari tappa: se si arriva durante la pausa pranzo (chiusura 13:00–14:00) l'intervento viene spostato all'apertura pomeridiana invece di sovrapporsi alla chiusura</li>
        <li>Fix orari tappa: se l'intervento supera la chiusura mattutina ma lo split non è possibile, l'intervento viene spostato al pomeriggio</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.112</p>
      <ul class="info-list">
        <li>Meteo cliccabile: icona/riga meteo di ogni tappa apre il sito sorgente (MeteoTrentino per Trentino, Suedtirol per Alto Adige)</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.111</p>
      <ul class="info-list">
        <li>Fix ordine tappe: ricalcolo da vista risultato ora preserva l'ordine del giro caricato (manualOrder=true)</li>
        <li>Meteo: timeout fetch aumentato a 6s (era 2.5s) — MeteoTrentino e Open Data Hub non vanno più in timeout</li>
        <li>Open-Meteo: deduplicazione in-flight — più tappe in parallelo con stesse coordinate usano un'unica richiesta HTTP; elimina 429</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.110</p>
      <ul class="info-list">
        <li>Meteo Provincia di Bolzano/Alto Adige: usa Open Data Hub South Tyrol (14 comuni); fallback su Open-Meteo</li>
        <li>Open-Meteo: cache in-memory per data+coordinate — evita 429 quando più tappe hanno coordinate simili</li>
        <li>Soste: stessa sosta salvata non viene più inserita due volte nello stesso percorso</li>
        <li>Pausa pranzo durante la guida: centro di ricerca proporzionale al tempo disponibile (LUNCH_CLOSE − durata − partenza)</li>
        <li>Retry ristorante con raggio esteso se il primo candidato è fuori finestra o fuori percorso</li>
        <li>Soste cercate lungo il percorso (20 min avanti), non alla tappa di partenza</li>
        <li>Retry sosta con raggio 25km anche quando il posto trovato supera maxDetour (non solo quando API restituisce null)</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Riepilogo v4.001 – v4.100</p>
      <ul class="info-list">
        <li><strong>Form e layout:</strong> campi Data/Partenza/Rientro sulla stessa riga, durata interventi in HH:MM, picker orario iOS corretto, selettori finestra oraria compatti</li>
        <li><strong>Finestre orarie tappe:</strong> modalità Disponibilità / Fissa per ogni tappa; modifica inline direttamente dalla card nel risultato senza uscire dal giro</li>
        <li><strong>Planner:</strong> prima tappa fissa ritarda la partenza; priorità pranzo azzera il contatore soste; ricalcolo aggiorna il giro esistente invece di crearne uno nuovo; auto-split quando il cliente chiude a pranzo senza orario pomeridiano</li>
        <li><strong>Pausa pranzo:</strong> orario fisso configurabile (es. 12:30); split dinamico della tappa; ristorante su mappa; tempo di viaggio proporzionale alla posizione sul segmento; fallback Places API se il salvato è fuori orario</li>
        <li><strong>Soste automatiche:</strong> logica riscritta con finestre temporali precise; Places API con chiave server (nessuna restrizione referrer); log debug copiabile; sosta nell'ultima tratta verso casa; retry con raggio 25 km se nulla trovato a 15 km</li>
        <li><strong>WhatsApp e mail:</strong> messaggi precompilati per conferma appuntamento (data futura) e ETA giornaliera; email con stesso testo; pulsanti telefono/WA/mail sempre visibili su ogni tappa</li>
        <li><strong>Giri salvati:</strong> cartelle sincronizzate; ricerca avanzata per nome/data/tappa; badge "Condiviso da [nickname]"; note per giro; smart naming automatico; duplica giro</li>
        <li><strong>Archivio e contatti:</strong> selezione multipla con eliminazione bulk; ricerca per rilevanza; scroll-jump eliminato; calendario visite lazy; visualizzazione sul contatto</li>
        <li><strong>Temi e costi:</strong> palette Aziendali con colore primario + secondario personalizzabili; costi multi-operatore con toggle visibilità; meteo Trentino con bollettino provinciale</li>
        <li><strong>Infrastruttura:</strong> tracciamento chiamate API esterne nel pannello admin; fix SQLite id=0; dedup richieste /api/plan; fix login Safari PWA con Face ID; fix bfcache iOS</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.080</p>
      <ul class="info-list">
        <li>Ricerca archivio senza scroll-jump: la lista si aggiorna senza distruggere l'input</li>
        <li>Crash "mostra tutti" + elimina risolto: storico visite ora lazy (generato solo all'apertura)</li>
        <li>Selezione multipla archivio: pulsante Seleziona sempre visibile, carica automaticamente tutti i contatti</li>
        <li>Ripristino tab e giro dopo reload in background (iOS)</li>
        <li>Giro condiviso mostra "Condiviso da [nickname]" invece di badge "Importato"</li>
        <li>Calcolo costi multi-operatore: tariffa lavoro oraria per operatore, ore guida × N operatori</li>
        <li>Calcolo costi nascosto di default, attivabile con toggle nel riepilogo giro</li>
        <li>Fix impostazioni: salvataggio con try/catch, anteprima tema annullata al Chiudi</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.070</p>
      <ul class="info-list">
        <li>Partenza/arrivo in modifica giro: stessa barra di ricerca e selettore Maps della creazione percorso</li>
        <li>Pausa pranzo visibile sulla mappa con marker arancione e inclusa nel tracciato</li>
        <li>Deviazione max soste in minuti (non km); tempo viaggio al ristorante incluso nella durata pranzo</li>
        <li>Tab bar rimane fissa su iOS (fix overflow-x:clip); "Prima tappa fissa" su tutte le tappe</li>
        <li>Selettore finestra oraria attivo appena si inserisce un orario, senza ricalcolo</li>
        <li>Tema aziendale (palette custom): tutti i colori dell'app rispettano il colore scelto</li>
        <li>Anteprima tema live nelle impostazioni — si annulla chiudendo senza salvare</li>
        <li>Fix pausa pranzo con orario fisso inserita all'orario sbagliato</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.060</p>
      <ul class="info-list">
        <li>Indirizzo di casa dalle impostazioni auto-compilato come partenza/arrivo; pulsante matita per modifica testuale diretta</li>
        <li>Orario fisso pranzo (Pranzo alle): toggle attiva/disattiva in form percorso, pannello giro e card per-tappa</li>
        <li>Split vincolante: tappa che inizia prima e finisce dopo l'orario pranzo viene spezzata esattamente a quell'ora</li>
        <li>Messaggi WhatsApp/mail: logica data/ora corretta — passato → silenzio, oggi+passato → silenzio, oggi+futuro → ETA, futuro → disponibilità</li>
        <li>Nuovo template messaggio data futura con placeholder "(specificare)" per tipo intervento</li>
        <li>Pulsanti telefono/WhatsApp/mail sempre visibili anche senza contatto salvato</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.050</p>
      <ul class="info-list">
        <li>Hook pre-commit: blocca il commit se versione, CHANGELOG, service-worker o sezione Novità non sono aggiornati</li>
        <li>WhatsApp e mail: se l'arrivo stimato è già nel passato viene inviato un messaggio vuoto</li>
        <li>Mail precompilata: il corpo del messaggio segue la stessa logica del testo WhatsApp</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.040–v4.048</p>
      <ul class="info-list">
        <li>Pulsante WhatsApp nelle card tappa — messaggi precompilati: conferma appuntamento (data futura) o ETA in tempo reale (oggi)</li>
        <li>Tracciamento chiamate API esterne nel pannello admin (Google Maps, OpenRoute, Open-Meteo) con grafico giornaliero</li>
        <li>Pulsante cestino discreto per rimuovere una tappa direttamente dalla vista giro</li>
        <li>Ricalcolo giro aggiorna il record esistente — nome e note vengono preservati</li>
        <li>Nomi giro unici garantiti — rinomina segnala errore se il nome è già in uso</li>
        <li>Smart naming automatico per nuovi giri: sede/cliente unico o prima tappa + data italiana</li>
        <li>Fix login Safari PWA con Face ID: URL assoluti in tutti i fetch</li>
        <li>Fix priorità pranzo su soste: contatore cumulativo azzerato al pranzo</li>
        <li>Fix flag "Prima tappa": il planner sposta correttamente la tappa marcata in testa</li>
        <li>Fix finestra oraria fissa su prima tappa: l'orario di partenza viene retroceduto di conseguenza</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.030</p>
      <ul class="info-list">
        <li>Finestra oraria "Fissa": durata tappa = timeTo − timeFrom, visualizzata e non modificabile manualmente</li>
        <li>Fix planner: effectiveDuration corretta per finestre fisse e tappe spezzate dal pranzo</li>
        <li>Toggle pranzo dal giro: aggiunta e rimozione entrambe funzionanti, tutti i parametri passati correttamente</li>
        <li>Fix pannello "Modifica impostazioni giro": campo Rientro max aggiunto, startTime pre-popolato dall'originale</li>
        <li>Fix maggiorazione oraria: driveMinutes con buffer usato per calcolo partenza — arrivi puntuali</li>
        <li>Pannello finestre orarie tappe nella vista risultato — modifica Dalle/Alle senza uscire dal giro</li>
        <li>Fix picker iOS Dalle/Alle: render() su blur — il picker non viene più distrutto mentre è aperto</li>
        <li>Mappe in stile scuro quando il tema app è notte</li>
      </ul>

      <p style="font-weight:600;font-size:0.85rem;margin-top:14px;margin-bottom:6px;">Novità v4.020</p>
      <ul class="info-list">
        <li>Impostazioni tappa modificabili direttamente dalla card del giro (durata, finestra oraria, prima tappa, ignora orari)</li>
        <li>Finestre orarie "Disponibilità" e "Fissa" per ogni tappa — il planner pianifica di conseguenza</li>
        <li>UI selettore modalità finestra oraria compatto stile iOS</li>
        <li>Campo "Rientro max" pre-compilato con il default dalle impostazioni</li>
        <li>Note libere per ogni giro — testo libero salvato separatamente</li>
        <li>Durata interventi in formato HH:MM in tutti i campi</li>
        <li>Soste/ristoranti rispettano gli orari di apertura</li>
        <li>Fix picker iOS — non si chiude più durante la selezione</li>
      </ul>
    </div>`;
}

// ── data loading ──────────────────────────────────────────────────────────────

// Ranking per pertinenza: anche con 1-2 lettere i risultati "giusti" emergono
// in cima invece di restare sepolti tra i match casuali in note e indirizzi
function rankAddressMatches(list, query) {
  // Ricerca per PAROLE (come il server): ogni parola deve comparire da qualche parte nel
  // contatto, così si restringe un'insegna diffusa aggiungendo la città ("Eni Cles").
  // Il punteggio è dato dalla parola messa peggio: i match sul nome vengono prima di
  // quelli su sede/indirizzo, e chi inizia con la parola cercata sta in cima.
  const ql = (query || "").replace(/[\s ]+/g, " ").trim().toLowerCase();
  if (!ql) return list;
  const words = ql.split(" ").filter(Boolean);
  const scoreWord = (a, w) => {
    const cust = (a.customer || "").toLowerCase();
    const act = (a.activity || "").toLowerCase();
    const name = act + " " + cust;
    if (cust.startsWith(w) || act.startsWith(w)) return 0;
    if (name.split(/\s+/).some(t => t.startsWith(w))) return 1;
    if (name.includes(w)) return 2;
    if ((a.location || "").toLowerCase().includes(w)) return 3;
    if ((a.fullAddress || "").toLowerCase().includes(w)) return 4;
    if ((a.notes || "").toLowerCase().includes(w)) return 5;
    return -1;
  };
  const score = (a) => {
    let worst = 0;
    for (const w of words) {
      const s = scoreWord(a, w);
      if (s < 0) return -1;          // una parola non trovata → contatto escluso
      if (s > worst) worst = s;
    }
    return worst;
  };
  return list
    .map(a => ({ a, s: score(a) }))
    .filter(x => x.s >= 0)
    .sort((x, y) => x.s - y.s)
    .map(x => x.a);
}

async function refreshAddresses() {
  if (!state.addressSearch && !state.archiveShowAll) {
    state.addresses = [];
    return;
  }
  const search = state.addressSearch;
  const found = await api(`/api/addresses?search=${encodeURIComponent(search)}`).catch(() => null);
  if (state.addressSearch !== search) return; // nel frattempo si è cercato altro: risposta superata
  state.addresses = rankAddressMatches(found || state.allAddresses, search);
}

// Se la rete manca si TENGONO i dati già a schermo: prima un errore li sostituiva con un elenco
// vuoto e i giri (o i contatti) sembravano spariti. Risponde false se non è riuscito ad aggiornare.
// Vince sempre la richiesta partita per ultima: una risposta in ritardo riportava indietro l'elenco.
const _listTurns = {};
async function refreshList(key, path) {
  const turns = _listTurns[key] ||= { asked: 0, shown: 0 }, turn = ++turns.asked;
  try {
    const list = await api(path);
    if (turn > turns.shown) { state[key] = list; turns.shown = turn; }
    return true;
  } catch { return false; }
}

async function refreshAddressesForRoute() {
  const ok = await refreshList("allAddresses", "/api/addresses?search=");
  if (ok) { state.archiveLoaded = true; refreshRouteResults(); }
  return ok;
}
// L'elenco dei giri è in breve; quelli di oggi arrivano interi, così "Oggi" non deve chiedere altro.
let _routesLoading = 0; // richieste in corso
async function refreshSavedRoutes() {
  const asked = Date.now(), day = toISODate();
  _routesLoading += 1;
  const ok = await refreshList("savedRoutes", `/api/routes?day=${day}`);
  _routesLoading -= 1;
  state.routesFailed = !ok;
  if (ok) { state.routesDay = day; dropSentMarks(asked); }
  return ok;
}
// Il giro appena letto o ricalcolato aggiorna subito anche la sua voce nell'elenco: tornando su "Oggi" c'è già
function keepInList(route) {
  if (route?.id == null) return;
  const old = state.savedRoutes.find(r => String(r.id) === String(route.id)), day = route.scheduledDate || "", moved = old && (old.scheduledDate || "") !== day;
  if (moved) dropMarks(route.id); // altro giorno: le tappe sono di nuovo da fare
  const entry = {
    folderId: null, source: route.source || null, startLabel: route.start?.label || "", endLabel: route.end?.label || "", ...old,
    id: route.id, name: route.name || old?.name || "Giro", notes: route.notes ?? old?.notes ?? "", scheduledDate: day, dayStart: route.summary?.dayStart || "",
    totalKm: Number(route.summary?.totalKm ?? old?.totalKm ?? 0), plannedStops: route.plannedStops || old?.plannedStops || [],
    doneStops: moved ? {} : old?.doneStops || {}, payload: day === toISODate() ? route : undefined
  };
  state.savedRoutes = old ? state.savedRoutes.map(r => r === old ? entry : r) : [entry, ...state.savedRoutes];
}
const refreshMultiDayPlans = () => refreshList("multiDayPlans", "/api/multiday-plans");

async function refreshAllData() {
  const ok = await refreshAddressesForRoute(); // prima l'archivio: la ricerca offline si appoggia a questo
  await refreshAddresses();
  return ok;
}

// Aggiorna i giri senza far aspettare l'utente; se l'elenco è a schermo lo ridisegna.
function refreshSavedRoutesInBackground() {
  refreshSavedRoutes().then(ok => {
    refreshToday(); // anche se non è riuscita: lì si legge che il giro non è arrivato
    if (!ok) return;
    updateGreeting();
    if (state.activeTab === "saved") updateSavedList();
  });
}

// Elenco dei giri multi-giorno salvati, con Ricalcola (rifà la suddivisione in giornate) ed elimina.
function renderMultiDayPlansList() {
  const plans = state.multiDayPlans || [];
  if (!plans.length) return "";
  return `
    <details class="ui-card ui-details" open>
      <summary><b>Giri su più giorni salvati</b><small>${plans.length}</small>${I.chevron(16)}</summary>
      ${plans.map(p => `<div class="ui-row">
        <span class="ui-row-text"><b>${escapeHtml(p.name || "Giro")}</b><small>${tappe(p.stopCount)}</small></span>
        <button type="button" class="ui-btn" data-md-recalc-saved="${p.id}">${I.refresh(15)} Ricalcola</button>
        <button type="button" class="ui-ico" data-md-del-saved="${p.id}" aria-label="Elimina">${I.trash(16)}</button>
      </div>`).join("")}
    </details>`;
}

// Salva le tappe del giro multi-giorno corrente (solo input) per ricalcolarle in futuro.
async function mdSavePlan() {
  if (!state.mdStops || !state.mdStops.length) { showToast("Nessuna tappa da salvare"); return; }
  const name = (prompt("Nome del giro da salvare:", state.mdBaseReq?.scheduledDate ? `Giro ${state.mdBaseReq.scheduledDate}` : "Giro multi-giorno") || "").trim();
  if (!name) return;
  try {
    const body = JSON.stringify({ name, payload: { baseReq: state.mdBaseReq || {}, stops: state.mdStops } });
    if (state.mdSavedPlanId) {
      // Giro già salvato/caricato: aggiorna in place, non creare un doppione
      await api(`/api/multiday-plans/${state.mdSavedPlanId}`, { method: "PUT", body });
    } else {
      const saved = await api("/api/multiday-plans", { method: "POST", body });
      state.mdSavedPlanId = saved?.id ?? null; // salvataggi successivi aggiornano questo giro
    }
    await refreshMultiDayPlans();
    showToast("Giro salvato");
    if (state.activeTab === "route") render();
  } catch (e) { showToast(e.message); }
}

// Ricalcola un giro salvato: ricostruisce la suddivisione in giornate dalle tappe salvate,
// senza re-inserirle. Usa la data odierna come base (le giornate sono comunque solo feriali).
async function recalcSavedMultiDay(id) {
  const plan = (state.multiDayPlans || []).find(p => String(p.id) === String(id));
  if (!plan || !plan.payload) { showToast("Giro non trovato"); return; }
  if (state.planning) return;
  const baseReq = { ...(plan.payload.baseReq || {}), scheduledDate: toISODate() };
  // Stessa regola dei giri singoli: il giro salvato conserva una fotografia delle tappe, ma
  // l'ARCHIVIO e' la fonte di verita'. Si riallineano ai contatti prima di ripianificare, altrimenti
  // il ricalcolo userebbe indirizzi/orari/coordinate vecchi.
  const stops = (plan.payload.stops || []).map(hydrateRowFromArchive);
  if (!stops.length) { showToast("Il giro salvato non ha tappe"); return; }
  state.planning = true;
  showSpinner("Ricalcolo giro salvato…");
  render();
  try {
    const res = await api("/api/plan-multiday", { method: "POST", body: JSON.stringify({ ...baseReq, stops }) });
    state.mdBaseReq = baseReq;
    state.mdStops = stops.map(s => ({ ...s }));
    state.mdSavedPlanId = plan.id; // ri-salvare aggiorna QUESTO giro, non ne crea un altro
    showMultiDayPlan(res);
    showToast(`Pianificate ${res.summary?.totalDays || res.days?.length || 0} giornate`);
  } catch (e) {
    showToast(e.message);
  } finally {
    hideSpinner();
    state.planning = false;
    if (state.activeTab === "route") render();
  }
}

async function deleteSavedMultiDay(id) {
  const plan = (state.multiDayPlans || []).find(p => String(p.id) === String(id));
  if (!plan) return;
  if (!confirm(`Eliminare il giro salvato "${plan.name}"?`)) return;
  try {
    await api(`/api/multiday-plans/${id}`, { method: "DELETE" });
    await refreshMultiDayPlans();
    showToast("Giro eliminato");
    if (state.activeTab === "route") render();
  } catch (e) { showToast(e.message); }
}

async function migrateContactNotes() {
  const MIGRATION_KEY = "contactNotesMigrated_v1";
  let done = false;
  try { done = localStorage.getItem(MIGRATION_KEY) === "1"; } catch {}
  if (done) return;

  const all = await api("/api/addresses?search=");
  const emailRe = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/;
  const phoneRe = /(?:\+39[\s.\-]?)?(?:0\d{1,4}[\s.\-]?\d{4,8}|3\d{2}[\s.\-]?\d{6,7})/;
  for (const addr of all) {
    const notes = addr.notes || "";
    if (!notes) continue;
    const needsEmail = !addr.email && emailRe.test(notes);
    const needsPhone = !addr.phone && phoneRe.test(notes);
    if (!needsEmail && !needsPhone) continue;
    const patch = { ...addr };
    if (needsEmail) patch.email = notes.match(emailRe)[0];
    if (needsPhone) patch.phone = notes.match(phoneRe)[0].trim();
    await api(`/api/addresses/${addr.id}`, { method: "PUT", body: JSON.stringify(patch) }).catch(() => {});
  }
  try { localStorage.setItem(MIGRATION_KEY, "1"); } catch {}
}

// Mette nel nuovo percorso la partenza predefinita, se il campo è vuoto o contiene ancora quella
// predefinita di prima. L'arrivo la segue finché è "= partenza".
function useDefaultStart(previous = "") {
  const { defaultStartLabel: label, defaultStartAddress: address } = state.settings;
  const r = state.route;
  if (!address || (r.startAddress && r.startAddress !== previous)) return;
  const point = key => Object.assign(r, { [`${key}Label`]: label || address, [`${key}Address`]: address, [`${key}Lat`]: null, [`${key}Lng`]: null });
  point("start");
  if (r.endSameAsStart) point("end");
}

async function loadInitialData() {
  const [health, config, loadedSettings] = await Promise.all([
    api("/api/health", { timeoutMs: 6000 }).catch(() => ({})),
    api("/api/config", { timeoutMs: 6000 }).catch(() => ({})),
    api("/api/settings", { timeoutMs: 15000 }).catch(() => null)
  ]);
  const settings = loadedSettings || state.settings;
  state.mapApiConfigured = health.mapApiConfigured || false;
  state.googleMapsKey = config.googleMapsKey || "";
  state.googleClientId = config.googleClientId || "";
  state.settings = settings;
  state.navigatorPref = settings.navigatorPref || localStorage.getItem("navigatorPref") || "google";
  state.themeMode = settings.themeMode || (settings.themePref === "light" ? "light" : settings.themePref === "dark" ? "dark" : "auto");
  state.themePalette = settings.themePalette || "default";
  if (settings.brandColor) state.settings = { ...state.settings, brandColor: settings.brandColor };
  state.route.lunchBreak = settings.lunchBreakEnabled !== false;
  state.route.lunchBreakMinutes = settings.lunchBreakMinutes || 45;
  useDefaultStart();
  applyTheme();
  document.querySelector("#map-status").textContent = state.mapApiConfigured ? "Google Maps" : "Stima locale";
  const loaded = await Promise.all([refreshAddressesForRoute(), refreshSavedRoutes(), refreshMultiDayPlans(), refreshFolders()]);
  if (state.user && (loaded.includes(false) || !loadedSettings)) {
    showToast("Alcuni dati non sono arrivati: controlla la connessione e riapri l'app", 6000);
  }
  if (loaded[0]) migrateContactNotes().catch(() => {});
}

// ── normalize saved route ─────────────────────────────────────────────────────

// ── anagrafica → giri già salvati ─────────────────────────────────────────────
// L'ARCHIVIO È LA FONTE DI VERITÀ per i dati del contatto. Un giro salvato conserva una FOTOGRAFIA
// della tappa presa al momento della pianificazione: correggendo poi il cliente in anagrafica
// (indirizzo, telefono, orari, coordinate) il giro continuava a mostrare i dati vecchi, e l'unico
// modo per vederli aggiornati era RIFARE il giro. Ora ogni riga con `addressId` viene ri-allineata
// al contatto nel momento in cui il giro si mostra — niente da salvare, niente da ricreare.
//
// Si aggiornano SOLO i campi che appartengono al CONTATTO. Restano intatti quelli che appartengono
// al GIRO: durata dell'intervento, finestra oraria, ignoreHours, "prima tappa", NOTE DELLA TAPPA
// (che sono per-giro dalla v5.097, non del contatto) e tutti i valori calcolati (orari, km, guida).
// Non si toccano: le pause (`row.type`), le tappe provvisorie (senza `addressId`) e i giri importati,
// che per progetto hanno gli `addressId` azzerati ed sono self-contained (vedi CLAUDE.md,
// "Condivisione giri") — non hanno un contatto in archivio a cui allinearsi.
function addressById(id) {
  if (id == null) return null;
  const src = state.allAddresses || [];
  if (state._addrByIdSrc !== src) {                 // la mappa si ricostruisce solo se l'archivio cambia
    state._addrById = new Map(src.map(a => [String(a.id), a]));
    state._addrByIdSrc = src;
  }
  return state._addrById.get(String(id)) || null;
}

// `obj` puo' essere una RIGA del risultato (campo `address`) o una TAPPA salvata (`fullAddress`):
// l'indirizzo aggiornato viene scritto nella chiave che l'oggetto gia' usa.
const CONTACT_KEYS = ["phone", "phoneType", "phoneName", "phone2", "phone2Type", "phone2Name", "phonePreferred", "email"];

function hydrateRowFromArchive(obj) {
  const row = obj;
  if (!row || row.type || row.addressId == null) return row;
  const a = addressById(row.addressId);
  if (!a) return row;                                // contatto eliminato: si tiene la fotografia
  const wh = a.weeklyHours || null;
  const flat = wh ? deriveHoursFromWeekly(wh) : {
    openMorning: a.openMorning || "", closeMorning: a.closeMorning || "",
    openAfternoon: a.openAfternoon || "", closeAfternoon: a.closeAfternoon || ""
  };
  const prevAddr = row.address || row.fullAddress || "";
  const nextAddr = a.fullAddress || prevAddr;
  const next = {
    ...row,
    customer: a.customer || row.customer,
    activity: a.activity ?? row.activity,
    location: a.location ?? row.location,
    ...Object.fromEntries(CONTACT_KEYS.map(k => [k, a[k] ?? row[k]])),
    weeklyHours: wh,
    ...flat
  };
  if ("address" in row) next.address = nextAddr;
  if ("fullAddress" in row || !("address" in row)) next.fullAddress = nextAddr;
  const hasCoord = v => v != null && v !== "" && Number.isFinite(Number(v));
  if (hasCoord(a.lat) && hasCoord(a.lng)) { next.lat = Number(a.lat); next.lng = Number(a.lng); }
  // Se è cambiato il PUNTO (indirizzo o coordinate), orari calcolati e chilometri del giro non
  // valgono più: lo si segnala nella vista risultato invece di mostrare numeri sbagliati in silenzio.
  const movedAddr = prevAddr !== nextAddr;
  const movedCoord = hasCoord(row.lat) && hasCoord(next.lat) &&
    (Number(row.lat) !== Number(next.lat) || Number(row.lng) !== Number(next.lng));
  if (movedAddr || movedCoord) next.addressChangedInArchive = true;
  return next;
}

// Chiave stabile di una tappa: resta la stessa da un ricalcolo all'altro (tiene insieme mattina e
// pomeriggio di una tappa spezzata, l'ordine manuale, la tappa a cui è legato il pranzo).
const stopKeyOf = (row) => row.stopUid || row.uid || "";

// I giri vecchi non hanno l'uid sulle righe: si ricava dall'id d'archivio o dalla posizione.
function withStopKey(row, idx) {
  if (!row || row.type === "lunch" || stopKeyOf(row)) return row;
  return { ...row, stopUid: row.addressId != null ? `addr-${row.addressId}` : `idx-${idx}` };
}

// Durata TOTALE di una tappa: se è spezzata (pausa o chiusura) si sommano le due parti.
function totalDurationOf(rows, row) {
  if (!row.stopPart) return Number(row.durationMinutes || 0);
  return rows.filter(x => !x.type && stopKeyOf(x) === stopKeyOf(row)).reduce((t, x) => t + Number(x.durationMinutes || 0), 0);
}

function normalizeSavedRoute(route) {
  const rows = (Array.isArray(route?.rows) ? route.rows : []).map(withStopKey).map(hydrateRowFromArchive);
  const lastRow = rows[rows.length - 1] || {};
  const finalLeg = route?.finalLeg || {};
  const summary = route?.summary || {};
  return {
    ...route, rows,
    weather: Array.isArray(route?.weather) ? route.weather : [],
    start: route?.start || { label: route?.startLabel || "Partenza", address: route?.startAddress || "" },
    end: route?.end || { label: route?.endLabel || "Arrivo", address: route?.endAddress || "" },
    finalLeg: {
      departureTime: finalLeg.departureTime || lastRow.serviceEndTime || "",
      driveMinutes: Number(finalLeg.driveMinutes || 0),
      km: Number(finalLeg.km || 0),
      arrivalTime: finalLeg.arrivalTime || lastRow.serviceEndTime || ""
    },
    summary: {
      totalKm: Number(summary.totalKm ?? route?.totalKm ?? 0),
      totalDriveMinutes: Number(summary.totalDriveMinutes || route?.totalDriveMinutes || 0),
      totalWorkMinutes: Number(summary.totalWorkMinutes || route?.totalWorkMinutes || rows.reduce((t, r) => t + Number(r.durationMinutes || 0), 0)),
      dayStart: summary.dayStart || route?.startTime || "--:--",
      dayEnd: summary.dayEnd || finalLeg.arrivalTime || "--:--",
      costKm: Number(summary.costKm || 0),
      costDrive: Number(summary.costDrive || 0),
      costWork: Number(summary.costWork || 0),
      totalCost: Number(summary.totalCost ?? route?.totalCost ?? 0),
      warnings: Array.isArray(summary.warnings) ? summary.warnings : []
    }
  };
}

// ── navigation helpers ────────────────────────────────────────────────────────

// Punto da passare al navigatore. Se la tappa ha le coordinate salvate si usano SEMPRE quelle:
// l'indirizzo testuale è ambiguo (insegne diffuse con decine di sedi, civici che Maps non trova,
// frazioni omonime) e il navigatore può portare a chilometri di distanza, mentre il GPS è il punto
// esatto scelto sulla mappa. Il testo resta solo come ripiego quando le coordinate non ci sono.
function navPoint(o) {
  if (!o) return "";
  const lat = Number(o.lat), lng = Number(o.lng);
  if (Number.isFinite(lat) && Number.isFinite(lng) && (lat !== 0 || lng !== 0)) return `${lat},${lng}`;
  return o.address || o.fullAddress || `${o.customer || ""} ${o.location || ""}`.trim() || o.label || "";
}

// true se il punto è una coppia di coordinate (serve a Waze, che ha un parametro dedicato)
function isCoordPoint(p) { return /^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(p); }

// Punti del giro in ordine di visita. Le pause contano solo se hanno un locale scelto: quelle
// neutre hanno una posizione stimata a metà strada, e il navigatore ci faceva passare davvero.
function routePoints(result) {
  const stops = (result.rows || []).filter(row => !row.type || row.placeAssigned);
  const points = [result.start, ...stops, result.end].map(navPoint).filter(Boolean);
  return points.filter((p, i) => p !== points[i - 1]); // mattina e pomeriggio nella stessa sede
}

// Prossima tappa del giro: oggi la prima da fare (se si usa "Fatto", altrimenti secondo l'orario), negli altri
// giorni la prima della giornata.
function nextStopRow(result) {
  const stops = (result.rows || []).filter(row => !row.type && row.stopPart !== "afternoon");
  if (result.scheduledDate !== toISODate()) return stops[0];
  const done = doneOf(result.id), now = nowMinutes();
  const todo = Object.keys(done).length ? row => !done[stopKeyOf(row)] : row => hhmmToMins(row.serviceEndTime) > now;
  return stops.find(todo) || stops[stops.length - 1];
}

// Google Maps accetta al massimo 9 tappe intermedie per link: i giri più lunghi si aprono a pezzi,
// ognuno riparte da dove finisce il precedente (prima le tappe in più sparivano).
const GMAPS_MAX_POINTS = 11;

function navLinks(result, pref) {
  if (pref === "waze") {
    const next = nextStopRow(result); // Waze va verso una sola destinazione
    return next ? [{ label: "Naviga alla prossima tappa", url: stopNavUrl(next, pref) }] : [];
  }
  const pts = routePoints(result);
  if (pts.length < 2) return [];
  if (pref === "apple") {
    return [{ label: "Apri tutto il percorso in Mappe", url: `http://maps.apple.com/?daddr=${pts.map(p => encodeURIComponent(p)).join("+to:")}` }];
  }
  const parts = [];
  for (let i = 0; i < pts.length - 1; i += GMAPS_MAX_POINTS - 1) parts.push(pts.slice(i, i + GMAPS_MAX_POINTS));
  return parts.map((part, i) => {
    const [origin, ...rest] = part.map(p => encodeURIComponent(p));
    const destination = rest.pop();
    return {
      label: parts.length > 1 ? `Apri la parte ${i + 1} di ${parts.length} in Google Maps` : "Apri tutto il percorso in Google Maps",
      url: `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${rest.length ? "&waypoints=" + rest.join("|") : ""}&travelmode=driving`
    };
  });
}

// Naviga verso una tappa: indicazioni stradali pronte a partire, non un segnaposto da toccare ancora.
function stopNavUrl(row, pref) {
  const point = navPoint(row);   // coordinate salvate → si naviga sul GPS, non sul testo
  const dest = encodeURIComponent(point);
  if (pref === "apple") return `http://maps.apple.com/?daddr=${dest}&dirflg=d`;
  if (pref === "waze") return `https://waze.com/ul?${isCoordPoint(point) ? "ll" : "q"}=${dest}&navigate=yes`;
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=driving&dir_action=navigate`;
}

// ── Google Maps display ───────────────────────────────────────────────────────

let _mapsLoadPromise = null;

function getMapDarkStyles() {
  const theme = document.documentElement.dataset.theme;
  const isDark = theme && !["day","neon-giorno","luxury-giorno","metallo-giorno","pietra-giorno","foresta-giorno","legno-giorno"].includes(theme);
  if (!isDark) return [];
  return [
    { elementType: "geometry", stylers: [{ color: "#0d1117" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#8b9aaa" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#0d1117" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#1e2a38" }] },
    { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: "#263340" }] },
    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#14b8a6" }] },
    { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#0d9488" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#071520" }] },
    { featureType: "poi", elementType: "geometry", stylers: [{ color: "#111c26" }] },
    { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#607080" }] },
    { featureType: "transit", elementType: "geometry", stylers: [{ color: "#0d1117" }] },
    { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#1e3040" }] },
    { featureType: "administrative.land_parcel", elementType: "labels.text.fill", stylers: [{ color: "#506070" }] },
  ];
}

async function loadGoogleMapsScript() {
  if (state.googleMapsReady) return true;
  if (!state.googleMapsKey) return false;
  if (window.google?.maps) { state.googleMapsReady = true; return true; }
  // Coalesce concurrent calls into a single load attempt
  if (_mapsLoadPromise) return _mapsLoadPromise;
  _mapsLoadPromise = new Promise(resolve => {
    window.__gMapsCb = () => { state.googleMapsReady = true; _mapsLoadPromise = null; resolve(true); };
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${state.googleMapsKey}&libraries=places&callback=__gMapsCb`;
    s.onerror = () => { _mapsLoadPromise = null; resolve(false); };
    document.head.appendChild(s);
  });
  return _mapsLoadPromise;
}

// La mappa del giro costa chiamate a Google ogni volta che nasce: finché i punti non cambiano si
// rimette a schermo quella già disegnata (la vista si ridisegna a ogni tocco su costi e riordino).
let _routeMap = null; // { key, el }

function mountRouteMap(result) {
  const slot = document.querySelector("#route-map");
  if (!slot) return;
  const key = JSON.stringify([document.documentElement.dataset.theme, navPoint(result.start), navPoint(result.end),
    result.rows.map(r => [r.type, r.stopNumber, r.customer, navPoint(r)])]);
  if (_routeMap?.key === key) { slot.replaceWith(_routeMap.el); return; }
  _routeMap = { key, el: slot };
  requestAnimationFrame(() => renderGoogleMap(slot, result));
}

async function renderGoogleMap(el, result) {
  const ready = await loadGoogleMapsScript();
  if (!ready || !window.google?.maps) { el.style.display = "none"; _routeMap = null; return; }

  // Geocode an address string using Google Geocoder
  const geocodeStr = (addressStr) => new Promise(resolve => {
    if (!addressStr) return resolve(null);
    new google.maps.Geocoder().geocode({ address: addressStr }, (res, st) => {
      if (st === "OK" && res[0]) {
        const loc = res[0].geometry.location;
        resolve({ lat: loc.lat(), lng: loc.lng() });
      } else resolve(null);
    });
  });

  // Enrich rows with coordinates — from payload, allAddresses cache, or geocoding
  const rawRows = result.rows || [];
  const rows = await Promise.all(rawRows.map(async row => {
    if (row.lat && row.lng) return row;
    const addr = state.allAddresses.find(a => String(a.id) === String(row.addressId));
    if (addr?.lat) return { ...row, lat: addr.lat, lng: addr.lng };
    const coord = await geocodeStr(row.fullAddress || row.address || `${row.customer} ${row.location || ""}`);
    return coord ? { ...row, ...coord } : row;
  }));

  const firstCoord = rows.find(r => r.lat) || result.start;
  const center = firstCoord?.lat ? { lat: Number(firstCoord.lat), lng: Number(firstCoord.lng) } : { lat: 46.0, lng: 11.0 };

  const map = new google.maps.Map(el, { center, zoom: 10, mapTypeControl: false, fullscreenControl: false, styles: getMapDarkStyles() });
  // Forza il ridisegno delle tile su Safari — senza questo la mappa appare bianca
  setTimeout(() => google.maps.event.trigger(map, "resize"), 200);
  const bounds = new google.maps.LatLngBounds();
  let hasPoints = false;

  const addMarker = (lat, lng, label, title) => {
    if (!lat || !lng) return;
    const pos = { lat: Number(lat), lng: Number(lng) };
    new google.maps.Marker({ position: pos, map, title,
      label: { text: label, color: "#001110", fontWeight: "bold", fontSize: "11px" } });
    bounds.extend(pos);
    hasPoints = true;
  };

  const geocodeAddr = (addr) => geocodeStr(addr?.address || addr?.fullAddress || addr?.label || "");

  let startCoord = result.start?.lat ? { lat: Number(result.start.lat), lng: Number(result.start.lng) } : await geocodeAddr(result.start);
  let endCoord = result.end?.lat ? { lat: Number(result.end.lat), lng: Number(result.end.lng) } : await geocodeAddr(result.end);

  const addRestMarker = (lat, lng, title) => {
    if (!lat || !lng) return;
    const pos = { lat: Number(lat), lng: Number(lng) };
    new google.maps.Marker({ position: pos, map, title,
      label: { text: "☕", fontSize: "14px" },
      icon: { path: google.maps.SymbolPath.CIRCLE, scale: 10,
              fillColor: "#7c3aed", fillOpacity: 0.9, strokeColor: "#fff", strokeWeight: 2 }
    });
    bounds.extend(pos);
    hasPoints = true;
  };

  const addLunchMarker = (lat, lng, title) => {
    if (!lat || !lng) return;
    const pos = { lat: Number(lat), lng: Number(lng) };
    new google.maps.Marker({ position: pos, map, title,
      label: { text: "🍽", fontSize: "14px" },
      icon: { path: google.maps.SymbolPath.CIRCLE, scale: 10,
              fillColor: "#e97316", fillOpacity: 0.9, strokeColor: "#fff", strokeWeight: 2 }
    });
    bounds.extend(pos);
    hasPoints = true;
  };

  if (startCoord) addMarker(startCoord.lat, startCoord.lng, "P", result.start?.label || "Partenza");
  for (const row of rows) {
    if (row.type === "lunch") { addLunchMarker(row.lat, row.lng, row.customer || "Pausa pranzo"); continue; }
    if (row.type === "rest") { addRestMarker(row.lat, row.lng, row.customer); continue; }
    addMarker(row.lat, row.lng, String(row.stopNumber), row.customer);
  }
  if (endCoord) addMarker(endCoord.lat, endCoord.lng, "A", result.end?.label || "Arrivo");

  if (hasPoints) map.fitBounds(bounds);

  // Draw route — include rest stops and lunch stops as waypoints
  const allPoints = [];
  if (startCoord) allPoints.push(startCoord);
  for (const row of rows) {
    if (row.type && !row.placeAssigned) continue; // pausa senza locale: posizione solo stimata
    if (row.lat && row.lng) allPoints.push({ lat: Number(row.lat), lng: Number(row.lng) });
  }
  if (endCoord) allPoints.push(endCoord);

  const _routeColor = "#7c3aed";
  const drawFallbackPolyline = () => {
    new google.maps.Polyline({
      path: allPoints.map(p => new google.maps.LatLng(p.lat, p.lng)),
      map,
      strokeColor: _routeColor,
      strokeOpacity: 0.85,
      strokeWeight: 5
    });
  };

  if (allPoints.length >= 2) {
    const ds = new google.maps.DirectionsService();
    const dr = new google.maps.DirectionsRenderer({
      map,
      suppressMarkers: true,
      polylineOptions: { strokeColor: _routeColor, strokeOpacity: 0.9, strokeWeight: 5 }
    });

    // Directions API max 25 waypoints; split if needed
    const origin = new google.maps.LatLng(allPoints[0].lat, allPoints[0].lng);
    const destination = new google.maps.LatLng(allPoints[allPoints.length - 1].lat, allPoints[allPoints.length - 1].lng);
    const waypoints = allPoints.slice(1, -1).slice(0, 23).map(p => ({ location: new google.maps.LatLng(p.lat, p.lng), stopover: true }));
    ds.route({
      origin, destination, waypoints,
      travelMode: google.maps.TravelMode.DRIVING
    }, (res, status) => {
      if (status === "OK") {
        dr.setDirections(res);
        const route = res.routes[0];
        if (route) {
          const b = new google.maps.LatLngBounds();
          route.legs.forEach(leg => { b.extend(leg.start_location); b.extend(leg.end_location); });
          map.fitBounds(b);
        }
      } else {
        drawFallbackPolyline();
      }
    });
  }
}

// ── render: nuovo giro ────────────────────────────────────────────────────────
// La schermata raccoglie le tappe e poco altro: giorno a un tocco; partenza, rientro e pranzo
// riassunti in una scheda che si apre con "Cambia"; una ricerca sola (archivio + Google Maps); una
// riga per tappa, che apre la sua scheda. `state.route` è l'unica fonte dei dati: ogni comando lo
// aggiorna SUBITO e ridisegna solo il suo pezzo (refreshRoute…), mai tutta la pagina mentre si scrive.

// Quanti contatti mostrare per volta: con insegne molto diffuse (es. "Eni") possono essere centinaia.
// Nella ricerca del nuovo giro "Mostra altri" arriva fino all'ultimo.
const MAX_SUGGESTIONS = 40;

// Finestra oraria di una tappa: si può dare anche un solo limite ("Dalle" o "Alle").
function stopWindowState(stop) {
  const fixed = stop.timeWindowMode === "fixed";
  const both = Boolean(stop.timeFrom && stop.timeTo);
  const span = both ? hhmmToMins(stop.timeTo) - hhmmToMins(stop.timeFrom) : 0;
  const durationLocked = fixed && span > 0; // orario fisso completo: la durata è la finestra
  return { fixed, both, any: Boolean(stop.timeFrom || stop.timeTo), durationLocked, duration: durationLocked ? span : Number(stop.durationMinutes || 0) };
}

// ── comandi riutilizzabili (ui-*): − valore +, interruttore, scelta fra poche voci ──

// "45 min", "1 h", "1 h 05"
function durationShort(minutes) {
  const v = Math.round(Number(minutes || 0)), h = Math.floor(v / 60), m = v % 60;
  return (!h ? `${m} min` : !m ? `${h} h` : `${h} h ${String(m).padStart(2, "0")}`).replaceAll(" ", "\u00a0"); // mai spezzata a capo
}

// Il valore al centro è anche un campo orario vero: toccandolo si apre la rotella del telefono.
// `kind`: "time" = ora del giorno ("10:30"), "dur" = durata in minuti (a schermo "1 h 30").
const stepperText = (kind, value) => kind === "dur" ? durationShort(value) : value || "--:--";
const stepperField = (kind, value) => kind === "dur" ? minsToHHMM(value) : value || "";
function stepperHtml({ key, kind = "time", value, step = 5, min = 0, max = 1435, label }) {
  return `
    <div class="ui-step" data-step-key="${key}" data-step-kind="${kind}" data-step="${step}" data-min="${min}" data-max="${max}">
      <button type="button" class="ui-ico" data-step-dir="-1" aria-label="${label}: meno">${I.minus(18)}</button>
      <label class="ui-step-val"><output>${escapeHtml(stepperText(kind, value))}</output><input type="time" step="300" value="${escapeHtml(stepperField(kind, value))}" aria-label="${label}" /></label>
      <button type="button" class="ui-ico" data-step-dir="1" aria-label="${label}: più">${I.plus(18)}</button>
    </div>`;
}
const lineHtml = (text, control, extra = "") => `<div class="ui-line"><span>${text}</span>${control}${extra}</div>`;
const switchHtml = (id, on, label, icon = "") =>
  `<button type="button" class="ui-switch" role="switch" id="${id}" aria-checked="${Boolean(on)}"><span>${icon}${label}</span><i></i></button>`;
const segHtml = (attr, label, options, current) =>
  `<div class="ui-seg" role="group" aria-label="${label}">${options.map(([value, text]) => `<button type="button" ${attr}="${value}" aria-pressed="${value === current}">${text}</button>`).join("")}</div>`;

// Tenendo premuto − o + il valore continua a scorrere: da 45 minuti a 3 ore non servono 27 tocchi.
let _stepTimer = null, _stepHeld = false;
for (const type of ["pointerup", "pointercancel", "blur"]) window.addEventListener(type, () => clearTimeout(_stepTimer), type !== "blur"); // "blur" della finestra, non dei campi

// Fa funzionare i "− valore +" dentro `root`: `get(chiave)` legge il valore, `set(chiave, valore)` lo
// scrive (minuti per le durate, "HH:MM" per le ore). Risponde con la funzione che li riallinea.
function bindSteppers(root, get, set) {
  const paint = (box, typing = false) => {
    const { stepKey: key, stepKind: kind } = box.dataset;
    box.querySelector("output").textContent = stepperText(kind, get(key));
    if (!typing) box.querySelector("input").value = stepperField(kind, get(key));
  };
  const write = (box, minutes, typing) => {
    const { stepKey: key, stepKind: kind, min, max } = box.dataset;
    const value = Math.min(Number(max), Math.max(Number(min), minutes));
    set(key, kind === "dur" ? value : minsToHHMM(value));
    paint(box, typing);
  };
  const nudge = btn => {
    const box = btn.closest(".ui-step"), by = Number(box.dataset.step), current = get(box.dataset.stepKey);
    const now = typeof current === "number" ? current : hhmmToMins(current || "09:00");
    write(box, btn.dataset.stepDir === "1" ? (Math.floor(now / by) + 1) * by : (Math.ceil(now / by) - 1) * by);
  };
  root.addEventListener("pointerdown", e => {
    const btn = e.target.closest("[data-step-dir]");
    if (!btn || e.button) return;
    _stepHeld = false;
    clearTimeout(_stepTimer);
    const again = () => { if (!btn.isConnected) return; _stepHeld = true; nudge(btn); _stepTimer = setTimeout(again, 90); };
    _stepTimer = setTimeout(again, 450);
  });
  root.addEventListener("click", e => {
    const btn = e.target.closest("[data-step-dir]");
    if (!btn) return;
    if (_stepHeld && e.detail) { _stepHeld = false; return; } // il tocco lungo ha già fatto scorrere il valore
    nudge(btn);
  });
  root.addEventListener("input", e => {
    const box = e.target.closest(".ui-step");
    if (box && e.target.value) write(box, hhmmToMins(snapTime5(e.target.value)), true); // vuoto: resta il valore di prima
  });
  root.addEventListener("focusout", e => { const box = e.target.closest(".ui-step"); if (box) paint(box); });
  return () => root.querySelectorAll(".ui-step").forEach(box => { if (!box.contains(document.activeElement)) paint(box); });
}

// Pannello che sale dal basso: scheda della tappa, partenza e arrivo, tappa a mano. Uno alla volta.
let _sheet = null;
function openSheet({ label, html, tall = false, onClose }) {
  closeSheet();
  const el = document.createElement("div");
  el.className = "ui-sheet-overlay";
  el.innerHTML = `<div class="ui-sheet${tall ? " ui-sheet--tall" : ""}" role="dialog" aria-modal="true" aria-label="${escapeHtml(label)}" tabindex="-1">${html}</div>`;
  _sheet = { el, onClose, opener: document.activeElement };
  document.body.appendChild(el);
  document.body.classList.add("ui-sheet-open");
  document.querySelector(".shell").inert = true;
  el.addEventListener("click", e => { if (e.target === el || e.target.closest("[data-sheet-close]")) closeSheet(); });
  el.addEventListener("submit", e => e.preventDefault());
  el.firstElementChild.focus({ preventScroll: true });
  return el.firstElementChild;
}
const sheetHeadHtml = (title, { back = false, action = "" } = {}) => `<div class="ui-sheet-head">
  ${back ? `<button type="button" class="ui-ico" data-sheet-back aria-label="Torna indietro">${I.arrowLeft(18)}</button>` : ""}
  <div><h2>${title}</h2></div>
  ${action}<button type="button" class="ui-ico" data-sheet-close aria-label="Chiudi">${I.close(18)}</button>
</div>`;
function closeSheet() {
  if (!_sheet) return;
  const { el, onClose, opener } = _sheet;
  _sheet = null;
  document.body.classList.remove("ui-sheet-open");
  document.querySelector(".shell").inert = false;
  el.classList.add("closing");
  setTimeout(() => el.remove(), 200);
  if (opener?.matches("button") && opener.isConnected) opener.focus({ preventScroll: true }); // mai su un campo: riaprirebbe la tastiera
  onClose?.();
}
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && _sheet && !document.querySelector(".map-picker-modal")) closeSheet();
});

// ── ricerca unica: archivio e Google Maps ──

const PLACE_FIELDS = ["name", "formatted_address", "geometry", "address_components", "formatted_phone_number", "international_phone_number", "opening_hours"];
const placeTown = place => {
  const part = type => (place.address_components || []).find(c => c.types.includes(type))?.long_name || "";
  return part("locality") || part("administrative_area_level_3");
};
// Un luogo di Google nella forma che usa l'app
function pointOfPlace(place) {
  return {
    lat: place.geometry.location.lat(), lng: place.geometry.location.lng(),
    label: place.name || "", address: place.formatted_address || "", town: placeTown(place),
    weeklyHours: googlePeriodsToWeeklyHours(place.opening_hours?.periods),
    phone: place.formatted_phone_number || place.international_phone_number || "", place
  };
}

// Centro dell'archivio: Google propone prima i luoghi in zona.
function archiveCenter() {
  const pts = state.allAddresses.filter(a => a.lat && a.lng);
  const mean = key => pts.reduce((t, a) => t + Number(a[key]), 0) / pts.length;
  return pts.length ? { lat: mean("lat"), lng: mean("lng") } : null;
}

const GOOGLE_WAIT = 12000;
let _placeSession = null; // per Google scrivere e scegliere è una richiesta sola, se la sessione è la stessa

// Luoghi e indirizzi che corrispondono al testo; null se Google non risponde.
async function googleSuggestions(text) {
  if (!await loadGoogleMapsScript()) return null;
  const { AutocompleteService, AutocompleteSessionToken, PlacesServiceStatus: S } = google.maps.places;
  _placeSession ||= new AutocompleteSessionToken();
  const center = archiveCenter();
  return new Promise(resolve => {
    setTimeout(resolve, GOOGLE_WAIT, null);
    new AutocompleteService().getPlacePredictions({
      input: text, componentRestrictions: { country: "it" }, sessionToken: _placeSession,
      ...(center ? { locationBias: { center, radius: 50000 } } : {})
    }, (list, status) => resolve(status === S.ZERO_RESULTS ? [] : status !== S.OK ? null : list.map(p => ({
      id: p.place_id, name: p.structured_formatting?.main_text || p.description, address: p.structured_formatting?.secondary_text || ""
    }))));
  });
}

// Dettagli del luogo toccato nei risultati. Uno alla volta: un secondo tocco non lo aggiunge due volte.
let _pickingPlace = false;
async function pickFoundPlace(row) {
  if (_pickingPlace) return null;
  _pickingPlace = true;
  row.classList.add("busy");
  let point = null;
  try {
    if (await loadGoogleMapsScript()) point = await new Promise(resolve => {
      setTimeout(resolve, GOOGLE_WAIT, null);
      const { PlacesService, PlacesServiceStatus } = google.maps.places;
      new PlacesService(document.createElement("div")).getDetails(
        { placeId: row.dataset.findPlace, fields: PLACE_FIELDS, ...(_placeSession ? { sessionToken: _placeSession } : {}) },
        (place, status) => resolve(status === PlacesServiceStatus.OK && place?.geometry?.location ? pointOfPlace(place) : null)
      );
    });
  } catch { /* lo dice il messaggio qui sotto */ }
  _placeSession = null;
  _pickingPlace = false;
  row.classList.remove("busy");
  if (!point) showToast("Google Maps non dà i dettagli di questo posto: riprova o scrivi l'indirizzo a mano", 5000);
  return point;
}

// Contatti in ordine alfabetico, per quando non si è ancora scritto niente
function archiveByName() {
  const src = state.allAddresses;
  if (state._byNameSrc !== src) {
    const name = a => `${a.customer || ""} ${a.location || ""}`;
    state._byName = [...src].sort((a, b) => name(a).localeCompare(name(b), "it"));
    state._byNameSrc = src;
  }
  return state._byName;
}

// La sede si vede sempre, e si vede quando manca.
const nameWithPlace = (name, place) => `${escapeHtml(name || "")}${place ? `, ${escapeHtml(place)}` : ` <i class="archive-missing">sede non indicata</i>`}`;

function foundRowHtml(attr, title, sub, added, pick) {
  return `
    <button type="button" class="ui-row" ${attr}>
      <span class="ui-row-text"><b>${title}</b><small>${sub}</small></span>
      ${added ? `<span class="ui-added">${I.check(15)} Aggiunta</span>` : pick ? "" : `<span class="ui-plus">${I.plus(16)}</span>`}
    </button>`;
}

// Cerca nell'archivio e, da 3 lettere in su, fra i luoghi e gli indirizzi di Google Maps. La usano
// "Aggiungi cliente o indirizzo" e la scelta di partenza e arrivo; `redraw` parte quando Google risponde.
function createFinder(redraw) {
  let timer = null;
  const finder = {
    reset() {
      clearTimeout(timer);
      Object.assign(finder, { text: "", shown: MAX_SUGGESTIONS, places: [], note: "" });
    },
    // Se all'avvio mancava la rete i contatti non ci sono: si riprova adesso.
    open() { if (!state.archiveLoaded) refreshAddressesForRoute().then(ok => { if (ok) redraw(); }); },
    type(text) {
      clearTimeout(timer);
      const q = text.trim();
      const google = Boolean(state.googleMapsKey) && q.length >= 3;
      Object.assign(finder, { text, shown: MAX_SUGGESTIONS, places: google ? finder.places : [], note: google ? "Cerco su Google Maps…" : "" });
      if (!google) return;
      timer = setTimeout(async () => {
        const places = await googleSuggestions(q).catch(() => null);
        if (finder.text.trim() !== q) return; // intanto si è scritto altro
        Object.assign(finder, { places: places || [], note: places ? "Nessun luogo trovato su Google Maps." : "Google Maps non risponde: riprova o scrivi l'indirizzo a mano." });
        redraw();
      }, 300);
    },
    // `added(tipo, id)`: è già tra le tappe? `pick`: si sceglie un posto solo (partenza, arrivo)
    html({ added = () => false, pick = false } = {}) {
      const q = finder.text.trim();
      const found = q ? rankAddressMatches(state.allAddresses, q) : archiveByName();
      const rows = found.slice(0, finder.shown).map(a => foundRowHtml(
        `data-find-address="${a.id}"`, nameWithPlace(a.customer || a.activity, a.location),
        [a.activity !== a.customer && a.activity, a.fullAddress].filter(Boolean).map(escapeHtml).join(" · "), added("address", a.id), pick));
      const more = found.length - finder.shown;
      const google = finder.places.map(p => foundRowHtml(
        `data-find-place="${escapeHtml(p.id)}"`, escapeHtml(p.name), escapeHtml(p.address), added("place", p.id), pick));
      return `
        <section class="ui-group">
          <h2 class="ui-lab">Dal tuo archivio</h2>
          <div class="ui-card">
            ${rows.join("") || `<p class="ui-none">${state.allAddresses.length ? "Nessun cliente con questo nome." : state.archiveLoaded ? "L'archivio è ancora vuoto." : "I contatti non sono ancora arrivati: controlla la connessione."}</p>`}
            ${more > 0 ? `<button type="button" class="ui-link" data-find-more>Mostra altri (${more})</button>` : ""}
          </div>
        </section>
        ${google.length || finder.note ? `<section class="ui-group">
          <h2 class="ui-lab">Da Google Maps</h2>
          <div class="ui-card">${google.join("") || `<p class="ui-none">${escapeHtml(finder.note)}</p>`}</div>
        </section>` : ""}`;
    }
  };
  finder.reset();
  return finder;
}

const searchBoxHtml = (id, placeholder, value = "") => `
  <div class="ui-search-box">
    ${I.search(18)}
    <input id="${id}" type="text" value="${escapeHtml(value)}" placeholder="${placeholder}" aria-label="${placeholder}" enterkeyhint="done" autocomplete="off" autocorrect="off" spellcheck="false" />
    <button type="button" class="ui-clear" data-search-clear aria-label="Cancella la ricerca"${value ? "" : " hidden"}>${I.close(14)}</button>
  </div>`;

// Campo di ricerca: `onType` a ogni lettera; scorrendo i risultati la tastiera si toglie di mezzo
// (copriva quelli in fondo).
function bindSearchBox(root, input, results, onType) {
  const clear = root.querySelector("[data-search-clear]");
  input.addEventListener("input", () => { clear.hidden = !input.value; onType(input.value); });
  input.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); input.blur(); } });
  clear.addEventListener("click", () => { input.value = ""; clear.hidden = true; onType(""); input.focus(); });
  results.addEventListener("touchmove", () => { if (document.activeElement === input) input.blur(); }, { passive: true });
}

// ── giorno, partenza e pranzo ──

const DAY_NAMES = ["la domenica", "il lunedì", "il martedì", "il mercoledì", "il giovedì", "il venerdì", "il sabato"];
const MONTHS_SHORT = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];

// Oggi, domani e i due giorni lavorativi che seguono
function dayChoices() {
  const day = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
  const list = [["Oggi", day(0)], ["Domani", day(1)]];
  for (let n = 2; list.length < 4; n++) if (day(n).getDay() % 6) list.push([DAYS_IT[day(n).getDay()], day(n)]);
  return list.map(([label, d]) => ({ label, iso: toISODate(d), num: d.getDate() }));
}
// Scelta del giorno. La usano il nuovo giro e "Data, partenza e rientro" di un giro già calcolato.
const dayPickerHtml = date => `
  <div class="ui-days ui-idle" id="route-days" role="group" aria-label="Giorno del giro">
    <div id="route-day-chips"></div>
    <label class="ui-day" id="route-other-day"><span></span><input name="scheduledDate" type="date" value="${escapeHtml(date)}" aria-label="Scegli un altro giorno" /></label>
  </div>`;
function paintDays(root, date) {
  const other = root?.querySelector("#route-other-day");
  if (!other) return;
  const choices = dayChoices(), listed = choices.some(d => d.iso === date), d = new Date(date + "T12:00:00");
  root.querySelector("#route-day-chips").innerHTML = choices.map(c =>
    `<button type="button" class="ui-day" data-route-day="${c.iso}" aria-pressed="${c.iso === date}"><span>${c.label}</span><b>${c.num}</b></button>`).join("");
  other.querySelector("span").innerHTML = listed || Number.isNaN(d.getTime()) ? `<span>Altra</span>${I.calendar(18)}`
    : `<span>${DAYS_IT[d.getDay()]}</span><b>${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}</b>`;
  other.classList.toggle("on", !listed && !Number.isNaN(d.getTime()));
  const input = other.querySelector("input");
  if (document.activeElement !== input) input.value = date; // col calendario aperto il campo non si tocca
}
function bindDays(root, get, set) {
  const choose = date => { set(date); paintDays(root, get()); };
  root.addEventListener("click", e => { const day = e.target.closest("[data-route-day]"); if (day) choose(day.dataset.routeDay); });
  root.addEventListener("input", e => { if (e.target.name === "scheduledDate" && /^20\d\d-/.test(e.target.value)) choose(e.target.value); });
  root.querySelector('[name="scheduledDate"]').addEventListener("blur", () => paintDays(root, get()));
  paintDays(root, get());
}

// Partenza, rientro e pranzo: `r` è il modulo su cui si lavora, state.route per il nuovo giro oppure la
// copia delle impostazioni di un giro già calcolato. I campi sono gli stessi.
const returnBy = r => r.departureLatest ?? state.settings.maxReturnTime ?? "";
const optionValue = (r, key) => key === "departureLatest" ? returnBy(r) : r[key];
const endpointName = (r, key) => {
  const from = key === "start" || r.endSameAsStart ? "start" : "end";
  return r[`${from}Address`] ? r[`${from}Label`] || r[`${from}Address`] : "";
};

function routeSummaryHtml() {
  const r = state.route, back = returnBy(r);
  const from = endpointName(r, "start"), lead = Number(r.arrivalLeadMinutes);
  const when = r.timingMode === "arrive_at" ? `Primo cliente alle ${r.firstArrivalTime}`
    : r.timingMode === "depart_at" ? `Partenza alle ${r.startTime}`
    : lead ? `Arrivo ${lead} min prima dell'apertura` : "Arrivo all'apertura";
  const lunch = !r.lunchBreak ? "Senza pausa pranzo" : `Pranzo ${durationShort(r.lunchBreakMinutes)}${r.lunchFixedTime ? ` verso le ${r.lunchFixedTime}` : ""}`;
  return `
    <span class="ui-row-text">
      <b>${from ? `Da ${escapeHtml(from)} a ${escapeHtml(endpointName(r, "end") || from)}` : "Scegli da dove parti"}</b>
      <small>${when}${back ? `, rientro entro le ${back}` : ""}</small>
      <small>${lunch}</small>
    </span>
    <span class="ui-more-word">${state.rpOptionsOpen ? "Chiudi" : "Cambia"}</span>`;
}

const lunchOptionsHtml = r => lineHtml("Durata", stepperHtml({ key: "lunchBreakMinutes", kind: "dur", value: r.lunchBreakMinutes, min: 15, max: 120, label: "Durata del pranzo" }))
  + segHtml("data-lunch", "A che ora si mangia", [["at", "Verso le…"], ["auto", "Decide l'app"]], r.lunchFixedTime ? "at" : "auto")
  + (r.lunchFixedTime ? lineHtml("Verso le", stepperHtml({ key: "lunchFixedTime", value: r.lunchFixedTime, step: 15, label: "Ora del pranzo" })) : "");

function routeOptionsHtml(r, { oneDay = false } = {}) { // `oneDay`: un giro già calcolato non si divide più in giorni
  const back = returnBy(r);
  const departure = text => lineHtml(text, stepperHtml({ key: "startTime", value: r.startTime, label: "Ora di partenza" }));
  const timing = {
    first_open_minus:
      lineHtml("Arrivi dal primo cliente prima che apra", stepperHtml({ key: "arrivalLeadMinutes", kind: "dur", value: r.arrivalLeadMinutes, max: 60, label: "Anticipo sull'apertura" }))
      + departure(`Se i suoi orari mancano${oneDay ? "" : ", o su più giorni,"} parti alle`),
    arrive_at: lineHtml("Arrivi dal primo cliente a quest'ora", stepperHtml({ key: "firstArrivalTime", value: r.firstArrivalTime, label: "Ora di arrivo dal primo cliente" }))
      + (oneDay ? "" : departure("Su più giorni parti alle")),
    depart_at: departure("Parti a quest'ora")
  };
  const choice = (key, text) => `<button type="button" class="ui-choice" data-endpoint="${key}"><small>${text}</small><span>${escapeHtml(endpointName(r, key) || "Scegli…")}</span></button>`;
  return `
    <div class="ui-group">
      <p class="ui-lab">Quando parti?</p>
      ${segHtml("data-timing", "Quando parti?", [["first_open_minus", "All'apertura"], ["arrive_at", "Arrivo alle"], ["depart_at", "Parto alle"]], r.timingMode)}
      ${timing[r.timingMode] || ""}
    </div>
    <div class="ui-pair">${choice("start", "Parto da")}${choice("end", "Torno a")}</div>
    ${switchHtml("route-return-check", back, "Ora massima di rientro", I.clock(17))}
    ${back ? lineHtml("Entro le", stepperHtml({ key: "departureLatest", value: back, step: 15, label: "Rientro entro le" })) : ""}
    ${switchHtml("lunch-break-check", r.lunchBreak, "Pausa pranzo", I.fork(17))}
    ${r.lunchBreak ? lunchOptionsHtml(r) : ""}`;
}
// Tocchi sui comandi di routeOptionsHtml: risponde true se il tocco era per loro.
function optionClick(e, r, redraw, pickEndpoint) {
  const hit = selector => e.target.closest(selector);
  const endpoint = hit("[data-endpoint]"), timing = hit("[data-timing]"), lunch = hit("[data-lunch]");
  if (endpoint) { pickEndpoint(endpoint.dataset.endpoint); return true; }
  if (timing) r.timingMode = timing.dataset.timing;
  else if (hit("#route-return-check")) r.departureLatest = returnBy(r) ? "" : state.settings.maxReturnTime || "18:00";
  else if (hit("#lunch-break-check")) r.lunchBreak = !r.lunchBreak;
  else if (lunch) {
    if (r.lunchFixedTime) state.rpLunchAt = r.lunchFixedTime;
    r.lunchFixedTime = lunch.dataset.lunch === "at" ? state.rpLunchAt || "12:30" : "";
  } else return false;
  redraw();
  return true;
}
function refreshRouteSummary() {
  const el = document.getElementById("route-summary");
  if (el) el.innerHTML = routeSummaryHtml();
}
function refreshRouteOptions() {
  const box = document.getElementById("route-options");
  if (!box) return;
  document.getElementById("route-summary").setAttribute("aria-expanded", state.rpOptionsOpen);
  box.hidden = !state.rpOptionsOpen;
  box.innerHTML = state.rpOptionsOpen ? routeOptionsHtml(state.route) : "";
  refreshRouteSummary();
}

// L'arrivo segue la partenza finché non se ne sceglie uno suo.
function setEndpoint(r, key, { label, address, lat, lng }) {
  const put = k => Object.assign(r, { [`${k}Label`]: label || address || "", [`${k}Address`]: address || "", [`${k}Lat`]: lat ?? null, [`${k}Lng`]: lng ?? null });
  put(key);
  if (key === "end") r.endSameAsStart = false;
  else if (r.endSameAsStart) put("end");
}

// "Parto da" / "Torno a": archivio, Google Maps, mappa oppure l'indirizzo scritto così com'è.
// `back`: il pannello da cui si è arrivati, da riaprire quando si è scelto.
function openEndpointSheet(r, key, { changed = () => {}, back } = {}) {
  const start = key === "start", home = state.settings;
  const title = start ? "Da dove parti?" : "Dove torni?";
  const finder = createFinder(() => draw());
  const sheet = openSheet({ label: title, tall: true, html: `
    <div class="ui-sheet-top">
      ${sheetHeadHtml(title, { back })}
      ${searchBoxHtml("endpoint-search", "Cerca un nome o un indirizzo")}
    </div>
    <div class="ui-found" id="endpoint-results"></div>` });
  const results = sheet.querySelector("#endpoint-results"), input = sheet.querySelector("#endpoint-search");
  const row = (attr, icon, title, sub) => `<button type="button" class="ui-row" ${attr}><span class="ui-row-ico">${icon}</span><span class="ui-row-text"><b>${title}</b>${sub ? `<small>${sub}</small>` : ""}</span></button>`;
  const draw = () => {
    const q = finder.text.trim();
    const quick = [
      q && row("data-endpoint-text", I.edit(17), `Usa “${escapeHtml(q)}”`, "Indirizzo scritto a mano"),
      !q && !start && row("data-endpoint-same", I.refresh(17), "Torno dove sono partito", escapeHtml(endpointName(r, "start"))),
      !q && home.defaultStartAddress && row("data-endpoint-home", I.location(17), escapeHtml(home.defaultStartLabel || home.defaultStartAddress), `Partenza abituale · ${escapeHtml(home.defaultStartAddress)}`),
      state.googleMapsKey && row("data-endpoint-map", I.map(17), "Scegli sulla mappa", "")
    ].filter(Boolean).join("");
    results.innerHTML = `${quick ? `<div class="ui-card">${quick}</div>` : ""}${finder.html({ pick: true })}`;
  };
  const leave = () => { changed(); if (back) back(); else closeSheet(); };
  const done = point => { setEndpoint(r, key, point); leave(); };
  bindSearchBox(sheet, input, results, text => { finder.type(text); draw(); });
  results.addEventListener("click", async e => {
    const hit = selector => e.target.closest(selector);
    const place = hit("[data-find-place]"), contact = addressById(hit("[data-find-address]")?.dataset.findAddress);
    if (contact) done({ label: [contact.customer, contact.location].filter(Boolean).join(", "), address: contact.fullAddress, lat: contact.lat, lng: contact.lng });
    else if (place) { const point = await pickFoundPlace(place); if (point && sheet.isConnected) done(point); }
    else if (hit("[data-find-more]")) { finder.shown += MAX_SUGGESTIONS; draw(); }
    else if (hit("[data-endpoint-text]")) done({ address: finder.text.trim() });
    else if (hit("[data-endpoint-home]")) done({ label: home.defaultStartLabel, address: home.defaultStartAddress });
    else if (hit("[data-endpoint-same]")) { r.endSameAsStart = true; setEndpoint(r, "start", { label: r.startLabel, address: r.startAddress, lat: r.startLat, lng: r.startLng }); leave(); }
    else if (hit("[data-endpoint-map]")) openMapPicker({ lat: r[`${key}Lat`], lng: r[`${key}Lng`], saveAs: "favorite", onPick: done });
  });
  if (back) sheet.querySelector("[data-sheet-back]").addEventListener("click", back);
  draw();
  finder.open();
}

// ── tappe ──

// Orari della sede nel giorno del giro
function stopDayHours(stop, scheduledDate) {
  const dow = new Date((scheduledDate || toISODate()) + "T12:00:00").getDay();
  const day = stop.weeklyHours ? stop.weeklyHours[dow] || stop.weeklyHours[String(dow)] || {} : stop;
  return { closed: Boolean(day.closed), day: DAY_NAMES[dow], text: hoursText(day) };
}
function hoursText(day) {
  const spans = day.closed ? [] : day.continuous ? [[day.openMorning, day.closeAfternoon]] : [[day.openMorning, day.closeMorning], [day.openAfternoon, day.closeAfternoon]];
  return spans.filter(([a, b]) => a && b).map(s => s.join("–")).join(" / ");
}

// Durata e orario chiesti per una tappa, in una riga
function stopInfoHtml(stop, date, first = stop.fixedFirst) {
  const w = stopWindowState(stop), hours = stopDayHours(stop, date);
  const when = !w.any ? "a qualsiasi ora"
    : w.fixed ? `appuntamento alle ${stop.timeFrom}`
    : w.both ? `tra le ${stop.timeFrom} e le ${stop.timeTo}` : stop.timeFrom ? `dalle ${stop.timeFrom}` : `entro le ${stop.timeTo}`;
  return [durationShort(w.duration), when, first && "per prima", stop.ignoreHours && "anche se è chiuso",
    hours.closed && !stop.ignoreHours && `<span class="ui-warn">chiuso ${hours.day}</span>`].filter(Boolean).join(" · ");
}

function routeStopsHtml() {
  const { stops, scheduledDate, timingMode } = state.route, q = state.stopFilter.trim().toLowerCase();
  // Con "Arrivo alle" l'ora vale per la prima dell'elenco, che quindi resta prima.
  const leads = timingMode === "arrive_at" && !stops.some(s => s.fixedFirst);
  if (!stops.length) return `<p class="ui-empty">Aggiungi i clienti da visitare: l'ordine migliore lo trova l'app.</p>`;
  const rows = stops.map((s, i) => q && ![s.customer, s.location, s.fullAddress].some(v => (v || "").toLowerCase().includes(q)) ? "" : `
    <button type="button" class="ui-row" data-stop-card="${s.uid}">
      <span class="ui-num">${i + 1}</span>
      <span class="ui-row-text"><b>${nameWithPlace(s.customer, s.location)}</b><small>${stopInfoHtml(s, scheduledDate, s.fixedFirst || (!i && leads))}</small></span>
      <span class="ui-row-end">${I.chevron(18)}</span>
    </button>`).join("");
  return `<div class="ui-card">${rows || `<p class="ui-none">Nessuna tappa con questo nome.</p>`}</div>
    <p class="ui-hint">Tocca una tappa per cambiare durata, orario o note. L'ordine migliore lo trova l'app.</p>`;
}

const tappe = n => `${n} ${n === 1 ? "tappa" : "tappe"}`;
const calcLabel = () => `${I.navigate(17)} Calcola il giro${state.route.stops.length ? ` · ${tappe(state.route.stops.length)}` : ""}`;

function refreshRouteStops() {
  const box = document.getElementById("route-stops");
  if (!box) return;
  const n = state.route.stops.length, filter = document.getElementById("route-filter");
  if (n <= 8 && state.stopFilter) { state.stopFilter = ""; filter.querySelector("input").value = ""; }
  filter.hidden = n <= 8; // con poche tappe filtrare non serve
  const title = document.getElementById("route-stops-title");
  title.hidden = !n;
  title.textContent = `Tappe (${n})`;
  box.innerHTML = routeStopsHtml();
  document.getElementById("plan-route").innerHTML = calcLabel();
}

function addRouteStop(stop) {
  state.route.stops.push(stop);
  refreshRouteStops();
  refreshRouteResults();
  showActionToast(`Tappa aggiunta: ${stop.customer}`, "Annulla", () => removeRouteStop(stop.uid));
}
// Toglie una tappa e risponde con la funzione che la rimette dov'era
function removeRouteStop(uid) {
  const { stops } = state.route, at = stops.findIndex(s => s.uid === uid);
  if (at < 0) return () => {};
  const [stop] = stops.splice(at, 1);
  const redraw = () => { refreshRouteStops(); refreshRouteResults(); };
  redraw();
  return () => { state.route.stops.splice(at, 0, stop); redraw(); };
}

// Tocco su una tappa del nuovo giro: ogni modifica vale subito.
function openRouteStop(uid) {
  const { stops, scheduledDate } = state.route, stop = stops.find(s => s.uid === uid);
  if (stop) openStopSheet(stop, {
    date: scheduledDate,
    changed: refreshRouteStops,
    onlyFirst: () => stops.forEach(s => { s.fixedFirst = s === stop; }),
    remove: () => { const undo = removeRouteStop(uid); showActionToast(`Tappa tolta: ${stop.customer}`, "Annulla", undo); },
    closed: () => { refreshRouteStops(); document.querySelector(`[data-stop-card="${uid}"]`)?.focus({ preventScroll: true }); } // la riga toccata è stata ridisegnata
  });
}

// Scheda di una tappa: durata, orario, preferenze e note. `stop` cambia a ogni tocco; che cosa ne segue
// lo decide chi la apre (il nuovo giro aggiorna l'elenco, il giro calcolato aspetta "Ricalcola").
// `apply`: che cosa fa il pulsante principale dopo aver chiuso; senza, chiude e basta.
function openStopSheet(stop, { date, changed = () => {}, onlyFirst, remove, closed = () => {}, apply, applyLabel = "Fatto" }) {
  const own = stop.addressId == null; // luogo di Google o scritto a mano: in archivio non c'è
  const wanted = { at: stop.timeFrom || "09:00", timeFrom: stop.timeFrom || "09:00", timeTo: stop.timeTo || "12:00" };
  let keep = false;
  const sheet = openSheet({ label: stop.customer, html: `
    <div class="ui-sheet-head">
      <div><h2 id="stop-sheet-name">${nameWithPlace(stop.customer, stop.location)}</h2><p>${escapeHtml(stop.fullAddress)}</p></div>
      <button type="button" class="ui-ico" data-sheet-close aria-label="Chiudi">${I.close(18)}</button>
    </div>
    ${own ? `<div class="ui-pair">
      <label class="ui-field">Cliente<input data-stop-text="customer" value="${escapeHtml(stop.customer)}" /></label>
      <label class="ui-field">Sede<input data-stop-text="location" value="${escapeHtml(stop.location || "")}" placeholder="Es. Trento" /></label>
    </div>` : ""}
    ${lineHtml("<b>Durata del lavoro</b>", stepperHtml({ key: "durationMinutes", kind: "dur", value: stop.durationMinutes, min: 5, label: "Durata del lavoro" }))}
    <div class="ui-group"><p><b>Quando ci vai?</b></p><div class="ui-group" id="stop-when"></div></div>
    <div class="ui-card ui-switches">
      ${switchHtml("stop-first", stop.fixedFirst, "Falla per prima")}
      ${switchHtml("stop-closed-ok", stop.ignoreHours, "Vai anche se è chiuso")}
      ${own ? switchHtml("stop-keep", false, "Salva anche in archivio") : ""}
    </div>
    <label class="ui-field">Note per questa visita<textarea rows="2" data-stop-text="notes" placeholder="Es. portare le chiavi">${escapeHtml(stop.notes || "")}</textarea></label>
    <div class="ui-pair">
      <button type="button" class="ui-btn ui-btn--del" id="stop-remove">${I.trash(17)} Togli</button>
      <button type="button" class="ui-btn ui-btn--main" id="stop-done">${applyLabel}</button>
    </div>`,
    onClose: () => {
      if (!stop.customer?.trim()) stop.customer = (stop.fullAddress || "").split(",")[0]; // il nome non resta mai vuoto
      closed();
      if (keep) store(); // chiusa con la X: il contatto si salva lo stesso
    } });
  const store = async () => {
    keep = false;
    const saved = await keepStopInArchive(stop);
    if (saved) { changed(); if (!apply) showToast("Salvata anche in archivio"); }
    return saved;
  };

  const box = sheet.querySelector("#stop-when");
  const drawWhen = () => {
    const w = stopWindowState(stop), mode = !w.any ? "any" : w.fixed ? "at" : "range";
    const hours = stopDayHours(stop, date), day = hours.day.replace(/^(il|la) /, "");
    const limit = (key, text, add, remove) => stop[key]
      ? lineHtml(text, stepperHtml({ key, value: stop[key], step: 15, min: key === "timeTo" ? 5 : 0, max: key === "timeFrom" ? 1430 : 1435, label: text }),
        `<button type="button" class="ui-clear" data-limit="${key}" aria-label="${remove}">${I.close(14)}</button>`)
      : `<button type="button" class="ui-link ui-link--left" data-limit="${key}">${I.plus(15)} ${add}</button>`;
    box.innerHTML = segHtml("data-when", "Quando ci vai?", [["any", "Qualsiasi ora"], ["at", "Appuntamento"], ["range", "In una fascia"]], mode)
      + (mode === "at" ? lineHtml("Alle", stepperHtml({ key: "at", value: stop.timeFrom, step: 15, label: "Ora dell'appuntamento" }))
        : mode === "range" ? limit("timeFrom", "Dalle", "Aggiungi un'ora d'inizio", "Togli l'ora d'inizio") + limit("timeTo", "Alle", "Aggiungi un'ora di fine", "Togli l'ora di fine")
        : `<p class="ui-hint">${hours.closed ? `<span class="ui-warn">Chiuso ${hours.day}.</span>` : hours.text ? `Orario di ${day}: ${hours.text}` : "Orari di apertura non indicati."}</p>`);
  };
  const paint = bindSteppers(sheet, key => key === "at" ? stop.timeFrom : stop[key], (key, value) => {
    const shift = by => minsToHHMM(Math.min(1435, Math.max(0, hhmmToMins(value) + by)));
    if (key in wanted) wanted[key] = value;
    if (key === "at") stop.timeFrom = value;
    else stop[key] = value;
    // La fascia resta dritta: se l'inizio supera la fine si sposta l'altro limite, che torna com'era
    // appena ci sta di nuovo.
    if (key === "timeFrom" && stop.timeTo) stop.timeTo = wanted.timeTo > value ? wanted.timeTo : shift(60);
    if (key === "timeTo" && stop.timeFrom) stop.timeFrom = wanted.timeFrom < value ? wanted.timeFrom : shift(-60);
    changed();
    paint();
  });

  sheet.addEventListener("input", e => {
    const key = e.target.dataset.stopText;
    if (!key) return;
    stop[key] = e.target.value;
    if (key !== "notes") { sheet.querySelector("#stop-sheet-name").innerHTML = nameWithPlace(stop.customer, stop.location); changed(); }
  });
  sheet.addEventListener("click", async e => {
    const when = e.target.closest("[data-when]")?.dataset.when, limit = e.target.closest("[data-limit]")?.dataset.limit;
    const flip = e.target.closest(".ui-switch");
    if (when) {
      Object.assign(stop, when === "any" ? { timeWindowMode: "available", timeFrom: "", timeTo: "" }
        : when === "at" ? { timeWindowMode: "fixed", timeFrom: wanted.at, timeTo: "" }
        : { timeWindowMode: "available", timeFrom: wanted.timeFrom, timeTo: wanted.timeTo });
      drawWhen(); changed();
    } else if (limit) {
      stop[limit] = stop[limit] ? "" : wanted[limit];
      if (stop.timeFrom && stop.timeTo && stop.timeTo <= stop.timeFrom) stop.timeTo = minsToHHMM(Math.min(1435, hhmmToMins(stop.timeFrom) + 60));
      drawWhen(); changed();
    } else if (flip) {
      const on = flip.getAttribute("aria-checked") !== "true";
      flip.setAttribute("aria-checked", on);
      if (flip.id === "stop-first") { stop.fixedFirst = on; if (on) onlyFirst(); } // una sola "per prima"
      else if (flip.id === "stop-closed-ok") stop.ignoreHours = on;
      else { keep = on; sheet.querySelector("#stop-done").textContent = !on ? applyLabel : apply ? "Salva e ricalcola" : "Salva e chiudi"; }
      changed();
    } else if (e.target.closest("#stop-remove")) {
      keep = false;
      closeSheet();
      remove();
    } else if (e.target.closest("#stop-done")) {
      if (keep && !await store()) { keep = true; return; } // non salvata (lo dice l'avviso): il pannello resta aperto
      closeSheet();
      apply?.();
    }
  });
  drawWhen();
}

// "Salva anche in archivio": la tappa diventa un contatto e resta collegata a lui.
async function keepStopInArchive(stop) {
  if (!stop.customer?.trim()) stop.customer = (stop.fullAddress || "").split(",")[0];
  const { customer, location, fullAddress, phone, phoneType, weeklyHours, lat, lng, durationMinutes } = stop; // le note sono di questa visita
  const saved = await saveContact({ customer, location, fullAddress, phone, phoneType, weeklyHours, ...deriveHoursFromWeekly(weeklyHours), lat, lng, defaultDuration: durationMinutes });
  if (saved) Object.assign(stop, { addressId: saved.id, temporary: false });
  return saved;
}

// ── tappa scritta a mano ──

// Riempie i campi VUOTI con un luogo di Google: nome, sede, orari e telefono già scritti restano;
// l'indirizzo segue il punto quando lo si sceglie sulla mappa (`moved`).
function fillManualStop(point, moved = false) {
  const m = state.rpManual, { address, lat, lng } = point;
  if (moved || !m.address) Object.assign(m, { address, lat, lng });
  else if (!m.lat) Object.assign(m, { lat, lng });
  if (moved || !m.phone) m.phone = point.phone || "";
  if (!m.customer) m.customer = point.label;
  if (!m.location) m.location = point.town || "";
  if (point.weeklyHours) m.weeklyHours = { ...point.weeklyHours, ...(m.weeklyHours || {}) };
}

// Ciò che si scrive resta in state.rpManual: chiudendo il pannello per sbaglio si ritrova tutto.
// `add(tappa)`: che cosa farne quando è pronta.
function openManualSheet(typed, add) {
  const m = state.rpManual;
  const untouched = [m.customer, m.address].every(v => !v || v === m.typed);
  if (typed && untouched) {
    const isAddress = /^(via|viale|piazza|piazzale|corso|strada|largo|vicolo|località|frazione|loc\.|fraz\.)\s|\b\d{5}\b/i.test(typed);
    Object.assign(m, { typed, customer: isAddress ? "" : typed, address: isAddress ? typed : "" });
  }
  const sheet = openSheet({ label: "Tappa a mano", tall: true, html: `
    <div class="ui-sheet-top">${sheetHeadHtml("Tappa a mano")}</div>
    <form id="manual-form" class="ui-found"></form>` });
  const form = sheet.querySelector("#manual-form");
  const hoursNote = () => m.weeklyHours ? "indicati" : "non indicati";
  let hoursOpen = false;
  const draw = () => {
    form.innerHTML = `
      <label class="ui-field">Cliente<input name="customCustomer" id="rp-custom-customer" value="${escapeHtml(m.customer || "")}" placeholder="Es. Officina Bianchi" /></label>
      <label class="ui-field">Sede<input name="customLocation" value="${escapeHtml(m.location || "")}" placeholder="Es. Trento" /></label>
      <label class="ui-field">Indirizzo<input name="customAddress" id="rp-custom-address" value="${escapeHtml(m.address || "")}" placeholder="Es. Via Brennero 10, Trento" /></label>
      ${state.googleMapsKey ? `<button type="button" class="ui-btn" id="rp-custom-map-btn">${I.map(17)} Scegli sulla mappa</button>` : ""}
      ${lineHtml("<b>Durata del lavoro</b>", stepperHtml({ key: "minutes", kind: "dur", value: manualMinutes(), min: 5, label: "Durata del lavoro" }))}
      <details class="ui-card ui-details"${hoursOpen ? " open" : ""}>
        <summary><b>Orari di apertura</b><small>${hoursNote()}</small>${I.chevron(16)}</summary>
        ${renderWeeklyHoursSection(m.weeklyHours || null)}
      </details>
      <div class="ui-pair">
        <button type="button" class="ui-btn" id="add-temp-stop">Usa senza salvare</button>
        <button type="button" class="ui-btn ui-btn--main" id="add-custom-stop">Salva e aggiungi</button>
      </div>
      <p class="ui-hint">“Salva e aggiungi” la mette anche in archivio, per ritrovarla la prossima volta.</p>`;
  };
  const manualMinutes = () => m.minutes || state.settings.defaultStopDuration || 45;
  const syncHours = () => { m.weeklyHours = readWeeklyHours(form); form.querySelector(".ui-details small").textContent = hoursNote(); };
  const pickOnMap = (options, moved) => openMapPicker({ ...options, onPick: point => {
    fillManualStop(point, moved);
    hoursOpen = Boolean(point.weeklyHours);
    draw();
    showToast(`${point.weeklyHours ? "Luogo e orari compilati" : "Luogo compilato"}: controlla cliente e sede`);
  } });
  bindSteppers(form, manualMinutes, (_, value) => { m.minutes = value; });

  form.addEventListener("input", e => {
    const key = { customCustomer: "customer", customLocation: "location", customAddress: "address" }[e.target.name];
    if (key) { m[key] = e.target.value; if (key === "address") m.lat = m.lng = null; } // il punto di prima non vale più
    else if (e.target.closest(".wh-days-wrap")) syncHours();
  });
  form.addEventListener("toggle", e => { if (e.target.isConnected) hoursOpen = e.target.open; }, true);
  form.addEventListener("click", async e => {
    if (hoursClick(e)) { syncHours(); return; }
    if (e.target.closest("#rp-custom-map-btn")) { pickOnMap({ lat: m.lat, lng: m.lng }, true); return; }
    // "Completa con Maps" cerca per nome, vicino al punto se è già noto, e riempie ciò che manca
    if (e.target.closest("#complete-with-maps-btn")) { pickOnMap({ lat: m.lat, lng: m.lng, query: [m.customer, m.address || m.location].filter(Boolean).join(" ") }, false); return; }
    const save = Boolean(e.target.closest("#add-custom-stop"));
    if (!save && !e.target.closest("#add-temp-stop")) return;
    const stop = await manualStop({ ...m, minutes: manualMinutes() }, save);
    if (!stop) return;
    state.rpManual = {};
    closeSheet();
    add(stop);
    if (save) showToast("Tappa aggiunta e salvata in archivio");
  });
  draw();
}

// ── la schermata ──

const routeFinder = createFinder(() => refreshRouteResults());

// Risultati da cui aggiungere una tappa, con l'inserimento a mano; `stops` sono quelle che ci sono già.
function stopResultsHtml(finder, stops) {
  const q = finder.text.trim();
  const byHand = `<button type="button" class="ui-link" id="rp-manual-stop-toggle">${q ? "Non lo trovi? Inseriscilo a mano" : "Inserisci una tappa a mano"}</button>`;
  // Senza niente di scritto l'elenco è tutto l'archivio: in fondo il pulsante non si troverebbe.
  return `${q ? "" : byHand}${finder.html({ added: (kind, id) => alreadyIn(stops, kind, id) })}${q ? byHand : ""}`;
}
const alreadyIn = (stops, kind, id) => stops.some(s => String(kind === "address" ? s.addressId : s.placeId) === String(id));

function refreshRouteResults() {
  const box = document.getElementById("route-results");
  if (box && state.rpSearching) box.innerHTML = stopResultsHtml(routeFinder, state.route.stops);
}

// Mentre si cerca restano a schermo solo il campo e i risultati, finché si preme "Fine".
function setRouteSearch(on) {
  if (state.rpSearching === on) return;
  state.rpSearching = on;
  if (!on) routeFinder.reset();
  document.body.classList.toggle("ui-searching", on);
  const form = document.getElementById("route-form");
  if (!form) return;
  form.classList.toggle("searching", on);
  const input = form.querySelector("#stop-search");
  if (on) { refreshRouteResults(); routeFinder.open(); }
  else {
    input.value = "";
    form.querySelector("[data-search-clear]").hidden = true;
    form.querySelector("#route-results").innerHTML = "";
    input.blur();
  }
  setScroll(0);
}

// Aggiunge il risultato toccato. Se c'è già chiede conferma: due visite nello stesso giorno capitano.
async function addFoundStop(el, stops, add) {
  const { findAddress, findPlace } = el.dataset;
  const pick = async () => {
    if (findAddress) { const contact = addressById(findAddress); if (contact) add(addressToStop(contact)); return; }
    const point = await pickFoundPlace(el);
    const stop = point && await manualStop({ ...point, customer: point.label, location: point.town }, false);
    if (stop) add({ ...stop, placeId: findPlace });
  };
  if (alreadyIn(stops, findAddress ? "address" : "place", findAddress || findPlace)) showActionToast("È già tra le tappe", "Aggiungi ancora", pick);
  else await pick();
}

function onRouteClick(e) {
  const hit = selector => e.target.closest(selector), r = state.route, found = hit("[data-find-address], [data-find-place]");
  if (hit("#route-summary")) { state.rpOptionsOpen = !state.rpOptionsOpen; refreshRouteOptions(); }
  else if (optionClick(e, r, () => { refreshRouteOptions(); refreshRouteStops(); }, key => openEndpointSheet(r, key, { changed: refreshRouteOptions }))) return;
  else if (hit("#route-search-done")) setRouteSearch(false);
  else if (found) addFoundStop(found, r.stops, addRouteStop);
  else if (hit("[data-find-more]")) { routeFinder.shown += MAX_SUGGESTIONS; refreshRouteResults(); }
  else if (hit("#rp-manual-stop-toggle")) openManualSheet(routeFinder.text.trim(), stop => { setRouteSearch(false); addRouteStop(stop); });
  else if (hit("[data-stop-card]")) openRouteStop(hit("[data-stop-card]").dataset.stopCard);
}

function renderRoute() {
  const n = state.route.stops.length, searching = Boolean(state.rpSearching);
  app.innerHTML = `
    <form id="route-form" class="ui${searching ? " searching" : ""}" autocomplete="off">
      ${dayPickerHtml(state.route.scheduledDate)}
      <div class="ui-card ui-idle">
        <button type="button" class="ui-row" id="route-summary" aria-controls="route-options"></button>
        <div class="ui-options" id="route-options"></div>
      </div>
      <div class="ui-search">
        ${searchBoxHtml("stop-search", "Aggiungi cliente o indirizzo", routeFinder.text)}
        <button type="button" class="ui-link" id="route-search-done">Fine</button>
      </div>
      <div class="ui-found" id="route-results"></div>
      <section class="ui-group ui-idle" id="stops-aside">
        <h2 class="ui-lab" id="route-stops-title"></h2>
        <div class="ui-search-box" id="route-filter"${n > 8 ? "" : " hidden"}>${I.search(16)}<input id="stop-filter" type="text" placeholder="Filtra le tappe…" aria-label="Filtra le tappe" value="${escapeHtml(state.stopFilter)}" /></div>
        <div class="ui-group" id="route-stops"></div>
      </section>
      <div class="ui-group ui-idle">${openPlanHtml()}${renderMultiDayPlansList()}</div>
      <div class="ui-bar ui-idle">
        <button type="button" class="ui-btn ui-btn--main" id="plan-route"></button>
        <button type="button" class="ui-link" id="plan-multiday">Dividi su più giorni</button>
      </div>
    </form>`;
  const form = document.getElementById("route-form"), search = form.querySelector("#stop-search");
  bindSteppers(form, key => optionValue(state.route, key), (key, value) => { state.route[key] = value; refreshRouteSummary(); });
  bindDays(form, () => state.route.scheduledDate, date => { state.route.scheduledDate = date; refreshRouteStops(); });
  form.addEventListener("click", onRouteClick);
  form.addEventListener("input", e => { if (e.target.id === "stop-filter") { state.stopFilter = e.target.value; refreshRouteStops(); } });
  search.addEventListener("focus", () => setRouteSearch(true));
  bindSearchBox(form.querySelector(".ui-search"), search, form.querySelector("#route-results"), text => { routeFinder.type(text); refreshRouteResults(); });
  refreshRouteOptions();
  refreshRouteStops();
  refreshRouteResults();
}

// ── weekly hours helper ───────────────────────────────────────────────────────

const DAYS_IT = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"];

function renderWeeklyHoursSection(weeklyHours) {
  const wh = weeklyHours || {};
  const rows = [1,2,3,4,5,6,0].map(d => {
    const h = wh[d] || wh[String(d)] || {};
    const closed = h.closed ? "checked" : "";
    const cont = h.continuous ? "checked" : "";
    const dis = h.closed ? "disabled" : "";
    const disC = (h.closed || h.continuous) ? "disabled" : "";
    return `<div class="wh-row" data-day="${d}">
      <div class="wh-row-top">
        <span class="wh-dn">${DAYS_IT[d]}</span>
        <label class="wh-toggle"><input type="checkbox" class="wh-closed" ${closed}> Chiuso</label>
        <label class="wh-toggle"><input type="checkbox" class="wh-cont" ${cont} ${dis}> Cont.</label>
      </div>
      <div class="wh-row-times"${h.closed ? ' style="display:none"' : ''}>
        <div class="wh-range">
          <input type="time" step="300" class="wh-om" value="${h.openMorning || ""}" ${dis}>
          <span>–</span>
          <input type="time" step="300" class="wh-cm" value="${h.closeMorning || ""}" ${disC}>
        </div>
        <div class="wh-range">
          <input type="time" step="300" class="wh-oa" value="${h.openAfternoon || ""}" ${disC}>
          <span>–</span>
          <input type="time" step="300" class="wh-ca" value="${h.closeAfternoon || ""}" ${dis}>
        </div>
      </div>
    </div>`;
  }).join("");
  return `<div class="field full">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
      <label class="wh-label" style="margin-bottom:0">Orari settimanali</label>
      <div style="display:flex;gap:6px;">
        ${state.googleMapsKey ? `<button type="button" class="btn" id="complete-with-maps-btn">${I.map(14)} Completa con Maps</button>` : ""}
        <button type="button" class="btn wh-fill-all" id="wh-fill-all-btn">${I.arrowDown(14)} Applica a tutti</button>
      </div>
    </div>
    <div class="wh-days-wrap">${rows}</div>
  </div>`;
}

function weeklyHoursSummary(a) {
  const wh = a.weeklyHours;
  if (!wh) {
    const parts = [];
    if (a.openMorning && a.closeMorning) parts.push(`${a.openMorning}–${a.closeMorning}`);
    if (a.openAfternoon && a.closeAfternoon) parts.push(`${a.openAfternoon}–${a.closeAfternoon}`);
    return parts.join(" / ") || "—";
  }
  const today = new Date().getDay();
  const d = wh[today] || wh[String(today)];
  if (!d) return "—";
  if (d.closed) return "Oggi chiuso";
  if (d.continuous) return d.openMorning && d.closeAfternoon ? `${d.openMorning}–${d.closeAfternoon} cont.` : "—";
  const parts = [];
  if (d.openMorning && d.closeMorning) parts.push(`${d.openMorning}–${d.closeMorning}`);
  if (d.openAfternoon && d.closeAfternoon) parts.push(`${d.openAfternoon}–${d.closeAfternoon}`);
  return parts.join(" / ") || "—";
}

function deriveHoursFromWeekly(wh) {
  if (!wh) return { openMorning: "", closeMorning: "", openAfternoon: "", closeAfternoon: "" };
  // Primo giorno feriale NON chiuso (lunedì preferito): salta i giorni presenti ma chiusi.
  const day = [1, 2, 3, 4, 5, 6, 0].map(k => wh[k] || wh[String(k)]).find(d => d && !d.closed);
  if (!day || day.closed) return { openMorning: "", closeMorning: "", openAfternoon: "", closeAfternoon: "" };
  if (day.continuous) return { openMorning: day.openMorning || "", closeMorning: "", openAfternoon: "", closeAfternoon: day.closeAfternoon || "" };
  return { openMorning: day.openMorning || "", closeMorning: day.closeMorning || "", openAfternoon: day.openAfternoon || "", closeAfternoon: day.closeAfternoon || "" };
}

// Abilita i campi orario di un giorno secondo "Chiuso" e "Cont."
function refreshHoursRow(row) {
  const closed = row.querySelector(".wh-closed").checked, cont = row.querySelector(".wh-cont").checked;
  row.querySelector(".wh-row-times").style.display = closed ? "none" : "";
  for (const sel of [".wh-cont", ".wh-om", ".wh-ca"]) row.querySelector(sel).disabled = closed;
  for (const sel of [".wh-cm", ".wh-oa"]) row.querySelector(sel).disabled = closed || cont;
}

// Comandi degli orari settimanali (scheda contatto e tappa a mano): "Applica a tutti", "Chiuso" e
// "Cont.". Risponde true se il tocco era per loro.
function hoursClick(e) {
  const el = e.target.closest("#wh-fill-all-btn, .wh-closed, .wh-cont");
  if (!el) return false;
  if (el.id !== "wh-fill-all-btn") { refreshHoursRow(el.closest(".wh-row")); return true; }
  // Copia gli orari del lunedì su tutti i giorni non segnati "chiuso"
  const rows = [...el.closest("form").querySelectorAll(".wh-row[data-day]")];
  const source = rows.find(r => r.dataset.day === "1");
  const val = sel => source.querySelector(sel).value;
  const cont = source.querySelector(".wh-cont").checked;
  rows.forEach(r => {
    if (r === source || r.querySelector(".wh-closed").checked) return;
    r.querySelector(".wh-cont").checked = cont;
    r.querySelector(".wh-om").value = val(".wh-om");
    r.querySelector(".wh-cm").value = cont ? "" : val(".wh-cm");
    r.querySelector(".wh-oa").value = cont ? "" : val(".wh-oa");
    r.querySelector(".wh-ca").value = val(".wh-ca");
    refreshHoursRow(r);
  });
  return true;
}

function readWeeklyHours(root = document) {
  const result = {};
  root.querySelectorAll(".wh-row[data-day]").forEach(row => {
    const d = Number(row.dataset.day);
    const closed = row.querySelector(".wh-closed")?.checked;
    const cont = row.querySelector(".wh-cont")?.checked;
    const time = sel => snapTime5(row.querySelector(sel)?.value || "");
    const om = time(".wh-om"), cm = time(".wh-cm"), oa = time(".wh-oa"), ca = time(".wh-ca");
    if (closed || om || cm || oa || ca) {
      result[d] = { closed: !!closed, continuous: !!cont, openMorning: om, closeMorning: cont ? "" : cm, openAfternoon: cont ? "" : oa, closeAfternoon: ca };
    }
  });
  return Object.keys(result).length ? result : null;
}

// ── render: saved tab ─────────────────────────────────────────────────────────

// ── cartelle giri: sincronizzate lato server ───────────────────────────────────
const refreshFolders = () => refreshList("folders", "/api/folders");

function folderById(id) { return state.folders.find(f => String(f.id) === String(id)) || null; }
// L'assegnazione cartella vive sul giro stesso (campo folderId restituito dall'API)
function routeFolderId(routeId) {
  const r = state.savedRoutes.find(x => String(x.id) === String(routeId));
  const fid = r ? r.folderId : null;
  return (fid != null && folderById(fid)) ? fid : null;
}
function routesInFolder(folderId) {
  return state.savedRoutes.filter(r => {
    const fid = routeFolderId(r.id);
    return folderId == null ? fid == null : String(fid) === String(folderId);
  });
}

// Statistiche di cartella: tutto è ricavato dai dati del giro (summary).
// "Costo" = total_cost già memorizzato; nessun dato inventato o manuale.
function folderStats(routes) {
  return routes.reduce((t, r) => {
    const n = normalizeSavedRoute(r);
    t.km += n.summary.totalKm;
    t.driveMin += n.summary.totalDriveMinutes;
    t.workMin += n.summary.totalWorkMinutes;
    t.cost += n.summary.totalCost;
    t.count++;
    return t;
  }, { km: 0, driveMin: 0, workMin: 0, cost: 0, count: 0 });
}

// ── ricerca avanzata giri ──────────────────────────────────────────────────────
function normSearch(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}
// Costruisce oggetti "indirizzo" dalle tappe del giro per riusare il fuzzy-match
function routeStopObjects(route) {
  const stops = Array.isArray(route.plannedStops) ? route.plannedStops
    : Array.isArray(route.rows) ? route.rows.filter(r => !r.type) : [];
  return stops.map(s => ({
    customer: s.customer || "", activity: "",
    location: s.location || "", fullAddress: s.address || s.fullAddress || "", notes: ""
  }));
}
function savedSearchActive() {
  const f = state.savedSearch;
  return Boolean(f.name || f.dateFrom || f.dateTo || f.stop || f.shared !== "all");
}
function filterSavedRoutes(routes) {
  const f = state.savedSearch;
  const name = normSearch(f.name);
  const stopQ = (f.stop || "").trim().toLowerCase();
  return routes.filter(r => {
    if (name && !normSearch(r.name).includes(name)) return false;
    if (f.dateFrom && (r.scheduledDate || "") < f.dateFrom) return false;
    if (f.dateTo && (r.scheduledDate || "") > f.dateTo) return false;
    if (f.shared === "shared" && r.source !== "imported") return false;
    if (f.shared === "notshared" && r.source === "imported") return false;
    if (stopQ && !rankAddressMatches(routeStopObjects(r), stopQ).length) return false;
    return true;
  });
}

function renderFolderStats(st) {
  return `<div id="folder-stats" class="folder-stats">
    <div class="folder-stat"><span class="folder-stat-val">${minutesLabel(st.workMin)}</span><span class="folder-stat-lbl">Ore lavoro</span></div>
    <div class="folder-stat"><span class="folder-stat-val">${st.km.toFixed(0)} km</span><span class="folder-stat-lbl">Km percorsi</span></div>
    <div class="folder-stat"><span class="folder-stat-val">${minutesLabel(st.driveMin)}</span><span class="folder-stat-lbl">Ore guida</span></div>
    <div class="folder-stat"><span class="folder-stat-val">${euro(st.cost)}</span><span class="folder-stat-lbl">Costo totale</span></div>
  </div>`;
}

function renderFolderNav() {
  const chips = state.folders.map(fld => {
    const st = folderStats(routesInFolder(fld.id));
    return `<button class="folder-chip" data-folder-open="${fld.id}">
      ${I.folder(14)}
      <span class="folder-chip-name">${escapeHtml(fld.name)}</span>
      <span class="folder-chip-count">${st.count}</span>
    </button>`;
  }).join("");
  return `<div class="folder-nav">
    <div class="folder-nav-list">
      ${chips || `<span class="folder-nav-empty">Nessuna cartella</span>`}
    </div>
    <button class="btn folder-create-btn" id="folder-create">${I.plus(14)} Nuova cartella</button>
  </div>`;
}

function renderSavedToolbar(inFolder, folder) {
  const f = state.savedSearch;
  let html = "";
  if (inFolder) {
    const st = folderStats(routesInFolder(folder.id));
    html += `<div class="folder-head">
      <button class="btn" id="saved-folder-back">${I.arrowLeft(14)} Cartelle</button>
      <div class="folder-head-actions">
        <button class="btn" data-folder-rename="${folder.id}">${I.edit(13)} Rinomina</button>
        <button class="btn danger" data-folder-delete="${folder.id}">${I.trash(13)} Elimina</button>
      </div>
    </div>
    ${renderFolderStats(st)}`;
  } else {
    html += renderFolderNav();
  }
  html += `<div class="saved-search">
    <input id="saved-search-name" class="saved-search-input" placeholder="Cerca per nome giro…" value="${escapeHtml(f.name)}" autocomplete="off" />
    <details class="saved-filters"${(f.dateFrom || f.dateTo || f.stop || f.shared !== "all") ? " open" : ""}>
      <summary>Filtri avanzati</summary>
      <div class="saved-filters-body">
        <label class="saved-filter-field"><span>Da</span><input type="date" id="saved-search-from" value="${escapeHtml(f.dateFrom)}" /></label>
        <label class="saved-filter-field"><span>A</span><input type="date" id="saved-search-to" value="${escapeHtml(f.dateTo)}" /></label>
        <label class="saved-filter-field saved-filter-field--wide"><span>Tappa</span><input id="saved-search-stop" placeholder="Cliente o indirizzo…" value="${escapeHtml(f.stop)}" autocomplete="off" /></label>
        <label class="saved-filter-field"><span>Condivisione</span>
          <select id="saved-search-shared">
            <option value="all"${f.shared === "all" ? " selected" : ""}>Tutti</option>
            <option value="shared"${f.shared === "shared" ? " selected" : ""}>Condivisi/importati</option>
            <option value="notshared"${f.shared === "notshared" ? " selected" : ""}>Senza badge</option>
          </select>
        </label>
        <button class="btn saved-search-clear" id="saved-search-clear">Azzera filtri</button>
      </div>
    </details>
  </div>`;
  return html;
}

function renderSavedCard(route) {
  const fid = routeFolderId(route.id);
  const folderOpts = `<option value=""${fid == null ? " selected" : ""}>Senza cartella</option>` +
    state.folders.map(fl => `<option value="${fl.id}"${String(fid) === String(fl.id) ? " selected" : ""}>${escapeHtml(fl.name)}</option>`).join("");
  return `<article class="card saved-card${route.source === "imported" ? " saved-card--imported" : ""}" data-open-route="${route.id}" style="cursor:pointer;">
    <p class="saved-card-name">${escapeHtml(route.name)}${route.source === "imported" ? ` <span class="badge badge-imported">${route.sharedBy ? "Condiviso da " + escapeHtml(route.sharedBy) : "Importato"}</span>` : ""}</p>
    <div class="saved-card-info">
      <input type="date" class="saved-date-input" data-reschedule-route="${route.id}" value="${escapeHtml(route.scheduledDate || "")}" title="Cambia data e ricalcola" onclick="event.stopPropagation()" />
      <span>${escapeHtml(route.dayStart || route.startTime || "--:--")}</span>
      <span>${Number(route.totalKm).toFixed(1)} km</span>
    </div>
    <div class="stop-meta saved-card-route">${escapeHtml(route.startLabel || "—")} → ${escapeHtml(route.endLabel || "—")}</div>
    ${route.notes ? `<div class="saved-card-notes">${escapeHtml(route.notes)}</div>` : ""}
    <div class="saved-card-manage" onclick="event.stopPropagation()">
      <label class="saved-card-folder">${I.folder(13)}
        <select data-move-route="${route.id}">${folderOpts}</select>
      </label>
    </div>
    <div class="saved-card-btns">
      <button class="btn saved-card-btn" data-rename-route="${route.id}">${I.edit(13)} Rinomina</button>
      <button class="btn saved-card-btn" data-share-route="${route.id}">${I.share(13)} Condividi</button>
      <button class="btn saved-card-btn" data-duplicate-route="${route.id}">${I.copy(13)} Duplica</button>
      <button class="btn danger saved-card-btn" data-delete-route="${route.id}">${I.trash(13)} Elimina</button>
    </div>
    ${route.plannedStops?.length ? `<div class="saved-stops-list">${route.plannedStops.filter((s, i, arr) => !s.stopPart || s.stopPart === "morning" || arr.findIndex(x => x.addressId === s.addressId) === i).map((s, i) => { const isRest = s.addressType === "rest" || s.customer?.includes("⭐") || s.customer?.includes("★"); return `<span class="saved-stop-chip">${i + 1}. ${escapeHtml(s.customer)}${!isRest && s.location ? ` — ${escapeHtml(s.location)}` : ""}</span>`; }).join("")}</div>` : ""}
  </article>`;
}

function renderSavedListContent() {
  const inFolder = state.savedFolderId != null;
  const hasSearch = savedSearchActive();
  let base;
  if (inFolder) base = routesInFolder(state.savedFolderId);
  else if (hasSearch) base = state.savedRoutes.slice(); // ricerca alla radice = tutti i giri
  else base = routesInFolder(null);                     // radice senza ricerca = senza cartella
  const list = filterSavedRoutes(base);
  if (!list.length) {
    const msg = hasSearch ? "Nessun giro corrisponde ai criteri."
      : inFolder ? "Cartella vuota. Sposta qui i giri dal menù di ogni giro."
      : state.savedRoutes.length ? "Nessun giro senza cartella." : "Nessun giro salvato.";
    return `<div class="empty">${msg}</div>`;
  }
  return list.map(route => renderSavedCard(route)).join("");
}

// Aggiorna solo la lista (non tocca l'input di ricerca → focus stabile, niente scroll-jump)
function updateSavedList() {
  const el = document.getElementById("saved-routes-list");
  if (el) el.innerHTML = renderSavedListContent();
}

function renderSaved() {
  const inFolder = state.savedFolderId != null;
  const folder = inFolder ? folderById(state.savedFolderId) : null;
  if (inFolder && !folder) { state.savedFolderId = null; return renderSaved(); }
  app.innerHTML = `
    <section class="panel">
      <div class="section-head">
        <h2>${inFolder ? escapeHtml(folder.name) : "Giri salvati"}</h2>
        <button class="btn" id="refresh-routes" title="Aggiorna">${I.refresh(14)}</button>
      </div>
      <div class="saved-toolbar">${renderSavedToolbar(inFolder, folder)}</div>
      <div class="saved-list" id="saved-routes-list">${renderSavedListContent()}</div>
    </section>`;
}

// ── visit calendar helpers ────────────────────────────────────────────────────

function getVisitDates(addressId) {
  // Returns array of { date: "YYYY-MM-DD", routeId, name, isPast }
  const today = toISODate();
  const visits = [];
  for (const r of state.savedRoutes) {
    const stops = Array.isArray(r.plannedStops) ? r.plannedStops
      : Array.isArray(r.rows) ? r.rows.filter(row => !row.type)
      : [];
    if (stops.some(s => s.addressId != null && String(s.addressId) === String(addressId))) {
      visits.push({ date: r.scheduledDate || "", routeId: r.id, name: r.name || "Giro senza nome", isPast: (r.scheduledDate || "") <= today });
    }
  }
  return visits.sort((a, b) => a.date.localeCompare(b.date));
}

function renderVisitCalendar(addressId) {
  const visits = getVisitDates(addressId);
  if (!visits.length) return `<div class="visit-history-empty">Nessun giro salvato include questa tappa</div>`;

  const cal = state.visitCalendar[addressId];
  const today = new Date();
  const lastPast = [...visits].filter(v => v.isPast).pop();
  const defaultDate = lastPast ? new Date(lastPast.date + "T00:00:00") : today;
  const year = cal?.year ?? defaultDate.getFullYear();
  const month = cal?.month ?? defaultDate.getMonth(); // 0-based

  const byDate = {};
  for (const v of visits) byDate[v.date] = v;

  // Calendar grid
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDow = (firstDay.getDay() + 6) % 7; // Mon=0
  const monthName = firstDay.toLocaleDateString("it-IT", { month: "long", year: "numeric" });

  const prevM = month === 0 ? `data-vcal-nav="${addressId}:${year - 1}:11"` : `data-vcal-nav="${addressId}:${year}:${month - 1}"`;
  const nextM = month === 11 ? `data-vcal-nav="${addressId}:${year + 1}:0"` : `data-vcal-nav="${addressId}:${year}:${month + 1}"`;

  const days = ["L","M","M","G","V","S","D"];
  let cells = days.map(d => `<span class="vcal-head">${d}</span>`).join("");
  for (let i = 0; i < startDow; i++) cells += `<span></span>`;
  const todayStr = toISODate(today);
  for (let d = 1; d <= lastDay.getDate(); d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const v = byDate[dateStr];
    let cls = "vcal-day";
    if (v) {
      if (lastPast && v.date === lastPast.date) cls += " vcal-last";
      else if (v.isPast) cls += " vcal-past";
      else cls += " vcal-future";
    }
    if (dateStr === todayStr) cls += " vcal-today";
    const attrs = v ? ` data-load-route="${v.routeId}" title="${escapeHtml(v.name)}"` : "";
    cells += `<span class="${cls}"${attrs}>${d}</span>`;
  }

  return `<div class="vcal">
    <div class="vcal-header">
      <button class="btn vcal-nav" ${prevM}>‹</button>
      <span class="vcal-month">${monthName}</span>
      <button class="btn vcal-nav" ${nextM}>›</button>
    </div>
    <div class="vcal-grid">${cells}</div>
    <div class="vcal-legend">
      <span class="vcal-dot vcal-last"></span>Ultimo&nbsp;
      <span class="vcal-dot vcal-past"></span>Passato&nbsp;
      <span class="vcal-dot vcal-future"></span>Futuro
    </div>
  </div>`;
}

// ── render: archive tab ───────────────────────────────────────────────────────

function buildArchiveListHTML() {
  const showingResults = state.archiveShowAll || state.addressSearch;
  const sel = state.archiveSelectMode;
  const selSet = state.archiveSelected;
  if (!showingResults) {
    return `<div class="empty" style="grid-column:1/-1">Cerca un contatto per nome o città, oppure premi <b>Mostra tutti</b>.</div>`;
  }
  return state.addresses.map(a => {
    const isSel = sel && selSet.has(String(a.id));
    const isPending = state.archiveDeletePending === String(a.id);
    return `
      <article class="card archive-card${isSel ? " archive-card--selected" : ""}" ${sel ? `data-select-address="${a.id}" style="cursor:pointer;"` : ""}>
        ${sel ? `<span class="archive-check-dot${isSel ? " archive-check-dot--on" : ""}">${isSel ? _svg('<polyline points="20 6 9 17 4 12"/>',13) : ""}</span>` : ""}
        <p class="stop-title">${a.addressType === "rest" ? "☕ " : a.addressType === "restaurant" ? "🍽 " : a.addressType === "favorite" ? "⭐ " : ""}${escapeHtml(a.activity || a.customer)}${(a.isRestStop && a.addressType !== "rest") || (a.isLunchStop && a.addressType !== "restaurant") ? ` <span class="stop-meta" style="font-size:0.8em">${a.isRestStop && a.addressType !== "rest" ? "☕" : ""}${a.isLunchStop && a.addressType !== "restaurant" ? "🍽" : ""}</span>` : ""}</p>
        ${a.activity ? `<div class="stop-meta" style="font-weight:600">👤 ${escapeHtml(a.customer)}</div>` : ""}
        ${a.activity ? "" : `<div class="stop-meta">${I.briefcase(13)} <span class="archive-missing">Attività non indicata</span></div>`}
        <div class="stop-meta"${a.location ? ` style="font-weight:600"` : ""}>${I.pin(13)} ${a.location
          ? escapeHtml(a.location)
          : `<span class="archive-missing">Sede non indicata</span>`}</div>
        <div class="stop-meta">${escapeHtml(a.fullAddress)}</div>
        ${a.phone ? `<div class="stop-meta">${phoneIcon(a.phoneType)} ${escapeHtml(a.phone)}${a.phoneName ? ` <span class="phone-name-badge">${escapeHtml(a.phoneName)}</span>` : ""}${a.phonePreferred === "phone" && a.phone2 ? " ★" : ""}</div>` : ""}
        ${a.phone2 ? `<div class="stop-meta">${phoneIcon(a.phone2Type)} ${escapeHtml(a.phone2)}${a.phone2Name ? ` <span class="phone-name-badge">${escapeHtml(a.phone2Name)}</span>` : ""}${a.phonePreferred === "phone2" ? " ★" : ""}</div>` : ""}
        ${a.email ? `<div class="stop-meta">${I.email(13)} ${escapeHtml(a.email)}</div>` : ""}
        <div class="stop-meta">${weeklyHoursSummary(a)}</div>
        ${!sel ? `<div class="actions">
          ${a.phone ? `<a class="btn" href="tel:${escapeHtml(a.phone)}" title="${escapeHtml(a.phoneName || a.phone)}">${phoneIcon(a.phoneType)}</a>` : ""}
          ${a.phone2 ? `<a class="btn" href="tel:${escapeHtml(a.phone2)}" title="${escapeHtml(a.phone2Name || a.phone2)}">${phoneIcon(a.phone2Type)}</a>` : ""}
          ${a.email ? `<a class="btn icon-btn" href="mailto:${escapeHtml(a.email)}" title="${escapeHtml(a.email)}">${I.email(15)}</a>` : ""}
          <button class="btn icon-btn" data-check-opening="${a.id}" title="Verifica orari apertura">${I.clock(15)}</button>
          <button class="btn" data-edit-address="${a.id}">${I.edit(13)} Modifica</button>
          ${isPending
            ? `<span class="archive-delete-confirm">Eliminare?
                <button class="btn danger" data-confirm-delete-address="${a.id}">Sì</button>
                <button class="btn" data-cancel-delete-address="1">No</button>
              </span>`
            : `<button class="btn danger icon-btn" data-delete-address="${a.id}" title="Elimina">${I.trash(14)}</button>`}
        </div>` : ""}
        <div class="opening-status" id="opening-status-${a.id}" style="display:none"></div>
        ${!sel ? `<details class="visit-history-details" ${state.visitCalendar[a.id] !== undefined ? "open" : ""} data-cal-addr="${a.id}">
          <summary class="visit-history-toggle">📅 Storico visite</summary>
          <div class="visit-cal-body">${state.visitCalendar[a.id] !== undefined ? renderVisitCalendar(a.id) : ""}</div>
        </details>` : ""}
      </article>`;
  }).join("") || `<div class="empty" style="grid-column:1/-1">Nessun contatto trovato.</div>`;
}

// Ridisegna solo l'elenco: il modulo del contatto (magari a metà) resta com'è.
function refreshArchiveList() {
  const el = document.querySelector(".archive-list");
  if (state.activeTab === "archive" && el) el.innerHTML = buildArchiveListHTML();
}

function renderArchive() {
  const form = state.addressForm;
  const showingResults = state.archiveShowAll || state.addressSearch;
  const sel = state.archiveSelectMode;
  const selSet = state.archiveSelected;
  const nSel = selSet.size;
  app.innerHTML = `
    <section class="grid">
      <div class="panel">
        <div class="section-head">
          <h2>Archivio</h2>
          <div class="row" style="flex-wrap:wrap;gap:6px;">
            ${sel ? `
              <button class="btn" id="archive-select-all">${I.check(14)} Tutti</button>
              <button class="btn danger" id="archive-delete-selected" ${nSel === 0 ? "disabled" : ""}>${I.trash(14)} Elimina${nSel > 0 ? ` (${nSel})` : ""}</button>
              <button class="btn" id="archive-cancel-select">${I.close(13)} Annulla</button>
            ` : `
              <button class="btn" id="import-contacts">${I.upload(14)} Importa</button>
              ${state.googleClientId ? `<button class="btn" id="import-google-contacts">${I.link(14)} Google</button>` : ""}
              <button class="btn" id="new-address">${I.plus(14)} Nuovo</button>
              <button class="btn" id="archive-start-select">${I.check(14)} Seleziona</button>
            `}
          </div>
        </div>
        ${!sel ? `<div class="row" style="gap:8px; margin-bottom:10px;">
          <input id="archive-search" placeholder="Cerca per nome, città, indirizzo…" value="${escapeHtml(state.addressSearch)}" style="flex:1" autocomplete="off" />
          ${showingResults
            ? `<button class="btn" id="hide-all-addresses">${I.eyeOff(14)} Nascondi</button>`
            : `<button class="btn" id="show-all-addresses">${I.eye(14)} Mostra tutti</button>`}
        </div>` : ""}
        <input id="vcf-input" type="file" accept=".vcf,.vcard,.csv" style="display:none" />
        <div class="archive-list">
          ${buildArchiveListHTML()}
        </div>
      </div>

      <form class="panel" id="address-form">
        ${state.importWizard ? `
          <div class="import-wizard-banner">
            <div>
              <span class="import-wizard-step">Contatto ${state.importWizard.index + 1} di ${state.importWizard.contacts.length}</span>
              <span class="stop-meta"> · ${state.importWizard.saved} salvati, ${state.importWizard.skipped} saltati</span>
              ${inArchive(form) ? `<div class="stop-meta">Questo nome è già in archivio: salvandolo avrai un doppione.</div>` : ""}
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn" id="wizard-skip">Salta ${I.arrowR(14)}</button>
              <button type="button" class="btn danger" id="wizard-abort">${I.close(13)} Esci</button>
            </div>
          </div>` : ""}
        <h2>${state.importWizard ? "Verifica e salva" : form.id ? "Modifica contatto" : "Nuovo contatto"}</h2>
        <div class="form-grid">
          <label class="field">Nome / Cognome<input name="customer" value="${escapeHtml(form.customer)}" required placeholder="Mario Rossi" /></label>
          <label class="field">Attività / Azienda<input name="activity" value="${escapeHtml(form.activity || "")}" placeholder="Intesa Sanpaolo" /></label>
          <label class="field">Sede / Città<input name="location" value="${escapeHtml(form.location)}" /></label>
          <label class="field full">Indirizzo completo<input name="fullAddress" value="${escapeHtml(form.fullAddress)}" required /></label>
          <div class="field full phone-group">
            <div class="phone-row">
              <label class="phone-pref-star" title="Preferito"><input type="radio" name="phonePreferred" value="phone" ${form.phonePreferred !== "phone2" ? "checked" : ""} />★</label>
              <select name="phoneType" class="phone-type-select">
                <option value="cell" ${form.phoneType === "cell" ? "selected" : ""}>Cell</option>
                <option value="fisso" ${form.phoneType === "fisso" ? "selected" : ""}>Fisso</option>
                <option value="altro" ${form.phoneType === "altro" ? "selected" : ""}>Altro</option>
              </select>
              <input name="phone" type="tel" value="${escapeHtml(form.phone)}" placeholder="Tel 1" style="flex:2;min-width:0" />
              <input name="phoneName" value="${escapeHtml(form.phoneName)}" placeholder="Intestatario" style="flex:1;min-width:0" />
            </div>
            <div class="phone-row">
              <label class="phone-pref-star" title="Preferito"><input type="radio" name="phonePreferred" value="phone2" ${form.phonePreferred === "phone2" ? "checked" : ""} />★</label>
              <select name="phone2Type" class="phone-type-select">
                <option value="cell" ${form.phone2Type === "cell" ? "selected" : ""}>Cell</option>
                <option value="fisso" ${form.phone2Type === "fisso" ? "selected" : ""}>Fisso</option>
                <option value="altro" ${form.phone2Type === "altro" ? "selected" : ""}>Altro</option>
              </select>
              <input name="phone2" type="tel" value="${escapeHtml(form.phone2)}" placeholder="Tel 2" style="flex:2;min-width:0" />
              <input name="phone2Name" value="${escapeHtml(form.phone2Name)}" placeholder="Intestatario" style="flex:1;min-width:0" />
            </div>
          </div>
          <label class="field">Tipo contatto<select name="addressType">
            <option value="customer" ${!form.addressType || form.addressType === "customer" ? "selected" : ""}>Cliente</option>
            <option value="rest" ${form.addressType === "rest" ? "selected" : ""}>Sosta (bar/autogrill)</option>
            <option value="restaurant" ${form.addressType === "restaurant" ? "selected" : ""}>Ristorante (pranzo)</option>
            <option value="favorite" ${form.addressType === "favorite" ? "selected" : ""}>Preferito (casa, ecc.)</option>
          </select></label>
          <label class="field" style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" name="isRestStop" ${form.isRestStop ? "checked" : ""} /> Usabile come sosta caffè ☕</label>
          <label class="field" style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" name="isLunchStop" ${form.isLunchStop ? "checked" : ""} /> Usabile come luogo pranzo 🍽</label>
          <label class="field">Email<input name="email" type="email" value="${escapeHtml(form.email)}" /></label>
          <label class="field full">Note<textarea name="notes" id="contact-notes">${escapeHtml(form.notes)}</textarea></label>
          ${renderWeeklyHoursSection(form.weeklyHours)}
          <label class="field">Durata abituale<input name="defaultDuration" type="time" step="300" value="${minsToHHMM(form.defaultDuration || 45)}" data-duration-hhmm /></label>
          <div class="field full">
            <label>Coordinate GPS</label>
            <div class="coord-actions">
              <button type="button" class="btn" id="use-current-pos">${I.location(14)} Posizione attuale</button>
              ${state.googleMapsKey ? `<button type="button" class="btn" id="open-map-picker">${I.map(14)} Scegli sulla mappa</button>` : ""}
            </div>
            <div class="form-grid" style="margin-top:8px;">
              <label class="field">Latitudine<input name="lat" id="coord-lat" type="number" step="any" value="${escapeHtml(form.lat ?? "")}" /></label>
              <label class="field">Longitudine<input name="lng" id="coord-lng" type="number" step="any" value="${escapeHtml(form.lng ?? "")}" /></label>
            </div>
          </div>
        </div>
        <div class="actions">
          <button class="btn primary" type="submit">${state.importWizard ? "Salva e prossimo →" : "Salva"}</button>
          ${!state.importWizard ? `<button class="btn ghost" type="button" id="cancel-address">Annulla</button>` : ""}
        </div>
      </form>
    </section>`;
}

// ── tappe fatte ───────────────────────────────────────────────────────────────
// "Fatto" vale subito a schermo e va al server dietro le quinte: dai clienti la rete manca spesso. Finché il
// server non conferma, i segni restano anche sul telefono: chiudendo l'app non si perdono.

const _marks = { routes: {}, sending: false, retry: 0, last: 0 }; // routes: id del giro → { chiave tappa → { at, sent } }
try {
  for (const [id, keys] of Object.entries(JSON.parse(localStorage.getItem("pl_done") || "{}"))) {
    _marks.routes[id] = Object.fromEntries(Object.entries(keys).map(([key, at]) => [key, { at, sent: 0 }]));
  }
} catch {}

function keepMarks() {
  const waiting = Object.entries(_marks.routes).map(([id, marks]) => [id, Object.entries(marks).filter(([, m]) => !m.sent)]).filter(([, list]) => list.length);
  try {
    if (waiting.length) localStorage.setItem("pl_done", JSON.stringify(Object.fromEntries(waiting.map(([id, list]) => [id, Object.fromEntries(list.map(([key, m]) => [key, m.at]))]))));
    else localStorage.removeItem("pl_done");
  } catch {}
}

// Tappe fatte di un giro: chiave → ora. Quelle del server più i segni messi qui che non ha ancora restituito.
function doneOf(id) {
  const done = { ...state.savedRoutes.find(r => String(r.id) === String(id))?.doneStops };
  for (const [key, { at }] of Object.entries(_marks.routes[id] || {})) if (at) done[key] = at; else delete done[key];
  return done;
}

function dropMarks(id) { delete _marks.routes[id]; keepMarks(); }
// L'elenco chiesto dopo l'invio li contiene già
function dropSentMarks(asked) {
  for (const marks of Object.values(_marks.routes)) for (const key of Object.keys(marks)) if (marks[key].sent && marks[key].sent < asked) delete marks[key];
}

async function sendMarks() {
  clearTimeout(_marks.retry);
  if (_marks.sending || !state.user) return;
  _marks.sending = true;
  for (;;) { // un giro alla volta, in ordine
    const [id, marks] = Object.entries(_marks.routes).find(([, m]) => Object.values(m).some(x => !x.sent)) || [];
    if (!id) break;
    const list = Object.entries(marks).filter(([, m]) => !m.sent);
    try {
      await api(`/api/routes/${id}/done`, { method: "PATCH", timeoutMs: 15000, body: JSON.stringify({ stops: Object.fromEntries(list.map(([key, m]) => [key, m.at])) }) });
      for (const [, m] of list) m.sent = Date.now();
    } catch (err) {
      if (!(err.status >= 400 && err.status < 500) || [401, 408, 429].includes(err.status)) { _marks.retry = setTimeout(sendMarks, 20000); break; }
      delete _marks.routes[id]; // giro eliminato: non c'è più niente da segnare
    }
    keepMarks();
  }
  _marks.sending = false;
}

const nowMinutes = (d = new Date()) => d.getHours() * 60 + d.getMinutes();

function setStopDone(route, key, on) {
  if (on && Date.now() - _marks.last < 700) return; // doppio tocco: segnerebbe anche la tappa dopo
  _marks.last = Date.now();
  (_marks.routes[route.id] ||= {})[key] = { at: on ? minsToHHMM(nowMinutes()) : "", sent: 0 };
  keepMarks();
  sendMarks();
  refreshGiro();
  refreshToday();
  const row = route.rows.find(r => !r.type && stopKeyOf(r) === key);
  if (on) showActionToast(`Tappa fatta: ${row?.customer || row?.location || ""}`, "Annulla", () => setStopDone(route, key, false));
}

// ── render: oggi ──────────────────────────────────────────────────────────────
// Il giro di oggi, una tappa alla volta: in grande la prossima, con i comandi che servono in strada, e sotto
// quello che viene dopo. Il giro arriva intero insieme all'elenco (`?day=`), quindi si vede subito; il meteo
// si aggiorna dietro le quinte. "Fatto" passa alla tappa successiva.

const flatRoute = entry => normalizeSavedRoute(_routeRecordToFlat(entry));
const stopKeys = result => [...new Set(result.rows.filter(r => !r.type).map(stopKeyOf))];
const todayRoutes = () => state.savedRoutes.filter(r => r.scheduledDate === toISODate());
function routeFinished(entry) {
  const keys = entry.payload ? stopKeys(flatRoute(entry)) : [], done = doneOf(entry.id);
  return keys.length > 0 && keys.every(key => done[key]);
}

// Con più giri nello stesso giorno: quello che si stava guardando, quello scelto dall'utente, il più recente da finire.
function todayEntry() {
  const routes = todayRoutes(), by = id => routes.find(r => String(r.id) === String(id)), open = r => r && !routeFinished(r);
  let picked = null;
  try { picked = by(localStorage.getItem("pl_today")); } catch {}
  const entry = by(state.todayId) || (open(picked) && picked) || routes.find(open) || routes[0] || null;
  state.todayId = entry?.id ?? null;
  return entry;
}
function pickToday(id) {
  state.todayId = id;
  try { localStorage.setItem("pl_today", id); } catch {}
  refreshToday();
}

const stopCount = r => new Set((r.plannedStops || []).map((s, i) => stopKeyOf(s) || `${s.addressId ?? i}`)).size;
// Un giro in una riga: il nome scritto dall'utente o, se gliel'ha dato l'app, le prime tappe. Senza la data, che è già scritta
function routeLabel(r) {
  const all = key => [...new Set((r.plannedStops || []).map(s => s[key]).filter(Boolean))], who = all("customer"), where = all("location"), n = stopCount(r);
  const [, name, again = ""] = (isAutoName(r.name) && /^(.+) — [^—(]+( \(\d+\))?$/.exec(r.name)) || [0, r.name];
  if (name && ![who[0], where[0], "Percorso"].includes(name)) return name + again;
  const names = who.length > 1 ? who : where.length > 1 ? where : [who[0] || where[0] || "Giro"];
  const few = names.length > 2 ? `${names[0]}, ${names[1]} e ${n === 3 ? "un'altra" : `altre ${n - 2}`}` : names.join(" e ");
  return who.length === 1 && where.length > 1 ? `${who[0]}: ${few}` : few; // più sedi dello stesso cliente
}
const routeFacts = r => [/^\d\d:\d\d$/.test(r.dayStart) && `Parti alle ${r.dayStart}`, tappe(stopCount(r)), kmText(Number(r.totalKm || 0))].filter(Boolean).join(" · ");

function nextStopHtml(result, key, done, keys) {
  const { rows, legs, summary } = result, i = rows.findIndex(r => !r.type && stopKeyOf(r) === key), row = rows[i];
  let from = i;
  while (from > 0 && rows[from - 1].type) from--; // le pause fra la tappa prima e questa
  const jumped = rows.slice(i + 1).some(r => !r.type && done[stopKeyOf(r)]); // fatta prima una tappa più avanti: si arriva da lì, non da dove dice il giro
  const minutes = legs.slice(from, i + 1).reduce((t, l) => t + l.minutes, 0), km = legs.slice(from, i + 1).reduce((t, l) => t + l.km, 0);
  const road = jumped ? "" : [minutes && durationShort(minutes), km >= 0.05 && kmText(km)].filter(Boolean).join(", ");
  const phone = preferredPhone(row), weather = weatherOf(result, row), sky = weatherText(weather, true), now = nowMinutes();
  // La pausa resta in vista finché è ora di farla, contando anche il ritardo sull'ultima tappa
  const last = Math.max(0, ...keys.filter(k => done[k]).map(k => hhmmToMins(done[k])));
  const pauses = rows.slice(from, i).filter(p => now < Math.max(hhmmToMins(p.serviceEndTime), last + Number(p.durationMinutes || 0) + 15));
  return `
    ${pauses.map(p => `<div class="giro-pause">
      <div class="ui-row"><span class="giro-time">${escapeHtml(p.serviceStartTime)}</span><span class="ui-row-text"><b>${pauseName(p)}, ${durationShort(p.durationMinutes)}</b>${pausePlace(p) ? `<small>${escapeHtml(pausePlace(p))}</small>` : ""}</span></div>
      ${pausePlace(p) ? navIconHtml(p, pausePlace(p)) : ""}
    </div>`).join("")}
    <article class="ui-card oggi-card">
      <div class="oggi-top"><h2 class="ui-lab">Prossima tappa</h2><span class="ui-lab">${keys.filter(k => done[k]).length + 1} di ${keys.length}</span></div>
      <button type="button" class="oggi-face" data-today-stop="${escapeHtml(key)}">
        <span class="oggi-what">
          <b>${escapeHtml(row.customer)}</b>
          <span>${row.location ? escapeHtml(row.location) : `<i class="archive-missing">sede non indicata</i>`}</span>
        </span>
        <span class="oggi-time"><b>${escapeHtml(row.arrivalTime)}</b><small>${hhmmToMins(row.arrivalTime) < now ? "previsto" : "arrivo"}</small></span>
        <span class="oggi-what oggi-more">
          <span>${escapeHtml(row.address || row.fullAddress || "")}</span>
          ${from === 0 && !last ? `<small>Parti alle ${escapeHtml(summary.dayStart)}${road && `: ${road} di strada`}</small>` : road ? `<small>Strada ${road}</small>` : ""}
          <small>${escapeHtml(workText(result, row))}</small>
          ${sky ? `<small>Meteo all'arrivo ${escapeHtml(sky)}</small>` : ""}
          ${stopWarningsHtml(row, weather)}
          ${row.addressChangedInArchive ? `<small class="giro-warn">Indirizzo cambiato in archivio: gli orari sono da ricalcolare</small>` : ""}
        </span>
      </button>
      ${row.notes ? `<p class="giro-note">${escapeHtml(row.notes)}</p>` : ""}
      <a class="ui-btn ui-btn--main oggi-nav" href="${stopNavUrl(row, state.navigatorPref)}" target="_blank" rel="noopener">${I.navigate(20)} Naviga</a>
      <div class="giro-acts">
        ${callButtonsHtml(phone, key)}
        <button type="button" class="ui-btn" id="today-done" data-done="${escapeHtml(key)}">${I.check(17)} Fatto</button>
      </div>
    </article>
    ${result.notes ? `<section class="ui-group"><h2 class="ui-lab">Note del giro</h2><p class="giro-note">${escapeHtml(result.notes)}</p></section>` : ""}
    <section class="ui-group">
      <h2 class="ui-lab">Dopo</h2>
      <div class="ui-card">
        ${rows.slice(i + 1).filter(r => r.type || !done[stopKeyOf(r)]).map(r => {
          const time = r.type || r.stopPart === "afternoon" ? r.serviceStartTime : r.arrivalTime;
          const more = r.type ? [pausePlace(r), durationShort(r.durationMinutes)].filter(Boolean).join(", ") : r.stopPart === "afternoon" ? "riprendi il lavoro" : r.location || "sede non indicata";
          return `<button type="button" class="oggi-row" data-today-stop="${escapeHtml(r.type ? "" : stopKeyOf(r))}"><span class="giro-time">${escapeHtml(time)}</span><b>${r.type ? pauseName(r) : escapeHtml(r.customer)}</b><small>${escapeHtml(more)}</small></button>`;
        }).join("")}
        <p class="oggi-row"><span class="giro-time">${escapeHtml(result.finalLeg.arrivalTime)}</span><b>${placeName(result.end)}</b><small>fine giornata</small></p>
        <button type="button" class="ui-link" id="today-open">Apri il giro completo</button>
      </div>
    </section>`;
}

function finishedHtml(result, keys) {
  return `
    <article class="ui-card oggi-card">
      <div class="oggi-what"><b>Giro finito</b><small>${tappe(keys.length)} · ${kmText(result.summary.totalKm)}</small></div>
      <div class="giro-face oggi-home"><p class="ui-row"><span class="giro-time">${escapeHtml(result.finalLeg.arrivalTime)}</span><b>${placeName(result.end)}</b></p>${navIconHtml(result.end, result.end.label || "l'arrivo")}</div>
      <button type="button" class="ui-btn ui-btn--main" id="today-new">${I.plus(18)} Prepara un nuovo giro</button>
      <button type="button" class="ui-btn" id="today-open">Rivedi le tappe di oggi</button>
    </article>
    ${nextRoutesHtml()}`;
}

function nextRoutesHtml() {
  const next = state.savedRoutes.filter(r => r.scheduledDate > toISODate()).sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate) || a.id - b.id);
  if (!next.length) return "";
  return `<section class="ui-group">
    <h2 class="ui-lab">Prossimi giri</h2>
    <div class="ui-card">
      ${next.slice(0, 4).map(r => {
        const [week, day, month] = new Date(`${r.scheduledDate}T12:00:00`).toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short" }).split(" ");
        return `<button type="button" class="ui-row" data-next-route="${r.id}">
          <span class="oggi-day"><small>${week}</small><b>${day}</b><small>${month}</small></span>
          <span class="ui-row-text"><b>${escapeHtml(routeLabel(r))}</b><small>${routeFacts(r)}</small></span>
          <span class="ui-row-end">${I.chevron(18)}</span></button>`;
      }).join("")}
      ${next.length > 4 ? `<button type="button" class="ui-link" data-tab-jump="saved">Vedi tutti i giri salvati</button>` : ""}
    </div>
  </section>`;
}

function todayHtml() {
  const entry = todayEntry(), many = todayRoutes().length, fresh = state.routesDay === toISODate();
  if (!entry && fresh) {
    return `<div class="ui-empty"><p>Oggi non hai giri.</p></div>
      <button type="button" class="ui-btn ui-btn--main" id="today-new">${I.plus(18)} Prepara un nuovo giro</button>
      ${nextRoutesHtml()}`;
  }
  if (!entry?.payload) { // cambiato giorno con l'app aperta, o elenco mai arrivato
    if (!_routesLoading && !fresh && !state.routesFailed) refreshSavedRoutesInBackground();
    if (_routesLoading) return `<p class="ui-empty">Carico il giro di oggi…</p>`;
    return `<p class="ui-empty">Il giro di oggi non è arrivato: controlla la connessione e riprova.</p>
      <button type="button" class="ui-btn ui-btn--main" id="today-retry">${I.refresh(17)} Riprova</button>`;
  }
  const result = asShown(flatRoute(entry)), done = doneOf(entry.id), keys = stopKeys(result), key = keys.find(k => !done[k]);
  return `
    ${many > 1 ? `<div class="ui-card"><button type="button" class="ui-row" id="today-switch"><span class="ui-row-text"><b>${escapeHtml(routeLabel(entry))}</b><small>Oggi hai ${many} giri</small></span><span class="ui-more-word">Cambia</span></button></div>` : ""}
    ${!keys.length ? `<p class="ui-empty">Di questo giro non ci sono gli orari: aprilo e ricalcolalo per vederli.</p><button type="button" class="ui-btn ui-btn--main" id="today-open">Apri il giro</button>`
      : key ? nextStopHtml(result, key, done, keys) : finishedHtml(result, keys)}`;
}

// Il meteo di stamattina a mezzogiorno non serve più: si chiede di nuovo, senza far aspettare
const _weatherAsked = {}; // id del giro → quando: se il server non risponde si riprova dopo 5 minuti
async function refreshTodayWeather() {
  const entry = todayEntry(), route = entry?.payload;
  if (!route || Date.now() - Date.parse(route.weatherCapturedAt) < 30 * 60000 || Date.now() - _weatherAsked[entry.id] < 5 * 60000 || routeFinished(entry)) return;
  _weatherAsked[entry.id] = Date.now();
  try {
    const { generatedAt, weather, weatherCapturedAt, weatherMode } = await api(`/api/routes/${entry.id}`, { timeoutMs: 20000 });
    const now = state.savedRoutes.find(r => r.id === entry.id);
    if (now?.payload?.generatedAt !== generatedAt) return; // ricalcolato nel frattempo
    Object.assign(now.payload, { weather, weatherCapturedAt, weatherMode });
    refreshToday();
    if (state.result === now.payload) refreshGiro();
  } catch { /* resta quello di prima */ }
}

function openToday(key = "") {
  const entry = todayEntry();
  if (entry?.payload && !reopenGiro(entry.id, key)) showRouteResult(flatRoute(entry), { stop: key });
}

function openTodayPicker() {
  const now = todayEntry();
  const sheet = openSheet({ label: "Giri di oggi", html: `
    ${sheetHeadHtml("Giri di oggi")}
    <div class="ui-card">${todayRoutes().map(r => {
      const done = doneOf(r.id), n = r.payload ? stopKeys(flatRoute(r)).filter(key => done[key]).length : 0;
      return `<button type="button" class="ui-row" data-pick="${r.id}" aria-pressed="${r === now}">
        <span class="ui-row-text"><b>${escapeHtml(routeLabel(r))}</b><small>${routeFacts(r)}${routeFinished(r) ? " · finito" : n ? ` · ${n === 1 ? "1 fatta" : `${n} fatte`}` : ""}</small></span>
        ${r === now ? `<span class="ui-added">${I.check(18)}</span>` : ""}</button>`;
    }).join("")}</div>` });
  sheet.addEventListener("click", e => {
    const id = e.target.closest("[data-pick]")?.dataset.pick;
    if (id) { closeSheet(); pickToday(id); setScroll(0); }
  });
}

function onTodayClick(e) {
  const hit = selector => e.target.closest(selector);
  if (hit("[data-done]")) {
    const focused = document.activeElement === hit("[data-done]");
    setStopDone(flatRoute(todayEntry()), hit("[data-done]").dataset.done, true);
    setScroll(0);
    if (focused) document.querySelector("#today-done, #today-new")?.focus({ preventScroll: true }); // da tastiera si resta sul comando
  }
  else if (hit("[data-wa]")) sendWhatsApp(hit("[data-wa]").dataset.wa, flatRoute(todayEntry()));
  else if (hit("[data-no-phone]")) noPhoneToast();
  else if (hit("[data-today-stop]")) openToday(hit("[data-today-stop]").dataset.todayStop);
  else if (hit("#today-open")) openToday();
  else if (hit("#today-new")) setActiveTab("route");
  else if (hit("#today-switch")) openTodayPicker();
  else if (hit("[data-next-route]")) openSavedRoute(hit("[data-next-route]").dataset.nextRoute);
  else if (hit("#today-retry")) { refreshSavedRoutesInBackground(); refreshToday(); }
}

// Ridisegna solo se è cambiato qualcosa: passa di qui anche ogni minuto, perché alcune scritte dipendono dall'ora
let _todayHtml = "";
function refreshToday() {
  const root = document.getElementById("oggi"), html = root && todayHtml();
  if (!root || html === _todayHtml) return;
  _todayHtml = html;
  redraw(root, html);
}
setInterval(() => { if (state.user && state.activeTab === "today" && !document.hidden) { updateGreeting(); refreshToday(); refreshTodayWeather(); } }, 60000);

function renderToday() {
  app.innerHTML = `<section class="ui oggi" id="oggi"></section>`;
  document.getElementById("oggi").addEventListener("click", onTodayClick);
  _todayHtml = "";
  refreshToday();
  refreshTodayWeather();
}

// ── render: giro calcolato ────────────────────────────────────────────────────
// Il giro si legge come una linea del tempo: partenza, tratti in macchina, tappe, pause, rientro. Una
// tappa si apre con un tocco; tutto ciò che cambia il giro sta in "Modifica giro".
// Le modifiche sono COPIE dentro `state.giro`: il giro a schermo (`state.result`) cambia solo quando il
// server ha risposto. Finché ce n'è qualcuna si vede la barra "Modifiche da applicare"; contano solo le
// DIFFERENZE (pendingChanges), quindi rimettendo tutto com'era la barra sparisce da sola.

function newGiro() {
  return {
    mode: "list",      // "list" | "map" | "order"
    open: null,        // tappa aperta (la sua chiave)
    form: null,        // giorno, partenza, rientro, pranzo e soste: gli stessi campi di state.route
    stops: {},         // tappe modificate: chiave → copia
    added: [],         // tappe nuove
    order: null,       // ordine scelto a mano: chiavi delle tappe, "lunch" per il pranzo
    lunchMoved: false  // il pranzo è stato spostato: la sua posizione va tenuta
  };
}

// ── leggere il giro ──

const kmText = km => `${km < 1 ? km.toFixed(1).replace(".", ",") : Math.round(km)}\u00a0km`;
const sentence = text => text.charAt(0).toUpperCase() + text.slice(1);

// "Lunedì 28 dicembre"; di un altro anno "Lun 4 gennaio 2027"
function dateTitle(iso) {
  const d = new Date(`${iso}T12:00:00`);
  if (!iso || Number.isNaN(d.getTime())) return "";
  const thisYear = d.getFullYear() === new Date().getFullYear();
  return sentence(d.toLocaleDateString("it-IT", { weekday: thisYear ? "long" : "short", day: "numeric", month: "long", ...(thisYear ? {} : { year: "numeric" }) }));
}

// Tratti in macchina della giornata: per ogni riga, e per il rientro in fondo, quello che la precede e
// l'ora in cui ci si arriva. Il planner scrive tutta la guida verso una tappa sulla riga della tappa,
// anche quando in mezzo si mangia o si fa sosta: qui si divide fra prima e dopo la pausa, così ogni
// tratto torna con gli orari scritti accanto.
function routeLegs({ rows, finalLeg, summary }) {
  const legs = [];
  let end = hhmmToMins(summary.dayStart), pauses = []; // fine dell'ultima cosa fatta; pause dopo l'ultima tappa
  const at = hhmm => { let t = hhmmToMins(hhmm); while (t < end - 720) t += 1440; return t; }; // giornate oltre la mezzanotte
  [...rows, { ...finalLeg, serviceEndTime: finalLeg.arrivalTime }].forEach((row, i) => {
    const drive = Number(row.driveMinutes || 0), km = Number(row.km || 0);
    if (row.type && !(row.type === "rest" && row.userPicked)) { // una sosta scelta a mano è una fermata come le altre
      // La strada in più per il locale è prima della pausa o, col pranzo a orario fisso, dopo (andata e ritorno)
      const start = at(row.serviceStartTime), own = Math.min(drive, Math.max(0, at(row.arrivalTime) - at(row.departureTime)));
      const ownKm = own ? km : 0;
      pauses.push({ i, start, from: end + own, free: Math.max(0, start - end - own), own, ownKm, extra: drive - own, extraKm: km - ownKm });
      legs[i] = { minutes: own, km: ownKm, time: row.serviceStartTime };
      end = Math.max(end, at(row.serviceEndTime));
      return;
    }
    const sum = key => pauses.reduce((t, p) => t + p[key], 0);
    const all = drive + sum("extra"), allKm = km + sum("extraKm"), arrival = at(row.arrivalTime);
    const after = pauses.length ? Math.min(all, Math.max(0, arrival - end)) : all; // strada fatta dopo l'ultima pausa
    let left = all, leftKm = allKm, last = null;
    for (const p of pauses) { // il resto è stato fatto prima, nel tempo libero fra una cosa e l'altra
      const part = Math.min(left - after, p.free);
      if (!part) continue;
      last = { leg: legs[p.i], there: p.from + part, wait: p.start - p.from - part };
      left -= part;
      leftKm -= allKm * part / all;
      last.leg.minutes += part;
      last.leg.km += allKm * part / all;
    }
    const known = Math.min(left - after, sum("own")); // il locale è di strada: quel pezzo è già contato
    if (known) { left -= known; leftKm = Math.max(0, leftKm - sum("ownKm") * known / sum("own")); }
    else if (!left && last?.wait >= 10) last.leg.there = minsToHHMM(last.there % 1440); // sul posto già prima della pausa
    legs[i] = { minutes: left, km: leftKm, time: row.arrivalTime ? minsToHHMM(Math.max(arrival, pauses.length ? end + left : 0) % 1440) : "" };
    end = Math.max(end, at(row.serviceEndTime));
    pauses = [];
  });
  return legs;
}

// Il giro come si legge a schermo: su ogni riga l'ora di arrivo e il tratto della linea del tempo. Lo usano
// anche la stampa e i messaggi, che altrimenti direbbero un'altra ora.
function asShown(result) {
  const legs = routeLegs(result), time = hhmm => hhmm || "--:--"; // a un giro molto vecchio può mancare qualcosa
  let stops = 0;
  return { ...result, legs, rows: result.rows.map((row, i) => {
    if (!row.type && row.stopPart !== "afternoon") stops++;
    return { ...row, stopNumber: row.stopNumber || stops, driveMinutes: legs[i].minutes, km: legs[i].km,
      arrivalTime: time(legs[i].time), serviceStartTime: time(row.serviceStartTime), serviceEndTime: time(row.serviceEndTime) };
  }) };
}

// Avvisi del planner. Nei giri più vecchi sono testo semplice, senza il livello.
const warningList = list => (Array.isArray(list) ? list : []).map(w => {
  const msg = (typeof w === "string" ? w : w?.msg) || "";
  return { msg, level: w?.level || (/(chiusa|dopo|oltre)/.test(msg) ? "error" : "warn") };
}).filter(w => w.msg);
const warningHtml = ({ msg, level }) => `<small class="${{ error: "ui-warn", warn: "giro-warn" }[level] || ""}">${escapeHtml(sentence(msg))}</small>`;

const weatherOf = (result, row) => result.weather.find(w => Number(w.stopNumber) === Number(row.stopNumber));
function weatherText(w, short = false) {
  const sky = /non disponibile/i.test(w?.description || "") ? "" : (w?.description || "").toLowerCase();
  return [w?.temperatureC != null && `${Math.round(w.temperatureC)}°`, sky, !short && w?.humidity != null && `umidità ${w.humidity}%`,
    !short && w?.windKmh != null && `vento ${Math.round(w.windKmh)}\u00a0km/h`].filter(Boolean).join(", ");
}
function weatherHtml(w) {
  if (!w) return "";
  const text = weatherText(w);
  if (!text) return `<p>Meteo non disponibile</p>`;
  return `<p>Meteo all'arrivo ${w.sourceUrl ? `<a href="${escapeHtml(w.sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(text)}</a>` : escapeHtml(text)}</p>`;
}

// Orario della sede nel giorno del giro; toccandolo si apre tutta la settimana, coi giorni uguali insieme.
function siteHoursHtml(row, date) {
  const hours = stopDayHours(row, date);
  const today = hours.closed ? `<span class="ui-warn">Chiuso ${hours.day}</span>`
    : hours.text ? `Orario di ${hours.day.replace(/^(il|la) /, "")}: ${hours.text}` : "Orari di apertura non indicati";
  if (!row.weeklyHours) return `<p class="giro-line">${today}</p>`;
  const dow = new Date((date || toISODate()) + "T12:00:00").getDay(), groups = [];
  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    const day = row.weeklyHours[d] || row.weeklyHours[String(d)] || {}, text = day.closed ? "chiuso" : hoursText(day) || "non indicato";
    if (groups.at(-1)?.text === text) groups.at(-1).days.push(d); else groups.push({ text, days: [d] });
  }
  return `<details class="giro-hours"><summary class="giro-line"><span>${today}</span>${I.chevron(14)}</summary><dl>${groups.map(({ days, text }) =>
    `<div${days.includes(dow) ? ' class="on"' : ""}><dt>${DAYS_IT[days[0]]}${days.length > 1 ? `–${DAYS_IT[days.at(-1)]}` : ""}</dt><dd>${text}</dd></div>`).join("")}</dl></details>`;
}

// Che cosa si fa in una tappa e fino a che ora
function workText(result, row) {
  const { serviceStartTime: start, serviceEndTime: end } = row, work = durationShort(row.durationMinutes);
  if (row.stopPart === "afternoon") return `Riprendi il lavoro: ${work}, fino alle ${end}`;
  const wait = hhmmToMins(start) - hhmmToMins(row.arrivalTime);
  const text = row.timeWindowMode === "fixed" && row.timeFrom
    ? (start === row.timeFrom ? `Appuntamento ${start}, fino alle ${end}` : `Appuntamento ${row.timeFrom}, lavoro ${start}–${end}`)
    : wait > 0 ? `Lavoro ${start}–${end} (${work})` : `Lavoro ${work}, fino alle ${end}`;
  return `${wait >= 20 ? `Aspetti ${durationShort(wait)}. ` : ""}${text}${row.stopPart === "morning" ? `, in tutto ${durationShort(totalDurationOf(result.rows, row))}` : ""}`;
}

// Telefoni ed email della tappa. Il numero da solo lo chiama già il pulsante: qui servono i nomi e il secondo.
function contactLinesHtml(result, row) {
  const both = row.phone && row.phone2, preferred = both && (row.phonePreferred === "phone2" ? "phone2" : "phone");
  const phones = ["phone", "phone2"].filter(k => row[k] && (both || row[`${k}Name`])).map(k => `
    <a class="giro-line" href="tel:${escapeHtml(row[k])}">${phoneIcon(row[`${k}Type`])} <span>${escapeHtml([row[k], row[`${k}Name`], k === preferred && "preferito"].filter(Boolean).join(" · "))}</span></a>`);
  const body = buildWhatsAppMessage(result, row);
  const mail = `mailto:${escapeHtml(row.email || "")}?subject=${encodeURIComponent(`Appuntamento ${row.customer} - ${result.scheduledDate || ""} ore ${row.arrivalTime}`)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;
  return `${phones.join("")}<a class="giro-line" href="${mail}">${I.email(15)} <span>${escapeHtml(row.email || "Scrivi un'email")}</span></a>`;
}

const navIconHtml = (point, name) => `<a class="giro-nav" href="${stopNavUrl(point, state.navigatorPref)}" target="_blank" rel="noopener" aria-label="Naviga verso ${escapeHtml(name)}">${I.navigate(20)}</a>`;
const placeName = p => escapeHtml(p?.label || p?.address || p?.fullAddress || "Casa");
const pauseName = row => row.type === "lunch" ? "Pranzo" : "Sosta";
const pausePlace = row => (row.placeAssigned && row.customer) || "";
// Quello che il planner e il meteo segnalano su una tappa (sede chiusa, vento forte…)
const stopWarningsHtml = (row, weather) => warningList(row.warnings).filter(w => w.level !== "info").map(warningHtml).join("")
  + (weather?.warnings || []).filter(w => !/^meteo/i.test(w)).map(w => `<small class="giro-warn">Meteo: ${escapeHtml(w)}</small>`).join("");
// Senza numero i pulsanti si leggono comunque, e toccandoli l'app dice dove aggiungerlo
const callButtonsHtml = (phone, key) => `
  ${phone ? `<a class="ui-btn" href="tel:${escapeHtml(phone.number)}">${I.phone(17)} Chiama</a>` : `<button type="button" class="ui-btn off" data-no-phone>${I.phone(17)} Chiama</button>`}
  <button type="button" class="ui-btn${phone ? "" : " off"}" ${phone ? `data-wa="${escapeHtml(key)}"` : "data-no-phone"}>${I.whatsapp(17)} WhatsApp</button>`;
// `wa.me/?text=` e `tel:` senza numero danno un errore su molti telefoni: meglio dire che cosa manca
const noPhoneToast = () => showToast("Nessun numero per questa tappa: aggiungilo al contatto in Archivio");

function giroListHtml(result) { // `result` da asShown
  const g = state.giro, { rows, legs, finalLeg, summary, scheduledDate: date } = result, done = doneOf(result.id);
  const legHtml = ({ minutes, km, there }) => {
    const text = [minutes && durationShort(minutes), km >= 0.05 && kmText(km)].filter(Boolean).join(" · ");
    return text && `<p class="giro-leg">${I.car(14)} ${text}${there ? `, arrivi alle ${there}` : ""}</p>`;
  };

  const pauseHtml = (row, i) => {
    const filled = pausePlace(row);
    const where = filled ? escapeHtml(filled) : state.googleMapsKey ? "Tocca per scegliere dove" : "Tocca per cambiarla";
    return `<div class="giro-pause">
      <button type="button" class="ui-row" data-pause="${i}">
        <span class="giro-time">${escapeHtml(row.serviceStartTime)}</span>
        <span class="ui-row-text"><b>${pauseName(row)}, ${durationShort(row.durationMinutes)}</b><small>${where}</small>${warningList(row.warnings).filter(w => w.level !== "info").map(warningHtml).join("")}</span>
        ${filled ? "" : `<span class="ui-row-end">${I.chevron(18)}</span>`}
      </button>
      ${filled ? navIconHtml(row, filled) : ""}
    </div>`;
  };

  const stopHtml = (row, i) => {
    const key = stopKeyOf(row), again = row.stopPart === "afternoon", open = !again && g.open === key, doneAt = done[key];
    const warnings = warningList(row.warnings), weather = again ? null : weatherOf(result, row);
    const face = `
      <span class="giro-time">${escapeHtml(again ? row.serviceStartTime : row.arrivalTime)}</span>
      <span class="ui-row-text">
        <b>${row.stopNumber}. ${escapeHtml(row.customer)}</b>
        <span>${row.location ? escapeHtml(row.location) : `<i class="archive-missing">sede non indicata</i>`}</span>
        <small>${escapeHtml(workText(result, row))}</small>
        ${stopWarningsHtml(row, weather)}
        ${doneAt && !again ? `<small class="giro-done">${I.check(15)} Fatta alle ${escapeHtml(doneAt)}</small>` : ""}
        ${g.stops[key] && !again ? `<small class="giro-edited">Modificata, da ricalcolare</small>` : ""}
      </span>`;
    // Il seguito di una tappa divisa dal pranzo o dalla chiusura: si è già lì, i comandi sono nella prima parte.
    if (again) return `<article class="ui-card giro-stop"><div class="giro-face"><div class="ui-row">${face}</div>${legs[i].minutes ? navIconHtml(row, row.customer) : ""}</div></article>`;
    return `<article class="ui-card giro-stop${doneAt ? " done" : ""}">
      <div class="giro-face">
        <button type="button" class="ui-row" data-open-stop="${escapeHtml(key)}" aria-expanded="${open}" aria-controls="giro-more-${i}">${face}</button>
        ${navIconHtml(row, row.customer)}
      </div>
      <div class="giro-more" id="giro-more-${i}"${open ? "" : " hidden"}>
        <div>
          <p>${escapeHtml(row.address || row.fullAddress || "")}</p>
          ${weatherHtml(weather)}
          ${siteHoursHtml(row, date)}
          ${warnings.filter(w => w.level === "info").map(warningHtml).join("")}
        </div>
        ${row.notes ? `<p class="giro-note">${escapeHtml(row.notes)}</p>` : ""}
        <div>${contactLinesHtml(result, row)}</div>
        <div class="giro-acts">
          ${callButtonsHtml(preferredPhone(row), key)}
          <button type="button" class="ui-btn" data-edit-stop="${escapeHtml(key)}">${I.edit(16)} Modifica</button>
        </div>
        ${date === toISODate() ? `<button type="button" class="ui-link" data-done="${escapeHtml(key)}">${doneAt ? "Rimettila da fare" : `${I.check(16)} Segna come fatta`}</button>` : ""}
      </div>
    </article>`;
  };

  const late = result.maxReturnTime ? hhmmToMins(finalLeg.arrivalTime) - hhmmToMins(result.maxReturnTime) : 0;
  const shown = new Set(rows.flatMap(r => warningList(r.warnings).map(w => w.msg)));
  const others = warningList(summary.warnings).filter(w => !shown.has(w.msg) && !(late > 0 && /^rientro alle/.test(w.msg)));
  return `
    ${giroNoticesHtml(result)}
    <div class="giro-list">
      <p class="giro-end"><span class="giro-time">${escapeHtml(summary.dayStart)}</span><b>Parti da ${placeName(result.start)}</b></p>
      ${rows.length ? rows.map((row, i) => legHtml(legs[i]) + (row.type ? pauseHtml(row, i) : stopHtml(row, i))).join("") + legHtml(legs[rows.length])
        : `<p class="ui-empty">Di questo giro non ci sono gli orari: ricalcolalo per vederli.</p><button type="button" class="ui-btn ui-btn--main" id="giro-refresh">Ricalcola il giro</button>`}
      <p class="giro-end"><span class="giro-time">${escapeHtml(finalLeg.arrivalTime)}</span><b>${placeName(result.end)}</b></p>
      ${late > 0 ? `<p class="giro-late">Rientro ${durationShort(late)} dopo il limite delle ${escapeHtml(result.maxReturnTime)}</p>` : ""}
      ${others.map(w => `<p class="giro-total">${warningHtml(w)}</p>`).join("")}
      <p class="giro-total">Guida ${durationShort(summary.totalDriveMinutes)} · Lavoro ${durationShort(summary.totalWorkMinutes)}${state.showCosts ? ` · Costo ${euro(calcResultCosts(summary).totalCost)}` : ""}</p>
    </div>`;
}

// I nomi che dà l'app ("Trento — 28 dic", "Giorno 3 — lun 28 dic") ripetono il titolo: si mostrano solo
// quelli scritti dall'utente.
const isAutoName = name => /^.+ — ((dom|lun|mar|mer|gio|ven|sab) )?\d{1,2} (gen|feb|mar|apr|mag|giu|lug|ago|set|ott|nov|dic)( \(\d+\))?$/.test(name || "");

// Sopra la linea del tempo: nome, note, tappe da aggiungere, indirizzi cambiati in archivio
function giroNoticesHtml(result) {
  const { added, form } = state.giro, notes = state.result.notesDraft ?? result.notes;
  const moved = [...new Set(result.rows.filter(r => r.addressChangedInArchive).map(r => r.customer || r.location || "una tappa"))].join(", ");
  return `
    ${result.name && !isAutoName(result.name) ? `<h2 class="giro-name">${escapeHtml(result.name)}</h2>` : ""}
    ${notes ? `<button type="button" class="giro-note" id="giro-notes" aria-label="Cambia le note del giro">${escapeHtml(notes)}</button>` : ""}
    ${moved ? `<div class="giro-note ui-group"><p>L'indirizzo di <b>${escapeHtml(moved)}</b> è cambiato in archivio: orari e chilometri sono ancora quelli vecchi.</p>
      <button type="button" class="ui-btn" id="recalc-after-archive-change">${I.refresh(16)} Ricalcola il giro</button></div>` : ""}
    ${added.length ? `<section class="ui-group">
      <h2 class="ui-lab">Da aggiungere al giro</h2>
      <div class="ui-card">
        ${added.map(s => `<button type="button" class="ui-row" data-added="${s.uid}">
          <span class="ui-num">${I.plus(15)}</span>
          <span class="ui-row-text"><b>${nameWithPlace(s.customer, s.location)}</b><small>${stopInfoHtml(s, (form || result).scheduledDate)}</small></span>
          <span class="ui-row-end">${I.chevron(18)}</span></button>`).join("")}
        <button type="button" class="ui-link" id="giro-add-more">${I.plus(15)} Aggiungi un'altra tappa</button>
      </div>
    </section>` : ""}`;
}

function giroMapHtml(result) {
  return `
    ${state.googleMapsKey ? `<div id="route-map" class="giro-map"><p class="ui-none">Carico la mappa…</p></div>` : NO_MAP}
    ${navLinks(result, state.navigatorPref).map(l => `<a class="ui-btn" href="${l.url}" target="_blank" rel="noopener">${I.navigate(17)} ${l.label}</a>`).join("")}`;
}
const NO_MAP = `<p class="ui-empty">La mappa non è disponibile: controlla la connessione e riprova.</p>`;

// ── cambiare l'ordine ──

const orderKey = row => row.type === "lunch" ? "lunch" : stopKeyOf(row);
// Voci da riordinare: tappe, pranzo (la sua posizione diventa `lunchBeforeStopUid`) e soste scelte a mano,
// che sono fermate vere.
function orderItems(result) {
  const g = state.giro, items = result.rows.filter(r => r.type ? r.type === "lunch" || r.userPicked : r.stopPart !== "afternoon");
  if (g.order) return g.order.map(key => items.find(r => orderKey(r) === key)).filter(Boolean);
  const first = items.find(r => g.stops[orderKey(r)]?.fixedFirst); // "Falla per prima" appena chiesto
  return first ? [first, ...items.filter(r => r !== first)] : items;
}

function giroOrderHtml(result) {
  const items = orderItems(result);
  let n = 0;
  return `
    <div class="ui-card giro-order">${items.map((row, i) => {
      const name = row.type === "lunch" ? "Pranzo" : row.customer || "Sosta";
      const arrow = (step, word, icon) => `<button type="button" class="ui-ico" data-move="${escapeHtml(orderKey(row))}" data-step="${step}" aria-label="Sposta ${word} ${escapeHtml(name)}"${items[i + step] ? "" : " disabled"}>${icon(18)}</button>`;
      return `<div class="ui-row">
        <span class="ui-num">${row.type === "lunch" ? I.fork(14) : row.type ? I.coffee(14) : ++n}</span>
        <span class="ui-row-text"><b>${escapeHtml(name)}</b><small>${row.type === "lunch" ? durationShort(row.durationMinutes) : row.type ? "Sosta" : escapeHtml(row.location || "sede non indicata")}</small></span>
        ${arrow(-1, "su", I.arrowUp)}${arrow(1, "giù", I.arrowDown)}
      </div>`;
    }).join("")}</div>
    ${state.giro.added.length ? `<p class="ui-hint">Le tappe nuove entrano nel punto migliore: poi potrai spostarle.</p>` : ""}
    <button type="button" class="ui-link" id="giro-best">${I.refresh(16)} Trova l'ordine migliore</button>`;
}

function moveInOrder(key, step) {
  const g = state.giro, result = normalizeSavedRoute(state.result), order = orderItems(result).map(orderKey);
  const i = order.indexOf(key), other = order[i + step];
  if (i < 0 || !other) return;
  order[i] = other; order[i + step] = key;
  if (key === "lunch" || other === "lunch") g.lunchMoved = true;
  g.order = null;
  if (orderItems(result).map(orderKey).join() !== order.join()) g.order = order; else g.lunchMoved = false; // com'era: niente da applicare
  refreshGiro();
  const sel = dir => `[data-move="${CSS.escape(key)}"][data-step="${dir}"]:not([disabled])`;
  (document.querySelector(sel(step)) || document.querySelector(sel(-step)))?.focus({ preventScroll: true });
}

// ── modifiche in sospeso ──

// Le impostazioni di un giro con gli stessi campi di "Nuovo giro", così i comandi sono gli stessi.
function giroSettings(result) {
  const point = (key, p) => ({ [`${key}Label`]: p?.label || "", [`${key}Address`]: p?.address || p?.fullAddress || "", [`${key}Lat`]: p?.lat ?? null, [`${key}Lng`]: p?.lng ?? null });
  const ends = { ...point("start", result.start), ...point("end", result.end) };
  return {
    ...ends, endSameAsStart: Boolean(ends.startAddress && ends.startAddress === ends.endAddress),
    scheduledDate: result.scheduledDate || "",
    startTime: result.startTime || result.summary.dayStart || "07:00",
    timingMode: result.timingMode || "first_open_minus",
    arrivalLeadMinutes: Number(result.arrivalLeadMinutes ?? 10),
    firstArrivalTime: result.firstArrivalTime || result.firstArrivalRequired || "08:30",
    departureLatest: result.maxReturnTime || "",
    lunchBreak: result.lunchBreak ?? result.rows.some(r => r.type === "lunch"),
    lunchBreakMinutes: Number(result.lunchBreakMinutes || state.settings.lunchBreakMinutes || 45),
    lunchFixedTime: result.lunchFixedTime || "",
    restBreaks: result.restBreaks !== false
  };
}
const giroForm = () => state.giro.form ||= giroSettings(normalizeSavedRoute(state.result));

function settingsChanges(result) {
  const was = giroSettings(result), now = state.giro.form || was, out = {};
  const timing = { depart_at: ["startTime"], arrive_at: ["firstArrivalTime"], first_open_minus: ["arrivalLeadMinutes", "startTime"] }[now.timingMode] || [];
  const lunch = now.lunchBreak ? ["lunchBreakMinutes", "lunchFixedTime"] : [];
  for (const key of ["scheduledDate", "timingMode", ...timing, "departureLatest", "lunchBreak", ...lunch, "restBreaks"]) { // solo i campi che contano con queste scelte
    if (now[key] !== was[key]) out[key] = now[key];
  }
  // Un punto è nuovo se cambia l'indirizzo o se ha coordinate diverse; altrimenti resta quello già noto.
  const field = (key, name) => now[`${key}${name}`];
  const isNew = key => field(key, "Address") !== was[`${key}Address`]
    || (field(key, "Lat") != null && (field(key, "Lat") !== was[`${key}Lat`] || field(key, "Lng") !== was[`${key}Lng`]));
  const point = key => {
    const lat = Number(field(key, "Lat")), lng = Number(field(key, "Lng"));
    return { label: field(key, "Label") || field(key, "Address"), address: field(key, "Address"), ...(lat && lng ? { lat, lng } : {}) };
  };
  if (isNew("start")) out.start = point("start");
  if (now.endSameAsStart) { if (out.start || !was.endSameAsStart) out.end = { sameAsStart: true }; }
  else if (isNew("end")) out.end = point("end");
  // Pranzo tolto, rimesso o a un'ora nuova: è l'ultima scelta, vince sulla posizione data col riordino.
  if ("lunchBreak" in out || out.lunchFixedTime) out.lunchBeforeStopUid = "";
  return out;
}

// Copia di una tappa del giro su cui lavorare, nella forma che usa "Nuovo giro"
function giroStopCopy(key) {
  const stop = rebuildStopsFromResultRows(normalizeSavedRoute(state.result).rows).find(s => s.uid === key);
  // Orario fisso con inizio e fine (giri di prima): è un appuntamento con la sua durata
  return stop && stopWindowState(stop).durationLocked ? { ...stop, timeTo: "" } : stop;
}
const STOP_FIELDS = ["customer", "location", "addressId", "durationMinutes", "timeWindowMode", "timeFrom", "timeTo", "fixedFirst", "ignoreHours", "notes"];

// Tutto ciò che è cambiato e non ancora ricalcolato, nella forma che vuole buildReplanPayload
function pendingChanges() {
  const g = state.giro, result = normalizeSavedRoute(state.result), changes = settingsChanges(result);
  if (Object.keys(g.stops).length) changes.stopEdits = g.stops;
  if (g.added.length) changes.addStops = g.added;
  if (g.order) {
    const items = orderItems(result), next = items[items.findIndex(r => r.type === "lunch") + 1];
    // Ogni tappa porta con sé tutte le sue parti (mattina e pomeriggio)
    changes.rows = items.flatMap(r => r.type === "lunch" ? [r] : result.rows.filter(x => x.type !== "lunch" && stopKeyOf(x) === stopKeyOf(r)));
    changes.userOrder = changes.manualOrder = true;
    changes.leadStopUid = g.added.find(s => s.fixedFirst)?.uid || stopKeyOf(items.find(r => !r.type) || {});
    // Il pranzo non è una tappa: la sua posizione diventa "prima di questa fermata". Spostando solo le
    // tappe resta invece dove lo mette l'orario.
    if (g.lunchMoved) changes.lunchBeforeStopUid = next ? stopKeyOf(next) : "";
  }
  return changes;
}

function pendingWords() {
  const c = pendingChanges(), any = (...keys) => keys.some(k => k in c), edited = Object.values(c.stopEdits || {});
  return [
    any("scheduledDate") && "data",
    any("start", "startTime", "timingMode", "arrivalLeadMinutes", "firstArrivalTime") && "partenza",
    any("end", "departureLatest") && "rientro",
    any("lunchBreak", "lunchBreakMinutes", "lunchFixedTime") && "pranzo",
    any("restBreaks") && "soste",
    any("rows") && "ordine",
    edited.length > 1 ? tappe(edited.length) : edited[0]?.customer,
    c.addStops && `${tappe(c.addStops.length)} in più`
  ].filter(Boolean);
}

// Messaggio a ricalcolo riuscito: per pranzo e soste dice che cosa è successo davvero.
function replanMessage(changes) {
  const keys = Object.keys(changes).filter(k => k !== "lunchBeforeStopUid"), only = keys.length === 1 ? keys[0] : "";
  return next => {
    const lunch = next.rows.find(r => r.type === "lunch");
    if (only === "restBreaks") return !changes.restBreaks ? "Soste automatiche tolte"
      : next.rows.some(r => r.type === "rest") ? "Soste automatiche rimesse" : "Soste automatiche accese: in questo giro non ne servono";
    if (only === "lunchBreak" && !changes.lunchBreak) return "Pausa pranzo tolta";
    if (next.lunchBreak && !lunch && keys.some(k => /^lunch/.test(k))) return "Pranzo non inserito: a quell'ora la giornata è già finita";
    if (only === "lunchBreak" && lunch) return `Pranzo alle ${lunch.serviceStartTime}${lunch.placeAssigned ? `, ${lunch.customer}` : ""}`;
    return "Giro ricalcolato";
  };
}
const applyGiro = () => replanFromResult({}, { done: replanMessage(pendingChanges()) });

// "Annulla" nella barra: cambiando l'ordine lascia stare le altre modifiche
function cancelGiro() {
  const g = state.giro;
  if (g.mode === "order") Object.assign(g, { mode: "list", order: null, lunchMoved: false });
  else state.giro = { ...newGiro(), mode: g.mode, open: g.open };
  refreshGiro();
}

// Toglie una tappa o una pausa e ricalcola subito. Sparisce solo a ricalcolo riuscito, così senza rete il
// giro resta intero; "Annulla" rimette il giro com'era.
async function removeFromGiro(stays, extra, message) {
  const before = buildReplanPayload(state.result), pending = state.giro;
  const rows = normalizeSavedRoute(state.result).rows.filter(stays);
  if (await replanFromResult({ rows, ...extra }, { spinner: "Tolgo dal giro…", done: "" })) {
    showActionToast(message, "Annulla", async () => {
      if (await runReplan(before, { done: "Giro di nuovo com'era" })) { state.giro = pending; refreshGiro(); }
    });
  }
}

// ── pannelli ──

const optHtml = (id, icon, text, sub = "") => `<button type="button" data-do="${id}">${icon}<span class="ui-row-text"><b>${text}</b>${sub ? `<small>${sub}</small>` : ""}</span></button>`;

function openGiroMenu() {
  const result = normalizeSavedRoute(state.result), form = giroForm(), has = type => result.rows.some(r => r.type === type);
  const flip = (id, key, type, icon, text, idle) =>
    switchHtml(id, form[key], `<span class="ui-row-text"><b>${text}</b>${result[key] !== false && form[key] && !has(type) ? `<small>${idle}</small>` : ""}</span>`, icon);
  const sheet = openSheet({ label: "Modifica giro", onClose: refreshGiro, html: `
    ${sheetHeadHtml("Modifica giro", { action: `<button type="button" class="ui-btn ui-btn--main" id="giro-menu-apply">Ricalcola</button>` })}
    <div class="ui-card ui-opts">
      ${optHtml("add", I.plus(18), "Aggiungi una tappa")}
      ${optHtml("order", I.order(18), "Cambia l'ordine")}
      ${optHtml("when", I.clock(18), "Data, partenza e rientro")}
      ${flip("giro-lunch", "lunchBreak", "lunch", I.fork(18), "Pausa pranzo", "In questo giro non serve")}
      ${flip("giro-rests", "restBreaks", "rest", I.coffee(18), "Soste automatiche", "In questo giro non servono")}
    </div>
    <div class="ui-card ui-opts">
      ${optHtml("notes", I.note(18), "Note del giro")}
      ${optHtml("rename", I.edit(18), "Rinomina", escapeHtml(result.name || ""))}
      ${optHtml("copy", I.copy(18), "Duplica")}
      ${optHtml("print", I.print(18), "Stampa o PDF")}
      ${optHtml("costs", I.euro(18), "Costi del giro")}
      ${optHtml("log", I.list(18), "Copia il log")}
    </div>` });
  const paint = () => { sheet.querySelector("#giro-menu-apply").hidden = !pendingWords().length; };
  const run = {
    add: openAddStopSheet, order: showGiroOrder, when: openSettingsSheet, notes: openNotesSheet, costs: openCostsSheet,
    rename: () => { closeSheet(); renameGiro(); },
    copy: () => { closeSheet(); duplicateGiro(); },
    print: () => { closeSheet(); printRoute(); },
    log: () => { closeSheet(); copyRouteLog(); }
  };
  sheet.addEventListener("click", e => {
    const task = e.target.closest("[data-do]")?.dataset.do, sw = e.target.closest(".ui-switch");
    if (task) run[task]();
    else if (sw) {
      const key = sw.id === "giro-lunch" ? "lunchBreak" : "restBreaks";
      form[key] = !form[key];
      sw.setAttribute("aria-checked", form[key]);
      paint();
    } else if (e.target.closest("#giro-menu-apply")) { closeSheet(); applyGiro(); }
  });
  paint();
}

function showGiroOrder() {
  state.giro.mode = "order";
  closeSheet();
  refreshGiro();
  setScroll(0);
}

// "Data, partenza e rientro": gli stessi comandi di "Nuovo giro", su una copia
function openSettingsSheet() {
  const r = giroForm();
  const sheet = openSheet({ label: "Data, partenza e rientro", onClose: refreshGiro, html: `
    ${sheetHeadHtml("Data, partenza e rientro")}
    ${dayPickerHtml(r.scheduledDate)}
    <div class="ui-card ui-options"></div>
    <button type="button" class="ui-btn ui-btn--main" id="giro-settings-apply">Ricalcola il giro</button>` });
  const box = sheet.querySelector(".ui-options"), draw = () => { box.innerHTML = routeOptionsHtml(r, { oneDay: true }); };
  bindSteppers(sheet, key => optionValue(r, key), (key, value) => { r[key] = value; });
  bindDays(sheet, () => r.scheduledDate, date => { r.scheduledDate = date; });
  sheet.addEventListener("click", e => {
    if (optionClick(e, r, draw, key => openEndpointSheet(r, key, { back: openSettingsSheet }))) return;
    if (e.target.closest("#giro-settings-apply")) { closeSheet(); applyGiro(); }
  });
  draw();
}

function openAddStopSheet() {
  const finder = createFinder(() => draw());
  const sheet = openSheet({ label: "Aggiungi una tappa", tall: true, onClose: refreshGiro, html: `
    <div class="ui-sheet-top">${sheetHeadHtml("Aggiungi una tappa")}${searchBoxHtml("giro-add-search", "Cerca cliente o indirizzo")}</div>
    <div class="ui-found" id="giro-add-results"></div>` });
  const results = sheet.querySelector("#giro-add-results"), here = [...normalizeSavedRoute(state.result).rows.filter(r => !r.type), ...state.giro.added];
  const draw = () => { results.innerHTML = stopResultsHtml(finder, here); };
  bindSearchBox(sheet, sheet.querySelector("#giro-add-search"), results, text => { finder.type(text); draw(); });
  results.addEventListener("click", e => {
    const found = e.target.closest("[data-find-address], [data-find-place]");
    if (found) addFoundStop(found, here, stop => { closeSheet(); addGiroStop(stop); });
    else if (e.target.closest("[data-find-more]")) { finder.shown += MAX_SUGGESTIONS; draw(); }
    else if (e.target.closest("#rp-manual-stop-toggle")) openManualSheet(finder.text.trim(), addGiroStop);
  });
  draw();
  finder.open();
}
function addGiroStop(stop) {
  Object.assign(state.giro, { mode: "list" }).added.push(stop);
  refreshGiro();
  setScroll(0);
  showActionToast(`Tappa aggiunta: ${stop.customer}`, "Annulla", () => dropAddedStop(stop.uid));
}
function dropAddedStop(uid) {
  state.giro.added = state.giro.added.filter(s => s.uid !== uid);
  refreshGiro();
}

// Scheda di una tappa del giro, o di una appena aggiunta: "Ricalcola il giro" applica, la X la lascia da applicare.
function openGiroStop(key) {
  const g = state.giro, fresh = g.added.find(s => s.uid === key), stop = fresh || g.stops[key] || giroStopCopy(key);
  if (!stop) return;
  openStopSheet(stop, {
    date: (g.form || state.result).scheduledDate,
    onlyFirst: () => {
      for (const s of [...Object.values(g.stops), ...g.added]) if (s !== stop) s.fixedFirst = false;
    },
    remove: () => fresh ? dropAddedStop(key) : removeFromGiro(r => r.type === "lunch" || stopKeyOf(r) !== key, {}, `${stop.customer} tolta dal giro`),
    closed: () => {
      if (!fresh) {
        const was = giroStopCopy(key);
        if (STOP_FIELDS.every(f => (stop[f] ?? "") === (was[f] ?? ""))) delete g.stops[key]; else g.stops[key] = stop;
      }
      refreshGiro();
    },
    apply: applyGiro, applyLabel: "Ricalcola il giro"
  });
}

// Pranzo o sosta: dove, quando, in che punto del giro
function openPauseSheet(i) {
  const result = normalizeSavedRoute(state.result), row = result.rows[i];
  if (!row?.type) return;
  const lunch = row.type === "lunch", filled = row.placeAssigned && row.customer, auto = !lunch && !row.userPicked, form = giroForm();
  const sheet = openSheet({ label: lunch ? "Pranzo" : "Sosta", onClose: refreshGiro, html: `
    <div class="ui-sheet-head">
      <div><h2>${lunch ? "Pranzo" : "Sosta"}${filled ? `, ${escapeHtml(row.customer)}` : ""}</h2><p>${escapeHtml(row.serviceStartTime)}–${escapeHtml(row.serviceEndTime)}${filled && row.address ? ` · ${escapeHtml(row.address)}` : ""}</p></div>
      <button type="button" class="ui-ico" data-sheet-close aria-label="Chiudi">${I.close(18)}</button>
    </div>
    <div class="ui-card ui-opts">
      ${filled ? `<a href="${stopNavUrl(row, state.navigatorPref)}" target="_blank" rel="noopener">${I.navigate(18)}<span class="ui-row-text"><b>Naviga</b></span></a>` : ""}
      ${state.googleMapsKey ? optHtml("place", I.map(18), filled ? "Cambia posto sulla mappa" : "Scegli dove sulla mappa") : ""}
      ${auto ? "" : optHtml("order", I.order(18), `Sposta${lunch ? "lo" : "la"} nell'ordine`)}
    </div>
    ${lunch ? `<div class="ui-group" id="pause-lunch"></div>` : ""}
    ${auto ? `<p class="ui-hint">Le soste le mette l'app. Togliendone una si spengono in tutto il giro: si riaccendono da “Modifica giro”.</p>` : ""}
    <div class="ui-pair">
      <button type="button" class="ui-btn ui-btn--del" id="pause-remove">${I.trash(17)} ${auto ? "Togli le soste" : "Togli"}</button>
      ${lunch ? `<button type="button" class="ui-btn ui-btn--main" id="pause-apply">Ricalcola il giro</button>` : `<button type="button" class="ui-btn ui-btn--main" data-sheet-close>Fatto</button>`}
    </div>` });
  const box = sheet.querySelector("#pause-lunch"), draw = () => { if (box) box.innerHTML = lunchOptionsHtml(form); };
  bindSteppers(sheet, key => form[key], (key, value) => { form[key] = value; });
  sheet.addEventListener("click", e => {
    const task = e.target.closest("[data-do]")?.dataset.do;
    if (task === "place") { closeSheet(); openBreakPicker(i); }
    else if (task === "order") showGiroOrder();
    else if (e.target.closest("#pause-apply")) { closeSheet(); applyGiro(); }
    else if (e.target.closest("#pause-remove")) {
      closeSheet();
      if (lunch) removeFromGiro(r => r.type !== "lunch", { lunchBreak: false, lunchBeforeStopUid: "" }, "Pausa pranzo tolta");
      // Una sosta automatica tornerebbe al ricalcolo: si spengono per questo giro (quelle scelte a mano restano).
      else if (auto) removeFromGiro(() => true, { restBreaks: false }, "Soste automatiche tolte da questo giro");
      else removeFromGiro(r => r.type !== "rest" || stopKeyOf(r) !== stopKeyOf(row), {}, "Sosta tolta");
    } else optionClick(e, form, draw);
  });
  draw();
}

function openNotesSheet() {
  const route = state.result;
  const sheet = openSheet({ label: "Note del giro", html: `
    ${sheetHeadHtml("Note del giro")}
    <label class="ui-field"><textarea rows="6" id="giro-notes-text" aria-label="Note del giro" placeholder="Es. ritirare le chiavi in ufficio">${escapeHtml(route.notesDraft ?? route.notes ?? "")}</textarea></label>
    <button type="button" class="ui-btn ui-btn--main" data-sheet-close>Fatto</button>`,
    onClose: () => {
      refreshGiro();
      saveRouteNotes().then(saved => { if (saved) showToast("Note salvate"); }).catch(err => showToast(err.message));
    } });
  sheet.addEventListener("input", e => { route.notesDraft = e.target.value; });
}

// Costi con le tariffe delle impostazioni, modificabili solo per questo giro
function openCostsSheet() {
  const { summary } = normalizeSavedRoute(state.result);
  const rates = () => state.resultCostRates ||= defaultCostRates();
  const sheet = openSheet({ label: "Costi del giro", onClose: refreshGiro, html: `${sheetHeadHtml("Costi del giro")}<dl class="ui-card giro-costs"></dl><div class="ui-group" id="giro-rates"></div>
    <div class="ui-card ui-switches">${switchHtml("giro-show-costs", state.showCosts, "Mostra il costo nel giro e nella stampa")}</div>` });
  const money = (attr, label, value) => `<label class="ui-field">${label}<input type="number" inputmode="decimal" min="0" step="any" ${attr} value="${escapeHtml(value)}" /></label>`;
  const total = () => {
    const c = calcResultCosts(summary), men = c.nOps > 1 ? `${c.nOps} operatori × ` : "";
    sheet.querySelector(".giro-costs").innerHTML = [
      [`Strada <small>${kmText(summary.totalKm)}</small>`, c.costKm], [`Guida <small>${men}${durationShort(summary.totalDriveMinutes)}</small>`, c.costDrive],
      [`Lavoro <small>${men}${durationShort(summary.totalWorkMinutes)}</small>`, c.costWork], ["Totale", c.totalCost]
    ].map(([name, value]) => `<div><dt>${name}</dt><dd>${euro(value)}</dd></div>`).join("");
  };
  const draw = () => {
    const r = rates(), ops = r.operators;
    sheet.querySelector("#giro-rates").innerHTML = `
      <div class="ui-pair">${money('data-rate="kmRate"', "€ al chilometro", r.kmRate)}${money('data-rate="driveHourRate"', "€ l'ora di guida", r.driveHourRate)}</div>
      ${ops.map((op, i) => `<div class="giro-operator">${money(`data-operator="${i}"`, ops.length > 1 ? `Operatore ${i + 1}, € l'ora di lavoro` : "€ l'ora di lavoro", op.workHourRate)}
        ${ops.length > 1 ? `<button type="button" class="ui-ico" data-drop-operator="${i}" aria-label="Togli l'operatore ${i + 1}">${I.trash(17)}</button>` : ""}</div>`).join("")}
      ${ops.length < 8 ? `<button type="button" class="ui-link ui-link--left" id="giro-add-operator">${I.plus(15)} Aggiungi un operatore</button>` : ""}`;
    total();
  };
  sheet.addEventListener("input", e => {
    const { rate, operator } = e.target.dataset, value = Number(e.target.value);
    if (e.target.value === "" || !(value >= 0)) return; // campo vuoto mentre si scrive: resta la tariffa di prima
    if (rate) rates()[rate] = value;
    else if (operator) rates().operators[operator].workHourRate = value;
    total();
  });
  sheet.addEventListener("click", e => {
    const drop = e.target.closest("[data-drop-operator]"), ops = rates().operators;
    if (drop) { ops.splice(Number(drop.dataset.dropOperator), 1); draw(); }
    else if (e.target.closest("#giro-add-operator")) { ops.push({ ...ops.at(-1) }); draw(); }
    else if (e.target.closest("#giro-show-costs")) {
      state.showCosts = !state.showCosts;
      e.target.closest("#giro-show-costs").setAttribute("aria-checked", state.showCosts);
    }
  });
  draw();
}

async function renameGiro() {
  const route = state.result, name = window.prompt("Nuovo nome giro:", route.name || "")?.trim();
  if (!name || name === route.name) return;
  try {
    await api(`/api/routes/${route.id}`, { method: "PUT", body: JSON.stringify({ name }) });
    route.name = name;
    refreshSavedRoutesInBackground();
    refreshGiro();
    showToast("Nome cambiato");
  } catch (err) { showToast(err.message); }
}

// Copia un giro salvato e risponde con la copia
async function duplicateRoute(id) {
  const raw = await api(`/api/routes/${id}`);
  const { id: _id, ...rest } = _routeRecordToFlat(raw);
  const copy = await api("/api/routes", { method: "POST", body: JSON.stringify({ ...rest, name: `${raw.name || "Giro"} (copia)` }) });
  await refreshSavedRoutes();
  return copy;
}
async function duplicateGiro() {
  try {
    const copy = await duplicateRoute(state.result.id);
    showActionToast("Giro duplicato", "Apri la copia", () => openSavedRoute(copy.id));
  } catch (err) { showToast(err.message); }
}

function copyRouteLog() {
  const log = state.result?.debugLog;
  if (!log?.length) { showToast("Ricalcola il giro per generare il log"); return; }
  navigator.clipboard.writeText(log.join("\n")).then(() => showToast("Log copiato negli appunti")).catch(() => showToast("Errore copia log"));
}

function sendWhatsApp(key, route = normalizeSavedRoute(state.result)) {
  const result = asShown(route), row = result.rows.find(r => !r.type && stopKeyOf(r) === key);
  const number = formatPhoneForWhatsApp(preferredPhone(row)?.number || ""), msg = buildWhatsAppMessage(result, row);
  if (number) window.open(`https://wa.me/${number}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`, "_blank", "noopener");
}

// ── la schermata ──

// Apre o chiude la scheda di una tappa, una alla volta. Se sopra se n'è chiusa un'altra, la riga toccata
// resta sotto il dito.
function toggleGiroStop(btn) {
  const g = state.giro, key = btn.dataset.openStop, top = btn.getBoundingClientRect().top;
  g.open = g.open === key ? null : key;
  document.querySelectorAll("#giro-view [data-open-stop]").forEach(b => {
    b.setAttribute("aria-expanded", b.dataset.openStop === g.open);
    document.getElementById(b.getAttribute("aria-controls")).hidden = b.dataset.openStop !== g.open;
  });
  setScroll(getScroll() + btn.getBoundingClientRect().top - top);
  if (g.open) btn.closest("article").scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function onGiroClick(e) {
  const hit = selector => e.target.closest(selector), view = hit("[data-giro-view]"), move = hit("[data-move]");
  if (view) { state.giro.mode = view.dataset.giroView; refreshGiro(); }
  else if (hit("[data-open-stop]")) toggleGiroStop(hit("[data-open-stop]"));
  else if (hit("[data-pause]")) openPauseSheet(Number(hit("[data-pause]").dataset.pause));
  else if (hit("[data-edit-stop]")) openGiroStop(hit("[data-edit-stop]").dataset.editStop);
  else if (hit("[data-added]")) openGiroStop(hit("[data-added]").dataset.added);
  else if (hit("[data-wa]")) sendWhatsApp(hit("[data-wa]").dataset.wa);
  else if (hit("[data-no-phone]")) noPhoneToast();
  else if (hit("[data-done]")) { const key = hit("[data-done]").dataset.done; setStopDone(normalizeSavedRoute(state.result), key, !doneOf(state.result.id)[key]); }
  else if (move) moveInOrder(move.dataset.move, Number(move.dataset.step));
  else if (hit("#giro-edit")) openGiroMenu();
  else if (hit("#giro-notes")) openNotesSheet();
  else if (hit("#giro-add-more")) openAddStopSheet();
  // L'ordine e il posto del pranzo tornano a deciderli i calcoli
  else if (hit("#giro-best")) replanFromResult({ rows: normalizeSavedRoute(state.result).rows, manualOrder: false, userOrder: false, leadStopUid: "", lunchBeforeStopUid: "" }, { done: "Ordine migliore trovato" });
  else if (hit("#recalc-after-archive-change, #giro-refresh, #giro-apply")) applyGiro();
  else if (hit("#giro-cancel")) cancelGiro();
}

// Ridisegna un pezzo di schermata tenendo il fuoco sullo stesso pulsante
function redraw(view, html) {
  const active = view.contains(document.activeElement) ? document.activeElement : null;
  const again = active && [...active.attributes].filter(a => a.name === "id" || a.name.startsWith("data-")).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join("");
  view.innerHTML = html;
  if (again) view.querySelector(again)?.focus({ preventScroll: true });
}

// Ridisegna la parte che cambia: elenco, mappa o ordine, più la barra delle modifiche in sospeso
function refreshGiro() {
  const root = document.getElementById("giro"), g = state.giro;
  if (!root) return;
  const result = normalizeSavedRoute(state.result), ordering = g.mode === "order", words = pendingWords(), bar = root.querySelector("#giro-bar");
  root.querySelector(".giro-top").hidden = ordering;
  root.querySelectorAll("[data-giro-view]").forEach(b => b.setAttribute("aria-pressed", b.dataset.giroView === g.mode));
  redraw(root.querySelector("#giro-view"), ordering ? giroOrderHtml(result) : g.mode === "map" ? giroMapHtml(result) : giroListHtml(asShown(result)));
  if (g.mode === "map") mountRouteMap(result);
  bar.hidden = !ordering && !words.length;
  document.body.classList.toggle("ui-has-bar", !bar.hidden);
  bar.querySelector("p").textContent = words.length ? `Modifiche da applicare: ${words.join(", ")}` : "Sposta le tappe con le frecce";
  bar.querySelector("#giro-apply").disabled = !words.length;
}

function renderResult() {
  app.innerHTML = `
    <section class="ui giro" id="giro">
      <div class="giro-top">
        ${segHtml("data-giro-view", "Come vedere il giro", [["list", "Elenco"], ["map", "Mappa"]], state.giro.mode)}
        <button type="button" class="ui-btn" id="giro-edit">${I.edit(16)} Modifica giro</button>
      </div>
      <div class="ui-group" id="giro-view"></div>
      <div class="ui-bar" id="giro-bar" hidden>
        <p></p>
        <div class="ui-pair"><button type="button" class="ui-btn" id="giro-cancel">Annulla</button><button type="button" class="ui-btn ui-btn--main" id="giro-apply">Ricalcola</button></div>
      </div>
    </section>`;
  document.getElementById("giro").addEventListener("click", onGiroClick);
  refreshGiro();
}

function renderResultMultiDay() {
  const res = state.resultMultiDay;
  if (!res || !Array.isArray(res.days)) {
    app.innerHTML = `<section class="panel"><h2>Più giorni</h2><div class="empty">Nessuna pianificazione multi-giorno.</div></section>`;
    return;
  }
  if (!state.mdEdit) initMdEdit(res);
  const edit = state.mdEdit;
  const dirty = !!state.mdDirty;
  const s = res.summary || {};
  const baseDate = res.baseDate || res.days[0]?.scheduledDate || "";
  const totalStops = edit.reduce((n, d) => n + d.length, 0);
  const fmtDate = (iso) => { try { return new Date(iso + "T12:00:00").toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short" }); } catch { return iso || ""; } };
  const grip = _svg('<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>', 16);

  const daysHtml = edit.map((dayStops, i) => {
    const planned = (!dirty && res.days[i]) ? (res.days[i].plan?.summary || {}) : null;
    const overBudget = !dirty && res.days[i]?.overBudget;
    // Tappe che il planner reale ha servito FUORI DALL'ORARIO DI APERTURA in quella data. Il dato
    // c'era già (`days[].lateStops`) ma non veniva mostrato da nessuna parte: finiva solo nel log
    // della Diagnostica. È l'informazione più importante della giornata — trovare la saracinesca
    // abbassata è peggio di una giornata in più — e dipende dal GIORNO DELLA SETTIMANA, che cambia
    // quando il piano guadagna o perde una giornata.
    const lateStops = (!dirty && res.days[i]?.lateStops) || [];
    const date = fmtDate((!dirty && res.days[i]?.scheduledDate) || mdAddDaysISO(baseDate, i));
    const rowsHtml = dayStops.map((st, j) => `
        <div class="row md-stop-row" data-md-row="${i}:${j}" style="gap:6px;align-items:center;padding:5px 0;border-top:1px solid var(--line);">
          <span class="md-grip" data-md-handle="${i}:${j}" style="touch-action:none;cursor:grab;color:var(--muted);flex-shrink:0;display:flex;">${grip}</span>
          ${st._time && !dirty ? `<span class="stop-meta" style="min-width:44px;font-variant-numeric:tabular-nums;">${escapeHtml(st._time)}</span>` : ""}
          <span style="flex:1;min-width:0;">${escapeHtml(st.customer || "")}${st.location ? ` <span class="stop-meta">— ${escapeHtml(st.location)}</span>` : ""}</span>
          <button type="button" class="btn icon-btn" data-md-up="${i}:${j}" title="Su">${I.arrowUp(13)}</button>
          <button type="button" class="btn icon-btn" data-md-down="${i}:${j}" title="Giù">${I.arrowDown(13)}</button>
        </div>`).join("");
    return `
      <article class="card" data-md-day="${i}" style="padding:12px;">
        <div class="row" style="justify-content:space-between;align-items:center;gap:8px;">
          <div class="row" style="gap:8px;align-items:center;">
            <span class="badge" style="font-weight:700;">Giorno ${i + 1}</span>
            <span class="stop-meta" style="text-transform:capitalize;">${escapeHtml(date)}</span>
          </div>
          <span class="stop-meta">${planned ? `${escapeHtml(planned.dayStart || "")}–${escapeHtml(planned.dayEnd || "")}` : "da ricalcolare"}</span>
        </div>
        <div class="stop-meta" style="margin:6px 0 2px;">${dayStops.length} tappe${planned ? ` · ${Number(planned.totalKm || 0).toFixed(1)} km · ${minutesLabel(planned.totalDriveMinutes)} guida` : ""}${overBudget ? ` · <span class="badge badge-warn">oltre l'orario</span>` : ""}</div>
        ${lateStops.length ? `<div class="stop-meta" style="margin:2px 0 4px;"><span class="badge badge-error">chiuso</span> ${escapeHtml(lateStops.join(", "))} — in questa data la sede risulta chiusa: sposta la tappa in un'altra giornata</div>` : ""}
        <div style="margin-top:2px;">${rowsHtml}</div>
      </article>`;
  }).join("");

  const unassigned = s.unassignedNoCoords || [];
  app.innerHTML = `
    <section>
      <div class="section-head" style="margin-bottom:10px;justify-content:space-between;align-items:flex-start;gap:8px;">
        <div>
          <h2 style="margin:0;">Pianificazione su ${edit.length} giorni</h2>
          <div class="stop-meta" style="margin-top:4px;">${totalStops} tappe · finestra ${escapeHtml(s.window || "")} · rientro a casa ogni sera</div>
        </div>
        <div class="row" style="gap:6px;flex-shrink:0;flex-wrap:wrap;justify-content:flex-end;">
          ${state.mdStops && state.mdStops.length ? `<button type="button" class="btn" id="md-save" title="Salva queste tappe per ricalcolarle in futuro">${I.save ? I.save(14) : ""} Salva giro</button>` : ""}
          ${!dirty && res.days.some(d => d.plan) ? `<button type="button" class="btn primary" id="md-create-routes" title="Crea un giro navigabile per ogni giornata, in una cartella dedicata">${I.navigate(14)} Crea i giri</button>` : ""}
        </div>
      </div>
      ${dirty
        ? `<div class="card" style="padding:10px;border-color:var(--primary);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
             <span class="stop-meta">Hai riorganizzato le tappe. Premi Ricalcola per aggiornare orari, km e ordine.</span>
             <button type="button" class="btn primary" id="md-recalc">${I.refresh(14)} Ricalcola giornate</button>
           </div>`
        : `<div class="summary-grid">
             <div class="metric"><div class="metric-label">Giornate</div><div class="metric-value">${edit.length}</div></div>
             <div class="metric"><div class="metric-label">Km totali</div><div class="metric-value">${Number(s.totalKm || 0).toFixed(1)}</div></div>
             <div class="metric"><div class="metric-label">Ore guida</div><div class="metric-value">${minutesLabel(s.totalDriveMinutes)}</div></div>
             <div class="metric"><div class="metric-label">Ore lavoro</div><div class="metric-value">${minutesLabel(s.totalWorkMinutes)}</div></div>
           </div>`}
      ${unassigned.length ? `<div class="badge badge-warn" style="display:block;margin:10px 0;padding:8px;">${unassigned.length} tappe senza indirizzo valido, non pianificate: ${escapeHtml(unassigned.join(", "))}</div>` : ""}
      <p class="stop-meta" style="margin:10px 0 6px;">Tieni premuta una tappa (o trascina subito dalla maniglia) per spostarla tra le giornate; le frecce fanno le regolazioni fini. Oltre l'ultima giornata si crea un nuovo giorno.</p>
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${daysHtml}
      </div>
      ${(res.debug && res.debug.length) ? `
      <details class="panel-details" style="margin-top:14px;">
        <summary>Diagnostica
          <button type="button" class="btn" id="copy-md-debug-btn" title="Copia diagnostica" style="margin-left:8px;">${I.copy(14)} Copia</button>
        </summary>
        <pre style="white-space:pre-wrap;font-size:0.72rem;line-height:1.45;margin:8px 0 0;color:var(--muted);">${escapeHtml(res.debug.join("\n"))}</pre>
      </details>` : ""}
    </section>`;
}

// Scheda break (pausa pranzo / sosta) nella vista risultato. Le due varianti
// differiscono solo per icona, classi ed etichette: un'unica funzione le genera.
// ── cost calculation (client-side, uses per-route rates) ─────────────────────

function defaultCostRates() {
  return {
    kmRate: state.settings.kmRate ?? 0.65,
    driveHourRate: state.settings.driveHourRate ?? 22,
    operators: [{ workHourRate: state.settings.workHourRate ?? 22 }]
  };
}

function calcResultCosts(summary) {
  const rates = state.resultCostRates || defaultCostRates();
  const operators = Array.isArray(rates.operators) && rates.operators.length > 0
    ? rates.operators
    : [{ workHourRate: rates.workHourRate ?? state.settings.workHourRate ?? 22 }];
  const nOps = operators.length;
  const costKm = summary.totalKm * (rates.kmRate ?? 0.65);
  const costDrive = (summary.totalDriveMinutes / 60) * (rates.driveHourRate ?? 22) * nOps;
  const workRateSum = operators.reduce((s, op) => s + (op.workHourRate ?? 22), 0);
  const costWork = (summary.totalWorkMinutes / 60) * workRateSum;
  const totalCost = costKm + costDrive + costWork;
  return { costKm, costDrive, costWork, totalCost, nOps };
}

// ── print / PDF export ────────────────────────────────────────────────────────

function _buildPrintDoc(withPhones, withCosts, result, routeName, date, costOverride = null) {
  const { rows, finalLeg, summary } = result;

  const _esc = s => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const _mins = v => { const n=Number(v||0),h=Math.floor(n/60),m=n%60; return !h?m+" min":!m?h+" h":h+" h "+m+" min"; };
  const _eur = v => new Intl.NumberFormat("it-IT",{style:"currency",currency:"EUR"}).format(Number(v||0));

  const stopRows = rows.map(row => {
    if (row.type === "lunch") {
      const name = row.customer && row.customer !== "Pausa pranzo" ? row.customer : "Pausa pranzo";
      const extra = withPhones ? "<td></td>" : "";
      return `<tr class="brk"><td>🍽</td><td colspan="2"><span class="n">${_esc(name)}${row.location ? " — " + _esc(row.location) : ""}</span></td>${extra}<td class="num">${_esc(row.serviceStartTime)}–${_esc(row.serviceEndTime)}</td><td>${_mins(row.durationMinutes)}</td><td></td><td></td></tr>`;
    }
    if (row.type === "rest") {
      const extra = withPhones ? "<td></td>" : "";
      return `<tr class="brk"><td>☕</td><td colspan="2"><span class="n">${_esc(row.customer || "Sosta")}${row.location ? " — " + _esc(row.location) : ""}</span></td>${extra}<td class="num">${_esc(row.serviceStartTime)}–${_esc(row.serviceEndTime)}</td><td>${_mins(row.durationMinutes)}</td><td></td><td></td></tr>`;
    }
    const phoneLines = [];
    if (row.phone) phoneLines.push(_esc(row.phone) + (row.phoneName ? '<br><span class="ph">'+_esc(row.phoneName)+"</span>" : ""));
    if (row.phone2) phoneLines.push(_esc(row.phone2) + (row.phone2Name ? '<br><span class="ph">'+_esc(row.phone2Name)+"</span>" : ""));
    const phoneCell = withPhones ? "<td>" + (phoneLines.join("<br>") || "—") + "</td>" : "";
    const sub = [row.activity, !row.activity && row.location ? row.location : null].filter(Boolean).map(_esc).join(" · ");
    const wx = (result.weather || []).find(x => Number(x.stopNumber) === Number(row.stopNumber));
    const wxStr = wx && wx.temperatureC != null ? `${Math.round(wx.temperatureC)}°C${wx.description ? " · " + _esc(wx.description) : ""}` : "";
    const nameCell = `<td colspan="2"><div class="n">${_esc(row.customer||"")}</div>${sub?`<div class="s">${sub}</div>`:""}<div class="s2">${_esc(row.address||"")}${wxStr?` <span class="wx">${wxStr}</span>`:""}</div></td>`;
    return `<tr><td>${_esc(row.stopNumber)}</td>${nameCell}${phoneCell}<td class="num">${_esc(row.arrivalTime)}–${_esc(row.serviceEndTime)}</td><td>${_mins(row.durationMinutes)}</td><td class="num">${row.km?Number(row.km).toFixed(1):""}</td><td></td></tr>`;
  }).join("");

  const homeRow = `<tr class="home"><td>↩</td><td colspan="2"><span class="n">${_esc(result.end?.label||"Casa")}</span><div class="s2">${_esc(result.end?.address||result.end?.fullAddress||"")}</div></td>${withPhones?"<td></td>":""}<td class="num">${_esc(finalLeg.arrivalTime)}</td><td></td><td class="num">${Number(finalLeg.km).toFixed(1)}</td><td></td></tr>`;

  const sumDay =
    `<div class="sc"><div class="sl">Orario</div><div class="sv num">${_esc(summary.dayStart)} – ${_esc(summary.dayEnd)}</div></div>` +
    `<div class="sc"><div class="sl">Km totali</div><div class="sv num">${summary.totalKm.toFixed(1)} km</div></div>` +
    `<div class="sc"><div class="sl">Ore guida</div><div class="sv num">${_mins(summary.totalDriveMinutes)}</div></div>` +
    `<div class="sc"><div class="sl">Ore lavoro</div><div class="sv num">${_mins(summary.totalWorkMinutes)}</div></div>`;
  const _costs = withCosts ? (costOverride || { costKm: summary.costKm, costDrive: summary.costDrive, costWork: summary.costWork, totalCost: summary.totalCost }) : null;
  const sumCost = _costs
    ? `<div class="sc"><div class="sl">Costo km</div><div class="sv num">${_eur(_costs.costKm)}</div></div>` +
      `<div class="sc"><div class="sl">Costo guida</div><div class="sv num">${_eur(_costs.costDrive)}</div></div>` +
      `<div class="sc"><div class="sl">Costo lavoro</div><div class="sv num">${_eur(_costs.costWork)}</div></div>` +
      `<div class="sc"><div class="sl">Totale giornata</div><div class="sv sv-total num">${_eur(_costs.totalCost)}</div></div>`
    : "";
  const summaryHtml =
    `<div class="summary"><div class="ss"><div class="stitle">Giornata</div><div class="sg">${sumDay}</div></div>` +
    (withCosts ? `<div class="ss"><div class="stitle">Costi</div><div class="sg">${sumCost}</div></div>` : "") +
    `</div>`;

  const phoneHeader = withPhones ? "<th>Telefono</th>" : "";
  // Departure + weather info bar
  const startLabel = _esc(result.start?.label || result.startLabel || "");
  const startAddr  = _esc(result.start?.address || result.start?.fullAddress || result.startAddress || "");
  const depTime    = _esc(summary.dayStart || "");
  const infoBar =
    `<div class="ib">` +
    (startLabel || startAddr ? `<div class="ib-item"><span class="ib-lbl">Partenza</span><span class="ib-val">${startLabel}${startAddr && startLabel ? " — " : ""}${startAddr}</span></div>` : "") +
    (depTime ? `<div class="ib-item"><span class="ib-lbl">Orario</span><span class="ib-val">${depTime}</span></div>` : "") +
    `</div>`;

  const now = new Date().toLocaleDateString("it-IT",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});

  const css = [
    "*{box-sizing:border-box;margin:0;padding:0}",
    "body{font-family:-apple-system,'Helvetica Neue',Arial,sans-serif;font-size:10.5pt;color:#1a1a2e;background:#fff;padding:28px 32px}",
    ".dh{margin-bottom:12px;padding-bottom:14px;border-bottom:2px solid #1a1a2e}",
    ".dt{font-size:17pt;font-weight:700;letter-spacing:-.01em}",
    ".ds{font-size:10pt;color:#555;margin-top:3px}",
    ".ib{display:flex;flex-wrap:wrap;gap:0;border:1px solid #e0e0e0;border-radius:4px;overflow:hidden;margin-bottom:18px;font-size:9.5pt}",
    ".ib-item{display:flex;align-items:baseline;gap:8px;padding:7px 14px;border-right:1px solid #e0e0e0;flex:1;min-width:160px}",
    ".ib-item:last-child{border-right:none}",
    ".ib-lbl{font-size:8pt;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#888;white-space:nowrap}",
    ".ib-val{font-size:9.5pt;color:#1a1a2e;font-weight:500}",
    "table{width:100%;border-collapse:collapse;margin-bottom:20px;font-size:10pt}",
    "thead tr{border-bottom:2px solid #1a1a2e}",
    "th{padding:7px 8px;text-align:left;font-size:8.5pt;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#444;white-space:nowrap}",
    "th:first-child{width:26px;text-align:center}th:nth-child(2){width:auto}th:nth-child(3){min-width:80px}",
    "tbody tr{border-bottom:1px solid #e8e8e8}",
    "tbody tr:last-child{border-bottom:2px solid #1a1a2e}",
    "td{padding:8px 8px;vertical-align:top;font-size:10pt;color:#1a1a2e}",
    "td:first-child{text-align:center;color:#999;font-size:9pt;padding-top:10px;width:26px}",
    ".n{font-weight:600;line-height:1.3}.s{font-size:8.5pt;color:#555;margin-top:2px;line-height:1.4}.s2{font-size:8pt;color:#999;margin-top:1px}.ph{font-size:8pt;color:#888}.wx{color:#8899aa;font-size:7.5pt;margin-left:4px}",
    "tr.brk td{background:#fafafa;color:#666;font-size:9.5pt;padding:6px 8px}",
    "tr.home td{background:#f5f7fa;font-weight:600}tr.home td:first-child{color:#999}",
    ".num{font-variant-numeric:tabular-nums}",
    ".summary{margin-top:4px;page-break-inside:avoid}",
    ".ss{margin-bottom:14px}.stitle{font-size:8pt;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#888;margin-bottom:8px;padding-bottom:4px;border-bottom:1px solid #e0e0e0}",
    ".sg{display:grid;grid-template-columns:1fr 1fr;border:1px solid #e0e0e0;border-radius:4px;overflow:hidden}",
    ".sc{padding:9px 12px;border-right:1px solid #e0e0e0;border-bottom:1px solid #e0e0e0}",
    ".sc:nth-child(2n){border-right:none}.sc:nth-last-child(-n+2){border-bottom:none}",
    ".sl{font-size:8pt;color:#888;text-transform:uppercase;letter-spacing:.04em;margin-bottom:2px}",
    ".sv{font-size:11pt;font-weight:700}.sv-total{font-size:13pt;color:#1d4ed8}",
    ".df{margin-top:24px;padding-top:10px;border-top:1px solid #ddd;display:flex;justify-content:space-between;font-size:8pt;color:#aaa}",
    "@media print{body{padding:0}.df{position:fixed;bottom:0;left:32px;right:32px}}",
  ].join("");

  return `<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${_esc(routeName)}${date?" – "+date:""}</title><style>${css}</style></head><body>` +
    `<div class="dh"><div class="dt">${_esc(routeName)}</div>${date?`<div class="ds">${_esc(date)}</div>`:""}</div>` + infoBar +
    `<table><thead><tr><th>#</th><th>Tappa</th><th>&nbsp;</th>${phoneHeader}<th>Orario</th><th>Durata</th><th>Km</th><th>Note</th></tr></thead><tbody>` +
    stopRows + homeRow +
    `</tbody></table>` +
    summaryHtml +
    `<div class="df"><span>organizzatore-percorsi.vercel.app</span><span>${now}</span></div>` +
    `</body></html>`;
}

function printRoute() {
  if (!state.result) return;
  const result = asShown(normalizeSavedRoute(state.result));
  const routeName = result.name || "Percorso";
  const date = result.scheduledDate
    ? new Date(result.scheduledDate).toLocaleDateString("it-IT", { weekday: "long", year: "numeric", month: "long", day: "numeric" })
    : "";

  // Enrich rows with address data now, before opening the window
  const enrichedRows = result.rows.map(row => {
    const addr = state.allAddresses.find(a => String(a.id) === String(row.addressId)) || {};
    return {
      ...row,
      phone:     addr.phone     || row.phone     || "",
      phoneName: addr.phoneName || row.phoneName || "",
      phoneType: addr.phoneType || row.phoneType || "",
      phone2:     addr.phone2     || row.phone2     || "",
      phone2Name: addr.phone2Name || row.phone2Name || "",
      phone2Type: addr.phone2Type || row.phone2Type || "",
      activity:   addr.activity   || row.activity   || "",
    };
  });

  const _r = { ...result, rows: enrichedRows };
  const _costData = state.showCosts ? calcResultCosts(result.summary) : null;
  const variants = {
    "":   _buildPrintDoc(false, false, _r, routeName, date),
    "p":  _buildPrintDoc(true,  false, _r, routeName, date),
    "c":  _buildPrintDoc(false, !!_costData, _r, routeName, date, _costData),
    "pc": _buildPrintDoc(true,  !!_costData, _r, routeName, date, _costData),
  };
  const costsAvailable = !!_costData;
  // Il nome può arrivare da un giro condiviso: nessun "<" deve chiudere lo script della finestra.
  const payload = JSON.stringify({ variants }).replace(/</g, "\\u003c");

  const _dt = document.documentElement.dataset.theme || "night";
  const _isDk = !["day","neon-giorno","luxury-giorno","metallo-giorno","pietra-giorno","foresta-giorno","legno-giorno"].includes(_dt);
  const _bg    = _isDk ? "#0d1117" : "#f0f4f8";
  const _bg2   = _isDk ? "#161d27" : "#ffffff";
  const _text  = _isDk ? "#e2e8f0" : "#1a202c";
  const _muted = _isDk ? "#64748b" : "#64748b";
  const _line  = _isDk ? "#1e293b" : "#e2e8f0";
  const _acc   = "#14b8a6";
  const _accDk = "#0d9488";

  const html = `<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Stampa — ${escapeHtml(routeName)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, "Segoe UI", Arial, sans-serif; background: ${_bg}; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 24px 16px; color: ${_text}; }
  .card { background: ${_bg2}; border-radius: 18px; padding: 28px 28px 24px; max-width: 420px; width: 100%; border: 1px solid ${_line}; box-shadow: 0 8px 32px rgba(0,0,0,${_isDk ? ".4" : ".08"}); }
  .card-header { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
  .card-icon { width: 36px; height: 36px; border-radius: 10px; background: ${_acc}22; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; flex-shrink: 0; }
  h2 { font-size: 1.15rem; font-weight: 700; color: ${_text}; }
  .sub { font-size: .875rem; color: ${_muted}; margin-bottom: 22px; padding-left: 46px; }
  .options { display: flex; flex-direction: column; gap: 0; margin-bottom: 20px; border: 1px solid ${_line}; border-radius: 12px; overflow: hidden; }
  label { display: flex; align-items: flex-start; gap: 14px; font-size: 1rem; cursor: pointer; padding: 14px 16px; background: transparent; border-bottom: 1px solid ${_line}; transition: background .12s; }
  label:last-of-type { border-bottom: none; }
  label:hover { background: ${_acc}11; }
  .check-wrap { padding-top: 2px; flex-shrink: 0; }
  input[type=checkbox] { width: 20px; height: 20px; accent-color: ${_acc}; cursor: pointer; }
  .opt-text { display: flex; flex-direction: column; gap: 3px; }
  .opt-label { font-weight: 600; font-size: .95rem; color: ${_text}; }
  .opt-desc { font-size: .8rem; color: ${_muted}; line-height: 1.4; }
  button { width: 100%; padding: 14px; border: none; border-radius: 12px; font-size: 1rem; font-weight: 700; cursor: pointer; background: ${_acc}; color: #fff; letter-spacing: .01em; transition: background .15s, transform .1s; }
  button:hover { background: ${_accDk}; }
  button:active { transform: scale(.98); }
  @media print { body { background: white; } .card { box-shadow: none; border: none; } }
</style>
</head>
<body>
<div class="card">
  <div class="card-header">
    <div class="card-icon">🖨</div>
    <h2>Opzioni stampa</h2>
  </div>
  <div class="sub">${escapeHtml(routeName)}${date ? " · " + date : ""}</div>
  <div class="options">
    <label>
      <div class="check-wrap"><input type="checkbox" id="opt-phones" checked></div>
      <div class="opt-text">
        <span class="opt-label">Numeri di telefono</span>
        <span class="opt-desc">Aggiunge una colonna con i contatti di ogni tappa</span>
      </div>
    </label>
    <label style="${costsAvailable ? "" : "opacity:.45;pointer-events:none"}">
      <div class="check-wrap"><input type="checkbox" id="opt-costs" ${costsAvailable ? "" : "disabled"}></div>
      <div class="opt-text">
        <span class="opt-label">Riepilogo costi</span>
        <span class="opt-desc">${costsAvailable ? "Costo km, guida, lavoro e totale giornata" : "Per includerli accendi “Mostra il costo” in Modifica giro, Costi del giro"}</span>
      </div>
    </label>
  </div>
  <button onclick="generate()">Stampa / Salva PDF</button>
</div>
<script>
const DATA = ${payload};
function generate() {
  const p = document.getElementById("opt-phones").checked;
  const c = document.getElementById("opt-costs").checked;
  const key = (p?"p":"")+(c?"c":"");
  const doc = DATA.variants[key] || DATA.variants[""];
  document.open(); document.write(doc); document.close();
  window.addEventListener("afterprint", function(){ window.close(); });
  setTimeout(function(){ window.print(); }, 300);
}
<\/script>
</body>
</html>`;

  const w = window.open("", "_blank");
  if (!w) { showToast("Il telefono ha bloccato la finestra di stampa: consenti i popup e riprova", 5000); return; }
  w.document.write(html);
  w.document.close();
}

// ── render: statistics (menu panel) ──────────────────────────────────────────

function renderMenuStats() {
  const routes = state.savedRoutes.map(r => normalizeSavedRoute(r));

  if (!routes.length) {
    return `${menuHeader("Statistiche", true)}
      <div style="padding:24px 16px;color:var(--muted);font-size:0.95rem;text-align:center;">Nessun giro salvato.<br>Calcola e salva qualche percorso per vedere le statistiche.</div>`;
  }

  // ── aggregate by month ────────────────────────────────────────────────────
  const byMonth = {};
  for (const r of routes) {
    const key = r.scheduledDate ? r.scheduledDate.slice(0, 7) : "senza-data";
    if (!byMonth[key]) byMonth[key] = { km: 0, driveMin: 0, workMin: 0, cost: 0, count: 0 };
    const m = byMonth[key];
    m.km += r.summary.totalKm; m.driveMin += r.summary.totalDriveMinutes;
    m.workMin += r.summary.totalWorkMinutes; m.cost += r.summary.totalCost; m.count++;
  }
  const monthKeys = Object.keys(byMonth).filter(k => k !== "senza-data").sort().reverse();
  if (byMonth["senza-data"]) monthKeys.push("senza-data");

  const fmtMonth = key => {
    if (key === "senza-data") return "Senza data";
    const [y, m] = key.split("-");
    return new Date(Number(y), Number(m) - 1).toLocaleDateString("it-IT", { month: "long", year: "numeric" });
  };

  // ── unique clients count (for summary KPI) ───────────────────────────────
  const clientNames = new Set();
  // l'elenco dei giri arriva leggero, senza le righe del programma: i clienti sono nelle tappe
  for (const r of routes) for (const row of (r.rows.length ? r.rows : r.plannedStops || [])) if (!row.type && row.customer) clientNames.add(row.customer);

  // ── totals ────────────────────────────────────────────────────────────────
  const totals = routes.reduce((t, r) => {
    t.km += r.summary.totalKm; t.driveMin += r.summary.totalDriveMinutes;
    t.workMin += r.summary.totalWorkMinutes; t.cost += r.summary.totalCost; t.count++;
    return t;
  }, { km: 0, driveMin: 0, workMin: 0, cost: 0, count: 0 });

  const tab = state.statsTab || "summary";

  const tabBar = `<div class="stats-tabs">
    <button class="stats-tab-btn${tab === "summary" ? " active" : ""}" data-stats-tab="summary">Riepilogo</button>
    <button class="stats-tab-btn${tab === "months" ? " active" : ""}" data-stats-tab="months">Per mese</button>
  </div>`;

  let body = "";

  if (tab === "summary") {
    body = `
      <div class="stats-cards">
        <div class="stats-kpi"><span class="stats-kpi-val">${totals.count}</span><span class="stats-kpi-lbl">Giri salvati</span></div>
        <div class="stats-kpi"><span class="stats-kpi-val">${totals.km.toFixed(0)}</span><span class="stats-kpi-lbl">Km totali</span></div>
        <div class="stats-kpi"><span class="stats-kpi-val">${minutesLabel(totals.driveMin)}</span><span class="stats-kpi-lbl">Ore guida</span></div>
        <div class="stats-kpi"><span class="stats-kpi-val">${minutesLabel(totals.workMin)}</span><span class="stats-kpi-lbl">Ore lavoro</span></div>
        <div class="stats-kpi"><span class="stats-kpi-val">${euro(totals.cost)}</span><span class="stats-kpi-lbl">Costo totale</span></div>
        <div class="stats-kpi"><span class="stats-kpi-val">${(totals.km / totals.count).toFixed(0)}</span><span class="stats-kpi-lbl">Km medi/giro</span></div>
        <div class="stats-kpi"><span class="stats-kpi-val">${clientNames.size}</span><span class="stats-kpi-lbl">Clienti unici</span></div>
        <div class="stats-kpi"><span class="stats-kpi-val">${monthKeys.length}</span><span class="stats-kpi-lbl">Mesi attivi</span></div>
      </div>`;
  } else if (tab === "months") {
    body = monthKeys.map(k => {
      const m = byMonth[k];
      return `<div class="stats-month-block">
        <div class="stats-month-title">${fmtMonth(k)}</div>
        <div class="stats-cards">
          <div class="stats-kpi"><span class="stats-kpi-val">${m.count}</span><span class="stats-kpi-lbl">Giri</span></div>
          <div class="stats-kpi"><span class="stats-kpi-val">${m.km.toFixed(0)}</span><span class="stats-kpi-lbl">Km totali</span></div>
          <div class="stats-kpi"><span class="stats-kpi-val">${minutesLabel(m.driveMin)}</span><span class="stats-kpi-lbl">Ore guida</span></div>
          <div class="stats-kpi"><span class="stats-kpi-val">${minutesLabel(m.workMin)}</span><span class="stats-kpi-lbl">Ore lavoro</span></div>
          <div class="stats-kpi"><span class="stats-kpi-val">${euro(m.cost)}</span><span class="stats-kpi-lbl">Costo totale</span></div>
        </div>
      </div>`;
    }).join("");
  }

  return `${menuHeader("Statistiche", true)}
    ${tabBar}
    <div class="stats-body">${body}</div>`;
}

// ── render dispatch ───────────────────────────────────────────────────────────

// Adatta l'altezza delle tendine dei suggerimenti allo spazio REALE sotto al campo: su
// cellulare un'altezza fissa faceva finire il fondo dell'elenco fuori dallo schermo, quindi
// le ultime voci restavano irraggiungibili anche se l'elenco scorreva.
function fitSuggestions() {
  document.querySelectorAll(".stop-suggestions").forEach(el => {
    if (!el.innerHTML.trim() || el.offsetParent === null) return;
    const spazio = window.innerHeight - el.getBoundingClientRect().top - 12;
    el.style.maxHeight = Math.max(150, Math.min(spazio, 420)) + "px";
  });
}
window.addEventListener("resize", () => setTimeout(fitSuggestions, 0));

function render() {
  // Online-first: senza sessione non esiste modalità operativa — si mostra il login.
  if (!state.user) { renderAuthScreen(false); return; }
  document.body.classList.remove("auth-only");
  document.body.dataset.tab = state.activeTab;
  document.body.classList.toggle("ui-has-bar", state.activeTab === "route"); // il giro calcolato la accende da sé
  if (state.activeTab === "today") renderToday();
  else if (state.activeTab === "route") renderRoute();
  else if (state.activeTab === "saved") renderSaved();
  else if (state.activeTab === "archive") renderArchive();
  else if (state.activeTab === "result") renderResult();
  else if (state.activeTab === "multiday") renderResultMultiDay();
  else if (state.activeTab === "google-contacts") renderGoogleContactsTab();
}

// ── tappe nuove ───────────────────────────────────────────────────────────────

// Tappa scritta a mano, nel nuovo percorso o in un giro già calcolato. Con `save` diventa anche un
// contatto dell'archivio, UNA volta sola. Se manca qualcosa o il salvataggio non riesce lo dice e
// non aggiunge niente: prima senza rete rispondeva "Tappa aggiunta e salvata".
async function manualStop({ customer, location, address, minutes, phone, weeklyHours, lat, lng }, save) {
  const fullAddress = (address || "").trim(), name = (customer || "").trim();
  if (!fullAddress || (save && !name)) { showToast(save ? "Servono cliente e indirizzo" : "Serve l'indirizzo"); return null; }
  const contact = {
    customer: name || fullAddress.split(",")[0], location: (location || "").trim(), fullAddress,
    phone: phone || "", phoneType: detectPhoneType(phone) || "cell",
    weeklyHours: weeklyHours || null, ...deriveHoursFromWeekly(weeklyHours),
    lat: lat || null, lng: lng || null,
    defaultDuration: minutes || state.settings.defaultStopDuration || 45
  };
  if (!save) return { ...addressToStop({ ...contact, id: null }), temporary: true };
  const saved = await saveContact(contact);
  return saved && addressToStop(saved);
}

// Mette un contatto in archivio. Uno alla volta: con un doppio tocco se ne salvava due.
let _savingContact = false;
async function saveContact(contact) {
  if (_savingContact) return null;
  _savingContact = true;
  try {
    const saved = await api("/api/addresses", { method: "POST", body: JSON.stringify(contact) });
    state.allAddresses = [saved, ...state.allAddresses];
    return saved;
  } catch (err) {
    showToast(err.message);
    return null;
  } finally {
    _savingContact = false;
  }
}

function addressToStop(address) {
  return {
    uid: crypto.randomUUID(),
    addressId: address.id,
    customer: address.customer, location: address.location,
    fullAddress: address.fullAddress, notes: address.notes,
    openMorning: address.openMorning, closeMorning: address.closeMorning,
    openAfternoon: address.openAfternoon, closeAfternoon: address.closeAfternoon,
    weeklyHours: address.weeklyHours || null,
    durationMinutes: Number(address.defaultDuration || state.settings.defaultStopDuration || 45),
    ...Object.fromEntries(CONTACT_KEYS.map(k => [k, address[k]])),
    lat: address.lat, lng: address.lng, recognized: true
  };
}

// ── share route ───────────────────────────────────────────────────────────────

async function shareRoute(routeId) {
  let route, url, days;
  showSpinner("Generazione link…");
  try {
    // Fotografia completa, con i recapiti di oggi: chi la riceve non ha il nostro archivio, e senza
    // questo i pulsanti per chiamare restavano spenti.
    route = normalizeSavedRoute(_routeRecordToFlat(await api(`/api/routes/${routeId}`)));
    ({ url, expiresInDays: days = 5 } = await api(`/api/routes/${routeId}/share`, { method: "POST", body: JSON.stringify({ routeData: route }) }));
  } catch (err) {
    showToast(err.message);
    return;
  } finally {
    hideSpinner();
  }
  const title = route.name || "Giro";
  try {
    if (navigator.share) { await navigator.share({ title, text: `Giro di lavoro: ${title}`, url }); return; }
    await navigator.clipboard.writeText(url);
    showToast(`Link copiato — scade tra ${days} giorni`);
  } catch (err) {
    if (err?.name === "AbortError") return; // foglio di condivisione chiuso
    // Dopo l'attesa della rete il telefono può negare condivisione e copia: il link però c'è già.
    window.prompt(`Link del giro, scade tra ${days} giorni. Copialo da qui:`, url);
  }
}

async function handleShareImport(token) {
  // Online-first: per importare serve essere loggati (il giro si salva sul TUO account).
  // Senza sessione il token resta in attesa e si passa dal login; onLoginOk riprende da qui.
  if (!state.user) {
    try { sessionStorage.setItem("pendingShareImport", token); } catch {}
    renderAuthScreen(false);
    return;
  }
  try {
    showSpinner("Caricamento giro…");
    const res = await fetch(window.location.origin + `/api/share/${token}`, { signal: timeoutSignal(20000) });
    if (!res.ok) throw new Error(res.status === 404 ? "Link scaduto o non valido" : `Errore ${res.status}`);
    const route = await res.json();
    hideSpinner();

    // Mostra preview e chiede conferma
    const name = route.name || "Giro condiviso";
    const stops = (route.rows || route.plannedStops || []).filter(s => !s.type);
    const stopNames = stops.slice(0, 5).map(s => `• ${s.customer || s.location || "Tappa"}`).join("\n");
    const more = stops.length > 5 ? `\n… e altri ${stops.length - 5}` : "";
    const ok = window.confirm(`Importare il giro "${name}"?\n\n${stopNames}${more}\n\nVerrà aggiunto ai tuoi giri salvati.`);
    try { sessionStorage.removeItem("pendingShareImport"); } catch {}
    if (!ok) { history.replaceState(null, "", "/"); return; }

    showSpinner("Importazione…");
    // Copia INDIPENDENTE salvata sul server tra i giri del destinatario. Tappe
    // self-contained: azzera addressId (gli id dell'archivio del mittente non hanno
    // senso in quello del destinatario; nome/indirizzo/coordinate restano nel giro).
    const strip = arr => Array.isArray(arr) ? arr.map(s => (s && typeof s === "object") ? { ...s, addressId: null } : s) : arr;
    const flat = { ...(route.payload || route), source: "imported", name };
    flat.rows = strip(flat.rows);
    flat.plannedStops = strip(flat.plannedStops);
    flat.stops = strip(flat.stops);
    delete flat.id;
    const saved = await api("/api/routes", { method: "POST", body: JSON.stringify(flat) });
    hideSpinner();
    showRouteResult(normalizeSavedRoute({ ...flat, id: saved.id }), { tab: "saved" });
    if (flat.scheduledDate === toISODate()) pickToday(saved.id);
    showToast(`Giro "${name}" importato`);
    refreshSavedRoutesInBackground();
    // Pulisci l'URL dal token
    history.replaceState(null, "", "/");
  } catch (e) {
    hideSpinner();
    showToast(e.message);
  }
}

// ── replan from result view ───────────────────────────────────────────────────

// Ricostruisce le tappe del giro a partire dalle righe di risultato, riunendo i
// tronconi delle tappe spezzate (mattina/pomeriggio) in un'unica tappa con la durata
// TOTALE. La deduplica è per stopUid (non per addressId), così più tappe temporanee
// — che hanno tutte addressId null — non vengono collassate in una sola.
// L'uid si CONSERVA: è il legame con il pranzo posizionato a mano e con l'ordine scelto.
// La durata personalizzata viene sempre preservata; il default (45) si applica solo
// quando una tappa non ha alcuna durata valida.
function rebuildStopsFromResultRows(rows) {
  const all = (rows || []).map(withStopKey);
  const seen = new Set();
  const out = [];
  // Iterate ALL rows in order so assigned-break stops keep their position in the route.
  for (const r of all) {
    // Break rows (sosta/pranzo):
    // - SOSTA scelta MANUALMENTE da Maps (userPicked) → diventa una vera tappa fissa, persistente
    //   (il planner non può ri-derivarla perché non è in archivio).
    // - PRANZO scelto a mano → NON diventa una tappa (deriverebbe fuori posto): il suo locale
    //   viaggia come lunchFixedSpot e il planner lo tiene a metà giornata.
    // - riempiti dall'ARCHIVIO o neutri → scartati qui: il planner li ri-deriva ad ogni replan
    //   (restano gestiti automaticamente e modificabili).
    if (r.type) {
      if (r.type !== "rest" || !r.userPicked || r.lat == null || !r.address) continue;
      out.push({
        uid: stopKeyOf(r) || crypto.randomUUID(),
        addressId: r.addressId ?? null,   // collega all'archivio se la sosta ne proviene
        customer: r.customer || "Sosta",
        location: r.location || "",
        fullAddress: r.address,
        notes: r.notes || "",
        durationMinutes: Number(r.durationMinutes) || 15,
        lat: r.lat, lng: r.lng,
        weeklyHours: r.weeklyHours || null,
        ignoreHours: true,        // bar: visitato all'orario della pausa, fuori dalle finestre
        breakOrigin: r.type,      // marcatore: questa tappa nasce da una sosta
        recognized: true
      });
      continue;
    }
    const key = stopKeyOf(r);
    if (seen.has(key)) continue; // altra parte della stessa tappa, già riunita
    seen.add(key);
    const addr = addressById(r.addressId);
    const window = stopWindowState({ ...r, durationMinutes: totalDurationOf(all, r) });
    out.push({
      uid: key,
      addressId: r.addressId ?? null,
      customer: r.customer, location: r.location,
      fullAddress: r.address || r.fullAddress, notes: r.notes,
      ...Object.fromEntries(CONTACT_KEYS.map(k => [k, r[k] || addr?.[k] || ""])),
      durationMinutes: window.duration || 45,
      // come per telefono/orari, se la riga non ha le coordinate si prendono dall'archivio:
      // una tappa salvata prima che il contatto fosse geocodificato torna così ad avere il GPS
      lat: r.lat ?? addr?.lat ?? null, lng: r.lng ?? addr?.lng ?? null,
      weeklyHours: r.weeklyHours || addr?.weeklyHours || null,
      openMorning: r.openMorning || addr?.openMorning || "",
      closeMorning: r.closeMorning || addr?.closeMorning || "",
      openAfternoon: r.openAfternoon || addr?.openAfternoon || "",
      closeAfternoon: r.closeAfternoon || addr?.closeAfternoon || "",
      ignoreHours: r.ignoreHours === true,
      fixedFirst: r.fixedFirst === true,
      timeFrom: r.timeFrom || "",
      timeTo: r.timeTo || "",
      timeWindowMode: r.timeWindowMode || "available",
      recognized: true
    });
  }
  return out;
}

// UN SOLO punto costruisce la richiesta di ricalcolo di un giro esistente. Prima ogni comando
// (Ricalcola, riordino, pranzo, soste, cambio data, riprogramma) montava la sua a mano e ognuno
// ne dimenticava un pezzo: rientro massimo, arrivo a orario fisso, soste tolte, posizione del
// pranzo. `changes` contiene SOLO ciò che cambia; tutto il resto viene dal giro com'è.
function buildReplanPayload(route, changes = {}) {
  const result = normalizeSavedRoute(route);
  // I giri più vecchi hanno solo le tappe pianificate, senza le righe del programma.
  const rows = changes.rows || (result.rows.length ? result.rows : result.plannedStops || []);
  const pick = (key, fallback) => (changes[key] !== undefined ? changes[key] : fallback);
  const timingMode = pick("timingMode", result.timingMode || "first_open_minus");
  const scheduledDate = pick("scheduledDate", result.scheduledDate || "");
  const added = changes.addStops || [], edits = changes.stopEdits || {}; // tappe nuove e tappe modificate (chiave → tappa)
  const stops = [...rebuildStopsFromResultRows(rows).map(s => edits[s.uid] || s), ...added];
  // "Falla per prima" vale per una tappa sola: quella scelta adesso, o la prima dell'ordine fatto a mano
  const lead = changes.leadStopUid || [...added, ...Object.values(edits)].find(s => s.fixedFirst)?.uid;
  const lunchRow = rows.find(r => r.type === "lunch");
  // Pranzo eliminato → resta eliminato; previsto ma non inserito (giornata corta) → potrà entrare
  // quando il giro si allunga.
  const lunchBreak = pick("lunchBreak", result.lunchBreak ?? Boolean(lunchRow));
  // Locale del pranzo scelto a mano: vive nella riga pranzo del giro (userPicked).
  const lunchFixedSpot = pick("lunchFixedSpot", lunchRow?.userPicked && lunchRow.lat != null ? {
    customer: lunchRow.customer || "Pausa pranzo", address: lunchRow.address || "",
    lat: lunchRow.lat, lng: lunchRow.lng,
    weeklyHours: lunchRow.weeklyHours || null, addressId: lunchRow.addressId ?? null
  } : null);
  // Le tappe già fatte restano in testa: una tappa aggiunta durante la giornata entra dopo di loro
  const doneStopUids = scheduledDate === (result.scheduledDate || "") ? Object.keys(doneOf(result.id)) : [];
  return {
    id: result.id,
    name: result.name || "Percorso giornaliero",
    scheduledDate,
    ...(doneStopUids.length ? { doneStopUids } : {}),
    start: pick("start", result.start),
    end: pick("end", result.end),
    startTime: pick("startTime", result.startTime || result.summary.dayStart || "07:00"),
    timingMode,
    arrivalLeadMinutes: Number(pick("arrivalLeadMinutes", result.arrivalLeadMinutes ?? 10)),
    // L'ora di arrivo vale solo in "Arrivo a orario fisso": mandata sempre, spostava la partenza.
    firstArrivalTime: timingMode === "arrive_at"
      ? pick("firstArrivalTime", result.firstArrivalTime || result.firstArrivalRequired || "08:30") : "",
    departureLatest: pick("departureLatest", result.maxReturnTime || ""),
    stops: lead ? stops.map(s => ({ ...s, fixedFirst: s.fixedFirst && s.uid === lead })) : stops,
    insertStopUids: added.map(s => s.uid), // le tappe nuove entrano nel punto migliore, non in fondo
    rates: state.settings,
    // L'ordine resta quello del giro. Cambiando giorno cambiano gli orari di apertura: si
    // riottimizza, a meno che l'ordine non l'abbia deciso l'utente.
    manualOrder: pick("manualOrder", scheduledDate === (result.scheduledDate || "") || result.userOrder === true),
    userOrder: pick("userOrder", result.userOrder === true), // ordine deciso dall'utente (vale al cambio data)
    lunchBreak,
    lunchBreakMinutes: Number(pick("lunchBreakMinutes", result.lunchBreakMinutes || state.settings.lunchBreakMinutes || 45)),
    lunchFixedTime: pick("lunchFixedTime", result.lunchFixedTime || ""),
    lunchFixedSpot: (lunchBreak && lunchFixedSpot) || undefined,
    lunchBeforeStopUid: pick("lunchBeforeStopUid", result.lunchBeforeStopUid || ""),
    restBreaks: pick("restBreaks", result.restBreaks !== false) // soste automatiche on/off del giro
  };
}

// UN SOLO punto esegue il ricalcolo. Finché il server non risponde non cambia NULLA: se la rete
// manca o un indirizzo non si trova, il giro a schermo e le modifiche in attesa restano com'erano.
async function runReplan(payload, { spinner = "Ricalcolo il giro…", done = "Giro ricalcolato" } = {}) {
  if (state.planning) return null;
  if (!payload.stops.length) { showToast("Il giro resterebbe senza tappe: per cancellarlo usa Elimina in Giri salvati", 4500); return null; }
  state.planning = true;
  showSpinner(spinner);
  try {
    const sameRoute = String(state.result?.id) === String(payload.id);
    if (sameRoute) await saveRouteNotes(); // note scritte e non ancora salvate
    const next = await api("/api/plan", { method: "POST", body: JSON.stringify(payload) });
    showRouteResult(next, { sameRoute });
    const message = typeof done === "function" ? done(next) : done;
    if (message) showToast(message);
    refreshSavedRoutesInBackground();
    return next;
  } catch (e) {
    showToast(e.message, 5000);
    return null;
  } finally {
    hideSpinner();
    state.planning = false;
  }
}

// Mostra un giro (appena calcolato, aperto o importato): nessuna modifica in sospeso di un altro
// giro deve restare appesa a questo. Dopo un ricalcolo (`sameRoute`) si resta dove si era. Si apre dentro la
// scheda da cui lo si è chiesto; quello appena calcolato sta fra i salvati. `stop`: tappa da aprire.
function showRouteResult(route, { sameRoute = false, tab, stop = "" } = {}) {
  const { mode, open } = state.giro, here = barTab(state.activeTab);
  state.result = route;
  state.giro = newGiro();
  if (sameRoute) Object.assign(state.giro, { mode: mode === "map" ? "map" : "list", open });
  else Object.assign(state, { showCosts: false, resultCostRates: null });
  keepInList(route);
  if (!sameRoute) _tabScroll.result = 0;
  openGiroIn(tab || (["today", "archive"].includes(here) ? here : "saved"), stop);
}
function openGiroIn(tab, stop = "") {
  state.giroTab = tab;
  if (stop) Object.assign(state.giro, { open: stop }, state.giro.mode === "map" && { mode: "list" });
  setActiveTab("result");
  if (stop) document.querySelector(`[data-open-stop="${CSS.escape(stop)}"]`)?.closest("article").scrollIntoView({ block: "start" });
}
// Lo stesso giro con modifiche non ancora ricalcolate si riapre com'era: rileggendolo andrebbero perse
function reopenGiro(id, stop = "") {
  if (String(state.result?.id) !== String(id) || !pendingWords().length) return false;
  openGiroIn(barTab(state.activeTab), stop);
  return true;
}

// Ricalcola il giro aperto con le modifiche in sospeso (impostazioni, tappe, ordine) più quelle passate
// dal comando toccato, che vincono.
async function replanFromResult(extra = {}, opts = {}) {
  if (!state.result) return null;
  return runReplan(buildReplanPayload(state.result, { ...pendingChanges(), ...extra }), opts);
}

// Note del giro: si salvano da sole chiudendo il pannello e prima di ogni ricalcolo. Risponde true se
// c'era qualcosa da salvare.
async function saveRouteNotes() {
  if (state._notesSaving) await state._notesSaving; // un salvataggio alla volta, in ordine
  const route = state.result;
  const notes = route?.notesDraft;
  if (notes === undefined || !route.id || notes === (route.notes || "")) return false;
  state._notesSaving = api(`/api/routes/${route.id}`, { method: "PATCH", body: JSON.stringify({ notes }) })
    .then(() => { route.notes = notes; keepInList(route); })
    .finally(() => { state._notesSaving = null; });
  await state._notesSaving;
  return true;
}

// Apre un giro salvato leggendolo dal server (l'elenco non contiene righe e orari).
async function openSavedRoute(id) {
  if (reopenGiro(id)) return;
  showToast("Carico giro…");
  try {
    showRouteResult(normalizeSavedRoute(_routeRecordToFlat(await api(`/api/routes/${id}`))));
    hideToast(); // a giro aperto "Carico giro…" copriva ancora i pulsanti in basso
  } catch (err) {
    showToast(err.message);
  }
}

// Il campo data scatta a ogni cifra battuta e a ogni tocco sul calendario: si ricalcola quando la
// scelta è ferma, o appena si esce dal campo. Se il ricalcolo non riesce il campo torna alla data
// del giro.
let _dateTimer = null;
function onDateSettled(input, currentDate, run) {
  clearTimeout(_dateTimer);
  input.onblur = async () => {
    clearTimeout(_dateTimer);
    input.onblur = null;
    const date = input.value;
    const ok = /^20\d\d-\d\d-\d\d$/.test(date) && date !== currentDate() && await run(date);
    if (!ok) input.value = currentDate();
  };
  _dateTimer = setTimeout(input.onblur, 1200);
}

// Cambia la data di un giro salvato, senza toccare quello che si sta componendo in "Percorso".
async function rescheduleSavedRoute(id, scheduledDate) {
  try {
    const route = _routeRecordToFlat(await api(`/api/routes/${id}`));
    return await runReplan(buildReplanPayload(route, { scheduledDate }), { spinner: "Ricalcolo per la nuova data…" });
  } catch (err) {
    showToast(err.message);
    return null;
  }
}

// ── plan route ────────────────────────────────────────────────────────────────

// Impostazioni del nuovo giro, comuni al giro singolo e a quello su più giorni.
function routeFormRequest() {
  const r = state.route;
  const point = key => ({
    label: r[`${key}Label`], address: r[`${key}Address`],
    ...(r[`${key}Lat`] && r[`${key}Lng`] ? { lat: Number(r[`${key}Lat`]), lng: Number(r[`${key}Lng`]) } : {})
  });
  return {
    scheduledDate: r.scheduledDate || toISODate(),
    start: point("start"),
    end: r.endSameAsStart ? { sameAsStart: true } : { sameAsStart: false, ...point("end") },
    startTime: r.startTime,
    timingMode: r.timingMode,
    arrivalLeadMinutes: r.arrivalLeadMinutes,
    firstArrivalTime: r.timingMode === "arrive_at" ? (r.firstArrivalTime || "08:30") : "",
    rates: state.settings,
    lunchBreak: r.lunchBreak, lunchBreakMinutes: r.lunchBreakMinutes,
    lunchFixedTime: r.lunchFixedTime || "",
    departureLatest: r.departureLatest ?? state.settings.maxReturnTime ?? ""
  };
}

// Il nuovo giro si può calcolare? Se manca qualcosa lo dice e apre il punto da completare.
function routeReady() {
  if (state.planning) return false;
  hideToast();
  if (!state.route.stops.length) { showToast("Aggiungi almeno una tappa"); return false; }
  if (state.route.startAddress) return true;
  showToast("Scegli da dove parti");
  state.rpOptionsOpen = true;
  refreshRouteOptions();
  setScroll(0);
  return false;
}

async function planCurrentRoute() {
  if (!routeReady()) return;
  state.planning = true;
  showSpinner("Calcolo percorso…");
  try {
    const route = await api("/api/plan", { method: "POST", body: JSON.stringify({ ...routeFormRequest(), stops: state.route.stops }) });
    state.route.stops = [];
    state.stopFilter = "";
    _tabScroll.route = 0;
    showRouteResult(route);
    if (route.scheduledDate === toISODate()) pickToday(route.id); // è l'ultimo fatto per oggi: "Oggi" mostra questo
    showToast("Giro calcolato e salvato");
    refreshSavedRoutesInBackground();
  } catch (e) {
    showToast(e.message, 5000);
  } finally {
    hideSpinner();
    state.planning = false;
  }
}

// Pianificazione multi-giorno (V5): suddivide le tappe in più giornate (base unica
// casa, finestra oraria, km minimi, n. giorni auto) e mostra l'elenco dentro la scheda "Percorso".
// Non svuota le tappe del form e non salva: il piano è una panoramica ricalcolabile.
async function planMultiDayAction() {
  if (!routeReady()) return;
  state.planning = true;
  showSpinner("Calcolo su più giorni…");
  try {
    const baseReq = routeFormRequest(); // riusato anche dal ricalcolo dopo la riorganizzazione manuale
    const stops = state.route.stops.map(s => ({ ...s }));
    const res = await api("/api/plan-multiday", { method: "POST", body: JSON.stringify({ ...baseReq, stops }) });
    // Solo a calcolo riuscito: altrimenti il piano ancora a schermo si ricalcolerebbe coi dati nuovi.
    state.mdBaseReq = baseReq;
    state.mdStops = stops;      // tappe originali (per Salva giro / ricalcolo)
    state.mdSavedPlanId = null; // giro NUOVO: il primo salvataggio crea, non aggiorna
    showMultiDayPlan(res);
    showToast(`Pianificate ${res.summary?.totalDays || res.days?.length || 0} giornate`);
  } catch (e) {
    showToast(e.message);
  } finally {
    hideSpinner();
    state.planning = false;
  }
}

function showMultiDayPlan(res) {
  state.resultMultiDay = res;
  initMdEdit(res);
  state.planOpen = true;
  _tabScroll.multiday = 0;
  setActiveTab("multiday");
}

// Nel nuovo giro: il piano di più giorni appena chiuso si riapre da qui, con gli spostamenti fatti a mano
function openPlanHtml() {
  const days = state.resultMultiDay && state.mdEdit;
  return days ? `<div class="ui-card"><button type="button" class="ui-row" id="md-reopen">
    <span class="ui-row-text"><b>Piano su ${days.length} ${days.length === 1 ? "giorno" : "giorni"}</b><small>${tappe(days.flat().length)}, l'ultimo calcolato</small></span>
    <span class="ui-more-word">Riapri</span></button></div>` : "";
}

// ── multi-giorno: riorganizzazione manuale ────────────────────────────────────
// state.mdEdit: array (per giornata) di array di tappe modificabili (con _time cache).
// state.mdDirty: true quando l'assegnazione è cambiata e va ricalcolata.

function mdAddDaysISO(iso, n) {
  try { const [y, m, d] = iso.split("-").map(Number); const dt = new Date(y, m - 1, d); dt.setDate(dt.getDate() + n);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`; }
  catch { return iso || ""; }
}

function initMdEdit(res) {
  state.mdEdit = (res.days || []).map(d => {
    const orig = d.stops || [];
    const rows = (d.plan?.rows || []).filter(r => !r.type && r.stopPart !== "afternoon");
    const used = new Set();
    const ordered = [];
    for (const row of rows) {
      const idx = orig.findIndex((s, k) => !used.has(k) && (
        (s.uid && row.stopUid && s.uid === row.stopUid) ||
        (s.addressId != null && row.addressId != null && String(s.addressId) === String(row.addressId)) ||
        ((s.customer || "") === (row.customer || "") && (s.fullAddress || s.address || "") === (row.address || row.fullAddress || ""))
      ));
      if (idx < 0) continue;
      used.add(idx);
      ordered.push({ ...orig[idx], _time: row.serviceStartTime || row.arrivalTime || "" });
    }
    orig.forEach((s, k) => { if (!used.has(k)) ordered.push({ ...s, _time: "" }); });
    return ordered;
  });
  state.mdDirty = false;
}

function mdMove(key, dir) {
  const [i, j] = String(key).split(":").map(Number);
  const days = state.mdEdit;
  if (!days || !days[i] || days[i][j] == null) return;
  const stop = days[i][j];
  if (dir === "up") {
    if (j > 0) { days[i].splice(j, 1); days[i].splice(j - 1, 0, stop); }
    else if (i > 0) { days[i].splice(j, 1); days[i - 1].push(stop); }
    else { days[i].splice(j, 1); days.unshift([stop]); }
  } else {
    if (j < days[i].length - 1) { days[i].splice(j, 1); days[i].splice(j + 1, 0, stop); }
    else if (i < days.length - 1) { days[i].splice(j, 1); days[i + 1].unshift(stop); }
    else { days[i].splice(j, 1); days.push([stop]); }
  }
  state.mdEdit = days.filter(d => d.length > 0);
  state.mdDirty = true;
  render();
}

// "Crea i giri": ogni giornata del piano multi-giorno diventa un VERO giro salvato
// (navigabile, modificabile, ricalcolabile come qualsiasi giro), tutti in una cartella dedicata.
async function mdCreateRoutes() {
  const res = state.resultMultiDay;
  if (!res?.days?.length) return;
  if (state.mdDirty) { showToast("Prima ricalcola le giornate"); return; }
  const defName = `Più giorni ${res.baseDate || ""}`.trim();
  const name = window.prompt("Nome della cartella per i giri:", defName);
  if (!name) return;
  state.planning = true;
  showSpinner("Creo i giri…");
  render();
  try {
    const folder = await api("/api/folders", { method: "POST", body: JSON.stringify({ name }) });
    const fmtD = (iso) => { try { return new Date(iso + "T12:00:00").toLocaleDateString("it-IT", { weekday: "short", day: "numeric", month: "short" }); } catch { return iso || ""; } };
    let created = 0;
    for (const d of res.days) {
      if (!d.plan) continue;
      const routeName = `Giorno ${d.dayNumber} — ${fmtD(d.scheduledDate)}`;
      const saved = await api("/api/routes", { method: "POST", body: JSON.stringify({
        ...d.plan, id: undefined, name: routeName, scheduledDate: d.scheduledDate
      }) });
      if (saved?.id != null && folder?.id != null) {
        await api(`/api/routes/${saved.id}/folder`, { method: "PUT", body: JSON.stringify({ folderId: folder.id }) });
      }
      created++;
    }
    await refreshFolders();
    await refreshSavedRoutes();
    state.savedFolderId = folder?.id ?? null;
    state.planOpen = false; // i giri ci sono: "Percorso" torna al modulo, il piano si riapre da lì
    showToast(`${created} giri creati nella cartella "${name}"`);
    setActiveTab("saved");
  } catch (e) {
    showToast(e.message || "Errore nella creazione dei giri");
  } finally {
    hideSpinner();
    state.planning = false;
    render();
  }
}

async function planMultiDayRecalc() {
  if (state.planning || !state.mdEdit) return;
  const manualDays = state.mdEdit.map(day => day.map(s => { const c = { ...s }; delete c._time; return c; }));
  state.planning = true;
  showSpinner("Ricalcolo giornate…");
  render();
  try {
    const res = await api("/api/plan-multiday", {
      method: "POST",
      body: JSON.stringify({ ...(state.mdBaseReq || {}), manualDays })
    });
    state.resultMultiDay = res;
    initMdEdit(res);
    showToast(`Ricalcolate ${res.summary?.totalDays || res.days?.length || 0} giornate`);
  } catch (e) {
    showToast(e.message);
  } finally {
    hideSpinner();
    state.planning = false;
    render();
  }
}

// Trascinamento tappe tra/dentro le giornate (Pointer Events: mouse + touch).
let mdMarkEl = null;
function clearMdMark() {
  if (mdMarkEl) { mdMarkEl.style.boxShadow = ""; mdMarkEl.style.outline = ""; mdMarkEl = null; }
}
function mdPointerDown(e) {
  if (!state.mdEdit) return;
  if (e.button != null && e.button !== 0) return;
  if (e.target.closest("button")) return;            // frecce su/giù: non avviano il drag
  // Il drag parte da TUTTA la riga, non solo dalla maniglia (feedback utente: "fatico a capire
  // dove premere, vince la selezione"). Mouse e maniglia: subito. Touch sul resto della riga:
  // PRESSIONE PROLUNGATA (350ms) così lo scroll verticale resta libero — se il dito si muove
  // prima del timer, è uno scroll e il drag si annulla.
  const card = e.target.closest(".md-stop-row");
  if (!card) return;
  const [si, sj] = String(card.getAttribute("data-md-row")).split(":").map(Number);
  if (!state.mdEdit[si] || state.mdEdit[si][sj] == null) return;
  const fromGrip = !!e.target.closest("[data-md-handle]");
  const isTouch = e.pointerType && e.pointerType !== "mouse";
  const drag = { si, sj, clone: null, started: false, armed: !isTouch || fromGrip,
    startX: e.clientX, startY: e.clientY, targetDay: si, targetIdx: sj, lpTimer: null };
  if (drag.armed) e.preventDefault();

  const startVisual = (x, y) => {
    drag.started = true;
    const c = card.cloneNode(true);
    Object.assign(c.style, { position: "fixed", left: "0", top: "0", width: card.offsetWidth + "px",
      pointerEvents: "none", opacity: "0.92", zIndex: "9999", boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
      background: "var(--bg2)", borderRadius: "8px" });
    c.style.transform = `translate(${x - card.offsetWidth / 2}px, ${y - 18}px)`;
    document.body.appendChild(c);
    drag.clone = c;
    card.style.opacity = "0.35";
  };
  if (isTouch && !fromGrip) {
    drag.lpTimer = setTimeout(() => {
      drag.armed = true;
      try { navigator.vibrate?.(15); } catch { /* niente vibrazione */ }
      startVisual(drag.startX, drag.startY);
    }, 350);
  }
  // Una volta armato il drag su touch, bisogna impedire al browser di prendersi lo scroll.
  const onTouchMove = (ev) => { if (drag.armed) ev.preventDefault(); };
  document.addEventListener("touchmove", onTouchMove, { passive: false });

  const onMove = (ev) => {
    const dx = ev.clientX - drag.startX, dy = ev.clientY - drag.startY;
    if (!drag.armed) {
      // pressione prolungata non ancora scattata: se il dito si muove, è uno scroll → annulla
      if (Math.abs(dx) + Math.abs(dy) > 10) finish(true);
      return;
    }
    if (!drag.started) {
      if (Math.abs(dx) + Math.abs(dy) < 8) return;
      startVisual(ev.clientX, ev.clientY);
    }
    ev.preventDefault();
    if (drag.clone) drag.clone.style.transform = `translate(${ev.clientX - drag.clone.offsetWidth / 2}px, ${ev.clientY - 18}px)`;
    if (drag.clone) drag.clone.style.visibility = "hidden";
    const under = document.elementFromPoint(ev.clientX, ev.clientY);
    if (drag.clone) drag.clone.style.visibility = "visible";
    clearMdMark();
    const overRow = under?.closest?.(".md-stop-row");
    const overDay = under?.closest?.("[data-md-day]");
    if (overRow) {
      const [di, dj] = String(overRow.getAttribute("data-md-row")).split(":").map(Number);
      const r = overRow.getBoundingClientRect();
      const after = ev.clientY > r.top + r.height / 2;
      drag.targetDay = di; drag.targetIdx = dj + (after ? 1 : 0);
      overRow.style.boxShadow = after ? "inset 0 -3px 0 var(--primary)" : "inset 0 3px 0 var(--primary)";
      mdMarkEl = overRow;
    } else if (overDay) {
      const di = Number(overDay.getAttribute("data-md-day"));
      drag.targetDay = di; drag.targetIdx = (state.mdEdit[di] || []).length;
      overDay.style.outline = "2px dashed var(--primary)";
      mdMarkEl = overDay;
    }
  };
  const finish = (aborted) => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", finish);
    window.removeEventListener("pointercancel", finish);
    document.removeEventListener("touchmove", onTouchMove);
    if (drag.lpTimer) { clearTimeout(drag.lpTimer); drag.lpTimer = null; }
    clearMdMark();
    if (drag.clone) drag.clone.remove();
    card.style.opacity = "";
    if (aborted === true || !drag.started) return;
    const days = state.mdEdit;
    let { targetDay, targetIdx } = drag;
    if (targetDay == null || !days[targetDay]) { render(); return; }
    const stop = days[drag.si] && days[drag.si][drag.sj];
    if (!stop) { render(); return; }
    days[drag.si].splice(drag.sj, 1);
    if (targetDay === drag.si && drag.sj < targetIdx) targetIdx--;
    targetIdx = Math.max(0, Math.min(targetIdx, days[targetDay].length));
    days[targetDay].splice(targetIdx, 0, stop);
    state.mdEdit = days.filter(d => d.length > 0);
    state.mdDirty = true;
    render();
  };
  window.addEventListener("pointermove", onMove, { passive: false });
  window.addEventListener("pointerup", finish);
  window.addEventListener("pointercancel", finish);
}

// ── contact import ────────────────────────────────────────────────────────────

function parseVcf(text) {
  // Unfold lines (RFC 6350: CRLF + space/tab = continuation)
  const unfolded = text
    .replace(/\r\n/g, "\n").replace(/\r/g, "\n")
    .replace(/\n[ \t]/g, "");

  function decodeQP(str) {
    // Decode QUOTED-PRINTABLE encoding (common in iPhone vCards for non-ASCII)
    return str.replace(/=([0-9A-Fa-f]{2})/g, (_, h) =>
      String.fromCharCode(parseInt(h, 16))
    );
  }

  const contacts = [];
  const blocks = unfolded.split(/^BEGIN:VCARD$/im);

  for (const block of blocks.slice(1)) {
    const endIdx = block.search(/^END:VCARD$/im);
    const body = endIdx >= 0 ? block.slice(0, endIdx) : block;
    const lines = body.split("\n").filter(l => l.trim());

    const props = {};
    for (const line of lines) {
      const colonIdx = line.indexOf(":");
      if (colonIdx < 0) continue;
      // Strip item\d+. prefix used by iPhone (e.g. item1.ADR → ADR)
      const rawKey = line.slice(0, colonIdx).replace(/^item\d+\./i, "");
      let value = line.slice(colonIdx + 1);

      const keyParts = rawKey.toUpperCase().split(";");
      const propName = keyParts[0];
      const paramStr = keyParts.slice(1).join(";");

      // Decode QUOTED-PRINTABLE if indicated
      if (paramStr.includes("ENCODING=QUOTED-PRINTABLE")) {
        try { value = decodeURIComponent(escape(decodeQP(value))); } catch { value = decodeQP(value); }
      }

      // Collect TYPE values (TYPE=CELL, TYPE=WORK, CELL, WORK, IPHONE, etc.)
      const typeTokens = paramStr.split(";").flatMap(p => {
        const [k, v] = p.split("=");
        return v ? (k === "TYPE" ? v.split(",") : []) : [k];
      }).map(t => t.toUpperCase());

      if (!props[propName]) props[propName] = [];
      props[propName].push({ value: value.trim(), types: typeTokens });
    }

    const fn = props["FN"]?.[0]?.value || "";
    if (!fn) continue;

    // ORG → location (first component only)
    const org = (props["ORG"]?.[0]?.value || "").split(";")[0].trim();

    // Phones: prefer CELL, then any, extract up to 2
    const allTels = (props["TEL"] || []).map(t => {
      const num = t.value.replace(/[^\d+]/g, "");
      const types = t.types;
      const isCell = types.some(x => ["CELL","MOBILE","IPHONE"].includes(x));
      const isFisso = !isCell && types.some(x => ["WORK","HOME","VOICE"].includes(x));
      return { num, type: isCell ? "cell" : isFisso ? "fisso" : "cell" };
    }).filter(t => t.num.length >= 6);

    const p1 = allTels.find(t => t.type === "cell") || allTels[0] || null;
    const p2 = allTels.find(t => t !== p1) || null;

    // Address: prefer WORK, then HOME, then any
    const adrs = props["ADR"] || [];
    const workAdr = adrs.find(a => a.types.includes("WORK")) || adrs[0] || null;
    let fullAddress = "";
    if (workAdr) {
      const parts = workAdr.value.split(";");
      // ADR: PO Box; Extended; Street; City; Region; Postal; Country
      const street = parts[2]?.trim() || "";
      const city   = parts[3]?.trim() || "";
      const postal = parts[5]?.trim() || "";
      fullAddress = [street, `${postal} ${city}`.trim()].filter(Boolean).join(", ");
    }

    const email = (props["EMAIL"]?.[0]?.value || "").toLowerCase();

    contacts.push({
      customer:   fn,
      activity:   org,
      location:   "",
      fullAddress,
      phone:      p1?.num  || "",
      phoneType:  p1?.type || "cell",
      phone2:     p2?.num  || "",
      phone2Type: p2?.type || "fisso",
      email,
      addressType: "customer"
    });
  }

  return contacts;
}

function parseCsv(text) {
  // Handles quoted fields with embedded commas
  function splitCsvLine(line) {
    const result = [];
    let cur = "", inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') { inQ = !inQ; }
      else if (ch === "," && !inQ) { result.push(cur.trim()); cur = ""; }
      else cur += ch;
    }
    result.push(cur.trim());
    return result;
  }

  const lines = text.split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return [];
  const headers = splitCsvLine(lines[0]).map(h => h.toLowerCase().replace(/["\s]/g, ""));
  return lines.slice(1).flatMap(line => {
    const vals = splitCsvLine(line);
    const row = Object.fromEntries(headers.map((h, i) => [h, vals[i] || ""]));
    const customer = row.name || row.nome || row.customer || row.cliente || row["firstname"] || "";
    if (!customer) return [];
    return [{
      customer,
      location: row.company || row.azienda || row.sede || row.location || "",
      fullAddress: row.address || row.indirizzo || row.full_address || "",
      phone: row.phone || row.tel || row.telefono || row["mobilephone"] || row["mobile"] || "",
      phoneType: "cell",
      phone2: row.phone2 || row.tel2 || row["homephone"] || row["workphone"] || "",
      phone2Type: "fisso",
      email: row.email || "",
      addressType: "customer"
    }];
  });
}

function startImportWizard(contacts) {
  if (!contacts.length) { showToast("Nessun contatto trovato nel file"); return; }
  state.importWizard = { contacts, index: 0, saved: 0, skipped: 0 };
  loadWizardContact(0);
  setActiveTab("archive");
  renderArchive();
}

// Contatto da importare già presente: stesso nome e, se indicato, stesso indirizzo.
function inArchive(contact) {
  const norm = s => String(s || "").trim().toLowerCase();
  if (!norm(contact.customer)) return false;
  return state.allAddresses.some(a => norm(a.customer) === norm(contact.customer)
    && (!norm(contact.fullAddress) || !norm(a.fullAddress) || norm(a.fullAddress) === norm(contact.fullAddress)));
}

function loadWizardContact(index) {
  const c = state.importWizard.contacts[index];
  state.addressForm = {
    ...emptyForm,
    customer:   c.customer   || "",
    activity:   c.activity   || "",
    location:   c.location   || "",
    fullAddress: c.fullAddress || "",
    phone:      c.phone      || "",
    phoneType:  c.phoneType  || "cell",
    phone2:     c.phone2     || "",
    phone2Type: c.phone2Type || "fisso",
    email:      c.email      || "",
    addressType: c.addressType || "customer"
  };
}

function advanceWizard(wasSaved = true) {
  const w = state.importWizard;
  if (w && wasSaved) w.saved++;
  const next = w ? w.index + 1 : 0;
  if (!w || next >= w.contacts.length) {
    const summary = w ? `${w.saved} salvati, ${w.skipped} saltati` : "";
    state.importWizard = null;
    state.addressForm = { ...emptyForm };
    refreshAllData().then(() => renderArchive());
    showToast(`Importazione completata — ${summary}`);
    return;
  }
  w.index = next;
  loadWizardContact(next);
  renderArchive();
  // Scroll form into view on mobile
  setTimeout(() => document.getElementById("address-form")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
}

async function importFromContactPicker() {
  document.querySelector("#vcf-input")?.click();
}

async function importFromVcf(file) {
  showSpinner("Lettura file…");
  try {
    const text = await file.text();
    const contacts = file.name.toLowerCase().endsWith(".csv") ? parseCsv(text) : parseVcf(text);
    hideSpinner();
    startImportWizard(contacts);
  } catch {
    hideSpinner();
    showToast("Errore lettura file");
  }
}

let _gsiLoadPromise = null;

function loadGsiScript() {
  if (window.google?.accounts?.oauth2) return Promise.resolve(true);
  if (_gsiLoadPromise) return _gsiLoadPromise;
  _gsiLoadPromise = new Promise(resolve => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.onload = () => { _gsiLoadPromise = null; resolve(true); };
    s.onerror = () => { _gsiLoadPromise = null; resolve(false); };
    document.head.appendChild(s);
  });
  return _gsiLoadPromise;
}

function mapGoogleConnection(conn) {
  const name = conn.names?.[0];
  const org = conn.organizations?.[0];
  const email = conn.emailAddresses?.[0]?.value || "";
  const phones = conn.phoneNumbers || [];
  const addr = conn.addresses?.[0];

  const customer = name ? [name.givenName, name.familyName].filter(Boolean).join(" ") : "";
  const activity = org?.name || "";

  let phone = "", phoneType = "mobile", phoneName = "";
  let phone2 = "", phone2Type = "mobile", phone2Name = "";

  if (phones[0]) {
    phone = phones[0].value || "";
    phoneType = phones[0].type === "home" ? "fisso" : phones[0].type === "other" ? "altro" : "mobile";
    phoneName = phones[0].formattedType || "";
  }
  if (phones[1]) {
    phone2 = phones[1].value || "";
    phone2Type = phones[1].type === "home" ? "fisso" : phones[1].type === "other" ? "altro" : "mobile";
    phone2Name = phones[1].formattedType || "";
  }

  let fullAddress = "", street = "", city = "", postalCode = "", province = "";
  if (addr) {
    street = [addr.streetAddress, addr.extendedAddress].filter(Boolean).join(", ");
    city = addr.city || "";
    postalCode = addr.postalCode || "";
    province = addr.region || "";
    fullAddress = [street, postalCode, city, province].filter(Boolean).join(" ").trim()
      || addr.formattedValue || "";
  }

  return { customer, activity, location: "", fullAddress, street, city, postalCode, province,
    country: "Italia", phone, phoneType, phoneName, phone2, phone2Type, phone2Name,
    email, notes: "", lat: null, lng: null };
}

async function fetchGoogleConnections(token) {
  const allConnections = [];
  let pageToken = "";
  do {
    const url = new URL("https://people.googleapis.com/v1/people/me/connections");
    url.searchParams.set("personFields", "names,emailAddresses,phoneNumbers,addresses,organizations");
    url.searchParams.set("pageSize", "1000");
    if (pageToken) url.searchParams.set("pageToken", pageToken);

    const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) throw new Error(`People API error ${response.status}`);
    const data = await response.json();
    for (const conn of data.connections || []) allConnections.push(conn);
    pageToken = data.nextPageToken || "";
  } while (pageToken);
  return allConnections;
}

function showGoogleContactsSelector(rawContacts) {
  const existing = new Set(state.addresses.map(a => a.customer.toLowerCase().trim()));
  state.googleContactsData = {
    contacts: rawContacts.map(c => ({ ...c, _dup: existing.has(c.customer.toLowerCase().trim()), _selected: false })),
    search: "",
    allSelected: false
  };
  state.activeTab = "google-contacts";
  render();
}

function renderGoogleContactsTab() {
  const data = state.googleContactsData;
  if (!data) { setActiveTab("archive"); return; }

  const { contacts, search, allSelected } = data;
  const q = search.trim().toLowerCase();
  const filtered = q
    ? contacts.filter(c => (c.customer + c.phone + c.email + c.fullAddress + c.activity).toLowerCase().includes(q))
    : contacts;

  const selectedCount = contacts.filter(c => c._selected).length;

  app.innerHTML = `
    <section class="grid" style="display:flex;flex-direction:column;height:100%;">
      <div class="panel" style="display:flex;flex-direction:column;flex:1;min-height:0;">
        <div class="section-head">
          <button class="btn ghost" id="gc-back">← Indietro</button>
          <h2 style="flex:1;text-align:center;">Contatti Google</h2>
          <span class="stop-meta" style="white-space:nowrap;">${contacts.length} totali</span>
        </div>

        <div style="display:flex;gap:8px;padding:10px 0;flex-wrap:wrap;align-items:center;">
          <input id="gc-search" placeholder="Cerca per nome, telefono, email…"
            value="${escapeHtml(search)}" style="flex:1;min-width:160px;" autocomplete="off" />
          <button class="btn" id="gc-toggle-all" style="white-space:nowrap;">
            ${allSelected ? "Deseleziona tutti" : "Seleziona tutti"}
          </button>
        </div>

        <div class="stop-meta" style="padding:2px 0 8px;">
          ${selectedCount > 0 ? `<b>${selectedCount}</b> selezionati` : "Nessun contatto selezionato"}
          ${q ? ` · ${filtered.length} risultati` : ""}
        </div>

        <div style="flex:1;overflow-y:auto;display:grid;gap:6px;padding-bottom:4px;">
          ${filtered.length === 0
            ? `<div class="empty">Nessun risultato</div>`
            : filtered.map(c => {
                const idx = contacts.indexOf(c);
                return `
                <label class="import-contact-row${c._dup ? " import-dup" : ""}${c._selected ? " import-selected" : ""}"
                  style="cursor:pointer;">
                  <input type="checkbox" class="gc-cb" data-idx="${idx}"
                    ${c._selected ? "checked" : ""}
                    style="width:18px;min-height:18px;height:18px;flex-shrink:0;" />
                  <div style="min-width:0;flex:1;">
                    <div style="font-weight:700;font-size:0.9rem;">
                      ${escapeHtml(c.customer || c.email || c.phone)}
                      ${c.activity ? `<span style="font-weight:400;color:var(--muted)"> — ${escapeHtml(c.activity)}</span>` : ""}
                      ${c._dup ? ' <span class="badge" style="font-size:0.7rem;vertical-align:middle;">già presente</span>' : ""}
                    </div>
                    ${c.phone ? `<div class="stop-meta">${phoneIcon(c.phoneType)} ${escapeHtml(c.phone)}${c.phone2 ? ` · ${escapeHtml(c.phone2)}` : ""}</div>` : ""}
                    ${c.email ? `<div class="stop-meta">${I.email(12)} ${escapeHtml(c.email)}</div>` : ""}
                    ${c.fullAddress ? `<div class="stop-meta">${I.location(12)} ${escapeHtml(c.fullAddress)}</div>` : ""}
                  </div>
                </label>`;
              }).join("")}
        </div>

        <div style="padding-top:12px;border-top:1px solid var(--line);display:flex;gap:8px;">
          <button class="btn" id="gc-back-btn">Annulla</button>
          <button class="btn primary" id="gc-confirm-btn" style="flex:1;"
            ${selectedCount === 0 ? "disabled" : ""}>
            Importa ${selectedCount > 0 ? selectedCount : ""} selezionati →
          </button>
        </div>
      </div>
    </section>`;
}

async function importFromGoogleContacts() {
  if (!state.googleClientId) { showToast("Google Client ID non configurato"); return; }

  const loaded = await loadGsiScript();
  if (!loaded) { showToast("Impossibile caricare Google Sign-In"); return; }

  return new Promise(resolve => {
    const client = google.accounts.oauth2.initTokenClient({
      client_id: state.googleClientId,
      scope: "https://www.googleapis.com/auth/contacts.readonly",
      callback: async tokenResponse => {
        if (tokenResponse.error) { showToast("Accesso Google negato"); resolve(); return; }
        showSpinner("Importazione contatti Google…");
        try {
          const connections = await fetchGoogleConnections(tokenResponse.access_token);
          hideSpinner();
          if (!connections.length) { showToast("Nessun contatto trovato"); resolve(); return; }
          const contacts = connections
            .map(mapGoogleConnection)
            .filter(c => c.customer || c.phone || c.email);
          showGoogleContactsSelector(contacts);
        } catch (err) {
          hideSpinner();
          showToast("Errore importazione: " + err.message);
        }
        resolve();
      }
    });
    client.requestAccessToken({ prompt: "consent" });
  });
}

// ── save address form ─────────────────────────────────────────────────────────

// Contenuto del modulo contatto. Scritto nello stato a ogni modifica (syncForms): cercare,
// selezionare, eliminare o tornare da un'altra scheda ridisegna l'archivio, e prima cancellava il
// contatto che si stava scrivendo.
function readAddressForm(form) {
  const v = readForm(form);
  return {
    customer: v.customer, activity: v.activity || "", location: v.location, fullAddress: v.fullAddress,
    addressType: v.addressType || "customer",
    phone: v.phone || "", phoneType: v.phoneType || "cell", phoneName: v.phoneName || "",
    phone2: v.phone2 || "", phone2Type: v.phone2Type || "fisso", phone2Name: v.phone2Name || "",
    phonePreferred: v.phonePreferred || "phone",
    email: v.email || "", notes: v.notes,
    weeklyHours: readWeeklyHours(form),
    defaultDuration: hhmmToMins(snapTime5(v.defaultDuration)) || 45,
    lat: v.lat ? Number(v.lat) : null, lng: v.lng ? Number(v.lng) : null,
    isRestStop: form.elements.isRestStop?.checked ?? false,
    isLunchStop: form.elements.isLunchStop?.checked ?? false
  };
}

function syncAddressForm(form = document.getElementById("address-form")) {
  if (form) state.addressForm = { ...state.addressForm, ...readAddressForm(form) };
}

// Scrive valori nel modulo contatto e lo ridisegna, senza toccare il resto di ciò che è a schermo.
function patchAddressForm(changes) {
  syncAddressForm();
  state.addressForm = { ...state.addressForm, ...changes };
  const top = getScroll();
  renderArchive();
  setScroll(top);
}

// Sul telefono il modulo sta sotto l'elenco: "Nuovo" e "Modifica" ci portano, "Annulla" e "Salva"
// riportano dove si era.
function openAddressForm(contact) {
  state.archiveReturnTo = getScroll();
  // Contatti di vecchia data: gli orari valgono per tutti i giorni ma non sono nella tabella
  // settimanale, e il primo salvataggio li cancellava.
  const old = contact && !contact.weeklyHours && (contact.openMorning || contact.openAfternoon);
  const everyDay = old && {
    closed: false, continuous: Boolean(!contact.closeMorning && !contact.openAfternoon && contact.closeAfternoon),
    openMorning: contact.openMorning || "", closeMorning: contact.closeMorning || "",
    openAfternoon: contact.openAfternoon || "", closeAfternoon: contact.closeAfternoon || ""
  };
  state.addressForm = { ...emptyForm, ...contact, ...(old ? { weeklyHours: Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(d => [d, everyDay])) } : {}) };
  renderArchive();
  requestAnimationFrame(() => document.getElementById("address-form")?.scrollIntoView({ behavior: "smooth", block: "start" }));
}

function closeAddressForm() {
  state.addressForm = { ...emptyForm };
  render();
  if (state.archiveReturnTo != null) setScroll(state.archiveReturnTo);
  state.archiveReturnTo = null;
}

async function saveAddressForm(form) {
  // Guardia anti doppio-submit: un secondo tap su "Salva" mentre il primo è ancora in corso
  // (tipico con server lento) NON deve creare un doppione. Rimane attiva per tutta la durata,
  // incluso il refresh finale, così la scheda non si duplica mai per una modifica.
  if (state._savingAddress) return false;
  state._savingAddress = true;
  try {
    const payload = readAddressForm(form);
    // Derive legacy fields from Mon or first working day for backward compat
    Object.assign(payload, deriveHoursFromWeekly(payload.weeklyHours));
    const id = state.addressForm.id;
    const before = id ? addressById(id) : null;
    // Indirizzo riscritto a mano ma GPS rimasto quello di prima: il navigatore usa il GPS, quindi
    // continuerebbe a portare al vecchio posto.
    const sameSpot = before && before.lat != null && Number(before.lat) === payload.lat && Number(before.lng) === payload.lng;
    if (sameSpot && payload.fullAddress.trim() !== (before.fullAddress || "").trim()
        && confirm("L'indirizzo è cambiato, ma la posizione sulla mappa è ancora quella di prima.\n\nOK = la aggiorno al nuovo indirizzo\nAnnulla = tengo il punto attuale")) {
      payload.lat = null; payload.lng = null; // senza coordinate le ricalcola il server
    }
    await api(id ? `/api/addresses/${id}` : "/api/addresses", { method: id ? "PUT" : "POST", body: JSON.stringify(payload) });
    // Prima ricarica i dati (l'id resta valido durante l'attesa), POI azzera e ridisegna:
    // così, se durante il refresh lento arriva un altro submit, resta una PUT, mai una POST.
    await refreshAllData();
    if (!state.importWizard) closeAddressForm();
    showToast("Contatto salvato");
    return true;
  } finally {
    state._savingAddress = false;
  }
}

// ── coordinate helpers ────────────────────────────────────────────────────────

async function useCurrentPosition() {
  if (!navigator.geolocation) { showToast("GPS non disponibile su questo dispositivo"); return; }
  showToast("Lettura GPS…");
  navigator.geolocation.getCurrentPosition(
    pos => {
      setCoordFields(pos.coords.latitude, pos.coords.longitude);
      showToast(`Posizione acquisita: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`);
    },
    () => showToast("Impossibile ottenere la posizione. Controlla i permessi GPS."),
    { enableHighAccuracy: true, timeout: 10000 }
  );
}


// "Completa con Maps" nella scheda contatto: cerca il luogo che si sta scrivendo e ne riempie i campi
// vuoti. La ricerca è per nome, vicino al punto se è già noto: prima, con le coordinate, si leggeva
// solo l'indirizzo e gli orari del locale non arrivavano mai.
function completeWithMaps() {
  syncAddressForm();
  const a = state.addressForm;
  openMapPicker({
    lat: a.lat, lng: a.lng, query: [a.activity || a.customer, a.fullAddress || a.location].filter(Boolean).join(" "),
    onPick: point => point.place ? applyPlaceToForm(point.place) : setCoordFields(point.lat, point.lng, point.address)
  });
}

function applyPlaceToForm(place, { moved = false } = {}) {
  if (!document.getElementById("address-form")) return;
  syncAddressForm();
  const form = state.addressForm;
  const spot = place.geometry?.location;
  const next = {};
  const fill = (key, value) => { if (value && !String(form[key] ?? "").trim()) next[key] = value; };
  fill("customer", place.name);
  if (form.customer && form.customer !== place.name) fill("activity", place.name);
  fill("location", placeTown(place));
  if (moved && place.formatted_address) next.fullAddress = place.formatted_address;
  else fill("fullAddress", place.formatted_address);
  const phone = place.formatted_phone_number || place.international_phone_number || "";
  fill("phone", phone);
  if (next.phone) next.phoneType = detectPhoneType(phone);
  if (spot && (moved || form.lat == null || form.lat === "" || form.lng == null || form.lng === "")) {
    next.lat = Number(spot.lat().toFixed(6));
    next.lng = Number(spot.lng().toFixed(6));
  }
  const hours = googlePeriodsToWeeklyHours(place.opening_hours?.periods);
  if (hours) next.weeklyHours = { ...hours, ...(form.weeklyHours || {}) }; // i giorni già compilati restano
  patchAddressForm(next);
  showToast(hours ? "Dati e orari compilati da Maps" : "Dati compilati — nessun orario disponibile su Maps");
}

// Coordinate scelte a mano (posizione attuale, punto toccato sulla mappa)
function setCoordFields(lat, lng, address = "") {
  syncAddressForm();
  patchAddressForm({
    lat: Number(Number(lat).toFixed(6)), lng: Number(Number(lng).toFixed(6)),
    ...(address && !state.addressForm.fullAddress ? { fullAddress: address } : {})
  });
}

// Mappa a tutto schermo per scegliere un punto: tocco, trascinamento, attività o ricerca. Chiama
// `onPick({ label, address, lat, lng, weeklyHours, phone, place })` SOLO se qualcosa è stato scelto:
// prima confermare senza toccare niente scriveva il centro iniziale della mappa (Trento).
//  - `pointOnly`: vanno bene anche le sole coordinate, se in quel punto non c'è un indirizzo;
//  - `saveAs`: mostra anche "Salva", che mette il luogo in archivio (con quel tipo) e lo usa;
//  - `query`: cerca subito questo testo e propone il primo luogo trovato.
function openMapPicker({ lat, lng, query = "", breakType = "", saveAs = "", pointOnly = false, confirmLabel = "✓ Usa", onPick }) {
  const start = { lat: Number(lat) || 46.07, lng: Number(lng) || 11.12 };
  const hint = "Tocca la mappa o cerca un luogo";
  const modal = document.createElement("div");
  modal.className = "map-picker-modal";
  modal.innerHTML = `
    <div class="map-picker-inner">
      <div class="map-picker-header">
        <input id="map-picker-search" class="map-picker-search" type="text" placeholder="${breakType === "lunch" ? "Cerca ristorante, trattoria…" : breakType === "rest" ? "Cerca bar, caffè…" : "Cerca un posto, indirizzo…"}" autocomplete="off" />
        <button class="btn" id="map-picker-cancel">✕</button>
      </div>
      <div id="map-picker-map"></div>
      <div class="map-picker-footer">
        <span id="map-picker-label" class="stop-meta">${hint}</span>
        <div style="display:flex;gap:6px;">
          ${saveAs ? `<button class="btn ghost" id="map-picker-save" title="Salva nell'archivio e usa">💾 Salva</button>` : ""}
          <button class="btn primary" id="map-picker-confirm">${confirmLabel}</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(modal);
  const $ = id => modal.querySelector(`#${id}`);
  const close = () => modal.remove();
  $("map-picker-cancel").onclick = close; // subito: con la mappa lenta la ✕ non rispondeva

  let choice = null; // promessa dell'ultima scelta: chi conferma in fretta aspetta l'indirizzo
  const confirmChoice = async save => {
    if (!choice) { showToast(hint); return; }
    const point = await choice;
    if (!modal.isConnected) return;
    if (!point.address && !(pointOnly && !save)) { showToast("In quel punto non trovo un indirizzo: scegline uno vicino"); return; }
    if (save) {
      try {
        const saved = await api("/api/addresses", { method: "POST", body: JSON.stringify({
          customer: point.label || point.address, fullAddress: point.address, addressType: saveAs, lat: point.lat, lng: point.lng,
          weeklyHours: point.weeklyHours, ...deriveHoursFromWeekly(point.weeklyHours),
          phone: point.phone, phoneType: detectPhoneType(point.phone) || "cell",
          defaultDuration: state.settings.defaultStopDuration || 45
        }) });
        state.allAddresses = [saved, ...state.allAddresses];
      } catch (err) { showToast(err.message); return; }
    }
    close();
    onPick(point);
    if (save) showToast("Luogo salvato in archivio");
  };
  $("map-picker-confirm").onclick = () => confirmChoice(false);
  if (saveAs) $("map-picker-save").onclick = () => confirmChoice(true);

  loadGoogleMapsScript().then(ready => {
    if (!modal.isConnected) return;
    if (!ready) { showToast("Google Maps non disponibile"); close(); return; }
    const map = new google.maps.Map($("map-picker-map"), {
      center: start, zoom: 15,
      mapTypeControl: false, fullscreenControl: false, streetViewControl: false,
      styles: getMapDarkStyles(),
    });
    const marker = new google.maps.Marker({ position: start, map, draggable: true });
    const OK = google.maps.places.PlacesServiceStatus.OK;
    const show = (point, text) => {
      marker.setPosition(point); map.panTo(point);
      $("map-picker-label").textContent = text;
    };
    const choosePoint = latLng => {
      const point = { lat: latLng.lat(), lng: latLng.lng() };
      show(point, "Cerco l'indirizzo…");
      const mine = choice = new Promise(resolve => {
        new google.maps.Geocoder().geocode({ location: point }, (res, status) =>
          resolve({ ...point, label: "", address: status === "OK" && res?.[0]?.formatted_address || "", weeklyHours: null, phone: "", place: null }));
      });
      mine.then(p => { if (choice === mine) $("map-picker-label").textContent = p.address || `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`; });
    };
    const choosePlace = place => {
      if (!place?.geometry?.location) { showToast("Luogo non trovato"); return; }
      const point = pointOfPlace(place);
      show({ lat: point.lat, lng: point.lng }, place.name || place.formatted_address);
      map.setZoom(17);
      choice = Promise.resolve(point);
    };
    const places = new google.maps.places.PlacesService(map);
    const chooseId = placeId => places.getDetails({ placeId, fields: PLACE_FIELDS }, (place, status) => choosePlace(status === OK ? place : null));

    map.addListener("click", e => {
      if (!e.placeId) { choosePoint(e.latLng); return; }
      e.stop(); // attività disegnata sulla mappa: se ne leggono nome, telefono e orari
      chooseId(e.placeId);
    });
    marker.addListener("dragend", e => choosePoint(e.latLng));
    const findPlace = (text, onResult) => places.textSearch({ query: text, region: "it", ...(lat && lng ? { location: start, radius: 1000 } : {}) },
      (results, status) => onResult(status === OK ? results?.[0]?.place_id : null));
    const search = new google.maps.places.Autocomplete($("map-picker-search"), { fields: PLACE_FIELDS, componentRestrictions: { country: "it" } });
    search.addListener("place_changed", () => {
      const place = search.getPlace();
      if (place?.geometry || !place?.name) { choosePlace(place); return; }
      findPlace(place.name, id => (id ? chooseId(id) : choosePlace(null))); // Invio senza toccare un suggerimento
    });

    if (query) findPlace(query, id => { if (id && !choice) chooseId(id); });
    if (breakType) showNearbyPlaces({ map, places, center: start, lunch: breakType === "lunch", setText: text => { if (!choice) $("map-picker-label").textContent = text; }, chooseId, hint });
  });
}

// Bar o ristoranti attorno al punto della pausa, con recensioni e apertura
function showNearbyPlaces({ map, places, center, lunch, setText, chooseId, hint }) {
  const what = lunch ? "ristoranti" : "bar";
  const infoWin = new google.maps.InfoWindow();
  const starsHtml = rating => {
    const half = Math.round(rating * 2) / 2;
    return [1, 2, 3, 4, 5].map(i => `<span style="color:${i <= half || i - half === 0.5 ? "#fbbc04" : "#dadce0"}">${i - half === 0.5 ? "⯨" : "★"}</span>`).join("");
  };
  setText(`Ricerca ${what} vicini…`);
  places.nearbySearch({ location: center, radius: 1500, type: lunch ? "restaurant" : "bar" }, (results, status) => {
    if (status !== google.maps.places.PlacesServiceStatus.OK || !results?.length) { setText(hint); return; }
    const iconSvg = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><circle cx="14" cy="14" r="11" fill="${lunch ? "#ff8c42" : "#5c7cfa"}" stroke="white" stroke-width="2.5"/></svg>`);
    const icon = { url: `data:image/svg+xml;charset=UTF-8,${iconSvg}`, scaledSize: new google.maps.Size(28, 28), anchor: new google.maps.Point(14, 14) };
    const shown = results.filter(p => p.geometry?.location).slice(0, 12);
    shown.forEach(place => {
      const pin = new google.maps.Marker({ position: place.geometry.location, map, icon, title: place.name, zIndex: 1 });
      pin.addListener("click", () => {
        const { rating, user_ratings_total: reviews } = place;
        const openNow = place.opening_hours?.isOpen?.();
        infoWin.setContent(`
          <div style="font-family:system-ui,-apple-system,sans-serif;min-width:180px;max-width:240px;padding:2px 4px">
            <div style="font-weight:600;font-size:15px;color:#202124;line-height:1.25">${escapeHtml(place.name || "")}</div>
            ${rating ? `<div style="display:flex;align-items:center;gap:4px;margin:3px 0;font-size:13px">
                <strong style="color:#202124">${rating.toFixed(1)}</strong>
                <span style="letter-spacing:-1px">${starsHtml(rating)}</span>
                ${reviews != null ? `<span style="color:#70757a">(${reviews})</span>` : ""}
              </div>` : `<div style="color:#70757a;font-size:13px;margin:3px 0">Nessuna recensione</div>`}
            ${place.vicinity ? `<div style="color:#70757a;font-size:12px;margin-bottom:2px">${escapeHtml(place.vicinity)}</div>` : ""}
            ${openNow == null ? "" : `<div style="font-size:12px;margin-bottom:6px;color:${openNow ? "#188038" : "#d93025"}">${openNow ? "Aperto ora" : "Chiuso ora"}</div>`}
            <button id="iw-pick-btn" style="width:100%;margin-top:4px;padding:7px 10px;border:0;border-radius:8px;background:#1a73e8;color:#fff;font-size:13px;font-weight:600;cursor:pointer">Scegli questo locale</button>
          </div>`);
        infoWin.open(map, pin);
        google.maps.event.addListenerOnce(infoWin, "domready", () => {
          document.getElementById("iw-pick-btn")?.addEventListener("click", () => { infoWin.close(); chooseId(place.place_id); });
        });
      });
    });
    setText(`${shown.length} ${what} trovati — tocca un segnaposto`);
  });
}

// Converte i periodi di apertura di Google Places (opening_hours.periods) nel
// formato weeklyHours usato dall'app: { 0..6: { closed, continuous, openMorning,
// closeMorning, openAfternoon, closeAfternoon } } (giorno 0 = domenica, come Google).
// Restituisce null se non ci sono orari disponibili.
function googlePeriodsToWeeklyHours(periods) {
  if (!periods?.length) return null;
  const DAY = 1440, NIGHT = 5 * 60; // una chiusura entro le 5 appartiene alla sera prima
  const toMin = t => { const s = String(t || "").padStart(4, "0"); return Number(s.slice(0, 2)) * 60 + Number(s.slice(2, 4)); };
  const hhmm = m => minsToHHMM(m % DAY);
  const slots = Array.from({ length: 7 }, () => []);
  for (const p of periods) {
    if (p.open?.day == null) continue;
    if (!p.close) { slots.forEach(s => s.push([0, DAY])); break; } // un solo periodo senza chiusura = sempre aperto
    const from = p.open.day * DAY + toMin(p.open.time);
    let to = p.close.day * DAY + toMin(p.close.time);
    if (to <= from) to += 7 * DAY;
    // Un periodo può coprire più giorni (aperto 24 ore da lunedì a venerdì)
    for (let day = p.open.day * DAY; day < to; day += DAY) {
      if (day > from && to - day <= NIGHT) break; // coda della notte: già nel giorno prima
      slots[(day / DAY) % 7].push([Math.max(from, day) - day, to - day <= DAY + NIGHT ? to - day : DAY]);
    }
  }
  return Object.fromEntries(slots.map((list, d) => {
    list.sort((a, b) => a[0] - b[0]);
    const none = { closed: false, continuous: false, openMorning: "", closeMorning: "", openAfternoon: "", closeAfternoon: "" };
    const [first, second] = list, last = list[list.length - 1];
    return [d, !first ? { ...none, closed: true }
      : !second ? { ...none, continuous: true, openMorning: hhmm(first[0]), closeAfternoon: hhmm(first[1]) }
      : { ...none, openMorning: hhmm(first[0]), closeMorning: hhmm(first[1]), openAfternoon: hhmm(second[0]), closeAfternoon: hhmm(last[1]) }];
  }));
}

// Sceglie sulla mappa il locale di una pausa, cercando vicino al punto stimato, e ricalcola il giro.
function openBreakPicker(rowIdx) {
  const row = state.result?.rows?.[rowIdx], lunch = row?.type === "lunch";
  if (!row) return;
  openMapPicker({
    lat: row.lat, lng: row.lng, breakType: row.type,
    saveAs: lunch ? "restaurant" : "rest", confirmLabel: "✓ Usa come tappa",
    onPick: ({ label, address, lat, lng, weeklyHours }) => {
      const spot = { customer: label || address.split(",")[0], address, lat, lng, weeklyHours, addressId: null }; // non proviene dall'archivio
      // PRANZO: resta posizionato a metà giornata dal planner, cambia SOLO il locale.
      if (lunch) { replanFromResult({ lunchBreak: true, lunchFixedSpot: spot }); return; }
      // SOSTA: scelta manuale (userPicked) → fermata fissa persistente, il replan ricalcola
      // tempi, deviazioni e ETA.
      const picked = { ...row, ...spot, location: "", placeAssigned: true, userPicked: true };
      replanFromResult({ rows: normalizeSavedRoute(state.result).rows.map((r, i) => i === rowIdx ? picked : r) });
    }
  });
}

// ── events ────────────────────────────────────────────────────────────────────

// I moduli scrivono SUBITO ogni modifica nello stato, prima di qualunque altro gestore: così
// aggiungere o togliere una tappa, aprire la mappa o cambiare scheda non cancella ciò che si è
// appena scritto.
function syncFormOf(el) {
  const form = el.closest?.("form");
  if (form?.id === "address-form") syncAddressForm(form);
}

function bindEvents() {
  document.getElementById("menu-btn")?.addEventListener("click", () => openMenu());
  document.getElementById("route-back").addEventListener("click", goBack);
  document.getElementById("route-share").addEventListener("click", () => shareRoute(state.result.id));
  document.querySelector(".tabs").addEventListener("click", e => {
    const b = e.target.closest("[data-tab]");
    if (b) {
      // Reset archive state when leaving archive tab
      if (b.dataset.tab !== "archive") {
        state.addressSearch = "";
        state.archiveShowAll = false;
      }
      openTab(b.dataset.tab);
    }
  });

  // Scatti di 5 minuti su TUTTI i campi orario. Si arrotonda quando il campo si CHIUDE (blur) e
  // di nuovo quando lo si legge: arrotondando a ogni "input" era impossibile scrivere un orario
  // da tastiera (il 3 di "08:37" diventava subito 08:05).
  document.addEventListener("blur", e => {
    const el = e.target;
    if (!el.matches || !el.matches('input[type="time"]') || !el.value) return;
    const snapped = snapTime5(el.value);
    if (snapped === el.value) return;
    el.value = snapped;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, true);

  app.addEventListener("input", e => syncFormOf(e.target));
  app.addEventListener("change", e => syncFormOf(e.target));

  app.addEventListener("input", e => {
    // google contacts search
    if (e.target.id === "gc-search" && state.googleContactsData) {
      const q = e.target.value;
      const cursor = e.target.selectionStart;
      state.googleContactsData.search = q;
      render();
      const inp = document.getElementById("gc-search");
      if (inp) { inp.focus(); inp.setSelectionRange(cursor, cursor); }
      return;
    }
    // saved routes: ricerca per nome — aggiorna solo la lista (input resta montato → focus stabile)
    if (e.target.id === "saved-search-name") {
      state.savedSearch.name = e.target.value;
      updateSavedList();
      return;
    }
    // saved routes: ricerca per tappa
    if (e.target.id === "saved-search-stop") {
      state.savedSearch.stop = e.target.value;
      updateSavedList();
      return;
    }
    // archive search — aggiorna solo la lista, MAI l'input: niente scroll-jump
    if (e.target.id === "archive-search") {
      const q = e.target.value;
      state.addressSearch = q;
      state.addresses = q ? rankAddressMatches(state.allAddresses, q) : [];
      const listEl = document.querySelector(".archive-list");
      if (listEl) listEl.innerHTML = buildArchiveListHTML();
      else renderArchive();
      // Conferma con server dopo 400 ms; aggiorna lista solo se i risultati cambiano
      clearTimeout(state._archiveSearchTimer);
      const prevIds = state.addresses.map(a => a.id).join(",");
      state._archiveSearchTimer = setTimeout(() => {
        refreshAddresses().then(() => {
          const newIds = state.addresses.map(a => a.id).join(",");
          if (newIds !== prevIds) {
            const el = document.querySelector(".archive-list");
            if (el) el.innerHTML = buildArchiveListHTML();
          }
        });
      }, 400);
    }
  });

  app.addEventListener("change", e => {
    // saved routes: filtri data / condivisione — aggiorna solo la lista
    if (e.target.id === "saved-search-from") { state.savedSearch.dateFrom = e.target.value; updateSavedList(); return; }
    if (e.target.id === "saved-search-to") { state.savedSearch.dateTo = e.target.value; updateSavedList(); return; }
    if (e.target.id === "saved-search-shared") { state.savedSearch.shared = e.target.value; updateSavedList(); return; }
    // saved routes: sposta un giro in una cartella (o toglilo) — sincronizzato
    const moveSel = e.target.closest("[data-move-route]");
    if (moveSel) {
      const id = moveSel.dataset.moveRoute;
      const val = moveSel.value;
      (async () => {
        try {
          await api(`/api/routes/${id}/folder`, { method: "PUT", body: JSON.stringify({ folderId: val || null }) });
          await refreshSavedRoutes();
          renderSaved(); // il giro può lasciare la vista corrente: re-render completo
          showToast(val ? "Spostato nella cartella" : "Tolto dalla cartella");
        } catch (err) { showToast(err.message); }
      })();
      return;
    }
  });

  app.addEventListener("pointerdown", mdPointerDown);

  app.addEventListener("click", async e => {
    const tabJump = e.target.closest("[data-tab-jump]");
    if (tabJump) { setActiveTab(tabJump.dataset.tabJump); return; }
    if (e.target.closest("#md-reopen")) { state.planOpen = true; setActiveTab("multiday"); return; }

    if (e.target.closest("#copy-md-debug-btn")) {
      const log = state.resultMultiDay?.debug;
      if (!log?.length) { showToast("Nessuna diagnostica disponibile"); return; }
      navigator.clipboard.writeText(log.join("\n")).then(() => showToast("Diagnostica copiata")).catch(() => showToast("Errore copia"));
      return;
    }

    // show all archive contacts
    if (e.target.closest("#show-all-addresses")) {
      state.archiveShowAll = true;
      await refreshAllData();
      renderArchive();
      return;
    }

    // hide / reset archive
    if (e.target.closest("#hide-all-addresses")) {
      state.archiveShowAll = false;
      state.addressSearch = "";
      state.addresses = [];
      renderArchive();
      return;
    }

    if (e.target.closest("#refresh-routes")) {
      const [routesOk, foldersOk] = await Promise.all([refreshSavedRoutes(), refreshFolders()]);
      if (state.activeTab === "saved") renderSaved();
      showToast(routesOk && foldersOk ? "Aggiornato" : "Elenco non aggiornato: controlla la connessione e riprova");
      return;
    }

    // cartelle: crea
    if (e.target.closest("#folder-create")) {
      const name = window.prompt("Nome della nuova cartella:");
      if (name && name.trim()) {
        try {
          await api("/api/folders", { method: "POST", body: JSON.stringify({ name: name.trim() }) });
          await refreshFolders();
          renderSaved();
        } catch (err) { showToast(err.message); }
      }
      return;
    }
    // cartelle: apri
    const folderOpenBtn = e.target.closest("[data-folder-open]");
    if (folderOpenBtn) {
      state.savedFolderId = folderOpenBtn.dataset.folderOpen;
      renderSaved();
      return;
    }
    // cartelle: torna alla radice
    if (e.target.closest("#saved-folder-back")) {
      state.savedFolderId = null;
      renderSaved();
      return;
    }
    // cartelle: rinomina
    const folderRenBtn = e.target.closest("[data-folder-rename]");
    if (folderRenBtn) {
      const fld = folderById(folderRenBtn.dataset.folderRename);
      if (!fld) return;
      const name = window.prompt("Nuovo nome cartella:", fld.name);
      if (name && name.trim()) {
        try {
          await api(`/api/folders/${fld.id}`, { method: "PUT", body: JSON.stringify({ name: name.trim() }) });
          await refreshFolders();
          renderSaved();
        } catch (err) { showToast(err.message); }
      }
      return;
    }
    // cartelle: elimina (i giri NON vengono cancellati → tornano "senza cartella")
    const folderDelBtn = e.target.closest("[data-folder-delete]");
    if (folderDelBtn) {
      const fld = folderById(folderDelBtn.dataset.folderDelete);
      if (!fld) return;
      const n = routesInFolder(fld.id).length;
      if (!confirm(`Eliminare la cartella "${fld.name}"?${n ? ` I ${n} giri torneranno "senza cartella".` : ""}`)) return;
      try {
        await api(`/api/folders/${fld.id}`, { method: "DELETE" });
        if (String(state.savedFolderId) === String(fld.id)) state.savedFolderId = null;
        await refreshFolders();
        await refreshSavedRoutes(); // i giri hanno perso l'assegnazione
        renderSaved();
        showToast("Cartella eliminata");
      } catch (err) { showToast(err.message); }
      return;
    }
    // ricerca: azzera filtri
    if (e.target.closest("#saved-search-clear")) {
      state.savedSearch = { name: "", dateFrom: "", dateTo: "", stop: "", shared: "all" };
      renderSaved();
      return;
    }

    const shareRouteBtn = e.target.closest("[data-share-route]");
    if (shareRouteBtn) {
      await shareRoute(shareRouteBtn.dataset.shareRoute);
      return;
    }

    const renameRoute = e.target.closest("[data-rename-route]");
    if (renameRoute) {
      const id = renameRoute.dataset.renameRoute;
      const current = state.savedRoutes.find(r => String(r.id) === String(id))?.name || "";
      const name = window.prompt("Nuovo nome giro:", current)?.trim();
      if (!name) return;
      try {
        await api(`/api/routes/${id}`, { method: "PUT", body: JSON.stringify({ name }) });
        if (String(state.result?.id) === String(id)) state.result.name = name;
        await refreshSavedRoutes();
        renderSaved();
      } catch (err) { showToast(err.message); }
      return;
    }

    const deleteRoute = e.target.closest("[data-delete-route]");
    if (deleteRoute) {
      if (!confirm("Eliminare questo giro?")) return;
      const id = deleteRoute.dataset.deleteRoute;
      try {
        await api(`/api/routes/${id}`, { method: "DELETE" });
        // Se era aperto, un ricalcolo lo avrebbe fatto riapparire.
        if (String(state.result?.id) === String(id)) Object.assign(state, { result: null, giroTab: null });
        dropMarks(id);
        await refreshSavedRoutes();
        renderSaved();
      } catch (err) { showToast(err.message); }
      return;
    }

    const duplicate = e.target.closest("[data-duplicate-route]");
    if (duplicate) {
      try {
        await duplicateRoute(duplicate.dataset.duplicateRoute);
        renderSaved();
        showToast("Giro duplicato");
      } catch (err) { showToast(err.message); }
      return;
    }

    const openRoute = e.target.closest("[data-open-route]");
    if (openRoute) {
      await openSavedRoute(openRoute.dataset.openRoute);
      return;
    }

    if (e.target.closest("#plan-route")) { await planCurrentRoute(); return; }
    if (e.target.closest("#plan-multiday")) { await planMultiDayAction(); return; }
    if (e.target.closest("#md-save")) { await mdSavePlan(); return; }
    if (e.target.closest("#md-create-routes")) { await mdCreateRoutes(); return; }
    const mdRecalcSaved = e.target.closest("[data-md-recalc-saved]");
    if (mdRecalcSaved) { await recalcSavedMultiDay(mdRecalcSaved.getAttribute("data-md-recalc-saved")); return; }
    const mdDelSaved = e.target.closest("[data-md-del-saved]");
    if (mdDelSaved) { await deleteSavedMultiDay(mdDelSaved.getAttribute("data-md-del-saved")); return; }
    const mdUpBtn = e.target.closest("[data-md-up]");
    if (mdUpBtn) { mdMove(mdUpBtn.getAttribute("data-md-up"), "up"); return; }
    const mdDownBtn = e.target.closest("[data-md-down]");
    if (mdDownBtn) { mdMove(mdDownBtn.getAttribute("data-md-down"), "down"); return; }
    if (e.target.closest("#md-recalc")) { await planMultiDayRecalc(); return; }
    const checkOpening = e.target.closest("[data-check-opening]");
    if (checkOpening) {
      const id = checkOpening.dataset.checkOpening;
      const statusEl = document.getElementById(`opening-status-${id}`);
      if (!statusEl) return;
      if (statusEl.style.display !== "none") { statusEl.style.display = "none"; return; }
      statusEl.style.display = "block";
      statusEl.textContent = "⏳ Verifica in corso…";
      try {
        const data = await api(`/api/addresses/${id}/opening`); // senza data = adesso, in Italia
        const status = data.isOpen === true ? "🟢 Aperto ora" : data.isOpen === false ? "🔴 Chiuso ora" : "⚫ Orari non indicati su Google";
        statusEl.innerHTML = `<span class="opening-badge">${status}</span>${data.dayText ? `<span class="opening-hours-today">${escapeHtml(data.dayText)}</span>` : ""}`;
      } catch (err) {
        statusEl.textContent = err.message || "Orari non disponibili";
      }
      return;
    }

    const editAddr = e.target.closest("[data-edit-address]");
    if (editAddr) {
      const addr = state.allAddresses.find(a => String(a.id) === editAddr.dataset.editAddress) || state.addresses.find(a => String(a.id) === editAddr.dataset.editAddress);
      if (!addr || addr.id == null) { showToast("Contatto non trovato, riprova"); return; } // niente form senza id → niente doppione al salvataggio
      openAddressForm(addr);
      return;
    }

    // Costs: add operator
    if (e.target.closest("#rv-add-operator")) {
      const r = state.resultCostRates || defaultCostRates();
      const ops = [...(r.operators || [{ workHourRate: r.workHourRate ?? 22 }])];
      if (ops.length < 8) ops.push({ workHourRate: ops[ops.length - 1]?.workHourRate ?? state.settings.workHourRate ?? 22 });
      state.resultCostRates = { ...r, operators: ops };
      renderResult();
      return;
    }
    // Costs: remove operator
    const removeOp = e.target.closest("[data-remove-operator]");
    if (removeOp) {
      const idx = Number(removeOp.dataset.removeOperator);
      const r = state.resultCostRates || defaultCostRates();
      const ops = [...(r.operators || [])];
      if (ops.length > 1) ops.splice(idx, 1);
      state.resultCostRates = { ...r, operators: ops };
      renderResult();
      return;
    }

    // Archive: start select mode (carica tutti i contatti se non già visibili)
    if (e.target.closest("#archive-start-select")) {
      if (!state.archiveShowAll && !state.addressSearch) {
        state.archiveShowAll = true;
        await refreshAllData();
      }
      state.archiveSelectMode = true;
      state.archiveSelected = new Set();
      state.archiveDeletePending = null;
      renderArchive();
      return;
    }
    // Archive: cancel select mode
    if (e.target.closest("#archive-cancel-select")) {
      state.archiveSelectMode = false;
      state.archiveSelected = new Set();
      renderArchive();
      return;
    }
    // Archive: select all
    if (e.target.closest("#archive-select-all")) {
      if (state.archiveSelected.size === state.addresses.length) {
        state.archiveSelected = new Set();
      } else {
        state.archiveSelected = new Set(state.addresses.map(a => String(a.id)));
      }
      renderArchive();
      return;
    }
    // Archive: bulk delete selected
    if (e.target.closest("#archive-delete-selected")) {
      const ids = [...state.archiveSelected];
      if (!ids.length) return;
      if (!confirm(`Eliminare ${ids.length === 1 ? "il contatto selezionato" : `i ${ids.length} contatti selezionati`}? Non si può annullare.`)) return;
      showSpinner(`Eliminazione ${ids.length} contatt${ids.length === 1 ? "o" : "i"}…`);
      try {
        // Pochi alla volta: con molti contatti insieme il database rifiutava una parte delle richieste.
        const failed = [];
        for (let i = 0; i < ids.length; i += 5) {
          await Promise.all(ids.slice(i, i + 5).map(id => api(`/api/addresses/${id}`, { method: "DELETE" }).catch(err => failed.push({ id, err }))));
        }
        await refreshAllData();
        state.archiveSelected = new Set(failed.map(f => f.id));
        state.archiveSelectMode = failed.length > 0;
        const done = ids.length - failed.length;
        showToast(failed.length ? `${done} eliminati, ${failed.length} no: ${failed[0].err.message}` : `${done} contatt${done === 1 ? "o eliminato" : "i eliminati"}`, failed.length ? 5000 : undefined);
      } finally {
        hideSpinner();
        renderArchive();
      }
      return;
    }
    // Archive: toggle card in select mode
    const selCard = e.target.closest("[data-select-address]");
    if (selCard && state.archiveSelectMode) {
      const id = String(selCard.dataset.selectAddress);
      if (state.archiveSelected.has(id)) state.archiveSelected.delete(id);
      else state.archiveSelected.add(id);
      renderArchive();
      return;
    }
    // Archive: single delete (first click → pending confirm)
    const delAddr = e.target.closest("[data-delete-address]");
    if (delAddr) {
      state.archiveDeletePending = String(delAddr.dataset.deleteAddress);
      renderArchive();
      return;
    }
    // Archive: confirm single delete
    const confirmDel = e.target.closest("[data-confirm-delete-address]");
    if (confirmDel) {
      const id = confirmDel.dataset.confirmDeleteAddress;
      try {
        await api(`/api/addresses/${id}`, { method: "DELETE" });
        state.archiveDeletePending = null;
        await refreshAllData();
        renderArchive();
        showToast("Contatto eliminato");
      } catch (err) {
        state.archiveDeletePending = null;
        showToast("Errore: " + err.message);
        renderArchive();
      }
      return;
    }
    // Archive: cancel single delete
    if (e.target.closest("[data-cancel-delete-address]")) {
      state.archiveDeletePending = null;
      renderArchive();
      return;
    }

    const vcalNav = e.target.closest("[data-vcal-nav]");
    if (vcalNav) {
      const [addrId, y, m] = vcalNav.dataset.vcalNav.split(":");
      state.visitCalendar[addrId] = { year: Number(y), month: Number(m) };
      const calContainer = vcalNav.closest(".visit-history-details");
      if (calContainer) {
        const body = calContainer.querySelector(".visit-cal-body");
        if (body) body.innerHTML = renderVisitCalendar(addrId);
      }
      return;
    }

    const visitRow = e.target.closest("[data-load-route]");
    if (visitRow) {
      await openSavedRoute(visitRow.dataset.loadRoute);
      return;
    }

    if (e.target.closest("#new-address")) { openAddressForm(null); return; }
    if (e.target.closest("#cancel-address")) { closeAddressForm(); return; }

    if (e.target.closest("#use-current-pos")) { useCurrentPosition(); return; }
    if (e.target.closest("#open-map-picker")) {
      syncAddressForm();
      openMapPicker({
        lat: state.addressForm.lat, lng: state.addressForm.lng, pointOnly: true,
        onPick: ({ lat, lng, address, place }) => {
          if (place) { applyPlaceToForm(place, { moved: true }); return; }
          setCoordFields(lat, lng, address);
          showToast("Posizione aggiornata");
        }
      });
      return;
    }

    if (e.target.closest("#complete-with-maps-btn")) { completeWithMaps(); return; }
    if (hoursClick(e)) { syncFormOf(e.target); return; }

    if (e.target.closest("#import-contacts")) {
      await importFromContactPicker();
      return;
    }

    if (e.target.closest("#import-google-contacts")) {
      await importFromGoogleContacts();
      return;
    }

    if (e.target.closest("#gc-back") || e.target.closest("#gc-back-btn")) {
      state.googleContactsData = null;
      setActiveTab("archive");
      return;
    }

    if (e.target.closest("#gc-toggle-all")) {
      const data = state.googleContactsData;
      if (!data) return;
      data.allSelected = !data.allSelected;
      data.contacts.forEach(c => { c._selected = data.allSelected; });
      render();
      return;
    }

    if (e.target.closest("#gc-confirm-btn")) {
      const data = state.googleContactsData;
      if (!data) return;
      const selected = data.contacts.filter(c => c._selected).map(c => { const copy = { ...c }; delete copy._dup; delete copy._selected; return copy; });
      if (!selected.length) { showToast("Nessun contatto selezionato"); return; }
      state.googleContactsData = null;
      startImportWizard(selected);
      return;
    }

    if (e.target.classList.contains("gc-cb")) {
      const data = state.googleContactsData;
      if (!data) return;
      const idx = Number(e.target.dataset.idx);
      data.contacts[idx]._selected = e.target.checked;
      data.allSelected = data.contacts.every(c => c._selected);
      // aggiorna solo contatore e pulsante senza re-render completo
      const countEl = document.querySelector(".stop-meta b");
      const confirmBtn = document.querySelector("#gc-confirm-btn");
      const toggleBtn = document.querySelector("#gc-toggle-all");
      const selectedCount = data.contacts.filter(c => c._selected).length;
      if (countEl?.closest(".stop-meta")) {
        const meta = document.querySelector("[style*='padding:2px']");
        if (meta) meta.innerHTML = selectedCount > 0 ? `<b>${selectedCount}</b> selezionati` : "Nessun contatto selezionato";
      }
      if (confirmBtn) { confirmBtn.disabled = selectedCount === 0; confirmBtn.textContent = `Importa ${selectedCount > 0 ? selectedCount : ""} selezionati →`; }
      if (toggleBtn) toggleBtn.textContent = data.allSelected ? "Deseleziona tutti" : "Seleziona tutti";
      return;
    }

  });

  // Auto-detect phone/email from notes
  app.addEventListener("blur", e => {
    if (e.target.id !== "contact-notes") return;
    const text = e.target.value || "";
    const emailField = document.querySelector("#address-form [name=email]");
    const phoneField = document.querySelector("#address-form [name=phone]");
    if (emailField && !emailField.value) {
      const emailMatch = text.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
      if (emailMatch) { emailField.value = emailMatch[0]; showToast("Email trovata nelle note"); }
    }
    if (phoneField && !phoneField.value) {
      const phoneMatch = text.match(/(?:\+39[\s.-]?)?(?:0\d{1,4}[\s.\-]?\d{4,8}|3\d{2}[\s.\-]?\d{6,7})/);
      if (phoneMatch) { phoneField.value = phoneMatch[0].trim(); showToast("Telefono trovato nelle note"); }
    }
  }, true);

  app.addEventListener("change", e => {
    if (e.target.id === "vcf-input") {
      const file = e.target.files?.[0];
      if (file) importFromVcf(file).catch(() => showToast("Errore lettura file"));
    }

    const reschedule = e.target.closest("[data-reschedule-route]");
    if (reschedule) {
      const id = reschedule.dataset.rescheduleRoute;
      onDateSettled(reschedule, () => state.savedRoutes.find(r => String(r.id) === String(id))?.scheduledDate || "", date => rescheduleSavedRoute(id, date));
    }
  });

  app.addEventListener("submit", async e => {
    e.preventDefault();
    if (e.target.id === "address-form") {
      try {
        const saved = await saveAddressForm(e.target);
        if (saved && state.importWizard) advanceWizard(true);
      } catch (err) { showToast(err.message); }
    }
  });

  app.addEventListener("click", e => {
    if (e.target.id === "wizard-skip") {
      state.importWizard.skipped++;
      advanceWizard(false);
    }
    if (e.target.id === "wizard-abort") {
      const w = state.importWizard;
      state.importWizard = null;
      state.addressForm = { ...emptyForm };
      renderArchive();
      showToast(`Importazione interrotta — ${w.saved} contatti salvati`);
    }
  });

  // Lazy rendering storico visite: il contenuto del calendario viene generato
  // solo quando l'utente apre il <details>, non per tutti i contatti insieme.
  // Usa capture perché toggle non fa bubble.
  app.addEventListener("toggle", e => {
    const det = e.target;
    if (!det.classList?.contains("visit-history-details")) return;
    const addrId = det.dataset.calAddr;
    if (!addrId) return;
    if (det.open) {
      if (state.visitCalendar[addrId] === undefined) state.visitCalendar[addrId] = {};
      const body = det.querySelector(".visit-cal-body");
      if (body && !body.querySelector(".vcal, .visit-history-empty")) {
        body.innerHTML = renderVisitCalendar(addrId);
      }
    } else {
      delete state.visitCalendar[addrId];
    }
  }, true);
}

// ── auth screen ───────────────────────────────────────────────────────────────

function renderLoginForm() {
  return `<form class="auth-form" novalidate>
    <label class="field">Username<input name="username" autocomplete="username" /></label>
    <label class="field">Password<input name="password" type="password" autocomplete="current-password" /></label>
    <label class="auth-remember"><input type="checkbox" name="remember" checked /> Ricordami su questo dispositivo</label>
    <p class="auth-error"></p>
    <button class="btn primary" type="submit" style="width:100%">Accedi</button>
  </form>`;
}

function renderRegisterForm() {
  return `<form class="auth-form" novalidate>
    <label class="field">Username<input name="username" autocomplete="username" /></label>
    <label class="field">Password<input name="password" type="password" autocomplete="new-password" /></label>
    <p class="auth-error"></p>
    <button class="btn primary" type="submit" style="width:100%">Crea account</button>
    <p class="auth-hint">Minimo 6 caratteri per la password</p>
  </form>`;
}

function renderSetupForm() {
  return `<form class="auth-form" novalidate>
    <label class="field">Username<input name="username" autocomplete="username" /></label>
    <label class="field">Password<input name="password" type="password" autocomplete="new-password" /></label>
    <p class="auth-error"></p>
    <button class="btn primary" type="submit" style="width:100%">Configura e accedi</button>
    <p class="auth-hint">I tuoi dati esistenti verranno associati a questo account.</p>
  </form>`;
}

function renderAuthScreen(isSetup = false) {
  document.body.classList.add("auth-only"); // nasconde header/tab dell'UI operativa
  let activeTab = isSetup ? "setup" : "login";

  const renderInner = () => {
    app.innerHTML = `
      <div class="auth-screen">
        <div class="auth-card">
          <div class="auth-logo">${_svg('<polygon points="3 11 22 2 13 21 11 13 3 11"/>',24)} Percorsi Lavoro</div>
          ${isSetup
            ? `<p class="auth-subtitle">Prima configurazione — crea il tuo account</p>`
            : `<div class="auth-tabs">
                <button class="auth-tab ${activeTab === 'login' ? 'active' : ''}" data-tab="login">Accedi</button>
                <button class="auth-tab ${activeTab === 'register' ? 'active' : ''}" data-tab="register">Registrati</button>
              </div>`
          }
          ${activeTab === "setup" ? renderSetupForm() : activeTab === "login" ? renderLoginForm() : renderRegisterForm()}
        </div>
      </div>`;

    app.querySelectorAll(".auth-tab").forEach(btn => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.tab;
        renderInner();
      });
    });

    const form = app.querySelector(".auth-form");
    if (form) {
      form.addEventListener("submit", async e => {
        e.preventDefault();
        const errEl = form.querySelector(".auth-error");
        const btn = form.querySelector("[type=submit]");
        const username = (form.querySelector("[name=username]")?.value || "").trim();
        const password = form.querySelector("[name=password]")?.value || "";
        const remember = form.querySelector("[name=remember]")?.checked ?? true;
        if (!username || !password) {
          if (errEl) errEl.textContent = "Inserisci username e password.";
          return;
        }
        if ((activeTab === "register" || isSetup) && password.length < 6) {
          if (errEl) errEl.textContent = "La password deve essere di almeno 6 caratteri.";
          return;
        }
        btn.disabled = true;
        try {
          const path = isSetup ? "/api/auth/setup" : activeTab === "login" ? "/api/auth/login" : "/api/auth/register";
          // Use absolute URL to avoid Safari PWA relative-URL bug ("The string did not match the expected pattern.")
          const endpoint = window.location.origin + path;
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password, remember }),
            signal: timeoutSignal(30000)   // ampio: un DB Postgres "in pausa" può metterci 20-30s a svegliarsi
          });
          const result = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(result.error || `Errore server (${res.status})`);
          await onLoginOk(result);
        } catch (err) {
          const aborted = err?.name === "AbortError" || /abort/i.test(err?.message || "");
          if (errEl) errEl.textContent = aborted
            ? "Server non raggiungibile — si sta avviando, riprova tra qualche secondo"
            : (err.message === "The string did not match the expected pattern." ? "Errore di rete — riprova" : err.message);
        } finally {
          btn.disabled = false;
        }
      });
    }
  };

  renderInner();
}

// ── init ──────────────────────────────────────────────────────────────────────

async function initApp() {
  await loadInitialData();
  updateGreeting();
  render();
}

// Bonifica UNA-TANTUM: le modifiche fatte offline nelle settimane di guasto sono
// rimaste nell'outbox durabile (IndexedDB) — al primo login utile le spediamo al
// server, così non si perde nulla. Dopo, l'outbox non viene più alimentato.
async function _bonificaOutbox() {
  try {
    const pending = await idbGetAll("outbox");
    if (!pending.length) return false;
    showToast(`Invio di ${pending.length} modifiche fatte offline…`);
    state._syncEnabled = true; // sblocca la guardia legacy di flushOutbox
    await flushOutbox();
    const left = await idbGetAll("outbox");
    showToast(left.length
      ? `${left.length} modifiche non ancora inviate — riproverò al prossimo avvio`
      : "Modifiche offline inviate al server ✓");
    return left.length < pending.length;
  } catch { return false; }
}

// Login riuscito (o sessione valida all'avvio): entra in modalità operativa.
async function onLoginOk(user) {
  // È entrato un altro account senza ricaricare l'app: giro aperto e modulo sono dell'utente di prima.
  if (state._lastUserId != null && state._lastUserId !== user.id) { window.location.reload(); return; }
  state._lastUserId = user.id;
  state.user = user;
  state._authVerified = true;
  state._syncEnabled = true;
  document.body.classList.remove("auth-only");
  await initApp();
  hideSplash();
  sendMarks(); // tappe segnate senza rete e rimaste sul telefono
  try { localStorage.setItem("_lastSync", new Date().toISOString()); } catch {}
  _bonificaOutbox().then((sent) => {
    if (!sent) return;
    // dopo l'invio delle modifiche offline, ricarica le liste (gli id possono cambiare)
    Promise.all([refreshAddressesForRoute(), refreshSavedRoutes(), refreshMultiDayPlans(), refreshFolders()])
      .then(() => render()).catch(() => {});
  }).catch(() => {});
  // RECUPERO era local-first: se l'account sul server è VUOTO ma questo dispositivo
  // ha ancora giri/contatti in IndexedDB (mai riusciti a salire durante il guasto),
  // proponi di caricarli ora. Il rifiuto viene ricordato (resta il pulsante in Account).
  try {
    const serverVuoto = (state.savedRoutes || []).length === 0 && (state.allAddresses || []).length === 0;
    let rifiutato = false; try { rifiutato = localStorage.getItem("_recuperoRifiutato") === "1"; } catch {}
    if (serverVuoto && !rifiutato) {
      const counts = await _localDataCounts();
      if (counts.routes > 0 || counts.addresses > 0) {
        const ok = window.confirm(`Su questo dispositivo ci sono ${counts.routes} giri e ${counts.addresses} contatti che non sono ancora sul tuo account.\n\nVuoi caricarli adesso sul server?`);
        if (ok) await recuperaDatiDispositivo();
        else { try { localStorage.setItem("_recuperoRifiutato", "1"); } catch {} showToast("Puoi recuperarli quando vuoi da Menu → Account"); }
      }
    }
  } catch { /* il pulsante manuale in Account resta disponibile */ }
  let tok = null; try { tok = sessionStorage.getItem("pendingShareImport"); } catch {}
  if (tok) handleShareImport(tok);
}

// Conta i dati locali (IndexedDB) rimasti su questo dispositivo dall'era local-first.
async function _localDataCounts() {
  try {
    const [a, r] = await Promise.all([idbGetAll("addresses"), idbGetAll("routes")]);
    return { addresses: a.length, routes: r.length };
  } catch { return { addresses: 0, routes: 0 }; }
}

// RECUPERO: carica sull'account corrente i dati rimasti in IndexedDB. IDEMPOTENTE:
// salta ciò che sul server c'è già (contatti per indirizzo+cliente, giri per nome+data,
// cartelle/piani per nome) — si può rilanciare senza creare doppioni. Gli `addressId`
// delle tappe vengono RIMAPPATI sui nuovi id d'archivio del server (senza questo si
// romperebbe lo storico visite dei clienti).
async function recuperaDatiDispositivo() {
  showSpinner("Recupero dei dati dal dispositivo…");
  try {
    const [locAddr, locRoutes, locFolders, locPlans, locSettings] = await Promise.all([
      idbGetAll("addresses").catch(() => []),
      idbGetAll("routes").catch(() => []),
      idbGetAll("folders").catch(() => []),
      idbGetAll("multiday_plans").catch(() => []),
      idbGet("settings", "main").then(s => s?.value || null).catch(() => null)
    ]);
    const [srvAddr, srvRoutes, srvFolders, srvPlans] = await Promise.all([
      api("/api/addresses"), api("/api/routes"), api("/api/folders"), api("/api/multiday-plans").catch(() => [])
    ]);

    // 1) Contatti (con mappa vecchioId → nuovoId per il remap delle tappe)
    const akey = a => `${(a.fullAddress || "").trim().toLowerCase()}|${(a.customer || "").trim().toLowerCase()}`;
    const srvByKey = new Map(srvAddr.map(a => [akey(a), a.id]));
    const idRemap = new Map();
    let nA = 0;
    for (const a of locAddr) {
      const k = akey(a);
      if (srvByKey.has(k)) { if (a.id != null) idRemap.set(a.id, srvByKey.get(k)); continue; }
      const { id: _oldId, ...body } = a;
      const created = await api("/api/addresses", { method: "POST", body: JSON.stringify(body) });
      if (a.id != null && created?.id != null) idRemap.set(a.id, created.id);
      srvByKey.set(k, created?.id);
      nA++;
    }

    // 2) Cartelle
    const fRemap = new Map();
    const srvFolderByName = new Map(srvFolders.map(f => [(f.name || "").trim().toLowerCase(), f.id]));
    for (const f of locFolders) {
      const k = (f.name || "").trim().toLowerCase();
      if (srvFolderByName.has(k)) { fRemap.set(f.id, srvFolderByName.get(k)); continue; }
      const created = await api("/api/folders", { method: "POST", body: JSON.stringify({ name: f.name }) }).catch(() => null);
      if (created?.id != null) { fRemap.set(f.id, created.id); srvFolderByName.set(k, created.id); }
    }

    // 3) Giri (tappe rimappate sui nuovi id d'archivio)
    const rkey = r => `${(r.name || "").trim().toLowerCase()}|${r.scheduledDate || ""}`;
    const srvRouteKeys = new Set(srvRoutes.map(rkey));
    const remapStops = arr => Array.isArray(arr)
      ? arr.map(s => (s && s.addressId != null && idRemap.has(s.addressId)) ? { ...s, addressId: idRemap.get(s.addressId) } : s)
      : arr;
    let nR = 0;
    for (const rec of locRoutes) {
      const flat = _routeRecordToFlat(rec);
      if (srvRouteKeys.has(rkey(flat))) continue;
      const { id: _oldId, ...body } = flat;
      body.rows = remapStops(body.rows);
      body.plannedStops = remapStops(body.plannedStops);
      body.stops = remapStops(body.stops);
      const created = await api("/api/routes", { method: "POST", body: JSON.stringify(body) });
      const fid = rec.folderId != null ? (fRemap.get(rec.folderId) ?? null) : null;
      if (created?.id != null && fid != null) {
        await api(`/api/routes/${created.id}/folder`, { method: "PUT", body: JSON.stringify({ folderId: fid }) }).catch(() => {});
      }
      srvRouteKeys.add(rkey(flat));
      nR++;
    }

    // 4) Piani multi-giorno
    const pkey = p => (p.name || "").trim().toLowerCase();
    const srvPlanKeys = new Set(srvPlans.map(pkey));
    for (const p of locPlans) {
      if (srvPlanKeys.has(pkey(p))) continue;
      srvPlanKeys.add(pkey(p)); // evita doppioni tra due piani locali con lo stesso nome
      const payload = { ...(p.payload || {}) };
      payload.stops = remapStops(payload.stops);
      await api("/api/multiday-plans", { method: "POST", body: JSON.stringify({ name: p.name, payload }) }).catch(() => {});
    }

    // 5) Impostazioni personali
    if (locSettings) await api("/api/settings", { method: "PUT", body: JSON.stringify(locSettings) }).catch(() => {});

    await loadInitialData();
    hideSpinner();
    render();
    showToast(`Recupero completato: ${nR} giri e ${nA} contatti caricati sul tuo account ✓`);
  } catch (e) {
    hideSpinner();
    showToast("Recupero non completato (" + e.message + ") — riprova da Menu → Account");
  }
}

// Server irraggiungibile all'avvio: schermata chiara con Riprova — MAI silenzio.
function renderServerDown(detail) {
  document.body.classList.add("auth-only");
  app.innerHTML = `
    <div class="auth-screen">
      <div class="auth-card">
        <div class="auth-logo">${_svg('<polygon points="3 11 22 2 13 21 11 13 3 11"/>',24)} Percorsi Lavoro</div>
        <p class="auth-subtitle">Il server non risponde in questo momento${detail ? ` (${escapeHtml(detail)})` : ""}.</p>
        <p class="auth-hint">I tuoi dati sono al sicuro sul server. Controlla la connessione e riprova.</p>
        <button class="btn primary" id="retry-boot" style="width:100%">Riprova</button>
      </div>
    </div>`;
  app.querySelector("#retry-boot")?.addEventListener("click", () => {
    showToast("Riprovo…");
    init().catch(() => renderServerDown());
  });
}

async function init() {
  const shareTokenMatch = window.location.pathname.match(/^\/share\/([a-zA-Z0-9_-]+)/);
  if (shareTokenMatch) {
    try { sessionStorage.setItem("pendingShareImport", shareTokenMatch[1]); } catch {}
    history.replaceState(null, "", "/");
  }

  // ONLINE-FIRST (v5.080): il login è la porta d'ingresso, il server è la fonte dei
  // dati — come prima della v5.065. Niente utente fittizio, niente modalità locale.
  try {
    const meRes = await fetch(window.location.origin + "/api/auth/me", { signal: timeoutSignal(15000) });
    if (meRes.ok) {
      const me = await meRes.json().catch(() => ({}));
      await onLoginOk(me);
      return;
    }
    // 401: nessuna sessione → login (o setup se non esistono ancora utenti)
    const body = await meRes.json().catch(() => ({}));
    hideSplash();
    renderAuthScreen(body.setup === true);
  } catch (err) {
    hideSplash();
    renderServerDown(err?.name === "AbortError" ? "timeout" : "");
  }
}

applyTheme();
// Follow OS dark/light preference in real time when set to "auto"
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if ((state.themeMode || "auto") === "auto") applyTheme();
});
bindEvents();

// Tornata la connessione: se restano modifiche offline in coda (periodo di guasto),
// riprova a inviarle. Online-first: nessun'altra logica di sync in background.
window.addEventListener("online", () => { if (state.user) { sendMarks(); _bonificaOutbox().catch(() => {}); } });

// Sul telefono l'app installata resta in memoria per giorni: tornandoci si riallineano la data
// proposta e i dati, e si controlla se è uscita una versione nuova.
let _swRegistration = null;
let _hiddenSince = 0;
function onAppResume() {
  refreshFormDay();
  if (!state.user) return;
  const newDay = state.routesDay && state.routesDay !== toISODate();
  // Riaperta il giorno dopo col giro di ieri aperto dentro "Oggi": si torna alla prossima tappa di oggi
  if (newDay && state.giroTab === "today" && !pendingWords().length) {
    if (state.activeTab === "result") goBack(); else closeInside("today");
  }
  sendMarks();
  if (newDay || (_hiddenSince && Date.now() - _hiddenSince >= 5 * 60000)) {
    _swRegistration?.update().catch(() => {});
    refreshSavedRoutesInBackground();
    refreshAddressesForRoute().then(refreshToday);
  }
  if (state.activeTab === "today") { updateGreeting(); refreshToday(); refreshTodayWeather(); }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { _hiddenSince = Date.now(); return; }
  onAppResume();
});
window.addEventListener("pageshow", e => { if (e.persisted) onAppResume(); });

// La versione nuova parte al ricaricamento: lo si propone, senza farlo da soli, perché si
// perderebbe il percorso che si sta scrivendo.
function showUpdateNotice() {
  if (document.getElementById("update-notice")) return;
  const el = document.createElement("div");
  el.id = "update-notice";
  el.className = "update-notice";
  el.innerHTML = `<span>È uscita una versione nuova dell'app.</span><button type="button" class="btn primary" id="update-now">Aggiorna</button><button type="button" class="btn icon-btn" id="update-later" title="Più tardi">${I.close(13)}</button>`;
  document.body.appendChild(el);
  el.querySelector("#update-now").onclick = () => window.location.reload();
  el.querySelector("#update-later").onclick = () => el.remove();
}

if ("serviceWorker" in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller); // al primo avvio non è un aggiornamento
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadController) showUpdateNotice(); });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/service-worker.js").then(reg => { _swRegistration = reg; }).catch(() => {});
  });
}

// SAFETY NET: qualunque cosa succeda nel boot, lo splash non deve restare per sempre.
setTimeout(() => { try { hideSplash(); } catch {} }, 9000);

init().catch(err => {
  try { hideSplash(); } catch {}
  app.innerHTML = `<section class="panel"><h2>Errore avvio</h2><div class="empty">${escapeHtml(err.message)}</div></section>`;
});
