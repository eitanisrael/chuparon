import { startAnalyticsSender, trackCategoryRoute } from "./analytics-category-r2.js";
const IC = {"shield": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z\"/></svg>", "user": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7\"/></svg>", "login": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 17l5-5-5-5M15 12H3M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4\"/></svg>", "logout": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14 17l5-5-5-5M19 12H7M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4\"/></svg>", "plus": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 5v14M5 12h14\"/></svg>", "dice": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"4\"/><circle cx=\"8.5\" cy=\"8.5\" r=\"1.4\" fill=\"currentColor\"/><circle cx=\"15.5\" cy=\"15.5\" r=\"1.4\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"12\" r=\"1.4\" fill=\"currentColor\"/></svg>", "send": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M21 3L10 14M21 3l-7 18-4-7-7-4z\"/></svg>", "x": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg>", "dl": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 4v12M7 11l5 5 5-5M5 20h14\"/></svg>", "clock": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/></svg>", "empty": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z\"/><path d=\"M3 13h5l1 3h6l1-3h5\"/></svg>", "bm": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 3h12v18l-6-4-6 4z\"/></svg>", "heart": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 20.5s-8-4.9-8-11A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20 9.5c0 6.1-8 11-8 11z\"/></svg>", "print": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z\"/></svg>", "pencil": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M17 3l4 4L8 20l-5 1 1-5z\"/></svg>", "check": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 12l5 5L20 6\"/></svg>", "minus": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M5 12h14\"/></svg>", "prev": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 5l7 7-7 7\"/></svg>", "next": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15 5l-7 7 7 7\"/></svg>"};
const IC_EYE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12s4.2-7 9.5-7 9.5 7 9.5 7-4.2 7-9.5 7-9.5-7-9.5-7z"/><circle cx="12" cy="12" r="3.4" fill="currentColor" stroke="none"/></svg>';
import * as S from "./store-analytics-categories-r2.js";

// stable per-note color (deep links, random pick): same note, same color, every load
const hashId = (s) => ([...(s || "")].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 7) >>> 0);
import * as I from "./icons-print-r2.js";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const PAL = ["#ffd23f", "#7ee0c3", "#ff9ec7", "#9ec5ff", "#ffb36b", "#c9b6ff"];
const MEM = "משפטים של נופלים ונפגעי פעולות האיבה";
const SEC = { "טיולים": "טיולים", "לפעולות": "פעולות", [MEM]: "לזכר" };
let loaded = false, all = [], cur = [], rendered = 0, sub = "", route = { t: "home" };
const BATCH = 24;

const toast = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 1600); };
const textOf = (c) => (c.title ? c.title + "\n" : "") + c.text;
const catsOf = (sec) => [...new Set(all.filter((c) => c.section === sec).map((c) => c.category))];
const colorOf = (k) => PAL[[...new Set(all.map((c) => c.category))].indexOf(k) % PAL.length];

const TICON = {
  "פעולות": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17"/><path d="M6.2 5.6a12 12 0 0 1 0 12.8M17.8 5.6a12 12 0 0 0 0 12.8"/></svg>',
  "טיולים": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20L9 7l4 7 3-4 5 10z"/><circle cx="18.5" cy="5" r="1.6"/></svg>',
  "לזכר": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.5c1 1 1.7 1.9 1.7 2.9a1.7 1.7 0 0 1-3.4 0c0-1 .7-1.9 1.7-2.9z"/><path d="M8.5 13h7v7h-7z"/><path d="M6.5 20h11"/></svg>',
};
function home() {
  const secs = [...new Set(all.map((c) => c.section))];
  const order = ["טיולים", "לפעולות", MEM];
  const list = order.filter((s) => secs.includes(s)).concat(secs.filter((s) => !order.includes(s)));
  const secC = { "לפעולות": "#7ee0c3", "טיולים": "#ffd23f", [MEM]: "#111" };
  $("#menu").innerHTML = `<div class="menu big">` + list.map((s) => {
    const n = all.filter((c) => c.section === s).length;
    const name = SEC[s] || s, mem = s === MEM;
    const href = mem ? `#/c/${encodeURIComponent(MEM)}` : `#/s/${encodeURIComponent(s)}`;
    return `<a class="tile big${mem ? " mem" : ""}" style="--c:${secC[s] || PAL[2]}" href="${href}"><span class="n">${n}</span><span class="tico">${TICON[name] || TICON["פעולות"]}</span><b>${esc(name)}</b></a>`;
  }).join("") + `</div>`;
}
function showSec(k) {
  route = { t: "sec", k };
  $("#print").hidden = true; $("#feed").hidden = true; $("#home").hidden = false;
  $("#title").textContent = SEC[k] || k; $("#title").hidden = false; $("#title").removeAttribute("aria-label"); $("#logo").hidden = true; $("#backBtn").hidden = false;
  $("#menu").innerHTML = `<div class="menu">` + catsOf(k).map((cat) => {
    const n = all.filter((c) => c.category === cat && c.section === k).length;
    return `<a class="tile" style="--c:${colorOf(cat)}" href="#/c/${encodeURIComponent(cat)}"><b>${esc(cat)}</b><span>${n}</span></a>`;
  }).join("") + `</div>`;
  window.scrollTo(0, 0);
}

const CORRECTION_LABEL = "הצעת תיקון";
const pencilBtn = (c) => document.getElementById("correctionDlg") && c.status === "approved" && c.text.length <= S.SUGGESTION_LIMIT
  ? `<button class="a" data-act="correction" data-id="${esc(c.id)}" aria-label="${CORRECTION_LABEL}" title="${CORRECTION_LABEL}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 6 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20z"/></svg><span class="lbl">${CORRECTION_LABEL}</span></button>` : "";
let modMode = false, modTarget = null;
const modActions = c => c.status === "approved" ? `<div class="mod-tools" role="group" aria-label="ניהול צ'ופר"><button type="button" data-act="mod-edit" data-id="${esc(c.id)}">עריכה</button><button type="button" data-act="mod-hide" data-id="${esc(c.id)}">הסתרה</button></div>` : "";
function setModMode(on) {
  modMode = on && S.mayModerate();
  document.body.classList.toggle("mod-mode", modMode);
  $("#modBar").hidden = !modMode;
  $("#modToggle").setAttribute("aria-pressed", String(modMode));
  if (!modMode) { modTarget = null; if ($("#modDlg").open) $("#modDlg").close(); }
  if (loaded) requestAnimationFrame(fitFeed);
}
$("#modToggle").onclick = () => setModMode(!modMode);
$("#modExit").onclick = () => { setModMode(false); $("#menuBtn").focus(); };
$("#modCancel").onclick = () => $("#modDlg").close();
function openModeration(c, hide) {
  if (!modMode || !S.mayModerate() || c.status !== "approved") return;
  modTarget = { id: c.id, title: c.title || "", text: c.text, hide };
  $("#modTitle").textContent = hide ? "להסתיר את הצ'ופר?" : "עריכת צ'ופר";
  $("#modFields").hidden = hide; $("#modText").required = !hide;
  $("#modHint").hidden = !hide;
  $("#modHeading").value = modTarget.title; $("#modText").value = c.text;
  $("#modSave").textContent = hide ? "הסתרה" : "שמירה";
  $("#modStatus").hidden = true;
  $("#modDlg").showModal();
  (hide ? $("#modCancel") : $("#modHeading")).focus();
}
$("#modForm").onsubmit = async e => {
  e.preventDefault();
  const target = modTarget, save = $("#modSave"), cancel = $("#modCancel");
  if (!target || !modMode || !S.mayModerate() || save.disabled) return;
  save.disabled = cancel.disabled = true; $("#modStatus").hidden = true;
  try {
    if (target.hide) await S.hidePublished(target.id);
    else await S.editPublished(target.id, target, { title: $("#modHeading").value, text: $("#modText").value });
    const fromItem = route.t === "item" && route.id === target.id;
    if (target.hide && fromItem) location.hash = "#/";
    const fresh = await S.listApproved();
    all = fresh;
    if (modTarget === target && $("#modDlg").open) $("#modDlg").close();
    home(); router();
    toast(S.contentState !== "ok" ? "נשמר, אבל לא הצלחנו לרענן את התוכן" : target.hide ? "הצ'ופר הוסתר" : "השינויים נשמרו");
  } catch (err) {
    if (modTarget === target && $("#modDlg").open) {
      const status = $("#modStatus"); status.hidden = false;
      status.textContent = err.message === "stale-suggestion" || err.message === "already-moved" ? "הצ'ופר השתנה. רעננו ונסו שוב." : "לא הצלחנו לשמור";
    }
  } finally { save.disabled = cancel.disabled = false; }
};
$("#modDlg").addEventListener("cancel", e => { if ($("#modSave").disabled) e.preventDefault(); });

function cardHtml(c, i, pick, { showQuickActions = true } = {}) {
  const mem = c.section === MEM;
  const long = c.text.length > 230 || (c.text.match(/\n/g) || []).length > 4;
  const ok = c.status === "approved";
  const act = ok ? `<button class="a hb" data-act="like" data-id="${c.id}" aria-label="לייק"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-8-4.9-8-11A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20 9.5c0 6.1-8 11-8 11z"/></svg><span class="n">${c.likes > 0 ? c.likes : ""}</span></button><button class="a" data-act="mark" data-id="${c.id}" aria-label="שמירה"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg></button>` : "";
  const st = !ok && c.status ? `<span class="st st-${c.status}" aria-label="${c.status === "pending" ? "ממתין לאישור" : "לא אושר"}" title="${c.status === "pending" ? "ממתין לאישור" : "לא אושר"}">${c.status === "pending" ? IC.clock : IC.x}</span>` : "";
  const stats = route.t === "me" && meTab === "mine" && ok ? `<div class="stats">צפיות ${c.views || 0} · העתקות ${c.copies || 0} · אהבו ${c.likes || 0}</div>` : "";
  return `<article class="card${pick ? " pick" : ""}${long ? " clamp" : ""}${mem ? " mem" : ""}" data-id="${c.id}" style="--c:${mem ? "#111" : PAL[i % PAL.length]}">
    ${st}<a class="card-open" href="#/item/${encodeURIComponent(c.id)}" aria-label="${esc(c.title ? "פתיחת צ'ופר: " + c.title : "פתיחת צ'ופר")}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>${c.title ? `<h3>${esc(c.title)}</h3>` : ""}<p>${esc(c.text)}${long ? `<button class="more" data-more>קרא עוד</button>` : ""}</p>
    ${showQuickActions ? `<div class="f">${act}<button class="a" data-act="copy" data-id="${c.id}" aria-label="העתקה"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg></button></div>` : ""}${stats}${modActions(c)}</article>`;
}
function more() {
  if (rendered >= cur.length) return;
  const slice = cur.slice(rendered, rendered + BATCH);
  $("#grid").insertAdjacentHTML("beforeend", slice.map((c, i) => cardHtml(c, rendered + i)).join(""));
  rendered += slice.length; paint(); fitFeed();
}
function paint() {
  document.querySelectorAll(".card, .note-actions").forEach((cd) => {
    const id = cd.dataset.id;
    cd.querySelector('[data-act="like"]')?.classList.toggle("on", S.likes.has(id));
    cd.querySelector('[data-act="mark"]')?.classList.toggle("on", S.marks.has(id));
  });
}
function setP(p, text, more) { p.textContent = text; if (more) p.appendChild(more); }
function trimWord(full, best) { const i = Math.max(full.lastIndexOf(" ", best), full.lastIndexOf("\n", best)); return i > 0 ? i : best; }
function truncateCard(card, p, more) {
  let lo = 0, hi = card.__full.length, best = 0;
  while (lo <= hi) { const mid = (lo + hi) >> 1; setP(p, card.__full.slice(0, mid) + "… ", more);
    if (p.scrollHeight <= p.clientHeight + 2) { best = mid; lo = mid + 1; } else hi = mid - 1; }
  setP(p, card.__full.slice(0, trimWord(card.__full, best)) + "… ", more);
}
function fitCard(card) {
  const p = card.querySelector("p"); if (!p || card.__full == null) return;
  if (card.__expanded) { setP(p, card.__full, p.querySelector(".more")); return; }
  let more = p.querySelector(".more");
  const lineH = parseFloat(getComputedStyle(p).lineHeight), limit = 6 * lineH;
  card.classList.remove("clamp");
  setP(p, card.__full, more);
  if (p.scrollHeight <= limit + 2) { if (more) more.remove(); return; }
  card.classList.add("clamp");
  if (!more) { more = document.createElement("button"); more.className = "more"; more.setAttribute("data-more", ""); p.appendChild(more); }
  more.textContent = "קרא עוד";
  truncateCard(card, p, more);
}
function refitCard(card) {
  const p = card.querySelector("p"); if (!p || card.__full == null) return;
  card.__expanded = !card.classList.contains("clamp");
  const more = p.querySelector(".more");
  if (card.__expanded) { setP(p, card.__full, more); if (more) more.textContent = "פחות"; }
  else { if (more) more.textContent = "קרא עוד"; truncateCard(card, p, more); }
}
function fitFeed() { document.querySelectorAll("#grid:not(.one) .card").forEach((cd) => { if (cd.__full == null) { const p = cd.querySelector("p"); if (!p) return; cd.__full = [...p.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join(""); fitCard(cd); } }); }
function refitFeed() { document.querySelectorAll("#grid:not(.one) .card").forEach((cd) => fitCard(cd)); }
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => refitFeed());
let __fitT; window.addEventListener("resize", () => { clearTimeout(__fitT); __fitT = setTimeout(refitFeed, 200); });

