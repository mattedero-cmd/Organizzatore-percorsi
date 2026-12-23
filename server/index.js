import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  initDb,
  listAddresses,
  getAddress,
  createAddress,
  updateAddress,
  deleteAddress,
  getSettings,
  updateSettings,
  saveRoute,
  listRoutes,
  getRoute,
  updateRoutePayload,
  updateRouteNotes,
  markStopsDone,
  renameRoute,
  routeNameExists,
  deleteRoute,
  listMultiDayPlans,
  saveMultiDayPlan,
  updateMultiDayPlan,
  deleteMultiDayPlan,
  listFolders,
  createFolder,
  renameFolder,
  deleteFolder,
  setRouteFolder,
  createUser,
  findUserByUsername,
  findUserById,
  getUserById,
  updateUserPassword,
  updateUserNickname,
  createSession,
  getSession,
  extendSession,
  deleteSession,
  hasAnyUser,
  assignOrphanedData,
  purgeExpiredSessions,
  purgeExpiredSharedRoutes,
  createSharedRoute,
  getSharedRoute,
  adminListUsers,
  adminListSessions,
  adminDeleteUserSessions,
  adminDeleteUser,
  adminGetStats,
  getDbMode,
  getDbPath,
  quickDbCheck
} from "./db.js";
import { hashPassword, verifyPassword, generateToken } from "./auth.js";
import { loadEnv } from "./env.js";
import { isLocated, isOpenAtTime, resolvePlace } from "./googleMapsService.js";
import { planRoute, todayInItaly } from "./planner.js";
import { planMultiDay } from "./multiDayPlanner.js";
import { routeShape } from "./googleMapsService.js";
import { attachWeather, shouldRefreshWeather } from "./weatherService.js";
import { trackCall, initApiStatsTable, getApiStats, getApiStatsDetail } from "./apiStats.js";
import { inspectOldDbs, importOldDb } from "./dbImport.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const publicDir = path.join(rootDir, "public");

// Handler globale: cattura eccezioni non gestite e le logga PRIMA che Vercel
// mostri "FUNCTION_INVOCATION_FAILED" — rende visibile la riga esatta del crash
// nei Vercel Function Logs anche quando il modulo muore durante il caricamento.
process.on("uncaughtException", (err) => {
  console.error("FATAL uncaughtException:", err?.stack || err);
  // Un processo con stato corrotto NON deve continuare a ricevere traffico da
  // "zombie" (richieste accettate e mai risposte): logga e poi esci, così la
  // piattaforma ricicla l'istanza pulita. (Bug confermato dalla diagnostica.)
  setTimeout(() => process.exit(1), 150).unref();
});
process.on("unhandledRejection", (reason) => {
  // Solo log: tutte le promise delle richieste sono ora catchate (v5.079) e il
  // watchdog chiude comunque ogni risposta rimasta aperta.
  console.error("FATAL unhandledRejection:", reason?.stack || reason);
});

loadEnv(rootDir);

// ── Lazy init ────────────────────────────────────────────────────────────────
// Su Vercel (serverless) il modulo viene caricato a ogni cold start.
// Un top-level `await initDb()` che aspetta una connessione Postgres può
// durare 30+ secondi; Vercel uccide la funzione dopo ~10s prima ancora che
// il catch possa girare → FUNCTION_INVOCATION_FAILED su ogni richiesta.
// Soluzione: l'init avviene alla PRIMA richiesta HTTP (lazy), con un timeout
// rapido sul pool pg (8s). Se fallisce, /api/health espone l'errore e ogni
// altra API risponde 503 invece di far crashare la funzione.
let _initialized = false;
let bootError = null;
let bootErrorAt = 0;

// Una sola inizializzazione, condivisa dalle richieste che arrivano insieme (all'avvio l'app ne fa
// diverse). Quando ognuna faceva la sua, bastava che una fallisse perché l'istanza rispondesse
// "database non raggiungibile" a tutti, anche se un'altra era riuscita.
let _initRunning = null;
async function ensureInit() {
  if (_initialized) return;
  // Un errore di boot non è per sempre: dopo 30s si riprova (il DB può essersi
  // svegliato nel frattempo). Prima un'istanza "avvelenata" rispondeva 503 a vita.
  if (bootError) {
    if (Date.now() - bootErrorAt < 30000) throw bootError;
    bootError = null;
  }
  _initRunning ||= (async () => {
    try {
      await initDb(rootDir);
      await initApiStatsTable();
      _initialized = true;
    } catch (err) {
      bootError = err;
      bootErrorAt = Date.now();
      console.error("BOOT FAILED — init DB/stats:", err);
      throw err;
    } finally {
      _initRunning = null;
    }
  })();
  return _initRunning;
}

const PORT = Number(process.env.PORT || 5174);

// Pulizia sessioni e link condivisione scaduti ogni 6 ore
setInterval(() => {
  purgeExpiredSessions().catch(console.error);
  purgeExpiredSharedRoutes().catch(console.error);
}, 6 * 60 * 60 * 1000).unref();
const HOST = process.env.HOST || (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg"
};

// Indirizzo di chi fa la richiesta. Su Vercel `socket.remoteAddress` è quello del proxy, uguale
// per tutti: con quello i limiti di accesso erano condivisi fra TUTTI gli utenti (10 accessi in
// 15 minuti bloccavano chiunque). `x-forwarded-for` lo scrive Vercel, non il client.
function clientIp(request) {
  return request.headers["x-forwarded-for"]?.split(",")[0].trim()
    || request.headers["x-real-ip"]
    || request.socket.remoteAddress
    || "unknown";
}

// ── Limite tentativi (in memoria) ─────────────────────────────────────────────
// Per l'accesso contano solo i tentativi FALLITI, per coppia indirizzo+utente, più un tetto
// largo per indirizzo (più persone dietro la stessa rete non devono bloccarsi a vicenda).
const loginAttempts = new Map(); // chiave → { count, resetAt }
const LOGIN_MAX_ATTEMPTS = 10;
const LOGIN_MAX_PER_IP = 60;
const REGISTER_MAX_PER_IP = 20;
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 min

function attemptsBlocked(key, max) {
  const entry = loginAttempts.get(key);
  return Boolean(entry && Date.now() <= entry.resetAt && entry.count >= max);
}

function countAttempt(key) {
  const now = Date.now();
  const entry = loginAttempts.get(key);
  if (!entry || now > entry.resetAt) loginAttempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  else entry.count++;
}

// Periodically clean up stale entries (every 30 min)
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of loginAttempts) {
    if (now > entry.resetAt) loginAttempts.delete(ip);
  }
}, 30 * 60 * 1000).unref();

