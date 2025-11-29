// Main JavaScript

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Menu Toggle (CSS-driven for premium header)
  const mobileBtn = document.querySelector('.mobile-menu-btn');
  const nav = document.querySelector('#mobileNav') || document.querySelector('.nav');
  const headerEl = document.querySelector('.header');

  if (mobileBtn) {
    // Open/close mobile menu with accessible state updates
    mobileBtn.addEventListener('click', () => {
      if (!headerEl) return;
      const willOpen = !headerEl.classList.contains('nav-open');
      headerEl.classList.toggle('nav-open');
      mobileBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');

      if (nav) {
        nav.setAttribute('aria-hidden', willOpen ? 'false' : 'true');
        // when opening, move focus into the nav for keyboard users
        if (willOpen) {
          const firstFocusable = nav.querySelector('a, button, [tabindex]:not([tabindex="-1"])');
          if (firstFocusable) firstFocusable.focus();
        } else {
          // restore focus to the toggle button when closing
          mobileBtn.focus();
        }
      }
    });
  }

  // Header toggle (compact <-> expanded) + shrink-on-scroll
  const headerToggle = document.getElementById('headerToggle');
  const headerRoot = document.querySelector('.header');
  const headerCompactClass = 'header-compact';

  // Initialize state from localStorage if present
  const saved = localStorage.getItem('headerCompact');
  if (headerToggle && headerRoot) {
    const useCompact = saved === 'true';
    headerToggle.setAttribute('aria-pressed', useCompact ? 'true' : 'false');
    // show current mode clearly for screen readers and sighted users
    headerToggle.textContent = useCompact ? 'Compact' : 'Expanded';
    headerToggle.setAttribute('aria-label', useCompact ? 'Header is compact' : 'Header is expanded');
    if (!useCompact) headerRoot.classList.remove(headerCompactClass);
    else headerRoot.classList.add(headerCompactClass);

    headerToggle.addEventListener('click', () => {
      const isNowCompact = headerRoot.classList.toggle(headerCompactClass);
      headerToggle.setAttribute('aria-pressed', isNowCompact ? 'true' : 'false');
      headerToggle.textContent = isNowCompact ? 'Compact' : 'Expanded';
      headerToggle.setAttribute('aria-label', isNowCompact ? 'Header is compact' : 'Header is expanded');
      localStorage.setItem('headerCompact', isNowCompact ? 'true' : 'false');
      // give a smooth affordance animation
      headerRoot.animate([{ transform: 'translateY(-3px)' }, { transform: 'translateY(0)' }], { duration: 180, easing: 'ease-out' });
    });
  }

  // shrink on scroll: adapt to user scrolling, but only if not forced-compact
  let scrolled = false;
  function checkScroll() {
    const shouldShrink = window.scrollY > 60;
    if (!headerRoot) return;
    // only if header is not in forced compact mode
    const forcedCompact = headerRoot.classList.contains(headerCompactClass) && headerToggle && headerToggle.getAttribute('aria-pressed') === 'true' && localStorage.getItem('headerCompact') === 'true';
    if (forcedCompact) {
      headerRoot.classList.remove('header-shrink');
      return;
    }
    if (shouldShrink && !scrolled) { headerRoot.classList.add('header-shrink'); scrolled = true; }
    else if (!shouldShrink && scrolled) { headerRoot.classList.remove('header-shrink'); scrolled = false; }
  }

  window.addEventListener('scroll', checkScroll, { passive: true });
  // run once
  checkScroll();

  // Smooth Scroll for Anchor Links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        // Close mobile menu if open (use header state instead of style checks)
        if (window.innerWidth <= 768 && headerEl && headerEl.classList.contains('nav-open')) {
          headerEl.classList.remove('nav-open');
          if (nav) nav.setAttribute('aria-hidden', 'true');
          if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
          // return focus to the toggle
          if (mobileBtn) mobileBtn.focus();
        }

        targetElement.scrollIntoView({
          behavior: 'smooth'
        });
      }
    });
  });

  // Header Scroll Effect
  // Header Scroll Effect
  window.addEventListener('scroll', () => {
    if (!headerEl) return;
    if (window.scrollY > 50) {
      headerEl.classList.add('scrolled');
      headerEl.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
    } else {
      headerEl.classList.remove('scrolled');
      headerEl.style.boxShadow = 'none';
    }
  });

  // Keyboard handling: ESC closes any open mobile nav
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Esc') {
      // Close nav first if open
      if (headerEl && headerEl.classList.contains('nav-open')) {
        headerEl.classList.remove('nav-open');
        if (nav) nav.setAttribute('aria-hidden', 'true');
        if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
        if (mobileBtn) mobileBtn.focus();
        return;
      }

      // Close hall modal if open
      const hallModal = document.getElementById('hallModal');
      if (hallModal && hallModal.getAttribute('aria-hidden') === 'false') {
        closeHallModal();
      }
    }
  });

  // Scroll Animations using Intersection Observer
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15 // Trigger when 15% of the element is visible
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target); // Only animate once
      }
    });
  }, observerOptions);

  // Select elements to animate
  const animatedElements = document.querySelectorAll('.animate-on-scroll');
  animatedElements.forEach(el => observer.observe(el));

  // About thumbnails -> hero swap (small, accessible interaction)
  const aboutHeroImg = document.querySelector('.about-media .about-hero img');
  const thumbs = document.querySelectorAll('.about-thumbs .thumb');
  if (aboutHeroImg && thumbs && thumbs.length) {
    thumbs.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const img = btn.querySelector('img');
        if (img && img.src) {
          aboutHeroImg.src = img.src;
          // Visually indicate current thumbnail
          thumbs.forEach(t => t.classList.remove('active'));
          btn.classList.add('active');
        }
      });
      // make keyboard accessible
      btn.addEventListener('keyup', (e) => { if (e.key === 'Enter' || e.key === ' ') btn.click(); });
    });
  }

  // Hall quick view modal wiring
  const hallModal = document.getElementById('hallModal');
  const modalCloseBtns = hallModal ? hallModal.querySelectorAll('.modal-close') : [];
  let lastFocusedTrigger = null;

  function openHallModal(card) {
    if (!hallModal || !card) return;
    const name = card.dataset.name || 'Hall';
    const capacity = card.dataset.capacity || '—';
    const img = card.dataset.img || './assets/harsha.jpg';
    const desc = card.dataset.desc || '';

    const imgEl = hallModal.querySelector('.modal-media img');
    const titleEl = hallModal.querySelector('#hallModalTitle');
    const capEl = hallModal.querySelector('.modal-capacity-num');
    const descEl = hallModal.querySelector('.modal-desc');

    if (imgEl) imgEl.src = img;
    if (titleEl) titleEl.textContent = name;
    if (capEl) capEl.textContent = capacity;
    if (descEl) descEl.textContent = desc;

    hallModal.setAttribute('aria-hidden', 'false');
    // focus management
    const focusables = Array.from(hallModal.querySelectorAll('a, button, input, textarea, [tabindex]:not([tabindex="-1"])'));
    const firstFocusable = focusables[0];
    const lastFocusable = focusables[focusables.length - 1];
    if (firstFocusable) firstFocusable.focus();

    // simple focus trap
    function trap(e) {
      if (e.key !== 'Tab') return;
      if (e.shiftKey && document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable && lastFocusable.focus();
      } else if (!e.shiftKey && document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable && firstFocusable.focus();
      }
    }

    hallModal.__trap = trap;
    hallModal.addEventListener('keydown', trap);
  }

  function closeHallModal() {
    if (!hallModal) return;
    hallModal.setAttribute('aria-hidden', 'true');
    if (hallModal && hallModal.__trap) hallModal.removeEventListener('keydown', hallModal.__trap);
    if (lastFocusedTrigger) lastFocusedTrigger.focus();
  }

  // attach handlers to quick view buttons
  document.querySelectorAll('.quick-view').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.hall-card');
      if (!card) return;
      lastFocusedTrigger = btn;
      openHallModal(card);
    });
  });

  modalCloseBtns.forEach(b => b.addEventListener('click', () => closeHallModal()));
  if (hallModal) {
    hallModal.addEventListener('click', (e) => {
      if (e.target === hallModal) closeHallModal();
    });
  }

  // Gallery filtering + lightbox
  const filterBtns = document.querySelectorAll('.gallery-filters .filter');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('galleryLightbox');
  const lbStageImg = lightbox ? lightbox.querySelector('.lb-stage img') : null;
  const lbCaption = lightbox ? lightbox.querySelector('.lb-caption') : null;
  const lbClose = lightbox ? lightbox.querySelector('.lb-close') : null;
  const lbPrev = lightbox ? lightbox.querySelector('.lb-prev') : null;
  const lbNext = lightbox ? lightbox.querySelector('.lb-next') : null;

  function applyFilter(filter) {
    galleryItems.forEach(item => {
      const cat = item.dataset.category || '';
      if (filter === '*' || filter === cat) {
        item.classList.remove('hidden');
      } else {
        item.classList.add('hidden');
      }
    });
  }

  if (filterBtns && filterBtns.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        const filter = btn.dataset.filter || '*';
        applyFilter(filter);
      });
    });
  }

  // lightbox state
  let currentIndex = -1;
  const visibleItems = () => Array.from(document.querySelectorAll('.gallery-item:not(.hidden)'));

  function openLightbox(index) {
    const items = visibleItems();
    if (!items.length || index < 0 || index >= items.length) return;
    currentIndex = index;
    const item = items[currentIndex];
    const img = item.querySelector('img');
    if (lbStageImg) lbStageImg.src = img ? img.src : '';
    if (lbCaption) lbCaption.textContent = item.querySelector('.gallery-caption') ? item.querySelector('.gallery-caption').textContent : '';
    if (lightbox) {
      lightbox.setAttribute('aria-hidden', 'false');
      const focusables = Array.from(lightbox.querySelectorAll('button, a, [tabindex]:not([tabindex="-1"])'));
      const f = focusables[0];
      const l = focusables[focusables.length - 1];
      if (f) f.focus();
      // focus trap
      function trapLB(e) {
        if (e.key !== 'Tab') return;
        if (e.shiftKey && document.activeElement === f) { e.preventDefault(); l && l.focus(); }
        else if (!e.shiftKey && document.activeElement === l) { e.preventDefault(); f && f.focus(); }
      }
      lightbox.__trap = trapLB;
      lightbox.addEventListener('keydown', trapLB);
      // attach simple touch-swipe handling on stage
      const stage = lightbox.querySelector('.lb-stage');
      let touchStartX = 0;
      let touchEndX = 0;
      if (stage) {
        stage.addEventListener('touchstart', (ev) => { touchStartX = ev.changedTouches[0].screenX; });
        stage.addEventListener('touchend', (ev) => { touchEndX = ev.changedTouches[0].screenX; const delta = touchEndX - touchStartX; if (Math.abs(delta) > 40) { if (delta < 0) showNext(); else showPrev(); } });
      }
    }
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.setAttribute('aria-hidden', 'true');
    if (lightbox && lightbox.__trap) {
      lightbox.removeEventListener('keydown', lightbox.__trap);
      delete lightbox.__trap;
    }
    currentIndex = -1;
  }

  function showPrev() { const items = visibleItems(); if (!items.length) return; currentIndex = (currentIndex - 1 + items.length) % items.length; openLightbox(currentIndex); }
  function showNext() { const items = visibleItems(); if (!items.length) return; currentIndex = (currentIndex + 1) % items.length; openLightbox(currentIndex); }

  galleryItems.forEach((it, idx) => {
    it.addEventListener('click', (e) => {
      // compute index according to visibleItems list
      const items = visibleItems();
      const index = items.indexOf(it);
      openLightbox(index);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', (e) => { e.stopPropagation(); showPrev(); });
  if (lbNext) lbNext.addEventListener('click', (e) => { e.stopPropagation(); showNext(); });

  if (lightbox) {
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.getAttribute('aria-hidden') === 'true') return;
    if (e.key === 'ArrowLeft') showPrev();
    if (e.key === 'ArrowRight') showNext();
    if (e.key === 'Escape') closeLightbox();
  });

  // Contact form handling (client-side validation + simulated async submit)
  const contactForm = document.getElementById('contactForm');
  const contactNotice = document.getElementById('contactNotice');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      contactNotice.style.display = 'none';
      const formData = new FormData(contactForm);
      const name = formData.get('name')?.toString().trim() || '';
      const email = formData.get('email')?.toString().trim() || '';
      const phone = formData.get('phone')?.toString().trim() || '';
      const message = formData.get('message')?.toString().trim() || '';

      if (!name || !email || !phone || !message) {
        contactNotice.textContent = 'Please fill in required fields.';
        contactNotice.className = 'form-notice error';
        contactNotice.style.display = 'block';
        return;
      }

      contactNotice.textContent = 'Sending enquiry…';
      contactNotice.className = 'form-notice';
      contactNotice.style.display = 'block';

      // simulate async submit
      setTimeout(() => {
        contactNotice.textContent = 'Thanks—your enquiry has been sent. We will contact you shortly.';
        contactNotice.className = 'form-notice success';
        contactForm.reset();
      }, 900);
    });
  }

  // Button style toggle
  const buttonToggle = document.getElementById('buttonToggle');
  if (buttonToggle) {
    buttonToggle.addEventListener('click', () => {
      document.body.classList.toggle('modern-buttons');
      const isModern = document.body.classList.contains('modern-buttons');
      buttonToggle.textContent = isModern ? 'Old Buttons' : 'New Buttons';
    });
  }
});
