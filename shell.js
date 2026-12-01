/* Inaya Advisory: site shell behaviour (header, mega menus, mobile menu, tabs).
   Loaded on every page by tools/shell.py. No dependencies. */
(function () {
  var d = document, root = d.documentElement;
  root.classList.add('ix-js');

  /* ---------- tabs: any [data-tabs] block (components.css .tabs) ---------- */
  [].forEach.call(d.querySelectorAll('[data-tabs]'), function (wrap) {
    var tabs = [].slice.call(wrap.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab, panel = d.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') n = tabs[0];
        else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    select(tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0]);
  });

  var hdr = d.getElementById('ix-hdr');
  if (!hdr) return;

  /* ---------- frosted bar once the page scrolls ---------- */
  function onScroll() { hdr.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- wordmark on the homepage scrolls to the top ---------- */
  var mark = hdr.querySelector('.ix-mark');
  if (mark) mark.addEventListener('click', function (e) {
    if (location.pathname === '/' || location.pathname === '/index.html') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });

  /* ---------- desktop mega menus ---------- */
  var desk = window.matchMedia('(min-width: 1200px)');
  var items = [].slice.call(hdr.querySelectorAll('[data-ix-item]'));
  var current = null, closeTimer = null, openedAt = 0, quiet = false;

  function mark_(item, on) {
    item.classList.toggle('is-open', on);
    item.querySelector('.ix-top').setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  function open(item) {
    clearTimeout(closeTimer);
    if (current === item) return;
    if (current) mark_(current, false);
    current = item; openedAt = Date.now();
    mark_(item, true);
    hdr.classList.add('is-open');
  }
  function close() {
    clearTimeout(closeTimer);
    if (current) mark_(current, false);
    current = null;
    hdr.classList.remove('is-open');
  }
  function closeSoon() { clearTimeout(closeTimer); closeTimer = setTimeout(close, 380); }

  items.forEach(function (item) {
    var top = item.querySelector('.ix-top');
    /* hover intent (28 Nov): with a panel already open, passing over the next top link on the way to a card in the
       open panel (e.g. Mandate Review) no longer swaps the panel; it switches only if the pointer rests there. */
    item.addEventListener('mouseenter', function () {
      if (!desk.matches) return;
      clearTimeout(item._sw);
      if (current && current !== item) item._sw = setTimeout(function () { open(item); }, 260); else open(item);
    });
    item.addEventListener('mouseleave', function () { clearTimeout(item._sw); if (current === item) closeSoon(); });
    top.addEventListener('click', function () {
      if (current === item && Date.now() - openedAt > 450) close(); else open(item);
    });
    item.addEventListener('focusin', function () { if (!quiet && desk.matches) open(item); });
    item.addEventListener('focusout', function (e) {
      if (current === item && !item.contains(e.relatedTarget)) close();
    });
    top.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault(); open(item);
        var first = item.querySelector('.ix-panel a');
        if (first) first.focus();
      }
    });
  });

  d.addEventListener('click', function (e) { if (current && !current.contains(e.target)) close(); });
  /* a link inside an open panel (also a same-page anchor) closes the panel */
  hdr.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.ix-panel a'); if (a && current) close(); });
  hdr.addEventListener('mouseenter', function () { if (current) clearTimeout(closeTimer); });

  /* ---------- mobile menu ---------- */
  var burger = hdr.querySelector('.ix-burger');
  var mnav = d.getElementById('ix-mnav');

  function setMenu(on, restoreFocus) {
    hdr.classList.toggle('is-menu', on);
    root.classList.toggle('ix-lock', on);
    burger.setAttribute('aria-expanded', on ? 'true' : 'false');
    burger.setAttribute('aria-label', on ? 'Close menu' : 'Menu');
    if (on) {
      var first = mnav.querySelector('.ix-mtop');
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 30);
    } else if (restoreFocus) {
      burger.focus();
    }
  }
  if (burger && mnav) {
    burger.addEventListener('click', function () { setMenu(!hdr.classList.contains('is-menu'), true); });
    [].forEach.call(mnav.querySelectorAll('.ix-mtop'), function (btn) {
      btn.addEventListener('click', function () {
        var acc = btn.parentNode, on = !acc.classList.contains('is-open');
        acc.classList.toggle('is-open', on);
        btn.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
    });
    mnav.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (a) setMenu(false);
    });
    /* keep Tab inside the open menu (burger + menu contents) */
    d.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || !hdr.classList.contains('is-menu')) return;
      var list = [burger].concat([].slice.call(mnav.querySelectorAll('a, button')).filter(function (el) {
        return el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden';
      }));
      var i = list.indexOf(d.activeElement);
      if (e.shiftKey && (i <= 0)) { e.preventDefault(); list[list.length - 1].focus(); }
      else if (!e.shiftKey && i === list.length - 1) { e.preventDefault(); list[0].focus(); }
    });
  }

  /* ---------- Escape closes whatever is open ---------- */
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (hdr.classList.contains('is-menu')) { setMenu(false, true); return; }
    if (current) {
      var item = current, had = item.contains(d.activeElement);
      close();
      if (had) { quiet = true; item.querySelector('.ix-top').focus(); quiet = false; }
    }
  });

  /* ---------- crossing the breakpoint resets both menus ---------- */
  function reset() { close(); if (hdr.classList.contains('is-menu')) setMenu(false); }
  if (desk.addEventListener) desk.addEventListener('change', reset); else if (desk.addListener) desk.addListener(reset);
  window.addEventListener('pageshow', function (e) { if (e.persisted) reset(); });
})();



