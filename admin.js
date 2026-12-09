import * as S from "./store.js";
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let all = [], ev = [];

async function load() {
  [all, ev] = await Promise.all([S.listAll(), S.listEvents(30)]);
  render();
}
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
    <div class="row"><button class="btn primary mini" data-a="approve">אישור</button><button class="btn mini" data-a="reject">דחייה</button></div></div>`).join("") : "<p class='small'>אין ממתינים.</p>";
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
  $("#manage").innerHTML = l.map((c) => `<tr data-id="${c.id}"><td>${esc(name(c))}<br><small>${esc(c.category)}${c.status === "rejected" ? " · מוסתר" : ""}</small></td>
    <td style="white-space:nowrap"><button class="btn mini" data-a="${c.status === "rejected" ? "show" : "hide"}">${c.status === "rejected" ? "החזרה" : "הסתרה"}</button></td></tr>`).join("");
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
  $("#authBtn").textContent = u ? `${u.name || u.email} · יציאה` : "התחברות עם Google";
  const ok = S.isAdmin(); $("#app").hidden = !ok; $("#gate").hidden = ok;
  if (ok) load();
});
(async () => { await S.init(); if (S.demo) $("#demoBar").hidden = false; })();