// ---- points: current-state, approved only, self like/save excluded ----
const PTS={chupar:20,fix:15,photo:10,save:2,like:1};
const LEVELS=[[200,"אלוף הצ'ופרים"],[100,"תורם קבוע"],[50,"תורם"]];
const levelOf=(pts)=>{const l=LEVELS.find(([n])=>pts>=n);return l?l[1]:null};
const nextLevel=(pts)=>{const t=[50,100,200].find(n=>pts<n);return t||null};
function pointsBreakdown(uid,mine,fixes){
  const approved=(mine||[]).filter(c=>c.status==="approved").length;
  const fixOk=(fixes||[]).filter(x=>x.status==="approved").length;
  const own=all.filter(c=>c.authorUid&&c.authorUid===uid&&c.status==="approved");
  let saves=0,likes=0;
  for(const c of own){
    saves+=Math.max(0,(c.saves||0)-(S.marks.has(c.id)?1:0));
    likes+=Math.max(0,(c.likes||0)-(S.likes.has(c.id)?1:0));
  }
  const photosOk=all.reduce((n,c)=>n+(c.photos||[]).filter(p=>p.uid&&p.uid===uid).length,0);
  const rows=[["צ'ופרים שאושרו",approved,approved*PTS.chupar],["תיקונים שאושרו",fixOk,fixOk*PTS.fix],["תמונות שאושרו",photosOk,photosOk*PTS.photo],["שמירות",saves,saves*PTS.save],["לייקים",likes,likes*PTS.like]];
  return {rows,total:rows.reduce((a,r)=>a+r[2],0)};
}
// level for credit line: from public data only (approved count + likes/saves by authorUid)
function authorLevel(c){
  if(!c.authorUid)return null;
  const own=all.filter(x=>x.authorUid===c.authorUid&&x.status==="approved");
  const ph=all.reduce((n,x)=>n+(x.photos||[]).filter(p=>p.uid===c.authorUid).length,0);
  const pts=own.length*PTS.chupar+ph*PTS.photo+own.reduce((a,x)=>a+(x.saves||0)*PTS.save+(x.likes||0),0);
  return levelOf(pts);
}
function pointsHtml(b){
  const lvl=levelOf(b.total),next=nextLevel(b.total);
  const number=new Intl.NumberFormat("he-IL");
  const pct=next?Math.min(100,Math.round(b.total/next*100)):100;
  return `<section class="points" aria-label="נקודות"><div class="pts-top"><div><div class="pts-num">${number.format(b.total)}</div><div class="pts-lbl">נקודות</div></div>${lvl?`<span class="lvlbadge">${esc(lvl)}</span>`:""}</div>
  <div class="pts-bar"><i style="width:${pct}%"></i></div>
  <div class="pts-next">${next?`עוד ${next-b.total} נקודות לדרגה הבאה (${next})`:"הגעת לדרגה הגבוהה ביותר"}</div>
  <ul class="pts-compact" aria-label="פירוט נקודות לפי פעילות">
  ${b.rows.map(([,count,points],i)=>`<li${count===0?' class="pts-zero"':''}><div class="pts-action"><b>${["צ'ופרים","תיקונים","תמונות","שמירות","לייקים"][i]}</b><span>${number.format(count)} ${i>=3?(count===1?(i===3?"התקבלה":"התקבל"):"התקבלו"):(count===1?(i===2?"אושרה":"אושר"):"אושרו")}</span></div><div class="pts-earned"><strong>${number.format(points)}</strong><span> ${points===1?"נקודה":"נקודות"}</span></div></li>`).join("")}</ul></section>`;
}

// ---- photos: compress in browser to WebP, max 1600px, quality 80% ----
async function compressImage(file){
  const bmp=await createImageBitmap(file);
  const scale=Math.min(1,1600/Math.max(bmp.width,bmp.height));
  const cv=document.createElement("canvas");
  cv.width=Math.round(bmp.width*scale); cv.height=Math.round(bmp.height*scale);
  cv.getContext("2d").drawImage(bmp,0,0,cv.width,cv.height);
  const blob=await new Promise(r=>cv.toBlob(r,"image/webp",0.8));
  const dataUrl=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(blob)});
  return {blob,dataUrl,before:file.size,after:blob.size,w:cv.width,h:cv.height};
}
function photosHtml(c){
  const ph=c.photos||[];
  const items=ph.map(p=>`<figure class="ph"><img src="${esc(p.src)}" alt="תמונה של מדריך" loading="lazy">${p.by?`<figcaption>${esc(p.by)}</figcaption>`:""}</figure>`).join("");
  return `<section class="photos" aria-label="תמונות מהשטח"><h2 class="relh">הכנת את זה? שתף תמונה</h2>
  ${ph.length?`<div class="phg">${items}</div>`:`<p class="phempty">עוד אין תמונות. הראשון שתשתף יופיע כאן.</p>`}
  <label class="attachbtn phup"><input type="file" hidden data-photo-up="${esc(c.id)}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4m0 0 4 4m-4-4L8 8"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg><span>העלאת תמונה</span></label>
  <div class="phstatus" role="status"></div></section>`;
}
document.addEventListener("change",async(e)=>{
  const inp=e.target.closest("[data-photo-up]"); if(!inp||!inp.files[0])return;
  if(!S.user){await S.signIn(); if(!S.user){inp.value="";return}}
  const st=inp.closest(".photos").querySelector(".phstatus");
  st.textContent="מדחס תמונה…";
  try{
    const r=await compressImage(inp.files[0]);
    await S.submitPhoto(inp.dataset.photoUp,r.dataUrl,r.blob);
    st.textContent="נשלח לאישור מנהל";
    toast("התמונה נשלחה לאישור");
  }catch{st.textContent="ההעלאה נכשלה, נסה שוב"}
  inp.value="";
});
let addPhotoAttach=null,addFileAttach=null;
document.addEventListener("change",async(e)=>{
  if(e.target.id==="addPhoto"&&e.target.files[0]){
    const f=e.target.files[0],prev=$("#addPhotoPrev");prev.hidden=false;prev.textContent="מדחס תמונה…";
    const r=await compressImage(f); addPhotoAttach={dataUrl:r.dataUrl,blob:r.blob};
    prev.innerHTML=`<img src="${r.dataUrl}" alt=""><span>תמונה לגלריה</span>`;
  }
  if(e.target.id==="addDoc"&&e.target.files[0]){
    const f=e.target.files[0],prev=$("#addDocPrev");prev.hidden=false;
    addFileAttach={name:f.name,size:f.size,file:f};
    prev.innerHTML=`<span>קובץ להורדה · ${esc(f.name)}</span>`;
  }
});

const safeUrl = (u) => { if (typeof u !== "string" || !u.trim()) return null; try { const x = new URL(u, location.href); return ["https:","http:"].includes(x.protocol) ? x.href : null; } catch { return null; } };
function detailHtml(c, feedIdx) {
  const ok = c.status === "approved";
  const dl = safeUrl(c.file) ? `<a class="a" href="${esc(safeUrl(c.file))}" target="_blank" rel="noopener" data-act="download" data-id="${c.id}" aria-label="הורדה" title="הורדה">${IC.dl}<span class="lbl">הורדה</span></a>` : "";
  const st = !ok && c.status ? `<span class="st st-${c.status}" aria-label="${c.status === "pending" ? "ממתין לאישור" : "לא אושר"}" title="${c.status === "pending" ? "ממתין לאישור" : "לא אושר"}">${c.status === "pending" ? IC.clock : IC.x}</span>` : "";
  const mem = c.section === MEM;
  const catLabel = c.category === MEM ? SEC[MEM] : c.category;
  const actions = `<div class="note-actions" data-id="${esc(c.id)}" role="group" aria-label="פעולות בפתק"><button class="a" data-act="print" data-id="${c.id}" aria-label="הדפסה" title="הדפסה">${IC.print}<span class="lbl">הדפסה</span></button><button class="a" data-act="copy" data-id="${c.id}" aria-label="העתקה" title="העתקה"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg><span class="lbl">העתקה</span></button>${(safeUrl(c.file)||c.fileName) ? `<a class="a dl-rail" href="${esc(safeUrl(c.file)||"#")}" ${safeUrl(c.file)?`target="_blank" rel="noopener"`:""} data-act="download" data-id="${c.id}" aria-label="הורדה" title="הורדת קובץ${c.fileName?` · ${esc(c.fileName)}`:""}">${IC.dl}<span class="lbl">הורדה</span></a>` : ""}<button class="a" data-act="share" data-id="${c.id}" aria-label="שיתוף" title="שיתוף"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/></svg><span class="lbl">שיתוף</span></button>${pencilBtn(c)}</div>`;
  return `${actions}<article class="card one${mem ? " mem" : ""}" data-id="${c.id}" style="--c:${mem ? "#111" : PAL[(feedIdx != null && feedIdx >= 0 ? feedIdx : hashId(c.id)) % PAL.length]}">
    <div class="detail-top"><div class="detail-tag">${st}<a class="chip cat" href="#/c/${encodeURIComponent(c.category)}"${catLabel !== c.category ? ` title="${esc(c.category)}"` : ""}>${esc(catLabel)}</a></div><div class="detail-quick" role="group" aria-label="לייק ושמירה"><button class="a hb" data-act="like" data-id="${c.id}" aria-label="לייק" title="לייק">${IC.heart}<span class="n">${c.likes > 0 ? c.likes : ""}</span></button><button class="a" data-act="mark" data-id="${c.id}" aria-label="שמירה" title="שמירה">${IC.bm}</button></div></div>
    ${c.title ? `<h3>${esc(c.title)}</h3>` : ""}<p>${esc(c.text)}</p>${c.authorName ? `<div class="credit">נתרם על ידי <b>${esc(c.authorName)}</b>${authorLevel(c) ? ` <span class="lvlbadge">${esc(authorLevel(c))}</span>` : ""}</div>` : ""}
  ${modActions(c)}</article>${ok && Number.isSafeInteger(c.views) && c.views > 0 ? `<p class="note-exposures" aria-label="${c.views.toLocaleString("he-IL")} חשיפות לצ׳ופר" title="${c.views.toLocaleString("he-IL")} חשיפות לצ׳ופר"><span class="expo-in">${IC_EYE}<span>${c.views.toLocaleString("he-IL")}</span></span></p>` : ""}<div class="xbar">${(safeUrl(c.file)||c.fileName) ? `<a class="dlbtn" href="${esc(safeUrl(c.file)||"#")}" ${safeUrl(c.file)?`target="_blank" rel="noopener"`:""} data-act="download" data-id="${c.id}" >${IC.dl}<span>הורדת קובץ מוכן${c.fileName?` · ${esc(c.fileName)}`:""}</span></a>` : ""}${photosHtml(c)}</div>`;
}
const engScore = (c) => (c.likes || 0) * 3 + (c.copies || 0) * 2 + (c.views || 0);
function relatedItemsHtml(c) {
  const rel = all.filter((x) => x.id !== c.id && x.category === c.category && x.status === "approved")
    .sort((a, b) => engScore(b) - engScore(a) || (a.id < b.id ? -1 : 1)).slice(0, 6);
  if (!rel.length) return "";
  return `<section class="rel" aria-label="צ'ופרים נוספים בנושא ${esc(c.category)}"><h2 class="relh">יכול לעניין אותך גם</h2><div class="relg">${rel.map((x, i) => cardHtml(x, i, false, { showQuickActions: false })).join("")}</div></section>`;
}
function relatedTopicsHtml(cat) {
  const sec = (all.find((c) => c.category === cat) || {}).section;
  if (!sec) return "";
  const cats = catsOf(sec).filter((x) => x !== cat)
    .map((x) => ({ x, n: all.filter((c) => c.category === x && c.section === sec).length }))
    .sort((a, b) => b.n - a.n);
  if (!cats.length) return "";
  return `<section class="rel" aria-label="נושאים נוספים"><h2 class="relh">עוד נושאים ב${esc(SEC[sec] || sec)}</h2><div class="menu">${cats.map(({ x, n }) => `<a class="tile" style="--c:${colorOf(x)}" href="#/c/${encodeURIComponent(x)}"><b>${esc(x)}</b><span>${n}</span></a>`).join("")}</div></section>`;
}
let trackedDetail = null;
async function showItem(id) {
  const feedIdx = cur.findIndex((x) => x.id === id); // color it had in the feed
  let c = all.find((x) => x.id === id);
  if (!c && S.user) { try { c = (await S.listMine()).find((x) => x.id === id && x.status === "pending"); } catch {} }
  if (route.t !== "item" || route.id !== id || S.contentState !== "ok") return;
  if (!c) { toast("לא נמצא"); if (history.length > 1) history.back(); else location.hash = "#/"; return; }
  if (c.status === "approved" && trackedDetail !== id) { trackedDetail = id; S.trackDetail(c.category); }
  cur = [c]; rendered = 1;
  document.querySelectorAll("#feed .mehead,#feed .pdtoggle,#feed .panel2,#feed .points,#feed .rel").forEach((x) => x.remove());
  $("#home").hidden = true; $("#feed").hidden = false;
  $("#title").textContent = c.title || c.category; $("#title").hidden = false; $("#title").removeAttribute("aria-label"); $("#logo").hidden = true; $("#backBtn").hidden = false;
  $("#subs").innerHTML = ""; $("#count").textContent = ""; $("#empty").hidden = true;
  $("#randomBtn").hidden = true; $("#meOut").hidden = true;
  $("#print").hidden = true;
  $("#grid").classList.add("one"); $("#grid").innerHTML = detailHtml(c, feedIdx);
  $("#feed").querySelectorAll(".rel").forEach((x) => x.remove()); $("#sentinel").insertAdjacentHTML("beforebegin", relatedItemsHtml(c));
  paint(); window.scrollTo(0, 0);
}
const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) more(); }, { rootMargin: "1200px" });
io.observe($("#sentinel"));

