/**
 * Urban Bites — Vanilla JavaScript Interactions
 * Handles mobile menu drawer, active section tracking, menu filtering,
 * scroll-reveal animations, image error fallbacks, and form validation.
 */

document.addEventListener('DOMContentLoaded', () => {
  initFooterYear();
  initMobileMenu();
  initSmoothScrollAndActiveNav();
  initMenuFilters();
  initScrollReveal();
  initImageFallbacks();
  initContactForm();
  initDemoSocialLinks();
});

/**
 * Keep copyright year current.
 */
function initFooterYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/**
 * Responsive mobile navigation drawer with keyboard & outside-click support.
 */
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  if (!toggleBtn || !drawer) return;

  const setMenuOpen = (isOpen) => {
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    toggleBtn.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
    drawer.hidden = !isOpen;
  };

  toggleBtn.addEventListener('click', () => {
    const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isExpanded);
  });

  // Close drawer when any link inside is clicked
  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  // Close drawer on Escape key
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !drawer.hidden) {
      setMenuOpen(false);
      toggleBtn.focus();
    }
  });

  // Close drawer if viewport expands past mobile breakpoint
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && !drawer.hidden) {
      setMenuOpen(false);
    }
  });
}

/**
 * Smooth scrolling for anchor links and active-section highlighting on scroll.
 */
function initSmoothScrollAndActiveNav() {
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const sections = ['home', 'about', 'menu', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActiveNav = (activeId) => {
    navLinks.forEach((link) => {
      const target = link.getAttribute('data-nav');
      link.classList.toggle('active', target === activeId);
    });
  };

  // Smooth scroll with sticky header offset
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const targetEl = document.querySelector(href);
      if (!targetEl) return;

      event.preventDefault();
      const header = document.getElementById('site-header');
      const headerOffset = header ? header.offsetHeight + 8 : 76;
      const elementTop = targetEl.getBoundingClientRect().top + window.scrollY;
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

      window.scrollTo({
        top: Math.max(0, elementTop - headerOffset),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  });

  if (!('IntersectionObserver' in window) || sections.length === 0) return;

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveNav(entry.target.id);
        }
      });
    },
    {
      rootMargin: '-35% 0px -55% 0px',
      threshold: 0,
    }
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

/**
 * Interactive category filtering for the 6 Popular Menu items.
 */
function initMenuFilters() {
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const menuCards = Array.from(document.querySelectorAll('#menu-grid .menu-card'));
  if (filterButtons.length === 0 || menuCards.length === 0) return;

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const category = button.getAttribute('data-filter') || 'all';

      filterButtons.forEach((btn) => {
        const isSelected = btn === button;
        btn.classList.toggle('active', isSelected);
        btn.setAttribute('aria-selected', String(isSelected));
      });

      menuCards.forEach((card) => {
        const cardCategory = card.getAttribute('data-category');
        const shouldShow = category === 'all' || cardCategory === category;
        card.classList.toggle('is-hidden', !shouldShow);
        if (shouldShow) {
          card.classList.add('is-visible');
        }
      });
    });
  });
}

/**
 * Subtle intersection-based fade-up reveal for sections and cards.
 */
function initScrollReveal() {
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if (revealItems.length === 0) return;

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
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

  revealItems.forEach((el) => revealObserver.observe(el));
}

/**
 * Hide broken <img> elements cleanly so styled CSS fallback containers display.
 */
function initImageFallbacks() {
  document.querySelectorAll('img.media-img').forEach((img) => {
    img.addEventListener('error', () => {
      img.style.display = 'none';
    });
  });
}

