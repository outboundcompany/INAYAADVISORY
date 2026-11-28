/* inner.js: inner pages only (loaded by pages built with tools/build_inner.py).
   Profile pop-ups on /our-people: a card with [data-nx-modal="id"] opens the .ga-modal with that id (the homepage
   region pop-up's panel and behaviour: Esc, the small x and a click outside close it; focus stays inside and returns
   to the card; the page behind does not scroll; only the copy scrolls). ?profile=<id> and #<id> open a profile. */
(function () {
  var cards = document.querySelectorAll('[data-nx-modal]'); if (!cards.length) return;
  var open = null, from = null;
  function focusables(m) { return m.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])'); }
  function show(id, btn) {
    var m = document.getElementById(id); if (!m) return;
    var sw = window.innerWidth - document.documentElement.clientWidth;
    open = m; from = btn || null; m.hidden = false; document.documentElement.classList.add('ga-lock'); if (sw > 0) document.body.style.paddingRight = sw + 'px';
    void m.offsetHeight; m.classList.add('is-open');
    var body = m.querySelector('.ga-modal-body'); if (body) body.scrollTop = 0; m.querySelector('.ga-modal-box').focus({ preventScroll: true });
  }
  function hide() {
    if (!open) return; var m = open; open = null;
    m.classList.remove('is-open'); document.documentElement.classList.remove('ga-lock'); document.body.style.paddingRight = '';
    setTimeout(function () { m.hidden = true; }, 420);
    if (from) from.focus({ preventScroll: true });
  }
  [].forEach.call(cards, function (b) { b.addEventListener('click', function (e) { e.preventDefault(); show(b.getAttribute('data-nx-modal'), b); }); });
  [].forEach.call(document.querySelectorAll('.nx-pm'), function (m) {
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.ga-close')) hide(); });
    var stop = function (e) {
      var b = e.target.closest && e.target.closest('.ga-modal-body');
      /* on phones the whole box scrolls (Shayan 28 Nov), so the box is the scroller when the body is not */
      if (!b || b.scrollHeight <= b.clientHeight) b = e.target.closest && e.target.closest('.ga-modal-box');
      if (!b || b.scrollHeight <= b.clientHeight) { e.preventDefault(); return; }
      if (e.type === 'wheel') { var up = e.deltaY < 0; if ((up && b.scrollTop <= 0) || (!up && b.scrollTop + b.clientHeight >= b.scrollHeight - 1)) e.preventDefault(); }
    };
    m.addEventListener('wheel', stop, { passive: false }); m.addEventListener('touchmove', stop, { passive: false });
  });
  document.addEventListener('keydown', function (e) {
    if (!open) return;
    if (e.key === 'Escape') { hide(); return; }
    if (e.key === 'Tab') {
      var f = focusables(open), first = f[0], last = f[f.length - 1];
      if (!f.length) { e.preventDefault(); return; }
      if (e.shiftKey && (document.activeElement === first || document.activeElement === open.querySelector('.ga-modal-box'))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var want = (location.search.match(/[?&]profile=([a-z-]+)/) || [])[1] || (location.hash || '').slice(1);
  if (want && document.getElementById('pm-' + want)) setTimeout(function () { show('pm-' + want, document.getElementById(want)); }, 450);
})();

/* The /firm chain, driven by scroll (Shayan 28 Nov): the line draws from 01 to 08 in step with the scroll position, at any
   scroll speed, and each card lights as the line reaches it. Once drawn it stays drawn. */
(function () {
  var chains = document.querySelectorAll('.nx-chain'); if (!chains.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  [].forEach.call(chains, function (c) {
    c.classList.add('nx-js', 'nx-scroll', 'is-on');
    var boxes = [].slice.call(c.querySelectorAll(':scope > .nx-box'));
    var D = boxes.map(function (b) { return parseFloat(b.style.getPropertyValue('--d')) || 0; });
    var total = Math.max.apply(null, D) + 1.2;
    // each piece starts at the box's own step plus an offset, and runs for its own length (in the same units)
    var P = { 'ch-g': [0, .2, 'Y'], 'ch-t': [0, .3, 'X'], 'ch-v': [.3, .3, 'Y'], 'ch-r': [.6, .5, 'X'], 'ch-v2': [-.15, .15, 'Y'], 'ch-x': [.6, .5, 'X'], 'ch-x2': [-.15, .15, 'X'] };
    var raf = 0;
    function draw() {
      raf = 0;
      // Shayan 28 Nov: driven by where each row sits on screen. A row starts drawing as soon as its top comes into view
      // and is complete by the time it is a third of the way up, at any scroll speed. Once drawn, it stays drawn.
      var vh = window.innerHeight || 800, y = vh * 0.92, t = 0, rows = [], k;
      boxes.forEach(function (b, i) { var tp = Math.round(b.getBoundingClientRect().top); if (!rows.length || Math.abs(rows[rows.length - 1].top - tp) > 8) rows.push({ top: tp, h: b.offsetHeight, a: i, z: i }); else rows[rows.length - 1].z = i; });
      for (k = 0; k < rows.length; k++) {
        var R = rows[k], f = C((y - R.top) / Math.max(1, Math.min(R.h, vh * 0.6) * 0.75));
        if (f > 0) t = Math.max(t, D[R.a] - 0.15 + f * (D[R.z] + 1.2 - D[R.a] + 0.15));
      }
      t = Math.max(t, c._maxT || 0); c._maxT = t;
      boxes.forEach(function (b, i) {
        var d = D[i];
        b.style.opacity = (0.32 + 0.68 * C((t - d - 0.1) / 0.4)).toFixed(3);
        [].forEach.call(b.children, function (e) {
          if (e.tagName !== 'I') return;
          var cls = e.className, q = P[cls];
          if (cls === 'ch-n') { e.style.opacity = C((t - d) / 0.3).toFixed(3); return; }
          if (!q) return;
          var k = C((t - d - q[0]) / q[1]);
          e.style.transform = q[2] === 'X' ? 'scaleX(' + k.toFixed(3) + ')' : 'scaleY(' + k.toFixed(3) + ')';
        });
      });
    }
    function on() { if (document.hidden) { draw(); return; } if (!raf) raf = requestAnimationFrame(draw); }
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on); draw();
  });
})();

/* The measures diagram on /mandate-selection: the mandate at the centre, a dotted circle around it, eight nodes on the
   circle, and a fine leader from each node to its measure. Drawn from the laid-out positions, so it fits any width. */
(function () {
  var roots = document.querySelectorAll('[data-nx-radial]'); if (!roots.length) return;
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(n, a, cls) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (cls) e.setAttribute('class', cls); return e; }
  [].forEach.call(roots, function (w) {
    var svg = w.querySelector('svg'), items = [].slice.call(w.querySelectorAll('ol > li')), label = w.querySelector('.nx-radial-c');
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var desk = getComputedStyle(w).getPropertyValue('--radial').trim() === '1';
      var W = w.clientWidth, H = 320, wr, cx = W / 2, cy, R, P = [];
      if (desk) {
        // the measures sit around the circle, clockwise from the top: top, top-right, right, bottom-right, bottom, bottom-left, left, top-left
        var bw = items[0].offsetWidth, hs = items.map(function (li) { return li.offsetHeight; });
        R = Math.max(130, Math.min(178, W / 2 - bw - 70));
        var g = 44, d = R * 0.7071, gx = R + 64, gd = d + 58;
        var top = Math.max(R + g + hs[0], d + 18 + hs[1], d + 18 + hs[7]), bot = Math.max(R + g + hs[4], d + 18 + hs[3], d + 18 + hs[5]);
        cy = top + 6; H = cy + bot + 6; w.style.height = H + 'px';
        P = [
          [cx - bw / 2, cy - R - g - hs[0], 'al-c'], [cx + gd, cy - d - 18 - hs[1], ''], [cx + gx, cy - hs[2] / 2, ''], [cx + gd, cy + d + 18, ''],
          [cx - bw / 2, cy + R + g, 'al-c'], [cx - gd - bw, cy + d + 18, 'al-r'], [cx - gx - bw, cy - hs[6] / 2, 'al-r'], [cx - gd - bw, cy - d - 18 - hs[7], 'al-r']
        ];
        items.forEach(function (li, k) { li.style.left = P[k][0] + 'px'; li.style.top = P[k][1] + 'px'; li.classList.remove('al-r', 'al-c'); if (P[k][2]) li.classList.add(P[k][2]); });
      } else {
        w.style.height = ''; items.forEach(function (li) { li.style.left = li.style.top = ''; li.classList.remove('al-r', 'al-c'); });
        cy = H / 2; R = Math.min(124, W / 2 - 34);
      }
      wr = w.getBoundingClientRect();
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.style.height = H + 'px';
      var rs = R * 0.27; if (label) label.style.setProperty('--rs', rs + 'px');
      var ring = el('g', {}, 'ringg'), n = Math.round(2 * Math.PI * R / 9), i;
      for (i = 0; i < n; i++) { var t = i / n * Math.PI * 2 - Math.PI / 2; var d = el('circle', { cx: cx + R * Math.cos(t), cy: cy + R * Math.sin(t), r: 1.05 }, 'dot'); d.style.setProperty('--i', i); ring.appendChild(d); }
      svg.appendChild(ring);
      var core = el('g', {}, 'core'), N = 150, ga = Math.PI * (3 - Math.sqrt(5));
      for (i = 0; i < N; i++) { var y = 1 - (i / (N - 1)) * 2, rad = Math.sqrt(1 - y * y), th = ga * i, x = Math.cos(th) * rad, z = Math.sin(th) * rad; var c = el('circle', { cx: cx + x * rs, cy: cy + y * rs, r: 0.55 + (z + 1) * 0.45, opacity: 0.25 + (z + 1) * 0.36 }, 'dot'); c.style.setProperty('--i', i % 40); core.appendChild(c); }
      svg.appendChild(core);
      items.forEach(function (li, k) {
        var ang = ((desk ? -90 : -67.5) + 45 * k) * Math.PI / 180, nx = cx + R * Math.cos(ang), ny = cy + R * Math.sin(ang);
        if (desk) {
          // a short leader from the node to the side of the measure that faces the circle
          var bl = P[k][0], bt = P[k][1], bwk = li.offsetWidth, bh = li.offsetHeight, tx, ty;
          if (k === 0) { tx = cx; ty = bt + bh + 12; }
          else if (k === 4) { tx = cx; ty = bt - 12; }
          else if (k === 2) { tx = bl - 16; ty = cy; }
          else if (k === 6) { tx = bl + bwk + 16; ty = cy; }
          else if (k === 1) { tx = bl - 12; ty = bt + bh - 6; }
          else if (k === 7) { tx = bl + bwk + 12; ty = bt + bh - 6; }
          else if (k === 3) { tx = bl - 12; ty = bt + 6; }
          else { tx = bl + bwk + 12; ty = bt + 6; }
          var pth = el('path', { d: 'M' + nx + ' ' + ny + ' L' + tx + ' ' + ty, pathLength: 1 }, 'lead'); pth.style.setProperty('--i', k); pth.setAttribute('data-k', k); svg.appendChild(pth);
        } else {
          var tn = el('text', { x: cx + (R + 18) * Math.cos(ang), y: cy + (R + 18) * Math.sin(ang) + 1 }, 'num'); tn.textContent = k + 1; tn.style.setProperty('--i', k); tn.setAttribute('data-k', k); svg.appendChild(tn);
        }
        var nd = el('rect', { x: nx - 3.5, y: ny - 3.5, width: 7, height: 7 }, 'node'); nd.style.setProperty('--i', k); nd.setAttribute('data-k', k); svg.appendChild(nd);
      });
    }
    function hl(k) {
      if (k == null) { w.removeAttribute('data-hl'); } else { w.setAttribute('data-hl', k); }
      items.forEach(function (li, j) { li.classList.toggle('hl', j === k); });
      [].forEach.call(svg.querySelectorAll('[data-k]'), function (e) { e.classList.toggle('hl', +e.getAttribute('data-k') === k); });
    }
    items.forEach(function (li, k) {
      li.addEventListener('mouseenter', function () { hl(k); }); li.addEventListener('mouseleave', function () { hl(null); });
      li.addEventListener('focus', function () { hl(k); }); li.addEventListener('blur', function () { hl(null); });
    });
    draw();
    var tm; window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(draw, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    window.addEventListener('load', draw);
    if (!reduce && 'IntersectionObserver' in window) {
      w.classList.add('nx-js');
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { w.classList.add('is-on'); setTimeout(function () { w.classList.add('is-done'); }, 3800); io.disconnect(); } }); }, { rootMargin: '0px 0px -22% 0px' });
      io.observe(w);
    }
  });
})();

