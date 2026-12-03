/* Testimonials: signed-in UOL students and teachers leave a rating and comment.
   Name and picture come from their Google account and are shown only with consent,
   and only after the admin approves. One comment per person (editing sends it back for approval). */
(function () {
  'use strict';
  var A = window.LabsAuth, list = document.getElementById('voiceList'), open = document.getElementById('voiceBtn');
  if (!list || !open) return;
  var mine = null, wantForm = false;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safePhoto(u) { return /^https:\/\/[a-z0-9.-]*googleusercontent\.com\//i.test(u || '') ? u : ''; }
  function initials(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join(''); }
  function avatar(t) {
    var p = safePhoto(t.photo);
    return p ? '<img class="vav" src="' + esc(p) + '" alt="" referrerpolicy="no-referrer" loading="lazy">' : '<span class="vav" aria-hidden="true">' + esc(initials(t.name)) + '</span>';
  }
  function stars(n) { return '<span class="vstars" role="img" aria-label="' + n + ' out of 5">' + '★★★★★'.slice(0, n) + '<i>' + '★★★★★'.slice(n) + '</i></span>'; }
  function show(items) {
    if (!items.length) { list.innerHTML = '<div class="vempty">No comments yet. Be the first to share how the labs helped you.</div>'; return; }
    list.innerHTML = items.map(function (t) {
      return '<figure class="voice">' + stars(t.rating) + '<blockquote>' + esc(t.text) + '</blockquote><figcaption>' + avatar(t) + '<span><b>' + esc(t.name) + '</b><small>' + (t.role === 'teacher' ? 'Teacher' : 'Student') + ' · The University of Lahore</small></span></figcaption></figure>';
    }).join('');
  }

  /* ---- storage: Firestore, or this browser in local test mode ---- */
  var TKEY = 'labs_test_voices';
  function tget() { try { return JSON.parse(localStorage.getItem(TKEY) || '{}'); } catch (e) { return {}; } }
  var store = A && A.test ? {
    approved: function () { var m = tget(); return Promise.resolve(Object.keys(m).map(function (k) { return m[k]; }).filter(function (t) { return t.status === 'approved'; })); },
    mine: function (uid) { return Promise.resolve(tget()[uid] || null); },
    save: function (uid, d) { var m = tget(); d.ts = Date.now(); m[uid] = d; localStorage.setItem(TKEY, JSON.stringify(m)); return Promise.resolve(); },
    remove: function (uid) { var m = tget(); delete m[uid]; localStorage.setItem(TKEY, JSON.stringify(m)); return Promise.resolve(); }
  } : {
    fb: function () { var p = A && A.firebase && A.firebase(); return p || Promise.reject(new Error('Sign-in is unavailable')); },
    approved: function () { return this.fb().then(function (f) { return f.fs.getDocs(f.fs.query(f.fs.collection(f.db, 'testimonials'), f.fs.where('status', '==', 'approved'), f.fs.limit(30))).then(function (s) { return s.docs.map(function (d) { var x = d.data(); x.ts = x.ts && x.ts.toMillis ? x.ts.toMillis() : 0; return x; }); }); }); },
    mine: function (uid) { return this.fb().then(function (f) { return f.fs.getDoc(f.fs.doc(f.db, 'testimonials', uid)).then(function (d) { return d.exists() ? d.data() : null; }); }); },
    save: function (uid, d) { return this.fb().then(function (f) { d.ts = f.fs.serverTimestamp(); return f.fs.setDoc(f.fs.doc(f.db, 'testimonials', uid), d); }); },
    remove: function (uid) { return this.fb().then(function (f) { return f.fs.deleteDoc(f.fs.doc(f.db, 'testimonials', uid)); }); }
  };

  store.approved().then(function (items) { items.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }); show(items.slice(0, 12)); })
    .catch(function (e) { console.warn('testimonials not available', e); show([]); });

  /* ---- the form ---- */
  var box = null;
  function close() { if (box) { box.remove(); box = null; document.removeEventListener('keydown', onKey); } }
  function onKey(e) { if (e.key === 'Escape') close(); }
  function frame(html) {
    close();
    box = document.createElement('div'); box.className = 'vmodal';
    box.innerHTML = '<div class="vbox" role="dialog" aria-modal="true" aria-label="Share your experience"><button class="vx" aria-label="Close">×</button>' + html + '</div>';
    document.body.appendChild(box);
    box.querySelector('.vx').onclick = close;
    box.onclick = function (e) { if (e.target === box) close(); };
    document.addEventListener('keydown', onKey);
  }
  function form(user) {
    var cur = mine || {}, rating = cur.rating || 5;
    var status = !mine ? '' : cur.status === 'approved' ? 'Your comment is published. Editing it sends it for approval again.' : cur.status === 'rejected' ? 'Your last comment was not published. You can edit and send it again.' : 'Your comment is waiting for approval.';
    frame('<h3>Share your experience</h3>' + (status ? '<p class="vnote">' + status + '</p>' : '') +
      '<div class="vwho">' + avatar(user) + '<span><b>' + esc(user.name) + '</b><small>Name and picture come from your Google account</small></span></div>' +
      '<div class="vrate" role="radiogroup" aria-label="Rating">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" role="radio" data-n="' + n + '" aria-label="' + n + ' stars">★</button>'; }).join('') + '</div>' +
      '<label class="sr" for="vtext">Your comment</label><textarea id="vtext" maxlength="600" rows="5" placeholder="What did you understand better? What should we improve?">' + esc(cur.text || '') + '</textarea>' +
      '<div class="vcount"><span id="vcount"></span></div>' +
      '<label class="consent"><input type="checkbox" id="vok"> <span>Show my <b>name, picture and comment</b> publicly on Ahsaan Labs.</span></label>' +
      '<p class="form-msg" id="vmsg" role="status"></p>' +
      '<div class="vacts">' + (mine ? '<button class="btn ghost" id="vdel">Remove my comment</button>' : '') + '<button class="btn primary" id="vsend">Send for approval</button></div>');
    var text = box.querySelector('#vtext'), msg = box.querySelector('#vmsg'), send = box.querySelector('#vsend');
    function paint() { [].forEach.call(box.querySelectorAll('.vrate button'), function (b) { var on = +b.dataset.n <= rating; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(+b.dataset.n === rating)); }); }
    function count() { box.querySelector('#vcount').textContent = text.value.trim().length + ' / 600 (at least 10)'; }
    [].forEach.call(box.querySelectorAll('.vrate button'), function (b) { b.onclick = function () { rating = +b.dataset.n; paint(); }; });
    text.oninput = count; paint(); count(); text.focus();
    send.onclick = function () {
      var t = text.value.trim();
      var say = function (m) { msg.textContent = m; msg.className = 'form-msg err'; };
      if (t.length < 10) return say('Please write at least 10 characters.');
      if (!box.querySelector('#vok').checked) return say('Please tick the box to allow your name and picture to be shown.');
      send.disabled = true; msg.textContent = 'Sending…'; msg.className = 'form-msg';
      var doc = { name: user.name, photo: user.photo || '', role: user.role, rating: rating, text: t, consent: true, status: 'pending' };
      store.save(user.uid, doc).then(function () {
        mine = doc;
        frame('<h3>Thank you</h3><p class="vnote">Your comment will appear after it is approved.</p>');
      }).catch(function (e) { console.warn(e); send.disabled = false; say('Sorry, it could not be saved. Please try again.'); });
    };
    var del = box.querySelector('#vdel');
    if (del) del.onclick = function () {
      del.disabled = true;
      store.remove(user.uid).then(function () { mine = null; frame('<h3>Removed</h3><p class="vnote">Your comment has been deleted.</p>'); })
        .catch(function () { del.disabled = false; msg.textContent = 'Could not remove it. Please try again.'; msg.className = 'form-msg err'; });
    };
  }
  function start() {
    wantForm = false;
    var user = A.state.user;
    if (user.role !== 'student' && user.role !== 'teacher') { frame('<h3>For students and teachers</h3><p class="vnote">Comments are left by signed-in UOL students and teachers. As admin you approve them on the admin page.</p>'); return; }
    store.mine(user.uid).then(function (d) { mine = d; form(user); }).catch(function () { mine = null; form(user); });
  }
  open.addEventListener('click', function () {
    if (!A || !A.enabled || A.state.failOpen) { frame('<h3>Not available right now</h3><p class="vnote">Sign-in could not be loaded. Please try again later.</p>'); return; }
    if (A.state.ok) { start(); return; }
    wantForm = true;
    frame('<h3>Sign in to share</h3><p class="vnote">Use your UOL Google account (@cs.uol.edu.pk or @student.uol.edu.pk).</p><p class="form-msg err" id="vmsg">' + esc(A.state.msg || '') + '</p><div class="vacts"><button class="btn primary" id="vsign">Continue with Google</button></div>');
    box.querySelector('#vsign').onclick = function () { A.signIn(); };
  });
  if (A && A.onChange) A.onChange(function (s) {
    if (s.ok && wantForm) start();
    else if (wantForm && s.msg && box) { var m = box.querySelector('#vmsg'); if (m) m.textContent = s.msg; }
  });
})();
