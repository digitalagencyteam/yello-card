document.documentElement.classList.remove('no-js'); document.documentElement.classList.add('js');
// Barre de progression, apparition des blocs au scroll, point actif de la navigation.
(function () {
  var progress = document.querySelector('.progress');
  function onScroll() {
    var h = document.documentElement;
    var p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    progress.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.rv').forEach(function (el) {
    if (reduce) el.classList.add('in');
    else io.observe(el);
  });

  var links = Array.prototype.slice.call(document.querySelectorAll('.dots a, .dots-m a'));
  var map = {};
  links.forEach(function (a) {
    var id = a.getAttribute('href').slice(1);
    (map[id] = map[id] || []).push(a);
  });
  var so = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.classList.remove('on'); });
      var active = map[e.target.id];
      if (active) active.forEach(function (a) {
        a.classList.add('on');
        if (a.closest('.dots-m')) a.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[id]').forEach(function (s) { so.observe(s); });
})();

// Схемы: раскладка узлов и кривые стрелки
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var dgms = Array.prototype.slice.call(document.querySelectorAll('.dgm'));
  if (!dgms.length) return;
  var mq = window.matchMedia('(max-width: 760px)');
  function place(d) {
    var mob = mq.matches;
    d.querySelectorAll('.dn').forEach(function (n) {
      var v = (mob ? n.dataset.m : n.dataset.d).split(';');
      var cr = v[0].split(','), span = v[1] ? +v[1] : 1;
      n.style.gridColumn = cr[0] + ' / span ' + span;
      n.style.gridRow = cr[1];
    });
  }
  function anchor(r, side, box) {
    var x = r.left - box.left, y = r.top - box.top;
    if (side === 'r') return [x + r.width, y + r.height / 2];
    if (side === 'l') return [x, y + r.height / 2];
    if (side === 'b') return [x + r.width / 2, y + r.height];
    return [x + r.width / 2, y];
  }
  function draw(d) {
    place(d);
    var old = d.querySelector('svg.wires'); if (old) old.remove();
    var box = d.getBoundingClientRect();
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'wires'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<defs><linearGradient id="wg" x1="0" x2="1"><stop offset="0" stop-color="#35abff"/><stop offset="1" stop-color="#9ed7ff"/></linearGradient>' +
      '<marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#35abff"/></marker>' +
      '<marker id="ahb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#ff6b6b"/></marker></defs>';
    var bad = d.classList.contains('bad-dgm');
    (d.dataset.links || '').split(',').forEach(function (l) {
      var ab = l.split('>'), a = d.querySelector('[data-id="' + ab[0] + '"]'), b = d.querySelector('[data-id="' + ab[1] + '"]');
      if (!a || !b) return;
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      var dx = (rb.left + rb.width / 2) - (ra.left + ra.width / 2), dy = (rb.top + rb.height / 2) - (ra.top + ra.height / 2);
      var horiz = Math.abs(dx) > Math.abs(dy) * 0.9 && (rb.left >= ra.right - 4 || rb.right <= ra.left + 4);
      var p1, p2, c1, c2, k;
      if (horiz) {
        p1 = anchor(ra, dx > 0 ? 'r' : 'l', box); p2 = anchor(rb, dx > 0 ? 'l' : 'r', box);
        k = Math.max(30, Math.abs(p2[0] - p1[0]) / 2) * (dx > 0 ? 1 : -1);
        c1 = [p1[0] + k, p1[1]]; c2 = [p2[0] - k, p2[1]];
      } else {
        p1 = anchor(ra, dy > 0 ? 'b' : 't', box); p2 = anchor(rb, dy > 0 ? 't' : 'b', box);
        k = Math.max(24, Math.abs(p2[1] - p1[1]) / 2) * (dy > 0 ? 1 : -1);
        c1 = [p1[0], p1[1] + k]; c2 = [p2[0], p2[1] - k];
      }
      var dd = 'M' + p1 + ' C' + c1 + ' ' + c2 + ' ' + p2;
      ['w', 'f'].forEach(function (c) {
        var path = document.createElementNS(NS, 'path'); path.setAttribute('d', dd); path.setAttribute('class', c);
        if (c === 'f') path.setAttribute('marker-end', bad ? 'url(#ahb)' : 'url(#ah)');
        svg.appendChild(path);
      });
    });
    d.insertBefore(svg, d.firstChild);
  }
  function all() { dgms.forEach(draw); }
  var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(all, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(all);
  all(); setTimeout(all, 700);
})();
