// B/W bold line-art scenes for printed notes (560x190 canvas, thick strokes).
const S = (p, sw = 6) => `<svg viewBox="0 0 560 190" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const G = '<path d="M4 158 H556"/>';
const SUN = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/><path d="M${x} ${y - r - 12} v8 M${x} ${y + r + 4} v8 M${x - r - 12} ${y} h8 M${x + r + 4} ${y} h8 M${x - r - 8} ${y - r - 8} l5 5 M${x + r + 3} ${y + r + 3} l5 5 M${x + r + 8} ${y - r - 8} l-5 5 M${x - r - 3} ${y + r + 3} l-5 5"/>`;
const BIRD = (x, y, s = 1) => `<path d="M${x} ${y} q${7 * s} ${-8 * s} ${14 * s} 0 q${7 * s} ${-8 * s} ${14 * s} 0"/>`;
const SPARK = (x, y, s = 1) => `<path d="M${x} ${y - 7 * s} v${14 * s} M${x - 7 * s} ${y} h${14 * s}"/>`;

const hanukkiah = (() => {
  const xs = [150, 188, 226, 264, 302, 340, 378, 416, 454];
  let p = '<path d="M130 158 h304"/><path d="M170 158 v16 M434 158 v16"/><path d="M4 178 H556"/>';
  xs.forEach((x, i) => {
    const top = i === 4 ? 66 : 94;
    p += `<path d="M${x} 158 V${top}"/><path d="M${x - 11} ${top} h22"/>`;
    p += `<path d="M${x} ${top - 12} C${x + 5} ${top - 20} ${x + 5} ${top - 28} ${x} ${top - 36} C${x - 5} ${top - 28} ${x - 5} ${top - 20} ${x} ${top - 12} Z"/>`;
  });
  return S(p);
})();

const flower = (() => {
  let p = '';
  for (let k = 0; k < 6; k++) {
    const a = (Math.PI / 3) * k;
    p += `<circle cx="${(280 + 34 * Math.cos(a)).toFixed(1)}" cy="${(74 + 34 * Math.sin(a)).toFixed(1)}" r="18"/>`;
  }
  p += '<circle cx="280" cy="74" r="15"/><path d="M280 110 V178"/><path d="M280 138 C258 128 244 136 240 152 C256 158 272 150 280 138 Z"/><path d="M280 150 C300 142 314 148 318 162 C304 167 288 160 280 150 Z"/><path d="M4 184 H556"/>';
  return S(p);
})();

