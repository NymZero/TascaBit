(() => {
  const root = document.documentElement;
  const colors = new Map([
    ['classic', '#111411'], ['mini', '#0e101c'],
    ['records', '#f5f1e8'], ['recent', '#101117']
  ]);
  const preference = 'tascabit-home-theme';
  const recent = 'tascabit-last-game';
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function store(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch { return false; }
  }

  function setTheme(theme) {
    if (!colors.has(theme)) theme = 'mini';
    root.dataset.theme = theme;
    themeColor.content = colors.get(theme);
  }

  // Set the palette before first paint, including on the way back from a game.
  setTheme(read(preference));

  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('nav');
    const cards = [...nav.querySelectorAll('[data-game]')];
    const dialog = document.getElementById('picker');
    const opener = document.getElementById('theme');
    const status = document.getElementById('status');
    const options = [...dialog.querySelectorAll('[data-choice]')];
    const t = source => globalThis.TascaBitLanguage?.t(source) ?? source;
    const formatter = () => new Intl.NumberFormat(root.lang === 'en' ? 'en-US' : 'it-IT', {useGrouping: true});
    let scoreFormat = formatter();
    const featureLabel = document.createElement('span');
    featureLabel.className = 'feature-label';
    const more = document.createElement('h2');
    more.textContent = t('Altri giochi');

    function updateRecords() {
      for (const card of cards) {
        const value = Number(read('tascabit-' + card.dataset.game + '-best'));
        const scored = Number.isSafeInteger(value) && value > 0;
        card.querySelector('b').textContent = scored ? scoreFormat.format(value) : '—';
        card.classList.toggle('scored', scored);
      }
    }

    function arrange() {
      const current = root.dataset.theme;
      for (const option of options) {
        option.setAttribute('aria-pressed', String(current === option.dataset.choice));
      }
      const last = cards.find(card => card.dataset.game === read(recent));
      const featured = current === 'recent' ?
        last || cards.find(card => card.dataset.game === 'blocks') : null;
      if (featured === nav.querySelector('.featured') &&
          (!featured || featureLabel.textContent === (last ? t('Ultimo gioco') : t('In evidenza')))) return;

      // Preserve source order and keyboard order, with exactly one link per game.
      more.remove();
      featureLabel.remove();
      for (const card of cards) card.classList.toggle('featured', card === featured);
      nav.append(...cards);
      if (featured) {
        featureLabel.textContent = last ? t('Ultimo gioco') : t('In evidenza');
        featured.prepend(featureLabel);
        nav.prepend(featured, more);
      }
    }

    function refresh() {
      updateRecords();
      arrange();
    }
    for (const card of cards) {
      function remember() { store(recent, card.dataset.game); }
      card.addEventListener('click', remember);
      card.addEventListener('auxclick', event => { if (event.button === 1) remember(); });
    }
    for (const option of options) {
      option.addEventListener('click', () => {
        setTheme(option.dataset.choice);
        const saved = store(preference, root.dataset.theme);
        arrange();
        dialog.close();
        window.scrollTo(0, 0);
        const name = option.querySelector('strong').textContent;
        status.textContent = t('Tema ') + name + t(saved ? ' salvato.' : ' applicato solo a questa pagina.');
        if (!saved) document.getElementById('storage-hint').textContent =
          t('Il browser impedisce di salvare la scelta.');
      });
    }
    opener.addEventListener('click', () => {
      dialog.showModal();
      dialog.querySelector('[aria-pressed="true"]').focus();
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    window.addEventListener('tascabit-language-change', () => {
      scoreFormat = formatter();
      more.textContent = t('Altri giochi');
      status.textContent = '';
      refresh();
    });
    opener.hidden = false;
    refresh();
    window.addEventListener('pageshow', event => {
      if (event.persisted) {
        setTheme(read(preference));
        refresh();
      }
    });
    window.addEventListener('tascabit-records-reset', updateRecords);
    window.addEventListener('tascabit-preferences-reset', () => {
      setTheme(read(preference));
      refresh();
    });
    window.addEventListener('storage', event => {
      if (event.key === preference || event.key === null) setTheme(read(preference));
      refresh();
    });
  });
})();
