(() => {
  const key = 'tascabit-app-icon';
  const fallback = 'arcade-cabinet-v1';
  const allowed = new Set([fallback, 'joystick', 'gamepad', 'cabinato', 'heart']);
  const favicon = document.querySelector('link[rel="icon"]');
  const touch = document.querySelector('link[rel="apple-touch-icon"]');
  const manifest = document.createElement('link');
  manifest.rel = 'manifest';
  manifest.crossOrigin = 'use-credentials';

  function read() {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function save(id) {
    try { localStorage.setItem(key, id); return true; } catch { return false; }
  }

  let updatePicker;
  function apply(id, saved = true) {
    if (!allowed.has(id)) id = fallback;
    favicon.href = 'assets/icons/' + id + '-48.png';
    touch.href = 'assets/icons/' + id + '-180.png';
    manifest.href = id + '.webmanifest';
    updatePicker?.(id, saved);
  }

  // Safari can give a Home Screen app fresh storage. Seed only a new installation.
  const stored = read();
  const launch = new URLSearchParams(location.search).get('icona');
  const seed = !allowed.has(stored) && allowed.has(launch);
  const initial = seed ? launch : stored;
  const persisted = !seed || save(launch);
  apply(initial);
  document.head.append(manifest);

  window.addEventListener('pageshow', event => {
    if (event.persisted) apply(read());
  });
  window.addEventListener('tascabit-preferences-reset', () => apply(read()));
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(read());
  });

  document.addEventListener('DOMContentLoaded', () => {
    const get = id => document.getElementById(id);
    const dialog = get('picker');
    if (!dialog) return; // Individual game pages only need the icon metadata.
    const options = [...get('icons').querySelectorAll('[data-icon]')];
    const install = get('install');
    const standalone = navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
    install.hidden = Boolean(standalone);
    get('standalone-help').hidden = !standalone;

    const sections = {theme: 'themes', icon: 'icons', table: 'tables', brick: 'brick-themes', block: 'block-themes', patrol: 'patrol-themes', bubble: 'bubble-themes', maze: 'maze-themes', privacy: 'privacy'};
    function panel(active) {
      for (const [section, id] of Object.entries(sections)) {
        get(id).hidden = active !== section;
        get(section + '-section').setAttribute('aria-pressed', String(active === section));
      }
      get('privacy-status').textContent = '';
    }
    for (const section of Object.keys(sections)) {
      get(section + '-section').addEventListener('click', () => panel(section));
    }
    dialog.addEventListener('close', () => panel('theme'));

    const t = source => globalThis.TascaBitLanguage?.t(source) ?? source;
    let current, savedIcon;
    window.addEventListener('tascabit-language-change', () => updatePicker(current, savedIcon));
    updatePicker = (id, saved) => {
      current = id;
      savedIcon = saved;
      get('icon-preview').src = favicon.href;
      install.href = 'installa-' + id + '.html';
      get('install-url').value = install.href;
      get('install-url').hidden = true;
      get('copy-install').textContent = t('Copia link');
      for (const option of options) {
        const active = option.dataset.icon === id;
        option.setAttribute('aria-pressed', String(active));
        if (active) {
          const label = option.textContent.trim();
          get('icon-status').textContent = saved ? t('Icona scelta · ') + label :
            label + t(' · Il browser impedisce di salvare la scelta.');
        }
      }
    };
    updatePicker(allowed.has(initial) ? initial : fallback, persisted);

    for (const option of options) {
      option.addEventListener('click', () => {
        const id = option.dataset.icon;
        if (allowed.has(id)) apply(id, save(id));
      });
    }
    get('copy-install').addEventListener('click', async () => {
      const field = get('install-url');
      try {
        await navigator.clipboard.writeText(field.value);
        get('copy-install').textContent = t('Link copiato');
      } catch {
        field.hidden = false;
        field.focus();
        field.select();
      }
    });
  });
})();
