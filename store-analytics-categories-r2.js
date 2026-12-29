import { endpoint as analyticsEndpoint, localAnalytics } from "./analytics-category-r2.js";
import { signal } from "./analytics-category-r2.js";
import { topicOf } from "./analytics-category-r2.js";
import { firebaseConfig, ADMIN_EMAIL, ADMIN_UID, RTDB_URL, USAGE_BUDGET_BYTES, USAGE_OVERHEAD_BYTES, USAGE_WARN_FRACTION, USAGE_CONSOLE_URL } from "./config-r1.js";
export { USAGE_BUDGET_BYTES, USAGE_WARN_FRACTION, USAGE_CONSOLE_URL };

export const demo = !firebaseConfig.apiKey;
const FB = "https://www.gstatic.com/firebasejs/10.12.2/";
let fb = null;
const listeners = [];
export let user = null;
export let ready = false;
export const isOwner = () => !!user && (demo ? (user.role || "owner") === "owner" : user.uid === ADMIN_UID);
export let role = "user";
export let roleReady = false;
export const isAdmin = () => isOwner() || role === "admin";
export const mayModerate = () => isAdmin() || role === "editor";
export const maySeeStats = () => isAdmin() || role === "viewer";
export const isPrimaryOwnerAccount = (uid) => demo ? (isOwner() && uid === user?.uid) : uid === ADMIN_UID;
export const isProtectedAccount = (uid) => isPrimaryOwnerAccount(uid) || uid === user?.uid;
let roleRun = 0;
async function refreshRole(reset = false) {
  const seq = ++roleRun, uid = user?.uid;
  const publish = (value, status) => {
    if (seq !== roleRun || uid !== user?.uid) return;
    if (reset || value !== role || status !== roleReady) { role = value; roleReady = status; emit(); }
  };
  if (!uid || isOwner()) { publish(isOwner() ? "admin" : "user", true); return; }
  if (demo) { publish(ROLES.includes(user.role) ? user.role : "user", true); return; }
  if (reset) publish("user", false);
  try {
    const token = await idToken(); if (!token || seq !== roleRun) return;
    const value = await rtdbGet(`/users_registry/${uid}/role`, { token, countUsage: false });
    publish(ROLES.includes(value) ? value : "user", true);
  } catch { publish("user", true); }
}
if (!demo && typeof window !== "undefined") window.addEventListener("focus", () => { if (ready) refreshRole(); });
export const onUser = (f) => { listeners.push(f); f(user); };
const emit = () => listeners.forEach((f) => f(user));

