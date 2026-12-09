import * as S from "./store.js";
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

function home() {
  const secs = [...new Set(all.map((c) => c.section))].filter((s) => s !== MEM);
  let h = "";
  secs.forEach((s) => {
    h += `<div class="hd">${esc(SEC[s] || s)}</div><div class="menu">` + catsOf(s).map((k) => {
      const n = all.filter((c) => c.category === k && c.section === s).length;
      return `<a class="tile" style="--c:${colorOf(k)}" href="#/c/${encodeURIComponent(k)}"><b>${esc(k)}</b><span>${n}</span></a>`;
    }).join("") + `</div>`;
  });
  if (all.some((c) => c.section === MEM)) h += `<div class="hd"> </div><div class="menu"><a class="tile wide" href="#/c/${encodeURIComponent(MEM)}"><b>לזכר</b><span>${all.filter((c) => c.section === MEM).length}</span></a></div>`;
  $("#menu").innerHTML = h;
}

function cardHtml(c, i, pick) {
  const dl = c.file ? `<a class="a" href="${esc(c.file)}" target="_blank" rel="noopener" data-act="download" data-id="${c.id}">להורדה</a>` : "";
  const long = c.text.length > 230 || (c.text.match(/\n/g) || []).length > 4;
  const ok = c.status === "approved";
  const act = ok ? `<button class="a hb" data-act="like" data-id="${c.id}" aria-label="לייק"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-8-4.9-8-11A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20 9.5c0 6.1-8 11-8 11z"/></svg><span class="n">${c.likes > 0 ? c.likes : ""}</span></button><button class="a" data-act="mark" data-id="${c.id}" aria-label="שמירה"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg></button>` : "";
  const st = !ok && c.status ? `<span class="st st-${c.status}">${c.status === "pending" ? "ממתין לאישור" : "לא אושר"}</span>` : "";
  return `<article class="card${pick ? " pick" : ""}${long ? " clamp" : ""}" data-id="${c.id}" style="--c:${PAL[i % PAL.length]}">
    ${st}${c.title ? `<h3>${esc(c.title)}</h3>` : ""}<p>${esc(c.text)}</p>
    <div class="f">${long ? `<button class="more" data-more>קרא עוד</button>` : ""}${dl}${act}<button class="a" data-act="copy" data-id="${c.id}" aria-label="העתקה"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg></button>
    <button class="a" data-act="share" data-id="${c.id}" aria-label="שיתוף"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg></button></div></article>`;
}
function more() {
  if (rendered >= cur.length) return;
  const slice = cur.slice(rendered, rendered + BATCH);
  $("#grid").insertAdjacentHTML("beforeend", slice.map((c, i) => cardHtml(c, rendered + i)).join(""));
  rendered += slice.length; paint();
}
function paint() {
  document.querySelectorAll(".card").forEach((cd) => {
    const id = cd.dataset.id;
    cd.querySelector('[data-act="like"]')?.classList.toggle("on", S.likes.has(id));
    cd.querySelector('[data-act="mark"]')?.classList.toggle("on", S.marks.has(id));
  });
}
const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) more(); }, { rootMargin: "1200px" });
io.observe($("#sentinel"));

const seen = new Set();
const vio = new IntersectionObserver((es) => es.forEach((en) => {
  if (en.isIntersecting) { const id = en.target.dataset.id; if (!seen.has(id)) { seen.add(id); S.track(id, "view"); } vio.unobserve(en.target); }
}), { threshold: 0.6 });
new MutationObserver(() => document.querySelectorAll(".card").forEach((c) => vio.observe(c))).observe($("#grid"), { childList: true });

