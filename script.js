/**
 * Habibs Hair & Beauty Salon
 */

(function () {
  'use strict';

  const DOM = {
    loader: document.getElementById('loader'),
    header: document.getElementById('header'),
    navToggle: document.getElementById('navToggle'),
    navMenu: document.getElementById('navMenu'),
    navLinks: document.querySelectorAll('.nav-link'),
    heroOfferText: document.getElementById('heroOfferText'),
    particles: document.getElementById('particles'),
    year: document.getElementById('year'),
    galleryTrack: document.getElementById('galleryTrack'),
    galleryPrev: document.getElementById('galleryPrev'),
    galleryNext: document.getElementById('galleryNext'),
    galleryDots: document.getElementById('galleryDots'),
    reveals: document.querySelectorAll('.reveal'),
    parallaxLayers: document.querySelectorAll('.parallax-layer'),
  };

  const HERO_OFFERS = [
    '20% off Balayage & Color — This Week Only',
    'New Client — 30% Off First Visit',
    'Spa Day Bundle — Facial + Manicure + Blowout $179',
  ];

  let offerIndex = 0;
  let galleryIndex = 0;
  let gallerySlides = 0;
  let ticking = false;

  function initLoader() {
    document.body.classList.add('loading');
    const minDisplay = 1400;
    const start = Date.now();

    function finishLoader() {
      const elapsed = Date.now() - start;
      const delay = Math.max(0, minDisplay - elapsed);
      setTimeout(() => {
        DOM.loader?.classList.add('hidden');
        document.body.classList.remove('loading');
        document.querySelectorAll('.hero .reveal').forEach((el, i) => {
          setTimeout(() => el.classList.add('visible'), 80 + i * 100);
        });
      }, delay);
    }

    window.addEventListener('load', finishLoader);
    setTimeout(finishLoader, 2800);
  }

  function initParticles() {
    if (!DOM.particles || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const count = window.innerWidth < 768 ? 8 : 16;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'particle';
      const size = 4 + Math.random() * 6;
      p.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * 100}%;animation-duration:${14 + Math.random() * 12}s;animation-delay:${Math.random() * 8}s`;
      DOM.particles.appendChild(p);
    }
  }

  function initHeroOffers() {
    if (!DOM.heroOfferText) return;
    setInterval(() => {
      DOM.heroOfferText.classList.add('fade');
      setTimeout(() => {
        offerIndex = (offerIndex + 1) % HERO_OFFERS.length;
        DOM.heroOfferText.textContent = HERO_OFFERS[offerIndex];
        DOM.heroOfferText.classList.remove('fade');
      }, 400);
    }, 4500);
  }

  function initNav() {
    DOM.navToggle?.addEventListener('click', () => {
      const open = DOM.navMenu?.classList.toggle('open');
      DOM.navToggle.classList.toggle('active', open);
      DOM.navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });

    DOM.navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (link.getAttribute('href')?.startsWith('tel:') || link.getAttribute('href')?.startsWith('mailto:')) return;
        DOM.navMenu?.classList.remove('open');
        DOM.navToggle?.classList.remove('active');
        DOM.navToggle?.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          DOM.header?.classList.toggle('scrolled', window.scrollY > 60);
          updateParallax(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const id = anchor.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function initScrollReveal() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );

    DOM.reveals.forEach((el) => {
      if (!el.closest('.hero')) observer.observe(el);
    });
  }

  function updateParallax(scrollY) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    DOM.parallaxLayers.forEach((layer) => {
      const speed = parseFloat(layer.dataset.speed) || 0.2;
      const rect = layer.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed * 0.12;
      layer.style.transform = `translateY(${offset}px)`;
    });
    const heroBg = document.querySelector('#hero .hero-bg');
    if (heroBg && scrollY < window.innerHeight) {
      heroBg.style.transform = `translateY(${scrollY * 0.2}px)`;
    }
  }

  function initGallery() {
    if (!DOM.galleryTrack) return;
    const slides = DOM.galleryTrack.querySelectorAll('.gallery-slide');
    gallerySlides = slides.length;
    if (!gallerySlides) return;

    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goToGallery(i));
      DOM.galleryDots?.appendChild(dot);
    });

    DOM.galleryPrev?.addEventListener('click', () => goToGallery(galleryIndex - 1));
    DOM.galleryNext?.addEventListener('click', () => goToGallery(galleryIndex + 1));

    let touchStartX = 0;
    const vp = DOM.galleryTrack.parentElement;
    vp?.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    vp?.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) goToGallery(galleryIndex + (diff > 0 ? 1 : -1));
    }, { passive: true });

    if (gallerySlides > 1) setInterval(() => goToGallery(galleryIndex + 1), 6000);
  }

  function goToGallery(index) {
    galleryIndex = ((index % gallerySlides) + gallerySlides) % gallerySlides;
    DOM.galleryTrack.style.transform = `translateX(-${galleryIndex * 100}%)`;
    DOM.galleryDots?.querySelectorAll('button').forEach((btn, i) => {
      btn.classList.toggle('active', i === galleryIndex);
    });
  }

  function initYear() {
    if (DOM.year) DOM.year.textContent = new Date().getFullYear();
  }

  function init() {
    initLoader();
    initParticles();
    initHeroOffers();
    initNav();
    initSmoothScroll();
    initScrollReveal();
    initGallery();
    initYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
