/* ================================================================
   HONG ZHE — main.js
   Scroll reveal, word-by-word animation
   Zero dependencies.
   ================================================================ */

(function () {
  'use strict';

  // ── Word-by-word reveal preparation ──
  function prepareWordReveal() {
    document.querySelectorAll('.word-reveal').forEach(function (el) {
      var text = el.textContent.trim();
      var words = text.split(/\s+/);
      el.innerHTML = words.map(function (word, i) {
        return '<span style="transition-delay:' + (i * 70) + 'ms">' + word + ' </span>';
      }).join('');
    });
  }

  // ── Scroll reveal via Intersection Observer ──
  function initScrollReveal() {
    if (!('IntersectionObserver' in window)) {
      // Fallback: show everything
      document.querySelectorAll('.reveal').forEach(function (el) {
        el.classList.add('revealed');
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -50px 0px',
      threshold: 0.1
    });

    document.querySelectorAll('.reveal').forEach(function (el) {
      observer.observe(el);
    });
  }

  // ── Smooth scroll for anchor links ──
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var target = document.querySelector(link.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // ── Hide scroll hint after first scroll ──
  function initScrollHint() {
    var hint = document.querySelector('.hero-scroll-hint');
    if (!hint) return;

    var hidden = false;
    window.addEventListener('scroll', function () {
      if (!hidden && window.scrollY > 100) {
        hint.style.opacity = '0';
        hint.style.transition = 'opacity 0.5s ease';
        hidden = true;
      }
    }, { passive: true });
  }

  // ── Project dialog: every card opens a detail panel; #pNN deep-links ──
  function initProjectDialog() {
    var dialog = document.getElementById('project-dialog');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    var data = window.PROJECTS || {};
    var ids = Array.prototype.map.call(
      document.querySelectorAll('.project-card[data-id]'),
      function (c) { return c.getAttribute('data-id'); }
    );
    var q = function (sel) { return dialog.querySelector(sel); };
    var el = {
      num: q('.pd-num'), status: q('.pd-status'), cat: q('.pd-cat'),
      title: q('.pd-title'), question: q('.pd-question'), media: q('.pd-media'),
      body: q('.pd-body'), links: q('.pd-links'), pos: q('.pd-pos')
    };
    var DEFAULT_BODY = {
      idea: '<p>An open question I want to work on; no experiments yet. If you know relevant work or want to think about it together, I would love to hear from you.</p>'
    };
    var reduceMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var current = null;
    var pushed = false;
    var closingFromHistory = false;

    function buildMedia(m) {
      var fig = document.createElement('figure');
      var node;
      if (m.type === 'video') {
        node = document.createElement('video');
        node.src = m.src;
        node.muted = true;
        node.loop = true;
        node.playsInline = true;
        node.setAttribute('playsinline', '');
        if (m.poster) node.poster = m.poster;
        if (reduceMotion) { node.controls = true; } else { node.autoplay = true; }
        if (m.alt) node.setAttribute('aria-label', m.alt);
      } else {
        node = document.createElement('img');
        node.src = m.src;
        node.alt = m.alt || '';
        node.loading = 'lazy';
      }
      fig.appendChild(node);
      if (m.caption) {
        var cap = document.createElement('figcaption');
        cap.className = 'figure-caption';
        cap.textContent = m.caption;
        fig.appendChild(cap);
      }
      return fig;
    }

    function fill(id) {
      var card = document.getElementById('card-' + id);
      var d = data[id] || {};
      var status = card.getAttribute('data-status');
      el.num.textContent = card.querySelector('.project-number').textContent;
      el.status.textContent = status;
      el.status.setAttribute('data-status', status);
      el.cat.textContent = card.querySelector('.project-cat').textContent;
      el.title.textContent = card.querySelector('.project-title').textContent.trim();
      el.question.textContent = card.querySelector('.project-question').textContent.trim();
      var accent = getComputedStyle(card).getPropertyValue('--card-accent').trim();
      dialog.style.setProperty('--pd-accent', accent || 'var(--accent-primary)');

      el.media.innerHTML = '';
      if (d.media) el.media.appendChild(buildMedia(d.media));
      el.body.innerHTML = d.body || DEFAULT_BODY[status] || '';
      el.links.innerHTML = '';
      (d.links || []).forEach(function (l, i) {
        var a = document.createElement('a');
        a.href = l.href;
        a.textContent = l.label;
        a.className = i === 0 ? 'btn-primary' : 'btn-ghost';
        if (/^https?:/.test(l.href)) { a.target = '_blank'; a.rel = 'noopener'; }
        el.links.appendChild(a);
      });
      el.pos.textContent = (ids.indexOf(id) + 1) + ' / ' + ids.length;
      dialog.scrollTop = 0;
      current = id;
    }

    function open(id, push) {
      if (ids.indexOf(id) < 0) return;
      fill(id);
      if (!dialog.open) {
        dialog.showModal();
        document.body.classList.add('pd-open');
      }
      if (push) {
        history.pushState({ pd: id }, '', '#' + id);
        pushed = true;
      } else {
        history.replaceState({ pd: id }, '', '#' + id);
      }
    }

    function step(delta) {
      var i = ids.indexOf(current);
      open(ids[(i + delta + ids.length) % ids.length], false);
    }

    dialog.addEventListener('close', function () {
      var was = current;
      current = null;
      el.media.innerHTML = '';   // stops any playing video
      document.body.classList.remove('pd-open');
      if (closingFromHistory) {
        closingFromHistory = false;
      } else if (pushed) {
        pushed = false;
        closingFromHistory = true;   // the popstate that follows must not re-close
        history.back();
      } else {
        history.replaceState(null, '', location.pathname + location.search);
      }
      var card = was && document.getElementById('card-' + was);
      if (card) card.focus({ preventScroll: true });
    });

    // Backdrop click closes (the dialog itself is only hit outside .pd-inner)
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });
    q('.pd-close').addEventListener('click', function () { dialog.close(); });
    q('.pd-prev').addEventListener('click', function () { step(-1); });
    q('.pd-next').addEventListener('click', function () { step(1); });

    dialog.addEventListener('keydown', function (e) {
      if (e.target && e.target.tagName === 'VIDEO') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); step(-1); }
    });

    // Any in-page link to a project id (cards, news, playground) opens it
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 ||
          e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href').slice(1);
      if (ids.indexOf(id) < 0) return;
      e.preventDefault();
      open(id, !dialog.open);
    });

    window.addEventListener('popstate', function (e) {
      var id = e.state && e.state.pd;
      if (!id) {
        var h = location.hash.slice(1);
        if (ids.indexOf(h) >= 0) id = h;
      }
      if (id) {
        pushed = false;
        fill(id);
        if (!dialog.open) {
          dialog.showModal();
          document.body.classList.add('pd-open');
        }
      } else if (dialog.open) {
        pushed = false;
        closingFromHistory = true;
        dialog.close();
      } else {
        closingFromHistory = false;
      }
    });

    // Deep link on load: memess2001.github.io/#p07
    var initial = location.hash.slice(1);
    if (ids.indexOf(initial) >= 0) open(initial, false);
  }

  // ── Initialize ──
  document.addEventListener('DOMContentLoaded', function () {
    prepareWordReveal();
    initScrollReveal();
    initSmoothScroll();
    initScrollHint();
    initProjectDialog();

    // Kick: reveal hero elements after a brief delay for entrance effect
    setTimeout(function () {
      document.querySelectorAll('.hero .reveal').forEach(function (el) {
        el.classList.add('revealed');
      });
    }, 200);
  });

})();
