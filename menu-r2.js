(function(){
  var b=document.getElementById('menuBtn'), d=document.getElementById('topMenu'), s=document.getElementById('navScrim'),
      c=document.getElementById('menuClose');
  if(!b||!d) return;
  function sync(){
    var dot=document.getElementById('menuDot'), meDot=document.getElementById('meDot');
    if(dot&&meDot) meDot.hidden=dot.hidden;
    var me=document.getElementById('meBtn'), msec=document.getElementById('meSec');
    if(me&&msec) msec.hidden=me.hidden;
    var al=document.getElementById('adminLink'), asec=document.getElementById('adminSec');
    if(al&&asec) asec.hidden=al.hidden;
    var ab=document.getElementById('authBtn');
    if(ab){ var l=ab.getAttribute('aria-label'); if(l) ab.title=l; }
  }
  function open(){
    sync();
    d.classList.add('open'); d.setAttribute('aria-hidden','false');
    if(s){ s.hidden=false; requestAnimationFrame(function(){ s.classList.add('on'); }); }
    b.setAttribute('aria-expanded','true');
    document.body.style.overflow='hidden';
    if(c) try{ c.focus({preventScroll:true}); }catch(e){}
  }
  function close(){
    d.classList.remove('open'); d.setAttribute('aria-hidden','true');
    if(s){ s.classList.remove('on'); setTimeout(function(){ s.hidden=true; },230); }
    b.setAttribute('aria-expanded','false');
    document.body.style.overflow='';
  }
  b.addEventListener('click',function(e){ e.stopPropagation(); if(d.classList.contains('open')) close(); else open(); });
  if(c) c.addEventListener('click', close);
  if(s) s.addEventListener('click', close);
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && d.classList.contains('open')) close(); });
  d.addEventListener('click',function(e){
    var t=e.target.closest('a,button');
    if(t && !/^(modToggle|authBtn|shareBtn)$/.test(t.id)) close();
  });
  var sh=document.getElementById('shareBtn');
  if(sh) sh.addEventListener('click', async function(){
    var p={title:"הצ'ופרון למדריך",text:"מאגר רעיונות לצ'ופרים למדריכים",url:location.origin+location.pathname};
    if(navigator.share){ try{ await navigator.share(p); }catch(e){} }
    else { window.open('https://wa.me/?text='+encodeURIComponent(p.text+' '+p.url),'_blank','noopener'); }
  });
  var h=document.getElementById('homeBtn');
  function homeVis(){ var x=location.hash; if(h) h.hidden=(!x||x==='#'||x==='#/'); }
  homeVis(); addEventListener('hashchange', homeVis);
  addEventListener('hashchange', close);
})();