// ── Admin authentication (stateless HMAC token — serverless-safe) ────────────
import { createHmac, timingSafeEqual } from "node:crypto";

const adminAttempts = new Map();
const ADMIN_MAX_ATTEMPTS = 3;
const ADMIN_LOCK_MS = 30 * 60 * 1000;
const ADMIN_SESSION_MS = 2 * 60 * 60 * 1000; // 2 ore

function checkAdminRateLimit(ip) {
  const now = Date.now();
  const entry = adminAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    adminAttempts.set(ip, { count: 1, resetAt: now + ADMIN_LOCK_MS });
    return true;
  }
  entry.count++;
  return entry.count <= ADMIN_MAX_ATTEMPTS;
}

function generateAdminToken() {
  const secret = process.env.ADMIN_SECRET || "";
  const expiresAt = Date.now() + ADMIN_SESSION_MS;
  const payload = String(expiresAt);
  const sig = createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function authenticateAdmin(request) {
  const token = request.headers["x-admin-token"] || "";
  if (!token) return false;
  const secret = process.env.ADMIN_SECRET || "";
  const dot = token.lastIndexOf(".");
  if (dot < 0) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  try {
    if (!timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex"))) return false;
  } catch { return false; }
  return Date.now() < Number(payload);
}

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "geolocation=(self), camera=(), microphone=()"
};

// Chiusura INFALLIBILE della risposta: mai lanciare, mai lasciare socket appesi.
// (v5.079 — su Vercel una risposta mai chiusa tiene l'invocazione appesa fino a
// ~300s: bastavano i bot con header sporchi per saturare le istanze Fluid.)
function forceEnd(response, status, payload) {
  try {
    if (response.writableEnded) return;
    if (!response.headersSent) {
      response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...SECURITY_HEADERS });
    }
    response.end(JSON.stringify(payload));
  } catch {
    try { response.destroy(); } catch { /* già chiusa */ }
  }
}

function sendJson(response, status, payload) {
  // Header già inviati (errore a risposta iniziata): NON ritentare writeHead —
  // rilancerebbe dentro il catch del chiamante lasciando il socket aperto per sempre.
  if (response.headersSent) {
    try { response.end(); } catch { try { response.destroy(); } catch { /* noop */ } }
    return;
  }
  try {
    response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", ...SECURITY_HEADERS });
    response.end(JSON.stringify(payload));
  } catch {
    try { response.destroy(); } catch { /* noop */ }
  }
}

function parseBody(request) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    request.on("data", (chunk) => {
      size += chunk.length;
      if (size > 2_000_000) {
        request.destroy();
        reject(new Error("Payload troppo grande"));
        return;
      }
      chunks.push(chunk);
    });
    request.on("end", () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(new Error("JSON non valido"));
      }
    });
    request.on("error", reject);
  });
}

function parseCookies(header) {
  if (!header) return {};
  return Object.fromEntries(
    header.split(';')
      .map(c => c.trim().split('='))
      .filter(p => p.length >= 2)
      .map(([k, ...v]) => [k.trim(), decodeURIComponent(v.join('=').trim())])
  );
}

function sessionCookie(token, remember = true) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const maxAge = remember ? "; Max-Age=2592000" : ""; // 30 days or session cookie
  return `session=${token}; HttpOnly; Path=/; SameSite=Lax${maxAge}${secure}`;
}

async function authenticate(request) {
  const cookies = parseCookies(request.headers.cookie);
  return getSession(cookies.session || "");
}

// Un contatto d'archivio deve SEMPRE finire salvato con lat/lng: senza coordinate il planner
// non può calcolare le distanze (v5.102) e il multi-giorno perde la matrice dei tempi reali.
// Rete di sicurezza lato server valida per OGNI via di salvataggio (scheda archivio, "+ Salva e
// aggiungi", import contatti Google, client vecchi): se l'indirizzo c'è ma le
// coordinate no, si geocodifica prima di scrivere sul DB.
// PRUDENZA: si accetta SOLO una posizione vera di Google. `resolvePlace` ha due fallback — il
// centro della città e, come ultima spiaggia, un segnaposto: salvarli metterebbe in silenzio il
// contatto nel posto sbagliato, peggio del non averle. Un errore non blocca mai il salvataggio.
async function ensureAddressCoords(body) {
  if (!body || typeof body !== "object") return;
  const has = (v) => v != null && v !== "" && Number.isFinite(Number(v)) && Number(v) !== 0;
  if (has(body.lat) && has(body.lng)) return;
  if (!body.fullAddress && !body.address) return;
  try {
    const c = await resolvePlace({
      fullAddress: body.fullAddress || body.address,
      location: body.location || "",
      customer: body.customer || "",
    });
    if (c && c.source === "google" && has(c.lat) && has(c.lng)) { body.lat = c.lat; body.lng = c.lng; }
  } catch { /* si salva comunque senza coordinate */ }
}

const _themeMap = {
  default: { dark: "night",         light: "day" },
  neon:    { dark: "nero",          light: "neon-giorno" },
  luxury:  { dark: "luxury-notte",  light: "luxury-giorno" },
  metallo: { dark: "metallo",       light: "metallo-giorno" },
  pietra:  { dark: "pietra",        light: "pietra-giorno" },
  foresta: { dark: "foresta-notte", light: "foresta-giorno" },
  legno:   { dark: "legno",         light: "legno-giorno" },
};

async function serveIndex(request, response, filePath) {
  let content;
  try { content = fs.readFileSync(filePath, "utf8"); } catch {
    response.writeHead(404, SECURITY_HEADERS); response.end("Not found"); return;
  }
  try {
    const cookies = parseCookies(request.headers.cookie);
    const userId = await getSession(cookies.session || "");
    if (userId) {
      const s = await getSettings(userId);
      const mode = s.themeMode || "auto";
      const palette = s.themePalette || "default";
      let variant = "dark";
      if (mode === "light") variant = "light";
      else if (mode === "dark") variant = "dark";
      else {
        // auto: read the OS preference cookie set by JS on previous visits
        variant = (cookies.pl_dark === "0") ? "light" : "dark";
      }
      const theme = (_themeMap[palette] || _themeMap.default)[variant];
      content = content.replace('data-theme="night"', `data-theme="${theme}"`);
    }
  } catch {}
  response.writeHead(200, { "Content-Type": "text/html; charset=utf-8", ...SECURITY_HEADERS });
  response.end(content);
}