/* v5.2 (owner, 12 Nov 2026): side-by-side text blocks align. In every grid row of cards, titles and
   paragraphs that sit next to each other are locked to the height of the tallest one in that row, in
   whole lines, so the next element starts on one line across the row. Recomputed on resize and when
   fonts load. Single-column layouts are untouched. The homepage is excluded (layout locked). Opt out
   with data-no-eq on a container. */
(function () {
  var d = document;
  if (d.body.classList.contains('home')) return;
  var SEL = 'h3, h4, p, ul';
  function cards() {
    var out = [];
    [].forEach.call(d.querySelectorAll('main *'), function (c) {
      if (c.closest('[data-no-eq]')) return;
      var cs = getComputedStyle(c);
      if (cs.display !== 'grid' && cs.display !== 'flex') return;
      if (cs.display === 'flex' && cs.flexDirection.indexOf('column') === 0) return;
      var kids = [].filter.call(c.children, function (k) { return k.offsetParent !== null && k.getBoundingClientRect().width > 120; });
      if (kids.length < 2) return;
      out.push(kids);
    });
    return out;
  }
  function run() {
    var groups = cards();
    groups.forEach(function (kids) {
      kids.forEach(function (k) { [].forEach.call(k.querySelectorAll(SEL), function (el) { if (el.dataset.eq) { el.style.minHeight = ''; } }); });
    });
    groups.forEach(function (kids) {
      // rows: children sharing a top edge
      var rows = {};
      kids.forEach(function (k) { var t = k.offsetTop; (rows[t] = rows[t] || []).push(k); });
      Object.keys(rows).forEach(function (t) {
        var row = rows[t]; if (row.length < 2) return;
        // the n-th block of each tag+class inside each card is compared with its counterparts
        var slots = {};
        row.forEach(function (k) {
          var seen = {};
          [].forEach.call(k.querySelectorAll(SEL), function (el) {
            var anc = el.parentElement.closest('p, li'); if (el.closest('[data-no-eq]') || (anc && anc !== k && k.contains(anc))) return;
            var key = el.tagName + '.' + el.className.replace(/\b(is-[a-z-]+|rv[a-z-]*)\b/g, '').trim();
            seen[key] = (seen[key] || 0) + 1;
            (slots[key + '#' + seen[key]] = slots[key + '#' + seen[key]] || []).push(el);
          });
        });
        Object.keys(slots).forEach(function (s) {
          var els = slots[s]; if (els.length !== row.length) return;
          var max = 0;
          els.forEach(function (el) { max = Math.max(max, el.offsetHeight); });
          els.forEach(function (el) { el.style.minHeight = Math.ceil(max) + 'px'; el.dataset.eq = '1'; });
        });
      });
    });
  }
  window.inayaEqualize = run;
  var t;
  function later() { clearTimeout(t); t = setTimeout(run, 120); }
  if (d.readyState === 'complete') run(); else window.addEventListener('load', run);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(later);
  window.addEventListener('resize', later);
})();