/* Our People: the pillar lines start right beside each portrait and end level with the foot of its Read more button. */
(function () {
  var cards = document.querySelectorAll('.nx-cards--people .nx-card'); if (!cards.length) return;
  function fit() {
    [].forEach.call(cards, function (c) {
      var s = c.querySelector('.nx-pmark'), ph = c.querySelector('.nx-ph'), m = c.querySelector('.nx-more'); if (!s || !ph || !m) return;
      // Read more drops so its foot lines up with the foot of the job title on the left (Shayan 28 Nov)
      var k = c.querySelector('.nx-card-k');
      m.style.transform = '';
      if (k) { var dy = k.getBoundingClientRect().bottom - m.getBoundingClientRect().bottom; if (dy > 0) m.style.transform = 'translateY(' + dy.toFixed(1) + 'px)'; }
      var cb = c.getBoundingClientRect(), pb = ph.getBoundingClientRect(), mb = m.getBoundingClientRect();
      s.style.top = (pb.top - cb.top) + 'px';
      s.style.left = (mb.left - cb.left) + 'px';
      s.style.width = Math.round(mb.width) + 'px';
      s.style.height = (mb.bottom - pb.top) + 'px';
      // snap every line to a whole pixel so all ten render at the same strength
      var W = Math.round(mb.width), ls = s.querySelectorAll('line'), n = ls.length;
      s.setAttribute('viewBox', '0 0 ' + W + ' 280');
      var g = s.querySelector('linearGradient'); if (g) g.setAttribute('x2', '0');
      var F = [0, 16, 30, 40, 55, 65, 80, 90, 104, 120];
      [].forEach.call(ls, function (l, k) { var x = Math.round(F[k] / 120 * (W - 1)) + 0.5; l.setAttribute('x1', x); l.setAttribute('x2', x); });
    });
  }
  fit(); window.addEventListener('load', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fit, 100); });
})();


/* The phases around the tall photograph: each card fades up as it scrolls into view, in step with
   the scroll at any speed; once shown it stays (Shayan 28 Nov). */
(function () {
  var cards = [].slice.call(document.querySelectorAll('.nx-zz-c')); if (!cards.length) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var C = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, raf = 0;
  cards.forEach(function (c) { c._q = 0; });
  function draw() {
    raf = 0;
    var vh = window.innerHeight || 800;
    cards.forEach(function (c) {
      var top = c.getBoundingClientRect().top;
      var q = Math.max(c._q, C((vh * 0.96 - top) / (vh * 0.32))); c._q = q;
      var e = 1 - Math.pow(1 - q, 3);
      c.style.opacity = e.toFixed(3);
      c.style.transform = q >= 1 ? '' : 'translate3d(0,' + ((1 - e) * 40).toFixed(1) + 'px,0)';  // fades up (Shayan 28 Nov)
    });
  }
  function on() { if (document.hidden) { draw(); return; } if (!raf) raf = requestAnimationFrame(draw); }
  window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on); draw();
})();
