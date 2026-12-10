// B/W line icons for printed notes, style-matched to the site (24x24, stroke).
const S = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
export const ICONS = {
  fire: S('<path d="M12 4c2 2 4 3.6 4 6.4a4 4 0 0 1-8 0c0-1.4.6-2.4 1.3-3.2.1 1 .7 1.6 1.5 1.7-.4-1.6 0-3.4 1.2-4.9z"/><path d="M5 20l14-2.5M5 17.5L19 20"/>'),
  tent: S('<path d="M3 20L12 5l9 15z"/><path d="M10 20l2-5 2 5"/>'),
  backpack: S('<rect x="6" y="7" width="12" height="14" rx="4"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/><path d="M9 12h6v4H9z"/>'),
  mountain: S('<path d="M3 20L10 7l4 7 3-4 4 10z"/><circle cx="18" cy="5.5" r="1.6"/>'),
  compass: S('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2.3 4.7-4.7 2.3 2.3-4.7z"/>'),
  candle: S('<path d="M12 3c1.1 1.1 1.8 2 1.8 3a1.8 1.8 0 0 1-3.6 0c0-1 .7-1.9 1.8-3z"/><path d="M8 11h8v9H8z"/><path d="M6 20h12"/>'),
  tree: S('<path d="M12 3l5 7h-3l4 6H6l4-6H7z"/><path d="M12 16v5"/><path d="M9 21h6"/>'),
  sun: S('<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M19.4 4.6l-1.8 1.8M6.4 17.6l-1.8 1.8"/>'),
  moon: S('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>'),
  star: S('<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2-5.6-3-5.6 3 1.2-6.2L3 9.5l6.3-.8z"/>'),
  drop: S('<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>'),
  map: S('<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'),
  flag: S('<path d="M5 21V4"/><path d="M5 4c4-2 8 2 14 0v9c-6 2-10-2-14 0"/>'),
  music: S('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
  ball: S('<circle cx="12" cy="12" r="9"/><path d="M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18M3.5 9h17M3.5 15h17"/>'),
  aid: S('<rect x="4" y="6" width="16" height="14" rx="3"/><path d="M12 10v6M9 13h6M9 6V4h6v2"/>'),
  camera: S('<rect x="3" y="8" width="18" height="12" rx="3"/><circle cx="12" cy="14" r="3.5"/><path d="M8 8l1.5-3h5L16 8"/>'),
  book: S('<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>'),
  flower: S('<circle cx="12" cy="7" r="2.5"/><circle cx="17" cy="12" r="2.5"/><circle cx="12" cy="17" r="2.5"/><circle cx="7" cy="12" r="2.5"/><circle cx="12" cy="12" r="1.6"/>'),
  medal: S('<circle cx="12" cy="14" r="5"/><path d="M8.5 9.5L6 3h4.5L12 7l1.5-4H18l-2.5 6.5"/>'),
  megaphone: S('<path d="M4 10v6l4 1V9z"/><path d="M8 9l12-4v16L8 17"/><path d="M12 18l.8 3"/>'),
  pot: S('<path d="M5 10h14v6a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5z"/><path d="M3 10h18"/><path d="M9 4c1.5 1.2 4.5 1.2 6 0"/>'),
  kite: S('<path d="M12 3l7 7-7 7-7-7z"/><path d="M12 3v14M5 10h14"/><path d="M12 17c0 2.5-1.5 3.5-3 4"/>'),
  cards: S('<rect x="5" y="7" width="9" height="13" rx="2" transform="rotate(-10 9.5 13.5)"/><rect x="11" y="5" width="9" height="13" rx="2" transform="rotate(10 15.5 11.5)"/>'),
  balloon: S('<path d="M12 3a6 6 0 0 1 6 6c0 4-3.5 7-6 7s-6-3-6-7a6 6 0 0 1 6-6z"/><path d="M11 16h2l-.7 2h-.6z"/><path d="M12 18c0 1.5-1 1.8-1 3"/>'),
  gift: S('<rect x="4" y="10" width="16" height="11" rx="1.5"/><path d="M12 10v11M4 14.5h16"/><circle cx="8.5" cy="7" r="2.2"/><circle cx="15.5" cy="7" r="2.2"/>'),
  mask: S('<path d="M4 5h16v6c0 5-3.5 8-8 8s-8-3-8-8z"/><path d="M8 10h2.5M13.5 10H16M9 14.5c2 1.5 4 1.5 6 0"/>'),
  palette: S('<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.5-1.2.3-2.5 1.7-2.5H18a3 3 0 0 0 3-3c0-6-4-10.5-9-10.5z"/><circle cx="7.5" cy="10.5" r="1.2" fill="currentColor"/><circle cx="11" cy="7.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor"/>'),
  scissors: S('<circle cx="6" cy="6.5" r="2.5"/><circle cx="6" cy="17.5" r="2.5"/><path d="M8.2 8.2L20 17M8.2 15.8L20 7"/>'),
  note: S('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12h7M9 16h7"/>'),
  lightbulb: S('<path d="M12 3a6 6 0 0 1 3.5 10.9c-.8.6-1.5 1.3-1.5 2.1h-4c0-.8-.7-1.5-1.5-2.1A6 6 0 0 1 12 3z"/><path d="M10 19h4M10.5 21.5h3"/>'),
  footprints: S('<ellipse cx="9" cy="8" rx="2.6" ry="4"/><ellipse cx="15" cy="16" rx="2.6" ry="4"/>'),
  sign: S('<path d="M12 3v18"/><path d="M12 5h7l2 2.5-2 2.5h-7z"/><path d="M12 12H5l-2 2.5L5 17h7z"/>'),
  bus: S('<rect x="4" y="4" width="16" height="13" rx="3"/><path d="M4 10.5h16"/><path d="M8 21v-3.5M16 21v-3.5"/><circle cx="8" cy="14" r="1" fill="currentColor"/><circle cx="16" cy="14" r="1" fill="currentColor"/>'),
  target: S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>'),
  magen: S('<path d="M12 3l7.8 13.5H4.2z"/><path d="M12 21L4.2 7.5h15.6z"/>'),
  search: S('<circle cx="11" cy="11" r="6.5"/><path d="M20.5 20.5L16 16"/>'),
  flashlight: S('<path d="M8 9L10 3h4l2 6z"/><rect x="9" y="9" width="6" height="12" rx="2"/><path d="M12 12.5v3"/>'),
  heart: S('<path d="M12 20.5s-8-4.9-8-11A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20 9.5c0 6.1-8 11-8 11z"/>')
};
const KEYWORDS = [
  [["מדורה", "אש ", "אש."], "fire"],
  [["אוהל", "סוכה"], "tent"],
  [["תרמיל"], "backpack"],
  [["הר ", "טיפוס", "מצוק", "מעלה"], "mountain"],
  [["מצפן", "ניווט"], "compass"],
  [["נר ", "נרות", "זיכרון", "יזכור", "נופל"], "candle"],
  [["עץ", "נטיע", "שתיל", "טו בשבט"], "tree"],
  [["שמש", "קייץ", "חוף ", "ים "], "sun"],
  [["לילה", "ירח"], "moon"],
  [["כוכב"], "star"],
  [["מים", "בריכה", "גשם", "שתייה"], "drop"],
  [["מפה"], "map"],
  [["דגל"], "flag"],
  [["שיר", "שירה", "גיטרה", "מוסיקה", "זמר", "ריקוד"], "music"],
  [["כדור", "ספורט"], "ball"],
  [["עזרה ראשונה", "פציעה"], "aid"],
  [["תמונה", "מצלמה", "צילום"], "camera"],
  [["ספר", "סיפור", "תפילה"], "book"],
  [["פרח"], "flower"],
  [["תעודה", "מדליה", "פרס"], "medal"],
  [["מגאפון"], "megaphone"],
  [["בישול", "מרק", "אוכל", "פיתות", "שקשוקה"], "pot"],
  [["עפיפון"], "kite"],
  [["קלפים", "קלף "], "cards"],
  [["בלון"], "balloon"],
  [["מתנה"], "gift"],
  [["הצגה", "תיאטרון", "מסכה", "סצנה"], "mask"],
  [["ציור", "צבע", "צובעים", "מציירים"], "palette"],
  [["מספריים", "גוזרים", "גזירה"], "scissors"],
  [["פתק", "נייר"], "note"],
  [["רעיון"], "lightbulb"],
  [["הליכה", "צעדים", "רגליים"], "footprints"],
  [["שלט"], "sign"],
  [["אוטובוס"], "bus"],
  [["מטרה", "יעד"], "target"],
  [["מגן דוד", "ישראל"], "magen"],
  [["מחפשים", "חיפוש", "אוצר"], "search"],
  [["פנס"], "flashlight"],
  [["לב", "אהבה"], "heart"]
];
const CATEGORY = {
  "למחנה": "fire", "לנטיעות": "tree", "למסע פסח": "backpack", "למסע סוכות": "tent",
  "לאוטובוס": "bus", "חודש ארגון": "flag", "חנוכה": "magen", "פרידה": "heart",
  "תעודות": "medal", "לחופש הגדול": "sun", "מטרות": "target", "שמחה": "balloon",
  "פתיחה": "star", "חברות וגיבוש": "heart", "למצוא את הטוב": "search", "תחילת שנה": "note",
  "אהבת ישראל": "magen", "כללי לערבים": "moon", "נתינה": "gift", "תפילה": "book",
  "יום הולדת": "gift", "פרגון": "heart", "ארץ ישראל": "magen", "להוסיף אור": "lightbulb",
  "לחץ חברתי": "note", "ענווה": "flower", "כללי": "footprints"
};
// candidate icons for a chupar: keyword matches first, then category default, then a generic note
export function iconCycle(c) {
  const text = (c.title || "") + " " + c.text;
  const keys = [];
  for (const [words, key] of KEYWORDS) {
    if (words.some((w) => text.includes(w)) && !keys.includes(key)) keys.push(key);
    if (keys.length >= 3) break;
  }
  let ck = c.category.includes("נופלים") ? "candle" : CATEGORY[c.category];
  if (ck && !keys.includes(ck)) keys.push(ck);
  if (!keys.length) keys.push("note");
  return keys;
}