const seen = new Set();
const vio = new IntersectionObserver((es) => es.forEach((en) => {
  if (en.isIntersecting) { const id = en.target.dataset.id; if (!seen.has(id)) { seen.add(id); S.track(id, "view"); } vio.unobserve(en.target); }
}), { threshold: 0.6 });
const impressions = new Set();
const impressionIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting || e.intersectionRatio < 0.6) return;
  const id=e.target.dataset.id;
  if (id && !impressions.has(id)) { impressions.add(id); S.trackImpression(id); }
  impressionIO.unobserve(e.target);
}),{threshold:0.6});
new MutationObserver(() => document.querySelectorAll(".card").forEach(c => {
  vio.observe(c);
  if (c.dataset.id && !c.classList.contains("one") && !impressions.has(c.dataset.id)) impressionIO.observe(c);
})).observe($("#grid"), { childList: true });

function showFeed(title, list, subs, emptyMsg) {
  document.querySelectorAll("#feed .mehead,#feed .pdtoggle,#feed .panel2,#feed .points,#feed .rel").forEach((x) => x.remove());
  $("#print").hidden = true;
  $("#grid").classList.remove("one");
  if (!loaded) {
    cur = []; rendered = 0; $("#home").hidden = true; $("#feed").hidden = false;
    $("#title").textContent = title; $("#title").hidden = false; $("#logo").hidden = true; $("#backBtn").hidden = false;
    $("#subs").innerHTML = ""; $("#count").textContent = ""; $("#empty").hidden = true; $("#randomBtn").hidden = true;
    $("#grid").innerHTML = PAL.map((c) => `<article class="card sk" style="--c:${c}"><i class="l3"></i><i class="l4"></i><i class="l5"></i><i class="l2"></i></article>`).join("");
    return;
  }
  cur = list; rendered = 0; $("#grid").innerHTML = "";
  $("#home").hidden = true; $("#feed").hidden = false;
  $("#title").textContent = title; $("#title").hidden = false; $("#logo").hidden = true; $("#backBtn").hidden = false;
  $("#subs").innerHTML = subs && subs.length > 1 ? [["", "הכל"], ...subs.map((x) => [x, x])].map(([v, l]) => `<button class="chip ${v === sub ? "on" : ""}" data-sub="${esc(v)}">${esc(l)}</button>`).join("") : "";
  $("#count").textContent = list.length;
  $("#empty").hidden = list.length > 0;
  $("#empty").innerHTML = emptyMsg
    ? `${IC.empty}<span class="emsg">${emptyMsg}</span><button class="bigplus" id="emptyAdd" type="button">${IC.plus}<span>הוספת צ'ופר</span></button>`
    : IC.empty;
  const ea = $("#emptyAdd"); if (ea) ea.onclick = () => $("#addBtn").click();
  $("#randomBtn").hidden = route.t === "me" || !!emptyMsg; $("#meOut").hidden = route.t !== "me";
  window.scrollTo(0, 0); more(); more();
}
function router() {
  const h = decodeURIComponent(location.hash.slice(1) || "/");
  trackCategoryRoute(h);
  $("#grid").classList.toggle("yizkor-browse", h === "/c/" + MEM);
  if (!h.startsWith("/item/")) trackedDetail = null;
  if (h.startsWith("/c/")) {
    const k = h.slice(3); route = { t: "cat", k };
    const items = all.filter((c) => c.category === k);
    const subs = [...new Set(items.map((c) => c.sub).filter(Boolean))];
    showFeed(k === MEM ? "לזכר" : k, sub ? items.filter((c) => c.sub === sub) : items, subs);
    $("#sentinel").insertAdjacentHTML("beforebegin", relatedTopicsHtml(k));
  } else if (h.startsWith("/print/")) {
    const id = h.slice(7); route = { t: "print", id };
    showPrint(id);
  } else if (h.startsWith("/s/")) {
    const k = h.slice(3); showSec(k);
  } else if (h.startsWith("/item/")) {
    const id = h.slice(6); route = { t: "item", id };
    showItem(id);
  } else if (h === "/notifications") {
    route = { t: "notifications" }; renderNotifs();
  } else if (h === "/me") {
    route = { t: "me" }; renderMe();
  } else if (h.startsWith("/q/")) {
    const q = decodeURIComponent(h.slice(3)).toLowerCase(); route = { t: "q", q };
    const found = all.filter((c) => (c.title + " " + c.text + " " + c.category).toLowerCase().includes(q));
    if (loaded) S.logSearch(decodeURIComponent(h.slice(3)), found.length); // פעם אחת לשאילתה בסשן, בתוך store
    showFeed(`"${decodeURIComponent(h.slice(3))}"`, found, null, found.length ? null : "אין עדיין צ'ופרים כאלה.<br>יש לכם אחד? מוזמנים להעלות.");
  } else {
    route = { t: "home" }; sub = ""; home();
    $("#print").hidden = true;
    $("#home").hidden = false; $("#feed").hidden = true; $("#title").hidden = true; $("#logo").hidden = false; $("#backBtn").hidden = true;
    window.scrollTo(0, 0);
  }
}
let meTab = "marks";
const IC_CAM = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
const TABS = [["marks", "שמורים", IC.bm], ["likes", "אהובים", IC.heart], ["mine", "ששלחתי", IC.send], ["fixes", "תיקונים", IC.pencil], ["photos", "התמונות שלי", IC_CAM]];
const EMPTY = { marks: "עוד לא שמרת כלום", likes: "עוד לא סימנת לייק", mine: "עוד לא שלחת צ'ופר", fixes: "עוד לא שלחת תיקונים", photos: "עוד לא העלית תמונות" };
const IC_DOWN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const IC_UP = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg>';
const PFIELDS = [["shevet", "שבט"], ["movement", "תנועת נוער"], ["groupSize", "חניכים"]];
const pval = (k) => { const v = S.profile?.[k]; return v || v === 0 ? String(v) : ""; };
const pdisp = (k) => { const v = pval(k); return v && !(k === "groupSize" && v === "0") ? v : "—"; };
function meHead(pts) {
  const subs = $("#subs");
  subs.parentNode.querySelectorAll(".mehead,.pdtoggle,.panel2,.points").forEach((x) => x.remove());
  const u = S.user;
  const initials = (u.name || u.email || "?").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("");
  const head = document.createElement("div"); head.className = "mehead";
  head.innerHTML = (u.photo ? `<img class="av" src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">` : `<div class="av">${esc(initials)}</div>`)
    + `<div><div class="nm">${esc(u.name || "")}</div><div class="em">${esc(u.email || "")}</div></div>`;
  const tg = document.createElement("button"); tg.className = "pdtoggle"; tg.type = "button"; tg.setAttribute("aria-expanded", "false");
  tg.innerHTML = IC_DOWN + "<span>פרטים אישיים</span>";
  const panel = document.createElement("div"); panel.className = "panel2"; panel.hidden = true;
  panel.innerHTML = PFIELDS.map(([k, l]) => `<div class="pf" data-k="${k}"><span class="k">${l}</span><span class="v">${esc(pdisp(k))}</span><button class="e" aria-label="עריכה" title="עריכה">${IC.pencil}</button></div>`).join("");
  tg.addEventListener("click", () => { const open = panel.hidden; panel.hidden = !open; tg.setAttribute("aria-expanded", String(open)); tg.innerHTML = (open ? IC_UP : IC_DOWN) + "<span>פרטים אישיים</span>"; });
  panel.addEventListener("click", (e) => {
    const b = e.target.closest(".e"); if (!b) return;
    const row = b.closest(".pf"), v = row.querySelector(".v"), k = row.dataset.k;
    if (row.querySelector("input")) return;
    const inp = document.createElement("input");
    inp.value = pval(k);
    if (k === "groupSize") { inp.type = "number"; inp.min = "0"; inp.max = "500"; inp.inputMode = "numeric"; }
    v.textContent = ""; v.appendChild(inp); inp.focus(); inp.select();
    let finished = false;
    const done = async (save) => {
      if (finished) return; finished = true;
      const val = k === "groupSize" ? Math.max(0, Math.min(500, parseInt(inp.value, 10) || 0)) : inp.value.trim().slice(0, 60);
      inp.remove(); v.textContent = pdisp(k);
      if (save && String(val) !== pval(k)) {
        const okSave = await S.saveProfile({ ...(S.profile || {}), [k]: val });
        if (okSave) { v.textContent = pdisp(k); toast("נשמר"); } else toast("לא הצלחתי לשמור");
      }
    };
    inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") { ev.preventDefault(); done(true); } else if (ev.key === "Escape") done(false); });
    inp.addEventListener("blur", () => done(true));
  });
  subs.parentNode.insertBefore(head, subs);
  if (pts) { const pp=document.createElement("div"); pp.innerHTML=pointsHtml(pts); subs.parentNode.insertBefore(pp.firstElementChild, subs); }
  subs.parentNode.insertBefore(tg, subs);
  subs.parentNode.insertBefore(panel, subs);
}
const FIX_ST = { pending: "ממתין", approved: "אושר", rejected: "נדחה" };
function showFixes(list) {
  $("#print").hidden = true; $("#home").hidden = true; $("#feed").hidden = false;
  $("#grid").classList.remove("one");
  $("#title").innerHTML = IC.user; $("#title").setAttribute("aria-label", "האזור שלי");
  $("#title").hidden = false; $("#logo").hidden = true; $("#backBtn").hidden = false;
  $("#count").textContent = list.length; $("#randomBtn").hidden = true; $("#meOut").hidden = false;
  $("#empty").hidden = list.length > 0; $("#empty").innerHTML = IC.empty;
  $("#grid").innerHTML = list.map((s, i) => {
    const t = all.find((c) => c.id === s.chuparId);
    const link = t?.status === "approved";
    return `<${link ? `a href="#/item/${esc(encodeURIComponent(t.id))}"` : "article"} class="card" style="--c:${PAL[i % PAL.length]}${link ? ";display:block;text-decoration:none;color:inherit" : ""}"><span class="st st-${esc(s.status)}">${FIX_ST[s.status] || esc(s.status)}</span><h3>על: ${esc(t ? t.title || t.category : "צ'ופר")}</h3><p class="fixq">ההצעה שלך: ${esc(s.suggestedText)}</p></${link ? "a" : "article"}>`;
  }).join("");
  window.scrollTo(0, 0);
}
const PH_ST = { pending: "ממתינה", approved: "אושרה", rejected: "נדחתה" };
function showMyPhotos(list) {
  $("#print").hidden = true; $("#home").hidden = true; $("#feed").hidden = false;
  $("#grid").classList.remove("one");
  $("#title").innerHTML = IC.user; $("#title").setAttribute("aria-label", "האזור שלי");
  $("#title").hidden = false; $("#logo").hidden = true; $("#backBtn").hidden = false;
  $("#count").textContent = list.length; $("#randomBtn").hidden = true; $("#meOut").hidden = false;
  $("#empty").hidden = list.length > 0; $("#empty").textContent = EMPTY.photos;
  $("#grid").innerHTML = list.length ? `<div class="myphg">${list.map((p) => {
    const t = all.find((c) => c.id === p.noteId);
    return `<a class="myph" href="#/item/${esc(encodeURIComponent(p.noteId))}"><img src="${esc(p.url || p.dataUrl || "")}" alt="התמונה שלי" loading="lazy"><span class="st st-${esc(p.status)}">${PH_ST[p.status] || esc(p.status)}</span><span class="myph-t">${esc(t ? t.title || t.category : "צ'ופר")}</span></a>`;
  }).join("")}</div>` : "";
  window.scrollTo(0, 0);
}
async function renderMe() {
  if (!S.user) { if (S.ready) location.hash = "#/"; return; }
  const [mine, fixes, myPhotos] = await Promise.all([S.listMine().catch(()=>[]), S.listMySuggestions().catch(()=>[]), S.listMyPhotos().catch(()=>[])]);
  const list = meTab === "mine" ? mine : meTab === "fixes" ? fixes : all.filter((c) => (meTab === "marks" ? S.marks : S.likes).has(c.id));
  if (route.t !== "me") return;
  const pts = pointsBreakdown(S.user.uid, mine, fixes);
  checkLevelUp(pts.total);
  if (meTab === "fixes") { meHead(pts); showFixes(list); }
  else if (meTab === "photos") { showMyPhotos(myPhotos); meHead(pts); }
  else {
    showFeed("", list, null);
    meHead(pts);
    $("#title").innerHTML = IC.user; $("#title").setAttribute("aria-label", "האזור שלי");
  }
  $("#subs").innerHTML = TABS.map(([v, l, i]) => `<button class="chip ${v === meTab ? "on" : ""}" data-tab="${v}" aria-label="${l}" title="${l}">${i}</button>`).join("");
}
window.addEventListener("hashchange", () => { sub = ""; router(); });
$("#backBtn").onclick = () => (history.length > 1 ? history.back() : (location.hash = "#/"));

