(() => {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) return;
  const THREE_DAYS = 3 * 24 * 60 * 60 * 1000;
  const last = Number(localStorage.getItem('installLastShown') || 0);
  if (Date.now() - last < THREE_DAYS) return;
  const isAdmin = location.pathname.endsWith('admin.html');
  const name = isAdmin ? 'ניהול הצ׳ופרון' : 'הצ׳ופרון';
  const bar = document.createElement('div');
  bar.className = 'installbar'; bar.hidden = true;
  bar.innerHTML = `<div class="t">הוסף את ${name} למסך הבית<small></small></div><button type="button" class="go">הוסף</button><button type="button" class="x" aria-label="סגירה">✕</button>`;
  document.body.insertBefore(bar,document.body.firstChild);
  const small = bar.querySelector('small'), go = bar.querySelector('.go');
  const markShown = () => localStorage.setItem('installLastShown', String(Date.now()));
  bar.querySelector('.x').onclick = () => { bar.hidden = true; markShown(); };
  let deferred = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; small.textContent = 'גישה מהירה, כמו אפליקציה'; bar.hidden = false; markShown(); });
  go.onclick = async () => {
    if (!deferred) return;
    deferred.prompt();
    const { outcome } = await deferred.userChoice;
    deferred = null; bar.hidden = true; markShown();
  };
  addEventListener('appinstalled', () => { bar.hidden = true; });
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (ios) { go.hidden = true; small.textContent = 'בספארי: שתף ← הוסף למסך הבית'; bar.hidden = false; markShown(); }
})();
