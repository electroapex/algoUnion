/**
 * Animation System - Algo Union
 *
 * Scroll reveal via IntersectionObserver (one-way, no re-trigger),
 * parallax, progress bar, scroll-to-top, sticky navbar,
 * ripple effects. Mobile-aware: skips expensive features
 * on touch devices and small screens.
 */

const isMobile = window.innerWidth < 768;
const isTouchDevice = 'ontouchstart' in window;

// --- Scroll Direction Tracker ---
let _scrollDirection = 'down';
let _lastScrollY = 0;
let _tickingDir = false;

function initScrollDirectionTracker() {
  _lastScrollY = window.scrollY;
  window.addEventListener('scroll', () => {
    if (!_tickingDir) {
      requestAnimationFrame(() => {
        const currentY = window.scrollY;
        _scrollDirection = currentY > _lastScrollY ? 'down' : 'up';
        _lastScrollY = currentY;
        _tickingDir = false;
      });
      _tickingDir = true;
    }
  }, { passive: true });
}

// --- Direction-Aware Initial Transform Map ---
const _dirTransforms = {
  'reveal-fade-up':    { down: 'translateY(20px)',  up: 'translateY(-20px)' },
  'reveal-fade-down':  { down: 'translateY(-20px)', up: 'translateY(20px)' },
  'reveal-fade-left':  { down: 'translateX(-20px)', up: 'translateX(20px)' },
  'reveal-fade-right': { down: 'translateX(20px)',  up: 'translateX(-20px)' },
  'reveal-zoom-in':    { down: 'scale(0.92)',       up: 'scale(0.92)' },
  'reveal-scale-up':   { down: 'scale(0.88)',       up: 'scale(0.88)' },
};

const _selector = [
  '.reveal-fade-up',
  '.reveal-fade-down',
  '.reveal-fade-left',
  '.reveal-fade-right',
  '.reveal-zoom-in',
  '.reveal-scale-up',
  '.reveal-fade-in',
].join(', ');

// --- Scroll Reveal (one-way: visible stays visible) ---
export function initScrollReveal() {
  const els = document.querySelectorAll(_selector);
  if (!els.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }

  initScrollDirectionTracker();

  const threshold = isMobile ? 0.1 : 0.05;
  const rootMargin = isMobile ? '0px 0px -40px 0px' : '0px 0px -20px 0px';

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;

      // Apply direction-aware starting position for entrance
      const revealClass = Array.from(el.classList)
        .find(c => _dirTransforms[c]);
      if (revealClass) {
        const t = _dirTransforms[revealClass][_scrollDirection];
        el.style.transition = 'none';
        el.style.transform = t;
        void el.offsetWidth;
        el.style.transition = '';
      }

      const delay = el.dataset.delay ? parseFloat(el.dataset.delay) : 0;
      if (delay) {
        setTimeout(() => el.classList.add('visible'), delay * 1000);
      } else {
        el.classList.add('visible');
      }

      // Stop observing after reveal (one-way, no re-trigger)
      observer.unobserve(el);
    });
  }, { threshold, rootMargin });

  // Observe all elements (don't pre-mark above-fold to avoid flash
  // when direction-aware transforms are applied)
  els.forEach(el => observer.observe(el));
}

// --- Staggered Children ---
export function initStaggerReveal() {
  document.querySelectorAll('.stagger-children').forEach(parent => {
    Array.from(parent.children).forEach((child, i) => {
      child.style.setProperty('--stagger-index', i);
    });
  });
}

// --- Scroll Progress Bar ---
export function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;

  let ticking = false;
  const update = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (docHeight > 0 ? (scrollTop / docHeight) * 100 : 0) + '%';
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
}

// --- Scroll-to-Top Button ---
export function initScrollToTop() {
  const btn = document.getElementById('scroll-to-top');
  if (!btn) return;

  let ticking = false;
  const check = () => {
    btn.classList.toggle('visible', window.scrollY > 400);
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(check); ticking = true; }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// --- Sticky Navbar ---
export function initStickyNavbar() {
  const header = document.querySelector('header');
  if (!header) return;

  // Initialize with current scroll position so first comparison is correct
  let lastScroll = window.scrollY;
  let ticking = false;

  // Immediately show navbar at current position
  header.style.transform = '';
  header.style.opacity = '';

  const handleScroll = () => {
    const currentScroll = window.scrollY;
    const scrollingDown = currentScroll > lastScroll;

    if (currentScroll > 80 && scrollingDown) {
      header.style.transform = 'translateY(-100%)';
      header.style.opacity = '0';
    } else {
      header.style.transform = 'translateY(0)';
      header.style.opacity = '1';
    }
    lastScroll = currentScroll;
    ticking = false;
  };

  // Set transition once via CSS class instead of inline
  header.style.transition = 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease';

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(handleScroll); ticking = true; }
  }, { passive: true });

  // Also clear inline styles when at top of page (handles page refresh at scrolled position)
  if (window.scrollY <= 80) {
    header.style.transform = 'translateY(0)';
    header.style.opacity = '1';
  }
}

// --- Parallax (non-touch devices only) ---
export function initParallax() {
  if (isTouchDevice) return;
  const els = document.querySelectorAll('.parallax-slow, .parallax-medium, .parallax-fast');
  if (!els.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;
  const update = () => {
    const scrollY = window.scrollY;
    els.forEach(el => {
      const speed = el.classList.contains('parallax-slow') ? 0.05
        : el.classList.contains('parallax-fast') ? 0.15 : 0.1;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.style.transform = `translateY(${(rect.top - window.innerHeight / 2) * speed}px)`;
      }
    });
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
}

// --- Button Ripple Effect (non-touch only) ---
export function initRippleEffects() {
  if (isTouchDevice) return;
  document.querySelectorAll('.btn-ripple').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'ripple-effect';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      this.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove());
    });
  });
}

// --- Page Transition (non-touch only) ---
export function initPageTransitions() {
  if (isTouchDevice) return;
  const overlay = document.getElementById('page-transition');
  if (!overlay) return;

  document.querySelectorAll(
    'a:not([target="_blank"]):not([href^="#"]):not([href^="javascript"])'
  ).forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('http') || href.startsWith('//') || link.getAttribute('download') !== null) return;
      e.preventDefault();
      overlay.classList.add('active');
      setTimeout(() => { window.location.href = href; }, 250);
    });
  });

  window.addEventListener('pageshow', () => overlay.classList.remove('active'));
}

// --- Form Animations (simplified on mobile) ---
export function initFormAnimations() {
  document.querySelectorAll('input, textarea, select').forEach(el => {
    el.addEventListener('focus', function () {
      if (!isMobile) this.style.transform = 'translateY(-1px)';
    });
    el.addEventListener('blur', function () {
      if (!isMobile) this.style.transform = 'translateY(0)';
      if (this.hasAttribute('required') && !this.value.trim()) {
        this.classList.add('field-error');
        setTimeout(() => this.classList.remove('field-error'), 400);
      }
    });
  });
}
