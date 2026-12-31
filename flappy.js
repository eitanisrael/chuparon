(() => {
  'use strict';
  // Preview: the app's look for the score and the game-over screen.
  const style = document.createElement('style');
  style.textContent = [
    '.fl-scores{justify-content:center;inset-block-start:14px}',
    '.fl-scores>div{padding:0;background:none;border:0;box-shadow:none;gap:0}',
    '.fl-scores>div>span{display:none}',
    '.fl-scores>div:first-child output{font-size:46px;font-weight:900;line-height:1}',
    '.fl-scores>div:last-child{display:none}',
    '.fl-game[data-phase="over"] .fl-field::after{background:rgb(0 0 0 / .55)}',
    '.fl-final{font-size:30px;font-weight:900;line-height:1.15}',
    '.fl-instruction{font-size:17px;font-weight:700}'
  ].join('\n');
  document.head.appendChild(style);
  const game = document.getElementById('fl-game');
  const logo = document.getElementById('logo');
  if (!game || !logo) return;
  const el = s => game.querySelector(s);
  const field = el('.fl-field'), canvas = el('canvas'), ctx = canvas.getContext('2d');
  const close = el('.fl-close'), action = el('.fl-action');
  const layer = el('.fl-layer'), state = el('.fl-state'), hero = el('.fl-hero'), help = el('.fl-instruction');
  const scoreOut = el('.fl-score'), bestOut = el('.fl-best');
  const img = hero;
  const key = 'chuparon.flappy.best.v1';
  const ink = '#241d19';
  const patterns = [['#f9d45d','#ffefac','גיבוש'], ['#adddd0','#e0f3e6','טיולים'], ['#f9b9aa','#fde1d8','פרגון'], ['#c6bef1','#e9e2ff','רעיונות'], ['#add6f2','#d8eeff','פעולות']];
  const G = 1.9, JUMP = -.74, BIRD_X = .28, PIPE_W = .16, FIRST = 1.35, SPACE = .62, RAMP = 15;
  // Hitbox and pillar caps are the GiftUp engine's numbers: collision radius 0.030 of
  // the height (0.060 of the width at its fixed 0.5 aspect), caps overhanging 0.010 of
  // the width on each side and 0.026 of the height.
  const RY = .030, RX = .060, CAP_OVER = .010, CAP_H = .026;
  let phase = 'ready', width = 0, height = 0, frame = 0, last = 0;
  let position = .50, velocity = 0, score = 0, best = 0, index = 0, pipes = [], elapsed = 0;
  try { best = Math.max(0, parseInt(localStorage.getItem(key), 10) || 0); } catch {}
  function announce() { scoreOut.value = score; bestOut.value = best; }
  function saveBest() {
    if (score <= best) return;
    best = score;
    try { localStorage.setItem(key, String(best)); } catch {}
  }
  function resize() {
    if (!game.open) return;
    width = field.clientWidth; height = field.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  const rounded = (x,y,w,h,r) => { ctx.beginPath(); ctx.roundRect(x,y,w,h,r); };
  function spark(x,y,s,color) {
    ctx.beginPath(); ctx.moveTo(x,y-s); ctx.quadraticCurveTo(x+1,y-1,x+s,y);
    ctx.quadraticCurveTo(x+1,y+1,x,y+s); ctx.quadraticCurveTo(x-1,y+1,x-s,y);
    ctx.quadraticCurveTo(x-1,y-1,x,y-s); ctx.fillStyle=color; ctx.fill();
  }
  function backdrop() {
    ctx.fillStyle = '#fff4d9'; ctx.fillRect(0,0,width,height);
    ctx.beginPath();
    for (let y=13; y<height; y+=18) for (let x=13; x<width; x+=18) {ctx.moveTo(x+1,y);ctx.arc(x,y,1,0,Math.PI*2);}
    ctx.fillStyle = '#e9d6b1'; ctx.fill();
    spark(width*.17,height*.22,9,'#e9c883'); spark(width*.68,height*.16,6,'#e9c883');
    spark(width*.69,height*.74,9,'#e9c883'); spark(width*.12,height*.81,6,'#e9c883');
    ctx.strokeStyle='#e0cfae'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(0,height-1);ctx.lineTo(width,height-1);ctx.stroke();
  }
  function stack(x, y, edgeTop, colorIdx) {
    const [accent, pastel, label] = patterns[colorIdx % patterns.length];
    const w = PIPE_W * width, step = Math.max(21,Math.min(33,height*.052));
    const bodyHeight = (edgeTop ? y : height-y);
    if (bodyHeight <= 0) return;
    const rows = Math.ceil(bodyHeight/step);
    ctx.save();
    ctx.beginPath(); ctx.rect(x-1,edgeTop?0:y,w+5,bodyHeight);ctx.clip();
    for (let j=rows-1;j>=0;j--) {
      const cy=edgeTop ? y-(j+1)*step : y+j*step;
      // The outline on the opening ends exactly at the collision boundary.
      rounded(x+2, cy+1, w-1, step-2, 4); ctx.fillStyle=ink;ctx.fill();
      rounded(x+1, cy+1, w-3, step-3, 4); ctx.fillStyle=j%3===0?accent:pastel;ctx.fill();
      ctx.strokeStyle=ink; ctx.lineWidth=1.5;ctx.stroke();
      if(j===0 && w>=51){
        ctx.fillStyle=ink;ctx.font='800 11px Heebo, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,x+w*.51,cy+step*.5+1,w-7);
      } else {
        const iconX=x+w*.24, iconY=cy+step*.50;
        spark(iconX,iconY,2.5,ink);
        ctx.strokeStyle='#40332f88';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+w*.39,iconY-2);ctx.lineTo(x+w*.82,iconY-2);ctx.moveTo(x+w*.39,iconY+2);ctx.lineTo(x+w*.71,iconY+2);ctx.stroke();
      }
    }
    ctx.restore();
    // The cap sits on the opening edge and sticks out on both sides. It is part of the
    // hitbox in the GiftUp engine, so it is drawn rather than left invisible.
    const capH = CAP_H*height, over = CAP_OVER*width, capY = edgeTop ? y-capH : y;
    rounded(x+2-over, capY+1, w-1+over*2, capH-2, 4); ctx.fillStyle=ink; ctx.fill();
    rounded(x+1-over, capY+1, w-3+over*2, capH-3, 4); ctx.fillStyle=accent; ctx.fill();
    ctx.strokeStyle=ink; ctx.lineWidth=1.5; ctx.stroke();
  }
  function bird() {
    if (!img.complete || !img.naturalWidth) return;
    // The app draws the hedgehog 0.1395 of the screen height tall (spriteBase 0.0931
    // times its 1.4987 box) and tilts it with velocity*0.6 clamped to -0.5..0.9.
    const ih = height*.1395, s = ih*111/98;
    const cx = width*BIRD_X, cy=height*position;
    const angle = phase==='ready' ? 0 : Math.max(-.5,Math.min(.9,velocity*.6));
    ctx.save(); ctx.translate(cx,cy);ctx.rotate(angle);
    const iw=s;
    ctx.drawImage(img,-iw*.56,-ih*.52,iw,ih);
    ctx.restore();
  }
  function draw() {
    if (!width || !height) return;
    backdrop();
    const viewPipes = phase === 'ready' ? [{x:.035,g:.59,gap:.47,i:2},{x:.762,g:.43,gap:.39,i:0}] : pipes;
    for (const p of viewPipes) {
      stack(p.x*width,(p.g-p.gap/2)*height,true,p.i);
      stack(p.x*width,(p.g+p.gap/2)*height,false,p.i+1);
    }
    if (phase !== 'ready') bird();
  }
  function spawn(x) {
    // Difficulty comes from the score alone, the same ramp as the GiftUp engine: the
    // opening shrinks from 0.30 to 0.28 of the height by score 15 and stays there.
    const n = Math.min(score/RAMP,1);
    const gap=.30-.02*n;
    pipes.push({x,g:.28+Math.random()*.44,gap,i:index++,scored:false});
  }
  function hit() {
    for (const p of pipes) {
      const top = p.g - p.gap/2, bottom = p.g + p.gap/2;
      if (BIRD_X+RX > p.x && BIRD_X-RX < p.x+PIPE_W && (position-RY < top || position+RY > bottom)) return true;
      if (BIRD_X+RX > p.x-CAP_OVER && BIRD_X-RX < p.x+PIPE_W+CAP_OVER) {
        if (position-RY < top && position+RY > top-CAP_H) return true;
        if (position+RY > bottom && position-RY < bottom+CAP_H) return true;
      }
    }
    return false;
  }
  function step(dt) {
    elapsed += dt;
    velocity += G*dt; position += velocity*dt;
    const n = Math.min(score/RAMP,1);
    for(const p of pipes) p.x -= (.40+.04*n)*dt;
    if(position - RY < 0 || position + RY > 1 || hit()) {
      end(); return;
    }
    for (const p of pipes) if (!p.scored && p.x+PIPE_W < BIRD_X) {
      p.scored = true; score++; saveBest(); announce();
    }
    if(pipes[0]?.x+PIPE_W < -.05) pipes.shift();
    const back = pipes.at(-1);
    if(!back || back.x < 1-SPACE) spawn(back ? back.x+SPACE : FIRST);
  }
  function loop(t) {
    if (!game.open || phase!=='playing') return;
    if(last) {
      let dt=Math.min(.05,(t-last)/1000);
      while (dt>0 && phase==='playing') {const sub=Math.min(dt,1/120);step(sub);dt-=sub;}
    }
    last=t; draw();
    if (phase==='playing') frame=requestAnimationFrame(loop);
  }
  function ready() {
    cancelAnimationFrame(frame); last=0; elapsed=0;
    phase='ready'; game.dataset.phase=phase; position=.5; velocity=0; score=0; pipes=[]; index=0;
    hero.hidden=false; layer.hidden=false; state.textContent='מוכנים להמריא?';
    help.textContent='הקישו כדי לעוף בין הערימות'; action.textContent='מתחילים'; announce();
  }
  function start() {
    ready(); phase='playing'; game.dataset.phase=phase; layer.hidden=true;
    close.focus({preventScroll:true}); velocity=JUMP; spawn(FIRST);
    draw(); frame=requestAnimationFrame(loop);
  }
  function end() {
    phase='over'; game.dataset.phase=phase; hero.hidden=true; layer.hidden=false;
    state.textContent='נגמר';
    help.innerHTML='<b class="fl-final">ניקוד '+score+'</b><br>שיא '+best;
    action.textContent='משחק חדש'; action.focus({preventScroll:true});
  }
  function openGame() {
    if(game.open) return;
    ready(); game.showModal(); document.documentElement.classList.add('fl-modal-open'); resize();
    document.fonts?.ready.then(() => { if(game.open) draw(); });
  }
  logo.addEventListener('click',openGame);
  close.addEventListener('click',() => game.close());
  game.addEventListener('close', () => {
    cancelAnimationFrame(frame); phase='ready'; document.documentElement.classList.remove('fl-modal-open');
    if(!logo.hidden) logo.focus({preventScroll:true});
  });
  action.addEventListener('click',start);
  field.addEventListener('pointerdown',event => {
    if (event.target.closest('button,.fl-card') || !event.isPrimary || event.button!==0) return;
    if (phase==='playing') {event.preventDefault(); velocity=JUMP;}
    else if (phase==='ready' || phase==='over') {event.preventDefault();start();}
  });
  game.addEventListener('keydown',event => {
    if (!['Space','ArrowUp'].includes(event.code) || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (event.code==='Space' && event.target===action) return;
    if (phase==='playing' || (phase==='ready' && event.code==='ArrowUp')) {
      event.preventDefault();
      if (phase==='ready') start(); else velocity=JUMP;
    }
  });
  img.addEventListener('load', () => {if(game.open) draw();});
  new ResizeObserver(resize).observe(field);
  document.addEventListener('visibilitychange', () => { last = 0; });
})();
