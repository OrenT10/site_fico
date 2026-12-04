document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    document.documentElement.classList.add('js-anim');
  }

  /* =========================================================================
     1. BARRE DE PROGRESSION DE LECTURE + NAVBAR STICKY + BACK TO TOP + PARALLAXE
     ========================================================================= */
  /* =========================================================================
     1. SCROLL : STICKY NAV FIXE + ANTI-SURSAT + BACK TO TOP
     ========================================================================= */
  let progressBar = null;
  if (isRebuild) {
    progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.prepend(progressBar);
  }

  const navWrapper = document.getElementById('mainNav');
  const backToTop = document.getElementById('backToTop');
  const heroImg = document.querySelector('.hero-banner img');

  let ticking = false;

  const onScroll = () => {
    if (ticking) return;
    ticking = true;

    window.requestAnimationFrame(() => {
      const scrollY = window.scrollY || window.pageYOffset;

      if (navWrapper) {
        const headerHeight = document.querySelector('.site-header')?.offsetHeight || 85;
        const isSticky = scrollY > headerHeight;

        navWrapper.classList.toggle('is-sticky', isSticky);

        // Compense la sortie de flux pour éviter que le contenu en dessous ne saute de 50px
        const parent = navWrapper.parentElement;
        if (parent) {
          parent.style.paddingTop = isSticky ? `${navWrapper.offsetHeight}px` : '';
        }
      }

      if (backToTop) {
        const showTop = scrollY > 320;
        backToTop.classList.toggle('visible', showTop);
        backToTop.classList.toggle('show', showTop);
      }

      if (isRebuild) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (progressBar && docHeight > 0) {
          progressBar.style.transform = `scaleX(${Math.min(Math.max(scrollY / docHeight, 0), 1)})`;
        }
        if (heroImg && !prefersReducedMotion && window.innerWidth >= 992 && scrollY < 800) {
          heroImg.style.transform = `translate3d(0, ${scrollY * 0.16}px, 0) scale(1.06)`;
        } else if (heroImg) {
          heroImg.style.transform = '';
        }
      }

      ticking = false;
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  
  /* =========================================================================
     2. MENU MOBILE (TIROIR + ACCORDÉON SOUS-MENU)
     ========================================================================= */
  const openMobileBtn = document.getElementById('openMobileNav');
  const closeMobileBtn = document.getElementById('closeMobileNav');
  const mobileMenu = document.getElementById('mobileMenu');

  const closeDrawer = () => {
    if (!mobileMenu) return;
    mobileMenu.classList.remove('open', 'active');
    document.body.style.overflow = '';
  };

  if (openMobileBtn && mobileMenu) {
    openMobileBtn.addEventListener('click', () => {
      mobileMenu.classList.add('open', 'active');
      document.body.style.overflow = 'hidden';
    });
  }

  if (closeMobileBtn) {
    closeMobileBtn.addEventListener('click', closeDrawer);
  }

  if (mobileMenu) {
    mobileMenu.addEventListener('click', (e) => {
      if (e.target === mobileMenu) closeDrawer();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  document.querySelectorAll('.submenu-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const parent = btn.closest('.has-submenu');
      if (parent) parent.classList.toggle('open');
    });
  });

  /* =========================================================================
     3. ANIMATIONS AU SCROLL AUTOMATIQUES (INTERSECTION OBSERVER)
     ========================================================================= */
  const initScrollReveal = () => {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

    const tagElements = (selector, variant = '', staggerMs = 0) => {
      const nodes = document.querySelectorAll(selector);
      nodes.forEach((el, idx) => {
        if (el.classList.contains('reveal')) return;
        el.classList.add('reveal');
        if (variant) el.classList.add(variant);
        if (staggerMs > 0) {
          el.style.setProperty('--reveal-delay', `${(idx % 6) * staggerMs}ms`);
        }
      });
    };

    // Pages internes & accueil : ciblage automatique sans modifier le HTML
    tagElements('.section-title', '', 0);
    tagElements('.intro-partner', '', 80);
    tagElements('.page-article > p', '', 60);
    tagElements('.content-block:not(.content-block--reverse) .content-block-text', 'reveal--left', 0);
    tagElements('.content-block:not(.content-block--reverse) .content-block-img', 'reveal--right', 120);
    tagElements('.content-block--reverse .content-block-text', 'reveal--right', 120);
    tagElements('.content-block--reverse .content-block-img', 'reveal--left', 0);

    // Cartes services, galerie, contact et sections d'accueil
    tagElements('.services-grid > *, .service-card', 'reveal--scale', 90);
    tagElements('.gallery-grid > *', 'reveal--scale', 80);
    tagElements('.contact-form-card', 'reveal--left', 0);
    tagElements('.contact-info-card', 'reveal--right', 120);
    tagElements('.carousel', '', 80);
    tagElements('.site-footer .footer-col, .site-footer .footer-brand', '', 90);

    // Blocs génériques sur la page d'accueil
    tagElements('main section .container > div:not(.carousel):not(.services-grid):not(.gallery-grid)', '', 70);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  };

  initScrollReveal();

  /* =========================================================================
     4. CARROUSELS (AVIS & ACTUALITÉS) — SWIPE NATIF HORIZONTAL + AUTOPLAY
     ========================================================================= */
  const initCarousel = (id, delay = 4500) => {
    const container = document.getElementById(id);
    if (!container) return;

    const slides = Array.from(container.querySelectorAll('.carousel-slide'));
    const dotsWrap = container.querySelector('.carousel-dots');
    if (slides.length <= 1 || !dotsWrap) return;

    // Évite une double initialisation
    if (container.querySelector('.carousel-viewport')) return;

    const viewport = document.createElement('div');
    viewport.className = 'carousel-viewport';

    const track = document.createElement('div');
    track.className = 'carousel-track';
    slides.forEach((slide) => track.appendChild(slide));

    viewport.appendChild(track);
    container.insertBefore(viewport, dotsWrap);

    dotsWrap.innerHTML = '';
    let current = 0;
    let timer = null;
    const dots = [];

    const updateHeight = () => {
      if (slides[current]) {
        viewport.style.height = `${slides[current].offsetHeight}px`;
      }
    };

    const updateUI = (index) => {
      current = index;
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
      updateHeight();
    };

    const goTo = (index) => {
      const target = (index + slides.length) % slides.length;
      track.scrollTo({ left: target * track.clientWidth, behavior: 'smooth' });
      updateUI(target);
    };

    const startAutoplay = () => {
      clearInterval(timer);
      timer = setInterval(() => goTo(current + 1), delay);
    };

    const stopAutoplay = () => {
      clearInterval(timer);
    };

    slides.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `Élément ${i + 1}`);
      if (i === 0) btn.classList.add('active');
      btn.addEventListener('click', () => {
        goTo(i);
        startAutoplay();
      });
      dotsWrap.appendChild(btn);
      dots.push(btn);
    });

    // Pause au survol sur ordinateur
    container.addEventListener('mouseenter', stopAutoplay);
    container.addEventListener('mouseleave', startAutoplay);

    // Synchronisation au swipe tactile
    let scrollTimeout;
    track.addEventListener(
      'scroll',
      () => {
        stopAutoplay();
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
          const index = Math.round(track.scrollLeft / track.clientWidth);
          if (index >= 0 && index < slides.length) updateUI(index);
          startAutoplay();
        }, 120);
      },
      { passive: true }
    );

    window.addEventListener('resize', updateHeight);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateHeight);
    }

    updateUI(0);
    startAutoplay();
  };

  initCarousel('reviewsCarousel', 5000);
  initCarousel('newsCarousel', 4000);
});