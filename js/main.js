/* =========================================================================
   0. GESTION DU MODE DE PRÉSENTATION (CLASSIC vs REBUILD)
   ========================================================================= */
const getActiveMode = () => {
  const param = new URLSearchParams(window.location.search).get('mode');
  if (param === 'rebuild' || param === 'classic') {
    try { localStorage.setItem('biz_mode', param); } catch (e) {}
    return param;
  }
  try {
    const saved = localStorage.getItem('biz_mode');
    if (saved === 'rebuild' || saved === 'classic') return saved;
  } catch (e) {}
  return 'classic';
};

const ACTIVE_MODE = getActiveMode();

// Injecte css/rebuild.css immédiatement si le mode Refonte est sélectionné
if (ACTIVE_MODE === 'rebuild') {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'css/rebuild.css';
  document.head.appendChild(link);
}

document.addEventListener('DOMContentLoaded', () => {
  const isRebuild = ACTIVE_MODE === 'rebuild';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (isRebuild && !prefersReducedMotion) {
    document.documentElement.classList.add('js-anim');
  }

  /* =========================================================================
     0.5 PROPAGATION DU MODE SUR LES LIENS INTERNES + PILULE DE COMPARAISON
     ========================================================================= */
  document.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#') || href.startsWith('index.html')) {
      return;
    }
    if (href.includes('.html')) {
      const [base, hash] = href.split('#');
      const sep = base.includes('?') ? '&' : '?';
      a.setAttribute('href', `${base}${sep}mode=${ACTIVE_MODE}${hash ? '#' + hash : ''}`);
    }
  });

  // Barre flottante discrète pour basculer entre Classique et Refonte en direct
  const switcher = document.createElement('div');
  switcher.setAttribute('aria-label', 'Changer de version');
  switcher.style.cssText = [
    'position:fixed', 'left:50%', 'bottom:16px', 'transform:translateX(-50%)',
    'z-index:10010', 'display:flex', 'align-items:center', 'gap:4px',
    'padding:5px', 'border-radius:999px', 'background:rgba(15,23,42,0.92)',
    'backdrop-filter:blur(10px)', 'box-shadow:0 10px 28px rgba(0,0,0,0.3)',
    'border:1px solid rgba(255,255,255,0.14)', 'font-family:system-ui,sans-serif', 'font-size:12px'
  ].join(';');

  const switchTo = (mode) => {
    try { localStorage.setItem('biz_mode', mode); } catch (e) {}
    const url = new URL(window.location.href);
    url.searchParams.set('mode', mode);
    window.location.href = url.toString();
  };

  const makeBtn = (label, active, onClick) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = [
      'border:none', 'cursor:pointer', 'padding:7px 13px', 'border-radius:999px',
      'font-weight:600', 'font-size:12px', 'transition:background 0.2s, color 0.2s',
      active ? 'background:#b91c1c;color:#ffffff' : 'background:transparent;color:#cbd5e1'
    ].join(';');
    b.addEventListener('click', onClick);
    return b;
  };

  switcher.appendChild(makeBtn('Classique', !isRebuild, () => !isRebuild || switchTo('classic')));
  switcher.appendChild(makeBtn('Refonte', isRebuild, () => isRebuild || switchTo('rebuild')));

  const homeLink = document.createElement('a');
  homeLink.href = 'index.html';
  homeLink.textContent = 'Choix';
  homeLink.title = 'Retour à la page de présentation';
  homeLink.style.cssText = 'color:#eab308;text-decoration:none;padding:7px 11px;font-weight:600;border-left:1px solid rgba(255,255,255,0.15);margin-left:2px;';
  switcher.appendChild(homeLink);

  document.body.appendChild(switcher);

  /* =========================================================================
     1. SCROLL : STICKY NAV + BACK TO TOP (+ BARRE & PARALLAXE EN MODE REFONTE)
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
        navWrapper.classList.toggle('is-sticky', scrollY > 90);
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

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* =========================================================================
     2. MENU MOBILE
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
  if (closeMobileBtn) closeMobileBtn.addEventListener('click', closeDrawer);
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
     3. ANIMATIONS AU SCROLL (UNIQUEMENT EN MODE REFONTE)
     ========================================================================= */
  if (isRebuild && !prefersReducedMotion && 'IntersectionObserver' in window) {
    const tagElements = (selector, variant = '', staggerMs = 0) => {
      document.querySelectorAll(selector).forEach((el, idx) => {
        if (el.classList.contains('reveal')) return;
        el.classList.add('reveal');
        if (variant) el.classList.add(variant);
        if (staggerMs > 0) el.style.setProperty('--reveal-delay', `${(idx % 6) * staggerMs}ms`);
      });
    };

    tagElements('.section-title', '', 0);
    tagElements('.intro-partner', '', 80);
    tagElements('.page-article > p', '', 60);
    tagElements('.content-block:not(.content-block--reverse) .content-block-text', 'reveal--left', 0);
    tagElements('.content-block:not(.content-block--reverse) .content-block-img', 'reveal--right', 120);
    tagElements('.content-block--reverse .content-block-text', 'reveal--right', 120);
    tagElements('.content-block--reverse .content-block-img', 'reveal--left', 0);
    tagElements('.services-grid > *, .service-card', 'reveal--scale', 90);
    tagElements('.gallery-grid > *', 'reveal--scale', 80);
    tagElements('.contact-form-card', 'reveal--left', 0);
    tagElements('.contact-info-card', 'reveal--right', 120);
    tagElements('.carousel', '', 80);
    tagElements('.site-footer .footer-col, .site-footer .footer-brand', '', 90);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  }

  /* =========================================================================
     4. CARROUSELS — SWIPE NATIF HORIZONTAL + AUTOPLAY
     ========================================================================= */
  const initCarousel = (id, delay = 4500) => {
    const container = document.getElementById(id);
    if (!container || container.querySelector('.carousel-viewport')) return;

    const slides = Array.from(container.querySelectorAll('.carousel-slide'));
    const dotsWrap = container.querySelector('.carousel-dots');
    if (slides.length <= 1 || !dotsWrap) return;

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
      if (slides[current]) viewport.style.height = `${slides[current].offsetHeight}px`;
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
    const stopAutoplay = () => clearInterval(timer);

    slides.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `Élément ${i + 1}`);
      if (i === 0) btn.classList.add('active');
      btn.addEventListener('click', () => { goTo(i); startAutoplay(); });
      dotsWrap.appendChild(btn);
      dots.push(btn);
    });

    container.addEventListener('mouseenter', stopAutoplay);
    container.addEventListener('mouseleave', startAutoplay);

    let scrollTimeout;
    track.addEventListener('scroll', () => {
      stopAutoplay();
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const index = Math.round(track.scrollLeft / track.clientWidth);
        if (index >= 0 && index < slides.length) updateUI(index);
        startAutoplay();
      }, 120);
    }, { passive: true });

    window.addEventListener('resize', updateHeight);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateHeight);

    updateUI(0);
    startAutoplay();
  };

  initCarousel('reviewsCarousel', 5000);
  initCarousel('newsCarousel', 4000);
});