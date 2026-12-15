import * as S from "./store-r1.js";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const IC_LOGIN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17l5-5-5-5M15 12H3M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/></svg>';
const IC_OUT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 17l5-5-5-5M19 12H7M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/></svg>';
let all = [], ev = [], sugs = [], usage = null;

const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 1800); };
const tsOf = (c) => { const v = c.createdAt || c.ts || 0; return typeof v === "number" ? v : (Date.parse(v) || 0); };
const nameOf = (c) => c.title || (c.text || "").split("\n")[0].slice(0, 40) || c.category || "צ'ופר";
function relTime(ts) {
  if (!ts) return "";
  const m = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (m < 1) return "עכשיו";
  if (m < 60) return `לפני ${m} דקות`;
  const h = Math.round(m / 60);
  if (h < 24) return h === 1 ? "לפני שעה" : h === 2 ? "לפני שעתיים" : `לפני ${h} שעות`;
  const d = Math.round(h / 24);
  return d === 1 ? "אתמול" : d === 2 ? "לפני יומיים" : `לפני ${d} ימים`;
}
function diffParts(orig, sugg) {
  let pre = 0; const min = Math.min(orig.length, sugg.length);
  while (pre < min && orig[pre] === sugg[pre]) pre++;
  let suf = 0;
  while (suf < min - pre && orig[orig.length - 1 - suf] === sugg[sugg.length - 1 - suf]) suf++;
  return { pre: orig.slice(0, pre), midO: orig.slice(pre, orig.length - suf), midS: sugg.slice(pre, sugg.length - suf), suf: orig.slice(orig.length - suf) };
}
const marked = (pre, mid, suf) => esc(pre) + (mid ? `<mark>${esc(mid)}</mark>` : "") + esc(suf);

function queueItems() {
  const p = all.filter((c) => c.status === "pending").map((c) => ({ kind: "new", id: c.id, ts: tsOf(c), c }));
  const f = sugs.map((s) => ({ kind: "fix", id: s.id, ts: s.ts || 0, s }));
  return [...p, ...f].sort((a, b) => b.ts - a.ts);
}

function viewQueue() {
  const items = queueItems();
  $("#app").innerHTML = `<h1>${items.length ? `${items.length} ממתינים לאישור` : "טיפול"}</h1>` + (items.length
    ? items.map((q) => {
        const title = q.kind === "new" ? nameOf(q.c) : (all.find((x) => x.id === q.s.chuparId) ? nameOf(all.find((x) => x.id === q.s.chuparId)) : "צ'ופר לא זמין");
        return `<a class="qrow" href="#/${q.kind}/${esc(q.id)}"><span class="qk ${q.kind}">${q.kind === "new" ? "חדש" : "תיקון"}</span><span class="qt">${esc(title)}</span><span class="qtm">${relTime(q.ts)}</span><span class="qch">‹</span></a>`;
      }).join("")
    : `<div class="empty">אין מה לטפל</div>`) + `<div class="foot">${all.filter((c) => c.status === "approved").length} צ'ופרים באתר</div>`;
}

function viewNew(id) {
  const c = all.find((x) => x.id === id && x.status === "pending");
  if (!c) { location.hash = "#/"; return; }
  $("#app").innerHTML = `<a class="back" href="#/">‹ חזרה לרשימה</a>
    <div class="dkind new">חדש</div>
    <div class="dmeta">${esc(c.section || "")} / ${esc(c.category || "")}${c.authorName || c.authorEmail ? " · " + esc(c.authorName || c.authorEmail) : ""}${tsOf(c) ? " · " + relTime(tsOf(c)) : ""}</div>
    <input class="finput" id="fTitle" value="${esc(c.title || "")}" placeholder="כותרת">
    <textarea class="ftext" id="fText" rows="3">${esc(c.text)}</textarea>
    <div class="ra"><button class="abtn ok" data-a="approve">אישור</button><button class="abtn" data-a="reject">דחייה</button></div>`;
  $("#app").onclick = async (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    b.disabled = true;
    try {
      if (b.dataset.a === "approve") await S.setStatus(id, { status: "approved", title: $("#fTitle").value.trim(), text: $("#fText").value.trim() });
      else await S.setStatus(id, { status: "rejected" });
      toast("נשמר"); await load(); location.hash = "#/";
    } catch { toast("לא הצלחתי לשמור"); b.disabled = false; }
  };
}

