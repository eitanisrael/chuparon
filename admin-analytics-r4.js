import { analyticsSession, mountAnalytics, analyticsEnabled, workbook } from "./analytics-admin-r3.js";
import * as S from "./store-analytics-admin-r2.js";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const IC_LOGIN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17l5-5-5-5M15 12H3M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/></svg>';
const IC_OUT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 17l5-5-5-5M19 12H7M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/></svg>';
let all = [], sugs = [], photos = [];
let moreOpen = false; // "עוד נתונים" בתוך כרטיס הסטטיסטיקות
let ready = false; // שלד מוצג עד שהנתונים באמת הגיעו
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

function renderQuota() {
  const el = $("#quotaBody"); if (!el || !S.isOwner()) return;
  const external = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6m0-6-9 9m7 0v6H5V6h6"/></svg>';
  el.innerHTML = `<div class="quota-cards">
    <a class="quota-card quota-link" href="https://console.firebase.google.com/project/thetshuparon/firestore/databases/-default-/usage/last-24h" target="_blank" rel="noopener noreferrer"><span><strong>קריאות Firestore</strong><small>24 השעות האחרונות</small></span>${external}</a>
    <a class="quota-card quota-link" href="https://console.firebase.google.com/project/thetshuparon/database/usage/current-billing/connections" target="_blank" rel="noopener noreferrer"><span><strong>הורדות Realtime Database</strong><small>חודש החיוב הנוכחי</small></span>${external}</a>
    <p class="quota-note">נפתח במסוף Firebase.</p>
  </div>`;
}

