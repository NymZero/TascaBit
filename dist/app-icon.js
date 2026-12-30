(() => {
  const key = 'tascabit-app-icon';
  // Only select predefined local files, even when the ID comes from a URL or storage.
  const icons = [
    {
      id: 'arcade-cabinet-v1',
      favicon: 'assets/icons/arcade-cabinet-v1-48.png',
      touch: 'assets/icons/arcade-cabinet-v1-180.png',
      manifest: 'arcade-cabinet-v1.webmanifest',
      install: 'installa-arcade-cabinet-v1.html'
    },
    {
      id: 'joystick',
      favicon: 'assets/icons/joystick-48.png',
      touch: 'assets/icons/joystick-180.png',
      manifest: 'joystick.webmanifest',
      install: 'installa-joystick.html'
    },
    {
      id: 'gamepad',
      favicon: 'assets/icons/gamepad-48.png',
      touch: 'assets/icons/gamepad-180.png',
      manifest: 'gamepad.webmanifest',
      install: 'installa-gamepad.html'
    },
    {
      id: 'cabinato',
      favicon: 'assets/icons/cabinato-48.png',
      touch: 'assets/icons/cabinato-180.png',
      manifest: 'cabinato.webmanifest',
      install: 'installa-cabinato.html'
    },
    {
      id: 'heart',
      favicon: 'assets/icons/heart-48.png',
      touch: 'assets/icons/heart-180.png',
      manifest: 'heart.webmanifest',
      install: 'installa-heart.html'
    }
  ];
  const fallback = icons[0];
  const findIcon = id => icons.find(icon => icon.id === id);
  const favicon = document.querySelector('link[rel="icon"]');
  const touch = document.querySelector('link[rel="apple-touch-icon"]');
  const manifest = document.createElement('link');
  manifest.rel = 'manifest';
  manifest.crossOrigin = 'use-credentials';

  function read() {
    try { return findIcon(localStorage.getItem(key)); } catch { return null; }
  }
  function save(id) {
    try { localStorage.setItem(key, id); return true; } catch { return false; }
  }

  let current, savedIcon, updatePicker;
  function apply(icon, saved = true) {
    current = icon;
    savedIcon = saved;
    favicon.href = icon.favicon;
    touch.href = icon.touch;
    manifest.href = icon.manifest;
    updatePicker?.();
  }
  function restore() {
    apply(read() ?? fallback);
  }

  // Safari can give a Home Screen app fresh storage. Seed only a new installation.
  const stored = read();
  const launch = findIcon(new URLSearchParams(location.search).get('icona'));
  if (!stored && launch) apply(launch, save(launch.id));
  else apply(stored ?? fallback);
  document.head.append(manifest);

  window.addEventListener('pageshow', event => {
    if (event.persisted) restore();
  });
  window.addEventListener('tascabit-preferences-reset', restore);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) restore();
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

    const sections = {theme: 'themes', icon: 'icons', racing: 'racing-themes', table: 'tables', brick: 'brick-themes', block: 'block-themes', patrol: 'patrol-themes', bubble: 'bubble-themes', maze: 'maze-themes', privacy: 'privacy'};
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
    updatePicker = () => {
      get('icon-preview').src = favicon.href;
      install.href = current.install;
      get('install-url').value = install.href;
      get('install-url').hidden = true;
      get('copy-install').textContent = t('Copia link');
      for (const option of options) {
        const active = option.dataset.icon === current.id;
        option.setAttribute('aria-pressed', String(active));
        if (active) {
          const label = option.textContent.trim();
          get('icon-status').textContent = savedIcon ? t('Icona scelta · ') + label :
            label + t(' · Il browser impedisce di salvare la scelta.');
        }
      }
    };
    window.addEventListener('tascabit-language-change', updatePicker);
    updatePicker();

    for (const option of options) {
      option.addEventListener('click', () => {
        const icon = findIcon(option.dataset.icon);
        if (icon) apply(icon, save(icon.id));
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
