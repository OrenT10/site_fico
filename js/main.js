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

  /* 3. CARROUSELS (AVIS & ACTUALITÉS) */
  const initCarousel = (id, delay = 4500) => {
    const container = document.getElementById(id);
    if (!container) return;

    const slides = container.querySelectorAll('.carousel-slide');
    const dotsWrap = container.querySelector('.carousel-dots');
    if (slides.length <= 1 || !dotsWrap) return;

    dotsWrap.innerHTML = '';
    let current = 0;
    const dots = [];

    const goTo = (index) => {
      slides[current].classList.remove('active');
      dots[current].classList.remove('active');
      current = index;
      slides[current].classList.add('active');
      dots[current].classList.add('active');
    };

    slides.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `Élément ${i + 1}`);
      if (i === 0) btn.classList.add('active');
      btn.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(btn);
      dots.push(btn);
    });

    setInterval(() => goTo((current + 1) % slides.length), delay);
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