function serveStatic(request, response) {
  let url;
  let pathname;
  try {
    url = new URL(request.url || "/", "http://internal"); // base fissa: Host dei bot irrilevante
    pathname = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
  } catch {
    response.writeHead(400, SECURITY_HEADERS);
    response.end("Bad request");
    return;
  }
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(publicDir, safePath);

  if (!filePath.startsWith(publicDir)) {
    response.writeHead(403, SECURITY_HEADERS);
    response.end("Forbidden");
    return;
  }

  if (safePath === "/index.html" || url.pathname === "/" || url.pathname.startsWith("/share/")) {
    serveIndex(request, response, path.join(publicDir, "index.html")).catch(() => forceEnd(response, 500, { error: "Errore interno" }));
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(404, SECURITY_HEADERS);
      response.end("Not found");
      return;
    }
    const isSW = filePath.endsWith("service-worker.js");
    const hasVersion = url.searchParams.has("v");
    const cacheControl = isSW
      ? "no-store, no-cache, must-revalidate"
      : hasVersion
        ? "public, max-age=31536000, immutable"
        : "no-cache";
    response.writeHead(200, {
      "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream",
      "Cache-Control": cacheControl,
      ...SECURITY_HEADERS
    });
    response.end(content);
  });
}

// Finestra di dedup per /api/plan: chiave → { at, promise }
const recentPlanRequests = new Map();

const MONTHS_IT = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
const DAYS_IT = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];
function shortDateIt(iso) {
  const [, m, day] = /^\d{4}-(\d{2})-(\d{2})/.exec(iso || "") || [];
  return m ? `${Number(day)} ${MONTHS_IT[Number(m) - 1]}` : null;
}

// Il nome automatico finisce con la data ("Trento — 28 dic", "Giorno 3 — lun 28 dic"): se il giro
// cambia giorno va aggiornata, altrimenti in elenco si legge una data e il giro è in un'altra.
// I nomi scritti a mano, senza quella coda, non si toccano.
async function redatedName(name, oldDate, newDate, routeId, userId) {
  const from = shortDateIt(oldDate), to = shortDateIt(newDate);
  if (!name || !from || !to || from === to) return name;
  const m = new RegExp(`^(.*) — ((?:${DAYS_IT.join("|")}) )?${from}(?: \\(\\d+\\))?$`).exec(name);
  if (!m) return name;
  const weekday = m[2] ? `${DAYS_IT[new Date(`${newDate}T12:00:00`).getDay()]} ` : "";
  const candidate = `${m[1]} — ${weekday}${to}`;
  let next = candidate;
  for (let n = 2; await routeNameExists(next, userId, routeId); n++) next = `${candidate} (${n})`;
  return next;
}