export const SCENES = {
  camp: S('<path d="M14 158 L96 64 L152 124"/><path d="M120 158 L186 78 L240 158"/><path d="M250 158 L340 34 L430 158 Z"/><path d="M318 158 L340 102 L362 158 Z"/><path d="M340 34 v-18 M340 16 h24 l-9 7 9 7 h-24"/>' + SUN(496, 40, 18) + BIRD(60, 34) + G + '<path d="M56 158 v-10 M160 158 v-10 M470 158 v-10 M524 158 v-10"/>'),
  fire: S('<path d="M280 146 C256 116 262 86 280 58 C288 44 284 30 296 14 C300 32 316 46 310 68 C326 56 330 44 328 32 C342 54 342 88 320 112 C311 124 299 136 280 146 Z"/><path d="M286 140 C276 120 285 100 296 84 C302 96 309 106 304 122 C300 130 294 136 286 140 Z"/><path d="M218 154 L334 166"/><path d="M222 166 L328 148"/><circle cx="218" cy="154" r="5"/><circle cx="334" cy="166" r="5"/><path d="M232 56 l7 -11 M352 22 l8 -7 M262 18 l4 -12"/><circle cx="200" cy="170" r="5"/><circle cx="368" cy="170" r="5"/><path d="M4 182 H556"/>'),
  mountain: S('<path d="M20 158 L110 52 L170 122"/><path d="M140 158 L240 34 L340 158"/><path d="M300 158 L380 84 L440 158"/><path d="M240 34 v-18 M240 16 h22 l-8 7 8 7 h-22"/>' + SUN(480, 40, 18) + BIRD(80, 40) + G),
  trail: S('<path d="M360 158 L440 72 L520 158"/><path d="M80 172 C150 150 130 120 200 104 C260 90 250 62 310 44" stroke-dasharray="2 16"/>' + SUN(90, 40, 18) + BIRD(220, 30) + '<path d="M4 182 H556"/>'),
  trees: S('<path d="M56 176 L100 92 L144 176 Z"/><path d="M100 176 v12"/><path d="M180 176 L216 108 L252 176 Z"/><path d="M216 176 v12"/><path d="M288 176 L328 100 L368 176 Z"/><path d="M328 176 v12"/><path d="M420 176 L438 140 L456 176 Z"/><path d="M438 176 v8"/>' + SUN(500, 36, 16) + BIRD(180, 50) + '<path d="M4 188 H556"/>'),
  beach: S(SUN(90, 44, 22) + '<path d="M320 168 V88"/><path d="M258 94 A62 62 0 0 1 382 94"/><path d="M258 94 q15 13 31 0 q16 13 31 0 q16 13 31 0 q15 13 31 0"/><circle cx="470" cy="142" r="17"/><path d="M455 134 q15 8 30 0 M455 150 q15 -8 30 0"/><path d="M4 176 C40 162 76 162 112 176 C148 190 184 190 220 176 C256 162 292 162 328 176 C364 190 400 190 436 176 C472 162 508 162 544 176"/>'),
  wave: S('<path d="M280 26 C280 26 336 92 336 126 a56 56 0 0 1 -112 0 C224 92 280 26 280 26 Z"/><path d="M256 134 a30 30 0 0 0 22 20"/><path d="M4 176 C60 162 120 162 180 176 C240 190 320 190 380 176 C440 162 500 162 556 176"/>'),
  night: S('<path d="M130 36 a54 54 0 1 0 32 96 a42 42 0 1 1 -32 -96 Z"/>' + SPARK(230, 36) + SPARK(292, 16, 0.8) + SPARK(344, 50, 0.7) + '<path d="M320 170 L368 110 L416 170 Z"/><path d="M352 170 L368 138 L384 170 Z"/><path d="M4 170 H556"/>'),
  hanukkiah,
  candle: S('<path d="M246 96 h68 v66 a10 10 0 0 1 -10 10 h-48 a10 10 0 0 1 -10 -10 Z"/><path d="M280 96 v-12"/><path d="M280 78 C289 63 289 50 280 34 C271 50 271 63 280 78 Z"/><path d="M222 176 h116"/><path d="M248 44 l-8 -10 M312 44 l8 -10"/><path d="M4 184 H556"/>'),
  heart: S('<path d="M216 148 C186 120 160 100 160 74 C160 56 176 46 190 50 C202 53 210 62 216 72 C222 62 230 53 242 50 C256 46 272 56 272 74 C272 100 246 120 216 148 Z"/><path d="M216 148 C210 162 222 170 216 182"/><path d="M380 108 C364 92 350 82 350 66 C350 55 360 50 368 53 C374 56 378 60 380 64 C382 60 386 56 392 53 C400 50 410 55 410 66 C410 82 396 92 380 108 Z"/><path d="M380 108 C376 120 384 126 380 134"/><path d="M462 138 C452 128 444 122 444 112 C444 105 451 101 456 104 C460 106 462 109 462 111 C462 109 464 106 468 104 C473 101 480 105 480 112 C480 122 472 128 462 138 Z"/>'),
  balloons: S('<circle cx="200" cy="66" r="34"/><path d="M200 100 l-6 10 h12 Z"/><path d="M200 110 C196 134 210 152 204 178"/><circle cx="292" cy="52" r="38"/><path d="M292 90 l-6 10 h12 Z"/><path d="M292 100 C298 126 284 150 290 178"/><circle cx="384" cy="74" r="30"/><path d="M384 104 l-6 10 h12 Z"/><path d="M384 114 C390 136 376 154 380 178"/>'),
  gift: S('<path d="M218 88 h124 v74 h-124 Z"/><path d="M204 62 h152 v26 h-152 Z"/><path d="M280 62 v100"/><circle cx="260" cy="46" r="15"/><circle cx="300" cy="46" r="15"/>' + SPARK(420, 44) + SPARK(140, 60, 0.8) + '<path d="M4 176 H556"/>'),
  flag: S('<path d="M180 176 V28"/><path d="M180 34 C220 22 260 42 300 32 C330 25 352 30 372 34 V94 C352 90 330 85 300 92 C260 102 220 82 180 94 Z"/><path d="M180 50 C220 40 260 56 300 48 C330 42 352 46 372 50"/><path d="M180 78 C220 68 260 84 300 76 C330 70 352 74 372 78"/><path d="M276 50 L288 72 H264 Z M276 82 L264 60 H288 Z"/>' + BIRD(430, 40) + '<path d="M4 176 H556"/>'),
  target: S('<circle cx="270" cy="102" r="64"/><circle cx="270" cy="102" r="40"/><circle cx="270" cy="102" r="16"/><path d="M390 18 L286 96"/><path d="M390 18 l-6 22 M390 18 l-22 6"/><path d="M270 166 v16 M234 184 l28 -14 M306 184 l-28 -14"/><path d="M4 186 H556"/>'),
  book: S('<path d="M280 72 C250 58 210 58 180 70 V150 C210 138 250 138 280 152 C310 138 350 138 380 150 V70 C350 58 310 58 280 72 Z"/><path d="M280 72 V152"/><path d="M204 86 C224 80 244 80 260 86 M204 104 C224 98 244 98 260 104 M300 86 C320 80 340 80 356 86 M300 104 C320 98 340 98 356 104"/><path d="M280 44 v-14 M240 50 l-8 -10 M320 50 l8 -10"/><path d="M4 176 H556"/>'),
  medal: S('<path d="M250 14 L272 62 M310 14 L288 62"/><circle cx="280" cy="106" r="44"/><path d="M280 82 l8 17 18 2 -13 12 3 18 -16 -9 -16 9 3 -18 -13 -12 18 -2 Z"/>' + SPARK(196, 44) + SPARK(364, 52, 0.85)),
  sunrise: S('<path d="M236 158 a44 44 0 0 1 88 0"/><path d="M280 100 v-18 M238 116 l-13 -13 M322 116 l13 -13 M212 142 l-18 -8 M348 142 l18 -8"/><path d="M4 158 C70 122 140 122 200 158 M360 158 C420 122 490 122 556 158"/>' + BIRD(150, 60) + BIRD(420, 48)),
  searchheart: S('<circle cx="252" cy="88" r="58"/><path d="M296 132 L342 176"/><path d="M252 112 C236 96 222 86 222 70 C222 58 234 52 242 56 C248 59 252 64 252 68 C252 64 256 59 262 56 C270 52 282 58 282 70 C282 86 268 96 252 112 Z"/>' + SPARK(420, 50) + SPARK(460, 94, 0.75)),
  search: S('<circle cx="260" cy="90" r="62"/><path d="M306 136 L356 180"/><path d="M4 188 H556"/>'),
  flower,
  note: S('<path d="M218 36 h88 l32 32 v106 h-120 Z"/><path d="M306 36 v32 h32"/><path d="M236 86 h64 M236 106 h64 M236 126 h40"/><path d="M360 148 L416 92 l16 16 l-56 56 l-22 6 Z"/><path d="M408 100 l16 16"/><path d="M4 186 H556"/>'),
  bus: S('<rect x="150" y="58" width="260" height="86" rx="16"/><path d="M150 100 h260"/><path d="M212 58 v42 M274 58 v42 M336 58 v42"/><path d="M376 100 v44"/><circle cx="214" cy="152" r="16"/><circle cx="346" cy="152" r="16"/><rect x="162" y="68" width="42" height="18" rx="4"/><path d="M4 182 H556"/>'),
  music: S('<path d="M244 136 V50 L340 32 V118"/><ellipse cx="222" cy="136" rx="20" ry="16"/><ellipse cx="318" cy="118" rx="20" ry="16"/>' + SPARK(420, 44) + '<path d="M4 180 H556"/>'),
  pot: S('<path d="M200 92 h160 v42 a58 58 0 0 1 -58 46 h-44 a58 58 0 0 1 -58 -46 Z"/><path d="M186 92 h188"/><path d="M200 106 h-18 M360 106 h18"/><path d="M250 70 C244 60 256 52 250 42 M285 72 C279 62 291 54 285 44 M320 70 C314 60 326 52 320 42"/><path d="M4 186 H556"/>'),
  compass: S('<circle cx="280" cy="94" r="68"/><path d="M280 32 v10 M280 146 v10 M218 94 h10 M332 94 h10"/><path d="M310 64 L262 110 L298 122 Z"/><circle cx="283" cy="96" r="6"/><path d="M4 184 H556"/>'),
  aid: S('<rect x="200" y="62" width="160" height="106" rx="18"/><path d="M248 62 v-16 h64 v16"/><path d="M280 92 v48 M256 116 h48"/><path d="M4 184 H556"/>'),
  camera: S('<rect x="180" y="68" width="200" height="98" rx="16"/><circle cx="280" cy="117" r="27"/><path d="M238 68 l12 -18 h60 l12 18"/><circle cx="368" cy="86" r="5"/><path d="M4 184 H556"/>'),
  ball: S('<circle cx="280" cy="98" r="64"/><path d="M280 34 a112 112 0 0 1 0 128 M280 34 a112 112 0 0 0 0 128 M219 70 h122 M219 126 h122"/><path d="M4 182 H556"/>'),
  flashlight: S('<path d="M262 82 h36 v86 a10 10 0 0 1 -10 10 h-16 a10 10 0 0 1 -10 -10 Z"/><path d="M254 82 L244 50 h72 L306 82 Z"/><path d="M274 102 v14"/><path d="M248 34 l-9 -16 M280 30 V8 M312 34 l9 -16"/><path d="M4 188 H556"/>'),
  lightbulb: S('<path d="M280 24 a48 48 0 0 1 28 86 c-7 5 -12 11 -12 18 h-32 c0 -7 -5 -13 -12 -18 A48 48 0 0 1 280 24 Z"/><path d="M262 142 h36 M267 156 h26"/><path d="M280 6 v10 M220 32 l8 8 M340 32 l-8 8 M204 82 h12 M344 82 h12"/><path d="M4 184 H556"/>')
};
export const ICONS = SCENES;