function showFeed(title, list, subs, emptyMsg) {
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
  $("#empty").hidden = list.length > 0; $("#empty").textContent = emptyMsg || "אין תוצאות"; $("#randomBtn").hidden = route.t === "me"; $("#meOut").hidden = route.t !== "me";
  window.scrollTo(0, 0); more(); more();
}
function router() {
  const h = decodeURIComponent(location.hash.slice(1) || "/");
  if (h.startsWith("/c/")) {
    const k = h.slice(3); route = { t: "cat", k };
    const items = all.filter((c) => c.category === k);
    const subs = [...new Set(items.map((c) => c.sub).filter(Boolean))];
    showFeed(k === MEM ? "לזכר" : k, sub ? items.filter((c) => c.sub === sub) : items, subs);
  } else if (h === "/me") {
    route = { t: "me" }; renderMe();
  } else if (h.startsWith("/q/")) {
    const q = decodeURIComponent(h.slice(3)).toLowerCase(); route = { t: "q", q };
    showFeed(`"${decodeURIComponent(h.slice(3))}"`, all.filter((c) => (c.title + " " + c.text + " " + c.category).toLowerCase().includes(q)), null);
  } else {
    route = { t: "home" }; sub = "";
    $("#home").hidden = false; $("#feed").hidden = true; $("#title").hidden = true; $("#logo").hidden = false; $("#backBtn").hidden = true;
    window.scrollTo(0, 0);
  }
}
let meTab = "marks";
const TABS = [["marks", "שמורים"], ["likes", "אהובים"], ["mine", "ששלחתי"]];
const EMPTY = { marks: "עוד לא שמרת כלום", likes: "עוד לא סימנת לייק", mine: "עוד לא שלחת צ'ופר" };
async function renderMe() {
  if (!S.user) { if (S.ready) location.hash = "#/"; return; }
  const list = meTab === "mine" ? await S.listMine() : all.filter((c) => (meTab === "marks" ? S.marks : S.likes).has(c.id));
  if (route.t !== "me") return;
  showFeed("האזור שלי", list, null, EMPTY[meTab]);
  $("#subs").innerHTML = TABS.map(([v, l]) => `<button class="chip ${v === meTab ? "on" : ""}" data-tab="${v}">${l}</button>`).join("");
}
window.addEventListener("hashchange", () => { sub = ""; router(); });
$("#backBtn").onclick = () => (history.length > 1 ? history.back() : (location.hash = "#/"));

document.addEventListener("click", async (e) => {
  const mb = e.target.closest("[data-more]");
  if (mb) { const cd = mb.closest(".card"); cd.classList.toggle("clamp"); mb.textContent = cd.classList.contains("clamp") ? "קרא עוד" : "פחות"; return; }
  const tb = e.target.closest("[data-tab]");
  if (tb) { meTab = tb.dataset.tab; renderMe(); return; }
  const sb = e.target.closest("[data-sub]");
  if (sb) { sub = sb.dataset.sub; router(); return; }
  const t = e.target.closest("[data-act]"); if (!t) return;
  const c = all.find((x) => x.id === t.dataset.id); if (!c) return;
  if (t.dataset.act === "like") {
    const p = S.toggleLike(c.id); const on = S.likes.has(c.id);
    c.likes = Math.max(0, (c.likes || 0) + (on ? 1 : -1));
    document.querySelectorAll(`.card[data-id="${c.id}"] [data-act="like"] .n`).forEach((n) => (n.textContent = c.likes > 0 ? c.likes : ""));
    paint(); await p; if (route.t === "me" && meTab === "likes" && !on) renderMe();
  } else if (t.dataset.act === "mark") {
    if (!S.user) { await S.signIn(); await new Promise((r) => setTimeout(r, 500)); await S.whenSynced(); if (!S.user) return; if (S.marks.has(c.id)) { toast("כבר שמור"); paint(); return; } }
    const on = await S.toggleMark(c.id); paint();
    if (on === null) toast("לא הצלחתי לשמור"); else toast(on ? "נשמר" : "הוסר מהשמורים");
    if (route.t === "me" && meTab === "marks" && on === false) renderMe();
  } else if (t.dataset.act === "copy") {
    try { await navigator.clipboard.writeText(textOf(c)); toast("הועתק"); } catch { toast("לא הצלחתי להעתיק"); }
    S.track(c.id, "copy");
  } else if (t.dataset.act === "share") {
    const txt = textOf(c) + "\n\nהצ'ופרון למדריך: " + location.origin + location.pathname;
    S.track(c.id, "share");
    if (navigator.share) { try { await navigator.share({ text: txt }); } catch {} } else window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank", "noopener");
  } else if (t.dataset.act === "download") S.track(c.id, "download");
});

