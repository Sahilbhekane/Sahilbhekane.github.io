(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Theme toggle
  document.getElementById('theme').addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    var m = document.querySelector('meta[name=theme-color]');
    if (m) m.content = next === 'dark' ? '#0f1214' : '#f7f5f0';
  });

  // Mobile menu
  var nav = document.getElementById('nav'), menu = document.getElementById('menu');
  menu.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', open);
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
  });

  // Scroll reveal and active section
  var links = {};
  nav.querySelectorAll('a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var rv = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(function (el) { rv.observe(el); });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
        if (links[e.target.id]) links[e.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Scroll progress, back-to-top button
  var bar = document.getElementById('progress'), totop = document.getElementById('totop'), tick = false;
  function onScroll() {
    var max = root.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(scrollY / max, 1) : 0) + ')';
    totop.classList.toggle('show', scrollY > 600);
    tick = false;
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Copy email
  document.querySelectorAll('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(done, done); else done();
    });
  });

  // Hide the conference notice after its date
  var note = document.getElementById('notice');
  if (note && new Date() > new Date(note.dataset.until)) note.hidden = true;
  document.getElementById('year').textContent = new Date().getFullYear();

  // Hero illustration: a synthetic latent-regime series with a filtered belief
  var cv = document.getElementById('signal');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d'), N = 320, W = 0, H = 170, dpr = 1;
  var mu = [0, 1.6, -1.6], sd = [0.5, 0.9, 0.9], P = 0.985;
  var s = 0, ys = [], zs = [], bs = [], belief = [1, 0, 0], hx = null, names = ['baseline', 'regime A', 'regime B'];

  function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function pdf(y, k) { var z = (y - mu[k]) / sd[k]; return Math.exp(-0.5 * z * z) / sd[k]; }
  function step() {
    if (Math.random() > P) s = (s + 1 + Math.floor(Math.random() * 2)) % 3;
    var y = mu[s] + sd[s] * gauss(), p = [], tot = 0, k, j;
    for (k = 0; k < 3; k++) {
      var prior = 0;
      for (j = 0; j < 3; j++) prior += belief[j] * (j === k ? P : (1 - P) / 2);
      p[k] = prior * pdf(y, k); tot += p[k];
    }
    belief = p.map(function (x) { return x / tot; });
    ys.push(y); zs.push(s); bs.push(1 - belief[0]);
    if (ys.length > N) { ys.shift(); zs.shift(); bs.shift(); }
  }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function css(n) { return getComputedStyle(root).getPropertyValue(n).trim(); }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    var dx = W / (N - 1), top = 110, i, accent = css('--accent'), text = css('--muted'), rule = css('--rule');
    ctx.globalAlpha = 0.1; ctx.fillStyle = accent;
    for (i = 0; i < zs.length; i++) if (zs[i] !== 0) {
      ctx.globalAlpha = zs[i] === 1 ? 0.1 : 0.2; ctx.fillRect(i * dx, 0, dx + 1, top);
    }
    ctx.globalAlpha = 1; ctx.strokeStyle = text; ctx.lineWidth = 1.2; ctx.beginPath();
    for (i = 0; i < ys.length; i++) { var x = i * dx, y = top / 2 - ys[i] * 16; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    ctx.strokeStyle = rule; ctx.beginPath(); ctx.moveTo(0, top + 14); ctx.lineTo(W, top + 14); ctx.stroke();
    ctx.strokeStyle = accent; ctx.lineWidth = 1.8; ctx.beginPath();
    for (i = 0; i < bs.length; i++) { var yy = H - 6 - bs[i] * 40; i ? ctx.lineTo(i * dx, yy) : ctx.moveTo(i * dx, yy); }
    ctx.stroke();
    if (hx !== null && ys[hx] !== undefined) {
      var px = hx * dx, right = px > W - 170, label = names[zs[hx]] + ' · belief ' + bs[hx].toFixed(2);
      ctx.strokeStyle = accent; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.stroke();
      ctx.font = '12px ui-monospace, Menlo, monospace'; ctx.fillStyle = css('--text');
      ctx.textAlign = right ? 'right' : 'left'; ctx.fillText(label, px + (right ? -8 : 8), 14);
    }
  }

  cv.addEventListener('pointermove', function (e) {
    var r = cv.getBoundingClientRect();
    hx = Math.max(0, Math.min(N - 1, Math.round((e.clientX - r.left) / r.width * (N - 1)))); draw();
  });
  cv.addEventListener('pointerleave', function () { hx = null; draw(); });

  size();
  for (var i = 0; i < N; i++) step();
  draw();
  if (reduce) return;
  var visible = true, last = 0;
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(cv);
  function frame(t) {
    if (visible && !document.hidden && t - last > 60) { step(); draw(); last = t; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); draw(); }, 150); });
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
})();
