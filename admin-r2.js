import * as S from "./store-r1.js";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const IC_LOGIN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17l5-5-5-5M15 12H3M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/></svg>';
const IC_OUT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 17l5-5-5-5M19 12H7M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/></svg>';
let all = [], ev = [], sugs = [], usage = null;
let ready = false, evReady = false; // שלד מוצג עד שהנתונים באמת הגיעו
const openSec = { overview: true, cats: false, pop: false, search: false, dead: false }; // העיקר פתוח, המשני מקופל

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

// שלד טעינה בצורת המסך האמיתי, כמו שלד הצ'ופרים באתר
const skRows = (n) => Array.from({ length: n }, () => '<div class="skrow"><i class="skb w60"></i><i class="skb w18"></i></div>').join("");
function viewSkeleton(kind) {
  const body = kind === "stats"
    ? `<div class="skcard"><div class="skhero"><i class="skb heronum"></i><i class="skb lab"></i><i class="skb lab"></i></div>
       <div class="skrow3">${'<div><i class="skb num"></i><i class="skb lab"></i><i class="skb lab"></i></div><i class="skvsep"></i>'.repeat(2)}<div><i class="skb num"></i><i class="skb lab"></i><i class="skb lab"></i></div></div></div>
       <div class="skcard"><i class="skb cardttl"></i>
         <div class="skchart">${[35, 55, 40, 70, 48, 62, 100, 58, 44, 66, 52, 74, 46, 60].map((h) => `<i style="height:${h}%"></i>`).join("")}</div>
         <div class="skday">${'<div><i class="skb dnum"></i><i class="skb lab"></i></div>'.repeat(3)}</div></div>
       ${'<div class="sksec"><i class="skb w40"></i><i class="skb chev"></i></div>'.repeat(4)}`
    : (kind === "content" ? '<div class="sksearch"></div>' : "") + skRows(6);
  $("#app").innerHTML = `<div class="skwrap" aria-busy="true" aria-label="טוען"><i class="skb title"></i>${body}</div>`;
}