const KEYWORDS = [
  [["מדורה", "אש ", "אש."], "fire"],
  [["אוהל", "סוכה"], "camp"],
  [["תרמיל"], "trail"],
  [["הר ", "טיפוס", "מצוק", "מעלה"], "mountain"],
  [["מצפן", "ניווט", "מפה"], "compass"],
  [["נר ", "נרות", "זיכרון", "יזכור", "נופל"], "candle"],
  [["עץ", "נטיע", "שתיל", "טו בשבט"], "trees"],
  [["שמש", "קייץ", "חוף ", "ים "], "beach"],
  [["לילה", "ירח", "כוכב"], "night"],
  [["מים", "בריכה", "גשם", "שתייה"], "wave"],
  [["דגל", "מגן דוד", "ישראל"], "flag"],
  [["שיר", "שירה", "גיטרה", "מוסיקה", "זמר", "ריקוד"], "music"],
  [["כדור", "ספורט"], "ball"],
  [["עזרה ראשונה", "פציעה"], "aid"],
  [["תמונה", "מצלמה", "צילום"], "camera"],
  [["ספר", "סיפור", "תפילה"], "book"],
  [["פרח"], "flower"],
  [["תעודה", "מדליה", "פרס"], "medal"],
  [["בישול", "מרק", "אוכל", "פיתות", "שקשוקה"], "pot"],
  [["בלון", "עפיפון"], "balloons"],
  [["מתנה"], "gift"],
  [["פתק", "נייר", "קלפים", "קלף ", "הצגה", "תיאטרון", "ציור", "צבע", "מספריים", "מגאפון"], "note"],
  [["רעיון"], "lightbulb"],
  [["הליכה", "צעדים", "רגליים"], "trail"],
  [["אוטובוס"], "bus"],
  [["מטרה", "יעד"], "target"],
  [["מחפשים", "חיפוש", "אוצר"], "search"],
  [["פנס"], "flashlight"],
  [["לב", "אהבה"], "heart"]
];
const CATEGORY = {
  "למחנה": "camp", "לנטיעות": "trees", "למסע פסח": "trail", "למסע סוכות": "camp",
  "לאוטובוס": "bus", "חודש ארגון": "flag", "חנוכה": "hanukkiah", "פרידה": "balloons",
  "תעודות": "medal", "לחופש הגדול": "beach", "מטרות": "target", "שמחה": "balloons",
  "פתיחה": "sunrise", "חברות וגיבוש": "heart", "למצוא את הטוב": "searchheart", "תחילת שנה": "sunrise",
  "אהבת ישראל": "heart", "כללי לערבים": "night", "נתינה": "gift", "תפילה": "book",
  "יום הולדת": "gift", "פרגון": "heart", "ארץ ישראל": "flag", "להוסיף אור": "candle",
  "לחץ חברתי": "note", "ענווה": "flower", "כללי": "trail"
};
// candidate scenes for a chupar: the category default first, then keyword matches as alternates
export function iconCycle(c) {
  const text = (c.title || "") + " " + c.text;
  const keys = [];
  if (c.category.includes("נופלים")) return [];
  let ck = CATEGORY[c.category];
  if (ck) keys.push(ck);
  for (const [words, key] of KEYWORDS) {
    if (keys.length >= 4) break;
    if (words.some((w) => text.includes(w)) && !keys.includes(key)) keys.push(key);
  }
  return keys;
}
