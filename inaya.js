/* Inaya Advisory design system behaviour (12 Nov 2026).
   [data-reveal]: the homepage's blur-up rise as elements enter the viewport. Children of [data-stagger]
   come in one after another. Content is never left hidden: html.ia-done (set after 2.5s by the head script,
   or at once without IntersectionObserver or with reduced motion) shows everything. */
(function () {
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].forEach.call(d.querySelectorAll('[data-stagger]'), function (row) {
    [].forEach.call(row.children, function (c, i) {
      if (!c.hasAttribute('data-reveal')) c.setAttribute('data-reveal', '');
      c.style.setProperty('--d', ((i % 4) * 0.09) + 's');
    });
  });
  var els = [].slice.call(d.querySelectorAll('.ia [data-reveal]'));
  if (reduce || !('IntersectionObserver' in window)) {
    root.classList.add('ia-done');
    els.forEach(function (el) { el.classList.add('is-revealed'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-revealed'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px 50px 0px', threshold: 0 });
  els.forEach(function (el) { io.observe(el); });
  root.classList.add('ia-ready');
  window.addEventListener('load', function () {
    els.forEach(function (el) { if (el.getBoundingClientRect().bottom < 0) el.classList.add('is-revealed'); });
  });
})();

/* Section index, reading progress and next-section links (25 Nov 2026, readability pass).
   Runs only where the page carries an empty <nav data-pg-idx>. Every label is read from a heading already
   on the page (the section's .label, or the service name), so no wording is added. */
(function () {
  var d = document, nav = d.querySelector('[data-pg-idx]');
  if (!nav) return;
  var main = nav.closest('main') || d.querySelector('main');
  var items = [];
  [].forEach.call(main.querySelectorAll('section[id], .sv-phase[id], .svx-phase[id]'), function (sec) {
    var phase = sec.classList.contains('sv-phase') || sec.classList.contains('svx-phase');
    var src = phase ? sec.querySelector('.sv-phase-t, .svx-phase-t') : (sec.querySelector('.sv-intro .sv-n + .sv-name') || sec.querySelector('.label') || sec.querySelector('.sv-sit .sv-tags-l'));
    var text = src && src.textContent.replace(/\s+/g, ' ').trim();
    if (text) items.push({ sec: sec, text: text, phase: phase });
  });
  if (items.length < 2) return;
  var row = d.createElement('div'); row.className = 'pg-idx-in';
  items.forEach(function (it, i) {
    var a = d.createElement('a'); a.href = '#' + it.sec.id; a.textContent = it.text; row.appendChild(a); it.a = a;
    var next = null;
    for (var j = i + 1; j < items.length; j++) { if (!items[j].phase) { next = items[j]; break; } }
    if (next && !it.phase && !(items[i + 1] && items[i + 1].phase)) {
      var n = d.createElement('a'); n.className = 'pg-next'; n.href = '#' + next.sec.id; n.textContent = next.text;
      (it.sec.querySelector('.wrap') || it.sec).appendChild(n);
    }
  });
  var bar = d.createElement('span'); bar.className = 'pg-idx-bar'; bar.setAttribute('aria-hidden', 'true');
  nav.appendChild(row); nav.appendChild(bar); nav.hidden = false;

  var on = null, tick = false;
  function update() {
    tick = false;
    var line = nav.getBoundingClientRect().bottom + 48, cur = null;
    items.forEach(function (it) { if (it.sec.getBoundingClientRect().top <= line) cur = it; });
    if (cur !== on) {
      if (on) { on.a.classList.remove('is-on'); on.a.removeAttribute('aria-current'); }
      if (cur) {
        cur.a.classList.add('is-on'); cur.a.setAttribute('aria-current', 'true');
        var left = cur.a.offsetLeft - (row.clientWidth - cur.a.offsetWidth) / 2;
        if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
      }
      on = cur;
    }
    var first = items[0].sec.getBoundingClientRect().top + window.scrollY - line;
    var last = main.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
    var p = last > first ? (window.scrollY - first) / (last - first) : 0;
    bar.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(4));
  }
  function req() { if (!tick) { tick = true; window.requestAnimationFrame(update); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  update();
})();

/* Service holder (25 Nov 2026): the services of a service page in one holder. From 1024px the selected
   service shows on the right and the holder moves on by itself every ten seconds while it is on screen
   (it waits while the pointer or the keyboard is inside it). Below that each service opens in place.
   No wording lives here; the markup comes from tools/build_service_graphics.py. */
(function () {
  var d = document;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = window.matchMedia ? window.matchMedia('(min-width: 1024px)') : { matches: true };
  [].forEach.call(d.querySelectorAll('[data-svx]'), function (box) {
    var items = [].slice.call(box.querySelectorAll('.svx-item'));
    if (!items.length) return;
    var btns = items.map(function (it) { return it.querySelector('.svx-btn'); });
    var on = -1, seen = false, inside = false;
    btns.forEach(function (b) { var s = d.createElement('span'); s.className = 'svx-prog'; s.setAttribute('aria-hidden', 'true'); b.appendChild(s); });
    function select(i) {
      items.forEach(function (it, k) {
        it.classList.toggle('is-on', k === i);
        btns[k].setAttribute('aria-expanded', k === i ? 'true' : 'false');
        if (k === i) btns[k].setAttribute('aria-current', 'true'); else btns[k].removeAttribute('aria-current');
      });
      on = i;
    }
    function auto() { box.classList.toggle('is-auto', seen && wide.matches && !reduce && on > -1); }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () {
        if (!wide.matches && on === i) { select(-1); return; }
        select(i);
        if (!wide.matches) { var r = items[i].getBoundingClientRect(); if (r.top < 110) window.scrollBy(0, r.top - 110); }
      });
      b.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : -1;
        if (k < 0 || k >= items.length || k === i) return;
        e.preventDefault(); btns[k].focus(); if (wide.matches) select(k);
      });
    });
    box.addEventListener('animationend', function (e) {
      if (e.animationName === 'svx-prog' && box.classList.contains('is-auto')) select((on + 1) % items.length);
    });
    function pause() { box.classList.toggle('is-paused', inside || box.contains(d.activeElement)); }
    box.addEventListener('mouseenter', function () { inside = true; pause(); });
    box.addEventListener('mouseleave', function () { inside = false; pause(); });
    box.addEventListener('focusin', pause);
    box.addEventListener('focusout', function () { window.setTimeout(pause, 0); });
    function fromHash() {
      var id = location.hash.slice(1), k = -1;
      items.forEach(function (it, i) { if (it.id === id) k = i; });
      if (k > -1) select(k);
      return k > -1;
    }
    box.classList.add('is-js');
    if (!fromHash()) select(0);
    window.addEventListener('hashchange', fromHash);
    if (wide.addEventListener) wide.addEventListener('change', function () { if (wide.matches && on < 0) select(0); auto(); });
    /* on screen? measured on scroll and resize (cheap, and it cannot miss the way an observer can) */
    var tick = false;
    function look() {
      tick = false;
      var r = box.getBoundingClientRect(), vh = window.innerHeight || d.documentElement.clientHeight;
      var now = r.height > 0 && r.top < vh * 0.8 && r.bottom > vh * 0.2;
      if (now === seen) return;
      seen = now; if (seen) box.classList.add('is-live'); auto();
    }
    function req() { if (!tick) { tick = true; window.setTimeout(look, 60); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    window.addEventListener('load', req);
    look();
  });
})();
