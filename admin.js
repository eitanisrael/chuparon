const IC = {"home": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M3 11l9-8 9 8M5 10v10h14V10\"/></svg>", "login": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M10 17l5-5-5-5M15 12H3M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4\"/></svg>", "logout": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M14 17l5-5-5-5M19 12H7M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4\"/></svg>", "ok": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M5 13l4 4L19 7\"/></svg>", "x": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg>", "eye": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg>", "copy": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><rect x=\"9\" y=\"9\" width=\"11\" height=\"11\" rx=\"2\"/><path d=\"M5 15V6a2 2 0 0 1 2-2h9\"/></svg>", "share": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5\"/></svg>", "dl": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M12 4v12M7 11l5 5 5-5M5 20h14\"/></svg>", "heart": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M12 20.5s-8-4.9-8-11A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20 9.5c0 6.1-8 11-8 11z\"/></svg>", "hide": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.7M6.6 7.6A17 17 0 0 0 2 12s4 6 10 6c1.6 0 3-.4 4.3-1M9.9 9.9a3 3 0 0 0 4.2 4.2\"/></svg>", "lock": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><rect x=\"5\" y=\"11\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 11V7a4 4 0 0 1 8 0v4\"/></svg>", "empty": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" style=\"vertical-align:middle\"><path d=\"M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z\"/><path d=\"M3 13h5l1 3h6l1-3h5\"/></svg>"};
import * as S from "./store.js?v=correction1";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let all = [], ev = [];

async function load() {
  [all, ev] = await Promise.all([S.listAll(), S.listEvents(30)]);
  render();
  if ($("#suggestions")) await loadSuggestions();
}
async function loadSuggestions() {
  $("#suggestionStatus").textContent = "";
  try {
    const records = await S.listSuggestions();
    $("#scount").textContent = records.length ? `(${records.length}${records.length === 100 ? "+" : ""})` : "";
    const byId = new Map(all.map((c) => [c.id, c]));
    $("#suggestions").innerHTML = records.map((s) => {
      const target = byId.get(s.chuparId);
      const stale = !target || target.status !== "approved" || target.text !== s.origText;
      return `<article class="pend" data-suggestion="${esc(s.id)}">
        <b>${esc(target?.title || target?.category || "צ'ופר לא זמין")}</b>
        <div class="correction-compare"><section><b>מקור</b><p dir="auto">${esc(s.origText)}</p></section><section><b>הצעה</b><p dir="auto">${esc(s.suggestedText)}</p></section></div>
        ${stale ? '<small>הטקסט השתנה מאז ההצעה</small>' : ""}
        <div class="row"><button class="btn primary mini" data-review="accept" ${stale ? "disabled" : ""}>אישור</button><button class="btn mini" data-review="reject">דחייה</button></div>
      </article>`;
    }).join("") || '<p>אין הצעות ממתינות</p>';
  } catch {
    $("#suggestionStatus").textContent = "לא הצלחתי לטעון הצעות תיקון";
  }
}
$("#suggestions")?.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-review]"); if (!button) return;
  const card = button.closest("[data-suggestion]");
  const buttons = Array.from(card.querySelectorAll("button:not(:disabled)"));
  buttons.forEach((b) => b.disabled = true);
  try {
    await S.reviewSuggestion(card.dataset.suggestion, button.dataset.review === "accept");
  } catch (error) {
    $("#suggestionStatus").textContent = error.message === "stale-suggestion" ? "הטקסט השתנה מאז ההצעה" : error.message === "already-reviewed" ? "ההצעה כבר טופלה" : "לא הצלחתי לשמור את ההחלטה";
    buttons.forEach((b) => b.disabled = false);
    if (error.message === "stale-suggestion") card.querySelector('[data-review="accept"]').disabled = true;
    return;
  }
  card.remove();
  try { await load(); } catch { $("#suggestionStatus").textContent = "ההחלטה נשמרה, אבל הרשימה לא התרעננה"; }
});