/* ---------------------------------------------------------------------------------------------------
   SOFT MOTION (26 Nov 2026, owner): one motion system for every click on the site.
   Timing lives in shell.css (--ease-soft, --dur-soft, --dur-hover). This helper grows or closes a panel
   from its measured height and then hands it back to height:auto, so nothing jumps and nothing slides.
     IBMotion.open(panel) / IBMotion.close(panel, done)      any element
     <details>                                               enhanced automatically (summary stays native)
     "Read more"                                             built below from long passages
   prefers-reduced-motion: every change is instant. No library; one reflow per click.
   --------------------------------------------------------------------------------------------------- */
(function () {
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function settle(el, fn) {
    var token = (el._ibT = (el._ibT || 0) + 1), done = false;
    function end(e) {
      if (e && (e.target !== el || e.propertyName !== 'height')) return;
      if (done || el._ibT !== token) return; done = true;
      el.removeEventListener('transitionend', end); fn();
    }
    el.addEventListener('transitionend', end);
    setTimeout(end, 950);                         /* WebKit can drop transitionend when a tab is throttled */
  }
  /* animate el from one height to another (numbers, px), then clear the inline height */
  function run(el, from, to, after) {
    if (REDUCED || from === to) { el.style.height = ''; el.classList.remove('ib-anim', 'ib-opening'); if (after) after(); return; }
    el.style.height = from + 'px'; el.classList.add('ib-clip');
    void el.offsetHeight;                          /* one reflow: commit the start height */
    el.classList.add('ib-anim'); el.style.height = to + 'px';
    settle(el, function () { el.classList.remove('ib-anim', 'ib-opening', 'ib-clip'); el.style.height = ''; if (after) after(); });
  }
  function open(el) { el.hidden = false; var to = el.scrollHeight; el.classList.add('ib-opening'); run(el, 0, to); }
  function close(el, after) { run(el, el.offsetHeight, 0, function () { if (after) after(); }); }
  window.IBMotion = { open: open, close: close, run: run, reduced: REDUCED };

  /* every <details> outside the header */
  var ds = document.querySelectorAll('details');
  [].forEach.call(ds, function (d) {
    if (d.closest('.ix-hdr') || d.hasAttribute('data-no-soft')) return;
    var sum = d.querySelector('summary'); if (!sum) return;
    var panel = document.createElement('div'); panel.className = 'ib-dc';
    while (sum.nextSibling) panel.appendChild(sum.nextSibling);
    d.appendChild(panel); d.classList.add('ib-d'); if (d.open) d.classList.add('ib-open');
    sum.addEventListener('click', function (e) {
      e.preventDefault();
      if (d.classList.contains('ib-open')) { d.classList.remove('ib-open'); close(panel, function () { if (!d.classList.contains('ib-open')) d.open = false; }); }
      else { d.open = true; d.classList.add('ib-open'); panel.classList.add('ib-opening'); run(panel, 0, panel.scrollHeight); }
    });
  });

  /* "Read more": a passage keeps its opening sentence(s); the rest opens in place. Nothing is removed from
     the source, so without JavaScript the whole text shows. A group is a container whose direct, text-only
     paragraphs are read as one passage. */
  var GROUPS = '[data-read-more]';             /* opt-in per container; the homepage shows its text in full (owner, 26 Nov) */
  var LIMIT = 40;                                   /* words that may stay visible */
  function words(s) { s = s.replace(/\s+/g, ' ').trim(); return s ? s.split(' ').length : 0; }
  function sentences(s) { return s.match(/[^.!?]+[.!?]+(?=\s|$)\s*|[^.!?]+$/g) || [s]; }
  var groups = document.querySelectorAll(GROUPS), uid = 0;
  [].forEach.call(groups, function (box) {
    var ps = [], i, total = 0;
    for (i = 0; i < box.children.length; i++) { var el = box.children[i]; if (el.tagName === 'P' && !el.children.length && !el.className) ps.push(el); }
    for (i = 0; i < ps.length; i++) total += words(ps[i].textContent);
    if (!ps.length || total <= LIMIT) return;
    var first = ps[0], parts = sentences(first.textContent), keep = parts[0], k = 1;
    while (k < parts.length && words(keep + parts[k]) <= LIMIT) { keep += parts[k]; k++; }
    var rest = parts.slice(k).join(''), hidden = [], id = 'ib-rm-' + (++uid);
    if (!rest && ps.length < 2) return;
    var wrap = document.createElement('div'); wrap.className = 'ib-rm-box'; wrap.id = id;
    first.parentNode.insertBefore(wrap, first);
    for (i = 0; i < ps.length; i++) wrap.appendChild(ps[i]);
    if (rest) {
      var span = document.createElement('span'); span.className = 'ib-rm-rest'; span.textContent = rest;
      first.textContent = keep.replace(/\s+$/, '') + ' '; first.appendChild(span); hidden.push(span);
    }
    for (i = 1; i < ps.length; i++) { ps[i].classList.add('ib-rm-rest'); hidden.push(ps[i]); }
    function show(v) { for (var j = 0; j < hidden.length; j++) hidden[j].hidden = !v; }
    show(false);
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ib-rm';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', id); btn.textContent = 'Read more';
    wrap.insertAdjacentElement('afterend', btn);
    btn.addEventListener('click', function () {
      var opening = btn.getAttribute('aria-expanded') !== 'true', h0 = wrap.offsetHeight, h1;
      btn.setAttribute('aria-expanded', opening ? 'true' : 'false'); btn.textContent = opening ? 'Read less' : 'Read more';
      wrap.style.height = '';
      if (opening) { show(true); h1 = wrap.offsetHeight; wrap.classList.add('ib-opening'); run(wrap, h0, h1); }
      else { show(false); h1 = wrap.offsetHeight; show(true); run(wrap, h0, h1, function () { if (btn.getAttribute('aria-expanded') !== 'true') show(false); }); }
    });
  });
})();

