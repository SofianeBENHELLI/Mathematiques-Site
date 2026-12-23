/* Trigonométrie, partie « Découvrir » : pourquoi cos et sin existent.
   Cinq étapes manipulables, chacune avec un défi. Dépend de fx.js et mini.js. */
(function () {
  'use strict';
  var h = Mini.h, fmt = FX.fmt, NS = 'trigonometrie-decouvrir';
  var BLUE = '#3459e8', ORANGE = '#da681e', PURPLE = '#8053bd', GREEN = '#1d7a46', GREY = '#8b96b0', INK = '#53617a';
  var PI = Math.PI, TAU = 2 * PI, done = Mini.load(NS);
  function rad(d) { return d * PI / 180; }
  function r2(v) { v = Math.round(v * 100) / 100; return fmt(v === 0 ? 0 : v); }
  function b(v, c) { return '<b class="mono"' + (c ? ' style="color:' + c + '"' : '') + '>' + v + '</b>'; }
  function readout() { return h('<div class="readout" aria-live="polite"></div>'); }
  function arc(g, cx, cy, r, a0, a1, color, o) {
    var n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.05));
    for (var i = 0; i < n; i++) {
      var p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n;
      g.line(cx + r * Math.cos(p), cy + r * Math.sin(p), cx + r * Math.cos(q), cy + r * Math.sin(q), color, o);
    }
  }
  /* Défi : se valide une fois pour toutes, la réussite est gardée dans la sauvegarde. */
  function defi(id, question, win) {
    var el = h('<div class="defi"><b>Défi</b><p>' + question + '</p><p class="defi-ok" role="status"></p></div>');
    var ok = el.querySelector('.defi-ok');
    function show() { el.classList.add('ok'); ok.innerHTML = '✓ ' + win; }
    if (done[id]) show();
    el.test = function (c) { if (c && !done[id]) { done[id] = 1; Mini.save(NS, done); show(); } };
    return el;
  }
  function chips(names, active, on) {
    var w = h('<div class="chips"></div>');
    names.forEach(function (n, i) {
      var x = h('<button type="button" aria-pressed="' + (i === active) + '">' + n + '</button>');
      x.onclick = function () { Array.prototype.forEach.call(w.children, function (c, j) { c.setAttribute('aria-pressed', j === i); }); on(i); };
      w.appendChild(x);
    });
    return w;
  }

  /* 1. Même angle, mêmes rapports */
  (function () {
    var L = Mini.makeLab('intro1', '1. Même angle, mêmes rapports', 'le triangle grandit, sa forme ne change pas');
    var g = new FX.Graph(L.graph, { width: 480, height: 480, xmin: -0.5, xmax: 10.5, ymin: -0.5, ymax: 10.5, trace: false, label: 'Deux triangles rectangles emboîtés de même angle' });
    var out = readout(), sync, ang, len, moved = {}, REF = 4;
    var lock = h('<label class="lock"><input type="checkbox" checked> <span>Verrouiller l’angle</span></label>'), box = lock.querySelector('input');
    var D = defi('d1', 'Angle verrouillé, tire le point jusqu’à une longueur de 10, puis ramène-le à 2. Quels nombres du tableau restent fixes ?', 'Les deux rapports n’ont pas bougé : ils ne dépendent que de l’angle.');
    function draw() {
      if (!len || !ang) return;
      var d = +ang.input.value, R = +len.input.value, c = Math.cos(rad(d)), s = Math.sin(rad(d));
      g.clear(); if (sync) sync();
      g.line(0, 0, REF * c, REF * s, GREY, { width: 2 }); g.line(REF * c, 0, REF * c, REF * s, GREY, { dashed: true });
      g.line(0, 0, R * c, R * s, PURPLE, { width: 2.8 });
      g.line(0, 0, R * c, 0, BLUE, { width: 3.6 });
      g.line(R * c, 0, R * c, R * s, ORANGE, { width: 3.2 });
      arc(g, 0, 0, 1.1, 0, rad(d), GREEN, { width: 2.4 });
      g.label(1.25 * Math.cos(rad(d / 2)), 1.25 * Math.sin(rad(d / 2)), d + '°', GREEN, { dx: 4, dy: 5 });
      function row(n, r, col) { return '<tr><th scope="row"' + (col ? ' style="color:' + col + '"' : '') + '>' + n + '</th><td>' + r2(REF * r) + '</td><td>' + b(r2(R * r)) + '</td></tr>'; }
      out.innerHTML = '<table class="mini-t"><thead><tr><th></th><th>gris</th><th>le tien</th></tr></thead><tbody>' +
        row('longueur', 1, PURPLE) + row('avancée', c, BLUE) + row('montée', s, ORANGE) +
        '<tr class="hl"><th scope="row">avancée / longueur</th><td>' + r2(c) + '</td><td>' + b(r2(c)) + '</td></tr>' +
        '<tr class="hl"><th scope="row">montée / longueur</th><td>' + r2(s) + '</td><td>' + b(r2(s)) + '</td></tr></tbody></table>' +
        'C’est Thalès : les côtés sont multipliés par le même nombre, donc leurs rapports sont identiques.';
      if (box.checked) { if (R >= 9.9) moved.up = 1; if (moved.up && R <= 2.1) D.test(true); } else moved = {};
    }
    ang = Mini.slider('i1-a', 'Angle (degrés) =', 5, 85, 1, 37, function () { moved = {}; draw(); });
    len = Mini.slider('i1-r', 'Longueur =', 2, 10, 0.1, 7, draw);
    sync = Mini.dragSliders(g, 'P', [ang, len], { color: PURPLE,
      pos: function (v) { return { x: v[1] * Math.cos(rad(v[0])), y: v[1] * Math.sin(rad(v[0])) }; },
      vals: function (x, y, cur) {
        if (box.checked) return [null, x * Math.cos(rad(cur[0])) + y * Math.sin(rad(cur[0]))];
        return [Math.atan2(y, x) * 180 / PI, Math.hypot(x, y)];
      } });
    [lock, ang, len, out, D].forEach(function (e) { L.side.appendChild(e); });
  })();

  /* 2. Deviner la hauteur */
  (function () {
    var L = Mini.makeLab('intro2', '2. Devine la hauteur', 'pourquoi une règle de trois ne suffit pas');
    var g = new FX.Graph(L.graph, { width: 480, height: 480, xmin: -0.12, xmax: 1.2, ymin: -0.12, ymax: 1.2, trace: false, label: 'Estimation de la hauteur d’un point à distance 1' });
    var out = readout(), degs = [60, 45, 75, 10], k = 0, shown = false, sync, sl;
    var D = defi('d2', 'Réussis une estimation à moins de 0,03.', 'Tu as l’œil. Remarque que la hauteur n’est pas proportionnelle à l’angle.');
    var go = h('<button type="button" class="primary">Vérifier mon estimation</button>'), nx = h('<button type="button">Autre angle</button>');
    function draw() {
      if (!sl) return;
      var y = +sl.input.value, d = degs[k], c = Math.cos(rad(d)), s = Math.sin(rad(d)), c0 = Math.cos(rad(30));
      g.clear(); if (sync) sync();
      g.line(0, 0, c0, 0.5, GREY, { width: 2 }); g.line(c0, 0, c0, 0.5, GREY, { dashed: true }); g.point(c0, 0.5, GREY, { r: 5 });
      g.label(c0, 0.5, '30°', INK, { dx: 9, dy: 14 });
      g.line(0, y, 1.12, y, PURPLE, { width: 2.4, dashed: true });
      if (shown) {
        arc(g, 0, 0, 1, 0, PI / 2, '#b9c3da', { width: 2 });
        g.line(0, 0, c, s, GREEN, { width: 2.6 }); g.line(c, 0, c, s, ORANGE, { width: 3.2 }); g.point(c, s, GREEN, { r: 6 });
        g.label(c, s, d + '°', GREEN, { dx: 8, dy: -10 });
        var e = Math.abs(y - s), lin = d / 60;
        out.innerHTML = 'Hauteur réelle à ' + d + '° : ' + b(r2(s), ORANGE) + '. Ton estimation : ' + b(r2(y), PURPLE) + '.<br>' +
          (e < 0.03 ? '<b class="okk">Très bien vu.</b> ' : Math.abs(y - lin) < 0.04 ? 'Tu as fait une règle de trois à partir de 30°. Elle donne ' + r2(lin) + ', et c’est faux. ' : '') +
          'Le point suit un cercle : il monte vite au départ, puis de moins en moins vite près du sommet.';
      } else out.innerHTML = 'Un point est à distance 1 du centre. À 30°, sa hauteur vaut exactement ' + b('0,5') + '.<br>À <b>' + d + '°</b>, toujours à distance 1, quelle est sa hauteur ? Glisse la ligne violette.';
    }
    sl = Mini.slider('i2-y', 'Mon estimation =', 0, 1.1, 0.01, 0.3, function () { draw(); });
    sync = Mini.dragSlider(g, 'e', sl, { color: PURPLE, pos: function (v) { return { x: 1.12, y: v }; }, val: function (x, y) { return y; }, move: function (x, y) { return { x: 1.12, y: Math.max(0, Math.min(1.1, y)) }; } });
    go.onclick = function () { shown = true; draw(); D.test(Math.abs(+sl.input.value - Math.sin(rad(degs[k]))) < 0.03); go.disabled = true; sl.input.disabled = true; g.handle('e', { hidden: true }); sync = null; };
    var sync0 = sync;
    nx.onclick = function () { k = (k + 1) % degs.length; shown = false; sync = sync0; go.disabled = false; sl.input.disabled = false; sl.set(0.3); };
    var row = h('<div class="chips"></div>'); row.appendChild(go); row.appendChild(nx);
    [out, sl, row, D].forEach(function (e) { L.side.appendChild(e); });
  })();

  /* 3. Point, vecteur, triangle */
  (function () {
    var L = Mini.makeLab('intro3', '3. Point, vecteur, triangle : un seul objet', 'on fixe la longueur à 1 et les rapports deviennent des coordonnées');
    var g = new FX.Graph(L.graph, { width: 480, height: 480, xmin: -3.4, xmax: 3.4, ymin: -3.4, ymax: 3.4, trace: false, label: 'Un point, sa flèche et son triangle rectangle' });
    var out = readout(), view = 0, sync, ang, len, T = [-1, Math.sqrt(3)];
    var D = defi('d3', 'Amène la pointe sur la cible verte, en (−1 ; 1,73). Quelle longueur et quel angle faut-il ?', 'Longueur 2, angle 120° : 2 × cos 120° = −1 et 2 × sin 120° ≈ 1,73.');
    function draw() {
      if (!len || !ang) return;
      var d = +ang.input.value, R = +len.input.value, c = Math.cos(rad(d)), s = Math.sin(rad(d)), x = R * c, y = R * s;
      g.clear(); if (sync) sync();
      g.circle(0, 0, 1, INK, { width: 2 }); if (R !== 1) g.circle(0, 0, R, '#b9c3da', { width: 1.6, dashed: true });
      g.circle(T[0], T[1], 0.16, GREEN, { width: 2.4, fill: GREEN });
      if (view === 0) { g.line(x, 0, x, y, GREY, { dashed: true }); g.line(0, y, x, y, GREY, { dashed: true }); }
      if (view === 1) { g.arrow(0, 0, x, 0, BLUE, { width: 3 }); g.arrow(x, 0, x, y, ORANGE, { width: 3 }); g.arrow(0, 0, x, y, PURPLE, { width: 3.2 }); }
      if (view === 2) { g.line(0, 0, x, 0, BLUE, { width: 3.6 }); g.line(x, 0, x, y, ORANGE, { width: 3.2 }); g.line(0, 0, x, y, PURPLE, { width: 2.8 }); }
      arc(g, 0, 0, 0.42, 0, rad(d), GREEN, { width: 2.2 });
      var X = '<span style="color:' + BLUE + '">', Y = '<span style="color:' + ORANGE + '">';
      var txt = [
        'Le <b>point</b> a pour coordonnées ' + X + b(r2(x)) + '</span> et ' + Y + b(r2(y)) + '</span>.',
        'Le <b>vecteur</b> avance de ' + X + b(r2(x)) + '</span>, puis monte de ' + Y + b(r2(y)) + '</span>.',
        'Le <b>triangle rectangle</b> a pour côtés ' + X + b(r2(Math.abs(x))) + '</span> et ' + Y + b(r2(Math.abs(y))) + '</span>, et pour hypoténuse ' + b(r2(R)) + '. Le triangle donne des longueurs, le point donne aussi les signes.'
      ][view];
      out.innerHTML = txt + '<br>' + X + r2(R) + ' × cos ' + d + '° = ' + r2(R) + ' × ' + (c < -0.004 ? '(' + r2(c) + ')' : r2(c)) + '</span><br>' + Y + r2(R) + ' × sin ' + d + '° = ' + r2(R) + ' × ' + (s < -0.004 ? '(' + r2(s) + ')' : r2(s)) + '</span><br>' +
        (R === 1 ? '<b>Longueur 1</b> : cos et sin sont directement les coordonnées. Voilà l’intérêt du cercle de rayon 1.' : 'Pour une longueur ' + r2(R) + ', on multiplie cos et sin par ' + r2(R) + '.');
      D.test(R === 2 && d === 120);
    }
    ang = Mini.slider('i3-a', 'Angle (degrés) =', 0, 360, 5, 40, draw);
    len = Mini.slider('i3-r', 'Longueur =', 0.5, 3, 0.5, 1, draw);
    sync = Mini.dragSliders(g, 'M', [ang, len], { color: PURPLE,
      pos: function (v) { return { x: v[1] * Math.cos(rad(v[0])), y: v[1] * Math.sin(rad(v[0])) }; },
      vals: function (x, y) { var d = Math.atan2(y, x) * 180 / PI; return [d < 0 ? d + 360 : d, Math.hypot(x, y)]; } });
    [chips(['Point', 'Vecteur', 'Triangle'], 0, function (i) { view = i; draw(); }), ang, len, out, D].forEach(function (e) { L.side.appendChild(e); });
  })();

  /* 4. Enrouler le fil : le radian */
  (function () {
    var L = Mini.makeLab('intro4', '4. Enrouler un fil : le radian', 'mesurer un angle avec une longueur');
    var g = new FX.Graph(L.graph, { width: 416, height: 536, xmin: -4, xmax: 2, ymin: -1.5, ymax: 6.5, trace: false, label: 'Fil de longueur x que l’on enroule sur le cercle de rayon 1' });
    var out = readout(), sync, tl, wl, raf = 0;
    var D = defi('d4', 'Fil enroulé, trouve la longueur qui amène son bout en (−1 ; 0).', 'Environ 3,14 : c’est π. Un demi-tour mesure π radians, un tour complet 2π.');
    /* courbure w : 0 = fil droit, 1 = fil posé sur le cercle. La longueur reste la même. */
    function at(s, w) { return w < 1e-3 ? { x: 1, y: s } : { x: 1 - 1 / w + Math.cos(s * w) / w, y: Math.sin(s * w) / w }; }
    function draw() {
      if (!tl || !wl) return;
      var t = +tl.input.value, w = +wl.input.value, n = 90, i, p, q;
      g.clear(); if (sync) sync();
      g.circle(0, 0, 1, INK, { width: 2 });
      for (i = 0; i < n; i++) { p = at(t * i / n, w); q = at(t * (i + 1) / n, w); g.line(p.x, p.y, q.x, q.y, PURPLE, { width: 4 }); }
      for (i = 1; i <= t; i++) { p = at(i, w); g.point(p.x, p.y, ORANGE, { r: 4 }); g.label(p.x, p.y, String(i), ORANGE, { dx: 9, dy: 4 }); }
      g.point(1, 0, INK, { r: 4 });
      if (w === 1) { g.line(0, 0, Math.cos(t), Math.sin(t), GREEN, { width: 2.2 }); g.line(0, 0, 1, 0, GREEN, { width: 2.2 }); }
      out.innerHTML = 'Longueur du fil : ' + b(r2(t), PURPLE) + (w === 1
        ? '. Une fois posé sur le cercle, il ouvre un angle de ' + b(r2(t) + ' radians') + ', soit ' + b(Math.round(t * 180 / PI) + '°') + '.<br>Son bout est en (' + b(r2(Math.cos(t)), BLUE) + ' ; ' + b(r2(Math.sin(t)), ORANGE) + ') : c’est (cos x ; sin x) avec x ≈ ' + r2(t) + '.'
        : '. Enroule-le : sa longueur ne change pas, elle devient une mesure de l’angle.');
      btn.textContent = w === 1 ? 'Dérouler le fil' : 'Enrouler le fil';
      D.test(w === 1 && Math.abs(t - PI) < 0.03);
    }
    var btn = h('<button type="button" class="primary">Enrouler le fil</button>');
    btn.onclick = function () {
      var from = +wl.input.value, to = from === 1 ? 0 : 1, t0 = null; cancelAnimationFrame(raf);
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { wl.set(to); return; }
      (function step(now) {
        if (now !== undefined) { if (t0 === null) t0 = now; var u = Math.min(1, (now - t0) / 1100); u = u * u * (3 - 2 * u); wl.set(u >= 1 ? to : from + (to - from) * u); if (u >= 1) return; }
        raf = requestAnimationFrame(step);
      })();
    };
    tl = Mini.slider('i4-t', 'Longueur du fil x =', 0, 6.28, 0.01, 2, draw);
    wl = Mini.slider('i4-w', 'Enroulement =', 0, 1, 0.01, 0, draw);
    sync = Mini.dragSlider(g, 'F', tl, { color: PURPLE, pos: function (t) { return at(t, wl ? +wl.input.value : 0); },
      val: function (x, y) {
        var w = +wl.input.value; if (w < 1e-3) return y;
        var a = Math.atan2(y, x - (1 - 1 / w)); if (a < 0) a += TAU;
        var v = a / w, cur = +tl.input.value;
        return w > 0.9 && Math.abs(v - cur) > PI ? (cur > PI ? 6.28 : 0) : v; /* pas de saut entre 0 et un tour */
      } });
    [btn, tl, wl, out, D].forEach(function (e) { L.side.appendChild(e); });
  })();

  /* 5. Additionner deux flèches */
  (function () {
    var L = Mini.makeLab('intro5', '5. À quoi ça sert : additionner des flèches', 'on additionne les avancées et les montées séparément');
    var g = new FX.Graph(L.graph, { width: 480, height: 480, xmin: -2.2, xmax: 2.2, ymin: -2.2, ymax: 2.2, trace: false, label: 'Somme de deux vecteurs de longueur 1' });
    var out = readout(), sync, A, B;
    var D = defi('d5', 'Les deux flèches ont une longueur 1. Règle-les pour que leur somme ait aussi une longueur 1.', 'Il faut un écart de 120° entre elles. Mises bout à bout, elles forment un triangle équilatéral avec leur somme.');
    function draw() {
      if (!A || !B) return;
      var a = rad(+A.input.value), c = rad(+B.input.value), ux = Math.cos(a), uy = Math.sin(a), vx = Math.cos(c), vy = Math.sin(c), sx = ux + vx, sy = uy + vy, n = Math.hypot(sx, sy);
      g.clear(); if (sync) sync();
      g.circle(0, 0, 1, '#b9c3da', { width: 1.6, dashed: true });
      g.arrow(0, 0, vx, vy, ORANGE, { width: 2, dashed: true });
      g.arrow(0, 0, ux, uy, BLUE, { width: 3 }); g.arrow(ux, uy, sx, sy, ORANGE, { width: 3 });
      if (n > 0.02) g.arrow(0, 0, sx, sy, GREEN, { width: 3.4 });
      out.innerHTML = '<table class="mini-t"><thead><tr><th></th><th>avancée</th><th>montée</th></tr></thead><tbody>' +
        '<tr><th scope="row" style="color:' + BLUE + '">flèche 1</th><td>' + r2(ux) + '</td><td>' + r2(uy) + '</td></tr>' +
        '<tr><th scope="row" style="color:' + ORANGE + '">flèche 2</th><td>' + r2(vx) + '</td><td>' + r2(vy) + '</td></tr>' +
        '<tr class="hl"><th scope="row" style="color:' + GREEN + '">somme</th><td>' + b(r2(sx)) + '</td><td>' + b(r2(sy)) + '</td></tr></tbody></table>' +
        'Longueur de la somme (Pythagore) : ' + b(r2(n), GREEN) + '.<br>1 + 1 ne donne 2 que si les deux flèches ont la même direction et le même sens.';
      D.test(Math.abs(n - 1) < 1e-6);
    }
    A = Mini.slider('i5-a', 'Angle de la flèche 1 =', 0, 360, 5, 20, draw);
    B = Mini.slider('i5-b', 'Angle de la flèche 2 =', 0, 360, 5, 80, draw);
    function hd(id, sl, col) {
      return Mini.dragSlider(g, id, sl, { color: col, pos: function (v) { return { x: Math.cos(rad(v)), y: Math.sin(rad(v)) }; },
        val: function (x, y) { var d = Math.atan2(y, x) * 180 / PI; return d < 0 ? d + 360 : d; }, move: function (x, y) { var n = Math.hypot(x, y) || 1; return { x: x / n, y: y / n }; } });
    }
    var s1 = hd('u', A, BLUE), s2 = hd('v', B, ORANGE); sync = function () { s1(); s2(); };
    [A, B, out, D].forEach(function (e) { L.side.appendChild(e); });
  })();

  Array.prototype.forEach.call(document.querySelectorAll('#decouvrir .fx-hint'), function (p) { p.textContent = 'Glisse les poignées cerclées directement sur le graphique.'; });

  Mini.exercises(document.getElementById('intro-quiz'), [
    { id: 'i01', level: 1, type: 'qcm', q: '<p>On agrandit un triangle rectangle 3 fois, sans changer ses angles. Que devient le cosinus de son angle ?</p>',
      options: ['Il est multiplié par 3', 'Il ne change pas', 'Il est divisé par 3'], answer: 1,
      wrong: { 0: 'Les longueurs sont multipliées par 3, mais le cosinus est un rapport de deux longueurs.', 2: 'Le numérateur et le dénominateur sont tous les deux multipliés par 3.' },
      expl: '<p>cos = adjacent / hypoténuse. Les deux côtés sont multipliés par 3, donc le rapport <b>ne change pas</b>.</p>' },
    { id: 'i02', level: 1, type: 'qcm', q: '<p>sin 30° = 0,5. Que vaut sin 60° ?</p>',
      options: ['Exactement 1', '0,75', 'Environ 0,87'], answer: 2,
      wrong: { 0: 'Ce serait une règle de trois. Le sinus vaut 1 à 90°, pas à 60°.', 1: 'Reprends l’étape 2 et vérifie sur le cercle.' },
      expl: '<p>Le sinus n’est pas proportionnel à l’angle. sin 60° = √3/2 ≈ <b>0,87</b>.</p>' },
    { id: 'i03', level: 2, type: 'qcm', q: '<p>Une flèche de longueur 5 fait un angle dont le cosinus est 0,8 et le sinus 0,6. Quelles sont ses composantes ?</p>',
      options: ['(4 ; 3)', '(0,8 ; 0,6)', '(3 ; 4)'], answer: 0,
      wrong: { 1: 'Ce serait vrai pour une longueur 1. Ici la longueur est 5.', 2: 'Le cosinus donne l’avancée, donc la première composante.' },
      expl: '<p>(5 × 0,8 ; 5 × 0,6) = <b>(4 ; 3)</b>. Contrôle : √(4² + 3²) = 5.</p>' },
    { id: 'i04', level: 2, type: 'qcm', q: '<p>On enroule un fil de longueur π/2 sur le cercle de rayon 1, en partant de (1 ; 0) dans le sens direct. Où arrive son bout ?</p>',
      options: ['(−1 ; 0)', '(0 ; −1)', '(0 ; 1)'], answer: 2,
      wrong: { 0: 'Il faudrait un fil de longueur π, soit un demi-tour.', 1: 'Le sens direct part vers le haut.' },
      expl: '<p>π/2 est un quart de tour : on arrive en <b>(0 ; 1)</b>. Donc cos(π/2) = 0 et sin(π/2) = 1.</p>' },
    { id: 'i05', level: 3, type: 'qcm', q: '<p>Sans calculatrice, compare sin 100° et sin 70°.</p>',
      options: ['sin 70° est plus grand', 'sin 100° est plus grand', 'Ils sont égaux'], answer: 1,
      wrong: { 0: 'Compare la hauteur des deux points par rapport au sommet, qui est à 90°.', 2: '100° est à 10° du sommet, 70° à 20°.' },
      expl: '<p>Le point à 100° a la même hauteur que celui à 80°, plus haut que celui à 70°. Donc <b>sin 100° est plus grand</b>.</p>' }
  ], 'trigonometrie-intro');
})();
