(() => {
  'use strict';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- nav ---------- */
  const nav = $('[data-nav]');
  const scrollState = () => document.body.classList.toggle('is-scrolled', window.scrollY > 320);
  scrollState();
  window.addEventListener('scroll', scrollState, { passive: true });
  if (nav) {
    const onScroll = () => nav.classList.toggle('is-solid', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  const menu = $('[data-mobile-menu]');
  const openBtn = $('[data-menu-open]');
  const closeBtn = $('[data-menu-close]');
  let lastFocus = null;
  function openMenu() {
    if (!menu) return;
    lastFocus = document.activeElement;
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    document.body.style.overflow = 'hidden';
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    const first = menu.querySelector('a, button');
    if (first) first.focus({ preventScroll: true });
  }
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('is-open');
    document.body.style.overflow = '';
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    setTimeout(() => { menu.hidden = true; }, reduce ? 0 : 300);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  if (openBtn) openBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);
  if (menu) menu.addEventListener('click', (e) => { if (e.target === menu) closeMenu(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu && !menu.hidden) closeMenu();
  });

  /* ---------- hero entrance ---------- */
  const hero = $('[data-hero]');
  if (hero) {
    requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-ready')));
  }

  /* ---------- scroll reveal ---------- */
  const revealEls = $$('[data-reveal]');
  if (revealEls.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      revealEls.forEach(el => el.classList.add('is-visible'));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      revealEls.forEach(el => io.observe(el));
    }
  }

  /* ---------- counters ---------- */
  const counters = $$('[data-count]');
  if (counters.length) {
    const run = (el) => {
      const target = Number(el.getAttribute('data-count')) || 0;
      if (reduce) { el.textContent = target.toLocaleString('en-US'); return; }
      const dur = 1400;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString('en-US');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.5 });
      counters.forEach(c => io.observe(c));
    } else counters.forEach(run);
  }

  /* ---------- faq ---------- */
  $$('[data-faq]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const open = item.classList.contains('is-open');
      item.classList.toggle('is-open', !open);
      btn.setAttribute('aria-expanded', String(!open));
    });
  });

  /* ---------- magnetic booking button ---------- */
  if (!reduce && window.matchMedia('(hover:hover)').matches) {
    $$('[data-magnetic]').forEach(btn => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        btn.style.transform = `translate(${dx * 6}px, ${dy * 4 - 2}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- flash dismiss ---------- */
  $$('[data-flash-close]').forEach(b => b.addEventListener('click', () => {
    const f = b.closest('[data-flash]');
    if (f) { f.style.opacity = '0'; setTimeout(() => f.remove(), 220); }
  }));

  /* ---------- submit state ---------- */
  $$('form[data-guard]').forEach(form => {
    form.addEventListener('submit', () => {
      const btn = form.querySelector('[type=submit]');
      if (btn && !btn.dataset.busy) {
        btn.dataset.busy = '1';
        btn.classList.add('is-disabled');
        const label = btn.querySelector('span') || btn;
        label.textContent = 'لحظة…';
      }
    });
  });

  /* ---------- auto-submit filters ---------- */
  $$('[data-auto-submit]').forEach(el => {
    el.addEventListener('change', () => el.form && el.form.submit());
  });

  /* ---------- booking wizard selection ---------- */
  $$('[data-select-group]').forEach(group => {
    group.addEventListener('click', (e) => {
      const card = e.target.closest('[data-select-value]');
      if (!card) return;
      $$('[data-select-value]', group).forEach(c => c.classList.remove('is-selected'));
      card.classList.add('is-selected');
      const input = card.querySelector('input');
      if (input) input.checked = true;
      const target = group.getAttribute('data-target');
      const label = group.getAttribute('data-target-label');
      if (target && label) {
        const out = document.querySelector(target);
        if (out) out.textContent = card.getAttribute('data-select-value') || '';
      }
    });
  });

  /* ---------- exam timer ---------- */
  const timerEl = $('[data-exam-timer]');
  if (timerEl) {
    let left = Number(timerEl.getAttribute('data-exam-timer')) || 0;
    const fmt = (s) => {
      const m = Math.floor(s / 60), sec = s % 60;
      return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    };
    const tick = () => {
      timerEl.textContent = fmt(left);
      timerEl.classList.toggle('is-low', left <= 60);
      if (left <= 0) {
        const form = document.querySelector('[data-exam-form]');
        if (form) form.submit();
        return;
      }
      left -= 1;
      setTimeout(tick, 1000);
    };
    tick();
  }

  /* ---------- exam option highlight ---------- */
  $$('[data-exam-form] .opt input').forEach(input => {
    input.addEventListener('change', () => {
      const name = input.name;
      $$(`[data-exam-form] input[name="${name}"]`).forEach(i => {
        const opt = i.closest('.opt');
        if (opt) opt.classList.toggle('is-picked', i.checked);
      });
    });
  });

  /* ---------- exam question navigation ---------- */
  const qCards = $$('[data-q]');
  if (qCards.length) {
    const progress = $('[data-q-progress]');
    let idx = 0;
    const show = (i) => {
      idx = Math.max(0, Math.min(qCards.length - 1, i));
      qCards[idx].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      if (progress) progress.textContent = `${idx + 1} / ${qCards.length}`;
    };
    const next = $('[data-q-next]'), prev = $('[data-q-prev]');
    if (next) next.addEventListener('click', () => show(idx + 1));
    if (prev) prev.addEventListener('click', () => show(idx - 1));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { idx = Number(e.target.getAttribute('data-q')) - 1; if (progress) progress.textContent = `${idx + 1} / ${qCards.length}`; } });
      }, { threshold: 0.6 });
      qCards.forEach(c => io.observe(c));
    }
  }

  /* ---------- page transition ---------- */
  if (!reduce) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      if (a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      if (a.hasAttribute('download')) return;
      document.body.classList.add('is-leaving');
    });
    window.addEventListener('pageshow', () => document.body.classList.remove('is-leaving'));
  }

  /* ---------- confirm dialogs (CSP-safe) ---------- */
  document.addEventListener('submit', (e) => {
    const el = e.target.closest('[data-confirm]');
    if (el && !window.confirm(el.getAttribute('data-confirm'))) e.preventDefault();
  });
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-confirm-click]');
    if (el && !window.confirm(el.getAttribute('data-confirm-click'))) { e.preventDefault(); e.stopPropagation(); }
  });

  /* ---------- admin sidebar toggle ---------- */
  const side = $('[data-portal-side]');
  const sideBtn = $('[data-portal-menu]');
  if (side && sideBtn) {
    sideBtn.addEventListener('click', () => side.classList.toggle('is-open'));
    document.addEventListener('click', (e) => {
      if (side.classList.contains('is-open') && !side.contains(e.target) && !sideBtn.contains(e.target)) {
        side.classList.remove('is-open');
      }
    });
  }
})();
