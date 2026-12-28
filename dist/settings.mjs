const byId = id => document.getElementById(id);
const opener = byId('settings');
const menu = byId('settings-menu');
const title = byId('settings-title');
const back = byId('settings-back');
const installed = navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
const seenKey = 'tascabit-install-guide-seen';

// The guide is a one-time notice, independent of game records and theme resets.
// If persistent storage is blocked, remember it for the tab when possible.
function firstVisit() {
  for (const name of ['localStorage', 'sessionStorage']) {
    try {
      const storage = window[name];
      if (storage.getItem(seenKey) === '1') return false;
      storage.setItem(seenKey, '1');
      return true;
    } catch { /* Try the next available store. */ }
  }
  // With no storage, keep manual access instead of interrupting every visit.
  return false;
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
  menu.addEventListener('click', event => {
    if (event.target !== menu) return;
    const rect = menu.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) menu.close();
  });
  for (const id of ['icon', 'privacy']) {
    byId('settings-' + id).addEventListener('click', () => {
      menu.close();
      byId('theme').click();
      const section = byId(id + '-section');
      section.click();
      section.focus();
    });
  }
  if (!installed && firstVisit()) {
    // Let assistive technology announce the guide in the selected language.
    const ready = window.TascaBitLanguage?.ready;
    if (ready) ready.then(() => {
      if (!menu.open && !byId('picker').open) show(true);
    });
    else show(true);
  }
}
