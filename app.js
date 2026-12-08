/* Kamara — interface behaviour. The world (world.js) is untouched. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const world = () => window.kamaraWorld;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} },
  };

  /* ---------- atmosphere (night / dawn) ---------- */
  const nightButton = document.getElementById('nightButton');
  const dawnButton = document.getElementById('dawnButton');
  const atmosphereLabel = document.getElementById('atmosphereLabel');

  function setAtmosphere(mode, animate = true) {
    const dawn = mode === 'dawn';
    if (world()) world().setDawn(dawn ? 1 : 0);
    document.documentElement.dataset.atmosphere = mode;
    nightButton?.classList.toggle('active', !dawn);
    dawnButton?.classList.toggle('active', dawn);
    nightButton?.setAttribute('aria-pressed', String(!dawn));
    dawnButton?.setAttribute('aria-pressed', String(dawn));
    if (atmosphereLabel) atmosphereLabel.textContent = dawn ? 'DAYBREAK' : 'NIGHTFALL';
    store.set('kamara:atmosphere', mode);
    if (animate) document.documentElement.classList.add('atmosphere-shift');
    setTimeout(() => document.documentElement.classList.remove('atmosphere-shift'), 1500);
  }
  nightButton?.addEventListener('click', () => setAtmosphere('night'));
  dawnButton?.addEventListener('click', () => setAtmosphere('dawn'));

  /* ---------- motion ---------- */
  const motionButton = document.getElementById('motionButton');
  const motionLabel = document.getElementById('motionLabel');
  let paused = reduce.matches;

  function setPaused(value) {
    paused = value;
    if (world()) world().setPaused(value);
    motionButton?.setAttribute('aria-pressed', String(value));
    if (motionLabel) motionLabel.textContent = value ? 'RESUME MOTION' : 'PAUSE MOTION';
    const icon = motionButton?.firstElementChild;
    if (icon) icon.textContent = value ? '▶' : 'Ⅱ';
  }
  motionButton?.addEventListener('click', () => setPaused(!paused));

  /* ---------- index panel ---------- */
  const panel = document.getElementById('panel');
  const openers = document.querySelectorAll('[data-open="index"]');
  const closePanel = document.getElementById('closePanel');

  openers.forEach((b) => b.addEventListener('click', () => {
    if (!panel) return;
    panel.showModal();
    document.documentElement.classList.add('panel-open');
    closePanel?.focus();
  }));
  const shut = () => {
    panel?.close();
    document.documentElement.classList.remove('panel-open');
  };
  closePanel?.addEventListener('click', shut);
  panel?.addEventListener('click', (e) => { if (e.target === panel) shut(); });
  panel?.addEventListener('close', () => document.documentElement.classList.remove('panel-open'));
  /* In-page links inside the dialog: close first, or the target stays behind the backdrop. */
  panel?.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', () => {
      const target = document.querySelector(a.getAttribute('href'));
      shut();
      if (!target) return;
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel?.open) shut(); });

  /* ---------- reveal on scroll ---------- */
  const targets = document.querySelectorAll('.reveal');
  if (reduce.matches || !('IntersectionObserver' in window)) {
    targets.forEach((t) => t.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    targets.forEach((t) => io.observe(t));
  }
  /* Never leave content hidden behind an observer: reveal everything after 1.8s regardless. */
  setTimeout(() => targets.forEach((t) => t.classList.add('in')), 1800);

  /* ---------- copy email ---------- */
  function legacyCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    ta.remove();
    return ok;
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      const label = btn.querySelector('span') || btn;
      const original = label.textContent;
      let ok = false;
      try { await navigator.clipboard.writeText(value); ok = true; }
      catch (_) { ok = legacyCopy(value); }
      label.textContent = ok ? 'COPIED' : 'COPY FAILED';
      setTimeout(() => { label.textContent = original; }, 2000);
    });
  });

  /* ---------- restore atmosphere ---------- */
  const saved = store.get('kamara:atmosphere', 'night');
  if (saved === 'dawn') {
    if (world()) setAtmosphere('dawn', false);
    else document.documentElement.dataset.atmosphere = 'dawn';
  }
  setPaused(reduce.matches);
  reduce.addEventListener?.('change', (e) => setPaused(e.matches));
})();