// מקטע מתקפל במסך הנתונים: כותרת + חץ, גוף נפתח/נסגר
const sec = (id, title, hint, body) => `
  <section class="sec ${openSec[id] ? "open" : ""}" data-sec="${id}">
    <button class="sechead" data-secbtn="${id}" aria-expanded="${openSec[id]}">
      <span class="secttl">${title}</span>${hint ? `<span class="sechint">${hint}</span>` : ""}<span class="sechev" aria-hidden="true"></span>
    </button>
    <div class="secbody"><div class="secinner">${body}</div></div>
  </section>`;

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
  const dayStr = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  const cur = ev.filter((e) => e.day >= dayStr(29));
  const prev = ev.filter((e) => e.day >= dayStr(59) && e.day < dayStr(29));
  const cnt = (arr, t) => arr.filter((e) => e.type === t).length;
  const delta = (t) => { const a = cnt(cur, t), b = cnt(prev, t);
    if (!b) return '<small class="delta none">▲ 0%</small>'; // מקום שמור, היישור לא זז
    const p = Math.round(((a - b) / b) * 100);
    return `<small class="delta ${p >= 0 ? "up" : "down"}">${p >= 0 ? "▲" : "▼"} ${Math.abs(p)}%</small>`; };
  const days = []; for (let i = 29; i >= 0; i--) days.push(dayStr(i));
  const per = days.map((d) => cur.filter((e) => e.day === d && e.type !== "search").length), mx = Math.max(1, ...per);
  const by = {}; cur.forEach((e) => { if (e.chuparId) (by[e.chuparId] ||= { view: 0, copy: 0, share: 0 })[e.type] = ((by[e.chuparId] || {})[e.type] || 0) + 1; });
  const rows = approved.map((c) => ({ c, s: by[c.id] || {} })).filter((r) => (r.s.view || 0) > 0)
    .sort((a, b) => (b.s.view || 0) - (a.s.view || 0)).slice(0, 5);
  const cats = {};
  approved.forEach((c) => { const s = by[c.id] || {}; const k = c.category || "אחר";
    (cats[k] ||= { view: 0, copy: 0 }); cats[k].view += s.view || 0; cats[k].copy += s.copy || 0; });
  const catRows = Object.entries(cats).sort((a, b) => b[1].view - a[1].view);
  const cmx = Math.max(1, ...catRows.map(([, v]) => v.view));
  const dead = approved.filter((c) => !(by[c.id] && by[c.id].view));
  const searches = {};
  cur.filter((e) => e.type === "search" && e.results === 0).forEach((e) => { searches[e.query] = (searches[e.query] || 0) + 1; });
  const sRows = Object.entries(searches).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const wd = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];
  const conv = cnt(cur, "view") ? Math.round(((cnt(cur, "copy") + cnt(cur, "share")) / cnt(cur, "view")) * 100) : 0;
  const sTotal = sRows.reduce((a, [, n]) => a + n, 0);
  $("#app").innerHTML = `<h1>30 הימים האחרונים</h1>
    ${prev.length ? '<div class="dlegend">▲▼ מול 30 הימים שלפני</div>' : ""}
    ${sec("overview", "סיכום וגרף", "", `<div class="ov">
    <div class="card statscard">
      <div class="hero stat"><b>${cnt(cur, "view").toLocaleString("he-IL")}</b><span class="lab">צפיות</span>${delta("view")}</div>
      <div class="row3">
        <div class="stat"><b>${cnt(cur, "copy").toLocaleString("he-IL")}</b><span class="lab">העתקות</span>${delta("copy")}</div><i class="vsep"></i>
        <div class="stat"><b>${cnt(cur, "share").toLocaleString("he-IL")}</b><span class="lab">שיתופים</span>${delta("share")}</div><i class="vsep"></i>
        <div class="stat"><b>${conv}%</b><span class="lab">העתיקו/שיתפו</span><small class="delta none">▲ 0%</small></div>
      </div>
    </div>
    <div class="card chartcard">
      <div class="cardttl">לפי יום</div>
      <div class="chartwrap"><div class="chart" id="chart">${per.map((n, i) => `<i data-i="${i}" style="height:${Math.max(2, (n / mx) * 100)}%"></i>`).join("")}<div class="ctip" id="ctip"></div></div></div>
      <div class="days">${days.map((d, i) => { const dt = new Date(d + "T12:00:00"); return `<span>${i % 7 === 0 ? dt.getDate() + "." + (dt.getMonth() + 1) : ""}</span>`; }).join("")}</div>
      <div class="cread" id="cread"></div>
    </div></div>`)}
    ${sec("cats", "לפי קטגוריה", "", `<div class="legend"><span>צפיות</span><i></i><span>העתקות</span></div>
    <div>${catRows.map(([k, v]) => `<div class="crow"><span class="cn">${esc(k)}</span><span class="cbar"><i style="width:${v.view ? `max(12px,${Math.round((v.view / cmx) * 100)}%)` : 0}"></i></span><span class="nums"><b>${v.view.toLocaleString("he-IL")}</b><i class="sep"></i><span>${v.copy.toLocaleString("he-IL")}</span></span></div>`).join("")}</div>`)}
    ${sec("pop", "הפופולריים", "", `<div class="legend"><span>צפיות</span><i></i><span>העתקות</span></div>
    <div>${rows.map(({ c, s }, i) => `<div class="tr"><span class="rn">${i + 1}</span><span class="nm">${esc(nameOf(c))}</span><span class="nums"><b>${(s.view || 0).toLocaleString("he-IL")}</b><i class="sep"></i><span>${(s.copy || 0).toLocaleString("he-IL")}</span></span></div>`).join("")}</div>`)}
    ${sec("search", "חיפושים בלי תוצאות", sTotal || "", `<div>${sRows.length ? sRows.map(([q, n]) => `<div class="tr"><span class="nm">"${esc(q)}"</span><span class="nums"><b>${n}</b></span></div>`).join("") : '<div class="empty">אין</div>'}</div>`)}
    ${sec("dead", "בלי צפיות ב-30 יום", dead.length || "", `<div>${dead.length ? dead.map((c) => `<div class="tr"><span class="nm">${esc(nameOf(c))}</span><span class="ns">${esc(c.category || "")}</span></div>`).join("") : '<div class="empty">אין</div>'}</div>`)}
    <div class="foot">${usageLine()}</div>`;
  const bars = [...document.querySelectorAll("#chart i")];
  const dayNums = days.map((d) => { const de = cur.filter((e) => e.day === d);
    return { d, view: cnt(de, "view"), copy: cnt(de, "copy"), share: cnt(de, "share") }; });
  let curPick = -1;
  const pick = (i) => {
    if (i === curPick) return;
    curPick = i;
    bars.forEach((b, j) => { b.classList.toggle("sel", j === i); b.classList.toggle("dim", j !== i); });
    const n = dayNums[i], dt = new Date(n.d + "T12:00:00");
    const label = i === days.length - 1 ? "היום" : `${wd[dt.getDay()]}׳ · ${dt.getDate()}.${dt.getMonth() + 1}`;
    $("#cread").innerHTML = `<div class="cnums"><span><b>${n.view.toLocaleString("he-IL")}</b><small>צפיות</small></span><span><b>${n.copy}</b><small>העתקות</small></span><span><b>${n.share}</b><small>שיתופים</small></span></div>`;
    const tip = $("#ctip");
    tip.textContent = label;
    const cw = $("#chart").clientWidth, half = tip.offsetWidth / 2;
    tip.style.left = Math.min(cw - half - 2, Math.max(half + 2, ((i + 0.5) / days.length) * cw)) + "px";
    tip.style.bottom = `calc(${Math.max(2, (per[i] / mx) * 100)}% + 6px)`;
  };
  // גרירת אצבע: במגע pointerenter לא עובר בין עמודות (implicit pointer capture),
  // לכן מחשבים את היום ממיקום האצבע על הגרף עצמו
  const pickAt = (e) => {
    const r = $("#chart").getBoundingClientRect();
    pick(Math.min(days.length - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * days.length))));
  };
  $("#chart").addEventListener("pointerdown", pickAt);
  $("#chart").addEventListener("pointermove", pickAt);
  pick(days.length - 1);
  document.querySelectorAll("[data-secbtn]").forEach((b) => b.onclick = () => {
    const id = b.dataset.secbtn;
    openSec[id] = !openSec[id];
    b.setAttribute("aria-expanded", openSec[id]);
    b.closest(".sec").classList.toggle("open", openSec[id]);
    if (id === "overview" && openSec[id]) { curPick = -1; pick(days.length - 1); } // מיקום תווית התאריך מחושב מחדש
  });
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
  if (!ready || (h.startsWith("#/stats") && !evReady)) { viewSkeleton(h.startsWith("#/stats") ? "stats" : h.startsWith("#/content") ? "content" : "queue"); return; }
  if (h.startsWith("#/new/")) viewNew(h.slice(6));
  else if (h.startsWith("#/fix/")) viewFix(h.slice(6));
  else if (h.startsWith("#/stats")) viewStats();
  else if (h.startsWith("#/content")) viewContent();
  else viewQueue();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

