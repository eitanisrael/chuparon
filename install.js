(() => {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone || localStorage.getItem('installDismissed')) return;
  const isAdmin = location.pathname.endsWith('admin.html');
  const name = isAdmin ? 'ניהול הצ׳ופרון' : 'הצ׳ופרון';
  const bar = document.createElement('div');
  bar.className = 'installbar'; bar.hidden = true;
  bar.innerHTML = `<div class="t">הוסף את ${name} למסך הבית<small></small></div><button type="button" class="go">הוסף</button><button type="button" class="x" aria-label="סגירה">✕</button>`;
  document.body.insertBefore(bar,document.body.firstChild);
  const small = bar.querySelector('small'), go = bar.querySelector('.go');
  bar.querySelector('.x').onclick = () => { bar.hidden = true; localStorage.setItem('installDismissed','1'); };
  let deferred = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; small.textContent = 'גישה מהירה, כמו אפליקציה'; bar.hidden = false; });
  go.onclick = async () => {
    if (!deferred) return;
    deferred.prompt();
    const { outcome } = await deferred.userChoice;
    deferred = null; bar.hidden = true;
    if (outcome === 'dismissed') localStorage.setItem('installDismissed','1');
  };
  addEventListener('appinstalled', () => { bar.hidden = true; });
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (ios) { go.hidden = true; small.textContent = 'בספארי: שתף ← הוסף למסך הבית'; bar.hidden = false; }
})();