let mq = "", contentVisibility = "", contentLimit = 40;
const statusOf = c => c.status === "approved" ? "visible" : c.status === "rejected" && !c.moderationRejected ? "hidden" : "";
function viewContent() {
  const rows = all.filter(c => statusOf(c));
  const visible = rows.filter(c => statusOf(c) === "visible").length;
  const filters = [["", "הכול", rows.length], ["visible", "גלויים", visible], ["hidden", "מוסתרים", rows.length - visible]];
  $("#app").innerHTML = `<div class="titlerow"><h1>סקירת תוכן</h1></div>
    <input class="search" id="mq" type="search" aria-label="חיפוש צ'ופר" placeholder="חיפוש צ'ופר" value="${esc(mq)}">
    <div class="uchips" role="group" aria-label="סינון לפי נראות">${filters.map(([value, label, count]) => `<button type="button" class="uchip" data-vis="${value}" aria-pressed="${value === contentVisibility}">${label} <b>${count}</b></button>`).join("")}</div>
    <div id="contentCount" class="content-count" role="status"></div><ul id="contentRows" class="content-list"></ul>
    <button id="contentMore" type="button" class="mbtn content-more" hidden>להציג עוד</button>`;
  function update({ preservePosition = false } = {}) {
    const matched = rows.filter(c => (!contentVisibility || statusOf(c) === contentVisibility) && (!mq || [nameOf(c), c.text, c.category, c.section, c.id].some(v => String(v || "").toLowerCase().includes(mq))));
    const count = Math.min(matched.length, contentLimit);
    const previousSize = $("#contentRows").children.length;
    $("#app").querySelectorAll("[data-vis]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.vis === contentVisibility)));
    $("#contentCount").textContent = matched.length ? `${count} מתוך ${matched.length}` : "אין תוצאות";
    $("#contentRows").innerHTML = matched.slice(0, contentLimit).map(c => {
      const status = statusOf(c);
      const meta = [c.category, c.section].filter(Boolean).map(esc).join(" · ");
      const title = esc(nameOf(c));
      return `<li class="content-row"><div>${status === "visible" ? `<a class="content-name" href="./#/item/${encodeURIComponent(c.id)}">${title}</a>` : `<span class="content-name">${title}</span>`}<small>${meta}</small></div><span class="content-state ${status}">${status === "visible" ? "גלוי" : "מוסתר"}</span></li>`;
    }).join("");
    $("#contentMore").hidden = count === matched.length;
    if (preservePosition && previousSize < count) {
      const firstNew = $("#contentRows").children[previousSize];
      firstNew.tabIndex = -1; firstNew.focus({preventScroll:true}); firstNew.scrollIntoView({block:"nearest"});
    }
  }
  $("#mq").oninput = e => { mq = e.target.value.trim().toLowerCase(); contentLimit = 40; update(); };
  $("#app").querySelectorAll("[data-vis]").forEach(b => b.onclick = () => { contentVisibility = b.dataset.vis; contentLimit = 40; update(); });
  $("#contentMore").onclick = () => { contentLimit += 40; update({preservePosition:true}); };
  update();
}

// ---- משתמשים והרשאות ----
let users = [], usersReady = false, usersError = false, uq = "", uRole = "", uOpen = "";
const ROLE_HE = { admin: "מנהל", editor: "עורך", viewer: "צופה", user: "משתמש" };
const roleOptions = (current, includeAdmin) => Object.entries(ROLE_HE).filter(([v]) => includeAdmin || v !== "admin").map(([v, label]) => `<option value="${v}"${current === v ? " selected" : ""}>${label}</option>`).join("");
const roleSel = (u) => S.isPrimaryOwnerAccount(u.uid) ? `<span class="rolesel r-admin">מנהל ראשי</span>`
  : S.isProtectedAccount(u.uid) || (!S.isOwner() && u.role === "admin") ? `<span class="rolesel r-admin">מנהל</span>`
  : `<select class="rolesel r-${esc(u.role || "user")}" data-role="${esc(u.uid)}" aria-label="הרשאה של ${esc(u.name || "")}">${roleOptions(u.role || "user", S.isOwner())}</select>`;
function confirmAdminChange(u, proposed) {
  if (!S.isOwner() || S.isProtectedAccount(u.uid)) return;
  const d = document.createElement("dialog"); d.className = "owner-confirm"; d.setAttribute("aria-labelledby", "owner-confirm-title");
  d.innerHTML = `<form><h2 id="owner-confirm-title">${proposed === "admin" ? "לתת הרשאת מנהל?" : "להסיר הרשאת מנהל?"}</h2><p>${esc(u.name || "ללא שם")}</p><p>${proposed === "admin" ? "לחשבון תהיה גישה לניהול. הוא לא יהפוך למנהל ראשי." : "החשבון לא יימחק. בוחרים איזו הרשאה תישאר."}</p>${proposed === "admin" ? "" : `<select aria-label="הרשאה חדשה">${roleOptions(proposed || "user", false)}</select>`}<p class="owner-error" role="status"></p><div class="owner-actions"><button type="button" data-owner-cancel>חזרה</button><button type="submit" class="abtn">שינוי הרשאה</button></div></form>`;
  document.body.append(d); d.showModal();
  d.addEventListener("close",()=>d.remove(),{once:true}); d.querySelector("[data-owner-cancel]").onclick=()=>d.close();
  d.querySelector("form").onsubmit=async e=>{e.preventDefault();const b=d.querySelector('[type="submit"]');b.disabled=true;
    const next=proposed === "admin" ? "admin" : d.querySelector("select").value;
    try { await S.setUserRole(u.uid, next, u.role); d.close(); toast("ההרשאה נשמרה"); await load(); }
    catch (err) { if(d.isConnected){ d.querySelector(".owner-error").textContent=err.message==="role-changed" ? "ההרשאה השתנתה מאז פתיחת החלון. סגור ופתח מחדש." : "לא הצלחנו לשמור"; b.disabled=err.message==="role-changed"; } }
  };
}
function viewOwner() {
  if (!S.isOwner()) return;
  if (!usersReady) { viewSkeleton("content"); return; }
  if (usersError) { $("#app").innerHTML='<div class="empty" role="status">לא הצלחנו לטעון מנהלים</div>'; return; }
  const admins=users.filter(u=>u.role==="admin"&&!S.isProtectedAccount(u.uid));
  $("#app").innerHTML=`<h1>מנהל ראשי</h1><div class="owner-profile"><strong>${esc(S.user?.name || "החשבון שלך")}</strong><span>החשבון שלך</span></div><h2 class="owner-part">מנהלים</h2>
  ${admins.map(u=>`<div class="mrow"><span class="nm">${esc(u.name || "ללא שם")}<small dir="ltr">${esc(u.email || "")}</small></span><button type="button" class="mbtn" data-owner-remove="${esc(u.uid)}">שינוי הרשאה</button></div>`).join("") || '<div class="empty">אין מנהלים נוספים</div>'}
  <a class="owner-add" href="#/users">ניהול הרשאות משתמשים</a><div class="owner-later"><b>הענקת ניהול ראשי</b><p>לא פעילה בשלב זה.</p></div>`;
  $("#app").querySelectorAll("[data-owner-remove]").forEach(b=>b.onclick=()=>{ const u=admins.find(a=>a.uid===b.dataset.ownerRemove); if(u) confirmAdminChange(u,"user"); });
}
const isoDate = value => typeof value === "number" && value > 0 && value <= 8.64e15 ? new Date(value).toISOString() : "";
const excelText = value => String(value ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "");
function exportUsers(totals) {
  if (!S.isAdmin() || !usersReady || usersError || loadError || !ready || !users.length) return;
  const rows = [["שם", "אימייל", "תפקיד", "מזהה משתמש", "נרשם (UTC)", "נראה לאחרונה (UTC)", "הסכמה למייל", "צ'ופרים גלויים", "צ'ופרים מוסתרים", "צ'ופרים ממתינים"]];
  for (const u of users) {
    const n = totals.get(u.uid);
    const displayRole = S.isPrimaryOwnerAccount(u.uid) ? "מנהל ראשי" : ROLE_HE[u.role || "user"] || u.role;
    rows.push([excelText(u.name), excelText(u.email), excelText(displayRole), excelText(u.uid), isoDate(u.createdAt), isoDate(u.lastSeen), u.emailConsent === true ? "כן" : u.emailConsent === false ? "לא" : "", n?.visible || 0, n?.hidden || 0, n?.pending || 0]);
  }
  const url = URL.createObjectURL(new Blob([workbook([["משתמשים", rows]])], {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));
  const link = document.createElement("a"); link.href = url; link.download = `chuparon-users-${new Date().toISOString().slice(0,10)}.xlsx`;
  document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function viewUsers() {
  if (!usersReady) { viewSkeleton("content"); return; }
  if (usersError) { $("#app").innerHTML = '<div class="empty" role="status">לא הצלחנו לטעון משתמשים</div>'; return; }
  const totals = new Map();
  for (const note of all) {
    if (!note.authorUid) continue;
    const status = statusOf(note) || (note.status === "pending" ? "pending" : "");
    if (!status) continue;
    const n = totals.get(note.authorUid) || {}; n[status] = (n[status] || 0) + 1; totals.set(note.authorUid, n);
  }
  const counts = Object.create(null); users.forEach((u) => counts[u.role || "user"] = (counts[u.role || "user"] || 0) + 1);
  const chips = [["", "הכול"], ...Object.entries(ROLE_HE)].map(([v, l]) =>
    `<button class="uchip${uRole === v ? " on" : ""}" data-urole="${v}" aria-pressed="${uRole === v}">${l}${v ? ` <b>${counts[v] || 0}</b>` : ""}</button>`).join("");
  const l = users.filter((u) => (!uRole || (u.role || "user") === uRole) &&
    (!uq || ((u.name || "") + " " + (u.email || "")).toLowerCase().includes(uq)));
  $("#app").innerHTML = `<div class="titlerow"><h1>משתמשים <span class="ucount">${users.length}</span></h1><button id="exportUsers" class="mbtn" type="button" ${users.length ? "" : "disabled"}>ייצוא ל-Excel</button></div>
    <input class="search" id="uq" type="search" placeholder="חיפוש שם או אימייל" value="${esc(uq)}">
    <div class="uchips">${chips}</div>
    <div>${l.map((u) => `<div class="urow${uOpen === u.uid ? " open" : ""}">
      <button class="umain" data-uopen="${esc(u.uid)}" aria-expanded="${uOpen === u.uid}">
        <span class="uava" aria-hidden="true">${esc((u.name || "?").trim()[0] || "?")}</span>
        <span class="nm">${esc(u.name || "ללא שם")}<small dir="ltr">${esc(u.email || "")}</small></span>
        <span class="ustat"><b>${totals.get(u.uid)?.visible || 0}</b><small>גלויים</small></span>
      </button>${roleSel(u)}
      ${uOpen === u.uid ? `<div class="udetail"><span>נרשם<b>${isoDate(u.createdAt) ? new Date(u.createdAt).toLocaleDateString("he-IL") : "—"}</b></span><span>נראה לאחרונה<b>${u.lastSeen ? relTime(u.lastSeen) : "—"}</b></span><span>ממתינים<b>${totals.get(u.uid)?.pending || 0}</b></span><span>מוסתרים<b>${totals.get(u.uid)?.hidden || 0}</b></span></div>` : ""}
    </div>`).join("") || '<div class="empty">אין תוצאות</div>'}</div>
    <div class="foot">מנהל: הכול · עורך: אישור ועריכת תוכן · צופה: נתונים בלבד</div>`;
  $("#exportUsers").onclick = () => { try { exportUsers(totals); } catch { toast("לא הצלחנו לייצא"); } };
  $("#uq").addEventListener("input", (e) => { const value = e.target.value; uq = value.trim().toLowerCase(); viewUsers(); const el = $("#uq"); el.value = value; el.focus(); });
  $("#app").querySelectorAll("[data-urole]").forEach((b) => b.onclick = () => { uRole = b.dataset.urole; viewUsers(); });
  $("#app").querySelectorAll("[data-uopen]").forEach((b) => b.onclick = () => { uOpen = uOpen === b.dataset.uopen ? "" : b.dataset.uopen; viewUsers(); });
  $("#app").querySelectorAll("[data-role]").forEach((sel) => sel.onchange = async () => {
    const current = users.find(u=>u.uid===sel.dataset.role);
    if (!current) return;
    if (S.isOwner() && ((current.role === "admin") !== (sel.value === "admin"))) { const proposed=sel.value;sel.value=current.role;confirmAdminChange(current,proposed);return; }
    sel.disabled = true;
    try { await S.setUserRole(sel.dataset.role, sel.value, current.role); const u = users.find((x) => x.uid === sel.dataset.role); if (u) u.role = sel.value; toast("ההרשאה נשמרה"); route(); }
    catch { toast("לא הצלחתי לשמור"); route(); }
  });
}

let statsSuggestions = null;
let ownerLegacyOpen = true;
let viewerRows = [], loadError = false, loadSeq = 0, accountKey = null;
function viewViewerStats(paused = false) {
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
  $("#app").innerHTML = `<div class="titlerow"><h1>${paused ? "מוני צ׳ופרים מצטברים" : "מאז תחילת המדידה"}</h1></div>
    ${paused ? '<p class="analytics-time" role="status">דוח הפעילות והייצוא מושהים זמנית כדי לשמור על מכסת הקריאות.</p>' : ""}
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
  if (paused) {
    $("#app").insertAdjacentHTML("beforeend",sec("quota","שימוש ומכסות","",'<div id="quotaBody"></div>'));
    renderQuota();
  }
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
// ---- היסטוריית תכנים ----
const histKinds = { edit: "עריכת טקסט", fix: "אישור תיקון", hide: "הסתרה", restore: "החזרה לאתר", publish: "אישור לפרסום", photo: "אישור תמונה" };
const histCanUndo = row => row.undoOf === "none" && ["edit", "fix", "hide", "restore"].includes(row.kind);
let historyOpen = false, historyEpoch = 0, historyRows = [], historyTarget = null;
const histDate = new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" });
function histDiff(row) {
  let diffs = [];
  if (row.kind === "hide") diffs.push(["גלוי באתר", "מוסתר מהאתר"]);
  if (row.kind === "restore") diffs.push(["מוסתר מהאתר", "גלוי באתר"]);
  if (row.kind === "publish") diffs.push(["ממתין לאישור", "גלוי באתר"]);
  if (row.kind === "photo") diffs.push(["תמונה ממתינה לאישור", "התמונה נוספה לצ'ופר"]);
  if (row.beforeTitle !== row.afterTitle) diffs.push([row.beforeTitle || "ללא כותרת", row.afterTitle || "ללא כותרת"]);
  if (row.beforeText !== row.afterText) diffs.push([row.beforeText || "ללא טקסט", row.afterText || "ללא טקסט"]);
  return diffs.map(([before, after]) => `<div class="hist-diff"><div><b>לפני</b>${esc(before)}</div><div><b>אחרי</b>${esc(after)}</div></div>`).join("");
}
function renderHistory(status, expanded) {
  const latest = new Set(historyRows.map(row => row.previous));
  const renderRow = row => `<details class="hist-row" ${expanded === row.id ? "open" : ""}><summary><span><strong>${esc(row.afterTitle || row.beforeTitle || row.afterText?.split("\n")[0]?.slice(0, 50) || "צ'ופר")}</strong><small>${esc(row.actorName || "חשבון ניהול")} · ${esc(row.undoOf !== "none" ? "ביטול שינוי" : histKinds[row.kind])}</small></span><time datetime="${new Date(row.ts).toISOString()}">${histDate.format(row.ts)}</time></summary><div class="hist-body">${histDiff(row)}${histCanUndo(row) ? latest.has(row.id) ? '<p>אי אפשר לבטל: נעשה שינוי נוסף.</p>' : `<button type="button" class="hist-undo" data-hist-undo="${esc(row.id)}">${row.kind === "hide" ? "החזרה לאתר" : "ביטול השינוי"}</button>` : ""}</div></details>`;
  $("#app").innerHTML = `<div class="titlerow hist-top"><h1>היסטוריית שינויים</h1>${status !== "loading" ? '<button type="button" id="histRefresh" aria-label="רענון היסטוריה" title="רענון היסטוריה"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5 M20 12a8 8 0 1 0-2 6"/></svg></button>' : ""}</div><div class="hist-list">${status === "loading" ? '<div class="empty" role="status">טוען…</div>' : status === "error" ? '<div class="empty" role="status">לא הצלחנו לטעון את ההיסטוריה</div>' : status === "off" ? '<div class="empty">התיעוד עדיין לא הופעל</div>' : historyRows.map(renderRow).join("") || '<div class="empty">עדיין אין שינויים</div>'}</div>`;
  if ($("#histRefresh")) $("#histRefresh").onclick = () => openHistory(true);
  $("#app").onclick = (e) => {
    const btn = e.target.closest("[data-hist-undo]"); if (!btn) return;
    historyTarget = historyRows.find(row => row.id === btn.dataset.histUndo) || null;
    if (!historyTarget) return;
    $("#histConfirmText").textContent = historyTarget.kind === "fix" ? "רק הטקסט יחזור. הודעת האישור לא תבוטל." : "הביטול יופיע גם בהיסטוריה.";
    $("#histCommit").disabled = false; $("#histCancel").disabled = false;
    $("#histConfirm").showModal(); $("#histCancel").focus();
  };
}
async function openHistory(force = false, expanded) {
  if (historyOpen && !force) return;
  historyOpen = true;
  const seq = ++historyEpoch;
  const current = () => seq === historyEpoch && S.isAdmin() && tabOf(location.hash) === "history";
  renderHistory("loading");
  try {
    const result = await S.listModerationHistory(); if (!current()) return;
    historyRows = result.rows; renderHistory(result.enabled ? "ready" : "off", expanded);
  } catch { if (current()) renderHistory("error"); }
}
$("#histCancel").onclick = () => $("#histConfirm").close();
$("#histConfirm").addEventListener("cancel", e => { if ($("#histCommit").disabled) e.preventDefault(); });
$("#histCommit").onclick = async () => {
  if (!historyTarget || $("#histCommit").disabled) return;
  const target = historyTarget, seq = historyEpoch;
  $("#histCommit").disabled = true; $("#histCancel").disabled = true;
  try { await S.undoModeration(target); if (seq === historyEpoch) toast("השינוי בוטל"); }
  catch (e) { if (seq === historyEpoch) toast(e.message === "history-stale" ? "אי אפשר לבטל: נעשה שינוי נוסף" : "לא הצלחנו לבטל את השינוי"); }
  finally {
    if (seq === historyEpoch) { $("#histConfirm").close(); historyTarget = null; await openHistory(true); }
  }
};
function tabOf(h) {
  const p = h.split("/")[1];
  return ["stats", "content", "users", "owner", "history"].includes(p) ? p : "queue";
}
function allowed(tab) {
  return tab === "stats" ? S.maySeeStats() : tab === "owner" ? S.isOwner() : (tab === "users" || tab === "history") ? S.isAdmin() : S.mayModerate();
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
  $("#adminMore")?.classList.toggle("on", ["content", "users", "owner", "history"].includes(v));
  if (v === "history") {
    if (!historyOpen) { window.scrollTo(0, 0); openHistory(); }
    return;
  }
  $("#app").onclick = null;
  if ($("#histConfirm").open) $("#histConfirm").close();
  historyOpen = false; historyEpoch++;
  if (v === "stats" && S.isOwner() && analyticsEnabled) {
    const app = $("#app");
    if (ready && !loadError) viewViewerStats();
    else app.innerHTML = '<p class="analytics-time" role="status">'+(loadError ? 'המונים המצטברים זמנית לא זמינים' : 'טוען מונים מצטברים…')+'</p>';
    const legacy = document.createElement("details");
    legacy.className = "sec open an-old-fold an-legacy";
    legacy.open = ownerLegacyOpen;
    legacy.innerHTML = '<summary class="sechead"><span class="secttl">מונים מצטברים</span><span class="sechev" aria-hidden="true"></span></summary>';
    const body = document.createElement("div"); body.className = "secinner";
    const duplicate = app.querySelector('.titlerow'); if (duplicate) duplicate.remove();
    const note = document.createElement('p'); note.className='analytics-time'; note.textContent="מאז תחילת המדידה · לא לפי טווח התאריכים";
    body.append(note,...[...app.childNodes]); legacy.append(body); app.append(legacy);
    const archived = document.createElement("details"); archived.className="sec open an-old-fold";
    archived.innerHTML='<summary class="sechead"><span class="secttl">דוחות פעילות קודמים</span><span class="sechev" aria-hidden="true"></span></summary><div class="secinner"><p class="analytics-time">הדוח ההיסטורי לפי תאריכים לא זמין במסך הזה. המונים המצטברים מוצגים בנפרד.</p></div>'; app.append(archived);
    legacy.ontoggle=()=>{ownerLegacyOpen=legacy.open;};
    app.insertAdjacentHTML("beforeend",sec("quota","שימוש ומכסות","",'<div id="quotaBody"></div>'));
    renderQuota();
    const quota=app.querySelector('[data-secbtn="quota"]');
    quota.onclick=()=>{openSec.quota=!openSec.quota;quota.setAttribute('aria-expanded',openSec.quota);quota.closest('.sec').classList.toggle('open',openSec.quota);};
    mountAnalytics(app,S.analyticsToken,{catalog:ready&&!loadError?all:null,suggestions:ready&&!loadError?statsSuggestions:null});
    return;
  }
  if (loadError) { $("#app").innerHTML = '<div class="empty" role="status">לא הצלחנו לטעון נתונים</div>'; return; }
  if (!ready) { viewSkeleton(v === "stats" ? "viewer-stats" : v); return; }
  if (v === "stats") viewViewerStats(S.isOwner());
  else if (v === "content") viewContent();
  else if (v === "users") viewUsers();
  else if (v === "owner") viewOwner();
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
    users = rows; usersReady = true; usersError = false; if (["users","owner"].includes(tabOf(location.hash))) route();
  }).catch(() => { if (current()) { usersReady = true; usersError = true; if (["users","owner"].includes(tabOf(location.hash))) route(); } });
  const canMod = S.mayModerate();
  try {
    if (canMod) {
      const [a, s, ph] = await Promise.all([S.listAll(), S.listSuggestions(S.isOwner() ? rows => { if(current()) statsSuggestions=rows; } : undefined), S.listPhotoPending()]);
      if (!current()) return;
      all = a; sugs = s; photos = ph;
      if (S.maySeeStats()) viewerRows = a.filter(c => c.status === "approved");
    } else {
      const rows = await S.listApproved();
      if (!current()) return;
      if (S.contentState !== "ok") throw new Error("stats-unavailable");
      viewerRows = rows;
    }
    loadError = false; ready = true;
    if (!defaulted) {
      defaulted = true;
      if (S.maySeeStats() && (!location.hash || location.hash === "#/") && !queueItems().length && !photos.length) history.replaceState(null, "", "#/stats");
    }
    route();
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
  analyticsSession(S.isOwner()?u.uid:null);
  $("#authBtn").innerHTML = u ? IC_OUT : IC_LOGIN;
  $("#authBtn").title = u ? (u.name || u.email || "") : "התחברות";
  $("#authBtn").setAttribute("aria-label", u ? "יציאה" : "התחברות");
  const ok = S.mayModerate() || S.maySeeStats();
  const key = `${u?.uid || ""}:${S.role}:${S.roleReady}`;
  if (key !== accountKey) {
    accountKey = key; loadSeq++; document.querySelector(".owner-confirm[open]")?.close();
    historyOpen = false; historyEpoch++; historyRows = []; historyTarget = null;
    if ($("#histConfirm").open) $("#histConfirm").close();
    all = []; sugs = []; photos = []; users = []; viewerRows = []; openSec.quota = false; statsSuggestions=null; ownerLegacyOpen=true;
    ready = usersReady = defaulted = loadError = usersError = false;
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
(async () => { await S.init(); if (S.demo && !analyticsEnabled) $("#demoBar").hidden = false; })();
