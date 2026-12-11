import { firebaseConfig, ADMIN_EMAIL } from "./config.js";

export const demo = !firebaseConfig.apiKey;
const FB = "https://www.gstatic.com/firebasejs/10.12.2/";
let fb = null;
const listeners = [];
export let user = null;
export let ready = false;
export const isAdmin = () => !!user && user.email === ADMIN_EMAIL && user.emailVerified !== false;
export const onUser = (f) => { listeners.push(f); f(user); };
const emit = () => listeners.forEach((f) => f(user));

async function loadFb() {
  if (fb) return fb;
  const [app, auth, fs] = await Promise.all([
    import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js")]);
  const a = app.initializeApp(firebaseConfig);
  fb = { auth, fs, a, db: fs.getFirestore(a), au: auth.getAuth(a) };
  auth.onAuthStateChanged(fb.au, (u) => { user = u ? { uid: u.uid, email: u.email, name: u.displayName, photo: u.photoURL, emailVerified: u.emailVerified } : null; ready = true; emit(); syncP = syncMine(); });
  return fb;
}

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
    await f.fs.updateDoc(f.fs.doc(f.db, "chuparim", id), { likes: f.fs.increment(on ? 1 : -1) });
    if (user) { const r = f.fs.doc(f.db, "users", user.uid, "likes", id); on ? await f.fs.setDoc(r, { ts: Date.now() }) : await f.fs.deleteDoc(r); }
    if (on) track(id, "like");
  } catch (e) { /* keep the local state */ }
  return on;
}
export async function toggleMark(id) {
  if (!user || demo) return null;
  const on = !marks.has(id); on ? marks.add(id) : marks.delete(id);
  try {
    const f = await loadFb(); const r = f.fs.doc(f.db, "users", user.uid, "bookmarks", id);
    on ? await f.fs.setDoc(r, { ts: Date.now() }) : await f.fs.deleteDoc(r);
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
export async function listMySuggestions() {
  if (!user) return [];
  if (demo) return ls("demo_suggestions", []).filter((x) => x.authorUid === user.uid).reverse();
  const { fs, db } = await loadFb();
  const q = fs.query(fs.collection(db, "suggestions"), fs.where("authorUid", "==", user.uid), fs.limit(100));
  const s = await fs.getDocs(q);
  return s.docs.map((d) => ({ ...d.data(), id: d.id })).sort((a, b) => (b.ts?.toMillis?.() || 0) - (a.ts?.toMillis?.() || 0));
}
export async function listMine() {
  if (!user) return [];
  if (demo) return ls("demo_added", []);
  const f = await loadFb();
  const s = await f.fs.getDocs(f.fs.query(f.fs.collection(f.db, "chuparim"), f.fs.where("authorUid", "==", user.uid)));
  return s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const sv = (k, v) => localStorage.setItem(k, JSON.stringify(v));
ls("likes", []).forEach((x) => likes.add(x));
if (demo) profile = ls("demo_profile", null);

export async function init() {
  if (demo) {
    user = ls("demo_user", null); emit();
  } else await loadFb();
}

export async function signIn() {
  if (demo) {
    user = { uid: "demo", email: ADMIN_EMAIL, name: "מצב הדגמה", emailVerified: true };
    sv("demo_user", user); emit(); return;
  }
  const f = await loadFb();
  await f.auth.signInWithPopup(f.au, new f.auth.GoogleAuthProvider());
}
export async function signOut() {
  if (demo) { user = null; localStorage.removeItem("demo_user"); emit(); return; }
  const f = await loadFb(); await f.auth.signOut(f.au);
}

// ---- data ----
let seed = null;
async function seedData() {
  if (!seed) seed = await (await fetch("chuparim.json")).json();
  return seed;
}

// approved chuparim (public)
export async function listApproved() {
  if (demo) {
    const base = (await seedData()).map((c) => ({ ...c, status: "approved" }));
    const extra = ls("demo_added", []).filter((c) => c.status === "approved");
    const ov = ls("demo_overrides", {});
    return [...base, ...extra].map((c) => ({ ...c, ...(ov[c.id] || {}) })).filter((c) => c.status !== "rejected" && c.status !== "pending");
  }
  const f = await loadFb();
  const q = f.fs.query(f.fs.collection(f.db, "chuparim"), f.fs.where("status", "==", "approved"));
  const s = await f.fs.getDocs(q);
  return s.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function listAll() {
  if (demo) {
    const base = (await seedData()).map((c) => ({ ...c, status: "approved" }));
    const ov = ls("demo_overrides", {});
    return [...base, ...ls("demo_added", [])].map((c) => ({ ...c, ...(ov[c.id] || {}) }));
  }
  const f = await loadFb();
  const s = await f.fs.getDocs(f.fs.collection(f.db, "chuparim"));
  return s.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function submit(c) {
  const rec = { ...c, status: "pending", authorUid: user?.uid || "", authorName: user?.name || "", authorEmail: user?.email || "", createdAt: Date.now() };
  if (demo) {
    const a = ls("demo_added", []); a.push({ id: "u" + Date.now(), ...rec }); sv("demo_added", a); return;
  }
  const f = await loadFb();
  await f.fs.addDoc(f.fs.collection(f.db, "chuparim"), { ...rec, createdAt: f.fs.serverTimestamp(), views: 0, copies: 0, shares: 0, downloads: 0 });
}

export async function setStatus(id, patch) {
  if (demo) {
    const added = ls("demo_added", []); const i = added.findIndex((c) => c.id === id);
    if (i >= 0) { added[i] = { ...added[i], ...patch }; sv("demo_added", added); return; }
    const ov = ls("demo_overrides", {}); ov[id] = { ...(ov[id] || {}), ...patch }; sv("demo_overrides", ov); return;
  }
  const f = await loadFb();
  await f.fs.updateDoc(f.fs.doc(f.db, "chuparim", id), patch);
}

// click tracking: type = view | copy | share | download | random
export async function track(id, type) {
  const day = new Date().toISOString().slice(0, 10);
  if (demo) {
    const e = ls("demo_events", []); e.push({ chuparId: id, type, day, ts: Date.now() }); sv("demo_events", e.slice(-5000)); return;
  }
  try {
    const f = await loadFb();
    await f.fs.addDoc(f.fs.collection(f.db, "events"), { chuparId: id, type, day, ts: f.fs.serverTimestamp(), uid: user?.uid || "" });
    const field = { view: "views", copy: "copies", share: "shares", download: "downloads" }[type];
    if (field && id && !id.startsWith("__")) await f.fs.updateDoc(f.fs.doc(f.db, "chuparim", id), { [field]: f.fs.increment(1) });
  } catch (e) { /* tracking never blocks the UI */ }
}

export async function listEvents(days = 30) {
  const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
  if (demo) return ls("demo_events", []).filter((e) => e.day >= since);
  const f = await loadFb();
  const q = f.fs.query(f.fs.collection(f.db, "events"), f.fs.where("day", ">=", since));
  const s = await f.fs.getDocs(q);
  return s.docs.map((d) => d.data());
}

// one-time import of the seed list into Firestore (admin only)
export async function importSeed(progress) {
  const data = await seedData();
  const f = await loadFb();
  for (let i = 0; i < data.length; i += 400) {
    const b = f.fs.writeBatch(f.db);
    data.slice(i, i + 400).forEach((c) => {
      b.set(f.fs.doc(f.db, "chuparim", c.id), { ...c, status: "approved", views: 0, copies: 0, shares: 0, downloads: 0, createdAt: f.fs.serverTimestamp(), authorName: "", authorEmail: "" });
    });
    await b.commit(); progress?.(Math.min(i + 400, data.length), data.length);
  }
}

export const SUGGESTION_LIMIT = 2500;
export async function suggestCorrection(chuparId, origText, suggestedText) {
  if (!user || !suggestedText.trim() || origText === suggestedText || origText.length > SUGGESTION_LIMIT || suggestedText.length > SUGGESTION_LIMIT) throw new Error("invalid-suggestion");
  const rec = { chuparId, origText, suggestedText, authorUid: user.uid, status: "pending" };
  if (demo) {
    const target = (await listApproved()).find((c) => c.id === chuparId);
    if (!target || target.text !== origText) throw new Error("stale-suggestion");
    sv("demo_suggestions", [...ls("demo_suggestions", []), { ...rec, id: crypto.randomUUID(), ts: Date.now() }]);
    return;
  }
  const { fs, db } = await loadFb();
  await fs.addDoc(fs.collection(db, "suggestions"), { ...rec, ts: fs.serverTimestamp() });
}

export async function listSuggestions() {
  if (!isAdmin()) return [];
  if (demo) return ls("demo_suggestions", []).filter((x) => x.status === "pending").reverse();
  const { fs, db } = await loadFb();
  const query = fs.query(fs.collection(db, "suggestions"), fs.where("status", "==", "pending"), fs.limit(100));
  const snap = await fs.getDocs(query);
  return snap.docs.map((d) => ({ ...d.data(), id: d.id })).sort((a, b) => a.ts.toMillis() - b.ts.toMillis());
}

export async function reviewSuggestion(id, accept) {
  if (!isAdmin()) throw new Error("access-denied");
  const status = accept ? "approved" : "rejected";
  const check = (s, target) => {
    if (!s || s.status !== "pending") throw new Error("already-reviewed");
    if (accept && (target?.status !== "approved" || target?.text !== s.origText)) throw new Error("stale-suggestion");
  };
  if (demo) {
    const all = ls("demo_suggestions", []), s = all.find((x) => x.id === id);
    const target = accept && s ? (await listApproved()).find((c) => c.id === s.chuparId) : null;
    check(s, target);
    if (accept) await setStatus(s.chuparId, { text: s.suggestedText });
    s.status = status; sv("demo_suggestions", all); return;
  }
  const { fs, db } = await loadFb();
  return fs.runTransaction(db, async (tx) => {
    const ref = fs.doc(db, "suggestions", id), s = (await tx.get(ref)).data();
    if (!s || s.status !== "pending") throw new Error("already-reviewed");
    if (accept) {
      const target = fs.doc(db, "chuparim", s.chuparId);
      check(s, (await tx.get(target)).data());
      tx.update(target, { text: s.suggestedText });
    }
    tx.update(ref, { status });
  });
}