// ---- Firebase usage meter (Cloud Monitoring, admin-only, read-only scope) ----
const MON = { scope: "https://www.googleapis.com/auth/monitoring.read", quota: 50000 };
const fmtInt = (n) => Number(n).toLocaleString("en-US");
function wallMs(ms, tz) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).formatToParts(new Date(ms));
  const g = (t) => parts.find((p) => p.type === t).value;
  return Date.UTC(+g("year"), +g("month") - 1, +g("day"), +g("hour"), +g("minute"), +g("second"));
}
function pacificMidnightISO() {
  const tz = "America/Los_Angeles", now = Date.now();
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(now));
  const g = (t) => parts.find((p) => p.type === t).value;
  const target = Date.UTC(+g("year"), +g("month") - 1, +g("day"));
  let t = target;
  for (let i = 0; i < 3; i++) t += target - wallMs(t, tz);
  return new Date(t).toISOString();
}
async function monGet(path, token) {
  const r = await fetch(`https://monitoring.googleapis.com/v3/projects/${S.projectId}/${path}`, { headers: { authorization: `Bearer ${token}` } });
  if (!r.ok) { const e = new Error("mon-" + r.status); e.status = r.status; throw e; }
  return r.json();
}
function renderUsage(reads) {
  const pct = Math.min(100, (reads / MON.quota) * 100);
  $("#usageBody").innerHTML = `<div class="usageRow"><b>קריאות מסמכים (אומדן)</b><b dir="ltr">${fmtInt(reads)} / ${fmtInt(MON.quota)}</b></div>
    <div class="usageBar"><i style="width:${pct}%"></i></div>
    <div class="usageNote">המכסה מתאפסת כל יום בחצות (שעון החוף המערבי). מקור: Cloud Monitoring, מתעדכן בהשהיה של כמה דקות.</div>`;
}
async function loadUsage() {
  const body = $("#usageBody");
  body.innerHTML = '<div class="usageNote">טוען…</div>';
  try {
    const token = await S.googleAccessToken(MON.scope);
    const desc = await monGet("metricDescriptors?filter=" + encodeURIComponent('metric.type = starts_with("firestore.googleapis.com/document/")'), token);
    const readDesc = (desc.metricDescriptors || []).map((d) => d.type).find((t) => /\/read(s)?_count$/.test(t));
    if (!readDesc) throw new Error("mon-descriptor");
    const q = new URLSearchParams({
      filter: `metric.type = "${readDesc}"`,
      "interval.startTime": pacificMidnightISO(),
      "interval.endTime": new Date().toISOString(),
      "aggregation.alignmentPeriod": "86400s",
      "aggregation.perSeriesAligner": "ALIGN_SUM",
    });
    const ts = await monGet("timeSeries?" + q.toString(), token);
    let reads = 0;
    (ts.timeSeries || []).forEach((s) => (s.points || []).forEach((p) => { reads += Number((p.value && (p.value.int64Value ?? p.value.doubleValue)) || 0); }));
    renderUsage(reads);
  } catch (err) {
    window.__usageErr = { status: (err && err.status) || 0, message: String((err && err.message) || err) };
    const msg = err && err.status === 403 ? "יש לאפשר את Cloud Monitoring API במסוף Google Cloud ולנסות שוב" : "לא הצלחתי לטעון את הנתונים";
    body.innerHTML = `<div class="usageNote">${msg}</div><button class="btn mini" id="usageLoad">נסיון חוזר</button>`;
  }
}
$("#usagePanel").addEventListener("click", (e) => { if (e.target.closest("#usageLoad")) loadUsage(); });
const name = (c) => c.title || c.text.slice(0, 50);
function render() {
  const approved = all.filter((c) => c.status === "approved"), pend = all.filter((c) => c.status === "pending");
  const cnt = (t) => ev.filter((e) => e.type === t).length;
  const users = new Set(all.filter((c) => c.authorEmail).map((c) => c.authorEmail)).size;
  $("#kpis").innerHTML = [["צ'ופרים באתר", approved.length], ["ממתינים", pend.length], ["צפיות (30 יום)", cnt("view")], ["העתקות", cnt("copy")], ["שיתופים", cnt("share")], ["הורדות", cnt("download")], ["לייקים", approved.reduce((n, c) => n + Math.max(0, c.likes || 0), 0)], ["תורמים", users]]
    .map(([l, n]) => `<div class="kpi"><b>${n}</b><span>${l}</span></div>`).join("");
  $("#pcount").textContent = pend.length ? `(${pend.length})` : "";
  $("#pending").innerHTML = pend.length ? pend.map((c) => `<div class="pend" data-id="${c.id}">
    <small>${esc(c.authorName || "")} ${esc(c.authorEmail || "")} · ${esc(c.section)} / ${esc(c.category)}</small>
    <input value="${esc(c.title)}" placeholder="כותרת" data-f="title"><textarea rows="3" data-f="text">${esc(c.text)}</textarea>
    <div class="row"><button class="btn primary mini" data-a="approve" aria-label="אישור" title="אישור">${IC.ok}</button><button class="btn mini" data-a="reject" aria-label="דחייה" title="דחייה">${IC.x}</button></div></div>`).join("") : "<p class='small' style='text-align:center;opacity:.5'>"+IC.empty+"</p>";
  // per day bars
  const days = []; for (let i = 29; i >= 0; i--) days.push(new Date(Date.now() - i * 864e5).toISOString().slice(0, 10));
  const per = days.map((d) => ev.filter((e) => e.day === d).length), mx = Math.max(1, ...per);
  $("#bars").innerHTML = per.map((n, i) => `<i style="height:${Math.max(2, (n / mx) * 100)}%" title="${days[i]}: ${n}"></i>`).join("");
  // per chupar from events (works in demo + live)
  const by = {}; ev.forEach((e) => { (by[e.chuparId] ||= { view: 0, copy: 0, share: 0, download: 0, random: 0 })[e.type]++; });
  const rows = approved.map((c) => ({ c, s: by[c.id] || {} })).filter((r) => (r.s.view || 0) + (r.s.copy || 0) + (r.s.share || 0) + (r.s.download || 0) + Math.max(0, r.c.likes || 0) > 0)
    .sort((a, b) => ((b.s.copy || 0) + (b.s.share || 0)) * 3 + (b.s.view || 0) - (((a.s.copy || 0) + (a.s.share || 0)) * 3 + (a.s.view || 0))).slice(0, 15);
  $("#top").innerHTML = rows.length ? rows.map(({ c, s }) => `<tr><td>${esc(name(c))}</td><td>${esc(c.category)}</td><td>${s.view || 0}</td><td>${s.copy || 0}</td><td>${s.share || 0}</td><td>${s.download || 0}</td><td>${Math.max(0, c.likes || 0)}</td></tr>`).join("") : "<tr><td colspan=7>עדיין אין נתונים</td></tr>";
  const cats = {}; approved.forEach((c) => { const k = c.category; const o = (cats[k] ||= { n: 0, v: 0, c: 0, s: 0 }); o.n++; const s = by[c.id]; if (s) { o.v += s.view; o.c += s.copy; o.s += s.share; } });
  $("#cats").innerHTML = Object.entries(cats).sort((a, b) => b[1].v - a[1].v).map(([k, o]) => `<tr><td>${esc(k)}</td><td>${o.n}</td><td>${o.v}</td><td>${o.c}</td><td>${o.s}</td></tr>`).join("");
  manage();
  $("#importBox").hidden = !(all.length === 0 && !S.demo);
}
function manage() {
  const q = $("#adq").value.trim().toLowerCase();
  const l = all.filter((c) => c.status !== "pending" && (!q || (c.title + c.text + c.category).toLowerCase().includes(q))).slice(0, 40);
  $("#manage").innerHTML = l.map((c) => `<tr data-id="${c.id}"><td>${esc(name(c))}<br><small>${esc(c.category)}${c.status === "rejected" ? "" : ""}</small></td>
    <td style="white-space:nowrap"><button class="btn mini" data-a="${c.status === "rejected" ? "show" : "hide"}" aria-label="${c.status === "rejected" ? "החזרה" : "הסתרה"}" title="${c.status === "rejected" ? "החזרה" : "הסתרה"}">${c.status === "rejected" ? IC.eye : IC.hide}</button></td></tr>`).join("");
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-a]"); if (!b) return;
  const box = b.closest("[data-id]"), id = box.dataset.id, a = b.dataset.a;
  if (a === "approve") { const patch = { status: "approved" }; box.querySelectorAll("[data-f]").forEach((i) => (patch[i.dataset.f] = i.value.trim())); await S.setStatus(id, patch); }
  else if (a === "reject" || a === "hide") await S.setStatus(id, { status: "rejected" });
  else if (a === "show") await S.setStatus(id, { status: "approved" });
  await load();
});
$("#adq").addEventListener("input", manage);
$("#importBtn").onclick = async () => { await S.importSeed((i, n) => ($("#impStat").textContent = `${i}/${n}`)); await load(); };
$("#authBtn").onclick = () => (S.user ? S.signOut() : S.signIn());
S.onUser((u) => {
  $("#authBtn").innerHTML = u ? IC.logout : IC.login; $("#authBtn").title = u ? (u.name || u.email) : "התחברות";
  const ok = S.isAdmin(); $("#app").hidden = !ok; $("#gate").hidden = ok; $("#usagePanel").hidden = S.demo;
  if (ok) load();
});
(async () => { await S.init(); if (S.demo) $("#demoBar").hidden = false; })();