function viewFix(id) {
  const s = sugs.find((x) => x.id === id);
  if (!s) { location.hash = "#/"; return; }
  const t = all.find((x) => x.id === s.chuparId);
  const stale = !t || t.status !== "approved" || t.text !== s.origText;
  const d = diffParts(s.origText || "", s.suggestedText || "");
  $("#app").innerHTML = `<a class="back" href="#/">‹ חזרה לרשימה</a>
    <div class="dkind fix">תיקון</div>
    <div class="dtitle">${esc(t ? nameOf(t) : "צ'ופר לא זמין")}</div>
    <div class="dmeta">${relTime(s.ts)}</div>
    <div class="cmp">
      <section class="b4"><b>לפני</b><p dir="auto">${marked(d.pre, d.midO, d.suf)}</p></section>
      <section class="af"><b>אחרי</b><p dir="auto">${marked(d.pre, d.midS, d.suf)}</p></section>
    </div>
    ${stale ? '<div class="stale">הטקסט השתנה מאז ההצעה</div>' : ""}
    <div class="serr" id="serr"></div>
    <div class="ra"><button class="abtn ok" data-a="accept" ${stale ? "disabled" : ""}>אישור</button><button class="abtn" data-a="reject">דחייה</button></div>`;
  $("#app").onclick = async (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    b.disabled = true;
    try {
      await S.reviewSuggestion(id, b.dataset.a === "accept");
      toast("נשמר"); await load(); location.hash = "#/";
    } catch (err) {
      $("#serr").textContent = err.message === "stale-suggestion" ? "הטקסט השתנה מאז ההצעה" : err.message === "already-reviewed" ? "ההצעה כבר טופלה" : "לא הצלחתי לשמור את ההחלטה";
      b.disabled = false;
      if (err.message === "stale-suggestion") $("#app").querySelector('[data-a="accept"]').disabled = true;
    }
  };
}

function viewStats() {
  const approved = all.filter((c) => c.status === "approved");
  const cnt = (t) => ev.filter((e) => e.type === t).length;
  const days = []; for (let i = 29; i >= 0; i--) days.push(new Date(Date.now() - i * 864e5).toISOString().slice(0, 10));
  const per = days.map((d) => ev.filter((e) => e.day === d).length), mx = Math.max(1, ...per);
  const by = {}; ev.forEach((e) => { (by[e.chuparId] ||= { view: 0, copy: 0, share: 0, download: 0 })[e.type]++; });
  const rows = approved.map((c) => ({ c, s: by[c.id] || {} })).filter((r) => (r.s.view || 0) + (r.s.copy || 0) + (r.s.share || 0) > 0)
    .sort((a, b) => ((b.s.copy || 0) + (b.s.share || 0)) * 3 + (b.s.view || 0) - (((a.s.copy || 0) + (a.s.share || 0)) * 3 + (a.s.view || 0))).slice(0, 10);
  const wd = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];
  $("#app").innerHTML = `<h1>30 הימים האחרונים</h1>
    <div class="stats">
      <div class="stat"><b>${cnt("view").toLocaleString("he-IL")}</b><span>צפיות</span></div>
      <div class="stat"><b>${cnt("copy")}</b><span>העתקות</span></div>
      <div class="stat"><b>${cnt("share")}</b><span>שיתופים</span></div>
      <div class="stat"><b>${approved.reduce((n, c) => n + Math.max(0, c.likes || 0), 0)}</b><span>לייקים</span></div>
    </div>
    <div class="chart">${per.map((n) => `<i style="height:${Math.max(2, (n / mx) * 100)}%"></i>`).join("")}</div>
    <div class="days">${days.map((d, i) => `<span>${i % 7 === 0 ? wd[new Date(d).getDay()] : ""}</span>`).join("")}</div>
    <h2>הפופולריים</h2>
    <div>${rows.length ? rows.map(({ c, s }, i) => `<div class="tr"><span class="rn">${i + 1}</span><span class="nm">${esc(nameOf(c))}</span><span class="ns"><b>${s.view || 0}</b> צפיות · <b>${s.copy || 0}</b> העתקות · <b>${Math.max(0, c.likes || 0)}</b> לייקים</span></div>`).join("") : '<div class="empty">עדיין אין נתונים</div>'}</div>
    <div class="foot">${usageLine()}</div>`;
}
const usageLine = () => {
  if (!usage) return "";
  const gb = (usage.bytes / 1e9).toFixed(1);
  return `שימוש חודשי <span dir="ltr">${gb} / 10 GB</span>`;
};