// הסרת כרטיס מהרשימה באזור האישי מיד עם ביטול לייק/שמירה
function removeMeCard(id) {
  document.querySelectorAll(`#grid .card[data-id="${CSS.escape(id)}"]`).forEach((el) => el.remove());
  const left = document.querySelectorAll("#grid .card").length;
  $("#count").textContent = left;
  $("#empty").hidden = left > 0;
  if (!left) $("#empty").innerHTML = IC.empty;
}
document.addEventListener("click", async (e) => {
  const mb = e.target.closest("[data-more]");
  if (mb) { const cd = mb.closest(".card"); cd.classList.toggle("clamp"); refitCard(cd); return; }
  const tb = e.target.closest("[data-tab]");
  if (tb) { meTab = tb.dataset.tab; renderMe(); return; }
  const sb = e.target.closest("[data-sub]");
  if (sb) { sub = sb.dataset.sub; router(); return; }
  if (e.target.closest(".card-open")) return; // Let the actual link handle opening.
  if (!e.target.closest("[data-act]")) {
    const cd = e.target.closest(".card[data-id]");
    if (cd && (route.t !== "item" || cd.closest(".rel")) && !cd.classList.contains("sk")) { location.hash = "#/item/" + cd.dataset.id; return; }
  }
  const t = e.target.closest("[data-act]"); if (!t) return;
  const c = all.find((x) => x.id === t.dataset.id); if (!c) return;
  if (t.dataset.act === "mod-edit" || t.dataset.act === "mod-hide") {
    openModeration(c, t.dataset.act === "mod-hide");
  } else if (t.dataset.act === "like") {
    const p = S.toggleLike(c.id); const on = S.likes.has(c.id);
    c.likes = Math.max(0, (c.likes || 0) + (on ? 1 : -1));
    document.querySelectorAll(`[data-id="${c.id}"] [data-act="like"] .n`).forEach((n) => (n.textContent = c.likes > 0 ? c.likes : ""));
    paint();
    // באזור האישי: הסרה מיידית מהרשימה, בלי לחכות לשרת
    if (route.t === "me" && meTab === "likes" && !on) removeMeCard(c.id);
    await p; if (route.t === "me") renderMe(); // נקודות ומונים מעודכנים
  } else if (t.dataset.act === "mark") {
    if (!S.user) { await S.signIn(); await new Promise((r) => setTimeout(r, 500)); await S.whenSynced(); if (!S.user) return; if (S.marks.has(c.id)) { toast("כבר שמור"); paint(); return; } }
    const p = S.toggleMark(c.id); const onNow = S.marks.has(c.id);
    c.saves = Math.max(0, (c.saves || 0) + (onNow ? 1 : -1));
    paint();
    if (route.t === "me" && meTab === "marks" && !onNow) removeMeCard(c.id);
    const on = await p;
    if (on === null) { c.saves = Math.max(0, (c.saves || 0) + (onNow ? -1 : 1)); toast("לא הצלחתי לשמור"); }
    else toast(on ? "נשמר" : "הוסר מהשמורים");
    if (route.t === "me") renderMe(); // נקודות ומונים מעודכנים, ושחזור אם נכשל
  } else if (t.dataset.act === "copy") {
    try { await navigator.clipboard.writeText(textOf(c)); toast("הועתק"); } catch { toast("לא הצלחתי להעתיק"); }
    S.track(c.id, "copy");
  } else if (t.dataset.act === "share") {
    const txt = textOf(c) + "\n\nהצ'ופרון למדריך: " + location.origin + location.pathname + "#/item/" + c.id;
    S.track(c.id, "share");
    if (navigator.share) { try { await navigator.share({ text: txt }); } catch {} } else window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank", "noopener");
  } else if (t.dataset.act === "correction") { await openCorrection(c);
  } else if (t.dataset.act === "print") { location.hash = "#/print/" + c.id; } else if (t.dataset.act === "download") S.track(c.id, "download");
});

const correctionDlg = $("#correctionDlg");
const correctionText = $("#correctionText");
const correctionSend = $("#correctionSend");
const correctionStatus = $("#correctionStatus");
let correction = null, openingCorrection = false, sendingCorrection = false;
async function openCorrection(c) {
  if (openingCorrection || correctionDlg.open || sendingCorrection) return;
  openingCorrection = true;
  try {
    if (!S.user) {
      await S.signIn();
      if (!S.user) { toast("יש להתחבר כדי להציע תיקון"); return; }
    }
    c = all.find((n) => n.id === c.id);
    if (c?.status !== "approved" || c.text.length > S.SUGGESTION_LIMIT) return;
    correction = { id: c.id, text: c.text, uid: S.user.uid };
    correctionText.maxLength = Math.min(S.SUGGESTION_LIMIT, Math.max(1500, c.text.length + 200));
    correctionText.value = c.text;
    correctionStatus.textContent = "";
    correctionSend.disabled = true;
    correctionDlg.showModal();
    correctionText.setSelectionRange(0, 0);
    correctionText.scrollTop = 0;
  } catch (error) {
    if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(error.code)) toast("לא הצלחתי להתחבר");
  } finally { openingCorrection = false; }
}
if (correctionDlg) {
correctionText.oninput = () => {
  correctionStatus.textContent = "";
  if (sendingCorrection) return;
  correctionSend.disabled = !correctionText.value.trim() || correctionText.value.trim() === correction?.text.trim();
};
$("#correctionCancel").onclick = () => correctionDlg.close();
$("#correctionForm").onsubmit = async (event) => {
  event.preventDefault();
  if (!correction || correctionSend.disabled || sendingCorrection) return;
  const draft = correction, suggested = correctionText.value.trim();
  if (S.user?.uid !== draft.uid) { correctionDlg.close(); toast("יש להתחבר כדי להציע תיקון"); return; }
  sendingCorrection = true;
  correctionText.readOnly = true;
  correctionSend.disabled = true;
  correctionStatus.textContent = "שולח…";
  try {
    await S.suggestCorrection(draft.id, draft.text, suggested);
    if (draft === correction && correctionDlg.open) correctionDlg.close();
    toast("נשלח לבדיקה");
  } catch (error) {
    if (draft !== correction || !correctionDlg.open) return;
    correctionStatus.textContent = ["permission-denied", "stale-suggestion"].includes(error.code || error.message)
      ? "לא נשלח. רעננו את הדף ובדקו אם הטקסט השתנה."
      : "לא הצלחתי לשלוח. נסו שוב.";
    correctionSend.disabled = false;
  } finally { sendingCorrection = false; correctionText.readOnly = false; }
};

}

// ---- חיפושים אחרונים: מקומי במכשיר בלבד, לא נשלח לשרת ----
const RECENT_KEY = "recent_searches", RECENT_MAX = 8, RECENT_SHOW = 6;
const recentList = () => { try { const a = JSON.parse(localStorage.getItem(RECENT_KEY)); return Array.isArray(a) ? a.filter((x) => typeof x === "string" && x.trim()).slice(0, RECENT_MAX) : []; } catch { return []; } };
const recentSave = (list) => { try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, RECENT_MAX))); } catch {} };
const recentAdd = (q) => { const v = q.trim().replace(/\s+/g, " ").slice(0, 80); if (!v) return; recentSave([v, ...recentList().filter((x) => x.toLowerCase() !== v.toLowerCase())]); };
const qInput = $("#q"), recentBox = $("#recentSearches");
let recentItems = [], recentActive = -1;
const recentClose = () => { recentBox.hidden = true; recentActive = -1; qInput.setAttribute("aria-expanded", "false"); qInput.removeAttribute("aria-activedescendant"); };
function recentRender() {
  const typed = qInput.value.trim().toLowerCase();
  recentItems = recentList().filter((x) => x.toLowerCase() !== typed && (!typed || x.toLowerCase().includes(typed))).slice(0, RECENT_SHOW);
  if (!recentItems.length) { recentClose(); return; }
  recentActive = Math.min(recentActive, recentItems.length - 1);
  recentBox.innerHTML = `<div class="recent-head"><span>אחרונים</span><button type="button" class="recent-clear" data-clear>ניקוי</button></div>`
    + recentItems.map((x, i) => `<div class="recent-row${i === recentActive ? " on" : ""}" role="option" id="recent-${i}" aria-selected="${i === recentActive}"><button type="button" class="recent-pick" data-pick="${i}">${IC.clock}<span>${esc(x)}</span></button><button type="button" class="recent-del" data-del="${i}" aria-label="הסרת ${esc(x)}">${IC.x}</button></div>`).join("");
  recentBox.hidden = false;
  qInput.setAttribute("aria-expanded", "true");
  if (recentActive >= 0) qInput.setAttribute("aria-activedescendant", "recent-" + recentActive); else qInput.removeAttribute("aria-activedescendant");
}
const doSearch = (term) => {
  const v = (term ?? qInput.value).trim().replace(/\s+/g, " ");
  if (!v) return;
  recentAdd(v); recentClose(); qInput.value = v;
  location.hash = "#/q/" + encodeURIComponent(v);
};
qInput.addEventListener("focus", recentRender);
qInput.addEventListener("click", recentRender);
qInput.addEventListener("input", () => { recentActive = -1; recentRender(); });
qInput.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    if (recentBox.hidden) { recentRender(); if (recentBox.hidden) return; }
    e.preventDefault();
    recentActive = e.key === "ArrowDown"
      ? (recentActive + 1) % recentItems.length
      : (recentActive <= 0 ? recentItems.length - 1 : recentActive - 1);
    recentRender();
  } else if (e.key === "Enter") {
    e.preventDefault();
    doSearch(recentActive >= 0 ? recentItems[recentActive] : undefined);
  } else if (e.key === "Escape") recentClose();
});
recentBox.addEventListener("click", (e) => {
  const clear = e.target.closest("[data-clear]"), del = e.target.closest("[data-del]"), pick = e.target.closest("[data-pick]");
  if (clear) { recentSave([]); recentClose(); qInput.focus(); return; }
  if (del) { const gone = recentItems[+del.dataset.del]; recentSave(recentList().filter((x) => x !== gone)); recentRender(); qInput.focus(); return; }
  if (pick) doSearch(recentItems[+pick.dataset.pick]);
});
document.addEventListener("pointerdown", (e) => { if (!e.target.closest(".searchwrap")) recentClose(); });
$("#qgo").addEventListener("click", () => doSearch());
// A rolling history for each existing picker pool, kept only in this page.
const recentDrawsByPool = new Map();
function drawRolling(pool, key) {
  if (!pool.length) return;
  // Keep at least two eligible where possible, but alternate a two-note pool.
  const windowSize = pool.length === 2 ? 1 : Math.max(0, Math.min(pool.length - 2, Math.floor(pool.length * .9)));
  const history = recentDrawsByPool.get(key) || [];
  const recent = new Set(history.slice(Math.max(0, history.length - windowSize)));
  const available = pool.filter((c) => !recent.has(c.id));
  const c = available[Math.floor(Math.random() * available.length)];
  history.push(c.id);
  if (history.length > windowSize) history.splice(0, history.length - windowSize);
  recentDrawsByPool.set(key, history);
  return c;
}
$("#randomBtn").onclick = () => {
  const pool = (route.t === "cat" ? all.filter((c) => c.category === route.k) : all).filter((c) => c.section !== MEM || route.k === MEM);
  const c = drawRolling(pool, route.t === "cat" ? "cat:" + route.k : "general");
  if (!c) return;
  $("#grid").innerHTML = cardHtml(c, hashId(c.id), true); rendered = cur.length; $("#count").textContent = "1";
  S.track(c.id, "random"); window.scrollTo(0, 0);
};