/* ---------------------------------------------------------------------------------------------------
   Pages that carry a dot visual (a cover band with data-dots) fetch dots.js here if they have not loaded
   it themselves, so the generated pages need no extra script tag.
   --------------------------------------------------------------------------------------------------- */
(function () {
  if (!document.querySelector('[data-dots]') || window.IBDots) return;
  if (document.querySelector('script[src*="dots.js"]')) return;
  var sc = document.createElement('script'); sc.src = '/dots.js?v=57'; sc.defer = true; document.head.appendChild(sc);
})();

/* The image curtain on the pages built by tools/build_pages.py: mark each image as it scrolls in. */
(function () {
  var imgs = document.querySelectorAll('main.p2 .rv-img'); if (!imgs.length) return;
  if (!('IntersectionObserver' in window)) { [].forEach.call(imgs, function (el) { el.classList.add('is-in'); }); return; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px 50px 0px', threshold: 0 });
  [].forEach.call(imgs, function (el) { io.observe(el); });
  window.addEventListener('load', function () { [].forEach.call(imgs, function (el) { if (el.getBoundingClientRect().bottom < 0) el.classList.add('is-in'); }); });
})();

/* Sticky index on the inner pages: the entry for the item nearest the middle of the screen is bright. */
(function () {
  var groups = document.querySelectorAll('.in-idx'); if (!groups.length) return;
  var tick = false;
  function update() {
    tick = false; var mid = window.innerHeight / 2;
    [].forEach.call(groups, function (g) {
      var items = g.querySelectorAll('.in-idx-item'), nav = g.querySelectorAll('.in-idx-nav li'), best = 0, bd = Infinity;
      [].forEach.call(items, function (it, i) { var r = it.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i; } });
      [].forEach.call(nav, function (li, i) { li.classList.toggle('is-on', i === best); });
    });
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', update); update();
})();


/* ---------------------------------------------------------------------------------------------------
   PHONE EDITION (Shayan, 28 Nov 2026). Runs at 760px and under only; nothing here runs on desktop.
   1. The menu opens with both groups standing open (a tap on a group label closes or opens it).
   2. The desktop notice: homepage only, see the note at the code. It closes on the cross, on "Continue on this
      phone", on Escape and on a tap outside it, and never opens over a form, the menu or another pop-up.
   --------------------------------------------------------------------------------------------------- */
(function () {
  var d = document, w = window, root = d.documentElement;
  var mq = w.matchMedia ? w.matchMedia('(max-width: 760px)') : null;
  if (!mq || !mq.matches) return;

  /* ---------- 1. menu ---------- */
  var hdr = d.getElementById('ix-hdr'), burger = hdr && hdr.querySelector('.ix-burger'), mnav = d.getElementById('ix-mnav');
  if (burger && mnav) {
    var opened = false;
    burger.addEventListener('click', function () {
      if (opened || !mq.matches) return;
      opened = true;
      [].forEach.call(mnav.querySelectorAll('.ix-macc--drop'), function (acc) {
        var b = acc.querySelector('.ix-mtop');
        acc.classList.add('is-open');
        if (b) b.setAttribute('aria-expanded', 'true');
      });
    });
  }

  /* ---------- 2. the desktop notice ---------- */
  /* Shayan 1 Dec: the homepage only, and only when the visitor arrives from another site, a search or a typed address,
     or refreshes the homepage. Never on another page, never on Back or Forward, never when coming to the homepage from
     a page of our own. It opens within ten seconds of the page or not at all. */
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;
  var nav = (w.performance && performance.getEntriesByType) ? performance.getEntriesByType('navigation')[0] : null, how = nav ? nav.type : 'navigate';
  function ours(u) { try { var h = new URL(u).hostname; return h === location.hostname || /(^|\.)inayaadvisory\.com$/.test(h); } catch (e) { return false; } }
  if (how === 'back_forward' || (how !== 'reload' && d.referrer && ours(d.referrer))) return;
  var DELAY = 1500, LIMIT = 9000;

  var typed = false, pop = null, last = null;
  function isField(el) { return !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && el.type !== 'hidden'; }
  d.addEventListener('input', function (e) { if (isField(e.target)) typed = true; }, true);
  d.addEventListener('change', function (e) { if (isField(e.target)) typed = true; }, true);

  function busy() {
    if (d.getElementById('loader') || root.classList.contains('intro-lock')) return true;      /* homepage loader */
    if (hdr && hdr.classList.contains('is-menu')) return true;                                 /* menu open */
    if (d.querySelector('.ga-modal.is-open, .ga-modal:not([hidden])')) return true;            /* another pop-up */
    if (isField(d.activeElement)) return true;                                                 /* a field has the cursor */
    return false;
  }

  function close() {
    if (!pop) return;
    var el = pop; pop = null;
    d.removeEventListener('keydown', onKey, true);
    el.classList.remove('is-open');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    if (last && last.focus && d.contains(last)) { try { last.focus({ preventScroll: true }); } catch (e) { last.focus(); } }
    last = null;
  }
  function onKey(e) {
    if (!pop) return;
    if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === 'Tab') {
      var f = pop.querySelectorAll('button'), first = f[0], end = f[f.length - 1];
      if (e.shiftKey && (d.activeElement === first || !pop.contains(d.activeElement))) { e.preventDefault(); end.focus(); }
      else if (!e.shiftKey && (d.activeElement === end || !pop.contains(d.activeElement))) { e.preventDefault(); first.focus(); }
    }
  }
  function show() {
    if (pop || typed || !mq.matches || performance.now() > LIMIT) return;
    if (busy()) { setTimeout(show, 500); return; }
    pop = d.createElement('div');
    pop.className = 'ix-dpop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-modal', 'true');
    pop.setAttribute('aria-labelledby', 'ix-dpop-t');
    pop.setAttribute('aria-describedby', 'ix-dpop-p');
    pop.innerHTML =
      '<div class="ix-dpop-box" tabindex="-1">' +
        '<button class="ix-dpop-x" type="button" aria-label="Close"></button>' +
        '<p class="ix-dpop-l">Inaya Advisory</p>' +
        '<h2 class="ix-dpop-t" id="ix-dpop-t">The full site is designed for desktop.</h2>' +
        '<p class="ix-dpop-p" id="ix-dpop-p">The phone edition carries the essentials. Our full materials, including the course of a mandate, are presented on a larger screen.</p>' +
        '<button class="ix-dpop-go" type="button">Continue on this phone</button>' +
      '</div>';
    d.body.appendChild(pop);
    pop.addEventListener('click', function (e) {
      if (e.target === pop || (e.target.closest && e.target.closest('.ix-dpop-x, .ix-dpop-go'))) close();
    });
    d.addEventListener('keydown', onKey, true);
    last = d.activeElement && d.activeElement !== d.body ? d.activeElement : null;
    void pop.offsetWidth;                          /* commit the start state, then a plain 250ms fade */
    pop.classList.add('is-open');
    var box = pop.querySelector('.ix-dpop-box');
    try { box.focus({ preventScroll: true }); } catch (e) { box.focus(); }
  }
  function leave() { if (!mq.matches) close(); }
  if (mq.addEventListener) mq.addEventListener('change', leave); else if (mq.addListener) mq.addListener(leave);

  w.addEventListener('pagehide', close);          /* never found open on the way Back */

  /* the wait starts once the homepage loader has left */
  (function start() {
    if (d.getElementById('loader') || root.classList.contains('intro-lock')) { setTimeout(start, 300); return; }
    setTimeout(show, DELAY);
  })();
})();

