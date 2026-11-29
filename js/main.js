document.addEventListener('DOMContentLoaded', () => {
  /* 1. NAVBAR STICKY & BACK TO TOP */
  const mainNav = document.getElementById('mainNav');
  const backToTop = document.getElementById('backToTop');
  const headerHeight = document.querySelector('.site-header')?.offsetHeight || 120;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    mainNav?.classList.toggle('fixed', y >= headerHeight);
    backToTop?.classList.toggle('visible', y > 300);
  });

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* 2. MENU MOBILE */
  const openBtn = document.getElementById('openMobileNav');
  const closeBtn = document.getElementById('closeMobileNav');
  const drawer = document.getElementById('mobileMenu');

  const toggleDrawer = (state) => drawer?.classList.toggle('open', state);
  openBtn?.addEventListener('click', () => toggleDrawer(true));
  closeBtn?.addEventListener('click', () => toggleDrawer(false));
  drawer?.addEventListener('click', (e) => {
    if (e.target === drawer) toggleDrawer(false);
  });

  document.querySelectorAll('.submenu-toggle').forEach((btn) => {
    btn.addEventListener('click', () => btn.closest('.has-submenu')?.classList.toggle('open'));
  });
  
/* 3. CARROUSELS (AVIS & ACTUALITÉS) — SWIPE NATIF + AUTOPLAY */
  const initCarousel = (id, delay = 4500) => {
    const container = document.getElementById(id);
    if (!container) return;

    const slides = Array.from(container.querySelectorAll('.carousel-slide'));
    const dotsWrap = container.querySelector('.carousel-dots');
    if (slides.length <= 1 || !dotsWrap) return;

   // Création du viewport (hauteur dynamique) + track (swipe horizontal pur)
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

    const updateUI = (index) => {
      current = index;
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
      viewport.style.height = `${slides[current].offsetHeight}px`;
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

    // Création des dots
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

    // Synchronise les dots et la hauteur quand on swipe au doigt
    let scrollTimeout;
    track.addEventListener('scroll', () => {
      clearInterval(timer);
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const index = Math.round(track.scrollLeft / track.clientWidth);
        if (index >= 0 && index < slides.length) updateUI(index);
        startAutoplay();
      }, 100);
    }, { passive: true });

    window.addEventListener('resize', () => updateUI(current));

    updateUI(0);
    startAutoplay();
  };

  initCarousel('reviewsCarousel', 5000);
  initCarousel('newsCarousel', 4000);

  /* 4. LIGHTBOX GALERIE & MODALE VIDÉO */
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const videoModal = document.getElementById('videoModal');

  document.querySelectorAll('[data-lightbox]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      if (!lightboxModal || !lightboxImg) return;
      lightboxImg.src = link.getAttribute('href');
      lightboxImg.alt = link.querySelector('img')?.alt || '';
      lightboxModal.showModal();
    });
  });

  document.getElementById('openVideoModal')?.addEventListener('click', () => {
    videoModal?.showModal();
  });

  [lightboxModal, videoModal].forEach((modal) => {
    if (!modal) return;
    modal.querySelector('.modal-close')?.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.close();
    });
  });
});