async function handleApi(request, response) {
  const method = request.method || "GET";
  let url;
  try {
    // Base FISSA: il parsing del path non deve dipendere dall'header Host, che i
    // bot mandano malformato — prima `new URL(url, http://host)` era fuori dal try
    // e un Host sporco appendeva la richiesta per sempre (unhandledRejection muta).
    url = new URL(request.url || "/", "http://internal");
  } catch {
    return forceEnd(response, 400, { error: "Richiesta non valida" });
  }

  try {
    if (method === "GET" && url.pathname === "/api/health") {
      // Diagnostica ISTANTANEA e indipendente dall'init: quickDbCheck usa una
      // connessione dedicata con timeout corti (≤8s totali), NIENTE migrazioni.
      // Così /api/health risponde SEMPRE — anche col DB strozzato che manda in
      // 504 il resto — e dbError riporta l'errore reale invece del silenzio.
      const db = await quickDbCheck();
      return sendJson(response, 200, {
        ok: db.ok,
        dbMode: db.mode || getDbMode(),
        dbOk: db.ok,
        dbError: db.error || (bootError ? `BOOT: ${bootError?.message || String(bootError)}` : null),
        bootFailed: Boolean(bootError),
        databaseUrlConfigured: Boolean(
          process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL
        ),
        mapApiConfigured: Boolean(process.env.GOOGLE_MAPS_API_KEY)
      });
    }

    // Lazy init: prima richiesta non-health avvia l'inizializzazione DB.
    // Se già fatta (o già fallita) è un no-op/throw immediato.
    if (!_initialized) {
      try { await ensureInit(); } catch (initErr) {
        return sendJson(response, 503, {
          error: "Server non inizializzato: database non raggiungibile.",
          detail: initErr?.message || String(initErr)
        });
      }
    }

    // Se il boot è fallito in un tentativo precedente, risponde 503 leggibile.
    if (bootError) {
      return sendJson(response, 503, {
        error: "Server non inizializzato: database non raggiungibile.",
        detail: bootError?.message || String(bootError)
      });
    }

    // ── Auth routes (no session required) ────────────────────────────────────
    if (url.pathname.startsWith("/api/auth/")) {
      if (method === "GET" && url.pathname === "/api/auth/me") {
        const cookies = parseCookies(request.headers.cookie);
        const token = cookies.session || "";
        const userId = await getSession(token);
        if (!userId) {
          const noUsers = !(await hasAnyUser());
          return sendJson(response, 401, { error: "Non autenticato", setup: noUsers });
        }
        const user = await getUserById(userId);
        if (!user) return sendJson(response, 401, { error: "Utente non trovato" });
        // Sliding session: rinnova i 30 giorni ad ogni accesso
        extendSession(token).catch(() => {});
        response.writeHead(200, {
          "Content-Type": "application/json; charset=utf-8",
          "Set-Cookie": sessionCookie(token),
          ...SECURITY_HEADERS
        });
        response.end(JSON.stringify({ id: user.id, username: user.username, nickname: user.nickname || null }));
        return;
      }

      if (method === "PUT" && url.pathname === "/api/auth/profile") {
        const userId = await authenticate(request);
        if (!userId) return sendJson(response, 401, { error: "Non autenticato" });
        const body = await parseBody(request);
        const nickname = (body.nickname || "").trim().slice(0, 40) || null;
        await updateUserNickname(userId, nickname);
        const user = await getUserById(userId);
        return sendJson(response, 200, { id: user.id, username: user.username, nickname: user.nickname || null });
      }

      if (method === "POST" && url.pathname === "/api/auth/setup") {
        if (await hasAnyUser()) return sendJson(response, 403, { error: "Setup già completato" });
        const body = await parseBody(request);
        const { username, password } = body;
        if (!username || !password || password.length < 6) return sendJson(response, 400, { error: "Username e password (min 6 caratteri) obbligatori" });
        const hash = await hashPassword(password);
        const user = await createUser(username.trim(), hash);
        if (!user) return sendJson(response, 500, { error: "Errore creazione utente" });
        await assignOrphanedData(user.id);
        const token = generateToken();
        await createSession(token, user.id);
        response.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Set-Cookie": sessionCookie(token), ...SECURITY_HEADERS });
        response.end(JSON.stringify({ id: user.id, username: user.username, nickname: user.nickname || null }));
        return;
      }

      if (method === "POST" && url.pathname === "/api/auth/register") {
        const regKey = `reg|${clientIp(request)}`;
        if (attemptsBlocked(regKey, REGISTER_MAX_PER_IP)) {
          return sendJson(response, 429, { error: "Troppi tentativi. Riprova tra 15 minuti." });
        }
        const body = await parseBody(request);
        const username = String(body.username || "").trim(), password = String(body.password || "");
        if (!username || password.length < 6) return sendJson(response, 400, { error: "Username e password (min 6 caratteri) obbligatori" });
        countAttempt(regKey);
        const existing = await findUserByUsername(username.trim());
        if (existing) return sendJson(response, 409, { error: "Username già in uso" });
        const hash = await hashPassword(password);
        const user = await createUser(username.trim(), hash);
        if (!user) return sendJson(response, 500, { error: "Errore creazione utente" });
        const token = generateToken();
        await createSession(token, user.id);
        response.writeHead(201, { "Content-Type": "application/json; charset=utf-8", "Set-Cookie": sessionCookie(token), ...SECURITY_HEADERS });
        response.end(JSON.stringify({ id: user.id, username: user.username, nickname: user.nickname || null }));
        return;
      }

      if (method === "POST" && url.pathname === "/api/auth/login") {
        const body = await parseBody(request);
        const { remember } = body;
        const username = String(body.username || "").trim(), password = String(body.password || "");
        if (!username || !password) return sendJson(response, 400, { error: "Username e password obbligatori" });
        const ipKey = `login|${clientIp(request)}`, userKey = `${ipKey}|${username.toLowerCase()}`;
        if (attemptsBlocked(userKey, LOGIN_MAX_ATTEMPTS) || attemptsBlocked(ipKey, LOGIN_MAX_PER_IP)) {
          return sendJson(response, 429, { error: "Troppi tentativi. Riprova tra 15 minuti." });
        }
        const user = await findUserByUsername(username);
        if (!user || !(await verifyPassword(password, user.password_hash))) {
          countAttempt(ipKey);
          countAttempt(userKey);
          return sendJson(response, 401, { error: "Credenziali non valide" });
        }
        loginAttempts.delete(userKey);
        const token = generateToken();
        await createSession(token, user.id);
        response.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Set-Cookie": sessionCookie(token, remember !== false), ...SECURITY_HEADERS });
        response.end(JSON.stringify({ id: user.id, username: user.username, nickname: user.nickname || null }));
        return;
      }

      if (method === "POST" && url.pathname === "/api/auth/change-password") {
        const cookies = parseCookies(request.headers.cookie);
        const userId = await getSession(cookies.session || "");
        if (!userId) return sendJson(response, 401, { error: "Non autenticato" });
        const body = await parseBody(request);
        const { currentPassword, newPassword } = body;
        if (!currentPassword || !newPassword || newPassword.length < 6) {
          return sendJson(response, 400, { error: "Password attuale e nuova password (min 6 caratteri) obbligatorie" });
        }
        const fullUser = await findUserByUsername((await findUserById(userId))?.username || "");
        if (!fullUser || !(await verifyPassword(currentPassword, fullUser.password_hash))) {
          return sendJson(response, 401, { error: "Password attuale non corretta" });
        }
        const newHash = await hashPassword(newPassword);
        await updateUserPassword(userId, newHash);
        return sendJson(response, 200, { ok: true });
      }

      if (method === "POST" && url.pathname === "/api/auth/logout") {
        const cookies = parseCookies(request.headers.cookie);
        await deleteSession(cookies.session || "");
        const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
        response.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Set-Cookie": `session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure}`, ...SECURITY_HEADERS });
        response.end(JSON.stringify({ ok: true }));
        return;
      }
    }

    // ── Admin routes ──────────────────────────────────────────────────────────
    if (url.pathname.startsWith("/api/admin")) {
      // Login admin — non richiede token
      if (method === "POST" && url.pathname === "/api/admin/login") {
        const ip = clientIp(request);
        if (!checkAdminRateLimit(ip)) {
          return sendJson(response, 429, { error: "Troppi tentativi. Riprova tra 30 minuti." });
        }
        const secret = (process.env.ADMIN_SECRET || "").trim();
        if (!secret) return sendJson(response, 503, { error: "Admin non configurato" });
        const body = await parseBody(request);
        if ((body.secret || "").trim() !== secret) {
          return sendJson(response, 401, { error: "Credenziali non valide" });
        }
        const token = generateAdminToken();
        return sendJson(response, 200, { token });
      }

      // Tutte le altre rotte admin richiedono il token
      if (!authenticateAdmin(request)) {
        return sendJson(response, 401, { error: "Non autenticato" });
      }

      if (method === "GET" && url.pathname === "/api/admin/stats") {
        const stats = await adminGetStats();
        return sendJson(response, 200, {
          ...stats,
          dbMode: getDbMode(),
          dbPath: getDbPath()
        });
      }

      if (method === "GET" && url.pathname === "/api/admin/users") {
        const users = await adminListUsers();
        return sendJson(response, 200, users.map(u => ({
          id: Number(u.id),
          username: u.username,
          createdAt: u.created_at,
          activeSessions: Number(u.active_sessions || 0),
          routeCount: Number(u.route_count || 0),
          addressCount: Number(u.address_count || 0)
        })));
      }

      if (method === "GET" && url.pathname === "/api/admin/sessions") {
        const sessions = await adminListSessions();
        return sendJson(response, 200, sessions.map(s => ({
          token: s.token.slice(0, 8) + "…",
          userId: Number(s.user_id),
          username: s.username,
          createdAt: s.created_at,
          expiresAt: s.expires_at
        })));
      }

      const kickMatch = url.pathname.match(/^\/api\/admin\/users\/(\d+)\/kick$/);
      if (kickMatch && method === "POST") {
        await adminDeleteUserSessions(kickMatch[1]);
        return sendJson(response, 200, { ok: true });
      }

      const deleteMatch = url.pathname.match(/^\/api\/admin\/users\/(\d+)$/);
      if (deleteMatch && method === "DELETE") {
        await adminDeleteUser(deleteMatch[1]);
        return sendJson(response, 200, { ok: true });
      }

      // ── Recupero database precedente (v5.082) ──────────────────────────────
      // GET: ispeziona (SOLA LETTURA) i database "candidati" trovati nelle env var
      // (postgres:// diversi da quello attivo) → conteggi + utenti, per riconoscere
      // il database vecchio. POST: copia i dati del candidato scelto nel database
      // attivo (idempotente, la sorgente non viene modificata).
      if (method === "GET" && url.pathname === "/api/admin/old-dbs") {
        return sendJson(response, 200, await inspectOldDbs());
      }
      if (method === "POST" && url.pathname === "/api/admin/import-old-db") {
        const body = await parseBody(request);
        return sendJson(response, 200, await importOldDb(body.index));
      }

      if (method === "POST" && url.pathname === "/api/admin/purge-sessions") {
        await purgeExpiredSessions();
        return sendJson(response, 200, { ok: true });
      }

      if (method === "GET" && url.pathname === "/api/admin/api-stats") {
        const days = Number(url.searchParams.get("days") || 30);
        return sendJson(response, 200, await getApiStats(days));
      }

      if (method === "GET" && url.pathname === "/api/admin/api-stats/detail") {
        const service = url.searchParams.get("service") || "google_maps";
        const days = Number(url.searchParams.get("days") || 30);
        return sendJson(response, 200, await getApiStatsDetail(service, days));
      }

      return sendJson(response, 404, { error: "Rotta non trovata" });
    }

    // ── Share routes (GET public, no auth needed) ─────────────────────────────
    const shareMatch = url.pathname.match(/^\/api\/share\/([a-zA-Z0-9_-]+)$/);
    if (shareMatch && method === "GET") {
      const route = await getSharedRoute(shareMatch[1]);
      if (!route) return sendJson(response, 404, { error: "Link scaduto o non trovato" });
      return sendJson(response, 200, route);
    }

    // Config pubblica (solo chiavi browser): serve anche prima del login.
    if (method === "GET" && url.pathname === "/api/config") {
      return sendJson(response, 200, {
        googleMapsKey: process.env.GOOGLE_MAPS_API_KEY || "",
        googleClientId: process.env.GOOGLE_CLIENT_ID || ""
      });
    }

    // ONLINE-FIRST (v5.080): gli endpoint dati richiedono una sessione valida.
    // Rimosso il fallback `|| 1` dell'era local-first: una sessione scaduta deve
    // dare 401 (il client rimanda al login), NON leggere/scrivere un bucket condiviso.
    const userId = await authenticate(request);
    if (!userId) return sendJson(response, 401, { error: "Non autenticato" });

    if (method === "GET" && url.pathname === "/api/addresses") {
      const addresses = await listAddresses(url.searchParams.get("search") || "", userId);
      return sendJson(response, 200, addresses);
    }

    if (method === "POST" && url.pathname === "/api/addresses") {
      const body = await parseBody(request);
      if (!body.fullAddress) return sendJson(response, 400, { error: "Indirizzo completo obbligatorio" });
      await ensureAddressCoords(body);
      const address = await createAddress(body, userId);
      return sendJson(response, 201, address);
    }

    const addressMatch = url.pathname.match(/^\/api\/addresses\/(\d+)$/);
    if (addressMatch && method === "PUT") {
      const body = await parseBody(request);
      await ensureAddressCoords(body);
      const address = await updateAddress(addressMatch[1], body, userId);
      return sendJson(response, 200, address);
    }

    if (addressMatch && method === "DELETE") {
      await deleteAddress(addressMatch[1], userId);
      return sendJson(response, 200, { ok: true });
    }

    const openingMatch = url.pathname.match(/^\/api\/addresses\/(\d+)\/opening$/);
    if (openingMatch && method === "GET") {
      const addr = await getAddress(openingMatch[1], userId);
      if (!addr) return sendJson(response, 404, { error: "Non trovato" });
      const apiKey = process.env.GOOGLE_MAPS_API_KEY || "";
      if (!apiKey) return sendJson(response, 503, { error: "API non configurata" });
      const BASE_MAPS = "https://maps.googleapis.com/maps/api";
      let placeId = addr.placeId;
      try {
        if (!placeId) {
          const q = encodeURIComponent([addr.customer, addr.fullAddress].filter(Boolean).join(" "));
          trackCall("google_maps", "text_search");
          const tsRes = await fetch(`${BASE_MAPS}/place/textsearch/json?query=${q}&region=it&key=${apiKey}`, { signal: AbortSignal.timeout(6000) });
          const tsData = await tsRes.json();
          placeId = tsData.results?.[0]?.place_id || null;
        }
        if (!placeId) return sendJson(response, 503, { error: "Luogo non trovato su Google Maps" });
        trackCall("google_maps", "place_details");
        const detRes = await fetch(`${BASE_MAPS}/place/details/json?place_id=${encodeURIComponent(placeId)}&fields=opening_hours,name&language=it&key=${apiKey}`, { signal: AbortSignal.timeout(6000) });
        const detData = await detRes.json();
        const oh = detData.result?.opening_hours || null;
        const dateParam = url.searchParams.get("date");
        // Giorno e ora ITALIANI (il server è in UTC). Con `date` ma senza `time` si guarda se quel
        // giorno apre: prima si controllava la mezzanotte, quindi rispondeva sempre "chiuso".
        const nowIt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date());
        const targetDate = /^\d{4}-\d{2}-\d{2}$/.test(dateParam || "") ? dateParam : todayInItaly();
        const timeParam = url.searchParams.get("time") || (dateParam ? "" : nowIt);
        const targetDay = new Date(`${targetDate}T12:00:00`).getDay();
        const periods = oh?.periods ?? null;
        let isOpen;
        if (timeParam) {
          const [hh, mm] = timeParam.split(":").map(Number);
          isOpen = isOpenAtTime(periods, targetDay, hh * 60 + (mm || 0));
        } else {
          isOpen = Array.isArray(periods) && periods.length
            ? periods.some(p => p.open?.day === targetDay || (p.open && !p.close))
            : null;
        }
        return sendJson(response, 200, {
          isOpen,
          dayText: oh?.weekday_text?.[(targetDay + 6) % 7] ?? null,
          openNow: oh?.open_now ?? null,
          weekdayText: oh?.weekday_text ?? null,
          placeId
        });
      } catch (err) {
        return sendJson(response, 503, { error: "Errore verifica orari" });
      }
    }

    if (method === "GET" && url.pathname === "/api/settings") {
      return sendJson(response, 200, await getSettings(userId));
    }

    if (method === "PUT" && url.pathname === "/api/settings") {
      const body = await parseBody(request);
      return sendJson(response, 200, await updateSettings(userId, body));
    }

    if (method === "POST" && url.pathname === "/api/plan") {
      const body = await parseBody(request);
      // Dedup: richiesta identica dello stesso utente entro 10s (doppio
      // submit / retry di rete) riusa il risultato senza creare un duplicato
      const dedupKey = `${userId}:${JSON.stringify(body)}`;
      const recent = recentPlanRequests.get(dedupKey);
      // Per un giro ESISTENTE si riusa solo la richiesta ancora in corso: a lavoro finito il giro
      // può essere stato cambiato di nuovo (A→B→A in pochi secondi restituiva A lasciando salvato B).
      if (recent && Date.now() - recent.at < 10000 && recent.promise && !(body.id && recent.done)) {
        return sendJson(response, 200, await recent.promise);
      }
      // Un replan che punta a un id specifico NON deve MAI creare un nuovo giro: se l'id
      // non esiste (o non è dell'utente) → 404, così una modifica non genera un doppione.
      if (body.id) {
        const existing = await getRoute(body.id, userId);
        if (!existing) return sendJson(response, 404, { error: "Giro non trovato" });
      }
      const planPromise = (async () => {
      const settings = await getSettings(userId);
      const allAddresses = await listAddresses("", userId);
      // Geocoda lato server le tappe/partenza/arrivo SENZA coordinate: senza lat/lng
      // l'ottimizzazione non può calcolare le distanze e l'ordine resta invariato (le tappe
      // "non si ottimizzano"). Capita se il client non ha geocodificato (chiave Maps assente
      // lato client, o contatti d'archivio salvati senza coordinate). resolvePlace ritorna
      // subito quando le coordinate ci sono già: nessun costo per chi le ha (es. archivio Maps).
      const notLocated = [];   // indirizzi che nessuno sa dove mettere → il giro NON si calcola
      let mapsDown = false;
      const _ensureCoords = async (place) => {
        if (!place) return;
        const has = place.lat != null && place.lng != null && Number(place.lat) !== 0 && Number(place.lng) !== 0;
        if (has) return;
        const address = place.fullAddress || place.address;
        if (!address) return;
        try {
          const c = await resolvePlace(place);
          if (!isLocated(c)) {
            notLocated.push(place.customer ? `${place.customer} (${address})` : address);
            if (!c?.notFound) mapsDown = true;
            return;
          }
          if (c && c.lat != null && c.lng != null) { place.lat = c.lat; place.lng = c.lng; }
        } catch { /* lascia com'è: il planner userà la stima locale */ }
      };
      await Promise.all([
        _ensureCoords(body.start),
        body.end && !body.end.sameAsStart ? _ensureCoords(body.end) : null,
        ...(Array.isArray(body.stops) ? body.stops.map(_ensureCoords) : [])
      ]);
      if (notLocated.length) {
        // Prima si usava in silenzio un punto fisso: chilometri e orari erano inventati.
        const list = notLocated.slice(0, 3).join(", ") + (notLocated.length > 3 ? ` e altre ${notLocated.length - 3}` : "");
        const err = new Error(mapsDown
          ? `Google Maps non risponde: non riesco a trovare la posizione di ${list}. Riprova tra poco.`
          : `Indirizzo non trovato: ${list}. Correggilo o scegli il punto sulla mappa.`);
        err.status = mapsDown ? 503 : 422;
        throw err;
      }
      let route = await planRoute(body, settings, allAddresses);
      route = await attachWeather(route, { rowTimeoutMs: 3000 });

      // If replanning an existing route, update it in place instead of creating a new one
      if (body.id) {
        const existing = await getRoute(body.id, userId);
        if (existing) {
          route.id = existing.id;
          route.name = await redatedName(existing.name, existing.scheduledDate, route.scheduledDate, existing.id, userId);
          route.notes = existing.notes ?? route.notes;
          // Dati del giro che il pianificatore non conosce: vanno riportati sul nuovo calcolo.
          for (const key of ["sharedBy", "source"]) {
            if (route[key] === undefined && existing.payload?.[key] !== undefined) route[key] = existing.payload[key];
          }
          await updateRoutePayload(existing.id, route, userId, { name: route.name });
          return route;
        }
      }

      const autoName = await (async () => {
          const dateSuffix = shortDateIt(route.scheduledDate);

          // Customer stops only (no breaks, no split afternoon duplicates)
          const stops = (route.rows || []).filter(r => !r.type && r.stopPart !== "afternoon");

          let base = body.name && body.name.trim() ? body.name.trim() : "Percorso";
          if (!body.name || !body.name.trim()) {
            if (stops.length > 0) {
              const locations = [...new Set(stops.map(s => (s.location || "").trim()).filter(Boolean))];
              const customers = [...new Set(stops.map(s => (s.customer || "").trim()).filter(Boolean))];
              if (locations.length === 1) {
                base = locations[0];
              } else if (customers.length === 1) {
                base = customers[0];
              } else {
                base = stops[0].customer || stops[0].location || "Percorso";
              }
            }
          }

          const candidate = dateSuffix ? `${base} — ${dateSuffix}` : base;

          // Ensure uniqueness: append (2), (3) … if name already exists
          let name = candidate;
          let n = 2;
          while (await routeNameExists(name, userId)) {
            name = `${candidate} (${n++})`;
          }
          return name;
        })();
      const saved = await saveRoute({
        ...route,
        name: autoName,
        scheduledDate: route.scheduledDate,
        startLabel: body.start?.label || "",
        startAddress: body.start?.address || body.start?.fullAddress || "",
        endLabel: route.end?.label || "",
        endAddress: route.end?.address || route.end?.fullAddress || ""
      }, userId);
      route.id = saved.id;
      route.name = autoName; // echo del nome così la cache locale (IndexedDB) mostra subito il nome reale
      return route;
      })();
      const dedupEntry = { at: Date.now(), promise: planPromise, done: false };
      recentPlanRequests.set(dedupKey, dedupEntry);
      for (const [k, v] of recentPlanRequests) {
        if (Date.now() - v.at > 30000) recentPlanRequests.delete(k);
      }
      try {
        const planned = await planPromise;
        dedupEntry.done = true;
        dedupEntry.routeId = planned.id;
        return sendJson(response, 200, planned);
      } catch (err) {
        recentPlanRequests.delete(dedupKey);
        if (err.status) return sendJson(response, err.status, { error: err.message });
        throw err;
      }
    }

    if (method === "POST" && url.pathname === "/api/plan-multiday") {
      // Pianificazione multi-giorno (V5): raggruppa molte tappe in più giornate
      // (base unica casa/ufficio, finestra startTime→maxReturnTime, km minimi, n. giorni auto).
      const body = await parseBody(request);
      const settings = await getSettings(userId);
      const allAddresses = await listAddresses("", userId);
      return sendJson(response, 200, await planMultiDay(body, settings, allAddresses));
    }

    // Giri multi-giorno salvati (solo input: tappe + parametri base) per ricalcolo rapido.
    if (method === "GET" && url.pathname === "/api/multiday-plans") {
      return sendJson(response, 200, await listMultiDayPlans(userId));
    }
    if (method === "POST" && url.pathname === "/api/multiday-plans") {
      const body = await parseBody(request);
      if (!body.payload || !Array.isArray(body.payload.stops) || !body.payload.stops.length) {
        return sendJson(response, 400, { error: "Nessuna tappa da salvare" });
      }
      const saved = await saveMultiDayPlan(body.name, body.payload, userId);
      return sendJson(response, 201, saved);
    }
    const mdPlanMatch = url.pathname.match(/^\/api\/multiday-plans\/(\d+)$/);
    if (mdPlanMatch && method === "PUT") {
      // Ri-salvare un giro multi-giorno caricato aggiorna in place, NON crea un doppione
      const body = await parseBody(request);
      if (!body.payload || !Array.isArray(body.payload.stops) || !body.payload.stops.length) {
        return sendJson(response, 400, { error: "Nessuna tappa da salvare" });
      }
      const saved = await updateMultiDayPlan(mdPlanMatch[1], body.name, body.payload, userId);
      return sendJson(response, 200, saved);
    }
    if (mdPlanMatch && method === "DELETE") {
      await deleteMultiDayPlan(mdPlanMatch[1], userId);
      return sendJson(response, 200, { ok: true });
    }

    if (method === "POST" && url.pathname === "/api/route-shape") {
      const body = await parseBody(request);
      return sendJson(response, 200, await routeShape(body.points || []));
    }

    if (method === "GET" && url.pathname === "/api/routes") {
      // ?full=1 → include il payload completo (rows/weather/finalLeg) per la cache offline;
      // ?day=2026-12-28 → solo per i giri di quel giorno, che la schermata "Oggi" mostra subito
      const day = url.searchParams.get("day") || "";
      const full = url.searchParams.get("full") === "1" || (/^\d{4}-\d\d-\d\d$/.test(day) && day);
      return sendJson(response, 200, await listRoutes(userId, full));
    }

    if (method === "POST" && url.pathname === "/api/routes") {
      const body = await parseBody(request);
      const saved = await saveRoute({
        ...body,
        name: body.name || "Giro copiato",
        scheduledDate: body.scheduledDate || body.scheduled_date || "",
        startLabel: body.start?.label || body.startLabel || "",
        startAddress: body.start?.address || body.startAddress || "",
        endLabel: body.end?.label || body.endLabel || "",
        endAddress: body.end?.address || body.endAddress || ""
      }, userId, body.source || null);
      return sendJson(response, 201, saved);
    }

    // PATCH /api/routes/:id/payload — update route payload without replanning
    const routePayloadMatch = url.pathname.match(/^\/api\/routes\/(\d+)\/payload$/);
    if (method === "PATCH" && routePayloadMatch) {
      const routeId = Number(routePayloadMatch[1]);
      const body = await parseBody(request);
      const existing = await getRoute(routeId, userId);
      if (!existing) return sendJson(response, 404, { error: "Not found" });
      await updateRoutePayload(routeId, body, userId);
      return sendJson(response, 200, { ok: true });
    }

    // Tappe fatte: { stops: { chiave: "09:41" } }, "" per rimetterne una da fare
    const doneMatch = url.pathname.match(/^\/api\/routes\/(\d+)\/done$/);
    if (doneMatch && method === "PATCH") {
      const { stops } = await parseBody(request);
      const changes = Object.entries(stops && typeof stops === "object" ? stops : {});
      if (!changes.length || changes.length > 200 || changes.some(([key, at]) => key.length > 100 || !/^(\d\d:\d\d)?$/.test(at))) {
        return sendJson(response, 400, { error: "Tappe non valide" });
      }
      const doneStops = await markStopsDone(doneMatch[1], Object.fromEntries(changes), userId);
      return doneStops ? sendJson(response, 200, { doneStops }) : sendJson(response, 404, { error: "Giro non trovato" });
    }

    const routeMatch = url.pathname.match(/^\/api\/routes\/(\d+)$/);
    if (routeMatch && method === "GET") {
      const stored = await getRoute(routeMatch[1], userId);
      if (!stored) return sendJson(response, 404, { error: "Giro non trovato" });
      // Le note hanno una colonna loro (si salvano senza ricalcolare): quelle dentro al giro possono
      // essere vecchie o mancare, e riaprendo il giro il campo risultava vuoto.
      let route = { ...stored.payload, id: stored.id, notes: stored.notes };
      if (shouldRefreshWeather(route)) {
        route = await attachWeather(route, {
          existingWeather: route.weather || [],
          rowTimeoutMs: 3000
        });
        // Nel frattempo il giro può essere stato ricalcolato (altro telefono, doppio tocco): in
        // quel caso si salva niente e si restituisce la versione nuova.
        const latest = await getRoute(stored.id, userId);
        if (!latest) return sendJson(response, 404, { error: "Giro non trovato" });
        if (latest.payload?.generatedAt !== stored.payload?.generatedAt) {
          return sendJson(response, 200, { ...latest.payload, id: latest.id, notes: latest.notes });
        }
        await updateRoutePayload(stored.id, route, userId);
      }
      return sendJson(response, 200, route);
    }

    if (routeMatch && method === "PUT") {
      const body = await parseBody(request);
      const newName = (body.name || "").trim();
      if (newName && await routeNameExists(newName, userId, routeMatch[1])) {
        return sendJson(response, 409, { error: `Esiste già un giro con il nome "${newName}"` });
      }
      const route = await renameRoute(routeMatch[1], newName, userId);
      if (!route) return sendJson(response, 404, { error: "Giro non trovato" });
      return sendJson(response, 200, route);
    }

    if (routeMatch && method === "DELETE") {
      await deleteRoute(routeMatch[1], userId);
      // Un giro appena cancellato e ricreato uguale deve essere un giro NUOVO, non quello eliminato
      for (const [k, v] of recentPlanRequests) if (String(v.routeId) === routeMatch[1]) recentPlanRequests.delete(k);
      return sendJson(response, 200, { ok: true });
    }

    if (routeMatch && method === "PATCH") {
      const body = await parseBody(request);
      await updateRouteNotes(routeMatch[1], body.notes ?? "", userId);
      return sendJson(response, 200, { ok: true });
    }

    // ── cartelle (sincronizzate lato server) ──────────────────────────────────
    if (method === "GET" && url.pathname === "/api/folders") {
      return sendJson(response, 200, await listFolders(userId));
    }
    if (method === "POST" && url.pathname === "/api/folders") {
      const body = await parseBody(request);
      const folder = await createFolder(body.name, userId);
      return sendJson(response, 201, folder);
    }
    const folderMatch = url.pathname.match(/^\/api\/folders\/(\d+)$/);
    if (folderMatch && method === "PUT") {
      const body = await parseBody(request);
      const folder = await renameFolder(folderMatch[1], body.name, userId);
      return sendJson(response, 200, folder);
    }
    if (folderMatch && method === "DELETE") {
      await deleteFolder(folderMatch[1], userId);
      return sendJson(response, 200, { ok: true });
    }
    // assegna/sposta un giro in una cartella (folderId null = senza cartella)
    const routeFolderMatch = url.pathname.match(/^\/api\/routes\/(\d+)\/folder$/);
    if (routeFolderMatch && method === "PUT") {
      const body = await parseBody(request);
      const route = await setRouteFolder(routeFolderMatch[1], body.folderId ?? null, userId);
      if (!route) return sendJson(response, 404, { error: "Giro non trovato" });
      return sendJson(response, 200, route);
    }

    // POST /api/routes/:id/share → crea link di condivisione
    // Accetta routeData nel body (routes sono in IndexedDB lato client)
    const shareRouteMatch = url.pathname.match(/^\/api\/routes\/(\d+)\/share$/);
    if (shareRouteMatch && method === "POST") {
      const body = await parseBody(request);
      const routeData = body?.routeData;
      if (!routeData) return sendJson(response, 400, { error: "routeData mancante" });
      const token = generateToken();
      // Non marcare il payload come "imported": è il giro originale del creatore.
      // Il tag source:"imported" viene messo dal client SOLO al momento dell'import.
      await createSharedRoute(token, userId, JSON.stringify(routeData));
      const host = request.headers.host || "";
      const proto = process.env.NODE_ENV === "production" ? "https" : "http";
      const shareUrl = `${proto}://${host}/share/${token}`;
      return sendJson(response, 200, { token, url: shareUrl, expiresInDays: 5 });
    }

    // POST /api/backup — riceve dump completo da IndexedDB, sostituisce tutti i dati del server
    if (method === "POST" && url.pathname === "/api/backup") {
      const body = await parseBody(request);
      // Ripristina settings
      if (body.settings && typeof body.settings === "object") {
        await updateSettings(userId, body.settings).catch(() => {});
      }
      // Ripristina indirizzi (upsert: usa id dal client come riferimento)
      for (const addr of (body.addresses || [])) {
        const existing = await getAddress(addr.id, userId).catch(() => null);
        if (existing) await updateAddress(addr.id, addr, userId).catch(() => {});
        else await createAddress(addr, userId).catch(() => {});
      }
      // Ripristina cartelle (lista letta UNA volta, non a ogni giro del ciclo)
      const allFolders = await listFolders(userId).catch(() => []);
      for (const folder of (body.folders || [])) {
        const exists = allFolders.find(f => f.id === folder.id);
        if (!exists) await createFolder(folder.name, userId).catch(() => {});
        else await renameFolder(folder.id, folder.name, userId).catch(() => {});
      }
      // Ripristina giri
      for (const route of (body.routes || [])) {
        const existing = await getRoute(route.id, userId).catch(() => null);
        if (existing) await updateRoutePayload(route.id, route, userId).catch(() => {});
        else await saveRoute(route, userId, route.source || null).catch(() => {});
      }
      // Ripristina piani multi-giorno
      for (const plan of (body.plans || [])) {
        const all = await listMultiDayPlans(userId).catch(() => []);
        if (!all.find(p => p.id === plan.id)) {
          await saveMultiDayPlan(plan.name, plan.payload, userId).catch(() => {});
        }
      }
      return sendJson(response, 200, { ok: true });
    }

    return sendJson(response, 404, { error: "Endpoint non trovato" });
  } catch (error) {
    console.error(error);
    return sendJson(response, 500, { error: error.message || "Errore server" });
  }
}