/* Every photo fades in once it has loaded, instead of popping in (Shayan 28 Nov). Curtain-revealed photos (.rv-img)
   keep their own sequence. */
(function () {
  document.documentElement.classList.add('img-fade');
  var imgs = document.querySelectorAll('main img, .ix-hdr img');
  [].forEach.call(imgs, function (i) {
    var mark = function () { i.classList.add('is-loaded'); };
    if (i.complete && i.naturalWidth) mark(); else { i.addEventListener('load', mark, { once: true }); i.addEventListener('error', mark, { once: true }); }
  });
})();

/* PHONE EDITION v5 (1 Dec 2026), phones only (760px and under; nothing here runs on a desktop):
   1. the opening gets a second, plain link beside its one button (the Firm on the homepage, otherwise down to the
      first section);
   2. long sets read as an accordion: comparison tables, the strategies and sectors, the services by phase and the groundwork. Closed, a row shows
      its title alone; open, it shows everything;
   3. sets of four or more short boxes stand two across (.ix-two);
   4. every photograph is fetched once the page itself has loaded, so none is missing however fast the visitor scrolls. */
(function () {
  var d = document, mq = window.matchMedia ? window.matchMedia('(max-width: 760px)') : null;
  if (!mq || !mq.matches) return;
  function each(l, f) { [].forEach.call(l, f); }
  function accordion(list, headOf) {
    list.classList.add('ix-acc-list');
    each([].slice.call(list.children), function (box) {
      var hd = headOf(box); if (!hd || hd.querySelector('.ix-acc-ic')) return;
      box.classList.add('ix-acc'); hd.classList.add('ix-acc-h');
      hd.setAttribute('role', 'button'); hd.setAttribute('tabindex', '0'); hd.setAttribute('aria-expanded', 'false');
      var ic = d.createElement('span'); ic.className = 'ix-acc-ic'; ic.setAttribute('aria-hidden', 'true'); hd.appendChild(ic);
      function toggle() { hd.setAttribute('aria-expanded', box.classList.toggle('is-open') ? 'true' : 'false'); }
      hd.addEventListener('click', toggle);
      hd.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    });
  }
  function run() {
    /* 1 */
    each(d.querySelectorAll('.hero-stack > .hero .btn-row, .nx-main > .nx-hero .nx-hero-b'), function (row) {
      if (row.querySelector('.ix-hero-more') || row.querySelectorAll('a, button').length !== 1 || !row.querySelector('.btn')) return;
      var a = d.createElement('a'); a.className = 'ix-hero-more';
      if (d.body.classList.contains('home') && !d.body.classList.contains('nx')) { a.href = '/firm'; a.textContent = 'The Firm'; }
      else {
        var hero = row.closest('.nx-hero'), next = hero && hero.nextElementSibling;
        while (next && !/^(SECTION|DIV)$/.test(next.tagName)) next = next.nextElementSibling;
        if (!next) return;
        if (!next.id) next.id = 'ix-first';
        a.href = '#' + next.id; a.textContent = 'Read more';
      }
      row.appendChild(a);
    });
    /* 2 */
    function hd(box) { return box.classList.contains('nx-box') ? box.querySelector(':scope > .hd') : null; }
    each(d.querySelectorAll('.nx-main .nx-boxes.nx-cmp, .nx-main .nx-group + .nx-boxes, .nx-main .nx-boxes--areas'), function (l) { accordion(l, hd); });
    each(d.querySelectorAll('.nx-main .nx-gw'), function (l) { accordion(l, function (c) { return c.querySelector(':scope > h3'); }); });
    /* 3 */
    each(d.querySelectorAll('.nx-main .nx-boxes:not(.ix-acc-list):not(.nx-meet)'), function (l) {
      var n = l.children.length; if (n >= 4 && n % 2 === 0 && !l.querySelector('ul, .ft:not(.ft--0)')) l.classList.add('ix-two');
    });
    /* 4: photographs, phones only (Shayan 1 Dec): a set of boxes becomes rows with a building at one side, alternating;
       an accordion row carries a small print; a band opens a dense section. No photograph appears twice on a page. */
    function pic(n, cls) { var s = d.createElement('span'), i = d.createElement('img'); s.className = cls; s.setAttribute('aria-hidden', 'true'); i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; i.src = '/images/phone/' + n + '.webp'; s.appendChild(i); return s; }
    function names(s) { return s.split(' '); }
    function rows(sel, list) { each(d.querySelectorAll(sel), function (b, i) { if (list[i]) { b.insertBefore(pic('row-' + list[i], 'ix-pic'), b.firstChild); b.classList.add('ix-row'); b.parentNode.classList.add('ix-rows'); b.parentNode.classList.remove('ix-two'); } }); }
    function thumbs(sel, list) { each(d.querySelectorAll(sel), function (h, i) { if (list[i]) { h.insertBefore(pic('row-' + list[i], 'ix-th'), h.firstChild); h.classList.add('ix-has-th'); } }); }
    function band(sel, n, after) { var e = d.querySelector(sel); if (e) e.parentNode.insertBefore(pic('band-' + n, 'ix-band'), after ? e.nextSibling : e); }
    var m = '.nx-main ', P = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
    if (P === '/' || P === '/index') {
      rows('.ar-grid > .ar-card', names('glass-grid-tower-portrait louvre-colonnade ionic-columns white-tower-sky'));
      band('.network-band .net-foot', 'skyline-mist');
    } else if (P === '/firm') {
      each(d.querySelectorAll(m + '.nx-boxes.ix-two > .nx-box'), function (b) { var i = b.querySelector('.hd--ph > img'); if (!i) return; var s = d.createElement('span'); s.className = 'ix-pic'; s.appendChild(i); b.insertBefore(s, b.firstChild); b.classList.add('ix-row'); b.parentNode.classList.add('ix-rows'); });
      each(d.querySelectorAll(m + '.ix-rows.ix-two'), function (l) { l.classList.remove('ix-two'); });
    } else if (P === '/our-principles') {
      rows(m + '.nx-boxes.ix-two > .nx-box', names('louvre-colonnade glass-corner-up white-tower-sky leadenhall-building concrete-facade torre-picasso'));
      band(m + 'section.nx-s:nth-of-type(2) .nx-boxes', 'vienna-opera');
    } else if (P === '/mandate-selection') {
      band(m + '.nx-panel > *', 'toronto-centre');
      thumbs(m + '.nx-cmp > .ix-acc > .ix-acc-h', names('shard-london michigan-avenue-chicago shanghai-tower'));
      rows(m + '.nx-boxes.ix-two > .nx-box', names('commerzbank-tower chrysler-building concrete-staircase montreal-tower'));
    } else if (P === '/what-we-do') {
      each([].slice.call(d.querySelectorAll(m + '.nx-boxes:not(.ix-acc-list)')).slice(-1), function (l) { l.parentNode.insertBefore(pic('band-columns-shadows', 'ix-band'), l); });
    } else if (P === '/capital-raising') {
      thumbs('#structure .ix-acc-h', names('leadenhall-building shard-london park-avenue-towers empire-state-building'));
      band('#weighs .nx-boxes', 'marunouchi');
      band('#timeline .nx-zz-c:nth-of-type(3)', 'world-trade', true);
      rows('#investors .nx-box', names('us-capitol dubai-water ionic-columns louvre-colonnade chrysler-building rockefeller-center shanghai-tower montreal-tower'));
      band('#signals .nx-stats', 'skyline-mist');
    } else if (P === '/mergers-acquisitions') {
      rows('#first-question .nx-box', names('glass-corner-up white-tower-sky'));
      thumbs('#routes .ix-acc-h', names('leadenhall-building chrysler-building rockefeller-center toronto-towers'));
      band('#weighs .nx-boxes', 'chicago-river');
      band('#timeline .nx-zz-c:nth-of-type(3)', 'grid-tower', true);
    } else if (P === '/majlis') {
      rows('.mz-grps > .mz-grp', names('ionic-columns louvre-colonnade glass-grid-tower-portrait white-tower-sky'));
    } else if (P === '/mandateconsultation') {
      band(m + 'section.nx-s:nth-of-type(1) .nx-boxes', 'corner-up');
      band(m + 'section.nx-s:nth-of-type(2) .nx-boxes', 'london-dusk');
    }
    /* 5: no empty space in a box. Boxes side by side get the same number of lines: the shorter text is set narrower until
       it runs to the height of its neighbour; a pair that cannot be matched makes the whole set stack. */
    var SETS = '.nx-stats:not(.nx-stats--pm):not(.nx-stats--sig), #about .sa-nums, .mz-cus', TXT = '.nx-stat-k, .sa-k, .mz-cu-p';
    function fit() {
      each(d.querySelectorAll(SETS), function (l) {
        l.classList.remove('ix-one');
        var k = [].slice.call(l.children), ok = true;
        k.forEach(function (c) { each(c.querySelectorAll(TXT), function (p) { p.style.paddingInline = ''; }); });
        for (var i = 0; i + 1 < k.length; i += 2) {
          var a = k[i].querySelector(TXT), b = k[i + 1].querySelector(TXT); if (!a || !b) continue;
          if (Math.abs(a.getBoundingClientRect().top - b.getBoundingClientRect().top) > 3) { if (a.offsetTop && Math.abs(k[i].offsetTop - k[i + 1].offsetTop) > 3) continue; ok = false; continue; }
          function lines(e) { var g = d.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect().height; }
          var s = lines(a) < lines(b) ? a : b, t = s === a ? b : a, n = 0, c = getComputedStyle(s).textAlign === 'center';
          while (lines(s) < lines(t) - 3 && n < (c ? 44 : 84)) { n += 2; s.style.setProperty('padding-inline', c ? n + 'px' : '0 ' + n + 'px', 'important'); }
          if (Math.abs(lines(s) - lines(t)) > 3) ok = false;
        }
        if (!ok && !l.classList.contains('mz-cus')) { l.classList.add('ix-one'); k.forEach(function (c) { each(c.querySelectorAll(TXT), function (p) { p.style.paddingInline = ''; }); }); }
      });
    }
    fit(); if (d.fonts && d.fonts.ready) d.fonts.ready.then(fit);
    var fw = innerWidth; window.addEventListener('resize', function () { if (innerWidth !== fw) { fw = innerWidth; if (mq.matches) fit(); } });
    /* 6 */
    function photos() { each(d.querySelectorAll('main img[loading="lazy"], body > section img[loading="lazy"], body > .wrap img[loading="lazy"]'), function (i) { i.decoding = 'sync'; i.loading = 'eager'; }); }
    if (d.readyState === 'complete') photos(); else window.addEventListener('load', photos, { once: true });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', run); else run();
})();

/* PHONE v4 (Shayan, 29 Nov 2026): on phones the Senior Advisor's institution logos sit as one small row directly under
   "David Hunter, Senior Advisor", above his line. Desktop keeps them under the figures. */
(function () {
  function run() {
    if (!window.matchMedia('(max-width: 760px)').matches) return;
    var logos = document.querySelector('#about .sa-logos'), id = document.querySelector('#about .sa-id');
    if (logos && id && id.nextElementSibling !== logos) id.parentNode.insertBefore(logos, id.nextSibling);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

/* LOADING (30 Nov 2026).
   1. The menu photographs load once the page itself has loaded, or as soon as the pointer or the keyboard reaches the header.
   2. Coming back from the browser's back/forward cache can never show a curtain or a locked page.
   3. Pages are fetched as the pointer rests on their links (browsers that support speculation rules; ignored elsewhere). */
(function () {
  var d = document, root = d.documentElement, hdr = d.getElementById('ix-hdr');
  function photos() { root.classList.add('ix-mi'); }
  function later() { if (window.requestIdleCallback) window.requestIdleCallback(photos, { timeout: 1500 }); else setTimeout(photos, 300); }
  if (d.readyState === 'complete') later(); else window.addEventListener('load', later, { once: true });
  if (hdr) { ['pointerenter', 'focusin', 'touchstart'].forEach(function (n) { hdr.addEventListener(n, photos, { once: true, passive: true }); }); }

  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    [].forEach.call(d.querySelectorAll('#loader, .page-trans'), function (el) { if (el.parentNode) el.parentNode.removeChild(el); });
    root.classList.remove('intro-lock');
  });

  try {
    if (window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
      var s = d.createElement('script'); s.type = 'speculationrules';
      s.textContent = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/api/*' } }, { not: { href_matches: '/majlis/*' } }, { not: { href_matches: '/*.pdf' } }] }, eagerness: 'moderate' }] });
      d.head.appendChild(s);
    }
  } catch (e) {}
})();
