// Progressive enhancement only: pages are fully readable without JS. No external requests.
document.documentElement.classList.add('js');
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // scroll reveal (also marks .vis visuals so their CSS animations start when seen)
  var targets = $('.rv, .vis');
  if (!('IntersectionObserver' in window)) { targets.forEach(function (e) { e.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    targets.forEach(function (e) { io.observe(e); });
  }

  // top progress bar
  var bar = document.querySelector('.progress');
  if (bar) {
    var tick = false;
    var upd = function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
      tick = false;
    };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  // card tilt + glow (fine pointers only)
  if (!reduce && matchMedia('(hover: hover)').matches) {
    $('.card').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (x * 100) + '%'); c.style.setProperty('--my', (y * 100) + '%');
        if (c.classList.contains('tilt')) { c.style.setProperty('--ry', ((x - .5) * 8) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 8) + 'deg'); }
      });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }

  // typewriter in the script mock
  $('.tw').forEach(function (el) {
    var lines; try { lines = JSON.parse(el.getAttribute('data-lines')); } catch (e) { return; }
    var rows = lines.map(function (l) {
      var p = document.createElement('p'), b = document.createElement('b'), s = document.createElement('span');
      b.textContent = l[0]; p.appendChild(b); p.appendChild(s); el.appendChild(p); return { s: s, t: l[1], p: p };
    });
    if (reduce) { rows.forEach(function (r) { r.s.textContent = r.t; }); return; }
    var running = false, timer;
    function run() {
      running = true;
      rows.forEach(function (r) { r.s.textContent = ''; r.s.classList.remove('cur'); r.p.style.visibility = 'hidden'; });
      var i = 0, j = 0;
      (function step() {
        if (!running) return;
        if (i >= rows.length) { timer = setTimeout(run, 2600); return; }
        var r = rows[i]; r.p.style.visibility = 'visible'; r.s.classList.add('cur');
        if (j < r.t.length) { r.s.textContent = r.t.slice(0, ++j); timer = setTimeout(step, 38); }
        else { r.s.classList.remove('cur'); i++; j = 0; timer = setTimeout(step, 420); }
      })();
    }
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting && !running) run();
        else if (!en.isIntersecting) { running = false; clearTimeout(timer); }
      });
    }, { threshold: 0.3 }).observe(el);
  });
})();
