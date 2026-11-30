/* ============================================================
   SivaKumar S — Personal Portfolio
   script.js  |  Complete JavaScript
   ============================================================ */

'use strict';

/* ============================================================
   EMAILJS CONFIGURATION
   -----------------------------------------------------------
   STEP 1: Go to https://www.emailjs.com and sign up for free.
   STEP 2: Create a new Email Service (Gmail recommended).
           Copy the Service ID and paste below.
   STEP 3: Create an Email Template. Use these variables:
           {{user_name}}, {{user_email}}, {{subject}}, {{message}}
           Copy the Template ID and paste below.
   STEP 4: Go to Account > API Keys and copy your Public Key.
           Paste it below.
   STEP 5: Save this file. Your contact form is now live!
   ============================================================ */

const EMAILJS_CONFIG = {
  publicKey:  'YOUR_EMAILJS_PUBLIC_KEY',   // Replace with your EmailJS Public Key
  serviceId:  'YOUR_SERVICE_ID',           // Replace with your EmailJS Service ID
  templateId: 'YOUR_TEMPLATE_ID',         // Replace with your EmailJS Template ID
  configured: false,  // Set to TRUE after adding real keys above
};

/* ============================================================
   DOM READY
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initCursor();
  initNavbar();
  initTypingAnimation();
  initParticles();
  initScrollReveal();
  initSkillBars();
  initContactForm();
  initBackToTop();
  initActiveNav();
  initSmoothScroll();

  // Init EmailJS if configured
  if (EMAILJS_CONFIG.configured) {
    emailjs.init(EMAILJS_CONFIG.publicKey);
  }
});

/* ============================================================
   PRELOADER
   ============================================================ */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  // Hide after fill animation (1.8s) + small buffer
  setTimeout(() => {
    preloader.classList.add('hidden');
    // Remove from DOM after transition
    setTimeout(() => preloader.remove(), 700);
  }, 2200);
}

/* ============================================================
   CUSTOM CURSOR
   ============================================================ */
function initCursor() {
  const dot     = document.getElementById('cursorDot');
  const outline = document.getElementById('cursorOutline');
  if (!dot || !outline) return;

  // Only on non-touch devices
  if (window.matchMedia('(hover: none)').matches) return;

  let mouseX = 0, mouseY = 0;
  let outlineX = 0, outlineY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  });

  // Smooth outline follow
  function animateOutline() {
    outlineX += (mouseX - outlineX) * 0.12;
    outlineY += (mouseY - outlineY) * 0.12;
    outline.style.left = outlineX + 'px';
    outline.style.top  = outlineY + 'px';
    requestAnimationFrame(animateOutline);
  }
  animateOutline();

  // Hover effect on interactive elements
  const hoverEls = document.querySelectorAll('a, button, .skill-card, .service-card, .project-card');
  hoverEls.forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => {
    dot.style.opacity     = '0';
    outline.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    dot.style.opacity     = '1';
    outline.style.opacity = '1';
  });
}

/* ============================================================
   NAVBAR
   ============================================================ */
function initNavbar() {
  const header    = document.getElementById('header');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const overlay   = createNavOverlay();

  if (!header) return;

  // Scroll: add .scrolled class
  const handleScroll = throttle(() => {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, 100);
  window.addEventListener('scroll', handleScroll, { passive: true });

  // Hamburger toggle
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('active');
      navLinks.classList.toggle('open', isOpen);
      overlay.classList.toggle('visible', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on nav link click
    navLinks.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', closeNav);
    });

    // Close on overlay click
    overlay.addEventListener('click', closeNav);
  }

  function closeNav() {
    hamburger && hamburger.classList.remove('active');
    navLinks && navLinks.classList.remove('open');
    overlay.classList.remove('visible');
    document.body.style.overflow = '';
  }

  function createNavOverlay() {
    const el = document.createElement('div');
    el.style.cssText = `
      position: fixed; inset: 0; background: rgba(0,0,0,0.6);
      z-index: 999; opacity: 0; visibility: hidden;
      transition: opacity 0.3s ease, visibility 0.3s ease;
    `;
    el.classList.add('nav-overlay');
    // Add visible state via CSS
    const style = document.createElement('style');
    style.textContent = '.nav-overlay.visible { opacity: 1 !important; visibility: visible !important; }';
    document.head.appendChild(style);
    document.body.appendChild(el);
    return el;
  }
}

/* ============================================================
   ACTIVE NAV HIGHLIGHT (Intersection Observer)
   ============================================================ */