// ---- print screen ----
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const savedFrame = lsGet("p_frame", "sticker");
const P = { id: null, segs: [], frame: ["sticker", "none", "garland"].includes(savedFrame) ? savedFrame : "sticker", qty: lsGet("p_qty", 24), page: 0, editing: false, segsOpen: false, density: "regular", gradient: null, sig: lsGet("p_sig", ""), tag: lsGet("p_tag", ""), sigOn: lsGet("p_sig_on", true) !== false, tagOn: lsGet("p_tag_on", true) !== false, brandOn: lsGet("p_brand_on", true) !== false };
const artKey = (id) => "pillart:" + (S.user ? S.user.uid : "anon") + ":" + id;
const memKey = (id) => "memphoto:" + (S.user ? S.user.uid : "anon") + ":" + id;
// ---- print: "מתקדם" — optional signature (bottom left) and hashtag (bottom right) on every card ----
const tagOut = (v) => { const s = String(v || "").trim(); return s && !/^[#@]/.test(s) ? "#" + s : s; };
const pSigInput = $("#pSig"), pTagInput = $("#pTag"), pAdvState = $("#pAdvState"), pSigEye = $("#pSigEye"), pTagEye = $("#pTagEye"), pBrandEye = $("#pBrandEye");
function syncAdvState() {
  if (!pAdvState) return;
  const on = [];
  if (String(P.sig).trim()) on.push(P.sigOn ? "חתימה" : "חתימה מוסתרת");
  if (tagOut(P.tag)) on.push(P.tagOn ? "תגית" : "תגית מוסתרת");
  if (!P.brandOn) on.push("לוגו מוסתר");
  pAdvState.textContent = on.join(" + ");
  pAdvState.hidden = !on.length;
}
let advTimer = 0;
function onAdvInput() {
  P.sig = pSigInput.value; P.tag = pTagInput.value;
  try { localStorage.setItem("p_sig", JSON.stringify(P.sig)); localStorage.setItem("p_tag", JSON.stringify(P.tag)); } catch {}
  syncAdvState();
  clearTimeout(advTimer);
  advTimer = setTimeout(() => { if (!$("#print").hidden) renderSheets(); }, 200);
}
if (pSigInput && pTagInput) {
  pSigInput.value = P.sig; pTagInput.value = P.tag;
  pSigInput.addEventListener("input", onAdvInput); pTagInput.addEventListener("input", onAdvInput);
  syncAdvState();
}
// The signature and the hashtag can be switched off for printing without losing the text.
// The choice is remembered, so "always" and "not always" are the same switch.
const IC_EYE_OFF = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12s4.2-7 9.5-7 9.5 7 9.5 7-4.2 7-9.5 7-9.5-7-9.5-7z"/><circle cx="12" cy="12" r="3.4" fill="currentColor" stroke="none"/><path d="M4.5 19.5L19.5 4.5"/></svg>';
function paintEye(btn, on, onMsg, offMsg) {
  if (!btn) return;
  const t = on ? onMsg : offMsg;
  btn.setAttribute("aria-pressed", String(on));
  btn.innerHTML = on ? IC_EYE : IC_EYE_OFF;
  btn.title = t; btn.setAttribute("aria-label", t);
}
function syncEyes() {
  paintEye(pSigEye, P.sigOn, "החתימה תוצג בהדפסה. לחיצה תסתיר אותה, והטקסט נשמר", "החתימה מוסתרת מההדפסה. לחיצה תחזיר אותה");
  paintEye(pTagEye, P.tagOn, "התגית תוצג בהדפסה. לחיצה תסתיר אותה, והטקסט נשמר", "התגית מוסתרת מההדפסה. לחיצה תחזיר אותה");
  paintEye(pBrandEye, P.brandOn, "הלוגו יוצג בתחתית הפתק. לחיצה תסתיר אותו", "הלוגו מוסתר מהפתקים. לחיצה תחזיר אותו");
}
function toggleEye(which) {
  if (which === "sig") { P.sigOn = !P.sigOn; try { localStorage.setItem("p_sig_on", JSON.stringify(P.sigOn)); } catch {} }
  else if (which === "brand") { P.brandOn = !P.brandOn; try { localStorage.setItem("p_brand_on", JSON.stringify(P.brandOn)); } catch {} }
  else { P.tagOn = !P.tagOn; try { localStorage.setItem("p_tag_on", JSON.stringify(P.tagOn)); } catch {} }
  syncEyes(); syncAdvState();
  if (!$("#print").hidden) renderSheets();
}
if (pSigEye) pSigEye.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); toggleEye("sig"); });
if (pTagEye) pTagEye.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); toggleEye("tag"); });
if (pBrandEye) pBrandEye.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); toggleEye("brand"); });
syncEyes();
function syncPrintFrame() {
  document.querySelectorAll("#pFrames [data-frame]").forEach((b) => {
    const selected = b.dataset.frame === P.frame;
    b.classList.toggle("on", selected);
    b.setAttribute("aria-pressed", String(selected));
  });
}
function showPrint(id) {
  const c = all.find((x) => x.id === id);
  if (!c) { toast("לא נמצא"); if (history.length > 1) history.back(); else location.hash = "#/"; return; }
  P.id = id; P.page = 0; P.density = "regular"; if ($("#pDensity")) $("#pDensity").value = P.density; syncPrintDensity(); P.editing = false; P.segsOpen = false; P.iconKeys = I.iconCycle(c); P.iconPos = 0;
  P.qty = lsGet("p_qty", null) ?? (S.profile?.groupSize > 0 ? S.profile.groupSize : 24);
  P.mem = c.section === MEM;
  P.gradient = lsGet("p_gradient:" + (P.mem ? "mem" : "art"), P.mem);
  P.photo = null; P.art = null; try { if (P.mem) P.photo = localStorage.getItem(memKey(id)) || null; else P.art = localStorage.getItem(artKey(id)) || null; } catch {}
  $("#pPhoto").hidden = false; $("#pPhoto").title = $("#pPhoto").ariaLabel = P.mem ? "תמונת נופל" : "איור אישי"; $("#pPhotoDel").hidden = !(P.mem ? P.photo : P.art);
  P.segs = c.text.split(/\n+/).map((s) => s.trim()).filter(Boolean).map((t) => ({ t, on: true }));
  $("#home").hidden = true; $("#feed").hidden = true; $("#print").hidden = false;
  $("#title").textContent = c.title || c.category; $("#title").hidden = false; $("#title").removeAttribute("aria-label"); $("#logo").hidden = true; $("#backBtn").hidden = false;
  syncPrintFrame();
  renderSegs(); renderSheets(); if (!P.art) firstFitting(); window.scrollTo(0, 0);
}
function renderSegs() {
  if (P.editing) {
    $("#pSegs").innerHTML = `<textarea id="pText" rows="7" aria-label="עריכת טקסט">${esc(P.segs.filter((s) => s.on).map((s) => s.t).join("\n"))}</textarea>`;
    $("#pEdit").innerHTML = IC.check; $("#pEdit").setAttribute("aria-label", "סיום עריכה"); $("#pEdit").title = "סיום עריכה";
  } else {
    const COLLAPSE = printMobile.matches ? 4 : 6, many = P.segs.length > COLLAPSE, vis = many && !P.segsOpen ? P.segs.slice(0, COLLAPSE) : P.segs;
    $("#pSegs").innerHTML = vis.map((s, i) => `<div class="seg${s.on ? "" : " off"}" data-seg="${i}" role="button" tabindex="0">${esc(s.t)}</div>`).join("")
      + (many ? `<button type="button" class="segmore" data-segmore aria-expanded="${P.segsOpen}">${P.segsOpen
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg><span>פחות</span>`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg><span>עוד ${P.segs.length - COLLAPSE}</span>`}</button>` : "")
      + `<div class="hint">לחיצה על קטע מוציאה אותו מההדפסה</div>`;
    $("#pEdit").innerHTML = IC.pencil; $("#pEdit").setAttribute("aria-label", "עריכה"); $("#pEdit").title = "עריכה";
  }
}
const VSCENES = { candle: '<svg viewBox="20 118 150 392" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M35 505 h120"/><path d="M70 505 V225 h50 V505"/><ellipse cx="95" cy="225" rx="25" ry="9"/><path d="M95 225 v-14"/><path d="M95 211 C112 193 112 170 95 148 C78 170 78 193 95 211 Z"/><path d="M48 143 v14 M41 150 h14 M142 123 v14 M135 130 h14"/><path d="M70 270 c-7 12 -7 26 0 36 M120 335 c7 12 7 26 0 36"/></svg>' };
function artVisible() {
  const nt = document.querySelector("#sheets .sheet.cur .note:not(.blank)");
  return !!(nt && !nt.classList.contains("noart") && nt.querySelector(".art"));
}
function firstFitting() {
  const total = P.iconKeys.length + 1;
  for (let i = 0; i < total; i++) {
    if (P.iconPos === P.iconKeys.length || artVisible()) return;
    P.iconPos = (P.iconPos + 1) % total;
    renderSheets();
  }
}
const P_FS = 11, P_GAP = 4, P_AVAIL = 260, P_MM = 96 / 25.4;
const hasSceneArt = () => P.density !== "text" && !P.art && !P.photo && P.iconPos < P.iconKeys.length;
// ---- garland frame: SVG overlay generated per note (deterministic mm geometry) ----
const GL_D2R = Math.PI / 180;
const glN = (x) => Math.round(x * 1000) / 1000;
function glLeafPath(L, W, rib = true) {
  return `M0 0 C${glN(L * 0.26)} ${glN(-W)} ${glN(L * 0.70)} ${glN(-W * 0.90)} ${glN(L)} 0 C${glN(L * 0.70)} ${glN(W * 0.90)} ${glN(L * 0.26)} ${glN(W)} 0 0 Z`
    + (rib ? ` M${glN(L * 0.16)} 0 L${glN(L * 0.84)} 0` : '');
}
function glLeafOpen(L, W) {
  return `M0 0 C${glN(L * 0.30)} ${glN(-W * 0.55)} ${glN(L * 0.72)} ${glN(-W * 0.80)} ${glN(L)} ${glN(-W * 0.30)}`
    + ` M0 0 C${glN(L * 0.30)} ${glN(W * 0.55)} ${glN(L * 0.72)} ${glN(W * 0.80)} ${glN(L)} ${glN(W * 0.30)}`;
}
function garlandMarkup(w, h, o = {}) {
  const M = o.margin ?? 3.7, A = o.amp ?? 0.68, P = o.period ?? 8.8, R = o.radius ?? 3.2;
  const LL = o.leafL ?? 2.0, LW = o.leafW ?? 0.72, SW = o.stroke ?? 0.115, SP = o.splay ?? 73;
  const R2 = Math.min(R, Math.min(w, h) / 2 - 0.2);
  const x0 = M, y0 = M, x1 = w - M, y1 = h - M;
  const parts = [];
  const edge = (ax, ay, bx, by) => {
    const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len, nx = -uy, ny = ux;
    const n = Math.max(2, Math.round(len / 0.35));
    let d = "";
    for (let i = 0; i <= n; i++) {
      const s = (i / n) * len, off = A * Math.sin(2 * Math.PI * s / P);
      d += (i ? " L" : "M") + glN(ax + ux * s + nx * off) + " " + glN(ay + uy * s + ny * off);
    }
    return { d, len, ux, uy, nx, ny, ax, ay };
  };
  const arcs = [
    { cx: x0 + R2, cy: y0 + R2, a0: 180, a1: 270 },
    { cx: x1 - R2, cy: y0 + R2, a0: 270, a1: 360 },
    { cx: x1 - R2, cy: y1 - R2, a0: 0, a1: 90 },
    { cx: x0 + R2, cy: y1 - R2, a0: 90, a1: 180 }
  ];
  const arcD = arcs.map((a) => {
    const pts = [];
    for (let i = 0; i <= 18; i++) { const t = (a.a0 + (a.a1 - a.a0) * i / 18) * GL_D2R; pts.push([a.cx + R2 * Math.cos(t), a.cy + R2 * Math.sin(t)]); }
    return "M" + pts.map((p) => glN(p[0]) + " " + glN(p[1])).join(" L");
  });
  const edges = [
    edge(x0 + R2, y0, x1 - R2, y0),
    edge(x1, y0 + R2, x1, y1 - R2),
    edge(x1 - R2, y1, x0 + R2, y1),
    edge(x0, y1 - R2, x0, y0 + R2)
  ];
  parts.push(`<path d="${arcD.join(" ")} ${edges.map((e) => e.d).join(" ")}" stroke-width="${SW}" fill="none"/>`);
  // nothing may be clipped: every leaf tip must sit inside the note's rounded box
  const RPAD = 0.7;                       // keep leaf tips this far inside the note's clipped box
  const RN = 2.0;                         // .note border-radius (2mm) is what actually clips
  const inside = (x, y) => {
    if (x < RPAD || y < RPAD || x > w - RPAD || y > h - RPAD) return false;
    const cx = Math.min(Math.max(x, RN), w - RN), cy = Math.min(Math.max(y, RN), h - RN);
    return Math.hypot(x - cx, y - cy) <= RN - RPAD * 0.35;
  };
  const fitLeaf = (x, y, ang, L, W) => {
    for (let i = 0; i < 12; i++) {
      const tx = x + L * Math.cos(ang * GL_D2R), ty = y + L * Math.sin(ang * GL_D2R);
      if (inside(tx, ty) && inside(tx, ty)) return L;
      L *= 0.9;
    }
    return 0;
  };
  edges.forEach((e) => {
    const k = Math.max(1, Math.round(e.len / (o.step ?? 5.2)));
    for (let i = 0; i < k; i++) {
      const s = (i + 0.5) * e.len / k;
      const off = A * Math.sin(2 * Math.PI * s / P);
      const X = e.ax + e.ux * s + e.nx * off, Y = e.ay + e.uy * s + e.ny * off;
      const ang = Math.atan2(e.uy, e.ux) / GL_D2R;
      const a1 = ang - SP, L1 = fitLeaf(X, Y, a1, LL, LW);
      if (L1 > LL * 0.5) parts.push(`<g transform="translate(${glN(X)} ${glN(Y)}) rotate(${glN(a1)})"><path d="${glLeafPath(L1, LW)}" stroke-width="${SW}" fill="none"/></g>`);
      const a2 = ang + SP * 0.9, L2 = fitLeaf(X, Y, a2, LL * 0.72, LW * 0.62);
      if (L2 > LL * 0.3) parts.push(`<g transform="translate(${glN(X)} ${glN(Y)}) rotate(${glN(a2)})"><path d="${glLeafPath(L2, LW * 0.62, false)}" stroke-width="${glN(SW * 0.85)}" fill="none"/></g>`);
    }
  });
  arcs.forEach((a) => {
    const mid = (a.a0 + a.a1) / 2;
    const X = a.cx + R2 * Math.cos(mid * GL_D2R), Y = a.cy + R2 * Math.sin(mid * GL_D2R);
    const a1 = mid - 48, L1 = fitLeaf(X, Y, a1, LL * 0.95, LW);
    if (L1 > LL * 0.45) parts.push(`<g transform="translate(${glN(X)} ${glN(Y)}) rotate(${glN(a1)})"><path d="${glLeafPath(L1, LW)}" stroke-width="${SW}" fill="none"/></g>`);
    const a2 = mid + 55, L2 = fitLeaf(X, Y, a2, LL * 0.74, LW * 0.62);
    if (L2 > LL * 0.3) parts.push(`<g transform="translate(${glN(X)} ${glN(Y)}) rotate(${glN(a2)})"><path d="${glLeafPath(L2, LW * 0.62, false)}" stroke-width="${glN(SW * 0.85)}" fill="none"/></g>`);
  });
  return { viewBox: `0 0 ${glN(w)} ${glN(h)}`, body: parts.join("") };
}
function paintGarland(note) {
  const svg = note.querySelector("svg.gl");
  if (!svg) return;
  const w = note.offsetWidth * 25.4 / 96, h = note.offsetHeight * 25.4 / 96;
  if (!(w > 4 && h > 4)) return;
  const k = Math.max(0.8, Math.min(1.0, Math.min(w, h) / 52));
  const m = garlandMarkup(w, h, { margin: 3.7 * k, amp: 0.68 * k, period: 8.8 * k, radius: 3.2 * k, leafL: 2.0 * k, leafW: 0.72 * k, stroke: 0.115 * Math.max(k, 0.9), splay: 73, step: 4.3 * k });
  if (svg.dataset.vb === m.viewBox) return;
  svg.setAttribute("viewBox", m.viewBox);
  svg.innerHTML = m.body;
  svg.dataset.vb = m.viewBox;
}
function paintThumb() {
  const box = document.querySelector(".frame .fdemo.d3");
  if (!box) return;
  const w = (box.offsetWidth || 100) * 25.4 / 96, h = (box.offsetHeight || 44) * 25.4 / 96;
  if (!(w > 3 && h > 3)) return;
  const k = Math.max(0.9, Math.min(w, h) / 26);
  const m = garlandMarkup(w, h, { margin: 1.5 * k, amp: 0.3 * k, period: 6.4 * k, radius: 1.6 * k, leafL: 1.35 * k, leafW: 0.5 * k, stroke: 0.075, splay: 73, step: 3.2 * k });
  const cur = box.querySelector("svg");
  if (cur && cur.dataset.vb === m.viewBox) return;
  box.innerHTML = `<svg viewBox="${m.viewBox}" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="#111" stroke-linecap="round" stroke-linejoin="round" style="display:block;width:100%;height:100%" data-vb="${m.viewBox}">${m.body}</svg>`;
}
function hydrateGarland() {
  const sh = $("#sheets");
  if (!sh) return;
  const notes = Array.from(sh.querySelectorAll(".note.f-garland"));
  // pages other than the current one are display:none, so they measure 0; open them for measuring only
  const hidden = notes.some((n) => !n.offsetWidth);
  if (hidden) sh.classList.add("measuring");
  notes.forEach((n) => {
    paintGarland(n);
    if (!n._glRO) {
      n._glRO = new ResizeObserver(() => paintGarland(n));
      n._glRO.observe(n);
    }
  });
  if (hidden) sh.classList.remove("measuring");
}
if (typeof window !== "undefined") {
  window.addEventListener("beforeprint", () => hydrateGarland());
  const mqPrint = window.matchMedia && window.matchMedia("print");
  if (mqPrint) {
    const onPrint = () => { if (mqPrint.matches) hydrateGarland(); };
    if (mqPrint.addEventListener) mqPrint.addEventListener("change", onPrint);
    else if (mqPrint.addListener) mqPrint.addListener(onPrint);
  }
}
function cardHTML(body, h, j, long = false) {
  const showArt = P.density !== "text";
  const art = !showArt ? "" : P.art ? `<div class="art pa" style="background-image:url('${P.art}')"></div>` : P.iconPos < P.iconKeys.length ? `<div class="art">${I.SCENES[P.iconKeys[P.iconPos]]}</div>` : "";
  const ph = showArt && P.photo ? `<div class="ph" style="background-image:url('${P.photo}')"></div>` : "";
  const sig = P.sigOn ? String(P.sig || "").trim() : "", tag = P.tagOn ? tagOut(P.tag) : "";
  const brand = P.brandOn ? `<span class="brand">צ'ופרון</span>` : "";
  const foot = sig || tag ? `<span class="foot${sig.length + tag.length > 30 ? " foot-sm" : ""}">${sig ? `<span class="sig">${esc(sig)}</span>` : ""}${brand}${tag ? `<span class="tag">${esc(tag)}</span>` : ""}</span>` : brand;
  return `<div class="note f-${P.frame}${long ? " print-long" : ""}${showArt && P.photo ? " hasph" : ""}${showArt && P.art ? " sidart pers" : ""}${hasSceneArt() ? " scn" : ""}"${j === undefined ? "" : ` data-j="${j}"`} style="height:${h}mm;font-size:${P_FS}pt">${P.frame === "garland" ? '<svg class="gl" aria-hidden="true" fill="none" stroke="#111" stroke-linecap="round" stroke-linejoin="round"></svg>' : ""}${ph}${art}<span class="ntx">${body}</span>${foot}</div>`;
}
function measureCardH(body, cols, long = false) {
  const sh = $("#sheets");
  sh.classList.add("measuring");
  const probe = document.createElement("div");
  probe.className = "sheet cur";
  probe.innerHTML = `<div class="notes" style="grid-template-columns:repeat(${cols},1fr)">${cardHTML(body, "auto", undefined, long)}</div>`;
  sh.appendChild(probe);
  const mm = probe.querySelector(".note").offsetHeight / P_MM;
  probe.remove();
  sh.classList.remove("measuring");
  return mm;
}
function renderSheets() {
  const showSheetHint = !P.art && P.density !== "text";
  $("#sheets").dataset.density = P.density;
  $("#sheets").classList.toggle("with-gradient", P.gradient);
  if ($("#pGradientWrap")) $("#pGradientWrap").hidden = P.density === "text" || !(P.art || P.photo);
  if ($("#pGradient")) $("#pGradient").checked = P.gradient;
  const text = P.segs.filter((s) => s.on).map((s) => s.t).join("\n");
  if (!text) { $("#sheets").innerHTML = ""; $("#pMeta").textContent = ""; $("#pPage").textContent = ""; $("#pScaler").style.height = "120px"; return; }
  const lines = text.split("\n");
  const longPrint = (xs) => xs.join(" ").length > 120 || xs.length > 4;
  const chunks = [];
  if (measureCardH(lines.map(esc).join("<br>"), 1, longPrint(lines)) <= P_AVAIL) chunks.push(lines);
  else {
    let cur = [];
    for (const ln of lines) {
      cur.push(ln);
      if (measureCardH(cur.map(esc).join("<br>"), 1, longPrint(cur)) > P_AVAIL && cur.length > 1) { cur.pop(); chunks.push(cur); cur = [ln]; }
    }
    if (cur.length) chunks.push(cur);
  }
  const jobs = chunks.map((ch) => {
    const body = ch.map(esc).join("<br>"), long = longPrint(ch);
    const cand = [];
    for (const c of (P.density === "regular" ? [1, 2] : [1, 2, 3])) { const h = measureCardH(body, c, long) + (hasSceneArt() ? 4 : 0); if (h <= P_AVAIL) cand.push({ c, h, per: c * Math.max(1, Math.floor((P_AVAIL + P_GAP) / (h + P_GAP))) }); }
    if (!cand.length) cand.push({ c: 1, h: P_AVAIL, per: 1 });
    cand.sort((a, b) => b.per - a.per || b.c - a.c);
    return { body, long, c: cand[0].c, h: cand[0].h, per: cand[0].per };
  });
  const pages = jobs.reduce((s, j) => s + Math.max(1, Math.ceil(P.qty / j.per)), 0);
  P.page = Math.min(Math.max(0, P.page), pages - 1);
  $("#pMeta").textContent = jobs.length === 1 ? `${jobs[0].per} בעמוד · ${pages} ${pages > 1 ? "עמודים" : "עמוד"}` : `${pages} ${pages > 1 ? "עמודים" : "עמוד"}`;
  syncQtyDisplay();
  const cutGuides = (job, count) => {
    const cols = job.c, rows = Math.ceil(count / cols), used = Math.min(cols, count);
    const length = rows * job.h + (rows - 1) * P_GAP;
    let guides = "";
    for (let x = 1; x < used; x++) {
      const p = 100 * x / cols, q = P_GAP * (x / cols - 0.5);
      guides += `<span class="cut-v" aria-hidden="true" style="inset-inline-start:calc(${p}% + ${q}mm);height:${length.toFixed(2)}mm"></span>`;
    }
    for (let y = 1; y < rows; y++) {
      const t = y * (job.h + P_GAP) - P_GAP / 2;
      guides += `<span class="cut-h" aria-hidden="true" style="top:${t.toFixed(2)}mm"></span>`;
    }
    return guides;
  };
  const buildHTML = () => {
    let h = "", pi = 0;
    for (let ji = 0; ji < jobs.length; ji++) {
      const job = jobs[ji];
      const pagesJ = Math.max(1, Math.ceil(P.qty / job.per));
      for (let p = 0; p < pagesJ; p++) {
        h += `<div class="sheet${pi === P.page ? " cur" : ""}${showSheetHint ? " with-sheet-hint" : ""}">${showSheetHint ? `<p class="sheet-inline-hint"><strong>לחיצה על פתק</strong> מחליפה או מסירה את האיור</p>` : ""}<div class="notes" style="grid-template-columns:repeat(${job.c},1fr)">`;
        for (let i = 0; i < job.per; i++) h += p * job.per + i < P.qty ? cardHTML(job.body, job.h.toFixed(2), ji, job.long) : `<div class="note blank" style="height:${job.h.toFixed(2)}mm"></div>`;
        h += cutGuides(job, Math.min(job.per, P.qty - p * job.per)) + `</div></div>`;
        pi++;
      }
    }
    return h;
  };
  $("#sheets").innerHTML = buildHTML();
  // growth guard: if a card still overflows on the real device, grow it (and repack to fewer cards) instead of clipping; text never shrinks
  const sh2 = $("#sheets");
  sh2.classList.add("measuring");
  for (let iter = 0; iter < 3; iter++) {
    let grew = false;
    for (let ji = 0; ji < jobs.length; ji++) {
      const job = jobs[ji];
      let worst = 0;
      sh2.querySelectorAll(`.note[data-j="${ji}"]`).forEach((n) => {
        const nx = n.querySelector(".ntx");
        worst = Math.max(worst, nx.scrollHeight - nx.clientHeight, n.scrollHeight - n.clientHeight);
      });
      if (worst > 1) { job.h += worst / P_MM + 2; job.per = job.c * Math.max(1, Math.floor((P_AVAIL + P_GAP) / (job.h + P_GAP))); grew = true; }
    }
    if (!grew) break;
    $("#sheets").innerHTML = buildHTML();
  }
  sh2.classList.remove("measuring");
  hydrateGarland();
  paintThumb();
  const pagesG = jobs.reduce((s, j) => s + Math.max(1, Math.ceil(P.qty / j.per)), 0);
  P.page = Math.min(Math.max(0, P.page), pagesG - 1);
  $("#pMeta").textContent = jobs.length === 1 ? `${jobs[0].per} בעמוד · ${pagesG} ${pagesG > 1 ? "עמודים" : "עמוד"}` : `${pagesG} ${pagesG > 1 ? "עמודים" : "עמוד"}`;
  $("#pPage").textContent = `${P.page + 1}/${pagesG}`;
  fitScale();
}
function fitScale() {
  const sc = $("#pScaler"), sh = sc.querySelector(".sheet.cur");
  if (!sh) return;
  const s = Math.min(1, sc.clientWidth / sh.offsetWidth);
  $("#sheets").style.transform = `scale(${s})`;
  sc.style.height = sh.offsetHeight * s + 24 + "px";
}
const printMobile = matchMedia("(max-width: 860px)");
const printPanels = [...document.querySelectorAll(".fold-panel")];
const advPanel = $("#pAdvPanel");
let advPanelInit = false;
function adaptPrintPanels() {
  printPanels.forEach((panel, i) => {
    if (panel === advPanel) { if (!advPanelInit) { panel.open = false; advPanelInit = true; } panel.querySelector("summary").tabIndex = 0; return; }
    panel.open = !printMobile.matches || i === 0;
    panel.querySelector("summary").tabIndex = printMobile.matches ? 0 : -1;
  });
}
adaptPrintPanels();
printMobile.addEventListener("change", () => {
  adaptPrintPanels();
  if (!$("#print").hidden && !P.editing) renderSegs();
});
printPanels.forEach(panel => {
  panel.querySelector("summary").addEventListener("click", e => { if (!printMobile.matches && panel !== advPanel) e.preventDefault(); });
});
const printDensity = $("#pDensity"), printDensityButton = $("#pDensityButton"), printDensityMenu = $("#pDensityMenu");
function syncPrintDensity() {
  if (!printDensityButton) return;
  $("#pDensityValue").textContent = printDensity.selectedOptions[0]?.textContent || "";
  printDensityMenu.querySelectorAll("button").forEach((b) => {
    const on = b.dataset.density === printDensity.value;
    b.classList.toggle("on", on);
    b.setAttribute("aria-checked", on);
  });
}
printDensity?.addEventListener("change", () => {
  P.density = printDensity.value; P.page = 0; syncPrintDensity(); renderSheets();
});
if (printDensityButton) {
  const opts = [...printDensity.options].map((o) => {
    const b = document.createElement("button");
    b.type = "button"; b.tabIndex = -1; b.className = "ddo";
    b.setAttribute("role", "menuitemradio"); b.dataset.density = o.value; b.textContent = o.textContent;
    b.addEventListener("click", () => {
      printDensity.value = b.dataset.density;
      printDensity.dispatchEvent(new Event("change"));
      close(true);
    });
    return b;
  });
  const root = printDensityButton.parentElement;
  const close = (focus = false) => {
    printDensityMenu.hidden = true; printDensityButton.setAttribute("aria-expanded", "false");
    if (focus) printDensityButton.focus();
  };
  const open = (i) => {
    printDensityMenu.hidden = false;
    const rect = printDensityButton.getBoundingClientRect(), height = printDensityMenu.offsetHeight + 8;
    printDensityMenu.classList.toggle("up", innerHeight - rect.bottom < height && rect.top >= height);
    printDensityButton.setAttribute("aria-expanded", "true");
    opts[i]?.focus({preventScroll:true});
  };
  printDensityMenu.replaceChildren(...opts);
  printDensity.hidden = true; printDensityButton.hidden = false;
  $("#pDensityLabel").htmlFor = printDensityButton.id;
  syncPrintDensity();
  printDensityButton.addEventListener("click", () => {
    if (!printDensityMenu.hidden) close(true);
    else open(Math.max(0, opts.findIndex((b) => b.dataset.density === printDensity.value)));
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !printDensityMenu.hidden) { e.preventDefault(); close(true); return; }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const i = opts.indexOf(document.activeElement), last = opts.length - 1;
    const next = e.key === "Home" ? 0 : e.key === "End" ? last : e.key === "ArrowDown" ? (i + 1) % opts.length : i < 1 ? last : i - 1;
    if (printDensityMenu.hidden) open(next); else opts[next]?.focus({preventScroll:true});
  });
  root.addEventListener("focusout", (e) => { if (!root.contains(e.relatedTarget)) close(); });
  document.addEventListener("pointerdown", (e) => { if (!root.contains(e.target)) close(); });
  window.addEventListener("hashchange", () => close());
}
$("#pGradient")?.addEventListener("change", (e) => {
  P.gradient = e.target.checked;
  try { localStorage.setItem("p_gradient:" + (P.mem ? "mem" : "art"), JSON.stringify(P.gradient)); } catch {}
  renderSheets();
});
$("#pGo").onclick = () => window.print();
$("#pPhoto").onclick = () => $("#pPhotoFile").click();
$("#pPhotoDel").onclick = () => { if (P.mem) { P.photo = null; try { localStorage.removeItem(memKey(P.id)); } catch {} } else { P.art = null; try { localStorage.removeItem(artKey(P.id)); } catch {} P.iconPos = 0; } $("#pPhotoDel").hidden = true; renderSheets(); firstFitting(); };
$("#pPhotoFile").onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f) return;
  try {
    const bmp = await createImageBitmap(f);
    const cw = P.mem ? 450 : 360, ch = P.mem ? 600 : 480, cv = document.createElement("canvas");
    cv.width = cw; cv.height = ch;
    const cx = cv.getContext("2d");
    const sc = Math.max(cw / bmp.width, ch / bmp.height);
    const w = bmp.width * sc, h2 = bmp.height * sc;
    cx.drawImage(bmp, (cw - w) / 2, (ch - h2) / 2, w, h2);
    const du = cv.toDataURL("image/jpeg", 0.85);
    if (P.mem) P.photo = du; else P.art = du;
    try { localStorage.setItem(P.mem ? memKey(P.id) : artKey(P.id), du); } catch { toast("התמונה תימחק ברענון הדף"); }
    $("#pPhotoDel").hidden = false;
    renderSheets();
  } catch { toast("לא ניתן לטעון תמונה"); }
};
$("#pEdit").onclick = () => {
  P.editing = !P.editing;
  if (!P.editing) { const v = $("#pText").value; P.segs = v.split(/\n+/).map((s) => s.trim()).filter(Boolean).map((t) => ({ t, on: true })); }
  renderSegs(); renderSheets();
};
let qtyPop = null, qtyHold = null;
const qtyInput = $("#pQtyInput");
const placeQtyPop = () => {
  const v = $(".qty-value") || $("#pN"), row = v.closest(".qty");
  qtyPop.style.left = (v.offsetLeft + v.offsetWidth / 2) + "px";
  qtyPop.style.bottom = (row.clientHeight - v.offsetTop + 8) + "px";
};
function syncQtyDisplay() {
  $("#pN").textContent = P.qty;
  if (qtyInput && qtyInput.value !== String(P.qty)) qtyInput.value = P.qty;
  if (qtyPop) { qtyPop.textContent = P.qty; qtyPop.classList.toggle("sm", String(P.qty).length >= 3); placeQtyPop(); }
}
function saveQty() { try { localStorage.setItem("p_qty", P.qty); } catch {} }
function setQty(n) {
  P.qty = Number.isFinite(n) ? Math.max(1, Math.min(999, Math.round(n))) : P.qty;
  syncQtyDisplay();
}
function commitQtyInput() {
  const before = P.qty;
  setQty(qtyInput.valueAsNumber);
  if (before !== P.qty) { saveQty(); renderSheets(); }
}
qtyInput?.addEventListener("change", commitQtyInput);
qtyInput?.addEventListener("blur", commitQtyInput);
qtyInput?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); commitQtyInput(); qtyInput.blur(); }
  if (e.key === "Escape") { syncQtyDisplay(); qtyInput.blur(); }
});
function stopQtyHold(pointerId, refresh = true) {
  const h = qtyHold;
  if (!h || (pointerId !== undefined && pointerId !== h.id)) return;
  qtyHold = null; clearTimeout(h.timer); clearInterval(h.repeat);
  if (h.el.hasPointerCapture(h.id)) h.el.releasePointerCapture(h.id);
  if (qtyPop) { qtyPop.remove(); qtyPop = null; }
  if (h.before !== P.qty) { saveQty(); if (refresh && route.t === "print") renderSheets(); }
}
function holdQty(id, delta) {
  const b = $(id);
  b.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !e.isPrimary || qtyHold) return;
    if (qtyInput && document.activeElement === qtyInput) commitQtyInput();
    const h = qtyHold = { id: e.pointerId, el: b, before: P.qty };
    try { b.setPointerCapture(h.id); } catch {}
    qtyPop = document.createElement("span"); qtyPop.className = "qty-pop";
    qtyPop.setAttribute("aria-hidden", "true"); b.closest(".qty").appendChild(qtyPop);
    setQty(P.qty + delta);
    h.timer = setTimeout(() => {
      if (qtyHold !== h) return;
      setQty(P.qty + delta);
      h.repeat = setInterval(() => setQty(P.qty + delta), 90);
    }, 350);
  });
  b.addEventListener("lostpointercapture", (e) => stopQtyHold(e.pointerId));
  b.addEventListener("click", (e) => {
    if (e.detail !== 0) return;
    setQty(P.qty + delta); saveQty(); renderSheets();
  });
  b.addEventListener("contextmenu", (e) => e.preventDefault());
}
for (const event of ["pointerup", "pointercancel"]) window.addEventListener(event, (e) => stopQtyHold(e.pointerId));
window.addEventListener("blur", () => stopQtyHold());
window.addEventListener("hashchange", () => stopQtyHold(undefined, false));
holdQty("#pMinus", -1); holdQty("#pPlus", 1);
$("#pPrev").onclick = () => { P.page--; renderSheets(); };
$("#pNext").onclick = () => { P.page++; renderSheets(); };
$("#pFrames").addEventListener("click", (e) => {
  const b = e.target.closest("[data-frame]"); if (!b) return;
  P.frame = b.dataset.frame; try { localStorage.setItem("p_frame", JSON.stringify(P.frame)); } catch {}
  syncPrintFrame();
  renderSheets();
  hydrateGarland();
});
$("#pSegs").addEventListener("click", (e) => {
  if (e.target.closest("[data-segmore]")) { P.segsOpen = !P.segsOpen; renderSegs(); return; }
  const s = e.target.closest("[data-seg]"); if (!s) return;
  const i = +s.dataset.seg; P.segs[i].on = !P.segs[i].on; renderSegs(); renderSheets();
});
$("#sheets").addEventListener("click", (e) => {
  if (!e.target.closest(".note")) return;
  if (P.art) return;
  P.iconPos = (P.iconPos + 1) % (P.iconKeys.length + 1);
  renderSheets(); firstFitting();
});
window.addEventListener("resize", () => { if (route.t === "print") fitScale(); });


