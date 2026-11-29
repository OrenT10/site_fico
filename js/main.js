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

/* 3. CARROUSELS (AVIS & ACTUALITÉS) — GLISSEMENT SMOOTH + SWIPE MOBILE FIABLE */
  const initCarousel = (id, delay = 4500) => {
    const container = document.getElementById(id);
    if (!container) return;

    const slides = Array.from(container.querySelectorAll('.carousel-slide'));
    const dotsWrap = container.querySelector('.carousel-dots');
    if (slides.length <= 1 || !dotsWrap) return;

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
        ? 'transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1), height 0.35s ease'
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

    // Swipe tactile avec verrouillage de direction (horizontal vs vertical)
    let isDragging = false;
    let isHorizontal = null;
    let startX = 0;
    let startY = 0;
    let deltaX = 0;

    const onTouchStart = (e) => {
      const touch = e.touches[0];
      isDragging = true;
      isHorizontal = null;
      startX = touch.clientX;
      startY = touch.clientY;
      deltaX = 0;
      stopAutoplay();
    };

    const onTouchMove = (e) => {
      if (!isDragging) return;
      const touch = e.touches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;

      // Détermine l'intention dès les premiers pixels de mouvement
      if (isHorizontal === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
        isHorizontal = Math.abs(dx) > Math.abs(dy);
      }

      if (isHorizontal) {
        e.preventDefault(); // Empêche le navigateur de voler le swipe
        deltaX = dx;
        track.style.transition = 'none';
        const percent = (deltaX / container.offsetWidth) * 100;
        track.style.transform = `translateX(${-current * 100 + percent}%)`;
      }
    };

    const onEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      if (isHorizontal) {
        const threshold = 40;
        if (deltaX < -threshold) {
          goTo(current + 1);
        } else if (deltaX > threshold) {
          goTo(current - 1);
        } else {
          updatePosition(true);
        }
      }
      isHorizontal = null;
      startAutoplay();
    };

    // Mobile (passive: false indispensable sur touchmove pour e.preventDefault)
    container.addEventListener('touchstart', onTouchStart, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: false });
    container.addEventListener('touchend', onEnd);
    container.addEventListener('touchcancel', onEnd);

    // Desktop (souris)
    container.addEventListener('mousedown', (e) => {
      isDragging = true;
      isHorizontal = true;
      startX = e.clientX;
      deltaX = 0;
      stopAutoplay();
      track.style.transition = 'none';
    });
    window.addEventListener('mousemove', (e) => {
      if (!isDragging || !isHorizontal) return;
      deltaX = e.clientX - startX;
      const percent = (deltaX / container.offsetWidth) * 100;
      track.style.transform = `translateX(${-current * 100 + percent}%)`;
    });
    window.addEventListener('mouseup', onEnd);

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