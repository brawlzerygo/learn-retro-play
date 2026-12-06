// Learn Retro Play, refreshed look (preview only; see js/skin.js): Pick your deck, the loading screen and the results screen,
// built from the mock-ups (mockups/ui-revamp: deck, load, results). The real screens stay underneath and keep every job: what is
// drawn here either restyles the real buttons (css/skin-deck.css) or passes its click to them (data-c).
(function () {
  const M = () => document.documentElement.classList.contains('m');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ic = id => `<svg viewBox="0 0 24 24"><use href="#i-${id}"/></svg>`;
  const shown = e => !!e && !e.hidden && getComputedStyle(e).display !== 'none';
  const px = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  const CROPS = () => new Set([...(self.TILE_ART || []), ...(self.CUT_ART || [])].map(Number));
  const artBg = id => CROPS().has(+id) ? `background:#000 url(assets/art/${id}.webp) center/cover` : `background:#000 url(img/${id}.webp) 50% 30%/135% auto`;
  // The mock-up's wooden TV with its control strip: at the side on the web (the screen gives up 118px), along the bottom when asked
  // (grow: the set gets taller; else the screen gives up the strip's height). b scales the frame like the mock-up's own factor.
  function tv(x, y, w, h, o) {
    const m = M(), b = o.b || 1, bi = o.bi || 22 * b, si = o.si || 38 * b, side = !m && o.ctl !== 'bottom', P = side ? 118 : (m ? 30 : 60), k = side ? 54 : P * .62;
    let sw = w - 2 * si, sh = h - 2 * si, th = h, bh = h - 2 * bi;
    if (side) sw -= P; else if (o.grow) { th += P; bh += P; } else sh -= P;
    const kn = d => `<div class="kn" style="width:${k}px;height:${k}px;transform:rotate(${d}deg)"></div>`, bt = n => Array.from({ length: n }, () => `<div class="bt" style="width:${side ? 34 : P * .5}px;height:${side ? 12 : P * .22}px"></div>`).join(''), led = `<div class="led" style="width:${m ? 7 : 11}px;height:${m ? 7 : 11}px"></div>`;
    const ctl = side ? `<div class="tvc side" style="${px(si + sw, si + 14, P, sh - 28)}">${kn(0)}${kn(55)}<div class="gr"></div>${bt(1)}${bt(1)}${led}</div>`
      : `<div class="tvc bot" style="${px(si + 8, si + sh + (m ? 3 : 6), sw - 16, P)}">${m ? '' : '<div class="br">LEARN RETRO</div>'}<div class="gr"></div>${bt(m ? 2 : 3)}${kn(0)}${kn(55)}${led}</div>`;
    return `<div class="tv ${o.cls || ''}" style="${px(x, y, w, th)};${o.r ? `border-radius:${o.r}px` : ''}"><div class="bez" style="${px(bi, bi, w - 2 * bi, bh)};${o.br ? `border-radius:${o.br}px` : ''}"></div><div class="scr" style="${px(si, si, sw, sh)};${o.sr ? `border-radius:${o.sr}px;` : ''}${o.bg || ''}">${o.inner || ''}</div>${ctl}</div>`;
  }
  const layer = (s, cls) => { let d = s.querySelector(':scope > .' + cls); if (!d) { d = document.createElement('div'); d.className = 'skh skv ' + cls; s.appendChild(d); d.addEventListener('click', e => { const k = e.target.closest('[data-c]'); if (!k) return; const r = document.querySelector(k.dataset.c); if (r) r.click(); }); } return d; };

  /* ---------- LOADING (mock-up: load). The game's own words and its coin toss sit on the TV screen. ---------- */
  let tick = 0;
  function load() {
    const s = document.getElementById('s-load'); if (!s) return;
    const m = M(), state = 'v1|' + m; const d = layer(s, 'skl'); s.classList.add('skd2'); s.classList.toggle('lng', (document.getElementById('loadTxt')?.textContent || '').trim().length > 17);
    if (d.dataset.state !== state) { d.dataset.state = state;
      const b = m ? .42 : 1, inner = `<div class="osd" style="left:${30 * b}px;top:${24 * b}px;font-size:${26 * b}px">REW</div><div class="osd ctr" style="right:${30 * b}px;top:${24 * b}px;font-size:${26 * b}px">0:07:31</div>
        <div style="position:absolute;left:0;right:0;top:36%;z-index:2"><div class="stripes" style="height:${46 * b}px"></div></div>
        <div class="lbar" style="left:20%;right:20%;bottom:${60 * b}px;height:${18 * b}px;border:${3 * b}px solid #fff6e8"><i></i></div>`;
      d.innerHTML = m ? tv(10, 250, 370, 290, { b, r: 22, bg: 'background:#101a3a', inner }) : tv(370, 110, 1180, 800, { b, bg: 'background:#101a3a', inner }); }
    // the tape counter runs back only while the screen is up
    const on = s.classList.contains('on');
    if (on && !tick) { let n = 451; const c = () => d.querySelector('.ctr'); const bar = d.querySelector('.lbar i'); if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }
      tick = setInterval(() => { if (!s.classList.contains('on') || document.hidden) return; n = n > 0 ? n - 1 : 451; const e = c(); if (e) e.textContent = `0:${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`; }, 110); }
    else if (!on && tick) { clearInterval(tick); tick = 0; }
  }

  /* ---------- RESULTS (mock-up: results). The result goes on the TV; numbers, review and keys are the real ones, restyled. ---------- */
  function results() {
    const s = document.getElementById('s-results'); if (!s) return; const hero = s.querySelector('#resHero'); if (!hero || !hero.children.length) return;
    const m = M(), cap = (hero.querySelector('.cap')?.textContent || '').trim(), big = (hero.querySelector('.disp')?.textContent || '').trim(), why = (hero.querySelector('p')?.textContent || '').trim(), lose = hero.classList.contains('lose');
    // the picture is the player's deck picture, as the deck screen shows it
    const yd = window.__lr && window.__lr.D && window.__lr.D.youDeck, col = document.querySelector('#dkCols .dcol[data-side=you]'), ci = col && col.querySelector('i[style*=webp]');
    const id = ci && (!yd || (col.querySelector('b')?.textContent || '') === yd.name) ? 'background-color:#000;' + ci.getAttribute('style') : artBg((yd && yd.main && yd.main[0]) || 72989439);
    const xb = document.querySelector('#resXp'), xp = shown(xb) ? (xb.querySelector('.xptot b')?.textContent || '').trim() : '';
    const state = [m, cap, big, why, lose, id, xp].join('|'); const d = layer(s, 'skr'); s.classList.add('skd2');
    if (d.dataset.state === state) return; d.dataset.state = state;
    const b = m ? .4 : 1, inner = `<div class="osd" style="left:${26 * b}px;top:${20 * b}px;font-size:${22 * b}px">${esc(cap.toUpperCase())}</div>${xp ? `<div class="osd" style="right:${26 * b}px;top:${20 * b}px;font-size:${22 * b}px;color:#ffb21f">${esc(/xp/i.test(xp) ? xp : xp + ' XP')}</div>` : ''}
      <div style="position:absolute;left:0;right:0;top:${54 * b}%;z-index:2"><div class="stripes" style="height:${30 * b}px"></div></div>
      <h1 class="${lose ? 'lose' : ''}" style="left:0;right:0;text-align:center;bottom:${150 * b}px;font-size:${(big.length > 8 ? 112 : 150) * b}px;text-shadow:0 ${7 * b}px 0 ${lose ? '#1f4f8a' : '#c2410c'},0 ${14 * b}px 0 ${lose ? '#0b1c33' : '#3a1407'}">${esc(big.toUpperCase())}</h1>
      <p style="left:${m ? 10 : 40}px;right:${m ? 10 : 40}px;text-align:center;bottom:${m ? 37 : 92}px;font-size:${m ? 10 : 24}px">${esc(why)}</p>`;
    d.innerHTML = m ? tv(10, 14, 370, 270, { b, bi: 12, si: 20, r: 22, br: 16, sr: 14, bg: id, inner }) : tv(40, 40, 1100, 810, { b, bg: id, inner });
  }

  const go = () => { for (const f of [load, results, window.__skDeck]) try { f && f(); } catch (e) { console.warn('skin deck', e); } };
  window.__skDeckGo = go;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  let t = 0; const later = () => { if (!t) t = setTimeout(() => { t = 0; go(); }, 90); };   // never pushed back by a busy page
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  addEventListener('resize', later);
})();
