/* 
  THALIS Tablewares - Global JavaScript Actions
  WordPress note: this file maps cleanly to theme.js / enqueue in functions.php
*/

document.addEventListener('DOMContentLoaded', () => {
  highlightActiveNavLink();
  initContactForm();
  initHeaderScroll();
  initScrollReveal();
  initTestimonialsSlider();
});

/**
 * Applies 'active' class to header navigation based on current filename.
 * Product detail pages keep "Products" active; blog articles keep "Blog" active.
 */
function highlightActiveNavLink() {
  const currentPath = window.location.pathname;
  const filename = currentPath.substring(currentPath.lastIndexOf('/') + 1) || 'index.html';

  const navLinks = document.querySelectorAll('.custom-nav .nav-link');
  let matched = false;

  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (href === filename || (filename === '' && href === 'index.html')) {
      link.classList.add('active');
      matched = true;
    } else {
      link.classList.remove('active');
    }
  });

  if (!matched && filename.startsWith('product-')) {
    navLinks.forEach((link) => {
      if (link.getAttribute('href') === 'products.html') {
        link.classList.add('active');
      }
    });
  }

  if (!matched && filename.startsWith('blog-')) {
    navLinks.forEach((link) => {
      if (link.getAttribute('href') === 'blog.html') {
        link.classList.add('active');
      }
    });
  }
}

/**
 * Sticky header elevation on scroll.
 */
function initHeaderScroll() {
  const header = document.querySelector('.custom-header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/**
 * Subtle reveal-on-scroll for marked sections.
 */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal-on-scroll');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

/**
 * Contact enquiry form: validation + success state.
 * WordPress: replace showFormSuccess with wp_mail / Formspree / CF7 hook.
 */
function initContactForm() {
  const contactForm = document.querySelector('.contact-form');
  if (!contactForm) return;

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const inputs = contactForm.querySelectorAll('input, select, textarea');
    inputs.forEach((input) => {
      input.style.borderBottomColor = '';
      if (input.tagName === 'TEXTAREA') input.style.borderColor = '';
    });

    let isValid = true;
    const name = contactForm.querySelector('#full-name') || contactForm.querySelector('input[name="full_name"]');
    const email = contactForm.querySelector('#email') || contactForm.querySelector('input[type="email"]');
    const phone = contactForm.querySelector('#phone') || contactForm.querySelector('input[type="tel"]');

    if (name && !name.value.trim()) {
      highlightError(name);
      isValid = false;
    }

    const hasEmail = email && email.value.trim();
    const hasPhone = phone && phone.value.trim();

    if (!hasEmail && !hasPhone) {
      if (email) highlightError(email);
      if (phone) highlightError(phone);
      isValid = false;
    } else if (hasEmail && email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      highlightError(email);
      isValid = false;
    }

    if (!isValid) {
      showFormAlert(contactForm, 'Please provide your name and either a valid email or phone/WhatsApp number.');
      return;
    }

    clearFormAlert(contactForm);
    showFormSuccess(contactForm);
  });
}

function highlightError(element) {
  if (!element) return;
  element.focus();
  element.style.borderBottomColor = '#b00020';
  if (element.tagName === 'TEXTAREA') {
    element.style.borderColor = '#b00020';
  }
}

function showFormAlert(form, message) {
  clearFormAlert(form);
  const alert = document.createElement('div');
  alert.className = 'form-inline-alert animate-fade-in';
  alert.setAttribute('role', 'alert');
  alert.style.cssText = 'margin-bottom:18px;padding:14px 16px;background:#efe9d8;border-left:3px solid #b00020;font-size:14px;color:#26332c;';
  alert.textContent = message;
  form.insertBefore(alert, form.firstChild);
}

function clearFormAlert(form) {
  const existing = form.querySelector('.form-inline-alert');
  if (existing) existing.remove();
}

function showFormSuccess(form) {
  const formHeight = form.offsetHeight;

  form.style.minHeight = `${formHeight}px`;
  form.innerHTML = `
    <div class="d-flex flex-column align-items-center justify-content-center text-center p-5 animate-fade-in" style="min-height: ${Math.max(formHeight - 40, 280)}px;">
      <div class="mb-4" style="width: 64px; height: 64px; border-radius: 50%; background: #16261f; border: 2px solid #c6a355; display: flex; align-items: center; justify-content: center;">
        <span style="font-size: 28px; color: #c6a355;" aria-hidden="true">✓</span>
      </div>
      <h3 style="font-family: 'Cormorant Garamond', serif; font-size: 32px; color: #16261f; font-weight: 600; margin-bottom: 12px;">Enquiry Received</h3>
      <p style="font-size: 15.5px; color: #6b7268; max-width: 380px; margin-bottom: 28px;">
        Thank you for reaching out to THALIS Tablewares. Ashokan Kannan or our sales team will contact you shortly with custom pricing and sample options.
      </p>
      <button type="button" class="btn-premium btn-premium-primary" id="btn-send-another">Send Another Message</button>
    </div>
  `;

  const reloadBtn = form.querySelector('#btn-send-another');
  if (reloadBtn) {
    reloadBtn.addEventListener('click', () => window.location.reload());
  }
}

/**
 * Premium testimonials slider — prev/next, dots, autoplay, pause on hover.
 */
function initTestimonialsSlider() {
  const root = document.getElementById('testimonials-slider');
  if (!root) return;

  const slides = Array.from(root.querySelectorAll('.testimonial-slide'));
  const dots = Array.from(document.querySelectorAll('#testimonial-dots .testimonial-dot'));
  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');
  const section = document.getElementById('testimonial');
  let current = 0;
  let timer = null;
  const AUTO_MS = 6500;

  function goTo(index) {
    current = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle('is-active', active);
      if (active) {
        slide.removeAttribute('hidden');
      } else {
        slide.setAttribute('hidden', '');
      }
    });

    dots.forEach((dot, i) => {
      const active = i === current;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function next() {
    goTo(current + 1);
  }

  function prev() {
    goTo(current - 1);
  }

  function startAutoplay() {
    stopAutoplay();
    timer = window.setInterval(next, AUTO_MS);
  }

  function stopAutoplay() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); startAutoplay(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { next(); startAutoplay(); });

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      goTo(Number(dot.dataset.index) || 0);
      startAutoplay();
    });
  });

  if (section) {
    section.addEventListener('mouseenter', stopAutoplay);
    section.addEventListener('mouseleave', startAutoplay);
    section.addEventListener('focusin', stopAutoplay);
    section.addEventListener('focusout', (e) => {
      if (!section.contains(e.relatedTarget)) startAutoplay();
    });
  }

  goTo(0);
  startAutoplay();
}