async function loadFb() {
  if (fb) return fb;
  const [app, auth, fs] = await Promise.all([
    import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js")]);
  const a = app.initializeApp(firebaseConfig);
  fb = { auth, fs, a, db: fs.getFirestore(a), au: auth.getAuth(a) };
  auth.onAuthStateChanged(fb.au, (u) => { user = u ? { uid: u.uid, email: u.email, name: u.displayName, photo: u.photoURL, emailVerified: u.emailVerified } : null; ready = true; refreshRole(true); syncP = syncMine(); registerSelf(); });
  // חזרה מהתחברות בהפניה: בלי זה התוצאה/השגיאה נבלעות
  auth.getRedirectResult(fb.au).then((r) => { try { sessionStorage.removeItem("auth_redirect_pending"); } catch {} })
    .catch((e) => { console.error("redirectResult", e.code, e.message); window.__authError = e.code; try { sessionStorage.removeItem("auth_redirect_pending"); } catch {} });
  return fb;
}

// ---- RTDB REST (content authority) ----
let RTDB = RTDB_URL, NSQ = "";
export const __setRtdb = (base, ns) => { RTDB = base; NSQ = ns ? `?ns=${encodeURIComponent(ns)}` : ""; }; // test seam, unused in production
const SV_INC = { ".sv": { increment: 1 } };

let testToken = null;
export const __setToken = (t) => { testToken = t; }; // test seam, unused in production
export const __setUser = (u) => { user = u; }; // test seam, unused in production
async function idToken() {
  if (testToken) return testToken;
  const f = await loadFb();
  const u = f.au.currentUser;
  return u ? u.getIdToken() : null;
}
function qs(extra) {
  const p = new URLSearchParams(NSQ.slice(1));
  if (extra) for (const [k, v] of Object.entries(extra)) p.set(k, v);
  const s = p.toString();
  return s ? `?${s}` : "";
}
// one RTDB request; accounts its cost to /usage (fire-and-forget). Throws on HTTP error.
async function rtdb(path, { method = "GET", body, token, etag, ifNoneMatch, ifMatch, countUsage = true, printSilent = false, query = {} } = {}) {
  const headers = {};
  if (etag) headers["X-Firebase-ETag"] = "true";
  if (ifNoneMatch) headers["If-None-Match"] = ifNoneMatch;
  if (ifMatch) headers["If-Match"] = ifMatch;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const res = await fetch(`${RTDB}${path === "" ? "/" : path}.json${qs({ ...(token ? { auth: token } : {}), ...(printSilent ? { print: "silent" } : {}), ...query })}`, { method, cache: "no-store", signal: AbortSignal.timeout(10000), headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  if (res.status === 304) { if (countUsage) usageAdd(0); return { status: 304, data: null, etag: res.headers.get("ETag") }; }
  const text = await res.text();
  if (!res.ok) { const err = new Error(res.status === 412 ? "stale-suggestion" : `rtdb-${res.status}`); err.status = res.status; throw err; }
  if (countUsage) usageAdd(new TextEncoder().encode(text).length);
  return { status: res.status, data: text ? JSON.parse(text) : null, etag: res.headers.get("ETag") };
}
const rtdbGet = (p, o) => rtdb(p, o).then((r) => r.data);

// ---- usage self-accounting (estimate; never authoritative) ----
function usageAdd(payloadBytes) {
  if (demo) return;
  const month = new Date().toISOString().slice(0, 7);
  const inc = payloadBytes + 2 * USAGE_OVERHEAD_BYTES + 64;
  rtdb(`/usage/${month}`, { method: "PATCH", body: { bytes: { ".sv": { increment: inc } }, requests: { ".sv": { increment: 1 } } }, countUsage: false, printSilent: true }).catch(() => {});
}
// Request read-only Monitoring access only after the owner presses the quota button.
export async function quotaSnapshot() {
  if (!isOwner()) throw new Error("access-denied");
  const {readQuotaMetrics,quotaDemo} = await import("./quota-r1.js");
  if (demo) return quotaDemo();
  const f = await loadFb(), u = f.au.currentUser;
  if (!u || u.uid !== ADMIN_UID) throw new Error("access-denied");
  const provider = new f.auth.GoogleAuthProvider();
  provider.addScope("https://www.googleapis.com/auth/monitoring.read");
  provider.setCustomParameters({ prompt: "select_account" });
  const result = await f.auth.reauthenticateWithPopup(u, provider);
  if (!isOwner() || f.au.currentUser?.uid !== u.uid || result.user.uid !== u.uid) throw new Error("access-denied");
  const credential = f.auth.GoogleAuthProvider.credentialFromResult(result);
  if (!credential?.accessToken) throw new Error("monitor-access");
  const namespace = new URL(RTDB_URL).hostname.split(".")[0];
  // The Google access token is used for this read only and is not persisted by this app.
  const snapshot = await readQuotaMetrics({project:firebaseConfig.projectId,namespace,token:credential.accessToken});
  if (!isOwner() || f.au.currentUser?.uid !== u.uid) throw new Error("access-denied");
  return snapshot;
}

export async function getUsage() {
  if (!isOwner()) return null;
  const token = await idToken();
  const month = new Date().toISOString().slice(0, 7);
  const u = await rtdbGet(`/usage/${month}`, { token });
  return { month, bytes: u?.bytes || 0, requests: u?.requests || 0 };
}

// ---- personal data (Firestore users/*, unchanged) ----
export const likes = new Set();
export const marks = new Set();
export let profile = null;
let syncP = Promise.resolve(), wasIn = false;
export const whenSynced = () => syncP;
async function syncMine() {
  const f = fb;
  if (!user) { if (wasIn) { likes.clear(); localStorage.setItem("likes", "[]"); } marks.clear(); profile = null; wasIn = false; emit(); return; }
  wasIn = true;
  try {
    const col = (n) => f.fs.collection(f.db, "users", user.uid, n);
    const [l, b] = await Promise.all([f.fs.getDocs(col("likes")), f.fs.getDocs(col("bookmarks"))]);
    const server = new Set(l.docs.map((d) => d.id));
    for (const id of [...likes]) if (!server.has(id)) await f.fs.setDoc(f.fs.doc(f.db, "users", user.uid, "likes", id), { ts: Date.now() });
    server.forEach((id) => likes.add(id)); localStorage.setItem("likes", JSON.stringify([...likes]));
    marks.clear(); b.docs.forEach((d) => marks.add(d.id));
    try { const pr = await f.fs.getDoc(f.fs.doc(f.db, "users", user.uid, "profile", "data")); profile = pr.exists() ? pr.data() : null; } catch (e2) { profile = null; }
  } catch (e) { /* personal data is optional */ }
  emit();
}
export async function toggleLike(id) {
  const on = !likes.has(id); on ? likes.add(id) : likes.delete(id);
  localStorage.setItem("likes", JSON.stringify([...likes]));
  if (demo) return on;
  try {
    const f = await loadFb();
    rtdb(`/counters/${id}/likes`, { method: "PUT", body: { ".sv": { increment: on ? 1 : -1 } } }).catch(() => {});
    if (user) { const r = f.fs.doc(f.db, "users", user.uid, "likes", id); on ? await f.fs.setDoc(r, { ts: Date.now() }) : await f.fs.deleteDoc(r); }
    if (on) track(id, "like");
  } catch (e) { /* keep the local state */ }
  return on;
}
export async function toggleMark(id) {
  const on = !marks.has(id); on ? marks.add(id) : marks.delete(id);
  if (demo) { if (on) track(id, "bookmark"); return on; } // הדגמה: מקומי בלבד, בלי שרת
  if (!user) { on ? marks.delete(id) : marks.add(id); return null; }
  try {
    const f = await loadFb();
    rtdb(`/counters/${id}/saves`, { method: "PUT", body: { ".sv": { increment: on ? 1 : -1 } } }).catch(() => {});
    const r = f.fs.doc(f.db, "users", user.uid, "bookmarks", id);
    on ? await f.fs.setDoc(r, { ts: Date.now() }) : await f.fs.deleteDoc(r);
    if (on) track(id, "bookmark"); // מועדפים: סופרים הוספה בלבד, לא הסרה
  } catch (e) { on ? marks.delete(id) : marks.add(id); return null; }
  return on;
}
export async function saveProfile(p) {
  const rec = { shevet: String(p?.shevet || "").slice(0, 60), movement: String(p?.movement || "").slice(0, 60), groupSize: Math.max(0, Math.min(500, parseInt(p?.groupSize, 10) || 0)) };
  if (demo) { sv("demo_profile", rec); profile = rec; return true; }
  if (!user) return false;
  try {
    const f = await loadFb();
    await f.fs.setDoc(f.fs.doc(f.db, "users", user.uid, "profile", "data"), rec);
    profile = rec; return true;
  } catch (e) { return false; }
}

const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const sv = (k, v) => localStorage.setItem(k, JSON.stringify(v));
ls("likes", []).forEach((x) => likes.add(x));
if (demo) profile = ls("demo_profile", null);

export async function init() {
  if (demo) { user = ls("demo_user", null); ready = true; await refreshRole(true); } else await loadFb();
}
let signInP = null;
export function signIn() {
  if (signInP) return signInP; // לחיצה כפולה לא מבטלת את חלון ההתחברות
  signInP = (async () => {
    if (demo) {
      user = { uid: "demo", email: ADMIN_EMAIL, name: "מצב הדגמה", emailVerified: true };
      sv("demo_user", user); await refreshRole(true); return;
    }
    const f = fb || await loadFb();
    const provider = new f.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try { await f.auth.signInWithPopup(f.au, provider); }
    catch (e) {
      console.error("signIn", e.code, e.message);
      if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") {
        try { sessionStorage.setItem("auth_redirect_pending", "1"); } catch {}
        await f.auth.signInWithRedirect(f.au, provider); return;
      }
      throw e;
    }
  })().finally(() => { signInP = null; });
  return signInP;
}
export async function signOut() {
  if (demo) { user = null; localStorage.removeItem("demo_user"); await refreshRole(true); return; }
  const f = await loadFb(); await f.auth.signOut(f.au);
}

// ---- content (RTDB) ----
let seed = null;
const publicTopics = new Map();
const rememberTopics = rows => { publicTopics.clear(); for (const c of rows) publicTopics.set(c.id,c.category); return rows; };
async function seedData() {
  if (!seed) seed = await (await fetch("chuparim.json")).json();
  return seed;
}
export let contentState = "ok"; // "ok" | "unverifiable" (fail-closed)
const objToList = (o) => Object.entries(o || {}).map(([id, n]) => ({ id, ...n }));
const withCounters = (list, counters) => list.map((c) => ({ views: 0, copies: 0, shares: 0, downloads: 0, likes: 0, saves: 0, ...(counters?.[c.id] || {}), ...c }));

async function fetchNotes() {
  let cachedEtag;
  try { cachedEtag = localStorage.getItem("rtdb_notes_etag"); } catch {}
  const r = await rtdb("/notes", { etag: true, ifNoneMatch: cachedEtag || undefined });
  if (r.status === 304) {
    const cached = localStorage.getItem("rtdb_notes");
    if (cached == null) { // cache lost but etag known: force a full fetch
      localStorage.removeItem("rtdb_notes_etag");
      return fetchNotes();
    }
    return JSON.parse(cached) || {};
  }
  const body = r.data || {};
  try { localStorage.setItem("rtdb_notes", JSON.stringify(body)); if (r.etag) localStorage.setItem("rtdb_notes_etag", r.etag); } catch (e) { /* cache is best-effort */ }
  return body;
}
async function fetchCounters() {
  let cachedEtag;
  try { cachedEtag = localStorage.getItem("rtdb_counters_etag"); } catch {}
  const r = await rtdb("/counters", { etag: true, ifNoneMatch: cachedEtag || undefined });
  if (r.status === 304) {
    try { return JSON.parse(localStorage.getItem("rtdb_counters")) || {}; } catch { localStorage.removeItem("rtdb_counters_etag"); return fetchCounters(); }
  }
  const body = r.data || {};
  try { localStorage.setItem("rtdb_counters", JSON.stringify(body)); if (r.etag) localStorage.setItem("rtdb_counters_etag", r.etag); } catch (e) { /* best-effort */ }
  return body;
}

export async function listApproved() {
  if (demo) {
    const base = (await seedData()).map((c) => ({ ...c, status: "approved" }));
    const extra = ls("demo_added", []).filter((c) => c.status === "approved");
    const ov = ls("demo_overrides", {});
    return rememberTopics([...base, ...extra].map((c) => ({ ...c, ...(ov[c.id] || {}) })).filter((c) => c.status !== "rejected" && c.status !== "pending"));
  }
  try {
    const [notes, counters] = await Promise.all([fetchNotes(), fetchCounters()]);
    contentState = "ok";
    return rememberTopics(withCounters(objToList(notes), counters).map((c) => ({ ...c, status: "approved" })));
  } catch (e) {
    contentState = "unverifiable"; // fail closed: show nothing when content state cannot be verified
    return [];
  }
}

// already-open page: re-verify content every 2 minutes and on tab refocus
let watching = false;
export function watchContent(cb) {
  if (watching || demo) return; watching = true;
  let checking = false, lastVersion, down = false, fails = 0;
  const check = async () => {
    if (checking) return;
    checking = true;
    try {
      const v = await rtdbGet("/meta/version"); // tiny poll; full refetch only on version change or recovery
      fails = 0;
      const wasDown = down; down = false;
      if (lastVersion === undefined) { lastVersion = v; return; }
      if (v !== lastVersion || wasDown) {
        lastVersion = v;
        const notes = await listApproved();
        cb(notes, contentState);
      }
    } catch (e) {
      fails += 1;
      if (fails >= 2) { down = true; fails = 0; cb([], "unverifiable"); }
    } finally { checking = false; }
  };
  check(); // baseline version at registration (runs right after the app's initial load)
  setInterval(() => { if (!document.hidden) check(); }, 120000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
}

// ---- admin views (RTDB) ----
let adminCache = [];
export async function listAll() {
  if (!mayModerate()) throw new Error("access-denied");
  if (demo) {
    const base = (await seedData()).map((c) => ({ ...c, status: "approved" }));
    const ov = ls("demo_overrides", {});
    return [...base, ...ls("demo_added", [])].map((c) => ({ ...c, ...(ov[c.id] || {}) }));
  }
  const token = await idToken();
  const [notes, hidden, pending, counters] = await Promise.all([
    rtdbGet("/notes", { token }), rtdbGet("/hidden", { token }), rtdbGet("/pending", { token }), rtdbGet("/counters"),
  ]);
  const list = [
    ...objToList(notes).map((c) => ({ ...c, status: "approved" })),
    ...objToList(hidden).map((c) => ({ ...c, status: "rejected" })),
    ...objToList(pending).map((c) => ({ ...c, moderationRejected: c.status === "rejected" })),
  ];
  adminCache = withCounters(list, counters);
  return adminCache;
}

// ---- writes (RTDB, admin where noted) ----
export async function submit(c) {
  const rec = { ...c, status: "pending", authorUid: user?.uid || "", authorName: user?.name || "", authorEmail: user?.email || "", createdAt: Date.now() };
  if (demo) {
    const a = ls("demo_added", []); a.push({ id: "u" + Date.now(), ...rec }); sv("demo_added", a); return;
  }
  const token = await idToken();
  const r = await rtdb("/pending", { method: "POST", body: rec, token });
  const id = r.data.name;
  // הרשומה ב-/pending כבר נשמרה; כשל בעותק האישי לא יוצג כשליחה שנכשלה (ומונע שליחה כפולה)
  await rtdb(`/pending_by_user/${user.uid}/${id}`, { method: "PUT", body: { ...rec, id }, token }).catch(() => {});
}

async function multiPatch(patch, token = null) {
  await rtdb("", { method: "PATCH", body: patch, token: token || await idToken(), printSilent: true });
}

// The flag permits deploying the compatible client before enforcing audit rules.
// Read the head before the item. The server checks both together on commit.
async function historyContext(id, token) {
  if (await rtdbGet("/meta/historyEnabled", { token }) !== true) return null;
  const actor = user?.uid;
  if (!actor) throw new Error("access-denied");
  const [previous, actorName] = await Promise.all([
    rtdbGet(`/mod_heads/${id}`, { token }),
    rtdbGet(`/users_registry/${actor}/name`, { token }),
  ]);
  return { note: id, actor, actorName: actorName || "", previous: previous || "none" };
}
async function applyHistory(ctx, kind, before, after, patch, token, { undoOf = "none", reference = "none" } = {}) {
  if (!ctx || ctx.actor !== user?.uid) throw new Error("access-denied");
  const key = randId();
  try {
    await multiPatch({ ...patch, "/meta/version": SV_INC,
      [`/mod_heads/${ctx.note}`]: key, [`/mod_history/${key}`]: {
        ...ctx, kind, undoOf, reference, ts: { ".sv": "timestamp" },
        beforeTitle: before.title || "", beforeText: before.text ?? "",
        afterTitle: after.title || "", afterText: after.text ?? "",
      } }, token);
  } catch (err) {
    // A newer change, role revocation or service error must never fall back to an unlogged write.
    if (ctx.actor === user?.uid && err.status === 401) {
      const head = await rtdbGet(`/mod_heads/${ctx.note}`, { token }).catch(() => undefined);
      if (head !== undefined && (head || "none") !== ctx.previous) throw new Error("history-stale");
    }
    throw err;
  }
}
export async function listModerationHistory() {
  if (!isAdmin()) throw new Error("access-denied");
  if (demo) return { enabled: false, rows: [] };
  const token = await idToken();
  if (await rtdbGet("/meta/historyEnabled", { token }) !== true) return { enabled: false, rows: [] };
  const rows = await rtdbGet("/mod_history", { token, query: { orderBy: JSON.stringify("ts"), limitToLast: 30 } });
  return { enabled: true, rows: objToList(rows).sort((a, b) => b.ts - a.ts || b.id.localeCompare(a.id)) };
}
export async function undoModeration(row) {
  if (!isAdmin() || demo || row.undoOf !== "none" || !["edit", "fix", "hide", "restore"].includes(row.kind)) throw new Error("access-denied");
  const id = row.note, token = await idToken(), ctx = await historyContext(id, token);
  if (!ctx || ctx.previous !== row.id) throw new Error("history-stale");
  const path = row.kind === "hide" ? `/hidden/${id}` : `/notes/${id}`;
  const cur = await rtdbGet(path, { token });
  if (!cur || cur.text !== row.afterText || (cur.title || "") !== row.afterTitle) throw new Error("history-stale");
  const options = { undoOf: row.id };
  if (row.kind === "hide") return applyHistory(ctx, "restore", cur, cur, { [path]: null, [`/notes/${id}`]: cur }, token, options);
  if (row.kind === "restore") return applyHistory(ctx, "hide", cur, cur, { [path]: null, [`/hidden/${id}`]: cur }, token, options);
  const prev = { title: row.beforeTitle, text: row.beforeText };
  return applyHistory(ctx, "edit", cur, prev, { [`${path}/title`]: prev.title, [`${path}/text`]: prev.text }, token, options);
}

export async function setStatus(id, patch) {
  if (!mayModerate()) throw new Error("access-denied");
  if (demo) {
    const added = ls("demo_added", []); const i = added.findIndex((c) => c.id === id);
    if (i >= 0) { const was = added[i].status; added[i] = { ...added[i], ...patch }; sv("demo_added", added);
      if (patch.status === "approved" && was !== "approved") await pushNotif(added[i].authorUid, "chupar", "הצ'ופר שלך אושר", "#/item/" + id);
      return; }
    const ov = ls("demo_overrides", {}); ov[id] = { ...(ov[id] || {}), ...patch }; sv("demo_overrides", ov); return;
  }
  const cur = adminCache.find((c) => c.id === id);
  if (patch.status === "rejected" && cur?.status === "approved") {
    await hidePublished(id);
  } else if (patch.status === "approved" && cur?.status === "rejected") {
    const token = await idToken();
    const ctx = await historyContext(id, token);
    const rec = await rtdbGet(`/hidden/${id}`, { token });
    if (!rec) throw new Error("already-moved");
    const move = { [`/hidden/${id}`]: null, [`/notes/${id}`]: rec };
    if (ctx) await applyHistory(ctx, "restore", rec, rec, move, token);
    else await multiPatch({ ...move, "/meta/version": SV_INC }, token);
  } else if (patch.status === "approved" && cur?.status === "pending") {
    const pub = { title: patch.title ?? cur.title, text: patch.text ?? cur.text, section: cur.section, category: cur.category, sub: cur.sub || "", file: cur.file || "", createdAt: cur.createdAt || Date.now(),
      ...(cur.authorName ? { authorName: cur.authorName } : {}), ...(cur.authorUid ? { authorUid: cur.authorUid } : {}),
      ...((cur.photoAttach?.url || cur.photoAttach?.dataUrl) ? { photos: [{ src: cur.photoAttach.url || cur.photoAttach.dataUrl, by: cur.authorName || "", uid: cur.authorUid || "" }] } : {}),
      ...(cur.fileAttach?.name ? { fileName: cur.fileAttach.name, fileSize: cur.fileAttach.size || 0, ...(cur.fileAttach.url ? { file: cur.fileAttach.url } : {}) } : {}) };
    const token = await idToken(), ctx = await historyContext(id, token);
    const approval = {
      [`/notes/${id}`]: pub,
      [`/pending/${id}`]: null,
      ...(cur.authorUid ? { [`/pending_by_user/${cur.authorUid}/${id}/status`]: "approved" } : {}),
    };
    if (ctx) await applyHistory(ctx, "publish", cur, pub, approval, token);
    else await multiPatch({ ...approval, "/meta/version": SV_INC }, token);
    await pushNotif(cur.authorUid, "chupar", "הצ'ופר שלך אושר", "#/item/" + id);
  } else if (patch.status === "rejected" && cur?.status === "pending") {
    await multiPatch({
      [`/pending/${id}/status`]: "rejected",
      ...(cur.authorUid ? { [`/pending_by_user/${cur.authorUid}/${id}/status`]: "rejected" } : {}),
    });
  } else if (patch.text != null && cur?.status === "approved") {
    return editPublished(id, { title: cur.title || "", text: cur.text }, { title: patch.title ?? cur.title ?? "", text: patch.text });
  } else {
    throw new Error("unsupported-status-change");
  }
}

// In-site moderation never depends on a cached admin queue. Edits compare the
// displayed revision and use an ETag to avoid overwriting another moderator.
export async function editPublished(id, expected, update) {
  if (!mayModerate()) throw new Error("access-denied");
  const title = update.title.trim(), text = update.text.trim();
  if (!text || text.length > 2500 || title.length > 200) throw new Error("invalid-note");
  if (demo) {
    const cur = (await listApproved()).find(c => c.id === id);
    if (!cur || cur.text !== expected.text || (cur.title || "") !== expected.title) throw new Error("stale-suggestion");
    return setStatus(id, { title, text });
  }
  const token = await idToken();
  const path = `/notes/${id}`, ctx = await historyContext(id, token);
  const cur = await rtdb(path, { token, etag: true });
  if (!cur.data || !cur.etag || cur.data.text !== expected.text || (cur.data.title || "") !== expected.title) throw new Error("stale-suggestion");
  if (text === cur.data.text && title === (cur.data.title || "")) return;
  if (ctx) return applyHistory(ctx, "edit", cur.data, { title, text }, { [`${path}/title`]: title, [`${path}/text`]: text }, token);
  await rtdb(path, { method: "PUT", body: { ...cur.data, title, text }, token, ifMatch: cur.etag });
  await multiPatch({ "/meta/version": SV_INC });
}
export async function hidePublished(id) {
  if (!mayModerate()) throw new Error("access-denied");
  if (demo) {
    if (!(await listApproved()).some(c => c.id === id)) throw new Error("already-moved");
    return setStatus(id, { status: "rejected" });
  }
  const token = await idToken(), ctx = await historyContext(id, token);
  const note = await rtdbGet(`/notes/${id}`, { token });
  if (!note) throw new Error("already-moved");
  const move = { [`/notes/${id}`]: null, [`/hidden/${id}`]: note };
  if (ctx) await applyHistory(ctx, "hide", note, note, move, token);
  else await multiPatch({ ...move, "/meta/version": SV_INC }, token);
}

export async function analyticsToken() {
  if (!isOwner()) return null;
  if (demo && localAnalytics) return 'demo-owner-local';
  return user?.emailVerified ? idToken() : null;
}
export function trackImpression(id) { const category=publicTopics.get(id); if(analyticsEndpoint && category)signal(topicOf(category),'impression'); }
export function trackDetail(category) { if (analyticsEndpoint) signal(topicOf(category), 'detail'); }
// ---- analytics ids (quota limits: one entry per session, one search per query per session) ----
const randId = () => { try { return crypto.randomUUID().replace(/-/g, ""); } catch { return Math.random().toString(36).slice(2) + Date.now().toString(36); } };
// מזהה מבקר קבוע במכשיר: אקראי, בלי פרטים אישיים; נועד רק לספור מבקרים ייחודיים
function visitorId() {
  try {
    let v = localStorage.getItem("vid");
    if (!v) { v = randId(); localStorage.setItem("vid", v); }
    return v;
  } catch { return randId(); }
}
// מזהה סשן: חי כל עוד הלשונית פתוחה; מקשר כניסה לפעולות באותו ביקור (יחס פעולה)
function sessionId() {
  try {
    let s = sessionStorage.getItem("sid");
    if (!s) { s = randId(); sessionStorage.setItem("sid", s); }
    return s;
  } catch { return randId(); }
}
const demoEvent = (rec) => { const e = ls("demo_events", []); e.push({ ...rec, ts: Date.now() }); sv("demo_events", e.slice(-5000)); };
async function addEvent(rec) {
  if (demo) { demoEvent(rec); return; }
  try {
    const f = await loadFb();
    await f.fs.addDoc(f.fs.collection(f.db, "events"), { ...rec, ts: f.fs.serverTimestamp(), uid: user?.uid || "" });
  } catch (e) { /* tracking never blocks the UI */ }
}
// כניסה לאתר: אירוע אחד לסשן בלבד, רפרוש לא סופר שוב (מגבלת מכסה)
export async function logEnter() {
  try {
    if (sessionStorage.getItem("entered")) return false;
    sessionStorage.setItem("entered", "1"); // מסמנים לפני הכתיבה, שלא ייכתב פעמיים
  } catch { /* בלי sessionStorage אי אפשר להגביל לסשן; לא כותבים */ return false; }
  if (analyticsEndpoint) { signal("site", "entry"); return true; }
  await addEvent({ type: "enter", vid: visitorId(), sid: sessionId(), day: new Date().toISOString().slice(0, 10) });
  return true;
}

// click tracking: Firestore events (admin analytics) + RTDB counter (public)
export async function track(id, type) {
  const day = new Date().toISOString().slice(0, 10);
  if (!demo) {
    const field = { view: "views", copy: "copies", share: "shares", download: "downloads" }[type];
    if (field && id && !id.startsWith("__")) rtdb(`/counters/${id}/${field}`, { method: "PUT", body: SV_INC }).catch(() => {});
  }
  if (analyticsEndpoint) {
    const cat = publicTopics.get(id);
    if (cat && type !== "view") signal(topicOf(cat), type);
    return;
  }
  await addEvent({ chuparId: id, type, sid: sessionId(), day });
}
// תיעוד חיפוש: פעם אחת לכל שאילתה בסשן (לא בכל הקלדה), כולל תוצאות>0; בלי תוצאות מסומן results=0
export async function logSearch(query, results = 0) {
  const q = String(query || "").trim().slice(0, 80);
  if (!q) return false;
  const key = q.toLowerCase();
  try {
    const seen = JSON.parse(sessionStorage.getItem("searched") || "[]");
    if (seen.includes(key)) return false;
    sessionStorage.setItem("searched", JSON.stringify([...seen, key].slice(-100)));
  } catch { /* בלי sessionStorage אי אפשר להגביל; לא כותבים */ return false; }
  if (analyticsEndpoint) { signal("site", "search"); if (!results) signal("site", "noresult"); return true; }
  await addEvent({ type: "search", query: q, results: Math.max(0, Math.min(100000, parseInt(results, 10) || 0)), sid: sessionId(), day: new Date().toISOString().slice(0, 10) });
  return true;
}
export async function listEvents(days = 30) {
  if (!isOwner()) throw new Error("access-denied");
  const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
  if (demo) return ls("demo_events", []).filter((e) => e.day >= since);
  const f = await loadFb();
  const q = f.fs.query(f.fs.collection(f.db, "events"), f.fs.where("day", ">=", since));
  const s = await f.fs.getDocs(q);
  return s.docs.map((d) => d.data());
}

export async function listMine() {
  if (!user) return [];
  if (demo) return ls("demo_added", []);
  const token = await idToken();
  const o = await rtdbGet(`/pending_by_user/${user.uid}`, { token });
  return objToList(o).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

// one-time import is a migration-script job in Design R; demo keeps its local behavior
export async function importSeed(progress) {
  if (!demo) throw new Error("use-migration-script");
  const data = await seedData();
  sv("demo_added", []); progress?.(data.length, data.length);
}

// ---- correction suggestions (RTDB) ----
export const SUGGESTION_LIMIT = 2500;
export async function suggestCorrection(chuparId, origText, suggestedText) {
  if (!user || !suggestedText.trim() || origText === suggestedText || origText.length > SUGGESTION_LIMIT || suggestedText.length > SUGGESTION_LIMIT) throw new Error("invalid-suggestion");
  const rec = { chuparId, origText, suggestedText, authorUid: user.uid, status: "pending", ts: { ".sv": "timestamp" } };
  if (demo) {
    const target = (await listApproved()).find((c) => c.id === chuparId);
    if (!target || target.text !== origText) throw new Error("stale-suggestion");
    sv("demo_suggestions", [...ls("demo_suggestions", []), { ...rec, id: crypto.randomUUID(), ts: Date.now() }]);
    return;
  }
  const token = await idToken();
  const r = await rtdb("/suggestions_admin", { method: "POST", body: rec, token });
  const id = r.data.name;
  await rtdb(`/suggestions_by_user/${user.uid}/${id}`, { method: "PUT", body: { ...rec, id }, token });
}
export async function listMySuggestions() {
  if (!user) return [];
  if (demo) return ls("demo_suggestions", []).filter((x) => x.authorUid === user.uid).reverse();
  const token = await idToken();
  const o = await rtdbGet(`/suggestions_by_user/${user.uid}`, { token });
  return objToList(o).sort((a, b) => (b.ts || 0) - (a.ts || 0));
}
export async function listSuggestions() {
  if (!mayModerate()) return [];
  if (demo) return ls("demo_suggestions", []).filter((x) => x.status === "pending").reverse();
  const token = await idToken();
  const o = await rtdbGet("/suggestions_admin", { token });
  return objToList(o).filter((x) => x.status === "pending").sort((a, b) => (a.ts || 0) - (b.ts || 0)).slice(0, 100);
}
// כל ההצעות בכל סטטוס, לסטטיסטיקת "הצעות אושרו" במסך הנתונים
export async function listAllSuggestions() {
  if (!mayModerate()) return [];
  if (demo) return ls("demo_suggestions", []);
  const token = await idToken();
  const o = await rtdbGet("/suggestions_admin", { token });
  return objToList(o);
}
export async function reviewSuggestion(id, accept) {
  if (!mayModerate()) throw new Error("access-denied");
  const status = accept ? "approved" : "rejected";
  if (demo) {
    const all = ls("demo_suggestions", []), s = all.find((x) => x.id === id);
    const target = accept && s ? (await listApproved()).find((c) => c.id === s.chuparId) : null;
    if (!s || s.status !== "pending") throw new Error("already-reviewed");
    if (accept && (target?.status !== "approved" || target?.text !== s.origText)) throw new Error("stale-suggestion");
    if (accept) await setStatus(s.chuparId, { text: s.suggestedText });
    s.status = status; sv("demo_suggestions", all);
    if (accept) await pushNotif(s.authorUid, "fix", "התיקון שלך אושר", "#/item/" + s.chuparId);
    return;
  }
  const token = await idToken();
  const s = await rtdbGet(`/suggestions_admin/${id}`, { token });
  if (!s || s.status !== "pending") throw new Error("already-reviewed");
  const patch = {
    [`/suggestions_admin/${id}/status`]: status,
    [`/suggestions_by_user/${s.authorUid}/${id}/status`]: status,
  };
  if (accept) {
    const ctx = await historyContext(s.chuparId, token);
    const cur = await rtdb(`/notes/${s.chuparId}`, { token, etag: true });
    const target = cur.data;
    if (!target || target.text !== s.origText) throw new Error("stale-suggestion");
    if (ctx) {
      await applyHistory(ctx, "fix", target, { ...target, text: s.suggestedText }, { ...patch, [`/notes/${s.chuparId}/text`]: s.suggestedText }, token, { reference: id });
      await pushNotif(s.authorUid, "fix", "התיקון שלך אושר", "#/item/" + s.chuparId);
      return;
    }
    // atomic check-and-set: a concurrent edit/hide changes the ETag and this PUT fails with stale-suggestion
    await rtdb(`/notes/${s.chuparId}`, { method: "PUT", body: { ...target, text: s.suggestedText }, token, ifMatch: cur.etag });
    patch["/meta/version"] = SV_INC;
  }
  await multiPatch(patch);
  if (accept) await pushNotif(s.authorUid, "fix", "התיקון שלך אושר", "#/item/" + s.chuparId);
  }

// ---- guide photos: pending admin approval, like suggestions ----
export async function submitPhoto(noteId, dataUrl, blob) {
  const url = blob ? await uploadToStorage(blob, `photos/${noteId}/${user?.uid || "anon"}-${Date.now()}.webp`) : null;
  const rec = { noteId, ...(url ? { url } : { dataUrl }), status: "pending", authorUid: user?.uid || "", authorName: user?.name || "", createdAt: Date.now() };
  if (demo) { const id = "ph" + Date.now(); const a = ls("demo_photo_pending", []); a.push({ id, ...rec }); sv("demo_photo_pending", a);
    const mine = ls("demo_my_photos", []); mine.push({ id, ...rec }); sv("demo_my_photos", mine); return; }
  const token = await idToken();
  const r = await rtdb("/photo_pending", { method: "POST", body: rec, token });
  await rtdb(`/photo_by_user/${user.uid}/${r.data.name}`, { method: "PUT", body: { ...rec, id: r.data.name }, token });
}

// ---- notifications: written by admin on approval, read by the user ----
async function pushNotif(uid, type, text, link, body) {
  if (!uid) return;
  const rec = { type, text, ...(body ? { body } : {}), link: link || "", read: false, createdAt: Date.now() };
  if (demo) { const a = ls("demo_notifications", []); a.push({ id: "n" + Date.now() + Math.random(), uid, ...rec }); sv("demo_notifications", a); return; }
  try { const token = await idToken(); await rtdb(`/notifications/${uid}`, { method: "POST", body: rec, token }); } catch {}
}
export async function listNotifications() {
  if (!user) return [];
  if (demo) return ls("demo_notifications", []).filter((n) => n.uid === user.uid).sort((a, b) => b.createdAt - a.createdAt);
  const token = await idToken();
  const o = await rtdbGet(`/notifications/${user.uid}`, { token });
  return objToList(o).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}
export async function markNotificationsRead(ids) {
  if (!user || !ids.length) return;
  if (demo) { const a = ls("demo_notifications", []); a.forEach((n) => { if (ids.includes(n.id)) n.read = true; }); sv("demo_notifications", a); return; }
  const patch = {}; ids.forEach((id) => { patch[`/notifications/${user.uid}/${id}/read`] = true; });
  await multiPatch(patch);
}
export async function listMyPhotos() {
  if (!user) return [];
  if (demo) return ls("demo_my_photos", []).filter((p) => p.authorUid === user.uid).slice().reverse();
  const token = await idToken();
  const o = await rtdbGet(`/photo_by_user/${user.uid}`, { token });
  return objToList(o).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

// ---- photo approval (admin) ----
export async function listPhotoPending() {
  if (!mayModerate()) throw new Error("access-denied");
  if (demo) return ls("demo_photo_pending", []).slice().reverse();
  const token = await idToken();
  const o = await rtdbGet("/photo_pending", { token });
  return objToList(o).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}
export async function reviewPhoto(id, accept) {
  if (!mayModerate()) throw new Error("access-denied");
  if (demo) {
    const a = ls("demo_photo_pending", []), ph = a.find((x) => x.id === id);
    if (!ph) throw new Error("already-reviewed");
    if (accept) {
      const note = (await listAll()).find((c) => c.id === ph.noteId);
      if (!note) throw new Error("note-missing");
      const photos = [...(note.photos || []), { src: ph.url || ph.dataUrl, by: ph.authorName || "", uid: ph.authorUid || "" }];
      const ov = ls("demo_overrides", {}); ov[ph.noteId] = { ...(ov[ph.noteId] || {}), photos }; sv("demo_overrides", ov);
    }
    const mine = ls("demo_my_photos", []); const mp = mine.find((x) => x.id === id); if (mp) mp.status = accept ? "approved" : "rejected"; sv("demo_my_photos", mine);
    sv("demo_photo_pending", a.filter((x) => x.id !== id));
    if (accept) await pushNotif(ph.authorUid, "photo", "התמונה שלך אושרה", "#/item/" + ph.noteId);
    return;
  }
  const token = await idToken();
  const ph = await rtdbGet(`/photo_pending/${id}`, { token });
  if (!ph) throw new Error("already-reviewed");
  const review = { [`/photo_pending/${id}`]: null,
    ...(ph.authorUid ? { [`/photo_by_user/${ph.authorUid}/${id}/status`]: accept ? "approved" : "rejected" } : {}) };
  if (accept) {
    const ctx = await historyContext(ph.noteId, token);
    const cur = await rtdb(`/notes/${ph.noteId}`, { token, etag: true });
    if (!cur.data) throw new Error("note-missing");
    const photos = [...(cur.data.photos || []), { src: ph.url || ph.dataUrl, by: ph.authorName || "", uid: ph.authorUid || "" }];
    if (ctx) {
      await applyHistory(ctx, "photo", cur.data, cur.data, { ...review, [`/notes/${ph.noteId}/photos`]: photos }, token, { reference: id });
      await pushNotif(ph.authorUid, "photo", "התמונה שלך אושרה", "#/item/" + ph.noteId);
      return;
    }
    await rtdb(`/notes/${ph.noteId}`, { method: "PUT", body: { ...cur.data, photos }, token, ifMatch: cur.etag });
  }
  await multiPatch({ ...review,
    ...(accept ? { "/meta/version": SV_INC } : {}) });
  if (accept) await pushNotif(ph.authorUid, "photo", "התמונה שלך אושרה", "#/item/" + ph.noteId);
}

// ---- Firebase Storage upload (ready; bucket not enabled yet -> caller falls back to dataUrl) ----
export async function uploadToStorage(blob, path) {
  if (demo || !blob) return null;
  try {
    const f = await loadFb();
    const st = await import(FB + "firebase-storage.js");
    const ref = st.ref(st.getStorage(f.a), path);
    await st.uploadBytes(ref, blob, { contentType: blob.type || "application/octet-stream" });
    return await st.getDownloadURL(ref);
  } catch { return null; }
}

// ---- users & roles ----
// רישום עצמי בכניסה: שם/אימייל/נראה לאחרונה; role ו-createdAt נשמרים
async function registerSelf() {
  if (demo || !user) return;
  const signedIn = user;
  try {
    const token = await idToken(); if (!token) return;
    const cur = await rtdbGet(`/users_registry/${signedIn.uid}`, { token });
    if (user !== signedIn) return;
    await rtdb(`/users_registry/${signedIn.uid}`, { method: "PATCH", token, body: {
      name: String(signedIn.name || "").slice(0, 120), email: String(signedIn.email || "").slice(0, 200),
      ...(cur ? {} : { role: "user", createdAt: Date.now() }), lastSeen: Date.now() } });
  } catch (e) { /* registry optional until rules merged */ }
}
export const ROLES = ["admin","editor","viewer","user"];
export async function listUsers() {
  if (!isAdmin()) return [];
  if (demo) return ls("demo_users", []);
  const token = await idToken();
  const o = await rtdbGet("/users_registry", { token });
  return o ? Object.entries(o).map(([uid, v]) => ({ ...v, uid, role: uid === ADMIN_UID ? "admin" : v.role })) : [];
}
export const ROLE_INFO = {
  admin: { label: "מנהל", desc: "גישה מלאה לניהול: אישור תוכן ותמונות, נתונים, משתמשים ומתן הרשאות." },
  editor: { label: "עורך", desc: "אישור ועריכת תוכן ותמונות בניהול, בלי מתן הרשאות." },
  viewer: { label: "צופה", desc: "צפייה בנתוני הניהול בלבד, בלי שינויים." },
  user: { label: "משתמש", desc: "משתמש רגיל, בלי גישת ניהול." } };
// מייל: נכתב לתור /mail_queue; שליחה בפועל דורשת שירות שולח (למשל Firebase Trigger Email / Worker)
async function queueRoleEmail(u, role) {
  if (!u?.email || u.emailConsent !== true) return false;
  const info = ROLE_INFO[role];
  const rec = { to: u.email, uid: u.uid || "", subject: `הצ'ופרון: ההרשאה שלך עודכנה ל${info.label}`,
    text: `שלום ${u.name || ""},\n\nההרשאה שלך בצ'ופרון למדריך עודכנה ל: ${info.label}.\n${info.desc}\n\nכניסה לאתר: https://eitanisrael.github.io/chuparon/\nזהו מייל מערכתי לא פרסומי.`,
    type: "role", role, status: "pending", createdAt: Date.now() };
  if (demo) { const a = ls("demo_mail_queue", []); a.push({ id: "m" + Date.now(), ...rec }); sv("demo_mail_queue", a); return true; }
  try { const token = await idToken(); await rtdb("/mail_queue", { method: "POST", body: rec, token }); return true; } catch { return false; }
}
export async function setUserRole(uid, role, expectedRole) {
  if (!isAdmin() || isProtectedAccount(uid) || !ROLES.includes(role)) throw new Error("access-denied");
  const info = ROLE_INFO[role];
  const check = current => {
    if (expectedRole != null && current !== expectedRole) throw new Error("role-changed");
    if (!isOwner() && (current === "admin" || role === "admin")) throw new Error("access-denied");
  };
  if (demo) { const a = ls("demo_users", []); const u = a.find((x) => x.uid === uid);
    if (!u) throw new Error("account-missing");
    check(u.role);
    if (u.role !== role) { u.role = role; sv("demo_users", a);
      await pushNotif(uid, "role", `ההרשאה שלך עודכנה ל${info.label}`, "#/notifications", info.desc);
      await queueRoleEmail(u, role); }
    return; }
  const token = await idToken();
  const account = user;
  const path = `/users_registry/${uid}`;
  const [cur, state] = await Promise.all([rtdbGet(path, { token }), rtdb(path + "/role", { token, etag: true })]);
  if (!cur || !state.etag || !ROLES.includes(state.data) || user !== account) throw new Error("account-missing");
  check(state.data);
  if (state.data !== role) {
    try { await rtdb(path + "/role", { method: "PUT", body: role, token, ifMatch: state.etag }); }
    catch (e) { if (e.status === 412) throw new Error("role-changed"); throw e; }
    await pushNotif(uid, "role", `ההרשאה שלך עודכנה ל${info.label}`, "#/notifications", info.desc);
    await queueRoleEmail({ uid, ...cur }, role);
  }
}
// אישור מיילים מערכתיים לא פרסומיים (נשאל בכניסה ראשונה)
export async function getEmailConsent() {
  if (!user) return null;
  if (demo) { const v = ls("demo_email_consent", null); return v && v.uid === user.uid ? v.consent : null; }
  const token = await idToken();
  const cur = await rtdbGet(`/users_registry/${user.uid}`, { token }).catch(() => null);
  return cur && "emailConsent" in cur ? cur.emailConsent : null;
}
export async function setEmailConsent(consent) {
  if (!user) return;
  if (demo) { sv("demo_email_consent", { uid: user.uid, consent }); return; }
  const token = await idToken();
  await rtdb(`/users_registry/${user.uid}/emailConsent`, { method: "PUT", body: !!consent, token });
}
