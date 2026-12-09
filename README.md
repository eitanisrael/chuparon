# הצ'ופרון למדריך

אתר סטטי (HTML, CSS ו-JavaScript רגיל, בלי build) עם Firebase להתחברות Google ולמסד הנתונים.
בלי הגדרת Firebase האתר עובד במצב הדגמה (הנתונים נשמרים רק בדפדפן).

## הרצה מקומית

    python3 -m http.server 8000

ואז לפתוח http://localhost:8000

## העלאה לאוויר, שלב אחרי שלב

### 1. פרויקט Firebase (חינם)
1. נכנסים ל-https://console.firebase.google.com ויוצרים פרויקט חדש (אפשר בלי Analytics).
2. Build > Authentication > Get started > Sign-in method > מפעילים Google, ובוחרים מייל תמיכה.
3. Build > Firestore Database > Create database (מצב production, מיקום europe-west או me-west1).
4. Project settings > General > Your apps > אייקון ה-Web (</>) > רושמים אפליקציה. מעתיקים את אובייקט ה-config.
5. מדביקים אותו ב-`js/config.js` (apiKey, authDomain, projectId, appId). אלה לא סודות, הם מיועדים להיות גלויים.

### 2. חוקי אבטחה
ב-Firestore > Rules מדביקים את כל התוכן של `firestore.rules` ולוחצים Publish.
(או: `npm i -g firebase-tools`, `firebase login`, `firebase deploy --only firestore:rules`.)
החוקים: הציבור קורא רק צ'ופרים מאושרים, משתמש מחובר יכול רק להוסיף צ'ופר ממתין, ורק `eitanisrael461@gmail.com` מנהל.

### 3. GitHub
1. יוצרים ריפו חדש (ריק) ב-GitHub.
2. מוציאים את ה-ZIP לתיקייה, ובאתר GitHub בוחרים "uploading an existing file" או דוחפים משורת הפקודה לפי ההוראות שמופיעות בריפו הריק.

### 4. GitHub Pages
1. בריפו: Settings > Pages > Source: Deploy from a branch > main / (root).
2. אחרי דקה האתר זמין ב-`https://USER.github.io/REPO/`.
3. חשוב: ב-Firebase > Authentication > Settings > Authorized domains מוסיפים את `USER.github.io` (ואת הדומיין שלך, אם יש), אחרת ההתחברות עם Google תיחסם.

### 5. ייבוא ראשוני
נכנסים ל-`/admin.html` עם חשבון המנהל ולוחצים "ייבוא ראשוני". זה טוען את 577 הצ'ופרים למסד. עושים את זה פעם אחת בלבד.

## ניהול שוטף
- צ'ופרים חדשים מופיעים בניהול תחת "ממתינים לאישור": אישור (אפשר לערוך לפני), או דחייה.
- אפשר להסתיר ולהחזיר כל צ'ופר.
- סטטיסטיקות: צפיות, העתקות, שיתופים, הורדות, צ'ופרים פופולריים, לפי נושא, ופעילות ב-30 ימים.

## מבנה
- `index.html`, `css/site.css`, `js/app.js`: האתר הציבורי (תפריט נושאים, גלילה בתוך נושא, חיפוש, הפתעה).
- `admin.html`, `css/admin.css`, `js/admin.js`: ניהול.
- `js/store.js`: חיבור לנתונים (Firebase או מצב הדגמה). `js/config.js`: הגדרות.
- `data/chuparim.json`: הצ'ופרים מהמסמך. `scripts/parse_doc.py`: מייצר אותו מחדש מ-Google Doc.
- `firestore.rules`, `firebase.json`.

## הערות
- מנהל מוגדר בשני מקומות: `js/config.js` ו-`firestore.rules`. מחליפים בשניהם.
- הקבצים "להורדה" (20) מקשרים ל-Drive. צריך שיהיו משותפים לכל מי שיש לו קישור.
- מעקב אחרי לחיצות הוא אנונימי לגולשים. אם מוסיפים מעקב לפי משתמש, כדאי להוסיף שורת פרטיות.
