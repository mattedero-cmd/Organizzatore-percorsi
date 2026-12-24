// ─────────────────────────────────────────────────────────────────────────────
// Recupero dati da un DATABASE PRECEDENTE (v5.082).
// Storia: il 25/6, per aggirare il DB Prisma bloccato dal limite operazioni, al
// progetto è stato agganciato un database NUOVO (vuoto). Tutti i dati — utenti,
// giri, contatti — sono rimasti in quello VECCHIO, ancora raggiungibile tramite
// le env var residue (RouteOrg_*, POSTGRES_URL, ...). Questo modulo trova quei
// database "candidati", li ispeziona (sola lettura) e, su conferma dall'admin
// panel, ne COPIA i dati nel database attivo. Rilanciabile senza doppioni: ciò che
// c'è già si riconosce dal contenuto. La sorgente non viene MAI modificata.
// ─────────────────────────────────────────────────────────────────────────────
import { postgresUrl, runSql, sqlValue } from "./db.js";

// Tabelle copiate, in ordine di dipendenza. ESCLUSE di proposito: settings
// (singleton già presente), sessions/shared_routes (stantie), schema_meta,
// api_calls (statistiche).
const TABLES = ["users", "user_settings", "addresses", "folders", "planned_routes", "multiday_plans"];

const text = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();

// Come si riconosce una riga che c'è già: stesso proprietario e stesso contenuto (queste colonne), oppure creata
// nello stesso istante (importata in passato e poi modificata). Mai l'id: nei due database lo stesso numero è di
// persone, contatti e giri diversi.
const CONTENT = {
  users: ["username"],
  addresses: ["user_id", "customer", "location", "full_address"],
  folders: ["user_id", "name"],
  planned_routes: ["user_id", "name", "scheduled_date"],
  multiday_plans: ["user_id", "name"]
};
const keysOf = (table, row) => {
  const same = CONTENT[table].map((name) => text(row[name])).join("|");
  return table === "users" ? [same] : [same, `${row.user_id}@${new Date(row.created_at).getTime()}`];
};

