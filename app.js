/* ============================================
   DON VICENTE — App Logic
   Scroll-sync video · Reveal animations · Nav
   ============================================ */

(function () {
  'use strict';

  // ─── DOM refs ───
  const nav = document.getElementById('nav');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const heroVideo = document.getElementById('hero-video');
  const heroSection = document.getElementById('hero');
  const scrollIndicator = document.getElementById('scroll-indicator');

  // ─── Scroll-Synced Video ───
  // The hero section is 300vh tall. The video container is sticky.
  // As the user scrolls through the hero, video.currentTime tracks the progress.

  let videoReady = false;
  let videoDuration = 0;
  let ticking = false;

  function onVideoReady() {
    videoReady = true;
    videoDuration = heroVideo.duration;
    // Ensure the video is paused — we control it manually
    heroVideo.pause();
    // Set initial frame
    heroVideo.currentTime = 0;
    syncVideoToScroll();
  }

  // Some browsers need a user gesture or loadeddata event
  heroVideo.addEventListener('loadeddata', onVideoReady);
  heroVideo.addEventListener('loadedmetadata', function () {
    if (heroVideo.duration && heroVideo.duration !== Infinity) {
      onVideoReady();
    }
  });

  function syncVideoToScroll() {
    if (!videoReady || !videoDuration) return;

    const rect = heroSection.getBoundingClientRect();
    const heroHeight = heroSection.offsetHeight;
    const viewportH = window.innerHeight;

    // scrollProgress: 0 at top, 1 when hero is fully scrolled past
    // The sticky container occupies 100vh, so effective scroll distance = heroHeight - viewportH
    const scrollable = heroHeight - viewportH;
    if (scrollable <= 0) return;

    const scrolled = -rect.top;
    const progress = Math.max(0, Math.min(1, scrolled / scrollable));

    // Map progress to video time
    const targetTime = progress * videoDuration;

    // Only update if meaningful difference (avoid excessive seeks)
    if (Math.abs(heroVideo.currentTime - targetTime) > 0.03) {
      heroVideo.currentTime = targetTime;
    }

    // Fade out scroll indicator
    if (scrollIndicator) {
      scrollIndicator.style.opacity = Math.max(0, 1 - progress * 4);
    }
  }

  // ─── Reveal Animations (Intersection Observer) ───
  const revealElements = document.querySelectorAll('.reveal, .reveal-stagger');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          // Stagger delay for siblings
          const el = entry.target;
          const staggerIndex = el.classList.contains('reveal-stagger')
            ? Array.from(el.parentElement.children).indexOf(el)
            : 0;
          el.style.transitionDelay = `${staggerIndex * 100}ms`;
          el.classList.add('visible');
          revealObserver.unobserve(el);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -60px 0px',
    }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  // ─── Navigation: scroll state ───
  function updateNav() {
    if (window.scrollY > 80) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }

  // ─── Hamburger menu ───
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('active');
      document.body.style.overflow = mobileMenu.classList.contains('active')
        ? 'hidden'
        : '';
    });

    // Close mobile menu on link click
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  // ─── Smooth scroll for anchor links ───
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const offset = nav.offsetHeight;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ─── Combined scroll handler (throttled via rAF) ───
  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(() => {
        syncVideoToScroll();
        updateNav();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  // Initial calls
  updateNav();

  // ─── Variety tag hover ripple ───
  document.querySelectorAll('.variety-tag').forEach((tag) => {
    tag.addEventListener('mouseenter', () => {
      tag.style.transform = 'scale(1.05)';
    });
    tag.addEventListener('mouseleave', () => {
      tag.style.transform = 'scale(1)';
    });
  });

  // ─── Button tactile feedback ───
  document.querySelectorAll('.btn-primary, .btn-secondary, .menu-cta, .contact-btn').forEach((btn) => {
    btn.addEventListener('mousedown', () => {
      btn.style.transform = 'translateY(1px) scale(0.97)';
    });
    btn.addEventListener('mouseup', () => {
      btn.style.transform = '';
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });

})();