function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  }, {
    root: null,
    rootMargin: '-45% 0px -45% 0px',
    threshold: 0,
  });

  sections.forEach(sec => observer.observe(sec));
}

/* ============================================================
   TYPING ANIMATION
   ============================================================ */
function initTypingAnimation() {
  const typingEl = document.getElementById('typingText');
  if (!typingEl) return;

  const phrases = [
    'Modern Websites',
    'Web Applications',
    'Creative UI/UX',
    'Software Solutions',
    'Digital Experiences',
  ];

  let phraseIndex = 0;
  let charIndex   = 0;
  let isDeleting  = false;
  let isPaused    = false;

  function type() {
    if (isPaused) return;

    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      typingEl.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;
    } else {
      typingEl.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;
    }

    let speed = isDeleting ? 60 : 100;

    if (!isDeleting && charIndex === currentPhrase.length) {
      // Full phrase typed — pause, then delete
      isPaused = true;
      setTimeout(() => {
        isPaused = false;
        isDeleting = true;
      }, 2000);
    } else if (isDeleting && charIndex === 0) {
      // Phrase deleted — move to next
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      speed = 300;
    }

    setTimeout(type, speed);
  }

  // Start after a short delay so page loads first
  setTimeout(type, 1200);
}

/* ============================================================
   PARTICLES (Hero Background)
   ============================================================ */
function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;

  const COUNT = 30;

  for (let i = 0; i < COUNT; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';

    const size     = Math.random() * 4 + 1;
    const x        = Math.random() * 100;
    const duration = Math.random() * 15 + 10;
    const delay    = Math.random() * 15;

    particle.style.cssText = `
      width:  ${size}px;
      height: ${size}px;
      left:   ${x}%;
      bottom: -${size}px;
      animation-duration:  ${duration}s;
      animation-delay:     ${delay}s;
      opacity: 0;
    `;

    container.appendChild(particle);
  }
}

/* ============================================================
   SCROLL REVEAL (IntersectionObserver)
   ============================================================ */
function initScrollReveal() {
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (!revealEls.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay || '0', 10);
        setTimeout(() => {
          entry.target.classList.add('revealed');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -60px 0px',
  });

  revealEls.forEach(el => observer.observe(el));
}

/* ============================================================
   SKILL BARS ANIMATION
   ============================================================ */
function initSkillBars() {
  const skillBars = document.querySelectorAll('.skill-fill');
  const skillPercents = document.querySelectorAll('.skill-percent');
  if (!skillBars.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar     = entry.target;
        const width   = bar.dataset.width || '0';
        const percent = bar.closest('.skill-card')
                           ?.querySelector('.skill-percent');

        // Animate bar width
        setTimeout(() => {
          bar.style.width = width + '%';
        }, 200);

        // Animate counter
        if (percent) {
          animateCounter(percent, 0, parseInt(width, 10), 1200);
        }

        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.4 });

  skillBars.forEach(bar => observer.observe(bar));
}

