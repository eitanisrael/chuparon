import * as S from "./store-r1.js";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const IC_LOGIN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17l5-5-5-5M15 12H3M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/></svg>';
const IC_OUT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 17l5-5-5-5M19 12H7M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/></svg>';
let all = [], ev = [], sugs = [], sugsAll = [], usage = null, photos = [];
let moreOpen = false; // "עוד נתונים" בתוך כרטיס הסטטיסטיקות
let ready = false, evReady = false; // שלד מוצג עד שהנתונים באמת הגיעו
let defaulted = false; // בחירת מסך ברירת מחדל – פעם אחת בכניסה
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
  const body = kind === "stats"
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
    try { await S.reviewPhoto(b.dataset.ph, b.dataset.a === "accept"); toast("נשמר, נשלחה התראה ומייל"); photos = await S.listPhotoPending().catch(() => []); await load(); }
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
      toast("נשמר, נשלחה התראה ומייל"); await load(); location.hash = "#/";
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
      toast("נשמר, נשלחה התראה ומייל"); await load(); location.hash = "#/";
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
  $("#app").innerHTML = `<div class="titlerow"><h1>30 הימים האחרונים</h1>${exportBtn}</div>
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
    <div class="foot">${usageLine()}</div>`;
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
const usageLine = () => {
  if (!usage) return "";
  const gb = (usage.bytes / 1e9).toFixed(1);
  return `שימוש חודשי <span dir="ltr">${gb} / 10 GB</span>`;
};

let mq = "";
function viewContent() {
  const l = all.filter((c) => c.status !== "pending" && (!mq || ((c.title || "") + c.text + c.category).toLowerCase().includes(mq))).slice(0, 40);
  $("#app").innerHTML = `<div class="titlerow"><h1>ניהול תוכן</h1>${exportBtn}</div>
    <input class="search" id="mq" type="search" placeholder="חיפוש צ'ופר" value="${esc(mq)}">
    <div>${l.map((c) => `<div class="mrow"><span class="nm">${esc(nameOf(c))}<small>${esc(c.category)} · ${esc(c.section)}${c.status === "rejected" ? " · מוסתר" : ""}</small></span><button class="mbtn" data-id="${esc(c.id)}" data-a="${c.status === "rejected" ? "show" : "hide"}">${c.status === "rejected" ? "החזרה" : "הסתרה"}</button></div>`).join("") || '<div class="empty">אין תוצאות</div>'}</div>`;
  $("#mq").addEventListener("input", (e) => { mq = e.target.value.trim().toLowerCase(); viewContent(); const el = $("#mq"); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
  $("#app").onclick = async (e) => {
    if (e.target.closest("#exportBtn")) { exportCsv(); return; }
    const b = e.target.closest("[data-a]"); if (!b) return;
    b.disabled = true;
    try { await S.setStatus(b.dataset.id, { status: b.dataset.a === "hide" ? "rejected" : "approved" }); toast("נשמר, נשלחה התראה ומייל"); await load(); viewContent(); }
    catch { toast("לא הצלחתי לשמור"); b.disabled = false; }
  };
}

// ---- משתמשים והרשאות ----
let users = [], usersReady = false, uq = "", uRole = "", uOpen = "";
const ROLE_HE = { admin: "מנהל", editor: "עורך", viewer: "צופה", user: "משתמש" };
const roleSel = (u) => `<select class="rolesel r-${esc(u.role || "user")}" data-role="${esc(u.uid)}" aria-label="הרשאה של ${esc(u.name || "")}">${Object.entries(ROLE_HE).map(([v, l]) => `<option value="${v}"${(u.role || "user") === v ? " selected" : ""}>${l}</option>`).join("")}</select>`;
function viewUsers() {
  if (!usersReady) { viewSkeleton("content"); return; }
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
    try { await S.setUserRole(sel.dataset.role, sel.value); const u = users.find((x) => x.uid === sel.dataset.role); if (u) u.role = sel.value; toast("נשמר, נשלחה התראה ומייל"); viewUsers(); }
    catch { toast("לא הצלחתי לשמור"); sel.disabled = false; }
  });
}

function route() {
  if (!S.isAdmin()) return;
  const h = location.hash || "#/";
  document.querySelectorAll(".nav a").forEach((a) => a.classList.toggle("on",
    (a.dataset.v === "queue" && !h.startsWith("#/stats") && !h.startsWith("#/content") && !h.startsWith("#/users")) || (a.dataset.v === "stats" && h.startsWith("#/stats")) || (a.dataset.v === "content" && h.startsWith("#/content")) || (a.dataset.v === "users" && h.startsWith("#/users"))));
  $("#app").onclick = null;
  if (!ready || (h.startsWith("#/stats") && !evReady)) { viewSkeleton(h.startsWith("#/stats") ? "stats" : h.startsWith("#/content") ? "content" : "queue"); return; }
  if (h.startsWith("#/new/")) viewNew(h.slice(6));
  else if (h.startsWith("#/fix/")) viewFix(h.slice(6));
  else if (h.startsWith("#/stats")) viewStats();
  else if (h.startsWith("#/content")) viewContent();
  else if (h.startsWith("#/users")) viewUsers();
  else viewQueue();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

async function load() {
  // הכול במקביל, לא בזה אחר זה; כל חלק מחליף את השלד כשהוא מגיע
  const pEv = S.listEvents(60).then((rows) => { ev = rows; evReady = true; if ((location.hash || "").startsWith("#/stats")) route(); })
    .catch(() => { evReady = true; if ((location.hash || "").startsWith("#/stats")) route(); });
  S.listUsers().then((rows) => { users = rows; usersReady = true; if ((location.hash || "").startsWith("#/users")) route(); }).catch(() => { usersReady = true; });
  const [a, s, sa, u, ph] = await Promise.all([
    S.listAll(),
    S.listSuggestions().catch(() => []),
    S.listAllSuggestions().catch(() => []),
    S.getUsage().catch(() => null),
    S.listPhotoPending().catch(() => []),
  ]);
  all = a; sugs = s; sugsAll = sa; usage = u; photos = ph; ready = true;
  // כניסה בלי hash מפורש ואין מה לטפל – נפתח בנתונים, לא בטיפול ריק
  if (!defaulted) { defaulted = true;
    if ((!location.hash || location.hash === "#/") && !queueItems().length && !photos.length)
      history.replaceState(null, "", "#/stats"); }
  route();
  await pEv;
}

$("#authBtn").onclick = () => (S.user ? S.signOut() : S.signIn());
S.onUser((u) => {
  $("#authBtn").innerHTML = u ? IC_OUT : IC_LOGIN;
  $("#authBtn").title = u ? (u.name || u.email || "") : "התחברות";
  $("#authBtn").setAttribute("aria-label", u ? "יציאה" : "התחברות");
  const ok = S.isAdmin();
  $("#app").hidden = !ok; $("#gate").hidden = ok; $("#nav").hidden = !ok;
  if (ok) { route(); load().catch(() => {}); } // שלד מיד, נתונים כשיגיעו
  else { ready = false; evReady = false; }
});
(async () => { await S.init(); if (S.demo) $("#demoBar").hidden = false; })();
