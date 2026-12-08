/* Ahsaan Labs home page: theme, mobile menu, reveal, live network demo,
   learning framework, applications, subscribe form, GitHub stars. No dependencies. */
(function () {
  'use strict';

  /* ---------- configuration (edit here) ---------- */
  var SITE = {
    claimTop: "Pakistan's 1st",
    claimSub: 'interactive, open-source AI visualization platform',
    socials: [
      { name: 'GitHub', url: 'https://github.com/asifahsaan', d: 'M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.6.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z' },
      { name: 'LinkedIn', url: 'https://www.linkedin.com/in/asifahsaan', d: 'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.9-1.8-2.9s-2 1.4-2 2.8V21h-4z' }
    ]
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- theme + menu ---------- */
  $('#themeBtn').addEventListener('click', function () {
    var t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('al-theme', t); } catch (e) { }
  });
  var menu = $('#menuBtn'), links = $('#navLinks');
  menu.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  links.addEventListener('click', function (e) { if (e.target.tagName === 'A') { links.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });
  $('#claimTop').textContent = SITE.claimTop; $('#claimSub').textContent = SITE.claimSub;

  /* ---------- reveal on scroll ---------- */
  if (reduce || !('IntersectionObserver' in window)) document.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .08, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });
  }

  var typed = $('#typed');
  if (typed) { if (reduce || !('IntersectionObserver' in window)) typed.classList.add('in'); else { var to = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { typed.classList.add('in'); to.disconnect(); } }, { threshold: .5 }); to.observe(typed); } }

  /* ---------- particle network (hero + community panel), like the portfolio ---------- */
  function particles(canvas, density, maxN) {
    if (!canvas) return;
    var x = canvas.getContext('2d'), W = 0, H = 0, P = [], m = { x: -999, y: -999 }, run = true;
    function size() {
      var r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height;
      canvas.width = W * d; canvas.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
      var n = Math.round(Math.min(maxN, W * H / density));
      P = Array.from({ length: n }, function (_, i) { return { x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, v: i % 7 === 0 }; });
    }
    function cols() { var s = getComputedStyle(canvas); return [s.getPropertyValue('--particle-line').trim(), s.getPropertyValue('--particle').trim()]; }
    var host = canvas.parentElement;
    host.addEventListener('pointermove', function (e) { var r = canvas.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; });
    host.addEventListener('pointerleave', function () { m.x = m.y = -999; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { run = e[0].isIntersecting; }).observe(canvas);
    function frame() {
      if (run) {
        x.clearRect(0, 0, W, H); var c = cols(), i, p;
        for (i = 0; i < P.length; i++) {
          p = P[i];
          if (!reduce) {
            p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
            var dx = p.x - m.x, dy = p.y - m.y, dd = Math.hypot(dx, dy); if (dd < 120 && dd > 0) { p.x += dx / dd * .9; p.y += dy / dd * .9; }
          }
        }
        for (i = 0; i < P.length; i++) {
          p = P[i];
          for (var j = i + 1; j < P.length; j++) { var q = P[j], d = Math.hypot(p.x - q.x, p.y - q.y); if (d < 130) { x.strokeStyle = c[0]; x.globalAlpha = 1 - d / 130; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke(); } }
          var md = Math.hypot(p.x - m.x, p.y - m.y); if (md < 160) { x.strokeStyle = c[0]; x.globalAlpha = 1 - md / 160; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(m.x, m.y); x.stroke(); }
          x.globalAlpha = 1; x.fillStyle = c[1]; x.beginPath(); x.arc(p.x, p.y, 1.8, 0, 7); x.fill();
        }
        x.globalAlpha = 1;
      }
      if (!reduce) requestAnimationFrame(frame);
    }
    addEventListener('resize', size); size(); frame();
  }
  particles($('#particles'), 15000, 80);
  particles($('#ctaNet'), 9000, 50);

  /* ---------- number formatting: up to 4 decimals, no trailing zeros ---------- */
  function nf(v) { var r = Math.round(v * 10000) / 10000; if (Object.is(r, -0)) r = 0; return String(r).replace('-', '−'); }
  function sig(z) { return z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z)); } /* overflow-safe */

  /* ---------- live 2-2-1 network ----------
     Naming matches the Neural Network lab: neurons z1,z2 (hidden), z3 (output);
     weights numbered input by input: x1->z1 w1, x1->z2 w2, x2->z1 w3, x2->z2 w4, a1->z3 w5, a2->z3 w6. */
  var DEF = { x: [0.6, 0.2], w: [0.8, 0.3, -0.4, 0.9, 1.2, -0.7], b: [0.1, -0.2, 0.05] };
  var S = JSON.parse(JSON.stringify(DEF)), sel = 0;
  var P = { x1: [70, 95], x2: [70, 205], h1: [260, 80], h2: [260, 220], y: [450, 150] };
  var E = [['x1', 'h1'], ['x1', 'h2'], ['x2', 'h1'], ['x2', 'h2'], ['h1', 'y'], ['h2', 'y']];
  function forward() {
    var z1 = S.w[0] * S.x[0] + S.w[2] * S.x[1] + S.b[0], z2 = S.w[1] * S.x[0] + S.w[3] * S.x[1] + S.b[1];
    var a1 = sig(z1), a2 = sig(z2), z3 = S.w[4] * a1 + S.w[5] * a2 + S.b[2];
    return { z1: z1, z2: z2, a1: a1, a2: a2, z3: z3, y: sig(z3) };
  }
  var net = $('#net'), NS = 'http://www.w3.org/2000/svg';
  function el(tag, at, parent) { var n = document.createElementNS(NS, tag); for (var k in at) n.setAttribute(k, at[k]); (parent || net).appendChild(n); return n; }
  var edgeEls = [], hitEls = [], labEls = [], flowEls = [];
  E.forEach(function (e, i) {
    var a = P[e[0]], b = P[e[1]];
    edgeEls.push(el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'edge' }));
    flowEls.push(el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'flow' }));
    var h = el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'edge-hit', tabindex: '-1' });
    h.addEventListener('click', function () { select(i); });
    hitEls.push(h);
    var t = i < 4 ? 0.33 : 0.3, lx = a[0] + (b[0] - a[0]) * t, ly = a[1] + (b[1] - a[1]) * t - 8;
    labEls.push(el('text', { x: lx, y: ly, class: 'wlab', 'text-anchor': 'middle' }));
  });
  var nodeEls = {}, valEls = {};
  [['x1', 'x₁', 'input'], ['x2', 'x₂', 'input'], ['h1', 'z1 → a1', 'hidden'], ['h2', 'z2 → a2', 'hidden'], ['y', 'z3 → ŷ', 'output']].forEach(function (n) {
    var p = P[n[0]], col = n[2] === 'input' ? 'var(--viz-input)' : n[2] === 'hidden' ? 'var(--viz-hidden)' : 'var(--viz-output)';
    el('circle', { cx: p[0], cy: p[1], r: 30, fill: 'var(--viz-node)', stroke: col, class: 'node' });
    if (n[2] !== 'input') el('circle', { cx: p[0], cy: p[1], r: 30, stroke: col, class: 'pulse', style: 'animation-delay:' + (n[2] === 'output' ? '1.2s' : '.4s') });
    nodeEls[n[0]] = el('circle', { cx: p[0], cy: p[1], r: 30, fill: col, opacity: 0 });
    valEls[n[0]] = el('text', { x: p[0], y: p[1] + 4, class: 'nval' });
    el('text', { x: p[0], y: p[1] + 48, class: 'nlab' }).textContent = n[1];
  });

  var wpick = $('#wpick');
  S.w.forEach(function (_, i) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = 'w' + (i + 1);
    b.addEventListener('click', function () { select(i); }); wpick.appendChild(b);
  });
  var x1 = $('#x1'), x2 = $('#x2'), ws = $('#wsel');
  x1.addEventListener('input', function () { S.x[0] = +x1.value; draw(); });
  x2.addEventListener('input', function () { S.x[1] = +x2.value; draw(); });
  ws.addEventListener('input', function () { S.w[sel] = +ws.value; draw(); });
  $('#reset').addEventListener('click', function () { S = JSON.parse(JSON.stringify(DEF)); sync(); draw(); });
  $('#rand').addEventListener('click', function () { for (var i = 0; i < 6; i++) S.w[i] = Math.round((Math.random() * 4 - 2) * 20) / 20; sync(); draw(); });
  function select(i) { sel = i; sync(); draw(); }
  function sync() { x1.value = S.x[0]; x2.value = S.x[1]; ws.value = S.w[sel]; $('#wname').textContent = 'w' + (sel + 1); }

  function term(wi, v) { var c = wi === sel ? ' class="on"' : ''; return '<span' + c + '>w' + (wi + 1) + '</span>·' + v; }
  function draw() {
    var f = forward();
    $('#x1v').textContent = nf(S.x[0]); $('#x2v').textContent = nf(S.x[1]); $('#wv').textContent = nf(S.w[sel]);
    E.forEach(function (e, i) {
      var w = S.w[i], on = i === sel;
      edgeEls[i].setAttribute('stroke', w >= 0 ? 'var(--viz-pos)' : 'var(--viz-neg)');
      edgeEls[i].setAttribute('stroke-width', (1 + Math.min(Math.abs(w), 3) * 1.6).toFixed(2));
      edgeEls[i].setAttribute('opacity', on ? 1 : .55);
      edgeEls[i].classList.toggle('sel', on);
      flowEls[i].style.display = reduce ? 'none' : '';
      labEls[i].textContent = 'w' + (i + 1) + ' = ' + nf(w);
      labEls[i].classList.toggle('sel', on);
    });
    [].forEach.call(wpick.children, function (b, i) { b.setAttribute('aria-pressed', String(i === sel)); });
    var act = { x1: Math.abs(S.x[0]), x2: Math.abs(S.x[1]), h1: f.a1, h2: f.a2, y: f.y };
    for (var k in act) nodeEls[k].setAttribute('opacity', (0.08 + 0.42 * act[k]).toFixed(3));
    valEls.x1.textContent = nf(S.x[0]); valEls.x2.textContent = nf(S.x[1]);
    valEls.h1.textContent = nf(f.a1); valEls.h2.textContent = nf(f.a2); valEls.y.textContent = nf(f.y);
    var X1 = nf(S.x[0]), X2 = nf(S.x[1]);
    var pv = function (v) { return v < 0 ? '(' + nf(v) + ')' : nf(v); };
    var row = function (zn, ta, tb, bn, va, vb, b, z, an, a, out) {
      return '<div class="row"><b>' + zn + '</b> = ' + ta + ' + ' + tb + ' + ' + bn + '</div>' +
        '<div class="row sub">= ' + va + ' + ' + vb + ' + ' + pv(b) + ' = <b>' + nf(z) + '</b> → ' + (out ? '<span class="y">' : '') + an + ' = σ(' + nf(z) + ') = <b>' + nf(a) + '</b>' + (out ? '</span>' : '') + '</div>';
    };
    $('#inspect').innerHTML =
      row('z1', term(0, 'x1'), term(2, 'x2'), 'b1', pv(S.w[0]) + '·' + pv(S.x[0]), pv(S.w[2]) + '·' + pv(S.x[1]), S.b[0], f.z1, 'a1', f.a1) +
      row('z2', term(1, 'x1'), term(3, 'x2'), 'b2', pv(S.w[1]) + '·' + pv(S.x[0]), pv(S.w[3]) + '·' + pv(S.x[1]), S.b[1], f.z2, 'a2', f.a2) +
      row('z3', term(4, 'a1'), term(5, 'a2'), 'b3', pv(S.w[4]) + '·' + nf(f.a1), pv(S.w[5]) + '·' + nf(f.a2), S.b[2], f.z3, 'ŷ', f.y, true);
  }
  sync(); draw();
  window.__demo = { forward: forward, state: function () { return S; } }; /* used by tests */

  /* ---------- learning framework ---------- */
  var FW = [
    ['Understand', 'Start with the idea in plain language: what the operation is for and what each symbol means, before any number appears.', 'Concept notes open every step in all four labs.', 'Live'],
    ['Visualize', 'See the whole architecture and how information moves through it, then zoom into a single neuron or gate.', 'Architecture tab with a guided forward and backward pass and a look-inside view.', 'Live'],
    ['Calculate', 'Follow one operation per step with the real numbers, colour-paired so you can see exactly what is multiplied with what.', 'Step-by-step tab and a numerical gradient check.', 'Live'],
    ['Experiment', 'Change inputs, weights, activations or the whole architecture, and watch every downstream value recompute.', 'Custom tab in every lab; CNN architecture builder.', 'Live'],
    ['Code', 'Read the same computation as Python, generated from the exact network on screen, so the maths and the code line up.', 'Python code view.', 'Planned'],
    ['Apply', 'Connect the mechanism to systems that use it: imaging, forecasting, speech and language.', 'Applications on this page; real architectures such as AlexNet in the CNN builder.', 'Live'],
    ['Challenge', 'Test yourself: predict the next value before you click, then check.', 'Lab challenges.', 'Planned']
  ];
  var list = $('#fwList'), panel = $('#fwPanel'), cur = 0;
  var rail = document.createElement('i'); rail.className = 'fw-rail'; rail.setAttribute('aria-hidden', 'true');
  var dot = document.createElement('i'); dot.className = 'fw-dot'; dot.setAttribute('aria-hidden', 'true');
  FW.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'fw' + i;
    b.innerHTML = '<span class="n">0' + (i + 1) + '</span><span>' + s[0] + '</span><span class="st' + (s[3] === 'Live' ? ' live' : '') + '">' + (s[3] === 'Live' ? 'in the labs' : 'planned') + '</span><i class="bar"></i>';
    b.addEventListener('click', function () { stopAuto(); show(i); });
    b.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); show((cur + 1) % FW.length, true); } if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); show((cur + FW.length - 1) % FW.length, true); } });
    list.appendChild(b);
  });
  function show(i, focus) {
    cur = i;
    [].forEach.call(list.querySelectorAll('button'), function (b, j) { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; });
    var btn = document.getElementById('fw' + i);
    if (focus) btn.focus();
    dot.style.top = (btn.offsetTop + btn.offsetHeight / 2 - 5.5) + 'px';
    var s = FW[i];
    panel.setAttribute('aria-labelledby', 'fw' + i);
    panel.innerHTML = '<div class="anim" style="display:grid;gap:16px"><div class="fw-progress">' + FW.map(function (_, j) { return '<i class="' + (j <= i ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<div class="big">0' + (i + 1) + '</div><h3>' + s[0] + '</h3><p>' + s[1] + '</p>' +
      '<p class="where"><b>' + (s[3] === 'Live' ? 'Where you find it' : 'Coming next') + ':</b> ' + s[2] + '</p></div>';
  }
  list.appendChild(rail); list.appendChild(dot);
  show(0);
  addEventListener('resize', function () { show(cur); });
  var fwEl = $('#fw'), auto = null, inView = false;
  function stopAuto() { if (auto) { clearInterval(auto); auto = null; } fwEl.classList.add('paused'); }
  if (!reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { inView = e[0].isIntersecting; }, { threshold: .3 }).observe(fwEl);
    auto = setInterval(function () { if (inView && !fwEl.matches(':hover')) show((cur + 1) % FW.length); }, 5000);
    fwEl.addEventListener('focusin', stopAuto);
  } else fwEl.classList.add('paused');

  /* ---------- applications ---------- */
  var ICON = {
    heart: '<path d="M3 12h4l2-5 3 10 2-6 2 3h5"/>',
    scan: '<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="12" cy="12" r="4"/><path d="M4 9h16" opacity=".5"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    chart: '<path d="M3 20h18"/><path d="M4 16l5-5 4 3 7-8"/><path d="M15 6h5v5"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    text: '<path d="M4 6h16M4 10h12M4 14h16M4 18h9"/>',
    wave: '<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2M21 12h0"/>'
  };
  var APPS = [
    ['heart', 'Healthcare', 'Patterns in heart rhythms and patient vital signs over time are modelled with recurrent networks.', 'dl/lstm.html', 'LSTM and GRU lab'],
    ['scan', 'Medical imaging', 'Convolutional networks help screen X-rays, retinal photographs and pathology slides for signs of disease.', 'dl/cnn.html', 'CNN lab'],
    ['gear', 'Manufacturing', 'Cameras on production lines use CNNs to spot surface defects, cracks and missing parts.', 'dl/cnn.html', 'CNN lab'],
    ['chart', 'Financial forecasting', 'Sales, demand and price series are forecast with LSTMs that remember seasonal patterns.', 'dl/lstm.html', 'LSTM and GRU lab'],
    ['eye', 'Computer vision', 'Recognising faces, objects and handwriting starts with filters that detect edges and textures.', 'dl/cnn.html', 'CNN lab'],
    ['text', 'Language processing', 'Predicting the next character or word was the classic job of recurrent networks.', 'dl/rnn.html', 'RNN lab'],
    ['wave', 'Speech recognition', 'Audio is a sequence; recurrent cells with gates turn it into text, step by step.', 'dl/lstm.html', 'LSTM and GRU lab']
  ];
  $('#apps').innerHTML = APPS.map(function (a) {
    return '<div class="app rv"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[a[0]] + '</svg></span><h3>' + a[1] + '</h3><p>' + a[2] + '</p><a class="link" href="' + a[3] + '">Explore in the ' + a[4] + ' <span aria-hidden="true">→</span></a></div>';
  }).join('') + '<div class="app basics rv"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="6" cy="8" r="2"/><circle cx="6" cy="16" r="2"/><circle cx="18" cy="12" r="2"/><path d="M8 8l8 4M8 16l8-4"/></svg></span><h3>Start with the basics</h3><p>Every one of these builds on the same weighted sum and activation you can edit at the top of this page.</p><a class="link" href="dl/neural-network.html">Neural Network lab <span aria-hidden="true">→</span></a></div>';

  /* ---------- socials ---------- */
  $('#socials').innerHTML = SITE.socials.map(function (s) {
    return '<a class="icon-btn" href="' + s.url + '" aria-label="' + s.name + '" rel="me noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + s.d + '"/></svg></a>';
  }).join('');

  /* ---------- subscribe: store the email in Firestore (no emails are sent yet) ---------- */
  var form = $('#subForm'), msg = $('#subMsg'), btn = $('#subBtn');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function say(t, cls) { msg.textContent = t; msg.className = 'form-msg ' + (cls || ''); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = $('#subEmail').value.trim().toLowerCase();
    if (!EMAIL_RE.test(email) || email.length > 120) { say('Please enter a valid email address.', 'err'); $('#subEmail').focus(); return; }
    if (!$('#subConsent').checked) { say('Please tick the box to agree to receive emails.', 'err'); return; }
    var A = window.LabsAuth;
    btn.disabled = true; say('Saving…');
    var done = function () { btn.disabled = false; };
    if (A && A.test) { /* local test mode: no network */
      try { var l = JSON.parse(localStorage.getItem('labs_test_subs') || '[]'); if (l.indexOf(email) < 0) l.push(email); localStorage.setItem('labs_test_subs', JSON.stringify(l)); } catch (x) { }
      say("You're on the list (test mode, saved only in this browser).", 'ok'); form.reset(); done(); return;
    }
    var fb = A && A.firebase && A.firebase();
    if (!fb) { say('Subscriptions are not available right now. Please try again later.', 'err'); done(); return; }
    fb.then(function (f) {
      return f.fs.setDoc(f.fs.doc(f.db, 'subscribers', email), { email: email, source: 'home', status: 'pending', consent: true, ts: f.fs.serverTimestamp() });
    }).then(function () {
      say("You're on the list. We'll email you when a new lab is released.", 'ok'); form.reset();
    }).catch(function (err) {
      console.warn('subscribe failed', err);
      say('Sorry, we could not save your email. Please try again in a moment.', 'err');
    }).then(done);
  });

  /* cards built by script also reveal on scroll */
  document.querySelectorAll('#apps .rv').forEach(function (el) { if (typeof io !== 'undefined' && io) io.observe(el); else el.classList.add('in'); });

  /* ---------- Neural Lattice: a slowly turning 3D grid of neurons with signals ---------- */
  (function () {
    var cv = document.getElementById('lattice'); if (!cv) return;
    var x = cv.getContext('2d'), W = 0, H = 0, N = 4, P = [], run = true, t0 = performance.now(), tilt = { x: 0, y: 0 };
    for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) for (var k = 0; k < N; k++)
      P.push({ x: i / (N - 1) - .5, y: j / (N - 1) - .5, z: k / (N - 1) - .5, i: i, j: j, k: k, ph: Math.random() * 6.28 });
    var C = [[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
    var EDGES = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    var sig = []; function spawn() { var j = Math.random() * N | 0, k = Math.random() * N | 0; sig.push({ j: j, k: k, s: performance.now() }); }
    function size() { var r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }
    function proj(p, a, b) {
      var cx = Math.cos(a), sx = Math.sin(a), cy = Math.cos(b), sy = Math.sin(b);
      var X = p[0] * cx - p[2] * sx, Z = p[0] * sx + p[2] * cx, Y = p[1] * cy - Z * sy; Z = p[1] * sy + Z * cy;
      var f = 2.6 / (2.6 + Z), s = Math.min(W, H) * .484; /* canvas is 1.28x the box, so the cube keeps the original size without clipping */
      return [W / 2 + X * s * f, H / 2 + Y * s * f, f, Z];
    }
    var host = cv.parentElement.parentElement;
    host.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); tilt.x = ((e.clientX - r.left) / r.width - .5) * .5; tilt.y = ((e.clientY - r.top) / r.height - .5) * .3; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { run = e[0].isIntersecting; }).observe(cv);
    var last = 0;
    function frame(now) {
      if (run) {
        var t = (now - t0) / 1000, a = (reduce ? .6 : t * .12) + tilt.x, b = -.42 + tilt.y + (reduce ? 0 : Math.sin(t * .2) * .06);
        x.clearRect(0, 0, W, H);
        var cs = getComputedStyle(cv), LL = cs.getPropertyValue('--lat-line').trim(), LN = cs.getPropertyValue('--lat-node').trim(), LG = cs.getPropertyValue('--lat-glow').trim(), BL = +cs.getPropertyValue('--lat-blur') || 10, LA = +cs.getPropertyValue('--lat-alpha') || 1;
        // cube frame (glowing)
        x.lineWidth = 1.2; x.shadowColor = 'rgba(' + LG + ',.9)';
        for (var e = 0; e < EDGES.length; e++) {
          var A = proj(C[EDGES[e][0]], a, b), B = proj(C[EDGES[e][1]], a, b);
          x.shadowBlur = BL; x.strokeStyle = 'rgba(' + LL + ',' + LA * (.35 + .35 * (A[2] + B[2] - 1.6)) + ')';
          x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(B[0], B[1]); x.stroke();
        }
        x.shadowBlur = 0;
        // signals travel along a row (input -> output)
        if (!reduce && now - last > 650) { spawn(); last = now; }
        var hot = {};
        sig = sig.filter(function (s) { var u = (now - s.s) / 2400; if (u > 1) return false; var col = u * (N - 1); hot[s.j + ',' + s.k] = col; return true; });
        // nodes, far to near
        var Q = P.map(function (p) { var q = proj([p.x, p.y, p.z], a, b); return { p: p, q: q }; }).sort(function (m, n) { return n.q[3] - m.q[3]; });
        for (var n = 0; n < Q.length; n++) {
          var p = Q[n].p, q = Q[n].q, key = p.j + ',' + p.k, glow = 0;
          if (key in hot) { var dd = Math.abs(hot[key] - p.i); glow = Math.max(0, 1 - dd * 1.4); }
          var base = .25 + .45 * (q[2] - .7), r = (1.4 + 1.8 * q[2]) + glow * 3.5;
          if (glow > .05) { x.shadowBlur = BL * 1.6 * glow; x.shadowColor = 'rgba(' + LG + ',1)'; }
          x.fillStyle = glow > .05 ? 'rgba(' + LG + ',' + (.7 + .3 * glow) + ')' : 'rgba(' + LN + ',' + LA * Math.max(.18, base + .15 * Math.sin(t * 1.5 + p.ph)) + ')';
          x.beginPath(); x.arc(q[0], q[1], r, 0, 6.29); x.fill(); x.shadowBlur = 0;
        }
        // faint links from glowing nodes to the next layer
        x.lineWidth = 1; x.strokeStyle = 'rgba(' + LG + ',.3)';
        for (var s2 = 0; s2 < sig.length; s2++) {
          var S = sig[s2], col = Math.min(N - 2, Math.floor((now - S.s) / 2400 * (N - 1)));
          var p1 = proj([col / (N - 1) - .5, S.j / (N - 1) - .5, S.k / (N - 1) - .5], a, b);
          for (var jj = 0; jj < N; jj += 2) { var p2 = proj([(col + 1) / (N - 1) - .5, jj / (N - 1) - .5, S.k / (N - 1) - .5], a, b); x.beginPath(); x.moveTo(p1[0], p1[1]); x.lineTo(p2[0], p2[1]); x.stroke(); }
        }
      }
      if (!reduce) requestAnimationFrame(frame);
    }
    addEventListener('resize', size); size(); requestAnimationFrame(frame);
  })();

  /* ---------- numbered section rail ---------- */
  (function () {
    var rail = document.getElementById('srail'); if (!rail || !('IntersectionObserver' in window)) return;
    var links = [].slice.call(rail.querySelectorAll('a')), hero = document.querySelector('.hero');
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.dataset.s === e.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var s = document.getElementById(a.dataset.s); if (s) obs.observe(s); });
    new IntersectionObserver(function (e) {
      var r = e[0]; rail.classList.toggle('over-dark', r.isIntersecting && r.intersectionRect.bottom > innerHeight / 2);
      if (r.isIntersecting && r.intersectionRatio > .5) links.forEach(function (a) { a.classList.remove('on'); });
    }, { threshold: [0, .5, 1] }).observe(hero);
  })();

  /* ---------- GitHub stars ---------- */
  fetch('https://api.github.com/repos/ahsaanlabs/ahsaanlabs.github.io').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (d && d.stargazers_count > 0) $('#starN').textContent = ' · ★ ' + d.stargazers_count;
  }).catch(function () { });
})();
