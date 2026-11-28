/* The Majlis, scene by scene (28 Nov 2026). Loaded only by /majlis.html.
   1. The room: one square of seating with the four groups mixed along every side. Hover, focus or tap on a seat or on a
      group lights that group's seats in the drawing and its row in the list. Nothing is selected on load: all seats show alike.
   2. With motion on (html.mz-motion, set in the head unless reduced motion is requested):
      the lattice doors open with the scroll, each photograph pans slowly inside its frame, and blocks fade in once.
   3. What a seat gives: the photograph panel under the pointer, the focus or a tap opens (stacked and all open below 1200px).
   The application form is not touched here. */
(function () {
  var d = document, root = d.documentElement, main = d.querySelector('main.mz');
  if (!main) return;

  /* ---------- the room ---------- */
  var plan = d.getElementById('mz-plan'), list = d.getElementById('mz-grps');
  if (plan && list) {
    var walls = [].slice.call(plan.querySelectorAll('.mz-g')), rows = [].slice.call(list.querySelectorAll('.mz-grp'));
    var light = function (key) {
      walls.forEach(function (g) { g.classList.toggle('is-on', g.getAttribute('data-g') === key); });
      rows.forEach(function (r) {
        var on = r.getAttribute('data-g') === key, b = r.querySelector('button');
        r.classList.toggle('is-on', on);
        if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      list.classList.add('has-on'); plan.classList.add('has-sel');
    };
    walls.forEach(function (g) {
      var key = g.getAttribute('data-g');
      g.addEventListener('mouseenter', function () { light(key); });
      g.addEventListener('click', function () { light(key); });
    });
    rows.forEach(function (r) {
      var key = r.getAttribute('data-g'), b = r.querySelector('button');
      r.addEventListener('mouseenter', function () { light(key); });
      if (b) { b.addEventListener('focus', function () { light(key); }); b.addEventListener('click', function () { light(key); }); }
    });
  }

  /* ---------- what a seat gives: the panel under the pointer, the focus or a tap opens; one is always open ---------- */
  var acc = d.getElementById('mz-acc');
  if (acc) {
    var pans = [].slice.call(acc.querySelectorAll('.mz-pan')), stacked = window.matchMedia('(max-width: 1199px)');
    var openPan = function (p) {
      pans.forEach(function (q) {
        var b = q.querySelector('button');
        q.classList.toggle('is-open', q === p);
        if (b) b.setAttribute('aria-expanded', (q === p || stacked.matches) ? 'true' : 'false');
      });
    };
    pans.forEach(function (p) {
      var b = p.querySelector('button');
      p.addEventListener('mouseenter', function () { openPan(p); });
      p.addEventListener('click', function () { openPan(p); });
      if (b) b.addEventListener('focus', function () { openPan(p); });
    });
    var syncPans = function () { openPan(acc.querySelector('.mz-pan.is-open') || pans[0]); };
    if (stacked.addEventListener) stacked.addEventListener('change', syncPans); else if (stacked.addListener) stacked.addListener(syncPans);
    syncPans();
  }

  if (!root.classList.contains('mz-motion')) return;
  root.classList.add('mz-ready');

  /* ---------- the doors and the photographs, driven by the scroll position ---------- */
  var th = d.getElementById('threshold'), stage = th && th.querySelector('.mz-stage'), cover = th && th.querySelector('.mz-cover');
  var strip = d.getElementById('mz-strip'), track = strip && strip.querySelector('.mz-track');
  var ticking = false, lastP = -1, lastX = null, pin = null;
  if (strip && track && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    pin = d.createElement('div'); pin.className = 'mz-pin'; track.parentNode.insertBefore(pin, track); pin.appendChild(track);
    var fitRun = function () {
      var on = window.innerWidth > 900;
      strip.classList.toggle('mz-run', on);
      strip.style.height = '';
      if (!on) track.style.transform = '';
    };
    fitRun(); window.addEventListener('resize', fitRun); window.addEventListener('load', fitRun);
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function travel() { return Math.max(1, (th.offsetHeight - stage.offsetHeight) * 0.88); }
  function frame() {
    ticking = false;
    var vh = window.innerHeight;
    if (th && stage) {
      var p = clamp(-th.getBoundingClientRect().top / travel());
      p = p * p * (3 - 2 * p);
      if (Math.abs(p - lastP) > 0.0005) { stage.style.setProperty('--p', p.toFixed(4)); lastP = p; }
    }
    if (strip && track) {
      /* each photograph pans slowly inside its frame; the frames and their captions never move */
      var r = strip.getBoundingClientRect();
      if (r.bottom > -200 && r.top < vh + 200) {
        var x = (clamp((vh - r.top) / (vh + r.height)) * 12.2).toFixed(2);
        if (x !== lastX) { track.style.setProperty('--x', x); lastX = x; }
      }
      /* Shayan 28 Nov: the strip scrolls sideways as the page scrolls past it, as before (no pinning). It starts with card 01
         at the left margin and ends with card 04 at the right margin, so every caption can be read on the way. */
      if (pin && strip.classList.contains('mz-run')) {
        var run = Math.max(0, track.scrollWidth - pin.clientWidth);
        var sr = strip.getBoundingClientRect(), a = vh, b = -sr.height;  // moves from the moment it appears until it has gone
        var q = clamp((a - sr.top) / Math.max(1, a - b));
        track.style.transform = 'translate3d(' + (-run * q).toFixed(1) + 'px,0,0)';
      }
    }
  }
  function ask() { if (d.hidden) { frame(); return; } if (!ticking) { ticking = true; window.requestAnimationFrame(frame); } }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  window.addEventListener('load', ask);
  frame();

  /* keyboard: a link behind the closed doors opens them when it takes focus */
  if (cover) cover.addEventListener('focusin', function () {
    if (lastP < 0.98) window.scrollTo(0, Math.ceil(th.getBoundingClientRect().top + window.pageYOffset + travel()) + 2);
  });

  /* ---------- gentle fades, once ---------- */
  var fades = [].slice.call(main.querySelectorAll('.mz-fade'));
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
  fades.forEach(function (el) { io.observe(el); });
  window.addEventListener('load', function () {
    fades.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in'); });
  });
})();

/* Arch outline as ONE path (Shayan 28 Nov): the curve, both sides and the foot are drawn in pixels for each arch's
   real size, so no join exists anywhere on the line. Redrawn whenever the arch changes size. */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  document.querySelectorAll('.mz-cu').forEach(function (li) {
    var svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
    svg.setAttribute('class', 'mz-outline'); svg.setAttribute('aria-hidden', 'true');
    svg.appendChild(path); li.appendChild(svg);
    function draw() {
      var W = li.offsetWidth, H = li.offsetHeight, k = W / 300, l = .5, r = W - .5, b = H - .5;
      if (!W || !H) return;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
      path.setAttribute('d', 'M' + l + ' ' + b + 'V' + (140 * k) + 'Q' + l + ' ' + (56 * k) + ' ' + (W / 2) + ' ' + (3 * k) +
        'Q' + r + ' ' + (56 * k) + ' ' + r + ' ' + (140 * k) + 'V' + b + 'Z');
    }
    draw();
    if (window.ResizeObserver) new ResizeObserver(draw).observe(li); else window.addEventListener('resize', draw);
  });
})();