function maskHost(url) {
  try { return new URL(url.replace(/^postgres(ql)?:\/\//, "http://")).host; } catch { return "database"; }
}

// Candidati = ogni valore d'ambiente postgres:// DIVERSO dal database attivo,
// deduplicato. L'ordinamento per nome variabile rende l'indice stabile tra
// invocazioni serverless (GET di ispezione e POST di import possono capitare
// su istanze diverse).
export function listOldDbCandidates() {
  const active = postgresUrl();
  const byUrl = new Map();
  for (const [key, value] of Object.entries(process.env)) {
    const text = String(value || "");
    if (!text.startsWith("postgres://") && !text.startsWith("postgresql://")) continue;
    if (text === active) continue;
    if (!byUrl.has(text)) byUrl.set(text, []);
    byUrl.get(text).push(key);
  }
  return [...byUrl.entries()]
    .map(([url, envKeys]) => ({ url, envKeys: envKeys.sort() }))
    .sort((a, b) => a.envKeys[0].localeCompare(b.envKeys[0]));
}

async function withClient(url, fn) {
  const { Client } = await import("pg");
  const client = new Client({
    connectionString: url,
    ssl: url.includes("localhost") ? false : { rejectUnauthorized: false },
    connectionTimeoutMillis: 6000,
    query_timeout: 15000
  });
  await client.connect();
  try { return await fn(client); } finally { client.end().catch(() => {}); }
}

async function srcTableExists(client, name) {
  const r = await client.query(
    "SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name=$1", [name]);
  return r.rows.length > 0;
}

// Ispezione (SOLA LETTURA) di un candidato: conteggi + qualche username, così
// l'admin riconosce a colpo d'occhio il database giusto prima di importare.
export async function inspectOldDbs() {
  const candidates = listOldDbCandidates();
  const out = [];
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    const item = { index: i, host: maskHost(c.url), envKeys: c.envKeys, ok: false };
    try {
      await withClient(c.url, async (client) => {
        const counts = {};
        for (const t of TABLES) {
          counts[t] = (await srcTableExists(client, t))
            ? Number((await client.query(`SELECT COUNT(*)::int AS n FROM ${t}`)).rows[0].n)
            : 0;
        }
        item.counts = counts;
        if (counts.users > 0) {
          item.usernames = (await client.query("SELECT username FROM users ORDER BY id LIMIT 6")).rows.map(r => r.username);
        }
        item.ok = true;
      });
    } catch (e) {
      item.error = e?.message || String(e);
    }
    out.push(item);
  }
  return { activeHost: maskHost(postgresUrl() || ""), candidates: out };
}

// Righe da scrivere nel database attivo, a blocchi (i giri possono essere grossi: 40 righe o ~400 KB per volta).
// Si copiano solo le colonne che esistono anche qui: regge piccole differenze fra i due schemi.
async function insertRows(table, rows) {
  if (!rows.length) return;
  const here = new Set((await runSql(`SELECT column_name AS name FROM information_schema.columns WHERE table_schema='public' AND table_name=${sqlValue(table)};`, true)).map((c) => c.name));
  const cols = Object.keys(rows[0]).filter((name) => here.has(name));
  const literal = (v) => v === "" ? "''" : sqlValue(v instanceof Date ? v.toISOString() : v);
  let block = [], size = 0;
  const write = async () => {
    if (block.length) await runSql(`INSERT INTO ${table} (${cols.map((name) => `"${name}"`).join(", ")}) VALUES ${block.join(", ")};`);
    block = []; size = 0;
  };
  for (const row of rows) {
    const values = `(${cols.map((name) => literal(row[name])).join(", ")})`;
    block.push(values); size += values.length;
    if (block.length >= 40 || size > 400_000) await write();
  }
  await write();
}

// Id mai usati per n righe. Prima la sequenza si porta oltre l'id più alto, senza mai tornare indietro:
// l'id di un contatto eliminato può essere ancora citato in un vecchio giro.
async function newIds(table, n) {
  const seq = `pg_get_serial_sequence('${table}', 'id')`;
  await runSql(`SELECT setval(${seq}, GREATEST(nextval(${seq}), (SELECT COALESCE(MAX(id), 0) FROM ${table})));`);
  return (await runSql(`SELECT nextval(${seq}) AS id FROM generate_series(1, ${Number(n)});`, true)).map((r) => Number(r.id));
}

// COPIA un candidato nel database attivo. Ogni riga prende un id nuovo e i riferimenti (proprietario, cartella,
// contatto di una tappa) si traducono; le persone si riconoscono dal nome utente. Prima gli id si copiavano così
// com'erano: i giri di una persona potevano finire nell'account di un'altra, e quelli con un id già usato sparivano.
export async function importOldDb(index) {
  const c = listOldDbCandidates()[Number(index)];
  if (!c) throw Object.assign(new Error("Database non trovato: rifai la ricerca e riprova."), { status: 404 });

  const report = {};
  await withClient(c.url, async (src) => {
    const read = async (table) => (await srcTableExists(src, table)) ? (await src.query(`SELECT * FROM ${table}`)).rows : [];
    // Copia ciò che manca; risponde con la corrispondenza fra id vecchi e nuovi. `change` prepara la riga (null = non si copia).
    const copy = async (table, change = (row) => row) => {
      const source = await read(table), rows = source.map(change).filter(Boolean);
      const known = new Map(), ids = new Map(), missing = [];
      for (const row of await runSql(`SELECT id, ${CONTENT[table].join(", ")}, created_at FROM ${table};`, true)) for (const key of keysOf(table, row)) known.set(key, row.id);
      const free = await newIds(table, rows.length);
      for (const row of rows) {
        let id = keysOf(table, row).map((key) => known.get(key)).find((found) => found != null);
        if (id == null) missing.push({ ...row, id: (id = free.shift()) });
        ids.set(row.id, id);
      }
      await insertRows(table, missing);
      report[table] = { source: source.length, copied: missing.length };
      return ids;
    };

    const users = await copy("users");
    const owned = (row) => users.has(row.user_id) ? { ...row, user_id: users.get(row.user_id) } : null;

    const settings = await read("user_settings"), configured = new Set((await runSql("SELECT user_id FROM user_settings;", true)).map((r) => r.user_id));
    const missingSettings = settings.map(owned).filter((row) => row && !configured.has(row.user_id));
    await insertRows("user_settings", missingSettings);
    report.user_settings = { source: settings.length, copied: missingSettings.length };

    const contacts = await copy("addresses", owned), folders = await copy("folders", owned);
    // Dentro giri e piani ogni tappa cita il suo contatto: si passa all'id nuovo, o a nessuno se il contatto non c'è
    const relink = (json) => JSON.stringify(JSON.parse(json || "{}", (key, value) => key === "addressId" ? contacts.get(Number(value)) ?? null : value));
    const withStops = (row) => owned(row) && { ...owned(row), payload_json: relink(row.payload_json) };
    await copy("planned_routes", (row) => withStops({ ...row, folder_id: folders.get(row.folder_id) ?? null }));
    await copy("multiday_plans", withStops);
  });
  return { host: maskHost(c.url), report };
}
