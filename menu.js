(function(){var b=document.getElementById('menuBtn'),m=document.getElementById('topMenu');
function close(){m.hidden=true;b.setAttribute('aria-expanded','false')}
b.addEventListener('click',function(e){e.stopPropagation();m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden))});
document.addEventListener('click',function(e){if(!m.hidden&&!m.contains(e.target))close()});
m.addEventListener('click',function(){close()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
var h=document.getElementById('homeBtn');function homeVis(){var x=location.hash;h.hidden=(!x||x==='#'||x==='#/')}homeVis();addEventListener('hashchange',homeVis);
document.getElementById('shareBtn').addEventListener('click',async function(){var d={title:"הצ'ופרון למדריך",text:"מאגר רעיונות לצ'ופרים למדריכים",url:location.origin+location.pathname};if(navigator.share){try{await navigator.share(d)}catch(e){}}else{window.open('https://wa.me/?text='+encodeURIComponent(d.text+' '+d.url),'_blank','noopener')}});
})();
