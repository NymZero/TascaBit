const byId = id => document.getElementById(id);
const opener = byId('settings');
const menu = byId('settings-menu');
const title = byId('settings-title');
const back = byId('settings-back');
const installed = navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;

// Notices survive preference resets. With blocked storage, remember them
// for the tab if possible, otherwise avoid prompting on every visit.
function firstNotice(key, value) {
  for (const name of ['localStorage', 'sessionStorage']) {
    try {
      const storage = window[name];
      if (storage.getItem(key) === value) return false;
      storage.setItem(key, value);
      return true;
    } catch { /* Try the next available store. */ }
  }
  return false;
}

function dismissOnBackdrop(dialog) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}

// Only the latest announcement is active. Give a major update a stable
// version so minor releases and changes to the wording don't replay it.
function announceGame() {
  const card = document.querySelector('nav a[data-game][data-announce]');
  const dialog = byId('new-game');
  if (!card || !dialog) return;
  const {game, update, announce} = card.dataset;
  const unseen = update
    ? firstNotice('tascabit-game-update-seen', game + '@' + update)
    : firstNotice('tascabit-new-game-seen', game);
  if (!unseen) return;
  const render = () => {
    const translate = text => window.TascaBitLanguage?.t(text) ?? text;
    byId('new-game-kind').textContent = translate(update ? 'Aggiornamento' : 'Nuovo gioco');
    byId('new-game-title').textContent = card.querySelector('.name').textContent;
    byId('new-game-theme').textContent = card.querySelector('.description').textContent;
    byId('new-game-info').textContent = translate(announce);
  };
  byId('new-game-cover').className = game;
  render();
  // The card can finish applying its saved theme after the language loads.
  // Mirror the same text if the theme or language changes while we're open.
  const observer = new MutationObserver(render);
  observer.observe(card, {childList: true, characterData: true, subtree: true});
  dialog.addEventListener('close', () => observer.disconnect(), {once: true});
  byId('new-game-close').addEventListener('click', () => dialog.close());
  byId('new-game-play').addEventListener('click', () => {
    dialog.close();
    card.click();
  });
  dismissOnBackdrop(dialog);
  window.addEventListener('pagehide', () => dialog.close(), {once: true});
  dialog.showModal();
}

function welcome() {
  if (document.hidden) {
    document.addEventListener('visibilitychange', welcome, {once: true});
    return;
  }
  if (menu.open || byId('picker').open) return;
  if (!installed && firstNotice('tascabit-install-guide-seen', '1')) show(true);
  else announceGame();
}

function platform(selected) {
  for (const id of ['ios', 'android']) {
    byId('guide-' + id).setAttribute('aria-pressed', String(id === selected));
    byId('steps-' + id).hidden = id !== selected;
  }
}

function updateTitle(guide) {
  const label = guide ? 'Aggiungi alla Home' : 'Impostazioni';
  title.textContent = globalThis.TascaBitLanguage?.t(label) ?? label;
}
window.addEventListener?.('tascabit-language-change', () => updateTitle(!byId('install-guide').hidden));

function show(guide, fromMenu = false) {
  const icon = document.querySelector('link[rel="apple-touch-icon"]').href;
  byId('guide-icon').src = icon;
  byId('settings-preview').src = icon;
  updateTitle(guide);
  byId('install-guide').hidden = !guide;
  byId('settings-list').hidden = guide;
  back.hidden = !fromMenu;
  byId('guide-hint').hidden = fromMenu;
  if (guide) platform(/Android/i.test(navigator.userAgent) ? 'android' : 'ios');
  const returning = menu.open && !guide;
  if (!menu.open) menu.showModal();
  menu.scrollTop = 0;
  (returning ? byId('open-guide') : title).focus({preventScroll: true});
}

if (typeof menu.showModal === 'function' && window.self === window.top) {
  opener.hidden = false;
  opener.addEventListener('click', () => show(false));
  byId('open-guide').addEventListener('click', () => show(true, true));
  back.addEventListener('click', () => show(false));
  for (const id of ['ios', 'android']) {
    byId('guide-' + id).addEventListener('click', () => platform(id));
  }
  for (const id of ['settings-close', 'guide-done']) {
    byId(id).addEventListener('click', () => menu.close());
  }
  dismissOnBackdrop(menu);
  for (const id of ['icon', 'privacy']) {
    byId('settings-' + id).addEventListener('click', () => {
      menu.close();
      byId('theme').click();
      const section = byId(id + '-section');
      section.click();
      section.focus();
    });
  }
  // Show at most one notice, in the selected language.
  const ready = window.TascaBitLanguage?.ready;
  if (ready) ready.then(welcome);
  else welcome();
}