// ---- notifications bell: approvals + level-up (level-up detected locally) ----
let notifs = [];
const lvlKey = () => "lvl:" + (S.user ? S.user.uid : "anon");
const localNotifs = () => { try { return JSON.parse(localStorage.getItem("lnotifs:" + (S.user?.uid || "anon")) || "[]"); } catch { return []; } };
function paintBell() {
  const btn = $("#notifBtn"); if (btn) btn.hidden = !S.user;
  const unread = notifs.filter((n) => !n.read).length;
  const b = $("#notifBadge"); if (b) { b.hidden = !unread; b.textContent = unread > 9 ? "9+" : unread; }
  const dot = $("#menuDot"); if (dot) dot.hidden = !unread;
}
async function loadNotifs() {
  if (!S.user) { notifs = []; paintBell(); return; }
  const remote = await S.listNotifications().catch(() => []);
  notifs = [...remote, ...localNotifs()].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  paintBell();
}
function checkLevelUp(total) {
  if (!S.user) return;
  const lvl = levelOf(total);
  let prev = null; try { prev = localStorage.getItem(lvlKey()); } catch {}
  if (lvl && prev !== lvl) {
    if (prev) { // עליית דרגה אמיתית, לא כניסה ראשונה
      const a = localNotifs();
      a.push({ id: "lvl" + Date.now(), type: "level", text: "עלית לדרגת " + lvl, link: "#/me", read: false, createdAt: Date.now(), local: true });
      try { localStorage.setItem("lnotifs:" + S.user.uid, JSON.stringify(a.slice(-50))); } catch {}
      loadNotifs();
    }
    try { localStorage.setItem(lvlKey(), lvl); } catch {}
  }
}
async function renderNotifs() {
  if (!S.user) { if (S.ready) location.hash = "#/"; return; }
  await loadNotifs();
  if (route.t !== "notifications") return;
  document.querySelectorAll("#feed .mehead,#feed .pdtoggle,#feed .panel2,#feed .points,#feed .rel").forEach((x) => x.remove());
  $("#print").hidden = true; $("#home").hidden = true; $("#feed").hidden = false;
  $("#title").textContent = "התראות"; $("#title").hidden = false; $("#logo").hidden = true; $("#backBtn").hidden = false;
  $("#subs").innerHTML = ""; $("#count").textContent = ""; $("#empty").hidden = true;
  $("#randomBtn").hidden = true; $("#meOut").hidden = true;
  $("#grid").classList.add("one");
  $("#grid").innerHTML = notifs.length
    ? `<div class="ntflist">${notifs.slice(0, 30).map((n) =>
      `<a class="ntf${n.read ? "" : " unread"}" href="${esc(n.link || "#/")}"><span>${esc(n.text)}${n.body ? `<small>${esc(n.body)}</small>` : ""}</span><time>${new Date(n.createdAt || Date.now()).toLocaleDateString("he-IL")}</time></a>`).join("")}</div>`
    : `<div class="ntfempty2"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 9a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M10 20a2 2 0 0 0 4 0"/></svg><b>אין התראות</b><span>כשצ'ופר, תיקון או תמונה שלך יאושרו, זה יופיע כאן.</span></div>`;
  window.scrollTo(0, 0);
  const unread = notifs.filter((n) => !n.read);
  if (unread.length) {
    S.markNotificationsRead(unread.filter((n) => !n.local).map((n) => n.id)).catch(() => {});
    const a = localNotifs(); a.forEach((n) => { n.read = true; });
    try { localStorage.setItem("lnotifs:" + S.user.uid, JSON.stringify(a)); } catch {}
    notifs.forEach((n) => { n.read = true; }); paintBell();
  }
}
// בקשת אישור מיילים מערכתיים בכניסה ראשונה
let consentAsked = false;
async function maybeAskEmailConsent(u) {
  if (!u || consentAsked) return; consentAsked = true;
  const cur = await S.getEmailConsent().catch(() => null);
  if (cur !== null && cur !== undefined) return;
  const dlg = $("#consentDlg"); if (!dlg || dlg.open) return;
  dlg.showModal();
  $("#consentYes").onclick = async () => { await S.setEmailConsent(true).catch(() => {}); dlg.close(); toast("תודה, נשמר"); };
  $("#consentNo").onclick = async () => { await S.setEmailConsent(false).catch(() => {}); dlg.close(); };
}
let modUid = null;
S.onUser(u => {
  if (u?.uid !== modUid || !S.mayModerate()) { modUid = u?.uid; setModMode(false); }
  $("#modToggle").hidden = !S.mayModerate();
  $("#usersLink").hidden = !S.isAdmin();
  const link = $("#adminLink"), onlyStats = S.maySeeStats() && !S.mayModerate();
  link.hidden = !S.mayModerate() && !S.maySeeStats();
  link.href = onlyStats ? "admin.html#/stats" : "admin.html";
  const label = onlyStats ? "נתונים" : "ניהול";
  link.title = label; link.setAttribute("aria-label", label);
  const text = link.querySelector("span"); if (text) text.textContent = label;
  else if (link.lastChild?.nodeType === Node.TEXT_NODE) link.lastChild.textContent = label;
});
S.onUser((u) => { maybeAskEmailConsent(u); });
S.onUser((u) => { $("#loginBar").hidden = !!u || !S.ready; $("#authBtn").innerHTML = u ? IC.logout : IC.login; $("#authBtn").setAttribute("aria-label", u ? "יציאה" : "התחברות"); $("#authBtn").title = u ? (u.name || u.email) : ""; $("#meBtn").hidden = !u; paint(); loadNotifs(); if (!u && S.ready && route.t === "me") location.hash = "#/"; else if (u && route.t === "me") renderMe(); });
S.onUser(() => { if (P.id && !document.getElementById("print").hidden) { try { if (P.mem) P.photo = localStorage.getItem(memKey(P.id)) || null; else P.art = localStorage.getItem(artKey(P.id)) || null; } catch {} $("#pPhotoDel").hidden = !(P.mem ? P.photo : P.art); renderSheets(); } });
$("#meOut").onclick = () => { S.signOut(); location.hash = "#/"; };
async function authAction() { try { S.user ? await S.signOut() : await S.signIn(); } catch (e) { if (!["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(e.code)) toast("לא הצלחתי להתחבר, נסו שוב" + (e.code ? " (" + e.code.replace("auth/", "") + ")" : "")); } }
$("#authBtn").onclick = authAction;
$("#loginBarBtn").onclick = authAction;
let secDD = null, catDD = null;
function wireDD(id, onChange) {
  const root = $(id), btn = root.querySelector(".ddb"), lab = root.querySelector(".ddv"), list = root.querySelector(".ddl"), inp = root.querySelector("input");
  btn.onclick = (e) => {
    e.stopPropagation();
    const willOpen = list.hidden;
    document.querySelectorAll("#addDlg .ddl").forEach((l) => (l.hidden = true));
    if (willOpen) { const r = btn.getBoundingClientRect(); const dlg = root.closest("dialog"); const db = dlg ? dlg.getBoundingClientRect() : { top: 0, bottom: innerHeight }; list.classList.toggle("up", r.bottom + 240 > db.bottom && r.top - 240 > db.top); }
    list.hidden = !willOpen; btn.setAttribute("aria-expanded", String(willOpen));
  };
  list.onclick = (e) => {
    e.preventDefault(); // keep the wrapping <label> from re-triggering the button
    const o = e.target.closest(".ddo"); if (!o) return;
    inp.value = o.dataset.v; lab.textContent = o.textContent;
    list.querySelectorAll(".ddo").forEach((x) => x.classList.toggle("on", x === o));
    list.hidden = true; btn.setAttribute("aria-expanded", "false");
    onChange?.(inp.value);
  };
  return { set(opts) { list.innerHTML = opts.map(([v, l], i) => `<div class="ddo${i === 0 ? " on" : ""}" role="option" data-v="${esc(v)}">${esc(l)}</div>`).join(""); inp.value = opts[0][0]; lab.textContent = opts[0][1]; } };
}
document.addEventListener("click", (e) => { if (!e.target.closest(".dd")) document.querySelectorAll(".ddl").forEach((l) => (l.hidden = true)); });
function fillSelects() {
  if (!secDD) {
    secDD = wireDD("#secDD", (v) => {
      const mem = v === MEM;
      $("#catL").hidden = mem; $("#titleL").hidden = mem; $("#nameL").hidden = !mem;
      $("#textL span").textContent = mem ? "המשפט" : "הרעיון";
      if (mem) { $("#catDD input").value = MEM; } else catDD.set([...catsOf(v).map((k) => [k, k]), ["אחר", "אחר"]]); $("#otherCatL").hidden = true;
    });
    catDD = wireDD("#catDD", (v) => { $("#otherCatL").hidden = v !== "אחר"; });
  }
  const secs = ["טיולים", "לפעולות", MEM];
  secDD.set(secs.map((s) => [s, SEC[s]]));
  $("#catL").hidden = false; $("#titleL").hidden = false; $("#nameL").hidden = true;
  $("#textL span").textContent = "הרעיון";
  catDD.set([...catsOf(secs[0]).map((k) => [k, k]), ["אחר", "אחר"]]); $("#otherCatL").hidden = true;
}
const addStatus = $("#addStatus");
let sendingAdd = false;
$("#addBtn").onclick = async () => { if (!S.user) { await S.signIn(); if (!S.user) return; } fillSelects(); addStatus.textContent = ""; addStatus.classList.remove("err"); $("#addDlg").showModal(); };
$("#cancelAdd").onclick = () => $("#addDlg").close();
$("#addForm").addEventListener("submit", async (e) => {
  e.preventDefault(); // החלון נשאר פתוח עד שהשליחה מסתיימת, וגם כשהשליחה נכשלת
  if (sendingAdd) return;
  const f = new FormData(e.target); const sec = f.get("section");
  let text = String(f.get("text") || "").trim(); if (!text) { toast("צריך לכתוב את הרעיון"); return; }
  if (sec === MEM) {
    const fallen = String(f.get("fallen") || "").trim();
    if (!fallen) { toast("חסר שם הנופל"); return; }
    text = `"${text.replace(/^[“”״"']+|[“”״"']+$/g, "")}" (${fallen})`;
  }
  const reqCat = f.get("category") === "אחר" ? String(f.get("requestedCategory") || "").trim() : "";
  if (f.get("category") === "אחר" && !reqCat) { toast("איזו קטגוריה חסרה?"); return; }
  const sendBtn = e.target.querySelector('button[type="submit"]');
  sendingAdd = true; sendBtn.disabled = true;
  addStatus.classList.remove("err"); addStatus.textContent = "שולח…";
  try {
    // Storage אם מופעל, אחרת dataUrl/שם בלבד כמו היום
    const pa = addPhotoAttach ? { dataUrl: addPhotoAttach.dataUrl, ...(await S.uploadToStorage(addPhotoAttach.blob, `photos/new/${S.user?.uid||"anon"}-${Date.now()}.webp`).then(u=>u?{url:u}:{})) } : null;
    const fa = addFileAttach ? { name: addFileAttach.name, size: addFileAttach.size, ...(await S.uploadToStorage(addFileAttach.file, `files/${S.user?.uid||"anon"}-${Date.now()}-${addFileAttach.name}`).then(u=>u?{url:u}:{})) } : null;
    await S.submit({ ...(reqCat ? { requestedCategory: reqCat } : {}), title: sec === MEM ? "" : String(f.get("title") || "").trim(), text, section: sec, category: f.get("category"), sub: null, file: null, ...(pa?{photoAttach:pa}:{}), ...(fa?{fileAttach:fa}:{}) });
    addPhotoAttach=null; addFileAttach=null; $("#addPhotoPrev").hidden=true; $("#addDocPrev").hidden=true;
    e.target.reset(); addStatus.textContent = "";
    $("#addDlg").close(); toast("נשלח לאישור");
  } catch (err) {
    addStatus.textContent = navigator.onLine === false
      ? "אין חיבור לאינטרנט. הצ'ופר לא נשלח, נסו שוב."
      : (err?.status === 401 || err?.code === "access-denied")
        ? "החיבור פג. הצ'ופר לא נשלח, רעננו את הדף ונסו שוב."
        : "השליחה נכשלה והצ'ופר לא נשלח. נסו שוב.";
    addStatus.classList.add("err");
    try { addStatus.scrollIntoView({ block: "nearest" }); } catch {} // on a short screen the message can sit below the fold
  } finally { sendingAdd = false; sendBtn.disabled = false; }
});

(async () => {
  // Never paint the old seed or legacy cache before RTDB confirms current visibility.
  try { localStorage.removeItem("cache_all"); } catch {}
  let unavailable = false;
  const refresh = (fresh, state) => {
    const recovering = unavailable;
    unavailable = state !== "ok";
    const changed = JSON.stringify(all) !== JSON.stringify(fresh);
    all = fresh;
    if (loaded && !recovering && !changed && !unavailable) return;
    loaded = true;
    if (unavailable || ((route.t === "item" || route.t === "print") && !all.some(c => c.id === route.id))) {
      $("#grid").replaceChildren();
      $("#pSegs").replaceChildren();
      $("#sheets").replaceChildren();
      P.segs = [];
      $("#print").hidden = true;
      if (unavailable) { $("#feed").hidden = true; home(); $("#home").hidden = false; return; }
    }
    home(); router();
  };
  S.init().catch(() => {});
  startAnalyticsSender();
  S.logEnter(); // כניסה אחת לסשן בלבד, למסך הנתונים
  if (S.demo) $("#demoBar").hidden = false;
  refresh(await S.listApproved(), S.contentState);
  S.watchContent(refresh);
})();

// long-press action-name notes (touch)
(function(){
 if(window.__tipLP)return; window.__tipLP=1;
 let timer=null,tip=null,suppress=false;
 const hide=()=>{if(tip){tip.remove();tip=null}};
 const show=(b,label)=>{
  hide();
  const r=b.getBoundingClientRect();
  const t=document.createElement('div');
  t.className='tip-bubble'; t.textContent=label;
  document.body.append(t);
  const tw=t.offsetWidth;
  let x=r.left+r.width/2;
  x=Math.max(tw/2+6,Math.min(innerWidth-tw/2-6,x));
  let top=r.top-8;
  if(top-t.offsetHeight<4) top=r.bottom+8+t.offsetHeight; else t.style.transform='translate(-50%,-100%)';
  if(top>r.bottom){t.style.transform='translate(-50%,0)'}
  t.style.left=x+'px'; t.style.top=(top>r.bottom? r.bottom+8 : top)+'px';
  tip=t;
 };
 document.addEventListener('touchstart',e=>{
  const b=e.target.closest&&e.target.closest('.a,[data-more]');
  if(!b)return;
  const label=b.getAttribute('aria-label');
  if(!label)return;
  clearTimeout(timer);
  timer=setTimeout(()=>{show(b,label);suppress=true;},450);
 },{passive:true});
 const cancel=()=>{clearTimeout(timer)};
 document.addEventListener('touchmove',cancel,{passive:true});
 document.addEventListener('touchcancel',()=>{cancel();hide();},{passive:true});
 document.addEventListener('touchend',()=>{cancel();if(tip){const t=tip;setTimeout(()=>{if(tip===t){hide()}},600)}},{passive:true});
 document.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopPropagation();suppress=false;hide();}},true);
 document.addEventListener('contextmenu',e=>{if(suppress){e.preventDefault();e.stopPropagation();}},true);
})();