const doSearch = () => { const v = $("#q").value.trim(); if (v) location.hash = "#/q/" + encodeURIComponent(v); };
$("#q").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doSearch(); } });
$("#qgo").addEventListener("click", doSearch);
$("#randomBtn").onclick = () => {
  const pool = (route.t === "cat" ? all.filter((c) => c.category === route.k) : all).filter((c) => c.section !== MEM || route.k === MEM);
  const c = pool[Math.floor(Math.random() * pool.length)]; if (!c) return;
  $("#grid").innerHTML = cardHtml(c, Math.floor(Math.random() * 6), true); rendered = cur.length; $("#count").textContent = "1";
  S.track(c.id, "random"); window.scrollTo(0, 0);
};

S.onUser((u) => { $("#authBtn").textContent = u ? "יציאה" : "התחברות"; $("#authBtn").title = u ? (u.name || u.email) : ""; $("#adminLink").hidden = !S.isAdmin(); $("#meBtn").hidden = !u; paint(); if (!u && S.ready && route.t === "me") location.hash = "#/"; else if (u && route.t === "me") renderMe(); });
$("#meOut").onclick = () => { S.signOut(); location.hash = "#/"; };
$("#authBtn").onclick = () => (S.user ? S.signOut() : S.signIn());
function fillSelects() {
  const secs = ["טיולים", "לפעולות"];
  $("#secSel").innerHTML = secs.map((s) => `<option value="${s}">${SEC[s]}</option>`).join("");
  const upd = () => { $("#catSel").innerHTML = catsOf($("#secSel").value).map((k) => `<option>${esc(k)}</option>`).join(""); };
  $("#secSel").onchange = upd; upd();
}
$("#addBtn").onclick = async () => { if (!S.user) { await S.signIn(); if (!S.user) return; } fillSelects(); $("#addDlg").showModal(); };
$("#cancelAdd").onclick = () => $("#addDlg").close();
$("#addForm").addEventListener("submit", async (e) => {
  const f = new FormData(e.target); const text = String(f.get("text") || "").trim(); if (!text) return;
  await S.submit({ title: String(f.get("title") || "").trim(), text, section: f.get("section"), category: f.get("category"), sub: null, file: null });
  e.target.reset(); toast("נשלח לאישור");
});

const sig = (l) => l.length + ":" + l.reduce((h, c) => (h * 31 + c.id.length + (c.id.charCodeAt(c.id.length - 1) || 0)) | 0, 7);
(async () => {
  // paint at once from the cached list or the static seed, then swap in live data
  let first = null;
  try { first = JSON.parse(localStorage.getItem("cache_all")); } catch {}
  if (!first || !first.length) { try { first = (await (await fetch("chuparim.json")).json()).map((c) => ({ ...c, status: "approved" })); } catch { first = []; } }
  all = first; loaded = true; home(); router();
  await S.init(); if (S.demo) $("#demoBar").hidden = false;
  try {
    const fresh = await S.listApproved();
    if (fresh.length) {
      const changed = sig(fresh) !== sig(all);
      all = fresh; home(); if (changed) router();
      try { localStorage.setItem("cache_all", JSON.stringify(fresh.map(({ id, title, text, section, category, sub, file, status, likes }) => ({ id, title, text, section, category, sub, file, status, likes })))); } catch {}
    }
  } catch (e) { /* keep what is on screen */ }
  if (S.user && route.t === "me") renderMe();
})();
