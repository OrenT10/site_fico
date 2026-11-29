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

 /* 3. CARROUSELS (AVIS & ACTUALITÉS) — GLISSEMENT SMOOTH + SWIPE */
  const initCarousel = (id, delay = 4500) => {
    const container = document.getElementById(id);
    if (!container) return;

    const slides = Array.from(container.querySelectorAll('.carousel-slide'));
    const dotsWrap = container.querySelector('.carousel-dots');
    if (slides.length <= 1 || !dotsWrap) return;

    // Création dynamique de la piste coulissante sans toucher au HTML
    const track = document.createElement('div');
    track.className = 'carousel-track';
    slides.forEach((slide) => track.appendChild(slide));
    container.insertBefore(track, dotsWrap);

    dotsWrap.innerHTML = '';
    let current = 0;
    let timer = null;
    const dots = [];

    const updateHeight = () => {
      track.style.height = `${slides[current].offsetHeight}px`;
    };

    const updatePosition = (animate = true) => {
      track.style.transition = animate
        ? 'transform 0.55s cubic-bezier(0.25, 0.8, 0.25, 1), height 0.4s ease'
        : 'none';
      track.style.transform = `translateX(-${current * 100}%)`;
      updateHeight();
    };

    window.addEventListener('resize', updateHeight);

    const goTo = (index) => {
      current = (index + slides.length) % slides.length;
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
      updatePosition(true);
    };

    const startAutoplay = () => {
      stopAutoplay();
      timer = setInterval(() => goTo(current + 1), delay);
    };

    const stopAutoplay = () => {
      if (timer) clearInterval(timer);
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

    // Gestion du swipe (tactile + souris)
    let isDragging = false;
    let startX = 0;
    let deltaX = 0;

    const onStart = (x) => {
      isDragging = true;
      startX = x;
      deltaX = 0;
      stopAutoplay();
      track.style.transition = 'none';
    };

    const onMove = (x) => {
      if (!isDragging) return;
      deltaX = x - startX;
      const percent = (deltaX / container.offsetWidth) * 100;
      track.style.transform = `translateX(${-current * 100 + percent}%)`;
    };

    const onEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      const threshold = 50; // Distance min en px pour changer de slide
      if (deltaX < -threshold) {
        goTo(current + 1);
      } else if (deltaX > threshold) {
        goTo(current - 1);
      } else {
        updatePosition(true);
      }
      startAutoplay();
    };

    // Événements tactiles (mobile)
    track.addEventListener('touchstart', (e) => onStart(e.touches[0].clientX), { passive: true });
    track.addEventListener('touchmove', (e) => onMove(e.touches[0].clientX), { passive: true });
    track.addEventListener('touchend', onEnd);

    // Événements souris (desktop)
    track.addEventListener('mousedown', (e) => onStart(e.clientX));
    window.addEventListener('mousemove', (e) => onMove(e.clientX));
    window.addEventListener('mouseup', onEnd);

    // Pause au survol sur desktop
    container.addEventListener('mouseenter', stopAutoplay);
    container.addEventListener('mouseleave', startAutoplay);

    updatePosition(false);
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