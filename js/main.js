document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll reveal
  const reveals = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.1 });
    reveals.forEach(el => observer.observe(el));
  }

  // Sticky navbar state
  const nav = document.querySelector('.nav');
  if (nav) {
    let ticking = false;
    const syncNav = () => {
      nav.classList.toggle('nav--scrolled', window.scrollY > 40);
      ticking = false;
    };
    syncNav();
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(syncNav);
        ticking = true;
      }
    }, { passive: true });
  }

  // Mobile navigation drawer with focus return & Escape support
  const menuBtn = document.querySelector('.nav__menu-btn');
  const menuLabel = menuBtn ? menuBtn.querySelector('.nav__menu-label') : null;
  const navLinks = document.querySelector('.nav__links');
  const navOverlay = document.querySelector('.nav-overlay');

  function closeMobileNav(returnFocus = false) {
    if (!menuBtn || !navLinks) return;
    if (!navLinks.classList.contains('is-open')) return;
    menuBtn.classList.remove('is-active');
    menuBtn.setAttribute('aria-expanded', 'false');
    if (menuLabel) menuLabel.textContent = 'Menu';
    navLinks.classList.remove('is-open');
    if (navOverlay) navOverlay.classList.remove('is-active');
    document.body.style.overflow = '';
    if (returnFocus) menuBtn.focus();
  }

  function toggleMobileNav() {
    if (!menuBtn || !navLinks) return;
    const isOpen = navLinks.classList.toggle('is-open');
    menuBtn.classList.toggle('is-active', isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    if (menuLabel) menuLabel.textContent = isOpen ? 'Close' : 'Menu';
    if (navOverlay) navOverlay.classList.toggle('is-active', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
    if (isOpen) {
      const firstLink = navLinks.querySelector('a');
      if (firstLink) firstLink.focus();
    }
  }

  if (menuBtn) menuBtn.addEventListener('click', toggleMobileNav);
  if (navOverlay) navOverlay.addEventListener('click', () => closeMobileNav(true));

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMobileNav(true);
  });

  if (navLinks) {
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => closeMobileNav(false));
    });
  }

  // Background video pause/play control (R-39)
  document.querySelectorAll('[data-video-toggle]').forEach(btn => {
    const target = document.getElementById(btn.getAttribute('data-video-toggle'));
    if (!target) return;

    const setPausedUI = paused => {
      btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? 'Play background video' : 'Pause background video';
    };

    if (prefersReducedMotion) {
      target.pause();
      setPausedUI(true);
    } else {
      target.play().catch(() => setPausedUI(true));
      setPausedUI(false);
    }

    btn.addEventListener('click', () => {
      if (target.paused) {
        target.play().catch(() => {});
        setPausedUI(false);
      } else {
        target.pause();
        setPausedUI(true);
      }
    });
  });

  // Marquee pause/play controls (R-39)
  document.querySelectorAll('[data-marquee-toggle]').forEach(btn => {
    const target = document.getElementById(btn.getAttribute('data-marquee-toggle'));
    if (!target) return;
    btn.addEventListener('click', () => {
      const paused = target.classList.toggle('is-paused');
      btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? 'Play gallery' : 'Pause gallery';
    });
  });

  // Active navigation link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach(link => {
    const href = link.getAttribute('href');
    const isActive = href === currentPage || (currentPage === '' && href === 'index.html');
    link.classList.toggle('nav__link--active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
});
