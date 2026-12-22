/* ================================================================
   DP CARS - PAGINE INTERNE: navbar, progresso, reveal, torna su
   Solo presentazione: non tocca contenuti, link, form o logica.
================================================================= */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var root = document.documentElement;
  root.classList.add('dp-page-js');
  setTimeout(function () { root.classList.add('dp-page-safe'); }, 2800);

  var nav = document.querySelector('.main-header .navbar, .navbar.fixed-top');

  /* ---------- navbar: stato compatto allo scroll ---------- */
  if (nav) {
    var nTick = false;
    var updNav = function () {
      nTick = false;
      nav.classList.toggle('is-scrolled', scrollY > 24);
    };
    addEventListener('scroll', function () {
      if (!nTick) { nTick = true; requestAnimationFrame(updNav); }
    }, { passive: true });
    updNav();
  }

  /* ---------- barra di avanzamento pagina ---------- */
  var progress = document.getElementById('dpProgress');
  if (!progress) {
    progress = document.createElement('div');
    progress.className = 'dp-progress';
    progress.id = 'dpProgress';
    progress.setAttribute('aria-hidden', 'true');
    document.body.appendChild(progress);
  }
  var pTick = false;
  var updP = function () {
    pTick = false;
    var max = root.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0).toFixed(4) + ')';
  };
  addEventListener('scroll', function () {
    if (!pTick) { pTick = true; requestAnimationFrame(updP); }
  }, { passive: true });
  addEventListener('resize', updP);
  updP();

  /* ---------- ingresso hero ---------- */
  var hero = document.querySelector('.dp-page-hero');
  if (hero) setTimeout(function () { hero.classList.add('dp-hero-in'); }, 80);

  /* ---------- menu mobile: fallback se Bootstrap JS non e' presente ---------- */
  var toggler = document.querySelector('.navbar-toggler');
  var menu = document.getElementById('navbarNav');
  if (toggler && menu && !window.bootstrap) {
    toggler.addEventListener('click', function () {
      var open = menu.classList.toggle('show');
      toggler.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        menu.classList.remove('show');
        toggler.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('show')) {
        menu.classList.remove('show');
        toggler.setAttribute('aria-expanded', 'false');
        toggler.focus();
      }
    });
  }

  /* ---------- reveal titoli parola per parola ---------- */
  var splitWords = function (h) {
    var i = 0;
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var txt = n.nodeValue.replace(/\s+/g, ' ');
          if (!txt.trim()) return;
          var frag = document.createDocumentFragment();
          var trailing = /\s$/.test(txt);
          txt.trim().split(' ').forEach(function (w, k) {
            if (k > 0) frag.appendChild(document.createTextNode(' '));
            var outer = document.createElement('span');
            outer.className = 'dp-word';
            var inner = document.createElement('span');
            inner.className = 'dp-word__i';
            inner.style.setProperty('--w', Math.min(i++, 16));
            inner.textContent = w;
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          if (trailing) frag.appendChild(document.createTextNode(' '));
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          if (/^(BR|I|IMG|SVG|WBR|HR|SCRIPT|STYLE)$/i.test(n.tagName)) return;
          walk(n);
        }
      });
    };
    walk(h);
    h.classList.add('dp-split');
  };

  if (!reduce.matches) {
    document.querySelectorAll('[data-dp-split]').forEach(function (h) {
      splitWords(h);
      setTimeout(function () { h.classList.add('is-in'); }, 150);
    });
  }

  /* ---------- torna su ---------- */
  var top = document.getElementById('dpTop');
  if (!top) {
    top = document.createElement('button');
    top.type = 'button';
    top.className = 'dp-top';
    top.id = 'dpTop';
    top.setAttribute('aria-label', 'Torna su');
    top.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    document.body.appendChild(top);
  }
  var tTick = false;
  var updTop = function () {
    tTick = false;
    top.classList.toggle('is-on', scrollY > 700);
  };
  addEventListener('scroll', function () {
    if (!tTick) { tTick = true; requestAnimationFrame(updTop); }
  }, { passive: true });
  updTop();
  top.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
  });
})();