function animateCounter(el, from, to, duration) {
  const start = performance.now();
  function step(ts) {
    const progress = Math.min((ts - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    el.textContent = Math.round(from + (to - from) * ease) + '%';
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/* ============================================================
   CONTACT FORM — WITH EMAILJS
   ============================================================ */
function initContactForm() {
  const form      = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const statusEl  = document.getElementById('formStatus');
  if (!form) return;

  let isSubmitting = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    // Clear previous errors
    clearErrors();

    // Gather values
    const name    = form.user_name.value.trim();
    const email   = form.user_email.value.trim();
    const subject = form.subject.value.trim();
    const message = form.message.value.trim();

    // Validate
    let valid = true;
    if (!name) {
      showError('nameError', 'Please enter your full name.');
      valid = false;
    }
    if (!email) {
      showError('emailError', 'Please enter your email address.');
      valid = false;
    } else if (!isValidEmail(email)) {
      showError('emailError', 'Please enter a valid email address.');
      valid = false;
    }
    if (!subject) {
      showError('subjectError', 'Please enter a subject.');
      valid = false;
    }
    if (!message) {
      showError('messageError', 'Please enter your message.');
      valid = false;
    } else if (message.length < 10) {
      showError('messageError', 'Message must be at least 10 characters.');
      valid = false;
    }

    if (!valid) return;

    // Check if EmailJS is configured
    if (!EMAILJS_CONFIG.configured) {
      showStatus(
        '⚙️ Contact form not yet activated. Please configure EmailJS keys in script.js to enable email sending. ' +
        'See the Setup Guide for instructions.',
        'error'
      );
      return;
    }

    // Start loading
    isSubmitting = true;
    setLoading(true);
    hideStatus();

    try {
      await emailjs.sendForm(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        form
      );

      showStatus(
        '✅ Message sent successfully! I\'ll get back to you as soon as possible. Thank you!',
        'success'
      );
      form.reset();

    } catch (err) {
      console.error('EmailJS Error:', err);
      showStatus(
        '❌ Failed to send message. Please try again or email me directly at sivakumar130207@gmail.com',
        'error'
      );
    } finally {
      isSubmitting = false;
      setLoading(false);
    }
  });

  // Real-time input validation on blur
  form.user_name.addEventListener('blur', () => {
    if (!form.user_name.value.trim()) showError('nameError', 'Name is required.');
    else clearError('nameError');
  });
  form.user_email.addEventListener('blur', () => {
    const v = form.user_email.value.trim();
    if (!v) showError('emailError', 'Email is required.');
    else if (!isValidEmail(v)) showError('emailError', 'Enter a valid email.');
    else clearError('emailError');
  });
  form.subject.addEventListener('blur', () => {
    if (!form.subject.value.trim()) showError('subjectError', 'Subject is required.');
    else clearError('subjectError');
  });
  form.message.addEventListener('blur', () => {
    const v = form.message.value.trim();
    if (!v) showError('messageError', 'Message is required.');
    else if (v.length < 10) showError('messageError', 'At least 10 characters needed.');
    else clearError('messageError');
  });

  /* --- Helpers --- */
  function showError(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  }
  function clearError(id) {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  }
  function clearErrors() {
    ['nameError','emailError','subjectError','messageError'].forEach(clearError);
  }
  function showStatus(msg, type) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.className   = 'form-status ' + type;
    statusEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  function hideStatus() {
    if (!statusEl) return;
    statusEl.className = 'form-status';
    statusEl.textContent = '';
  }
  function setLoading(on) {
    if (!submitBtn) return;
    if (on) {
      submitBtn.classList.add('loading');
      submitBtn.disabled = true;
    } else {
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
    }
  }
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}

/* ============================================================
   BACK TO TOP
   ============================================================ */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  const toggleVisibility = throttle(() => {
    btn.classList.toggle('visible', window.scrollY > 500);
  }, 100);

  window.addEventListener('scroll', toggleVisibility, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ============================================================
   SMOOTH SCROLL (for internal anchors)
   ============================================================ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* ============================================================
   UTILITY FUNCTIONS
   ============================================================ */

/** Throttle: limits function call rate */
function throttle(fn, delay) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= delay) {
      last = now;
      fn.apply(this, args);
    }
  };
}

/* ============================================================
   TILT EFFECT on project/service cards (subtle)
   ============================================================ */
(function initTilt() {
  const cards = document.querySelectorAll('.project-card, .service-card, .skill-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      const tiltX  = dy * -6;
      const tiltY  = dx *  6;

      card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ============================================================
   GLOWING PINK CURSOR TRAIL (subtle)
   ============================================================ */
(function initTrail() {
  if (window.matchMedia('(hover: none)').matches) return;

  document.addEventListener('mousemove', (e) => {
    if (Math.random() > 0.4) return; // Only create trail occasionally

    const trail = document.createElement('div');
    trail.style.cssText = `
      position: fixed;
      left: ${e.clientX}px;
      top:  ${e.clientY}px;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgba(255,0,85,0.5);
      pointer-events: none;
      z-index: 9998;
      transform: translate(-50%, -50%);
      animation: trailFade 0.7s ease forwards;
    `;
    document.body.appendChild(trail);

    // Remove after animation
    setTimeout(() => trail.remove(), 700);
  });

  // Add keyframe style once
  const style = document.createElement('style');
  style.textContent = `
    @keyframes trailFade {
      from { opacity: 0.6; transform: translate(-50%, -50%) scale(1); }
      to   { opacity: 0;   transform: translate(-50%, -50%) scale(0); }
    }
  `;
  document.head.appendChild(style);
})();

/* ============================================================
   NAVBAR LINK HOVER SOUND (optional — silent by default)
   Active section detection scroll
   ============================================================ */

/* ============================================================
   CONSOLE BRANDING
   ============================================================ */
console.log(
  '%cSivaKumar S — Portfolio',
  'color: #ff0055; font-size: 20px; font-weight: bold; font-family: Poppins, sans-serif;'
);
console.log(
  '%cComputer Science Engineering Student | Coimbatore, India',
  'color: #bdbdbd; font-size: 13px;'
);
console.log(
  '%c📧 sivakumar130207@gmail.com',
  'color: #ff3377; font-size: 12px;'
);