async function load() {
  // הכול במקביל, לא בזה אחר זה; כל חלק מחליף את השלד כשהוא מגיע
  const pEv = S.listEvents(60).then((rows) => { ev = rows; evReady = true; if ((location.hash || "").startsWith("#/stats")) route(); })
    .catch(() => { evReady = true; if ((location.hash || "").startsWith("#/stats")) route(); });
  const [a, s, u] = await Promise.all([
    S.listAll(),
    S.listSuggestions().catch(() => []),
    S.getUsage().catch(() => null),
  ]);
  all = a; sugs = s; usage = u; ready = true;
  route();
  await pEv;
}

$("#authBtn").onclick = () => (S.user ? S.signOut() : S.signIn());
S.onUser((u) => {
  $("#authBtn").innerHTML = u ? IC_OUT : IC_LOGIN;
  $("#authBtn").title = u ? (u.name || u.email || "") : "התחברות";
  const ok = S.isAdmin();
  $("#app").hidden = !ok; $("#gate").hidden = ok; $("#nav").hidden = !ok;
  if (ok) { route(); load().catch(() => {}); } // שלד מיד, נתונים כשיגיעו
  else { ready = false; evReady = false; }
});
(async () => { await S.init(); if (S.demo) $("#demoBar").hidden = false; })();
