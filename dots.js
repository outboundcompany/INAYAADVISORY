/* Inaya dot visuals (26 Nov 2026, owner, final direction): four things, each readable as what it is.
     columns   the pillar mark, forming from loose dots in the first-visit loader only
     lines     a few points of light travelling the cover's solid pillar lines
     sphere    the investor network: a slowly turning sphere of dots with a few thin lines (homepage, once)
     merge     two such spheres becoming one and parting again (homepage, once)
     map       a still dot map of the world from the firm's own drawing; single dots twinkle
     raise     a column chart in dots filling to its target line
   Use: <div class="dv" data-dots="NAME" aria-hidden="true"><canvas></canvas></div>
   Every form stands whole when it is seen; only the loader gathers from scattered dots (data-dots-intro).
   Canvas 2D, no libraries. About 30 frames a second, only while on screen and the tab is visible.
   prefers-reduced-motion: one static frame. Fewer dots on phones. */
(function () {
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INK = '244,239,230';
  var ALPHA = [0.09, 0.2, 0.36, 0.58, 0.9], SIZE = [1, 1.15, 1.35, 1.6, 1.9];
  var MAP = '040.11.01.11.01.21.01.22.01.11.06.110.022.11.09.16.07.11.038|036.23.11.03.21.11.22.11.22.06.19.030.114.041|024.23.11.09.24.11.01.21.11.01.11.24.11.05.17.015.22.011.127.031|021.216.02.21.02.11.22.11.21.01.11.01.22.04.16.015.24.13.01.11.01.17.01.133.022|019.225.11.02.11.23.04.14.05.11.22.09.23.01.21.12.02.144.01.11.019|019.223.02.11.04.21.11.04.13.016.11.23.01.23.147.021|017.25.11.217.06.22.11.08.11.015.25.01.22.142.03.12.022|018.21.06.11.214.05.25.024.11.01.21.03.21.138.06.12.023|016.11.08.11.215.04.25.020.11.03.21.01.21.03.21.138.06.12.023|026.217.01.27.11.016.21.01.21.03.11.21.11.23.141.05.12.022|026.225.019.22.02.26.143.027|026.11.220.024.29.142.01.11.026|026.212.02.27.023.211.141.028|025.215.01.25.11.21.023.25.01.12.23.03.14.02.131.028|024.214.01.25.11.023.24.03.21.03.11.22.05.12.02.130.03.12.024|024.219.025.23.11.02.11.01.11.21.01.22.19.02.129.029|023.11.218.026.23.08.21.02.18.02.125.02.12.04.11.024|024.217.033.11.07.136.03.11.02.12.024|024.216.11.027.12.04.11.010.133.05.12.025|025.11.213.028.13.05.12.02.12.04.134.031|026.13.26.02.21.11.028.12.06.111.22.12.01.129.030|025.16.21.06.21.027.11.08.110.25.11.01.127.031|025.11.01.15.06.11.026.13.07.110.01.25.03.125.031|028.13.033.16.06.19.01.28.05.120.031|028.13.07.11.025.17.04.111.01.28.04.18.01.18.034|028.13.03.11.06.11.022.18.01.113.02.26.11.06.15.03.15.01.11.034|029.16.029.123.01.21.15.07.14.05.15.035|032.14.028.123.01.14.09.13.07.15.034|035.11.028.126.012.12.09.13.034|040.12.023.124.02.11.010.12.010.12.034|037.11.01.17.019.127.058|039.18.019.125.013.11.07.11.06.11.02.11.027|039.110.018.11.05.118.020.11.01.11.05.11.030|038.112.025.115.021.11.01.11.03.13.030|037.113.025.114.023.12.02.14.030|037.115.023.19.01.13.025.11.03.12.01.12.04.11.023|037.118.020.112.026.12.06.11.04.15.019|037.119.020.111.041.14.01.11.016|038.118.020.111.030.11.011.11.01.11.018|038.118.020.111.045.11.017|039.116.021.112.037.12.023|040.115.021.112.03.11.031.14.02.11.020|041.114.021.111.02.12.031.16.01.12.019|042.113.021.110.03.12.030.110.019|042.112.022.19.04.12.027.114.018|042.112.023.15.02.11.04.11.027.115.018|042.110.025.14.03.11.04.11.027.116.017|042.19.026.12.038.116.017|042.19.066.115.018|043.17.067.115.018|043.17.067.13.04.17.019|043.16.077.14.020|043.16.077.13.010.11.010|043.14.091.11.011|043.14.079.11.09.11.013|044.13.087.12.014|044.12.087.11.016|044.13.0103|045.12.0103|046.11.0103';
  var TAU = Math.PI * 2;

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function fib(n, i, o, r) { var y = 1 - (i + 0.5) * 2 / n, q = Math.sqrt(1 - y * y), a = i * 2.399963229728653; o[0] = Math.cos(a) * q * r; o[1] = y * r; o[2] = Math.sin(a) * q * r; }

  /* ---- forms. build(asp, small) returns { n, at(i, t, p, o) -> weight }; o = [x, y, z] in units of half the short side ---- */
  var FORMS = {};

  function morph(n, A, B, Wt, D, opt) {
    opt = opt || {};
    return { n: n, at: function (i, t, p, o) {
      var g = smooth((p * 1.35 - D[i] * 0.35));
      var k = i * 3, x = A[k] + (B[k] - A[k]) * g, y = A[k + 1] + (B[k + 1] - A[k + 1]) * g, z = A[k + 2] + (B[k + 2] - A[k + 2]) * g;
      var loose = 1 - g, ph = D[i] * TAU;
      x += Math.sin(t * 0.5 + ph) * (0.006 + loose * 0.05); y += Math.cos(t * 0.42 + ph * 1.7) * (0.006 + loose * 0.05);
      if (opt.spin) { var a = opt.sway ? Math.sin(t * opt.spin) * opt.sway : t * opt.spin, c = Math.cos(a), s = Math.sin(a), X = x * c + z * s; z = -x * s + z * c; x = X; }
      if (opt.tilt) { var ct = Math.cos(opt.tilt), st = Math.sin(opt.tilt), Y = y * ct - z * st; z = y * st + z * ct; y = Y; }
      o[0] = x; o[1] = y; o[2] = z;
      return Wt[i] * (0.35 + 0.65 * g);
    } };
  }

  /* the investor network: a sphere of dots with a few thin lines joining dots on its surface (Capital Raising) */
  FORMS.sphere = function (asp, small, aspY, v) {
    var n = small ? 800 : 1400, r = rng(11), A = new Float32Array(n * 3), B = new Float32Array(n * 3), W = new Float32Array(n), D = new Float32Array(n), o = [0, 0, 0];
    for (var i = 0; i < n; i++) { fib(n, i, o, 0.8); B[i * 3] = A[i * 3] = o[0]; B[i * 3 + 1] = A[i * 3 + 1] = o[1]; B[i * 3 + 2] = A[i * 3 + 2] = o[2]; W[i] = 1; D[i] = r(); }
    var f = morph(n, A, B, W, D, { spin: 0.1, tilt: 0.34 }), links = [], hubs = small ? 7 : 12;
    for (var h = 0; h < hubs; h++) {
      var a = Math.floor(r() * n), k, tries = 0, made = 0;
      while (made < 3 && tries < 400) { tries++; k = Math.floor(r() * n); var dx = B[a * 3] - B[k * 3], dy = B[a * 3 + 1] - B[k * 3 + 1], dz = B[a * 3 + 2] - B[k * 3 + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d > 0.3 && d < 0.75) { links.push(a, k); made++; } }
    }
    /* The lines are drawn, not fixed: from one bright origin, paths run over the surface (dot to neighbouring dot) to
       nodes in other parts of the sphere, one after another; each node lights when reached and small points of light
       travel the drawn paths. Then it fades and starts again from another origin. Reduced motion: all paths drawn. */
    function near(a, tg) {
      var path = [a], cur = a, guard = 0, bx, by, bz, k, best, bd, d, dd;
      while (guard++ < 40) {
        bx = B[tg * 3] - B[cur * 3]; by = B[tg * 3 + 1] - B[cur * 3 + 1]; bz = B[tg * 3 + 2] - B[cur * 3 + 2]; if (bx * bx + by * by + bz * bz < 0.03) { path.push(tg); break; }
        best = -1; bd = 9;
        for (k = 0; k < n; k++) { bx = B[k * 3] - B[cur * 3]; by = B[k * 3 + 1] - B[cur * 3 + 1]; bz = B[k * 3 + 2] - B[cur * 3 + 2]; d = bx * bx + by * by + bz * bz; if (d < 0.004 || d > 0.05) continue; bx = B[tg * 3] - B[k * 3]; by = B[tg * 3 + 1] - B[k * 3 + 1]; bz = B[tg * 3 + 2] - B[k * 3 + 2]; dd = bx * bx + by * by + bz * bz; if (dd < bd) { bd = dd; best = k; } }
        if (best < 0) break; cur = best; path.push(cur);
      }
      return path;
    }
    var SETS = [], sI, tI;
    function d3(a, b) { var x = B[a * 3] - B[b * 3], y = B[a * 3 + 1] - B[b * 3 + 1], z = B[a * 3 + 2] - B[b * 3 + 2]; return Math.sqrt(x * x + y * y + z * z); }
    for (sI = 0; sI < 4; sI++) {
      var org = Math.floor(r() * n), og = 0, tg = [], paths = [], tries2 = 0, ok, q2; while (Math.abs(B[org * 3 + 1]) > 0.38 && og++ < 60) org = Math.floor(r() * n);   /* origin near the middle band, where it is seen */
      while (tg.length < 10 && tries2++ < 2000) {                         /* ten targets, far from the origin and from each other: every side of the sphere */
        tI = Math.floor(r() * n); if (d3(org, tI) < 0.75) continue; ok = true;
        for (q2 = 0; q2 < tg.length; q2++) if (d3(tg[q2], tI) < 0.62) { ok = false; break; }
        if (ok) tg.push(tI);
      }
      for (q2 = 0; q2 < tg.length; q2++) paths.push(near(org, tg[q2]));
      SETS.push({ o: org, p: paths });
    }
    f.links = links;                                  /* the faint standing web stays */
    f.over = function (ctx, t, pt) {
      var CY = 11.5, cyc = REDUCED ? 6 : t % CY, S = SETS[REDUCED ? 0 : Math.floor(t / CY) % SETS.length], fade = 1 - smooth((cyc - 9) / 1.6), k, j, P, pr, a, b, seg, fr, hop, e, fz;
      var grow = clamp((cyc - 0.5) / 3.5), op = pt(S.o), oa = fade * smooth(cyc / 0.5);
      for (k = 0; k < S.p.length; k++) {
        P = S.p[k]; pr = grow * (P.length - 1); if (pr <= 0) continue;
        ctx.lineWidth = 1.3; a = pt(P[0]);
        for (j = 1; j < P.length && j - 1 < pr; j++) {
          b = pt(P[j]); fr = Math.min(1, pr - (j - 1));
          ctx.strokeStyle = 'rgba(' + INK + ',' + ((a[2] + b[2] > 0 ? 0.9 : 0.3) * fade) + ')';
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + (b[0] - a[0]) * fr, a[1] + (b[1] - a[1]) * fr); ctx.stroke(); a = b;
        }
        for (hop = 1; hop <= 3; hop++) {             /* the nodes along the way light as the line reaches them */
          j = Math.round((P.length - 1) * hop / 3); if (pr < j) break;
          e = pt(P[j]); fz = (e[2] > 0 ? 1 : 0.4) * fade * smooth((pr - j) / 0.6 + 0.4);
          ctx.fillStyle = 'rgba(' + INK + ',' + (0.95 * fz) + ')'; ctx.fillRect(e[0] - 1.9, e[1] - 1.9, 3.8, 3.8);
          ctx.fillStyle = 'rgba(' + INK + ',' + (0.14 * fz) + ')'; ctx.fillRect(e[0] - 5, e[1] - 5, 10, 10);
        }
        if (!REDUCED && grow > 0.2) { var tv = ((t * 0.32 + k * 0.37) % 1) * Math.min(pr, P.length - 1); seg = Math.floor(tv); a = pt(P[seg]); b = pt(P[Math.min(P.length - 1, seg + 1)]); fr = tv - seg; ctx.fillStyle = 'rgba(255,255,255,' + (fade * (a[2] > 0 ? 1 : 0.4)) + ')'; ctx.fillRect(a[0] + (b[0] - a[0]) * fr - 1.5, a[1] + (b[1] - a[1]) * fr - 1.5, 3, 3); }
      }
      ctx.fillStyle = 'rgba(' + INK + ',' + (0.18 * oa) + ')'; ctx.fillRect(op[0] - 7, op[1] - 7, 14, 14);
      ctx.fillStyle = 'rgba(255,255,255,' + oa + ')'; ctx.fillRect(op[0] - 2.6, op[1] - 2.6, 5.2, 5.2);
    };
    return f;
  };

  /* two smaller spheres, each with its own lines, draw together and become one larger sphere whose lines
     rejoin; it holds, then they part again, slowly (Mergers and Acquisitions). Same dots and lines as above. */
  FORMS.merge = function (asp, small) {
    var h = small ? 400 : 700, n = h * 2, r = rng(43), SM = new Float32Array(n * 3), BG = new Float32Array(n * 3), o = [0, 0, 0], i, big = [];
    for (i = 0; i < n; i++) { fib(n, i, o, 0.8); big.push([o[0], o[1], o[2]]); }
    big.sort(function (a, b) { return a[0] - b[0]; });                    /* the left half of the large sphere comes from the left body */
    for (i = 0; i < n; i++) {
      var second = i >= h, j = second ? i - h : i; fib(h, j, o, 0.4);
      SM[i * 3] = o[0]; SM[i * 3 + 1] = o[1]; SM[i * 3 + 2] = o[2];
      var bp = big[second ? h + j : j]; BG[i * 3] = bp[0]; BG[i * 3 + 1] = bp[1]; BG[i * 3 + 2] = bp[2];
    }
    var links = [], hubs = small ? 8 : 14, D2 = function (P, a, b) { var x = P[a * 3] - P[b * 3], y = P[a * 3 + 1] - P[b * 3 + 1], z = P[a * 3 + 2] - P[b * 3 + 2]; return Math.sqrt(x * x + y * y + z * z); };
    for (var q = 0; q < hubs; q++) {
      var a = Math.floor(r() * h) + (q % 2 ? h : 0), tries = 0, made = 0, k;
      while (made < 3 && tries < 900) { tries++; k = Math.floor(r() * h) + (q % 2 ? h : 0); var ds = D2(SM, a, k), db = D2(BG, a, k); if (ds > 0.16 && ds < 0.42 && db > 0.2 && db < 0.8) { links.push(a, k); made++; } }
    }
    var sep = Math.min(0.62, asp * 0.5), ct = Math.cos(0.34), st = Math.sin(0.34);
    /* The loop always starts with the two apart (and restarts there whenever its tab is opened: el._reset).
       Merged, the body is wider than it is tall and carries a brighter band where the two joined, and it only
       sways, so no frame matches the single sphere used for Capital Raising. Reduced motion: the two, side by side. */
    var t0 = -1, v = arguments[3];
    return { n: n, links: links, at: function (i, t, p, o) {
      if (i === 0 && (t0 < 0 || (v && v.el._reset))) { t0 = t; if (v) v.el._reset = false; }
      var cyc = REDUCED ? 0 : (t - t0) % 18, g = cyc < 1.6 ? 0 : cyc < 6.1 ? smooth((cyc - 1.6) / 4.5) : cyc < 12 ? 1 : cyc < 16.5 ? 1 - smooth((cyc - 12) / 4.5) : 0;
      var second = i >= h, k = i * 3, a1 = t * 0.12 * (second ? -1 : 1), c1 = Math.cos(a1), s1 = Math.sin(a1), a2 = 0.42 * Math.sin(t * 0.22), c2 = Math.cos(a2), s2 = Math.sin(a2);
      var sx = SM[k] * c1 + SM[k + 2] * s1 + (second ? sep : -sep), sy = SM[k + 1], sz = -SM[k] * s1 + SM[k + 2] * c1;
      var bx = (BG[k] * c2 + BG[k + 2] * s2) * 1.2, by = BG[k + 1] * 0.86, bz = -BG[k] * s2 + BG[k + 2] * c2;
      var x = sx + (bx - sx) * g, y = sy + (by - sy) * g, z = sz + (bz - sz) * g, Y = y * ct - z * st; z = y * st + z * ct;
      o[0] = x; o[1] = Y; o[2] = z;
      var seam = Math.abs(BG[k]) < 0.05;
      return seam ? 1 + 0.5 * g : 1 - 0.38 * g;
    } };
  };

  var STROKES = [40, 56, 70, 80, 95, 105, 120, 130, 144, 160];
  function strokeX(W) { var w = (window.innerHeight || 800) * 0.84, out = [], k, x; for (k = 0; k < STROKES.length; k++) { x = W - 0.7 * w + STROKES[k] / 200 * w; if (x < W - 1) out.push(x); } return out; }

  /* the cover's pillar lines are the page's own solid SVG lines (unchanged). This form only adds a few small
     soft points of light travelling slowly up (some down) those lines. */
  FORMS.lines = function (asp, small, aspY, v) {
    var xs = strokeX(v.W), H = v.H, u = v.unit, r = rng(97), per = 0, still = 0, trav = xs.length * 3, n = trav;   /* the lines themselves are the page's own solid SVG lines */
    var X = new Float32Array(n), Y = new Float32Array(n), SP = new Float32Array(n), PH = new Float32Array(n), PD = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      var line = i < still ? Math.floor(i / per) : (i - still) % xs.length;
      X[i] = (xs[line] - v.W / 2) / u;
      Y[i] = i < still ? (i % per) * step + 2 : r() * H;
      SP[i] = i < still ? 0 : (r() < 0.72 ? -1 : 1) * (7 + r() * 13);          /* px a second; most travel up */
      PH[i] = r() * 400; PD[i] = 90 + r() * 240;
    }
    return { n: n, flat: true, at: function (i, t, p, o) {
      var y = Y[i];
      o[0] = X[i]; o[1] = (H / 2 - y) / u; o[2] = 0;
      if (SP[i]) return 0.62 * Math.pow(Math.sin(Math.PI * y / H), 0.6) * (0.55 + 0.45 * Math.sin(PH[i]));   /* still points of light: fixed places, fixed brightness, fading at the ends */
      var c = (t + PH[i]) % PD[i]; if (c < 2.6) { var s = Math.sin(Math.PI * c / 2.6); return 0.1 + 0.26 * s * s; }
      return 0.1;
    } };
  };

  /* the pillar mark: two brackets with flared ends and three bars (the logo's own proportions, 200 by 280) */
  FORMS.columns = function (asp, small, aspY, v) {
    var n = v && v.fixed && v.fixed < 110 ? (small ? 520 : 760) : small ? 1100 : 2400, r = rng(23), A = new Float32Array(n * 3), B = new Float32Array(n * 3), W = new Float32Array(n), D = new Float32Array(n);
    var S = 1.74 / 280;
    function mark() {
      var u = r() * 18384, x, y = r() * 280;
      if (u < 8400) { var b = Math.floor(u / 2800); x = [70, 95, 120][b] + r() * 10; }
      else {
        var left = r() < .5, e;
        if (r() < 0.9) x = 40 + r() * 16;
        else { e = r() * 16; y = r() < .5 ? e : 280 - e; var lim = 8 + 32 * Math.pow(e / 16, 0.6); x = lim + r() * (40 - lim); }
        if (!left) x = 200 - x;
      }
      return [(x - 100) * S, (140 - y) * S];
    }
    for (var i = 0; i < n; i++) {
      var m = mark();
      B[i * 3] = m[0]; B[i * 3 + 1] = m[1]; B[i * 3 + 2] = (r() - .5) * 0.07;
      A[i * 3] = (r() * 2 - 1) * asp * 1.05; A[i * 3 + 1] = (r() * 2 - 1) * (aspY || 1) * 1.05; A[i * 3 + 2] = (r() - .5) * 1.2;
      W[i] = 0.75 + r() * 0.25; D[i] = r();
    }
    var f = morph(n, A, B, W, D, { spin: 0.22, sway: 0.32 });
    if (!v || !v.intro) return f;
    /* loader only: once formed (p from 1 to 2) the dots stream out of the mark into the cover's pillar lines */
    var xs = strokeX(v.W), C = new Float32Array(n * 2), hdr = (document.getElementById('ix-hdr') || {}).offsetHeight || 0;
    for (var j = 0; j < n; j++) { var x = xs.length ? xs[Math.floor(r() * xs.length)] : v.W + 40; C[j * 2] = (x - v.W / 2) / v.unit; C[j * 2 + 1] = (v.H / 2 - (hdr + r() * (v.H - hdr))) / v.unit; }
    return { n: n, at: function (i, t, p, o) {
      var w = f.at(i, t, p > 1 ? 1 : p, o); if (p <= 1) return w;
      var g = smooth((p - 1) * 1.4 - D[i] * 0.4);
      o[0] += (C[i * 2] - o[0]) * g; o[1] += (C[i * 2 + 1] - o[1]) * g; o[2] *= 1 - g;
      return w + (0.2 - w) * g;
    } };
  };

  FORMS.map = function (asp, small, aspY) {
    var rows = MAP.split('|'), cells = [], R = rows.length, C = 150, y, x, k, parts, v, c, r = rng(37);
    for (y = 0; y < R; y++) { parts = rows[y].split('.'); x = 0; for (k = 0; k < parts.length; k++) { v = +parts[k].charAt(0); c = +parts[k].slice(1); if (v) for (var j = 0; j < c; j++) cells.push(x + j, y, v); x += c; } }
    var step = small ? 2 : 1, pts = [];
    for (k = 0; k < cells.length; k += 3) if (step === 1 || ((cells[k] + cells[k + 1]) % 2 === 0) || cells[k + 2] === 2) pts.push(cells[k], cells[k + 1], cells[k + 2]);
    var n = pts.length / 3, A = new Float32Array(n * 3), B = new Float32Array(n * 3), W = new Float32Array(n), D = new Float32Array(n);
    var u = Math.min(asp * 2 / C, (aspY || 1) * 2 / R);   /* fills its box exactly when the box is 150 by 60 */
    for (var i = 0; i < n; i++) {
      B[i * 3] = (pts[i * 3] - C / 2) * u; B[i * 3 + 1] = (R / 2 - pts[i * 3 + 1]) * u; B[i * 3 + 2] = 0;
      A[i * 3] = B[i * 3] + (r() - .5) * asp * 1.6; A[i * 3 + 1] = B[i * 3 + 1] + (r() - .5) * 1.6; A[i * 3 + 2] = (r() - .5) * 1.4;
      W[i] = pts[i * 3 + 2] === 2 ? 1 : 0.42;
    }
    /* the map stands still. A handful of single dots brighten and fade at random, each over 1.5 to 3 seconds,
       a little more often inside the three lit regions, so it shines rather than moves. */
    var P = new Float32Array(n), L = new Float32Array(n), O = new Float32Array(n);
    for (i = 0; i < n; i++) { var lit = W[i] === 1; P[i] = (lit ? 110 : 520) * (0.6 + r() * 0.8); L[i] = 1.5 + r() * 1.5; O[i] = r() * P[i]; }
    return { n: n, flat: true, at: function (i, t, p, o) {
      o[0] = B[i * 3]; o[1] = B[i * 3 + 1]; o[2] = 0;
      var base = W[i] === 1 ? 0.76 : 0.34, c = (t + O[i]) % P[i];
      if (c < L[i]) { var s = Math.sin(Math.PI * c / L[i]); return base + (1 - base) * s * s; }
      return base;
    } };
  };

  /* One region of the world map, enlarged, in the same dots (Global Access pop-ups): data-region = na, eu or gulf.
     The region's own land is brighter than its neighbours, a few dots shimmer, and soft points of light breathe
     slowly over its main financial centres (no labels). */
  FORMS.region = function (asp, small, aspY, v) {
    var BOX = { na: [16, 50, 2, 25, [40.5, 17.8, 38.3, 16.9, 34.9, 17.3, 20.6, 19, 41.8, 17.2]], eu: [58, 84, 2, 21, [71, 12.2, 71.9, 13.2, 74.6, 12.7, 74.5, 13.7, 73, 11.9, 78.4, 7.6]], gulf: [82, 99, 17, 30, [90.2, 24.5, 93.4, 24.6, 93.8, 24.3, 92.2, 24.2, 90.8, 22.7]] };
    var bx = BOX[v.el.getAttribute('data-region')] || BOX.na, x0 = bx[0], x1 = bx[1], y0 = bx[2], y1 = bx[3], CT = bx[4];
    var rows = MAP.split('|'), pts = [], y, x, k, parts, val, c, r = rng(53), j;
    for (y = y0; y < y1 && y < rows.length; y++) { parts = rows[y].split('.'); x = 0; for (k = 0; k < parts.length; k++) { val = +parts[k].charAt(0); c = +parts[k].slice(1); if (val) for (j = 0; j < c; j++) if (x + j >= x0 && x + j < x1) pts.push(x + j, y, val); x += c; } }
    var n = pts.length / 3, w = x1 - x0, h = y1 - y0, u = Math.min(asp * 2 / w, (aspY || 1) * 2 / h) * 0.96, mx = (x0 + x1 - 1) / 2, my = (y0 + y1 - 1) / 2;
    var P = new Float32Array(n), L = new Float32Array(n), O = new Float32Array(n), i;
    for (i = 0; i < n; i++) { P[i] = (pts[i * 3 + 2] === 2 ? 26 : 90) * (0.6 + r() * 0.8); L[i] = 1.6 + r() * 1.6; O[i] = r() * P[i]; }
    var f = { n: n, flat: true, at: function (i, t, p, o) {
      o[0] = (pts[i * 3] - mx) * u; o[1] = (my - pts[i * 3 + 1]) * u; o[2] = 0;
      var base = pts[i * 3 + 2] === 2 ? 0.76 : 0.24, c = (t + O[i]) % P[i];
      if (!REDUCED && c < L[i]) { var s = Math.sin(Math.PI * c / L[i]); return base + (1 - base) * s * s; }
      return base;
    } };
    f.over = function (ctx, t) {
      var U = v.unit, cx = v.W / 2, cy = v.H / 2, k, X, Y, br, g, R;
      for (k = 0; k < CT.length; k += 2) {
        X = cx + (CT[k] - mx) * u * U; Y = cy - (my - CT[k + 1]) * u * U; br = REDUCED ? 0.75 : 0.6 + 0.4 * Math.sin(t * 0.7 + k * 1.3); R = 20 + 8 * br;
        g = ctx.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, 'rgba(' + INK + ',' + (0.34 * br) + ')'); g.addColorStop(0.4, 'rgba(' + INK + ',' + (0.1 * br) + ')'); g.addColorStop(1, 'rgba(' + INK + ',0)');
        ctx.fillStyle = g; ctx.fillRect(X - R, Y - R, R * 2, R * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.75 + 0.25 * br) + ')'; ctx.fillRect(X - 1.6, Y - 1.6, 3.2, 3.2);
      }
    };
    return f;
  };

  /* the raise: a column chart in dots. Columns fill from the base, each higher than the last, until the
     last one reaches the target line. Then it holds, clears softly and builds again. */
  FORMS.raise = function (asp, small) {
    var cols = small ? 6 : 8, rowsN = small ? 12 : 16, cw = 3, n = cols * rowsN * cw + (small ? 40 : 70), tl = n - cols * rowsN * cw;
    var Wd = Math.min(asp * 0.82, 1.5), Ht = 1.45, base = -0.78;
    return { n: n, flat: true, at: function (i, t, p, o) {
      var cyc = REDUCED ? 9 : (t + 3) % 16, grow = smooth(cyc / 4.5), fade = cyc > 14.2 ? 1 - smooth((cyc - 14.2) / 1.6) : 1;
      if (i >= n - tl) { var k = (i - (n - tl)) / (tl - 1); o[0] = (k * 2 - 1) * Wd * 1.06; o[1] = base + Ht + 0.06; o[2] = 0; return 0.5; }   /* the target line */
      var c = Math.floor(i / (rowsN * cw)), rem = i % (rowsN * cw), rw = Math.floor(rem / cw), sub = rem % cw;
      var full = Math.round(rowsN * (0.3 + 0.7 * (c / (cols - 1)))), lit = full * clamp(grow * 1.5 - (c / cols) * 0.5);
      o[0] = -Wd + 2 * Wd * ((c + 0.5) / cols) + (sub - 1) * 0.045; o[1] = base + (rw + 0.5) * (Ht / rowsN); o[2] = 0;
      if (rw >= full) return 0;
      return rw < lit ? 0.24 + (0.5 + 0.26 * (c === cols - 1 ? 1 : 0.4)) * fade : 0.24;
    } };
  };

  /* On a Mandate (homepage, once): one field of dots that moves between eight formations, one per step.
     The host element carries the active step in el._step (0 to 7). On a change the dots travel from where they
     are to the new formation over 1.2s, then idle there. tl is the time since the step became active. */
  FORMS.steps = function (asp, small, aspY, v) {
    var N = 640, r = rng(811), i, R1 = new Float32Array(N), R2 = new Float32Array(N), R3 = new Float32Array(N), BR = new Uint8Array(N);
    for (i = 0; i < N; i++) { R1[i] = r(); R2[i] = r(); R3[i] = r(); BR[i] = r() < 0.06 ? 1 : 0; }
    function gx(i) { return Math.sqrt(-2 * Math.log(R1[i] + 1e-6)) * Math.cos(6.2832 * R2[i]); }
    function gy(i) { return Math.sqrt(-2 * Math.log(R1[i] + 1e-6)) * Math.sin(6.2832 * R2[i]); }
    function ez(x) { x = clamp(x); return 1 - Math.pow(1 - x, 4); }
    var q = [0, 0, 0];                                   /* x, y, weight */
    /* The actors are the same in every step: dots 0 to 195 are the client's raise at the centre; 196 to 615 are twelve
       groups of investors (35 each) at fixed, irregular places; 616 to 639 are single points that carry things. */
    var PA = [], PR = [], PERM = [4, 9, 1, 7, 11, 2, 6, 0, 10, 3, 8, 5];
    for (i = 0; i < 12; i++) { PA.push(i * 0.5236 + (r() - 0.5) * 0.3); PR.push(0.66 + r() * 0.24); }
    var ORD = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].sort(function (a, b) { return PR[a] - PR[b]; }), RANK = []; for (i = 0; i < 12; i++) RANK[ORD[i]] = i;   /* nearest first */
    function cen(i) { q[0] = gx(i) * 0.085; q[1] = gy(i) * 0.085; }
    function home(i) { var pk = (i - 196) % 12; q[0] = Math.sin(PA[pk]) * PR[pk] + gx(i) * 0.036; q[1] = Math.cos(PA[pk]) * PR[pk] + gy(i) * 0.036; return pk; }
    var DX = new Float32Array(196), DY = new Float32Array(196), CX = new Float32Array(196), CY = new Float32Array(196), PGX = new Float32Array(196), PGY = new Float32Array(196), PT = new Float32Array(196), PGH = new Uint8Array(196);
    var LEN = [14, 28, 28, 28, 28, 28, 28, 14], pc = 0, row, c;
    for (i = 0; i < 196; i++) { var dr = 0.17 * Math.sqrt((i + 0.5) / 196), da = i * 2.39996; DX[i] = Math.sin(da) * dr; DY[i] = Math.cos(da) * dr; CX[i] = ((i % 7) - 3) * 0.034; CY[i] = -0.45 + ((i / 7) | 0) * 0.034; }
    for (row = 0; row < LEN.length; row++) for (c = 0; c < LEN[row]; c++) { PGX[pc] = -0.5 + c * 0.037; PGY[pc] = 0.3675 - row * 0.105; PT[pc] = 1.9 + row * 0.6 + c * 0.02; PGH[pc] = row === 0 ? 1 : 0; pc++; }
    /* step 7: the globe. Land comes from the same dot map (Mercator rows), every second cell; then the origin, six destinations and one arc's trail. */
    var GV = [], GN = 0, mr = MAP.split('|'), my, mx, mk, mp, D2R = Math.PI / 180;
    function gv(lat, lon, out) { var la = lat * D2R, lo = lon * D2R; out.push(Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)); }
    for (my = 0; my < mr.length; my += 2) { mp = mr[my].split('.'); mx = 0; for (mk = 0; mk < mp.length; mk++) { var mv = +mp[mk].charAt(0), mc = +mp[mk].slice(1); if (mv) for (var mj = 0; mj < mc; mj++) if ((mx + mj) % 2 === 0) { gv((2 * Math.atan(Math.exp(1.654 - my * 0.0493)) - Math.PI / 2) / D2R, (mx + mj - 64) / 0.4118 - 17, GV); GN++; } mx += mc; } }
    if (GN > 540) { var keep = [], st = GN / 540; for (i = 0; i < 540; i++) { var gs = Math.floor(i * st) * 3; keep.push(GV[gs], GV[gs + 1], GV[gs + 2]); } GV = keep; GN = 540; }   /* evenly thinned, so the south is not cut off */
    var GO = [], GD = [], GW = [], DEST = [41, -74, -23, -46, -26, 28, 25, 55, 2, 103, 20, -99];
    gv(48, 5, GO); for (i = 0; i < 6; i++) { gv(DEST[i * 2], DEST[i * 2 + 1], GD); GW.push(Math.acos(GO[0] * GD[i * 3] + GO[1] * GD[i * 3 + 1] + GO[2] * GD[i * 3 + 2])); }
    var F = [
      function (i, t, tl) {                              /* 01 two parties facing each other, and a faint stream passing between them. The left one is the client's raise. */
        if (i < 446) { var s = i < 196 ? -1 : 1; q[0] = s * 0.56 + gx(i) * 0.13 + Math.sin(t * 0.4 + R3[i] * 9) * 0.006; q[1] = gy(i) * 0.13 + Math.cos(t * 0.35 + R3[i] * 7) * 0.006; q[2] = 0.3 + (BR[i] ? 0.45 : 0.14 * R3[i]); return; }
        var d = i & 1 ? 1 : -1, u = (R1[i] + d * t * 0.035) % 1; if (u < 0) u += 1;
        q[0] = -0.4 + u * 0.8; q[1] = (i & 1 ? 0.035 : -0.035) + Math.sin(u * 6.28 + R2[i] * 6.28) * 0.022; q[2] = 0.34 * Math.sin(Math.PI * u);
      },
      function (i, t, tl) {                              /* 02 the raise alone; four senior people take their places around it and look into it; then it is put in better order */
        if (i < 196) { var s2 = ez((tl - 4.4) / 2.4); cen(i); q[0] += (DX[i] - q[0]) * s2; q[1] += (DY[i] - q[1]) * s2; q[2] = 0.38 + (BR[i] ? 0.4 : 0.1 * R3[i]); return; }
        if (i < 616) { home(i); q[2] = 0; return; }
        var m = i - 616, sn = m < 4 ? m : (m - 4) % 4, a = 0.785 + sn * 1.571;
        if (m < 4) { q[0] = Math.sin(a) * 0.37; q[1] = Math.cos(a) * 0.37; q[2] = ez((tl - 0.3 - m * 0.3) / 0.6); return; }
        var u = (R1[i] + t * 0.3) % 1, rad = 0.21 + u * 0.13;
        q[0] = Math.sin(a) * rad + (R2[i] - 0.5) * 0.016; q[1] = Math.cos(a) * rad + (R3[i] - 0.5) * 0.016;
        q[2] = 0.5 * Math.sin(Math.PI * u) * smooth((tl - 1.6) / 0.6) * (1 - 0.65 * smooth((tl - 6.6) / 1));
      },
      function (i, t, tl) {                              /* 03 the whole raise opens into a page (every dot takes its place in a line), the lines are written left to right, one after another; then the page folds back into one compact cluster */
        if (i < 196) {
          var c = REDUCED ? 8 : tl % 14.5, s = ez((c - 0.4) / 1.3) * (1 - ez((c - 9.4) / 1.5)), wr = smooth((c - PT[i]) / 0.45) * (1 - smooth((c - 9.2) / 0.5)), x0 = DX[i] * 0.78, y0 = DY[i] * 0.78;
          q[0] = x0 + (PGX[i] - x0) * s; q[1] = y0 + (PGY[i] - y0) * s; q[2] = 0.42 - 0.26 * s + (PGH[i] ? 0.6 : 0.42) * wr * s; return;
        }
        if (i < 616) { home(i); q[2] = 0; return; }
        q[0] = 0; q[1] = 0; q[2] = 0;
      },
      function (i, t, tl) {                              /* 04 the investors appear around the raise; it goes to the nearest first, one by one, each lighting as it is reached, then further out */
        var c = REDUCED ? 14.5 : tl % 17.5, out = 1 - smooth((c - 16.2) / 1);
        if (i < 196) { q[0] = DX[i]; q[1] = DY[i]; q[2] = 0.42 + (BR[i] ? 0.35 : 0); return; }
        if (i < 616) { var pk = home(i), lit = smooth((c - (2.05 + RANK[pk] * 0.95)) / 0.5) * out; q[2] = (0.17 + 0.45 * lit + (BR[i] ? 0.2 * lit : 0)) * ez(tl / 1.4); return; }
        var m = i - 616, ph = (c - 1.3) / 0.95, n = Math.floor(ph), f = ph - n - m * 0.05;
        if (m > 3 || REDUCED || n < 0 || n > 11 || f < 0 || f > 0.86) { q[0] = 0; q[1] = 0; q[2] = 0; return; }
        var g = ORD[n], uu = ez(f / 0.8); q[0] = Math.sin(PA[g]) * PR[g] * uu; q[1] = Math.cos(PA[g]) * PR[g] * uu; q[2] = uu < 0.3 || uu > 0.93 ? 0 : 0.95 - m * 0.22;
      },
      function (i, t, tl) {                              /* 05 one centre; outer parties come in one at a time for a short exchange, then go back */
        if (i < 196) { q[0] = gx(i) * 0.085; q[1] = gy(i) * 0.085; q[2] = 0.38 + (BR[i] ? 0.4 : 0.1 * R3[i]); return; }
        var ph = t / 3.6, turn = PERM[Math.floor(ph) % 12], f = ph - Math.floor(ph), near = REDUCED ? 0 : smooth(f / 0.24) * (1 - smooth((f - 0.74) / 0.24));
        if (i >= 616) {                                  /* a few small points passing between the visitor and the centre */
          var a0 = PA[turn], r0 = PR[turn] + (0.34 - PR[turn]) * near, u = (R1[i] + (i & 1 ? 1 : -1) * t * 0.42) % 1; if (u < 0) u += 1;
          var d = 0.2 + u * (r0 - 0.26); q[0] = Math.sin(a0) * d + (R2[i] - 0.5) * 0.02; q[1] = Math.cos(a0) * d + (R3[i] - 0.5) * 0.02;
          q[2] = 0.5 * Math.sin(Math.PI * u) * (near > 0.96 ? 1 : 0) * smooth((f - 0.24) / 0.08) * (1 - smooth((f - 0.66) / 0.08)); return;
        }
        var pk = (i - 196) % 12, me = pk === turn ? near : 0, rad = PR[pk] + (0.34 - PR[pk]) * me;
        q[0] = Math.sin(PA[pk]) * rad + gx(i) * 0.036; q[1] = Math.cos(PA[pk]) * rad + gy(i) * 0.036; q[2] = 0.24 + 0.3 * me + (BR[i] ? 0.2 : 0);
      },
      function (i, t, tl) {                              /* 06 two small pages come in from left and right, meet and become one; a signature is drawn along the foot; the page settles and glows: agreed, signed, closed */
        var done = smooth((tl - 6.4) / 1);
        if (i < 196) {
          var right = i >= 98, j = right ? i - 98 : i, c = j % 14, row = (j / 14) | 0, s = ez((tl - 0.9) / 2.6), off = (1 - (REDUCED ? 1 : s)) * 0.26;
          q[0] = right ? 0.015 + c * 0.03 + off : -0.405 + c * 0.03 - off; q[1] = 0.3 - row * 0.085;
          q[2] = 0.36 + done * (0.16 + 0.06 * Math.sin(t * 0.8 - row * 0.5)); return;
        }
        if (i < 616) { home(i); q[2] = 0; return; }
        var m = i - 616; q[0] = -0.02 + m * 0.018; q[1] = -0.39 + 0.03 * Math.sin(m * 0.85) * (1 - m / 30);
        q[2] = 0.9 * smooth((tl - 3.9 - m * 0.07) / 0.25);
      },
      function (i, t, tl) {                              /* 07 a globe, land in dots, swaying slowly; from one bright origin fine dotted arcs travel over it to other parts of the world, each lighting softly on arrival */
        var lc = 0.3 + (REDUCED ? 0 : 0.38 * Math.sin(t * 0.13)), cl = Math.cos(lc), sl = Math.sin(lc), ux, uy, uz, w = 0, rr = 1;
        var ph = t / 2.8, k = Math.floor(ph) % 6, f = REDUCED ? 0.99 : ph - Math.floor(ph);
        if (i < GN) { ux = GV[i * 3]; uy = GV[i * 3 + 1]; uz = GV[i * 3 + 2]; w = 0.44; }
        else if (i === GN) { ux = GO[0]; uy = GO[1]; uz = GO[2]; w = 1; }
        else if (i <= GN + 6) { var d = i - GN - 1; ux = GD[d * 3]; uy = GD[d * 3 + 1]; uz = GD[d * 3 + 2]; w = 0.5 + (REDUCED ? 0.4 : d === k ? 0.5 * smooth((f - 0.68) / 0.1) : d === (k + 5) % 6 ? 0.5 * (1 - f) : 0); }
        else if (i <= GN + 6 + 14) {
          var u = f / 0.7 - (i - GN - 7) * 0.032; if (REDUCED || u <= 0.03 || u >= 0.99) { q[0] = 0; q[1] = 0; q[2] = 0; return; }
          var om = GW[k], so = Math.sin(om), a = Math.sin((1 - u) * om) / so, b = Math.sin(u * om) / so;
          ux = a * GO[0] + b * GD[k * 3]; uy = a * GO[1] + b * GD[k * 3 + 1]; uz = a * GO[2] + b * GD[k * 3 + 2]; rr = 1 + 0.16 * Math.sin(Math.PI * u); w = 0.9 - (i - GN - 7) * 0.05;
        } else { var ra = (i - GN - 21) / (N - GN - 21) * 6.2832; q[0] = Math.sin(ra) * 0.635; q[1] = Math.cos(ra) * 0.635; q[2] = 0.12; return; }      /* the rim of the globe */
        var X = ux * cl - uz * sl, Z = ux * sl + uz * cl, Y = uy * 0.99 - Z * 0.14; Z = uy * 0.14 + Z * 0.99;
        q[0] = X * 0.62 * rr; q[1] = Y * 0.62 * rr; q[2] = Z <= 0.02 ? 0 : w * (i < GN ? 0.55 + 0.45 * Z : 1) * smooth(Z / 0.18);
      },
      function (i, t, tl) {                              /* 08 a calm, steady orbit: three rings circling a small centre, kept compact */
        if (i < 40) { q[0] = gx(i) * 0.022; q[1] = gy(i) * 0.022; q[2] = 0.6; return; }
        var k = i < 160 ? 0 : i < 360 ? 1 : 2, base = k === 0 ? 40 : k === 1 ? 160 : 360, cnt = k === 0 ? 120 : k === 1 ? 200 : 280, rad = [0.216, 0.372, 0.528][k];
        var a = (i - base) / cnt * 6.2832 + t * [0.1, 0.06, 0.038][k];
        q[0] = Math.sin(a) * rad; q[1] = Math.cos(a) * rad;
        var hd = ((a / 6.2832) % 1 + 1) % 1; q[2] = 0.3 + 0.4 * Math.pow(hd, 4) + (BR[i] ? 0.2 : 0);
      }
    ];
    var cur = -1, tc = 0, SX = new Float32Array(N), SY = new Float32Array(N), SW = new Float32Array(N), LX = new Float32Array(N), LY = new Float32Array(N), LW = new Float32Array(N), e = 1, tl = 100;
    return { n: N, flat: true, at: function (i, t, p, o) {
      if (i === 0) {
        var want = v.el._step || 0;
        if (want !== cur) { if (cur < 0 || REDUCED) tc = t - 100; else { SX.set(LX); SY.set(LY); SW.set(LW); tc = t; } cur = want; }
        tl = t - tc; e = REDUCED ? 1 : ez(tl / 1.2);
      }
      F[cur](i, t, tl);
      var x = q[0], y = q[1], w = q[2];
      if (e < 1) {                                   /* between steps: actors that stay are carried; what leaves fades where it is; what arrives appears in place. Nothing trails. */
        var sw = SW[i], dx = x - SX[i], dy = y - SY[i];
        if (w <= 0.01) { x = SX[i]; y = SY[i]; w = sw * (1 - clamp(e * 2.5)); }
        else if (sw <= 0.01) { w = w * clamp((e - 0.4) / 0.6); }
        else if (i >= 196 && dx * dx + dy * dy > 0.16) { if (e < 0.5) { x = SX[i]; y = SY[i]; w = sw * (1 - e * 2); } else w = w * (e * 2 - 1); }
        else { x = SX[i] + dx * e; y = SY[i] + dy * e; w = sw + (w - sw) * e; }
      }
      LX[i] = x; LY[i] = y; LW[i] = w; o[0] = x; o[1] = y; o[2] = 0;
      return w <= 0.01 ? 0 : w * 1.3 + 0.04;
    } };
  };

  /* ---------------------------------------------------------------------------------------------------------
     Graphics for the inner pages (27 Nov 2026). Each is driven by the step that is active beside it (el._step,
     set by the page's step list, or data-step when the page has no list).
     --------------------------------------------------------------------------------------------------------- */
  function stepOf(v) { if (v.el._step == null && v.el.hasAttribute('data-step')) v.el._step = +v.el.getAttribute('data-step') || 0; return v.el._step || 0; }
  /* carries a field of N dots between formations F[k](i, t, tl) -> q = [x, y, weight]; the same rules as the homepage
     graphic: what stays travels, what leaves fades where it is, what arrives appears in place. */
  function stepMorph(N, F, q, v) {
    var cur = -1, tc = 0, SX = new Float32Array(N), SY = new Float32Array(N), SW = new Float32Array(N), LX = new Float32Array(N), LY = new Float32Array(N), LW = new Float32Array(N), e = 1, tl = 100;
    function ez(x) { x = clamp(x); return 1 - Math.pow(1 - x, 4); }
    return { n: N, flat: true, at: function (i, t, p, o) {
      if (i === 0) { var want = Math.min(F.length - 1, stepOf(v)); if (want !== cur) { if (cur < 0 || REDUCED) tc = t - 100; else { SX.set(LX); SY.set(LY); SW.set(LW); tc = t; } cur = want; } tl = t - tc; e = REDUCED ? 1 : ez(tl / 1.2); }
      F[cur](i, t, tl);
      var x = q[0], y = q[1], w = q[2];
      if (e < 1) {
        var sw = SW[i], dx = x - SX[i], dy = y - SY[i];
        if (w <= 0.01) { x = SX[i]; y = SY[i]; w = sw * (1 - clamp(e * 2.5)); }
        else if (sw <= 0.01) { w = w * clamp((e - 0.4) / 0.6); }
        else if (dx * dx + dy * dy > 0.2) { if (e < 0.5) { x = SX[i]; y = SY[i]; w = sw * (1 - e * 2); } else w = w * (e * 2 - 1); }
        else { x = SX[i] + dx * e; y = SY[i] + dy * e; w = sw + (w - sw) * e; }
      }
      LX[i] = x; LY[i] = y; LW[i] = w; o[0] = x; o[1] = y; o[2] = 0;
      return w <= 0.01 ? 0 : w * 1.3 + 0.04;
    } };
  }

  /* Our Principles: one formation for each of the six principles. */
  FORMS.principles = function (asp, small, aspY, v) {
    var N = 420, r = rng(601), i, R1 = new Float32Array(N), R2 = new Float32Array(N), R3 = new Float32Array(N), q = [0, 0, 0];
    for (i = 0; i < N; i++) { R1[i] = r(); R2[i] = r(); R3[i] = r(); }
    function gx(i) { return Math.sqrt(-2 * Math.log(R1[i] + 1e-6)) * Math.cos(6.2832 * R2[i]); }
    function gy(i) { return Math.sqrt(-2 * Math.log(R1[i] + 1e-6)) * Math.sin(6.2832 * R2[i]); }
    function ez(x) { x = clamp(x); return 1 - Math.pow(1 - x, 4); }
    var GA = [0.2, 1.1, 2.0, 2.9, 3.8, 4.7, 5.6];
    var F = [
      function (i, t, tl) {                              /* equity: one solid block; debt stands apart as an empty outline */
        if (i < 280) { q[0] = -0.3 + ((i % 14) - 6.5) * 0.036; q[1] = (9.5 - ((i / 14) | 0)) * 0.04; q[2] = 0.52 + 0.08 * Math.sin(t * 0.7 - ((i / 14) | 0) * 0.3); return; }
        var u = (i - 280) / 140 * 2.32, w = 0.4, h = 0.76, x, y; if (u < w) { x = u; y = 0; } else if (u < w + h) { x = w; y = u - w; } else if (u < 2 * w + h) { x = w - (u - w - h); y = h; } else { x = 0; y = h - (u - 2 * w - h); }
        q[0] = 0.32 + x; q[1] = 0.38 - y; q[2] = 0.17;
      },
      function (i, t, tl) {                              /* prepared before it is seen: the page is written in full, line by line */
        if (i >= 280) { q[0] = 0; q[1] = 0; q[2] = 0; return; }
        var row = (i / 28) | 0, c = i % 28, wr = REDUCED ? 1 : smooth((tl - 0.6 - row * 0.45 - c * 0.016) / 0.4);
        q[0] = -0.5 + c * 0.037; q[1] = 0.42 - row * 0.093; q[2] = 0.15 + (row === 0 ? 0.6 : 0.42) * wr;
      },
      function (i, t, tl) {                              /* an introduction in our name: one line, from us to one investor */
        if (i < 140) { q[0] = -0.56 + gx(i) * 0.07; q[1] = gy(i) * 0.07; q[2] = 0.42; return; }
        if (i < 280) { q[0] = 0.56 + gx(i) * 0.07; q[1] = gy(i) * 0.07; q[2] = 0.28 + 0.3 * (REDUCED ? 1 : smooth((tl - 3.2) / 0.8)); return; }
        var u = (i - 280) / 139, pr = REDUCED ? 1 : clamp((tl - 0.8) / 2.4), pos = (t * 0.22) % 1;
        q[0] = -0.38 + u * 0.76; q[1] = 0; q[2] = u > pr ? 0 : 0.34 + (!REDUCED && Math.abs(u - pos) < 0.05 ? 0.5 : 0);
      },
      function (i, t, tl) {                              /* a decision with reasons: yes or no, and under each the reasons set out */
        var side = REDUCED ? 0 : Math.floor(t / 5) % 2;
        if (i < 280) { var s = i < 140 ? -1 : 1, j = i % 140, row = (j / 28) | 0, on = (s < 0 ? 0 : 1) === side; q[0] = s * 0.45 + ((j % 28) - 13.5) * 0.018; q[1] = -0.32 - row * 0.07; q[2] = on ? 0.55 : 0.18; return; }
        if (i < 340) { q[0] = 0; q[1] = 0.62 - (i - 280) / 59 * 0.5; q[2] = 0.45; return; }
        var s2 = i < 380 ? -1 : 1, u2 = ((i - 340) % 40) / 39; q[0] = s2 * 0.45 * u2; q[1] = 0.12 - 0.34 * u2; q[2] = ((s2 < 0 ? 0 : 1) === side) ? 0.5 : 0.2;
      },
      function (i, t, tl) {                              /* the investor's time: of many, only the one whose mandate fits is approached */
        if (i < 280) { var g = (i / 40) | 0; q[0] = Math.sin(GA[g]) * 0.7 + gx(i) * 0.04; q[1] = Math.cos(GA[g]) * 0.7 + gy(i) * 0.04; q[2] = g === 2 ? 0.3 + 0.35 * (REDUCED ? 1 : smooth((tl - 2.6) / 0.8)) : 0.14; return; }
        if (i < 380) { q[0] = gx(i) * 0.06; q[1] = gy(i) * 0.06; q[2] = 0.42; return; }
        var u = (i - 380) / 39, pr = REDUCED ? 1 : clamp((tl - 0.8) / 1.8); q[0] = Math.sin(GA[2]) * (0.14 + u * 0.46); q[1] = Math.cos(GA[2]) * (0.14 + u * 0.46); q[2] = u > pr ? 0 : 0.42;
      },
      function (i, t, tl) {                              /* senior people, start to finish: the same team travels the whole line */
        var pos = REDUCED ? 0.62 : (t * 0.09) % 1.12;
        if (i < 280) { var u = i / 279; q[0] = -0.8 + u * 1.6; q[1] = 0; q[2] = u < pos ? 0.42 : 0.14; return; }
        if (i < 360) { q[0] = i < 320 ? -0.8 : 0.8; q[1] = -0.1 + ((i - 280) % 40) / 39 * 0.2; q[2] = 0.4; return; }
        q[0] = -0.8 + Math.min(1, pos) * 1.6 + gx(i) * 0.03; q[1] = gy(i) * 0.03; q[2] = 0.85;
      }
    ];
    return stepMorph(N, F, q, v);
  };

  /* The Firm: one formation for each of the eight points in "How the firm works". */
  FORMS.firm = function (asp, small, aspY, v) {
    var N = 420, r = rng(1201), i, R1 = new Float32Array(N), R2 = new Float32Array(N), R3 = new Float32Array(N), q = [0, 0, 0];
    for (i = 0; i < N; i++) { R1[i] = r(); R2[i] = r(); R3[i] = r(); }
    function gx(i) { return Math.sqrt(-2 * Math.log(R1[i] + 1e-6)) * Math.cos(6.2832 * R2[i]); }
    function gy(i) { return Math.sqrt(-2 * Math.log(R1[i] + 1e-6)) * Math.sin(6.2832 * R2[i]); }
    function hide() { q[0] = 0; q[1] = 0; q[2] = 0; }
    var F = [
      function (i, t, tl) {                              /* who we advise: the firm, with four kinds of client around it */
        if (i < 140) { q[0] = gx(i) * 0.07; q[1] = gy(i) * 0.07; q[2] = 0.5; return; }
        var g = ((i - 140) / 70) | 0, a = 0.785 + g * 1.571; q[0] = Math.sin(a) * 0.62 + gx(i) * 0.05; q[1] = Math.cos(a) * 0.62 + gy(i) * 0.05; q[2] = 0.3 + 0.2 * (REDUCED ? 1 : smooth((tl - 0.6 - g * 0.5) / 0.7));
      },
      function (i, t, tl) {                              /* two practices: twelve services on the left, the sale practice on the right */
        if (i < 144) { var k = (i / 12) | 0, j = i % 12; q[0] = -0.62 + (k % 3) * 0.17 + (j % 4) * 0.028; q[1] = 0.36 - ((k / 3) | 0) * 0.2 - ((j / 4) | 0) * 0.028; q[2] = 0.46; return; }
        if (i < 228) { var k2 = ((i - 144) / 12) | 0, j2 = (i - 144) % 12; q[0] = 0.3 + (k2 % 2) * 0.17 + (j2 % 4) * 0.028; q[1] = 0.36 - ((k2 / 2) | 0) * 0.2 - ((j2 / 4) | 0) * 0.028; q[2] = 0.46; return; }
        hide();
      },
      function (i, t, tl) {                              /* senior review: the raise read line by line */
        if (i >= 280) { hide(); return; }
        var row = (i / 28) | 0, rd = REDUCED ? 99 : ((t * 0.5) % 12); q[0] = -0.5 + (i % 28) * 0.037; q[1] = 0.42 - row * 0.093; q[2] = 0.2 + (Math.abs(row - rd) < 0.6 ? 0.55 : row < rd ? 0.22 : 0);
      },
      function (i, t, tl) {                              /* equity only: one solid block; debt stands apart as an empty outline */
        if (i < 280) { q[0] = -0.3 + ((i % 14) - 6.5) * 0.036; q[1] = (9.5 - ((i / 14) | 0)) * 0.04; q[2] = 0.52 + 0.08 * Math.sin(t * 0.7 - ((i / 14) | 0) * 0.3); return; }
        var u = (i - 280) / 140 * 2.32, w = 0.4, h = 0.76, x, y; if (u < w) { x = u; y = 0; } else if (u < w + h) { x = w; y = u - w; } else if (u < 2 * w + h) { x = w - (u - w - h); y = h; } else { x = 0; y = h - (u - 2 * w - h); }
        q[0] = 0.32 + x; q[1] = 0.38 - y; q[2] = 0.17;
      },
      function (i, t, tl) {                              /* terms in writing: a page, then a signature */
        if (i < 224) { q[0] = -0.5 + (i % 28) * 0.037; q[1] = 0.4 - ((i / 28) | 0) * 0.093; q[2] = 0.36; return; }
        if (i < 264) { var m = i - 224; q[0] = 0.02 + m * 0.012; q[1] = -0.46 + 0.03 * Math.sin(m * 0.55) * (1 - m / 50); q[2] = 0.9 * (REDUCED ? 1 : smooth((tl - 1.4 - m * 0.05) / 0.25)); return; }
        hide();
      },
      function (i, t, tl) {                              /* investor relationships in three regions; research adds further investors to each */
        if (i < 270) { var g = (i / 90) | 0; q[0] = (g - 1) * 0.62 + gx(i) * 0.075; q[1] = 0.12 + gy(i) * 0.075; q[2] = 0.46; return; }
        var g2 = (i - 270) % 3, s = REDUCED ? 1 : smooth((tl - 1 - R3[i] * 3) / 1.2), tx = (g2 - 1) * 0.62 + gx(i) * 0.13, ty = 0.12 + gy(i) * 0.13, sx = (R1[i] - 0.5) * 1.7;
        q[0] = sx + (tx - sx) * s; q[1] = -0.75 + (ty + 0.75) * s; q[2] = s < 0.05 ? 0 : 0.3 + 0.3 * s;
      },
      function (i, t, tl) {                              /* how we choose: the mandate passes each test in turn */
        var step = REDUCED ? 3 : Math.min(3, Math.floor(((t * 0.35) % 5.2))), cy = 0.6 - ((REDUCED ? 3 : Math.min(3, (t * 0.35) % 5.2))) * 0.4;
        if (i < 160) { var g = (i / 40) | 0, j = i % 40, sd = j < 20 ? -1 : 1; q[0] = sd * (0.13 + ((j % 20) / 19) * 0.44); q[1] = 0.6 - g * 0.4; q[2] = g < step ? 0.5 : g === step ? 0.62 : 0.2; return; }
        if (i < 280) { q[0] = gx(i) * 0.05; q[1] = cy + gy(i) * 0.035; q[2] = 0.8; return; }
        hide();
      },
      function (i, t, tl) {                              /* one point of contact: the same people travel the whole line */
        var pos = REDUCED ? 0.62 : (t * 0.09) % 1.12;
        if (i < 280) { var u = i / 279; q[0] = -0.8 + u * 1.6; q[1] = 0; q[2] = u < pos ? 0.42 : 0.14; return; }
        if (i < 360) { q[0] = i < 320 ? -0.8 : 0.8; q[1] = -0.1 + ((i - 280) % 40) / 39 * 0.2; q[2] = 0.4; return; }
        q[0] = -0.8 + Math.min(1, pos) * 1.6 + gx(i) * 0.03; q[1] = gy(i) * 0.03; q[2] = 0.85;
      }
    ];
    return stepMorph(N, F, q, v);
  };

  /* Mandate Selection: the mandate (a small cluster) passes eight tests in turn (gates), each lighting once passed;
     after the last it sits inside a bright frame: accepted. */
  FORMS.tests = function (asp, small, aspY, v) {
    var N = 480, r = rng(703), i, GX = new Float32Array(N), GY = new Float32Array(N), cur = 0, cy = 0.8, lit = new Float32Array(8), acc = 0;
    for (i = 0; i < 120; i++) { var a = r() * 6.2832, d = Math.sqrt(-2 * Math.log(r() + 1e-6)) * 0.05; GX[i] = Math.cos(a) * d; GY[i] = Math.sin(a) * d * 0.7; }
    return { n: N, flat: true, at: function (i, t, p, o) {
      if (i === 0) { cur = Math.min(7, stepOf(v)); var ty = 0.8 - cur * 0.2; cy = REDUCED ? ty : cy + (ty - cy) * 0.06; for (var k = 0; k < 8; k++) { var tg = k < cur ? 1 : 0; lit[k] = REDUCED ? tg : lit[k] + (tg - lit[k]) * 0.06; } var ta = cur === 7 && Math.abs(cy - ty) < 0.03 ? 1 : 0; acc = REDUCED ? (cur === 7 ? 1 : 0) : acc + (ta - acc) * 0.05; }
      o[2] = 0;
      if (i < 120) { o[0] = GX[i]; o[1] = cy + GY[i]; return 0.75; }
      if (i < 440) { var g = ((i - 120) / 40) | 0, j = (i - 120) % 40, s = j < 20 ? -1 : 1, u = (j % 20) / 19; o[0] = s * (0.13 + u * 0.44); o[1] = 0.8 - g * 0.2; return g === cur ? 0.5 + (REDUCED ? 0 : 0.2 * Math.sin(t * 1.4)) : 0.26 + 0.3 * lit[g]; }
      var f = (i - 440) / 40 * 6.2832; o[0] = Math.cos(f) * 0.14; o[1] = -0.6 + Math.sin(f) * 0.1; return acc < 0.02 ? 0 : 0.9 * acc;
    } };
  };

  /* A practice as a track of services in phases (data-groups="4,4,4" or "4,1,2"): one node per service, joined in order.
     Services done are lit, the active one is bright and breathing, and points travel the link into it. */
  FORMS.track = function (asp, small, aspY, v) {
    var groups = (v.el.getAttribute('data-groups') || '4,4,4').split(',').map(Number), nodes = [], g, k, r = rng(809), per = 28, link = 14, i;
    for (g = 0; g < groups.length; g++) for (k = 0; k < groups[g]; k++) nodes.push([(g - (groups.length - 1) / 2) * 0.62, ((groups[g] - 1) / 2 - k) * 0.34]);
    var M = nodes.length, N = M * per + (M - 1) * link + 6, GX = new Float32Array(N), GY = new Float32Array(N), cur = 0, lv = new Float32Array(M);
    for (i = 0; i < M * per; i++) { var a = r() * 6.2832, d = Math.sqrt(-2 * Math.log(r() + 1e-6)) * 0.042; GX[i] = Math.cos(a) * d; GY[i] = Math.sin(a) * d; }
    return { n: N, flat: true, at: function (i, t, p, o) {
      if (i === 0) { cur = Math.min(M - 1, stepOf(v)); for (var k2 = 0; k2 < M; k2++) { var tg = k2 <= cur ? 1 : 0; lv[k2] = REDUCED ? tg : lv[k2] + (tg - lv[k2]) * 0.07; } }
      o[2] = 0;
      if (i < M * per) { var n = (i / per) | 0; o[0] = nodes[n][0] + GX[i] * (n === cur ? 1.5 : 1); o[1] = nodes[n][1] + GY[i] * (n === cur ? 1.5 : 1); return n === cur ? 0.9 + (REDUCED ? 0 : 0.1 * Math.sin(t * 1.2)) : 0.3 + 0.34 * lv[n]; }
      var j = i - M * per;
      if (j < (M - 1) * link) { var l = (j / link) | 0, u = ((j % link) + 1) / (link + 1), A = nodes[l], B = nodes[l + 1]; o[0] = A[0] + (B[0] - A[0]) * u; o[1] = A[1] + (B[1] - A[1]) * u; return 0.2 + 0.36 * lv[l + 1]; }
      if (cur === 0 || REDUCED) { o[0] = nodes[0][0]; o[1] = nodes[0][1]; return 0; }
      var uu = ((t * 0.35 + (j - (M - 1) * link) * 0.16) % 1), A2 = nodes[cur - 1], B2 = nodes[cur]; o[0] = A2[0] + (B2[0] - A2[0]) * uu; o[1] = A2[1] + (B2[1] - A2[1]) * uu; return 0.85 * Math.sin(Math.PI * uu);
    } };
  };

  /* Our research: a field of investors is read from left to right; the few whose mandate fits light up and are set
     in a short column on the right; then it clears and reads again. */
  FORMS.filter = function (asp, small, aspY, v) {
    var N = 300, r = rng(907), X = new Float32Array(N), Y = new Float32Array(N), M = new Int16Array(N), mc = 0, i, ax = Math.min(asp, 1.6);
    for (i = 0; i < N; i++) { X[i] = (-0.95 + r() * 1.35) * ax; Y[i] = (r() - 0.5) * 1.5; M[i] = (r() < 0.085 && mc < 24) ? mc++ : -1; }
    return { n: N, flat: true, at: function (i, t, p, o) {
      var c = REDUCED ? 9 : t % 13, sx = (-0.95 + c / 5 * 1.35) * ax, out = 1 - smooth((c - 11.2) / 0.9), back = smooth((c - 12.2) / 0.7);
      o[0] = X[i]; o[1] = Y[i]; o[2] = 0;
      if (M[i] < 0) return (0.26 + (Math.abs(X[i] - sx) < 0.04 && c < 5 ? 0.3 : 0)) * (c > 12.1 ? back : 1);
      var seen = X[i] < sx || c >= 5 ? 1 : 0, mv = smooth((c - 5.6) / 2.2), k = M[i];
      o[0] = X[i] + (0.72 * ax + (k % 3) * 0.05 - X[i]) * mv; o[1] = Y[i] + ((3.5 - ((k / 3) | 0)) * 0.11 - Y[i]) * mv;
      if (c > 12.1) { o[0] = X[i]; o[1] = Y[i]; return 0.26 * back; }
      return (seen ? 0.9 : 0.26) * out;
    } };
  };

  /* ---- one visual ---- */
  function Visual(el) {
    this.el = el; this.cv = el.querySelector('canvas') || el.appendChild(document.createElement('canvas'));
    this.ctx = this.cv.getContext('2d'); this.kind = el.getAttribute('data-dots');
    this.intro = el.hasAttribute('data-dots-intro') && !REDUCED; this.fixed = +el.getAttribute('data-dots-unit') || 0; this.dot = +el.getAttribute('data-dots-size') || 1;
    if (this.fixed && (window.innerWidth || 1000) < 600) this.fixed *= 0.82;
    this.p = this.intro ? 0 : 1; this.t0 = 0; this.on = false; this.W = 0;
    this.buckets = [[], [], [], [], []]; this.o = [0, 0, 0];
    this.size();
  }
  Visual.prototype.size = function () {
    var r = this.el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) { this.W = 0; return; }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = r.width; this.H = r.height; this.cv.width = Math.round(r.width * dpr); this.cv.height = Math.round(r.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.tiny = this.W < 130; this.unit = this.fixed || Math.min(this.W, this.H) / 2; this.asp = Math.max(1, this.W / 2 / this.unit); this.aspY = Math.max(1, this.H / 2 / this.unit);
    this.form = FORMS[this.kind] ? FORMS[this.kind](this.asp, (window.innerWidth || this.W) < 600 || this.W < 280, this.aspY, this) : null;
  };
  /* formed everywhere (1). The loader alone runs once: 0 to 1 gathers the mark, 1 to 2 streams it into the cover lines. */
  Visual.prototype.progress = function () {
    if (!this.intro) return 1;
    var n = performance.now(); if (!this.t0) this.t0 = n;
    var e = n - this.t0;                           /* gather .85s, hold, then stream out from 1.2s to 2.1s */
    return e < 1200 ? smooth(e / 850) : 1 + Math.min(1, (e - 1200) / 900);
  };
  Visual.prototype.draw = function (t) {
    if (!this.W || !this.form) return;
    var ctx = this.ctx, f = this.form, o = this.o, B = this.buckets, u = this.unit, cx = this.W / 2, cy = this.H / 2, i, b, w, k, q, s, h;
    this.p = this.progress();
    ctx.clearRect(0, 0, this.W, this.H);
    for (b = 0; b < 5; b++) B[b].length = 0;
    for (i = 0; i < f.n; i++) {
      w = f.at(i, t, this.p, o);
      var z = o[2], ps = f.flat ? 1 : 1 + z * 0.14;
      w *= f.flat ? 1 : 0.38 + 0.62 * clamp((z + 1) / 2);
      if (w <= 0.004) continue;                      /* a dot at nothing is not drawn at all */
      b = w < 0.14 ? 0 : w < 0.3 ? 1 : w < 0.5 ? 2 : w < 0.74 ? 3 : 4;
      B[b].push(cx + o[0] * u * ps, cy - o[1] * u * ps);
    }
    for (b = 0; b < 5; b++) {
      q = B[b]; s = SIZE[b] * this.dot; h = s / 2; ctx.fillStyle = 'rgba(' + INK + ',' + ALPHA[b] + ')';
      for (k = 0; k < q.length; k += 2) ctx.fillRect(q[k] - h, q[k + 1] - h, s, s);
    }
    if (f.links) {                                   /* thin lines between a few dots on the surface, fainter on the far side */
      var L = f.links, x1, y1, z1;
      ctx.lineWidth = 1;
      for (k = 0; k < L.length; k += 2) {
        f.at(L[k], t, this.p, o); x1 = cx + o[0] * u * (1 + o[2] * 0.14); y1 = cy - o[1] * u * (1 + o[2] * 0.14); z1 = o[2];
        f.at(L[k + 1], t, this.p, o);
        ctx.strokeStyle = 'rgba(' + INK + ',' + ((z1 + o[2] > 0 ? 0.42 : 0.1) * (f.over ? 0.5 : 1)) + ')';
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(cx + o[0] * u * (1 + o[2] * 0.14), cy - o[1] * u * (1 + o[2] * 0.14)); ctx.stroke();
      }
    }
    if (f.over) { var self = this; f.over(ctx, t, function (ix) { f.at(ix, t, self.p, o); var pz = 1 + o[2] * 0.14; return [cx + o[0] * u * pz, cy - o[1] * u * pz, o[2]]; }); }
  };

  var nodes = document.querySelectorAll('[data-dots]');
  var all = [], i, running = false, raf = 0, last = 0, t0 = performance.now();
  for (i = 0; i < nodes.length; i++) all.push(new Visual(nodes[i]));
  function now() { return REDUCED ? 14 : (performance.now() - t0) / 1000 + 14; }
  function drawAll(force, introOnly) { var t = now(); for (var j = 0; j < all.length; j++) if (all[j].el.isConnected && (force || all[j].on) && (!introOnly || all[j].intro)) all[j].draw(t); }
  function frame(ts) {
    raf = 0; if (!running) return;
    if (ts - last >= 32) { last = ts; drawAll(false); } else drawAll(false, true);   /* the loader runs at full rate for its one second */
    raf = requestAnimationFrame(frame);
  }
  function check() {
    var any = false; for (var j = 0; j < all.length; j++) if (all[j].on && all[j].el.isConnected) any = true;
    running = any && !REDUCED && !document.hidden;
    if (running && !raf) raf = requestAnimationFrame(frame);
  }
  for (i = 0; i < all.length; i++) if (all[i].el.hasAttribute('data-dots-intro') && all[i].W) { var ld = all[i].el.closest('.loader'); if (ld) ld.classList.add('is-dots'); }
  drawAll(true);
  var io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(function (es) {
      for (var j = 0; j < es.length; j++) for (var k = 0; k < all.length; k++) if (all[k].el === es[j].target) all[k].on = es[j].isIntersecting;
      check();
    }, { rootMargin: '120px 0px' });
    for (i = 0; i < all.length; i++) io.observe(all[i].el);
  } else { for (i = 0; i < all.length; i++) all[i].on = true; check(); }
  document.addEventListener('visibilitychange', check);
  window.IBDots = { redraw: function () { drawAll(true); }, add: function (el) { var v = new Visual(el); all.push(v); v.draw(now()); if (io) io.observe(el); else { v.on = true; } check(); } };
  var rz = 0;
  window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { for (var j = 0; j < all.length; j++) all[j].size(); drawAll(true); check(); }, 140); });
  /* panels that were hidden at load (service switcher) get their size when they are first shown */
  document.addEventListener('click', function () { setTimeout(function () { for (var j = 0; j < all.length; j++) if (!all[j].W) all[j].size(); drawAll(true); }, 60); });
})();