/**
 * Contact Form Frontend Validation & Demo Confirmation State.
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const successBox = document.getElementById('form-success');
  const successSummary = document.getElementById('success-summary');
  const resetBtn = document.getElementById('reset-form-btn');
  if (!form || !successBox || !successSummary) return;

  const fields = {
    fullName: {
      input: document.getElementById('full-name'),
      error: document.getElementById('error-full-name'),
      validate(value) {
        const trimmed = value.trim();
        if (!trimmed) return 'Please enter your full name.';
        if (trimmed.length < 2) return 'Name must be at least 2 characters.';
        return '';
      },
    },
    email: {
      input: document.getElementById('email'),
      error: document.getElementById('error-email'),
      validate(value) {
        const trimmed = value.trim();
        if (!trimmed) return 'Please enter your email address.';
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailPattern.test(trimmed)) {
          return 'Please enter a valid email address (e.g. alex@example.com).';
        }
        return '';
      },
    },
    phone: {
      input: document.getElementById('phone'),
      error: document.getElementById('error-phone'),
      validate(value) {
        const trimmed = value.trim();
        if (!trimmed) return '';
        const phonePattern = /^[+]?[\d\s().-]{7,20}$/;
        if (!phonePattern.test(trimmed)) {
          return 'Enter a valid phone number or leave this field blank.';
        }
        return '';
      },
    },
    topic: {
      input: document.getElementById('topic'),
      error: document.getElementById('error-topic'),
      validate(value) {
        if (!value) return 'Please select an inquiry topic.';
        return '';
      },
    },
    message: {
      input: document.getElementById('message'),
      error: document.getElementById('error-message'),
      validate(value) {
        const trimmed = value.trim();
        if (!trimmed) return 'Please include a short message.';
        if (trimmed.length < 10) {
          return 'Message must be at least 10 characters long.';
        }
        return '';
      },
    },
  };

  const validateField = (fieldKey) => {
    const field = fields[fieldKey];
    if (!field || !field.input || !field.error) return true;

    const message = field.validate(field.input.value);
    field.error.textContent = message;
    field.input.setAttribute('aria-invalid', message ? 'true' : 'false');
    return !message;
  };

  // Validate individual fields on blur and clear errors while typing
  Object.keys(fields).forEach((key) => {
    const field = fields[key];
    if (!field.input) return;

    field.input.addEventListener('blur', () => validateField(key));
    field.input.addEventListener('input', () => {
      if (field.input.getAttribute('aria-invalid') === 'true') {
        validateField(key);
      }
    });
    field.input.addEventListener('change', () => {
      if (field.input.getAttribute('aria-invalid') === 'true') {
        validateField(key);
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    successBox.hidden = true;

    const keys = Object.keys(fields);
    let firstInvalidInput = null;
    let isFormValid = true;

    keys.forEach((key) => {
      const valid = validateField(key);
      if (!valid) {
        isFormValid = false;
        if (!firstInvalidInput && fields[key].input) {
          firstInvalidInput = fields[key].input;
        }
      }
    });

    if (!isFormValid) {
      if (firstInvalidInput) firstInvalidInput.focus();
      return;
    }

    const senderName = fields.fullName.input.value.trim();
    const senderTopic = fields.topic.input.value;

    successSummary.textContent = `Thank you, ${senderName}. Your "${senderTopic}" inquiry passed frontend validation in this demo preview.`;
    successBox.hidden = false;
    form.reset();

    keys.forEach((key) => {
      if (fields[key].input) {
        fields[key].input.setAttribute('aria-invalid', 'false');
      }
      if (fields[key].error) {
        fields[key].error.textContent = '';
      }
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      successBox.hidden = true;
      if (fields.fullName.input) {
        fields.fullName.input.focus();
      }
    });
  }
}

/**
 * Provide clear demo notice when footer social links are clicked.
 */
function initDemoSocialLinks() {
  const toast = document.getElementById('social-toast');
  const socialLinks = document.querySelectorAll('.social-link[data-social]');
  if (!toast || socialLinks.length === 0) return;

  let toastTimer = null;

  socialLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const platform = link.getAttribute('data-social') || 'Social';
      toast.textContent = `${platform} link is a demo placeholder for Urban Bites.`;

      if (toastTimer) {
        clearTimeout(toastTimer);
      }
      toastTimer = setTimeout(() => {
        toast.textContent = '';
      }, 4000);
    });
  });
}
