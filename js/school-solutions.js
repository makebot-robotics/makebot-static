'use strict';
/* =========================================
   MAKEBOT - SCHOOL SOLUTIONS PAGE
   Runs after Components.js has injected the header, footer and cart drawer.
   ========================================= */

document.addEventListener('componentsReady', () => {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── HEADER: scroll shadow, mobile menu, cart drawer ──
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => navbar.classList.toggle('scrolled', window.scrollY > 40), { passive: true });
  }
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.querySelector('i').className = open ? 'fa fa-times' : 'fa fa-bars';
    });
  }
  if (typeof Cart !== 'undefined') Cart.init();

  // ── HERO IMAGE SLIDER (add more <img class="ss-hero-slide"> to show more photos) ──
  const slider = document.querySelector('.ss-hero-slider');
  if (slider) {
    const slides = slider.querySelectorAll('.ss-hero-slide');
    const dotsWrap = slider.querySelector('.ss-hero-dots');
    let idx = 0;
    let timer;

    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'ss-hero-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', `Show photo ${i + 1}`);
      dot.addEventListener('click', () => { go(i); restart(); });
      dotsWrap.appendChild(dot);
    });
    const dots = dotsWrap.querySelectorAll('.ss-hero-dot');

    function go(n) {
      slides[idx].classList.remove('active');
      dots[idx].classList.remove('active');
      idx = (n + slides.length) % slides.length;
      slides[idx].classList.add('active');
      dots[idx].classList.add('active');
    }
    function start() { if (!reduceMotion && slides.length > 1) timer = setInterval(() => go(idx + 1), 4500); }
    function stop() { clearInterval(timer); }
    function restart() { stop(); start(); }

    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    start();
  }

  // ── STATS COUNTER (same animation as the homepage stats bar) ──
  const stats = document.querySelector('.ss-stats');
  if (stats) {
    const animate = el => {
      const target = parseInt(el.dataset.count, 10);
      if (reduceMotion) { el.textContent = target.toLocaleString('en-US'); return; }
      const start = performance.now();
      const tick = now => {
        const p = Math.min((now - start) / 1800, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        stats.querySelectorAll('.count').forEach(animate);
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(stats);
  }

  // ── KITS: horizontal scroll row with arrow buttons ──
  const kits = document.querySelector('.ss-kits');
  if (kits) {
    const prev = document.querySelector('.ss-car-nav .prev');
    const next = document.querySelector('.ss-car-nav .next');
    const step = () => {
      const card = kits.querySelector('.ss-kit');
      return card ? card.getBoundingClientRect().width + 16 : kits.clientWidth;
    };
    const update = () => {
      const max = kits.scrollWidth - kits.clientWidth - 2;
      prev.disabled = kits.scrollLeft <= 2;
      next.disabled = kits.scrollLeft >= max;
    };
    prev.addEventListener('click', () => kits.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    next.addEventListener('click', () => kits.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    kits.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // ── FAQ ACCORDION ──
  document.querySelectorAll('.ss-faq-item').forEach(item => {
    const q = item.querySelector('.ss-faq-q');
    q.addEventListener('click', () => {
      const open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  // ── EVERY "Schedule a Free School Demo" BUTTON → ENQUIRY SECTION ──
  document.querySelectorAll('a[href="#enquiry"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.getElementById('enquiry');
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      const first = document.getElementById('f-name');
      if (first) setTimeout(() => first.focus({ preventScroll: true }), reduceMotion ? 0 : 600);
    });
  });

  // ── DEMO ENQUIRY FORM → Google Apps Script (Sheet + email), same as the MakeX registration form ──
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbx9AICak40ZJov8rxXvCkYGjKijVuSAeprihPSCUmo5mLYqC1r5sjn-7xP9srq2TJO8Ig/exec';
  const form = document.getElementById('demoForm');
  if (form) {
    const btn = form.querySelector('.ss-submit');
    const msg = form.querySelector('.ss-form-msg');
    const bot = form.querySelector('input[name="botcheck"]');
    const show = (text, type) => { msg.textContent = text; msg.className = 'ss-form-msg ' + (type || ''); };
    const val = id => {
      const el = document.getElementById(id);
      return el.tagName === 'SELECT' ? el.selectedOptions[0].text : el.value.trim();
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      show('', '');
      if (!form.checkValidity()) { form.reportValidity(); return; }

      const phone = val('f-phone').replace(/[\s-]/g, '').replace(/^\+91/, '');
      if (!/^\d{10}$/.test(phone)) { show('Please enter a valid 10-digit phone number.', 'error'); return; }

      // These names must match the "school-demo" list in the Apps Script
      const payload = new URLSearchParams();
      payload.append('formType', 'school-demo');
      if (bot.checked) payload.append('botcheck', 'true');
      payload.append('Your Name', val('f-name'));
      payload.append('Your Role', val('f-role'));
      payload.append('School Name', val('f-school'));
      payload.append('City', val('f-city'));
      payload.append('State', val('f-state'));
      payload.append('Pin Code', val('f-pin'));
      payload.append('Phone', phone);
      payload.append('Email Address', val('f-email'));

      btn.disabled = true;
      btn.textContent = 'Submitting...';
      try {
        const res = await fetch(SCRIPT_URL, { method: 'POST', body: payload });
        const json = JSON.parse(await res.text());
        if (!json.success) throw new Error(json.message || 'Failed');
        form.reset();
        show('Thank you! Our team will contact you shortly to schedule your free demo.', 'success');
      } catch (err) {
        console.error('Demo enquiry error:', err);
        show('Something went wrong. Please try again or contact us at info@makebot.in.', 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Schedule a Free School Demo';
      }
    });
  }
});
