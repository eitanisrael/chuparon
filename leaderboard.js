/* קיפוד עף — טבלת השיאים */
import { firebaseConfig, RTDB_URL } from "./config-r1.js";
import * as S from "./store-analytics-categories-r2.js";

const DB = RTDB_URL;
const FB = "https://www.gstatic.com/firebasejs/10.12.2/";
const BEST_KEY = "chuparon.flappy.best.v1";
const CACHE_KEY = "chuparon.flappy.board.v2";
const CACHE_MS = 60000;
const TOP = 100;
const SHOW = 10;

const game = document.getElementById("fl-game");
if (game) init();

function init() {
  const field = game.querySelector(".fl-field");
  const header = game.querySelector(".fl-header");
  const closeBtn = header.querySelector(".fl-close");
  const card = game.querySelector(".fl-card");
  const actionBtn = card.querySelector(".fl-action");
  const scoreOut = game.querySelector(".fl-score");
  if (!field || !closeBtn || !card || !actionBtn || !scoreOut) return;

  // ---- header button ----
  const tableBtn = document.createElement("button");
  tableBtn.type = "button";
  tableBtn.className = "fl-table-btn";
  tableBtn.setAttribute("aria-pressed", "false");
  tableBtn.innerHTML = '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3"/></svg><span>טבלה</span>';
  const tools = document.createElement("div");
  tools.className = "fl-tools";
  closeBtn.before(tools);
  tools.append(closeBtn, tableBtn);

  // ---- game over card ----
  const rankEl = document.createElement("div");
  rankEl.className = "fl-rank";
  rankEl.setAttribute("role", "status");
  const openBtn = document.createElement("button");
  openBtn.type = "button";
  openBtn.className = "fl-table-open";
  openBtn.textContent = "טבלת השיאים";
  actionBtn.before(rankEl);
  rankEl.after(openBtn);

  // ---- table panel ----
  const panel = document.createElement("section");
  panel.className = "flb";
  panel.setAttribute("aria-label", "טבלת השיאים");
  panel.innerHTML = '<div class="flb-head"><h3>טבלת השיאים</h3></div><ol class="flb-list"></ol><div class="flb-me" hidden><button type="button" class="flb-login">כניסה עם גוגל כדי להופיע בטבלה</button></div>';
  field.append(panel);
  const listEl = panel.querySelector(".flb-list");
  const meEl = panel.querySelector(".flb-me");
  const loginBtn = panel.querySelector(".flb-login");
  panel.addEventListener("pointerdown", (e) => e.stopPropagation());
  game.addEventListener("keydown", (e) => { if (panel.classList.contains("on")) e.stopPropagation(); }, true);

  // ---- state ----
  let board = null, boardAt = 0, boardOk = false, loading = null, myEntry = null;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const localBest = () => { try { return Math.max(0, parseInt(localStorage.getItem(BEST_KEY), 10) || 0); } catch { return 0; } };
  const cleanName = (v) => String(v ?? "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, 12);
  const firstName = (v) => cleanName(String(v ?? "").trim().split(/\s+/)[0] || "");

  function readCache() {
    try {
      const c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      if (c && Array.isArray(c.b) && Date.now() - c.t < CACHE_MS) { board = c.b; boardAt = c.t; boardOk = true; }
    } catch {}
  }
  function writeCache() { try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: boardAt, b: board })); } catch {} }

  async function fetchBoard(force) {
    if (!force && board && Date.now() - boardAt < CACHE_MS) return board;
    if (loading) return loading;
    loading = (async () => {
      try {
        const r = await fetch(`${DB}/flappy.json?orderBy=${encodeURIComponent('"s"')}&limitToLast=${TOP}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
        if (!r.ok) throw new Error("rtdb-" + r.status);
        const text = await r.text();
        const o = text ? JSON.parse(text) : null;
        board = Object.entries(o || {})
          .map(([uid, v]) => ({ uid, n: cleanName(v?.n) || "שחקן", s: Math.max(0, Math.floor(Number(v?.s) || 0)) }))
          .filter((x) => x.s > 0)
          .sort((a, b) => b.s - a.s);
        boardAt = Date.now(); boardOk = true; writeCache();
      } catch { boardOk = boardOk && !!board; }
      finally { loading = null; }
      return board || [];
    })();
    return loading;
  }

  function rankOf(score) {
    if (!boardOk || !board || !board.length || score <= 0) return null;
    let above = 0;
    for (const e of board) if (e.s > score) above++;
    if (board.length >= TOP && above >= TOP) return TOP + "+";
    return above + 1;
  }

  function paintRank(score) {
    const r = rankOf(score);
    if (r == null) { rankEl.classList.remove("on"); return; }
    rankEl.innerHTML = "מקום <b>" + esc(r) + "</b>";
    rankEl.classList.add("on");
  }

  // ---- RTDB REST ----
  let fbP = null;
  function fbAuth() {
    if (!fbP) fbP = (async () => {
      const [app, auth] = await Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-auth.js")]);
      const a = app.initializeApp(firebaseConfig);
      return { auth, au: auth.getAuth(a) };
    })();
    return fbP;
  }
  async function token() {
    try { const f = await fbAuth(); const u = f.au.currentUser; return u ? await u.getIdToken() : null; } catch { return null; }
  }
  async function dbGet(path, tk) {
    const q = tk ? "?auth=" + encodeURIComponent(tk) : "";
    const r = await fetch(`${DB}${path}.json${q}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error("rtdb-" + r.status);
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  }
  async function dbPatch(path, body, tk) {
    const r = await fetch(`${DB}${path}.json?print=silent&auth=${encodeURIComponent(tk)}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000)
    });
    if (!r.ok) throw new Error("rtdb-" + r.status);
    return true;
  }

  async function submit(score) {
    if (!S.user || score <= 0) return false;
    const tk = await token(); if (!tk) return false;
    let mine = null;
    try { mine = await dbGet(`/flappy/${S.user.uid}`, tk); } catch { return false; }
    const best = Math.max(0, Math.floor(Number(mine?.s) || 0));
    if (score <= best) return false;
    const name = cleanName(mine?.n) || firstName(S.user.name) || "שחקן";
    try { await dbPatch(`/flappy/${S.user.uid}`, { n: name, s: score, t: { ".sv": "timestamp" } }, tk); } catch { return false; }
    return true;
  }

  async function saveName(name) {
    if (!S.user) return false;
    const tk = await token(); if (!tk) return false;
    try { await dbPatch(`/flappy/${S.user.uid}`, { n: name, t: { ".sv": "timestamp" } }, tk); return true; } catch { return false; }
  }

  // ---- table ----
  function row(entry, pos, opts = {}) {
    const li = document.createElement("li");
    const cls = ["flb-row"];
    if (pos === 1) cls.push("flb-top1"); else if (pos === 2) cls.push("flb-top2"); else if (pos === 3) cls.push("flb-top3");
    if (opts.me) cls.push("flb-me-row");
    if (opts.ghost) cls.push("flb-ghost");
    li.className = cls.join(" ");
    const posEl = document.createElement("span");
    posEl.className = "flb-pos";
    posEl.textContent = pos;
    const nameEl = document.createElement("span");
    nameEl.className = "flb-name";
    const nameText = document.createElement("span");
    nameText.textContent = entry.n;
    nameEl.append(nameText);
    if (opts.me && !opts.ghost) {
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "flb-edit";
      edit.setAttribute("aria-label", "שינוי השם בטבלה");
      edit.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3l4 4L8 20l-5 1 1-5z"/></svg>';
      edit.addEventListener("click", (e) => { e.stopPropagation(); startEdit(nameEl, entry); });
      nameEl.append(edit);
    }
    const scoreEl = document.createElement("span");
    scoreEl.className = "flb-score";
    scoreEl.textContent = entry.s;
    li.append(posEl, nameEl, scoreEl);
    return li;
  }

  function startEdit(nameEl, entry) {
    if (nameEl.querySelector("input")) return;
    const input = document.createElement("input");
    input.className = "flb-nameinput";
    input.maxLength = 12;
    input.value = entry.n;
    input.setAttribute("aria-label", "השם שיופיע בטבלה");
    nameEl.replaceChildren(input);
    input.focus(); input.select();
    let done = false;
    const finish = async (save) => {
      if (done) return; done = true;
      const name = cleanName(input.value);
      if (save && name && name !== entry.n) {
        const ok = await saveName(name);
        if (ok) { entry.n = name; if (board) for (const b of board) if (b.uid === entry.uid) b.n = name; if (myEntry) myEntry.n = name; }
      }
      renderTable();
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); finish(true); }
      else if (e.key === "Escape") { e.preventDefault(); finish(false); }
      e.stopPropagation();
    });
    input.addEventListener("blur", () => finish(true));
  }

  function renderTable() {
    if (!boardOk) {
      listEl.innerHTML = '<li class="flb-empty">הטבלה לא נטענה. נסו שוב בעוד רגע.</li>';
      meEl.hidden = true;
      return;
    }
    const signedIn = !!S.user;
    const myUid = S.user?.uid;
    const mineScore = signedIn ? Math.max(0, Math.floor(Number(myEntry?.s) || 0)) : localBest();
    const top = (board || []).slice(0, SHOW);
    const frag = document.createDocumentFragment();
    if (!top.length) {
      const li = document.createElement("li");
      li.className = "flb-empty";
      li.textContent = "עוד אין שיאים. תהיו הראשונים.";
      frag.append(li);
    }
    let shownMe = false;
    top.forEach((e, i) => {
      const isMe = signedIn && e.uid === myUid;
      if (isMe) shownMe = true;
      frag.append(row(e, i + 1, { me: isMe }));
    });
    if (mineScore > 0 && !shownMe) {
      const pos = rankOf(mineScore);
      if (pos != null) {
        frag.append(row({ uid: myUid || "flb-me-row", n: signedIn ? (cleanName(myEntry?.n) || firstName(S.user.name) || "שחקן") : "אתה", s: mineScore }, pos, { me: signedIn, ghost: !signedIn }));
      }
    }
    listEl.replaceChildren(frag);
    meEl.hidden = signedIn;
  }

  function openTable() {
    panel.classList.add("on");
    tableBtn.setAttribute("aria-pressed", "true");
    renderTable();
    (async () => {
      if (S.user) { try { const tk = await token(); myEntry = tk ? await dbGet(`/flappy/${S.user.uid}`, tk) : null; } catch { myEntry = null; } }
      if (S.user && localBest() > Math.max(0, Math.floor(Number(myEntry?.s) || 0))) {
        if (await submit(localBest())) { try { const tk = await token(); myEntry = tk ? await dbGet(`/flappy/${S.user.uid}`, tk) : null; } catch {} }
      }
      await fetchBoard(true);
      renderTable();
    })();
  }
  function closeTable() {
    panel.classList.remove("on");
    tableBtn.setAttribute("aria-pressed", "false");
  }

  tableBtn.addEventListener("click", () => { panel.classList.contains("on") ? closeTable() : openTable(); });
  openBtn.addEventListener("click", openTable);
  loginBtn.addEventListener("click", async () => {
    loginBtn.disabled = true;
    try { await S.signIn(); } catch {}
    loginBtn.disabled = false;
    myEntry = null;
    if (S.user) { try { const tk = await token(); myEntry = tk ? await dbGet(`/flappy/${S.user.uid}`, tk) : null; } catch {} }
    await fetchBoard(true);
    renderTable();
  });

  // ---- game lifecycle ----
  async function afterRun() {
    const score = Math.max(0, parseInt(scoreOut.value, 10) || 0);
    const shown = Math.max(score, localBest());
    openBtn.classList.add("on");
    await fetchBoard(false);
    paintRank(shown);
    if (S.user && shown > 0) {
      const changed = await submit(shown);
      if (changed) { myEntry = null; await fetchBoard(true); paintRank(shown); if (panel.classList.contains("on")) renderTable(); }
    }
  }

  new MutationObserver(() => { if (game.open) { rankEl.classList.remove("on"); openBtn.classList.remove("on"); fetchBoard(false); } else closeTable(); })
    .observe(game, { attributes: true, attributeFilter: ["open"] });

  new MutationObserver(() => {
    if (game.dataset.phase === "over") afterRun();
    else { rankEl.classList.remove("on"); openBtn.classList.remove("on"); }
  }).observe(game, { attributes: true, attributeFilter: ["data-phase"] });

  S.onUser(() => {
    myEntry = null;
    if (panel.classList.contains("on")) renderTable();
  });

  readCache();
}
