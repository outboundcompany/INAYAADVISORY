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
   2. The desktop notice: about 12 seconds after the page opens (after the homepage loader has finished),
      once per visit, a short pop-up says the full site is designed for desktop. It closes on the cross,
      on "Continue on this phone", on Escape and on a tap outside it. It never opens while a form is being
      filled, while the menu or another pop-up is open, or on the member pages of the Majlis.
      /?popnow shortens the wait for testing and ignores the once-per-visit record.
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
  if (/^\/majlis\/./.test(location.pathname)) return;
  /* Shayan 28 Nov: on the homepage the notice shows on every visit and every refresh, shortly after the loader;
     on other pages it shows once per visit to the site. */
  var HOME = location.pathname === '/' || location.pathname === '/index.html';
  var KEY = 'ix-desktop-notice', TEST = HOME || /[?&]popnow\b/.test(location.search), DELAY = HOME ? 1500 : (TEST ? 600 : 12000);
  function seen() { try { return w.sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function remember() { try { w.sessionStorage.setItem(KEY, '1'); } catch (e) {} }
  if (!TEST && seen()) return;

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
    if (pop || typed || !mq.matches) return;
    if (!TEST && seen()) return;
    if (busy()) { setTimeout(show, 4000); return; }
    remember();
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
        '<p class="ix-dpop-p" id="ix-dpop-p">The phone edition carries the essentials. Our full materials, including the course of a mandate and our network profiles, are presented on a larger screen.</p>' +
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
