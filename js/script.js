/* ================================================
   HF LOC — script.js
   Menu mobile, header scroll, contadores,
   smooth scroll, GSAP hero, AOS init.
   ================================================ */

(function () {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------
     1. INIT AOS (Animate On Scroll)
     ---------------------------------------- */
  function initAOS() {
    if (typeof AOS === 'undefined') return;
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80,
      disable: prefersReducedMotion,
    });
  }

  /* ----------------------------------------
     2. HEADER SCROLL EFFECT
     ---------------------------------------- */
  function initHeaderScroll() {
    const header = $('#header');
    if (!header) return;

    const onScroll = () => {
      if (window.scrollY > 60) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ----------------------------------------
     3. MOBILE MENU TOGGLE
     ---------------------------------------- */
  function initMobileMenu() {
    const toggle = $('#navToggle');
    const nav = $('#nav');
    const close = $('#navClose');
    if (!toggle || !nav) return;

    const openMenu = () => {
      nav.classList.add('is-open');
      toggle.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };

    const closeMenu = () => {
      nav.classList.remove('is-open');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    toggle.addEventListener('click', () => {
      if (nav.classList.contains('is-open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    if (close) close.addEventListener('click', closeMenu);

    // Close when clicking a link
    $$('.nav__link, .nav__cta', nav).forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
      }
    });

    // Close when resizing up
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) closeMenu();
    });
  }

  /* ----------------------------------------
     4. SMOOTH SCROLL (com compensação do header)
     ---------------------------------------- */
  function initSmoothScroll() {
    $$('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#' || href.length < 2) return;

        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();
        const headerEl = $('#header');
        const headerOffset = headerEl ? headerEl.offsetHeight + 12 : 90;
        const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;

        window.scrollTo({
          top,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      });
    });
  }

  /* ----------------------------------------
     5. ACTIVE NAV LINK ON SCROLL
     ---------------------------------------- */
  function initActiveNav() {
    const links = $$('.nav__link');
    if (!links.length) return;

    const sections = links
      .map(l => document.querySelector(l.getAttribute('href')))
      .filter(Boolean);

    if (!('IntersectionObserver' in window) || !sections.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          links.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

    sections.forEach(sec => observer.observe(sec));
  }

  /* ----------------------------------------
     6. ANIMATED COUNTERS (barra vermelha)
     ---------------------------------------- */
  function initCounters() {
    const counters = $$('[data-counter]');
    if (!counters.length || !('IntersectionObserver' in window)) {
      counters.forEach(c => {
        c.textContent = (c.dataset.counter || '') + (c.dataset.suffix || '');
      });
      return;
    }

    const animateCounter = (el) => {
      const target = parseInt(el.dataset.counter, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1800;
      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.floor(eased * target);
        el.textContent = value + suffix;

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = target + suffix;
        }
      };

      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    counters.forEach(c => observer.observe(c));
  }

  /* ----------------------------------------
     7. GSAP HERO ANIMATIONS
     ---------------------------------------- */
  function initHeroAnimations() {
    if (prefersReducedMotion || typeof gsap === 'undefined') return;

    const heroItems = $$('[data-hero-anim]');
    if (!heroItems.length) return;

    gsap.set(heroItems, { opacity: 0, y: 40 });

    gsap.to(heroItems, {
      opacity: 1,
      y: 0,
      duration: 1,
      stagger: 0.18,
      ease: 'power3.out',
      delay: 0.2,
    });

    // Subtle parallax on hero bg while scrolling
    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);

      gsap.to('.hero__bg', {
        yPercent: 18,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        }
      });

      // Red bar accent on metrics icons
      gsap.from('.metric__icon', {
        y: -20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: 'back.out(1.6)',
        scrollTrigger: {
          trigger: '.metrics',
          start: 'top 80%',
        }
      });
    }
  }

  /* ----------------------------------------
     8. EQUIPMENT CATEGORY FILTER
     ---------------------------------------- */
  function initEquipFilter() {
    const buttons = $$('.equip-filter__btn');
    const cards = $$('#equipGrid .equip-card');
    const empty = $('#equipEmpty');
    if (!buttons.length || !cards.length) return;

    const applyFilter = (category) => {
      let visibleCount = 0;

      cards.forEach(card => {
        const cat = card.getAttribute('data-category');
        const match = category === 'all' || cat === category;

        // Reset animation so it replays
        card.classList.remove('is-showing');

        if (match) {
          card.classList.remove('is-hidden');
          visibleCount++;
        } else {
          card.classList.add('is-hidden');
        }
      });

      // Trigger entry animation on next frame
      requestAnimationFrame(() => {
        cards.forEach(card => {
          if (!card.classList.contains('is-hidden')) {
            card.classList.add('is-showing');
          }
        });
      });

      // Toggle empty state
      if (empty) {
        if (visibleCount === 0) {
          empty.hidden = false;
        } else {
          empty.hidden = true;
        }
      }
    };

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const category = btn.getAttribute('data-filter');

        // Update active state
        buttons.forEach(b => {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');

        applyFilter(category);
      });
    });
  }

  /* ----------------------------------------
     9. LAZY-LOAD MAP IFRAME (carrega depois do load)
     ---------------------------------------- */
  function initLazyMap() {
    const iframe = $('.contato__map iframe');
    if (!iframe) return;

    // Forçar reload se src falhar (fallback)
    iframe.addEventListener('error', () => {
      iframe.style.display = 'none';
    });
  }

  /* ----------------------------------------
     9. BOOT
     ---------------------------------------- */
  function ready(fn) {
    if (document.readyState !== 'loading') {
      fn();
    } else {
      document.addEventListener('DOMContentLoaded', fn);
    }
  }

  ready(() => {
    initHeaderScroll();
    initMobileMenu();
    initSmoothScroll();
    initActiveNav();
    initCounters();
    initEquipFilter();
    initLazyMap();
  });

  // GSAP + AOS quando tudo carregar
  window.addEventListener('load', () => {
    initAOS();
    initHeroAnimations();
  });

})();
