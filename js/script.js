/**
 * Ibrahem Nader — Data Analyst Portfolio Website
 * Script: Vanilla JavaScript
 * Features: Theme management (Dark/Light), Mobile menu, Active nav tracking, 
 *           Scroll animations, Clipboard copy utility.
 */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileNav();
  initActiveNav();
  initScrollReveal();
  initCopyEmail();
  initAvatarModeToggle();
});

/* --------------------------------------------------------------------------
   1. Theme Management (Dark Mode Default + Light Mode Toggle)
   -------------------------------------------------------------------------- */
function initTheme() {
  const themeToggleBtn = document.getElementById('theme-toggle');
  const root = document.documentElement;

  // Retrieve stored theme preference or default to 'dark'
  const savedTheme = localStorage.getItem('portfolio-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  // Default to dark as requested in specification
  let currentTheme = savedTheme ? savedTheme : (prefersDark ? 'dark' : 'dark');
  applyTheme(currentTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const activeTheme = root.getAttribute('data-theme') || 'dark';
      const newTheme = activeTheme === 'dark' ? 'light' : 'dark';
      applyTheme(newTheme);
      localStorage.setItem('portfolio-theme', newTheme);
    });
  }

  // Listen for OS system theme changes if user hasn't manually overridden
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('portfolio-theme')) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  });

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggleBtn) {
      if (theme === 'dark') {
        themeToggleBtn.setAttribute('aria-label', 'Switch to Light Theme');
        themeToggleBtn.setAttribute('title', 'Switch to Light Theme');
      } else {
        themeToggleBtn.setAttribute('aria-label', 'Switch to Dark Theme');
        themeToggleBtn.setAttribute('title', 'Switch to Dark Theme');
      }
    }
  }
}

/* --------------------------------------------------------------------------
   2. Mobile Navigation Menu
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!menuToggle || !navMenu) return;

  function toggleMenu(forceClose = false) {
    const isOpen = forceClose ? false : !navMenu.classList.contains('open');
    navMenu.classList.toggle('open', isOpen);
    menuToggle.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', isOpen ? 'Close Navigation Menu' : 'Open Navigation Menu');
  }

  menuToggle.addEventListener('click', () => toggleMenu());

  // Close menu when clicking any nav link
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('open')) {
        toggleMenu(true);
      }
    });
  });

  // Close menu on click outside
  document.addEventListener('click', (event) => {
    if (
      navMenu.classList.contains('open') &&
      !navMenu.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      toggleMenu(true);
    }
  });

  // Close menu on escape key
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navMenu.classList.contains('open')) {
      toggleMenu(true);
      menuToggle.focus();
    }
  });

  // Auto-close menu if resized to desktop breakpoint
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && navMenu.classList.contains('open')) {
      toggleMenu(true);
    }
  });
}

/* --------------------------------------------------------------------------
   3. Active Section Link Tracking (IntersectionObserver)
   -------------------------------------------------------------------------- */
function initActiveNav() {
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  if (!sections.length || !navLinks.length) return;

  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -65% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const currentId = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          if (link.getAttribute('href') === `#${currentId}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach((section) => observer.observe(section));
}

/* --------------------------------------------------------------------------
   4. Scroll Reveal Animations
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  // Check if user prefers reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const revealTargets = document.querySelectorAll(
    '.about-main-card, .feature-item-card, .primary-skill, .secondary-skill-card, .education-timeline-card, .project-card, .learning-card, .objective-card, .interest-card, .contact-card'
  );

  revealTargets.forEach((el) => {
    el.classList.add('reveal-on-scroll');
  });

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      root: null,
      rootMargin: '0px 0px -50px 0px',
      threshold: 0.08
    }
  );

  revealTargets.forEach((el) => revealObserver.observe(el));
}

/* --------------------------------------------------------------------------
   5. Copy Email Utility & Toast Notification
   -------------------------------------------------------------------------- */
function initCopyEmail() {
  const copyBtn = document.getElementById('copy-email-btn');
  const toast = document.getElementById('toast-notification');
  const toastMessage = document.getElementById('toast-message');
  let toastTimeout = null;

  if (!copyBtn || !toast) return;

  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.getAttribute('data-email') || '0ibrahemnader1@gmail.com';

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        // Fallback for non-https or restricted contexts
        const tempInput = document.createElement('textarea');
        tempInput.value = email;
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.focus();
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }

      showToast(`Copied ${email} to clipboard!`);
    } catch (err) {
      showToast('Email: 0ibrahemnader1@gmail.com');
    }
  });

  function showToast(message) {
    if (toastMessage) {
      toastMessage.textContent = message;
    }

    toast.classList.add('show');
    toast.setAttribute('aria-hidden', 'false');

    if (toastTimeout) {
      clearTimeout(toastTimeout);
    }

    toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
      toast.setAttribute('aria-hidden', 'true');
    }, 3200);
  }
}

/* --------------------------------------------------------------------------
   6. Avatar Mode Toggle (3D Animated Avatar <-> Real Executive Photo)
   -------------------------------------------------------------------------- */
function initAvatarModeToggle() {
  const toggleChips = document.querySelectorAll('.avatar-toggle-chip');
  const avatarTargets = document.querySelectorAll('.user-avatar-target');
  const liveLabels = document.querySelectorAll('.avatar-live-indicator .live-label');

  if (!toggleChips.length || !avatarTargets.length) return;

  // Retrieve saved preference or default to 'animated'
  const savedMode = localStorage.getItem('portfolio-avatar-mode') || 'animated';
  applyAvatarMode(savedMode);

  toggleChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const targetMode = chip.getAttribute('data-target-mode') || 'animated';
      applyAvatarMode(targetMode);
      localStorage.setItem('portfolio-avatar-mode', targetMode);
    });
  });

  function applyAvatarMode(mode) {
    // 1. Update active styling across all toggle buttons
    toggleChips.forEach((chip) => {
      const chipMode = chip.getAttribute('data-target-mode');
      if (chipMode === mode) {
        chip.classList.add('active');
        chip.setAttribute('aria-pressed', 'true');
      } else {
        chip.classList.remove('active');
        chip.setAttribute('aria-pressed', 'false');
      }
    });

    // 2. Smoothly switch image sources across all avatar instances
    avatarTargets.forEach((img) => {
      const animatedSrc = img.getAttribute('data-src-animated') || 'assets/img/ibrahem-animated.jpg';
      const realSrc = img.getAttribute('data-src-real') || 'assets/img/ibrahem-nader.jpg';
      const targetSrc = mode === 'real' ? realSrc : animatedSrc;

      if (img.getAttribute('src') !== targetSrc) {
        img.style.opacity = '0.35';
        img.style.transform = 'scale(0.92)';
        
        setTimeout(() => {
          img.setAttribute('src', targetSrc);
          img.style.opacity = '1';
          img.style.transform = 'scale(1)';
        }, 140);
      }
    });

    // 3. Update active live label tag
    liveLabels.forEach((label) => {
      label.textContent = mode === 'real' ? 'Real Photo' : '3D Avatar';
    });
  }
}

