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

  // ── Initialize ──
  document.addEventListener('DOMContentLoaded', function () {
    prepareWordReveal();
    initScrollReveal();
    initSmoothScroll();
    initScrollHint();

    // Kick: reveal hero elements after a brief delay for entrance effect
    setTimeout(function () {
      document.querySelectorAll('.hero .reveal').forEach(function (el) {
        el.classList.add('revealed');
      });
    }, 200);
  });

})();
