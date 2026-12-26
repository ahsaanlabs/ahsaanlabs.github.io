/* ---------- guided tour engine (shared by labs) ----------
   LabTour.setup({id, name, prepare, steps}) shows the welcome pop-up (until the tour is
   finished or "Don't show this again" is ticked) and adds a "Tutorial" button to the header.
   A step: {sel (string or function), title, text, click:true, use:true (the target stays usable),
   done() (advance when it becomes true), act, lock, before(), wait}.
   LabTour.tab(key, tour) adds a tour for one tab of the lab; it is offered on the first visit */
(function () {
  'use strict';
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  };
  var UI = {
    hello: 'Welcome to the {n}',
    intro: 'New here? A short guided tour shows you where to click, what happens next and why. It takes about 3 minutes.',
    take: 'Take the tutorial', rec: 'Recommended',
    own: 'Try on my own', never: "Don't show this again",
    later: 'You can start it any time from the Tutorial button at the top.',
    back: 'Back', next: 'Next', done: 'Finish', skip: 'End tour',
    skipStep: 'Skip step', step: 'Step {i} of {t}'
  };
  var tr = function (v) { return (typeof v === 'function' ? v() : v) || ''; };
  var el = function (tag, cls, parent) { var n = document.createElement(tag); if (cls) n.className = cls; (parent || document.body).appendChild(n); return n; };
  var main = null, tabs = {}, follow = null, cfg = null, idx = 0, live = false, dims = [], ring = null, card = null, target = null, onClick = null, timer = null, shown = null;

  /* ---- welcome pop-up ---- */
  function hello(t) {
    if (document.querySelector('.tg-hello') || live) return;
    cfg = t || main;
    document.body.classList.add('tg-live');
    var wrap = el('div', 'tg-hello'); wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', 'Tutorial');
    var box = el('div', 'tg-box', wrap), never = false;
    function draw() {
      var logo = document.querySelector('.al-brand svg');
      box.innerHTML = (logo ? logo.outerHTML.replace('<svg', '<svg class="tg-logo"') : '') +
        '<h3>' + (cfg.title ? tr(cfg.title) : tr(UI.hello).replace('{n}', cfg.name)) + '</h3><p>' + tr(cfg.intro || UI.intro) + '</p>' +
        '<button class="pri tg-main">' + tr(UI.take) + '<span class="tg-rec">' + tr(UI.rec) + '</span></button>' +
        '<button class="tg-alt">' + tr(UI.own) + '</button>' +
        '<div class="tg-foot"><label><input type="checkbox"' + (never ? ' checked' : '') + '> ' + tr(UI.never) + '</label>' + '</div>' +
        '<div class="tg-foot" style="justify-content:center;margin-top:10px;font-size:12px">' + tr(UI.later) + '</div>';
      box.querySelector('input').onchange = function (e) { never = e.target.checked; };
      var mine = cfg; box.querySelector('.tg-main').onclick = function () { close(); start(mine); };
      box.querySelector('.tg-alt').onclick = close;
      box.querySelector('.tg-main').focus();
    }
    function close() { if (never) store.set('al-tour-' + cfg.id, 'never'); document.body.classList.remove('tg-live'); wrap.remove(); document.removeEventListener('keydown', esc, true); }
    function esc(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', esc, true);
    draw();
  }

  /* ---- spotlight ---- */
  function find(s) { var q = typeof s.sel === 'function' ? s.sel() : s.sel; return !q ? null : (typeof q === 'string' ? document.querySelector(q) : q); }
  function visible(n) { if (!n) return false; var r = n.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(n).visibility !== 'hidden'; }
  function place() {
    if (!live) return;
    var s = cfg.steps[idx], vw = innerWidth, vh = innerHeight, r = null;
    target = find(s);
    if (visible(target)) { var b = target.getBoundingClientRect(); r = { l: Math.max(0, b.left - 6), t: Math.max(0, b.top - 6), r: Math.min(vw, b.right + 6), b: Math.min(vh, b.bottom + 6) }; }
    var set = function (n, l, t, w, h) { n.style.left = l + 'px'; n.style.top = t + 'px'; n.style.width = Math.max(0, w) + 'px'; n.style.height = Math.max(0, h) + 'px'; };
    if (r) {
      set(dims[0], 0, 0, vw, r.t); set(dims[1], 0, r.b, vw, vh - r.b); set(dims[2], 0, r.t, r.l, r.b - r.t); set(dims[3], r.r, r.t, vw - r.r, r.b - r.t);
      ring.style.display = ''; set(ring, r.l, r.t, r.r - r.l - 4, r.b - r.t - 4);
      /* a step that only explains must not let clicks through */
      ring.style.pointerEvents = s.click || s.use || s.done ? 'none' : 'auto';
    } else {
      set(dims[0], 0, 0, vw, vh); [1, 2, 3].forEach(function (i) { set(dims[i], 0, 0, 0, 0); }); ring.style.display = 'none';
    }
    /* phone: the card is a bottom sheet; it moves to the top when the target sits low on the screen */
    if (vw <= 700) { card.classList.toggle('top', !!r && (r.t + r.b) / 2 > vh * .55); return; }
    var cw = card.offsetWidth, ch = card.offsetHeight, x, y, G = 16;
    if (!r) { x = (vw - cw) / 2; y = (vh - ch) / 2; }
    else if (vh - r.b >= ch + G) { x = r.l; y = r.b + G; }
    else if (r.t >= ch + G) { x = r.l; y = r.t - ch - G; }
    else if (vw - r.r >= cw + G) { x = r.r + G; y = r.t; }
    else if (r.l >= cw + G) { x = r.l - cw - G; y = r.t; }
    else { x = vw - cw - G; y = vh - ch - G; }
    card.style.left = Math.max(12, Math.min(vw - cw - 12, x)) + 'px';
    card.style.top = Math.max(12, Math.min(vh - ch - 12, y)) + 'px';
  }
  function drawCard() {
    var s = cfg.steps[idx], n = cfg.steps.length, last = idx === n - 1, lock = s.lock ? tr(s.lock) : '';
    card.innerHTML = '<div class="tg-top"><span class="tg-count">' + tr(UI.step).replace('{i}', idx + 1).replace('{t}', n) + '</span>' + '</div>' +
      '<h4>' + tr(s.title) + '</h4><p>' + tr(s.text) + '</p>' +
      (s.act ? '<div class="tg-do">👉 ' + tr(s.act) + '</div>' : '') +
      (lock ? '<div class="tg-lock">' + lock + '</div>' : '') +
      '<div class="tg-bar">' + cfg.steps.map(function (_, i) { return '<i class="' + (i <= idx ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="tg-nav"><button class="skip">' + tr(UI.skip) + '</button>' +
      (s.extra ? '<button class="pri x">' + tr(s.extra.label) + '</button>' : '') +
      '<button class="b"' + (idx === 0 ? ' disabled' : '') + '>' + tr(UI.back) + '</button>' +
      '<button class="' + (s.click || s.extra ? '' : 'pri ') + 'n">' + tr(last ? UI.done : s.click ? UI.skipStep : UI.next) + '</button></div>';
    card.querySelector('.skip').onclick = function () { stop(false); };
    card.querySelector('.b').onclick = function () { show(idx - 1); };
    card.querySelector('.n').onclick = function () { if (last) stop(true); else show(idx + 1); };
    if (s.extra) card.querySelector('.x').onclick = function () { stop(true); s.extra.run(); };
    ring.classList.toggle('click', !!s.click);
  }
  function unhook() { if (onClick) { ['click', 'change', 'input'].forEach(function (n) { document.removeEventListener(n, onClick, true); }); onClick = null; } clearTimeout(timer); }
  function show(i) {
    unhook();
    idx = Math.max(0, Math.min(cfg.steps.length - 1, i));
    var s = cfg.steps[idx], mine = {}; shown = mine;
    try { if (s.before) s.before(); } catch (e) { console.warn(e); }
    drawCard();
    setTimeout(function () {
      if (!live || shown !== mine) return;
      var t = find(s);
      if (visible(t) && getComputedStyle(t).position !== 'fixed' && !t.closest('.floating')) {
        var b = t.getBoundingClientRect(), phone = innerWidth <= 700;
        var want = phone || b.height > innerHeight * .35 ? 76 : Math.max(80, (innerHeight - b.height) / 2);
        window.scrollBy({ top: b.top - want, behavior: 'instant' });
      }
      place();
      /* follow the user's own actions: move on when the step is done, and re-place after redraws */
      onClick = function (e) {
        if (card.contains(e.target)) return;
        var tg = find(s), inside = tg && tg.contains(e.target);
        clearTimeout(timer);
        timer = setTimeout(function () {
          if (!live || shown !== mine) return;
          if ((s.click && inside && e.type === 'click') || (s.done && s.done())) show(idx + 1); else place();
        }, s.after || (s.click ? 900 : 600));
      };
      ['click', 'change', 'input'].forEach(function (n) { document.addEventListener(n, onClick, true); });
    }, s.wait || 60);
  }
  function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); stop(false); } }
  function start(t) {
    if (live) return; live = true; cfg = t || main;
    document.body.classList.add('tg-live');
    dims = [0, 1, 2, 3].map(function () { return el('div', 'tg-dim'); });
    ring = el('div', 'tg-ring'); card = el('div', 'tg-card'); card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Tutorial step');
    addEventListener('resize', place); addEventListener('scroll', place, true); document.addEventListener('keydown', onKey, true);
    try { if (cfg.prepare) cfg.prepare(); } catch (e) { console.warn(e); }
    show(0);
    /* pages redraw and resize under the tour: keep the spotlight on its target */
    follow = setInterval(place, 350);
  }
  function stop(finished) {
    live = false; unhook(); clearInterval(follow);
    document.body.classList.remove('tg-live');
    removeEventListener('resize', place); removeEventListener('scroll', place, true); document.removeEventListener('keydown', onKey, true);
    dims.concat([ring, card]).forEach(function (n) { if (n) n.remove(); });
    if (finished) store.set('al-tour-' + cfg.id, 'done');
    try { if (cfg.finish) cfg.finish(); } catch (e) { console.warn(e); }
  }
  function here() { return (main && main.tabName && tabs[main.tabName()]) || null; }
  function seen(t) { var v = store.get('al-tour-' + t.id); return v === 'done' || v === 'never'; }
  function setup(c) {
    main = cfg = c;
    var head = document.querySelector('.al-shell');
    if (head) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tg-open'; b.textContent = '? Tutorial';
      b.onclick = function () { start(here() || main); };
      head.insertBefore(b, head.querySelector('.al-pf'));
    }
    if (!seen(c)) setTimeout(function () { hello(here() || main); }, 700);
    /* first visit to a tab that has its own tour */
    document.addEventListener('click', function (e) {
      if (live || !(e.target.closest && e.target.closest('#tabs .tab'))) return;
      setTimeout(function () { var t = here(); if (t && !live && !seen(t)) hello(t); }, 600);
    });
  }
  function tab(key, t) { tabs[key] = t; }
  window.LabTour = { setup: setup, tab: tab, start: function (key) { start(typeof key === 'string' ? tabs[key] : key); }, hello: hello, stop: stop, state: function () { return { live: live, i: idx, n: cfg ? cfg.steps.length : 0, id: cfg && cfg.id }; } };
})();