let mq = "";
function viewContent() {
  const l = all.filter((c) => c.status !== "pending" && (!mq || ((c.title || "") + c.text + c.category).toLowerCase().includes(mq))).slice(0, 40);
  $("#app").innerHTML = `<h1>ניהול תוכן</h1>
    <input class="search" id="mq" type="search" placeholder="חיפוש צ'ופר" value="${esc(mq)}">
    <div>${l.map((c) => `<div class="mrow"><span class="nm">${esc(nameOf(c))}<small>${esc(c.category)} · ${esc(c.section)}${c.status === "rejected" ? " · מוסתר" : ""}</small></span><button class="mbtn" data-id="${esc(c.id)}" data-a="${c.status === "rejected" ? "show" : "hide"}">${c.status === "rejected" ? "החזרה" : "הסתרה"}</button></div>`).join("") || '<div class="empty">אין תוצאות</div>'}</div>`;
  $("#mq").addEventListener("input", (e) => { mq = e.target.value.trim().toLowerCase(); viewContent(); const el = $("#mq"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
  $("#app").onclick = async (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    b.disabled = true;
    try { await S.setStatus(b.dataset.id, { status: b.dataset.a === "hide" ? "rejected" : "approved" }); toast("נשמר"); await load(); viewContent(); }
    catch { toast("לא הצלחתי לשמור"); b.disabled = false; }
  };
}

function route() {
  if (!S.isAdmin()) return;
  const h = location.hash || "#/";
  document.querySelectorAll(".nav a").forEach((a) => a.classList.toggle("on",
    (a.dataset.v === "queue" && !h.startsWith("#/stats") && !h.startsWith("#/content")) || (a.dataset.v === "stats" && h.startsWith("#/stats")) || (a.dataset.v === "content" && h.startsWith("#/content"))));
  $("#app").onclick = null;
  if (h.startsWith("#/new/")) viewNew(h.slice(6));
  else if (h.startsWith("#/fix/")) viewFix(h.slice(6));
  else if (h.startsWith("#/stats")) viewStats();
  else if (h.startsWith("#/content")) viewContent();
  else viewQueue();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

async function load() {
  all = await S.listAll();
  S.listEvents(30).then((rows) => { ev = rows; if ((location.hash || "").startsWith("#/stats")) viewStats(); }).catch(() => {});
  try { sugs = await S.listSuggestions(); } catch { sugs = []; }
  try { usage = await S.getUsage(); } catch { usage = null; }
}

$("#authBtn").onclick = () => (S.user ? S.signOut() : S.signIn());
S.onUser((u) => {
  $("#authBtn").innerHTML = u ? IC_OUT : IC_LOGIN;
  $("#authBtn").title = u ? (u.name || u.email || "") : "התחברות";
  const ok = S.isAdmin();
  $("#app").hidden = !ok; $("#gate").hidden = ok; $("#nav").hidden = !ok;
  if (ok) load().then(route).catch(() => {});
});
(async () => { await S.init(); if (S.demo) $("#demoBar").hidden = false; })();
