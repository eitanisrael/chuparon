import * as S from "./store-r1.js";
import { CAP_BYTES, CAP_READS } from "./quota-r1.js";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const IC_LOGIN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17l5-5-5-5M15 12H3M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/></svg>';
const IC_OUT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 17l5-5-5-5M19 12H7M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/></svg>';
let all = [], ev = [], sugs = [], sugsAll = [], photos = [];
let moreOpen = false; // "עוד נתונים" בתוך כרטיס הסטטיסטיקות
let ready = false, evReady = false; // שלד מוצג עד שהנתונים באמת הגיעו
let defaulted = false; // בחירת מסך ברירת מחדל – פעם אחת בכניסה
const openSec = { overview: true, cats: false, pop: false, search: false, dead: false, quota: false }; // העיקר פתוח, המשני מקופל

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


// ייצוא לאקסל: CSV עם BOM כדי שעברית תיפתח נכון
function exportCsv() {
  const by = {};
  ev.forEach((e) => { if (e.chuparId) { const r = (by[e.chuparId] ||= {}); r[e.type] = (r[e.type] || 0) + 1; } });
  const q = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const rows = [["מזהה","כותרת","טקסט","קטגוריה","מדור","סטטוס","נוצר","תרם","צפיות 60 יום","העתקות 60 יום","שיתופים 60 יום","לייקים 60 יום","מועדפים 60 יום"]];
  all.forEach((c) => { const s = by[c.id] || {};
    rows.push([c.id, c.title || "", c.text || "", c.category || "", c.section || "", c.status || "",
      tsOf(c) ? new Date(tsOf(c)).toISOString().slice(0,10) : "", c.authorName || "",
      s.view||0, s.copy||0, s.share||0, s.like||0, s.bookmark||0]); });
  const blob = new Blob(["\ufeff" + rows.map((r) => r.map(q).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "chuparon-" + new Date().toISOString().slice(0,10) + ".csv";
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast("הקובץ ירד");
}
const exportBtn = '<button class="abtn expbtn" id="exportBtn">ייצוא לאקסל</button>';

function queueItems() {
  const p = all.filter((c) => c.status === "pending").map((c) => ({ kind: "new", id: c.id, ts: tsOf(c), c }));
  const f = sugs.map((s) => ({ kind: "fix", id: s.id, ts: s.ts || 0, s }));
  return [...p, ...f].sort((a, b) => b.ts - a.ts);
}

// שלד טעינה בצורת המסך האמיתי, כמו שלד הצ'ופרים באתר
const skRows = (n) => Array.from({ length: n }, () => '<div class="skrow"><i class="skb w60"></i><i class="skb w18"></i></div>').join("");
function viewSkeleton(kind) {
  const body = kind === "viewer-stats" ? `<div class="skcard"><div class="skheroes">${'<div><i class="skb heronum"></i><i class="skb lab"></i></div>'.repeat(2)}</div><div class="skrow3">${'<div><i class="skb num"></i><i class="skb lab"></i></div>'.repeat(3)}</div></div>`
    : kind === "stats"
    ? `<div class="skcard"><div class="skheroes">${'<div><i class="skb heronum"></i><i class="skb lab"></i><i class="skb lab"></i></div><i class="skvsep"></i>'.repeat(1)}<div><i class="skb heronum"></i><i class="skb lab"></i><i class="skb lab"></i></div></div>
       <div class="skrow3">${'<div><i class="skb num"></i><i class="skb lab"></i><i class="skb lab"></i></div><i class="skvsep"></i>'.repeat(2)}<div><i class="skb num"></i><i class="skb lab"></i><i class="skb lab"></i></div></div>
       <div class="skmore"><i class="skb w40"></i><i class="skb chev"></i></div></div>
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

function photosHtml() {
  if (!photos.length) return "";
  return `<h2 class="qsec">תמונות ממתינות לאישור</h2>` + photos.map((ph) => {
    const note = all.find((x) => x.id === ph.noteId);
    return `<div class="phcard"><img src="${esc(ph.url || ph.dataUrl || "")}" alt="תמונה ממתינה לאישור">
      <div class="phmeta"><b>${esc(note ? nameOf(note) : "צ'ופר לא זמין")}</b><small>${esc(ph.authorName || "")}${ph.createdAt ? " · " + relTime(ph.createdAt) : ""}</small></div>
      <div class="phbtns"><button class="mbtn ok" data-ph="${esc(ph.id)}" data-a="accept">אישור</button><button class="mbtn" data-ph="${esc(ph.id)}" data-a="reject">דחייה</button></div></div>`;
  }).join("");
}
function viewQueue() {
  const items = queueItems();
  const total = items.length + photos.length;
  $("#app").innerHTML = `<h1>${total ? `${total} ממתינים לאישור` : "טיפול"}</h1>` + (items.length
    ? items.map((q) => {
        const title = q.kind === "new" ? nameOf(q.c) : (all.find((x) => x.id === q.s.chuparId) ? nameOf(all.find((x) => x.id === q.s.chuparId)) : "צ'ופר לא זמין");
        return `<a class="qrow" href="#/${q.kind}/${esc(q.id)}"><span class="qk ${q.kind}">${q.kind === "new" ? "חדש" : "תיקון"}</span><span class="qt">${esc(title)}</span><span class="qtm">${relTime(q.ts)}</span><span class="qch">‹</span></a>`;
      }).join("")
    : (photos.length ? "" : `<div class="empty">אין מה לטפל</div>`)) + photosHtml() + `<div class="foot">${all.filter((c) => c.status === "approved").length} צ'ופרים באתר</div>`;
  $("#app").onclick = async (e) => {
    const b = e.target.closest("[data-ph]"); if (!b) return;
    b.disabled = true;
    try { await S.reviewPhoto(b.dataset.ph, b.dataset.a === "accept"); toast("נשמר"); await load(); }
    catch { toast("לא הצלחתי לשמור"); b.disabled = false; }
  };
}

function viewNew(id) {
  const c = all.find((x) => x.id === id && x.status === "pending");
  if (!c) { location.hash = "#/"; return; }
  $("#app").innerHTML = `<a class="back" href="#/">‹ חזרה לרשימה</a>
    <div class="dkind new">חדש</div>
    <div class="dmeta">${esc(c.section || "")} / ${esc(c.category || "")}${c.requestedCategory ? " ← מבוקש: " + esc(c.requestedCategory) : ""}${c.authorName || c.authorEmail ? " · " + esc(c.authorName || c.authorEmail) : ""}${tsOf(c) ? " · " + relTime(tsOf(c)) : ""}</div>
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
  // שינוי מול התקופה הקודמת; invert = ירידה היא טוב (חיפושים בלי תוצאות)
  const deltaVal = (a, b, invert = false) => {
    if (!b) return '<small class="delta none">▲ 0%</small>'; // מקום שמור, היישור לא זז
    const p = Math.round(((a - b) / b) * 100);
    const good = invert ? p <= 0 : p >= 0;
    return `<small class="delta ${good ? "up" : "down"}">${p >= 0 ? "▲" : "▼"} ${Math.abs(p)}%</small>`; };
  const delta = (t, invert = false) => deltaVal(cnt(cur, t), cnt(prev, t), invert);
  const fmt = (n) => n.toLocaleString("he-IL");
  const stat = (v, lab, d) => `<div class="stat"><b>${v}</b><span class="lab">${lab}</span>${d || '<small class="delta none">▲ 0%</small>'}</div>`;
  const row3 = (a, b, c) => `<div class="row3">${a}<i class="vsep"></i>${b}<i class="vsep"></i>${c}</div>`;
  const days = []; for (let i = 29; i >= 0; i--) days.push(dayStr(i));
  const GRAPH_TYPES = ["view", "copy", "share", "download", "random", "like"]; // כמו קודם; כניסות/מועדפים/חיפושים לא מנפחים את הגרף
  const per = days.map((d) => cur.filter((e) => e.day === d && GRAPH_TYPES.includes(e.type)).length), mx = Math.max(1, ...per);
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
  const convOf = (arr) => cnt(arr, "view") ? Math.round(((cnt(arr, "copy") + cnt(arr, "share")) / cnt(arr, "view")) * 100) : 0;
  const conv = convOf(cur);
  const zeroOf = (arr) => arr.filter((e) => e.type === "search" && e.results === 0).length;
  const sTotal = zeroOf(cur);
  // כניסות ומבקרים: מאירועי enter בלבד (אחד לסשן, עם מזהה מבקר מקומי)
  const visitorsOf = (arr) => new Set(arr.filter((e) => e.type === "enter" && e.vid).map((e) => e.vid)).size;
  // יחס פעולה: אחוז סשני הכניסה בתקופה שהייתה בהם העתקה או שיתוף באותו סשן
  const actionOf = (arr) => {
    const entered = new Set(arr.filter((e) => e.type === "enter" && e.sid).map((e) => e.sid));
    if (!entered.size) return 0;
    const acted = new Set(arr.filter((e) => (e.type === "copy" || e.type === "share") && entered.has(e.sid)).map((e) => e.sid));
    return Math.round((acted.size / entered.size) * 100);
  };
  const inPeriod = (ts, from, to) => ts >= from && ts < to;
  const now = Date.now(), d30 = 30 * 864e5;
  const newOf = (from, to) => approved.filter((c) => inPeriod(tsOf(c), from, to)).length;
  const sugOf = (from, to) => sugsAll.filter((x) => inPeriod(x.ts || 0, from, to));
  const sugCur = sugOf(now - d30, now + 864e5);
  const sugApproved = sugCur.filter((x) => x.status === "approved").length;
  const topCat = catRows.length && catRows[0][1].view ? catRows[0][0] : "—";
  const pendingCount = all.filter((c) => c.status === "pending").length;
  $("#app").innerHTML = `<div class="titlerow"><h1>30 הימים האחרונים</h1>${S.isOwner() ? exportBtn : ""}</div>
    ${prev.length ? '<div class="dlegend">▲▼ מול 30 הימים שלפני</div>' : ""}
    ${sec("overview", "סיכום וגרף", "", `<div class="ov">
    <div class="card statscard">
      <div class="heroes">
        ${stat(fmt(cnt(cur, "view")), "צפיות", delta("view"))}<i class="vsep"></i>
        ${stat(fmt(cnt(cur, "enter")), "כניסות", delta("enter"))}
      </div>
      ${row3(
        stat(fmt(visitorsOf(cur)), "מבקרים", deltaVal(visitorsOf(cur), visitorsOf(prev))),
        stat(actionOf(cur) + "%", "יחס פעולה", deltaVal(actionOf(cur), actionOf(prev))),
        stat(fmt(cnt(cur, "copy")), "העתקות", delta("copy")))}
      <div class="more ${moreOpen ? "open" : ""}" id="moreStats">
        <button class="morehead" id="moreBtn" aria-expanded="${moreOpen}">
          <span class="secttl">עוד נתונים</span><span class="sechev" aria-hidden="true"></span>
        </button>
        <div class="morebody"><div class="moreinner">
          <div class="morerow">${stat(fmt(cnt(cur, "share")), "שיתופים", delta("share"))}<i class="vsep"></i>${stat(conv + "%", "העתיקו/שיתפו", deltaVal(conv, convOf(prev)))}<i class="vsep"></i>${stat(fmt(cnt(cur, "download")), "הורדות", delta("download"))}</div>
          <div class="morerow">${stat(fmt(cnt(cur, "random")), "הגרלה", delta("random"))}<i class="vsep"></i>${stat(fmt(cnt(cur, "search")), "חיפושים", delta("search"))}<i class="vsep"></i>${stat(fmt(sTotal), "בלי תוצאות", deltaVal(zeroOf(cur), zeroOf(prev), true))}</div>
          <div class="morerow">${stat(fmt(cnt(cur, "like")), "לייקים", delta("like"))}<i class="vsep"></i>${stat(fmt(cnt(cur, "bookmark")), "מועדפים", delta("bookmark"))}<i class="vsep"></i>${stat(fmt(newOf(now - d30, now + 864e5)), "צ'ופרים חדשים", deltaVal(newOf(now - d30, now + 864e5), newOf(now - 2 * d30, now - d30)))}</div>
          <div class="morerow">${stat(fmt(pendingCount), "ממתינים")}<i class="vsep"></i>${stat(sugApproved + "/" + sugCur.length, "הצעות אושרו")}<i class="vsep"></i><div class="stat"><b class="txt">${esc(topCat)}</b><span class="lab">קטגוריה מובילה</span><small class="delta none">▲ 0%</small></div></div>
        </div></div>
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
    ${sec("quota", "שימוש ומכסות", "", '<div id="quotaBody"></div>')}`;
  renderQuota();
  const eb = $("#exportBtn"); if (eb) eb.onclick = exportCsv;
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
  const mb = $("#moreBtn");
  if (mb) mb.onclick = () => { moreOpen = !moreOpen; $("#moreStats").classList.toggle("open", moreOpen); mb.setAttribute("aria-expanded", moreOpen); };
}
let quotaData = null, quotaLoading = false, quotaError = false, quotaEpoch = 0;
const nfmt = n => new Intl.NumberFormat("he-IL").format(n);
const dateLabel = key => `${Number(key.slice(8))}.${Number(key.slice(5,7))}`;
function quotaChart(rows) {
  const values=rows.filter(r=>r.reads!==null).map(r=>r.reads);
  if(!values.length) return '<p class="quota-empty">אין נתוני קריאה להצגה</p>';
  const peak=Math.max(CAP_READS,...values), step=peak<=100000?25000:Math.ceil(peak/200000)*50000;
  const max=(Math.floor(peak/step)+1)*step, y=n=>145-n/max*113;
  const ticks=[]; for(let n=0;n<=max;n+=step) ticks.push(n);
  const formatAxis=n=>n>=1000000?`${Math.round(n/100000)/10}M`:n?`${n/1000}k`:"0";
  return `<svg viewBox="0 0 340 183" class="quota-chart" role="img" aria-label="קריאות יומיות מול קו מכסת 50 אלף. המספרים המדויקים מתחת לגרף.">
    <g font-size="10" fill="#685f51" direction="ltr">
     ${ticks.map(n=>`<line x1="34" x2="333" y1="${y(n)}" y2="${y(n)}" stroke="#e4dbc9"/><text x="1" y="${y(n)+4}">${formatAxis(n)}</text>`).join("")}
     <line x1="34" x2="333" y1="${y(CAP_READS)}" y2="${y(CAP_READS)}" stroke="#9e773d" stroke-dasharray="5 4"/>
     ${rows.map((r,i)=>{const x=43+i*41, label=dateLabel(r.key);return `${r.reads===null?`<text x="${x+9}" y="142" text-anchor="middle">–</text>`:`<rect x="${x}" y="${y(r.reads)}" width="18" height="${Math.max(1,145-y(r.reads))}" rx="3" fill="${r.reads>CAP_READS?"#a95743":"#a89568"}"><title>${label}: ${nfmt(r.reads)}</title></rect>`}<text x="${x+9}" y="163" text-anchor="middle">${label}</text>`;}).join("")}
    </g></svg><div class="quota-key"><i aria-hidden="true"></i>מכסה יומית: ${nfmt(CAP_READS)} קריאות</div>
    <details class="quota-breakdown"><summary>לפי יום</summary><dl>${rows.map((r,i)=>`<div><dt>${dateLabel(r.key)}${i===rows.length-1?" (היום, חלקי)":""}</dt><dd>${r.reads===null?"אין נתון":nfmt(r.reads)}</dd></div>`).join("")}</dl></details>`;
}
function renderQuota() {
  const el=$("#quotaBody"); if(!el||!S.isOwner())return;
  const stamp=quotaData?.checkedAt?new Intl.DateTimeFormat("he-IL",{hour:"2-digit",minute:"2-digit"}).format(quotaData.checkedAt):null;
  const b=quotaData?.bytes, pct=b==null?null:Math.min(100,b/CAP_BYTES*100);
  const use=b==null?null:b<1e9?`${nfmt(Math.round(b/1e6))} MB`:`${(b/1e9).toFixed(2)} GB`;
  el.innerHTML=`<div class="quota-cards">
    <section class="quota-card"><h3>Firestore · קריאות ליום</h3><p>7 ימים · איפוס בחצות שעון קליפורניה</p>
    ${quotaData?.rows?quotaChart(quotaData.rows):'<p class="quota-empty">אין נתוני קריאה להצגה</p>'}</section>
    <section class="quota-card"><h3>RTDB · הורדות החודש</h3><p>חודש החיוב הנוכחי</p>
    ${use?`<b dir="ltr">${use} / 10 GB</b><div class="quota-meter" aria-hidden="true"><i style="width:${pct}%"></i></div>`:'<p class="quota-empty">אין נתוני הורדה להצגה</p>'}</section>
    <div class="quota-action"><button type="button" class="abtn" id="quotaRefresh" ${quotaLoading?"disabled":""}>${quotaLoading?"טוען…":quotaData?"רענון נתונים":"טעינת נתונים"}</button><a href="https://console.firebase.google.com/project/thetshuparon/firestore/databases/-default-/usage/last-7d" target="_blank" rel="noopener noreferrer">נתוני Firebase</a></div>
    <p role="status" class="quota-note">${quotaError?"לא הצלחנו לטעון נתונים. אפשר לבדוק ב-Firebase.":S.demo?"נתוני הדגמה בלבד":stamp?`נבדק ב-${stamp} · הנתונים מתעדכנים בהשהיה`:`לקריאה בלבד. ייתכן ש-Google יבקש אישור.`}</p>
    <p class="quota-note">קריאות Firestore הן אומדן שימוש, לא יתרת מכסה.</p></div>`;
  $("#quotaRefresh").onclick=async()=>{
    if(quotaLoading||!S.isOwner())return;
    const epoch=quotaEpoch; quotaLoading=true;quotaError=false;renderQuota();
    try { const data=await S.quotaSnapshot(); if(epoch!==quotaEpoch)return; quotaData=data; quotaError=!data.rows&&data.bytes==null; }
    catch { if(epoch===quotaEpoch)quotaError=true; }
    finally { if(epoch===quotaEpoch) { quotaLoading=false;renderQuota();$("#quotaRefresh")?.focus({preventScroll:true}); } }
  };
}

let mq = "";
function viewContent() {
  const l = all.filter((c) => (c.status === "approved" || (c.status === "rejected" && !c.moderationRejected)) && (!mq || ((c.title || "") + c.text + c.category).toLowerCase().includes(mq))).slice(0, 40);
  $("#app").innerHTML = `<div class="titlerow"><h1>ניהול תוכן</h1>${S.isOwner() ? exportBtn : ""}</div>
    <input class="search" id="mq" type="search" placeholder="חיפוש צ'ופר" value="${esc(mq)}">
    <div>${l.map((c) => `<div class="mrow"><span class="nm">${esc(nameOf(c))}<small>${esc(c.category)} · ${esc(c.section)}${c.status === "rejected" ? " · מוסתר" : ""}</small></span><button class="mbtn" data-id="${esc(c.id)}" data-a="${c.status === "rejected" ? "show" : "hide"}">${c.status === "rejected" ? "החזרה" : "הסתרה"}</button></div>`).join("") || '<div class="empty">אין תוצאות</div>'}</div>`;
  $("#mq").addEventListener("input", (e) => { mq = e.target.value.trim().toLowerCase(); viewContent(); const el = $("#mq"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
  $("#app").onclick = async (e) => {
    if (e.target.closest("#exportBtn")) { exportCsv(); return; }
    const b = e.target.closest("[data-a]"); if (!b) return;
    b.disabled = true;
    try { await S.setStatus(b.dataset.id, { status: b.dataset.a === "hide" ? "rejected" : "approved" }); toast(b.dataset.a === "hide" ? "הצ'ופר הוסתר" : "הצ'ופר חזר לאתר"); await load(); }
    catch { toast("לא הצלחתי לשמור"); b.disabled = false; }
  };
}

// ---- משתמשים והרשאות ----
let users = [], usersReady = false, usersError = false, uq = "", uRole = "", uOpen = "";
const ROLE_HE = { admin: "מנהל", editor: "עורך", viewer: "צופה", user: "משתמש" };
const roleSel = (u) => S.isProtectedAccount(u.uid) ? `<span class="rolesel r-admin">מנהל</span>` : `<select class="rolesel r-${esc(u.role || "user")}" data-role="${esc(u.uid)}" aria-label="הרשאה של ${esc(u.name || "")}">${Object.entries(ROLE_HE).map(([v, l]) => `<option value="${v}"${(u.role || "user") === v ? " selected" : ""}>${l}</option>`).join("")}</select>`;
function viewUsers() {
  if (!usersReady) { viewSkeleton("content"); return; }
  if (usersError) { $("#app").innerHTML = '<div class="empty" role="status">לא הצלחנו לטעון משתמשים</div>'; return; }
  const counts = {}; users.forEach((u) => counts[u.role || "user"] = (counts[u.role || "user"] || 0) + 1);
  const chips = [["", "הכול"], ...Object.entries(ROLE_HE)].map(([v, l]) =>
    `<button class="uchip${uRole === v ? " on" : ""}" data-urole="${v}">${l}${v ? ` <b>${counts[v] || 0}</b>` : ""}</button>`).join("");
  const l = users.filter((u) => (!uRole || (u.role || "user") === uRole) &&
    (!uq || ((u.name || "") + " " + (u.email || "")).toLowerCase().includes(uq)));
  $("#app").innerHTML = `<div class="titlerow"><h1>משתמשים</h1><span class="ucount">${users.length}</span></div>
    <input class="search" id="uq" type="search" placeholder="חיפוש שם או אימייל" value="${esc(uq)}">
    <div class="uchips">${chips}</div>
    <div>${l.map((u) => `<div class="urow${uOpen === u.uid ? " open" : ""}">
      <button class="umain" data-uopen="${esc(u.uid)}" aria-expanded="${uOpen === u.uid}">
        <span class="uava" aria-hidden="true">${esc((u.name || "?").trim()[0] || "?")}</span>
        <span class="nm">${esc(u.name || "ללא שם")}<small dir="ltr">${esc(u.email || "")}</small></span>
        <span class="ustat"><b>${u.approved || 0}</b><small>אושרו</small></span>
      </button>${roleSel(u)}
      ${uOpen === u.uid ? `<div class="udetail"><span>נרשם<b>${u.registeredAt ? new Date(u.registeredAt).toLocaleDateString("he-IL") : "—"}</b></span><span>נראה לאחרונה<b>${u.lastSeen ? relTime(u.lastSeen) : "—"}</b></span><span>ממתינים<b>${u.pending || 0}</b></span><span>נקודות<b>${u.points || 0}</b></span></div>` : ""}
    </div>`).join("") || '<div class="empty">אין תוצאות</div>'}</div>
    <div class="foot">מנהל: הכול · עורך: אישור ועריכת תוכן · צופה: נתונים בלבד</div>`;
  $("#uq").addEventListener("input", (e) => { uq = e.target.value.trim().toLowerCase(); viewUsers(); const el = $("#uq"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
  $("#app").querySelectorAll("[data-urole]").forEach((b) => b.onclick = () => { uRole = b.dataset.urole; viewUsers(); });
  $("#app").querySelectorAll("[data-uopen]").forEach((b) => b.onclick = () => { uOpen = uOpen === b.dataset.uopen ? "" : b.dataset.uopen; viewUsers(); });
  $("#app").querySelectorAll("[data-role]").forEach((sel) => sel.onchange = async () => {
    sel.disabled = true;
    try { await S.setUserRole(sel.dataset.role, sel.value); const u = users.find((x) => x.uid === sel.dataset.role); if (u) u.role = sel.value; toast("ההרשאה נשמרה"); route(); }
    catch { toast("לא הצלחתי לשמור"); route(); }
  });
}

let viewerRows = [], loadError = false, loadSeq = 0, accountKey = null;
function viewViewerStats() {
  // Viewer data comes only from the counters of published notes, not raw events.
  const num = n => Number(n || 0).toLocaleString("he-IL");
  const total = key => viewerRows.reduce((sum, c) => sum + (Number(c[key]) || 0), 0);
  const stat = (n, label) => `<div class="stat"><b>${num(n)}</b><span class="lab">${label}</span></div>`;
  const cells = (...items) => items.join('<i class="vsep" aria-hidden="true"></i>');
  const metrics = (...items) => cells(...items.map(([key,label]) => stat(total(key), label)));
  const byCat = new Map();
  for (const c of viewerRows) {
    const k = c.category || "אחר", v = byCat.get(k) || { views:0, copies:0 };
    v.views += Number(c.views) || 0; v.copies += Number(c.copies) || 0; byCat.set(k, v);
  }
  const categories = [...byCat].sort((a,b) => b[1].views - a[1].views || a[0].localeCompare(b[0], "he"));
  const max = Math.max(1, categories[0]?.[1].views || 0);
  const top = viewerRows.filter(c => c.views > 0).sort((a,b) => b.views - a.views).slice(0, 5);
  const legend = '<div class="legend"><span>צפיות</span><i></i><span>העתקות</span></div>';
  const numbers = (views, copies) => `<span class="nums"><b>${num(views)}</b><i class="sep"></i><span>${num(copies)}</span></span>`;
  const empty = '<div class="empty">אין נתונים להצגה</div>';
  $("#app").innerHTML = `<div class="titlerow"><h1>מאז תחילת המדידה</h1></div>
    ${sec("overview", "סיכום", "", `<div class="ov"><div class="card statscard">
      <div class="heroes">${metrics(["views", "צפיות"], ["copies", "העתקות"])}</div>
      <div class="row3">${cells(stat(viewerRows.length, "צ'ופרים באוויר"), stat(total("shares"), "שיתופים"), stat(total("saves"), "שמירות"))}</div>
      <div class="more ${moreOpen ? "open" : ""}" id="moreStats">
        <button class="morehead" id="moreBtn" aria-expanded="${moreOpen}"><span class="secttl">עוד נתונים</span><span class="sechev" aria-hidden="true"></span></button>
        <div class="morebody"><div class="moreinner"><div class="morerow"><div class="stat"><b class="txt">${categories[0]?.[1].views ? esc(categories[0][0]) : "אין עדיין"}</b><span class="lab">קטגוריה מובילה</span></div><i class="vsep" aria-hidden="true"></i>${metrics(["downloads", "הורדות"], ["likes", "לייקים"])}</div></div></div>
      </div>
    </div></div>`)}
    ${sec("cats", "לפי קטגוריה", "", categories.length ? legend + categories.map(([k,v]) => `<div class="crow"><span class="cn">${esc(k)}</span><span class="cbar"><i style="width:${v.views ? `max(12px,${Math.round(v.views / max * 100)}%)` : "0"}"></i></span>${numbers(v.views, v.copies)}</div>`).join("") : empty)}
    ${sec("pop", "הפופולריים", "", top.length ? legend + top.map((c,i) => `<div class="tr"><span class="rn">${i + 1}</span><span class="nm">${esc(nameOf(c))}</span>${numbers(c.views,c.copies)}</div>`).join("") : empty)}`;
  $("#app").querySelectorAll("[data-secbtn]").forEach(b => b.onclick = () => {
    const id = b.dataset.secbtn;
    openSec[id] = !openSec[id];
    b.setAttribute("aria-expanded", openSec[id]);
    b.closest(".sec").classList.toggle("open", openSec[id]);
  });
  $("#moreBtn").onclick = () => {
    moreOpen = !moreOpen;
    $("#moreStats").classList.toggle("open", moreOpen);
    $("#moreBtn").setAttribute("aria-expanded", moreOpen);
  };
}
function tabOf(h) {
  const p = h.split("/")[1];
  return p === "stats" || p === "content" || p === "users" ? p : "queue";
}
function allowed(tab) {
  return tab === "stats" ? S.maySeeStats() : tab === "users" ? S.isAdmin() : S.mayModerate();
}
function route() {
  if (!S.mayModerate() && !S.maySeeStats()) return;
  let h = location.hash || "#/", v = tabOf(h);
  if (!allowed(v)) { h = S.mayModerate() ? "#/" : "#/stats"; v = tabOf(h); history.replaceState(null, "", h); }
  document.querySelectorAll("#nav [data-v], #adminSheet [data-v]").forEach(a => {
    a.hidden = !allowed(a.dataset.v);
    a.classList.toggle("on", a.dataset.v === v);
    if (a.dataset.v === v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  $("#adminMore")?.classList.toggle("on", v === "content" || v === "users");
  $("#app").onclick = null;
  if (loadError) { $("#app").innerHTML = '<div class="empty" role="status">לא הצלחנו לטעון נתונים</div>'; return; }
  if (!ready || (v === "stats" && !evReady)) { viewSkeleton(v === "stats" && !S.isOwner() ? "viewer-stats" : v); return; }
  if (v === "stats") { if (S.isOwner()) viewStats(); else viewViewerStats(); }
  else if (v === "content") viewContent();
  else if (v === "users") viewUsers();
  else if (h.startsWith("#/new/")) viewNew(h.slice(6));
  else if (h.startsWith("#/fix/")) viewFix(h.slice(6));
  else viewQueue();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

async function load() {
  const seq = ++loadSeq, current = () => seq === loadSeq;
  if (!S.mayModerate() && !S.maySeeStats()) return;
  if (S.isAdmin()) S.listUsers().then(rows => {
    if (!current()) return;
    users = rows; usersReady = true; usersError = false; if (tabOf(location.hash) === "users") route();
  }).catch(() => { if (current()) { usersReady = true; usersError = true; if (tabOf(location.hash) === "users") route(); } });
  const canMod = S.mayModerate(), owner = S.isOwner();
  const eventLoad = owner ? S.listEvents(60).then(rows => { if (current()) { ev = rows; evReady = true; if (tabOf(location.hash) === "stats") route(); } })
    .catch(() => { if (current()) { evReady = false; if (tabOf(location.hash) === "stats") { $("#app").textContent = "לא הצלחנו לטעון נתוני שימוש"; } } }) : Promise.resolve();
  try {
    if (canMod) {
      const [a, s, sa, ph] = await Promise.all([S.listAll(), S.listSuggestions(), owner ? S.listAllSuggestions() : [], S.listPhotoPending()]);
      if (!current()) return;
      all = a; sugs = s; sugsAll = sa; photos = ph;
      if (!owner && S.maySeeStats()) viewerRows = a.filter(c => c.status === "approved");
    } else {
      const rows = await S.listApproved();
      if (!current()) return;
      if (S.contentState !== "ok") throw new Error("stats-unavailable");
      viewerRows = rows;
    }
    loadError = false; ready = true; if (!owner) evReady = true;
    if (!defaulted) {
      defaulted = true;
      if (S.maySeeStats() && (!location.hash || location.hash === "#/") && !queueItems().length && !photos.length) history.replaceState(null, "", "#/stats");
    }
    route(); await eventLoad;
  } catch (e) {
    if (current()) { loadError = true; route(); }
    throw e;
  }
}

const sheet=$("#adminSheet"), more=$("#adminMore");
more?.addEventListener("click",()=>{ if (!$("#nav").hidden && !sheet.open) { sheet.showModal(); more.setAttribute("aria-expanded","true"); } });
$("#adminSheetClose")?.addEventListener("click",()=>sheet.close());
sheet?.addEventListener("close",()=>{ more.setAttribute("aria-expanded","false"); });
sheet?.addEventListener("click",e=>{if(e.target===sheet || e.target.closest("a"))sheet.close();});
$("#adminSignOut")?.addEventListener("click",async()=>{sheet.close();try{await S.signOut();}catch{toast("לא הצלחנו להתנתק");}});
$("#authBtn").onclick = async () => { try { S.user ? await S.signOut() : await S.signIn(); } catch { toast("לא הצלחנו להתחבר"); } };
S.onUser(u => {
  $("#authBtn").innerHTML = u ? IC_OUT : IC_LOGIN;
  $("#authBtn").title = u ? (u.name || u.email || "") : "התחברות";
  $("#authBtn").setAttribute("aria-label", u ? "יציאה" : "התחברות");
  const ok = S.mayModerate() || S.maySeeStats();
  const key = `${u?.uid || ""}:${S.role}:${S.roleReady}`;
  if (key !== accountKey) {
    accountKey = key; loadSeq++;
    all = []; ev = []; sugs = []; sugsAll = []; photos = []; users = []; viewerRows = []; quotaData = null; quotaLoading = quotaError = false; quotaEpoch++; openSec.quota = false;
    ready = evReady = usersReady = defaulted = loadError = usersError = false;
    $("#app").replaceChildren(); $("#app").onclick = null;
  } else return;
  $("#app").hidden = !ok; $("#gate").hidden = ok; $("#nav").hidden = !ok;
  if (sheet) $("#authBtn").hidden = ok;
  document.body.classList.toggle("admin-has-dock",ok && !!sheet);
  if (!ok && sheet?.open) sheet.close();
  const gate = $("#gate p");
  if (gate) gate.textContent = !S.ready || (u && !S.roleReady) ? "בודק הרשאה…" : u ? "אין לחשבון הזה גישה לניהול" : "יש להתחבר כדי לפתוח את הניהול";
  if (ok) { route(); load().catch(() => {}); }
});
(async () => { await S.init(); if (S.demo) $("#demoBar").hidden = false; })();