// Handler unico di TUTTE le richieste. v5.080: esportato ed usato DIRETTAMENTE da
// Vercel come funzione serverless nativa (api/index.js) — niente più http.Server
// esportato + bridge/proxy del runtime, che era il livello dove le richieste
// restavano appese. In locale lo stesso handler gira dentro http.createServer.
export function requestHandler(request, response) {
  // WATCHDOG (v5.079): NESSUNA richiesta può restare senza risposta oltre il
  // budget. Qualunque bug/attesa futura viene tagliata con un 503 leggibile
  // invece di appendere l'invocazione (su Vercel: fino a ~300s l'una).
  const reqPath = String(request.url || "");
  const isSlow = /^\/api\/(plan|plan-multiday|backup|admin\/(old-dbs|import-old-db))/.test(reqPath);
  const budgetMs = Number(process.env.WATCHDOG_MS) || (isSlow ? 60000 : 25000);
  const watchdog = setTimeout(() => {
    console.error(`WATCHDOG: risposta forzata dopo ${budgetMs}ms su ${request.method} ${reqPath}`);
    forceEnd(response, 503, { error: "Il server non è riuscito a rispondere in tempo. Riprova tra qualche secondo." });
  }, budgetMs);
  if (watchdog.unref) watchdog.unref();
  response.on("close", () => clearTimeout(watchdog));

  try {
    if (reqPath.startsWith("/api/")) {
      // La promise NON deve mai sfuggire: una rejection non gestita lascerebbe
      // il socket aperto per sempre (l'handler globale logga ma non risponde).
      handleApi(request, response).catch((err) => {
        console.error("handleApi rejection:", err?.stack || err);
        forceEnd(response, 500, { error: "Errore interno del server" });
      });
      return;
    }
    // /share/:token → serve index.html (la PWA gestisce il routing)
    if (reqPath.match(/^\/share\/[a-zA-Z0-9_-]+/)) {
      const filePath = path.join(rootDir, "public", "index.html");
      serveIndex(request, response, filePath).catch(() => forceEnd(response, 500, { error: "Errore interno" }));
      return;
    }
    serveStatic(request, response);
  } catch (err) {
    console.error("Request handler error:", err?.stack || err);
    forceEnd(response, 500, { error: "Errore interno del server" });
  }
}

// Sviluppo locale: server HTTP classico. Su Vercel NON si ascolta nessuna porta:
// la funzione serverless (api/index.js) invoca requestHandler direttamente.
if (!process.env.VERCEL) {
  const server = http.createServer(requestHandler);
  server.on("error", (err) => {
    // Non crashare su EADDRINUSE (es. sviluppo locale con porta già in uso)
    console.error("Server listen error:", err?.code, err?.message);
  });
  server.listen(PORT, HOST, () => {
    console.log(`Work Route Planner attivo su http://${HOST}:${PORT}`);
  });
}
