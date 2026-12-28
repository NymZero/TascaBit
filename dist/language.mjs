// The Italian messages in the markup and controllers are the source catalog.
// Only a different language needs a request. Keys never come from the network.
const key = 'tascabit-language';
const choices = ['auto', 'it', 'en'];
let catalog = Object.create(null);
let english;
export function t(source, ...values) {
  const pattern = Object.hasOwn(catalog, source) ? catalog[source] : source;
  return values.length ? pattern.replace(/\{(\d+)\}/g, (_, i) => String(values[i])) : pattern;
}

export function resolveLanguage(choice, device) {
  if (choice === 'it' || choice === 'en') return choice;
  return /^it(?:-|_|$)/i.test(device || '') ? 'it' : 'en';
}

function preference() {
  for (const storage of ['sessionStorage', 'localStorage']) {
    try {
      const mode = window[storage].getItem(key);
      if (choices.includes(mode)) return mode;
    } catch { /* Continue without this store. */ }
  }
  return 'auto';
}

function save(choice) {
  try {
    localStorage.setItem(key, choice);
    try { sessionStorage.removeItem(key); } catch {}
    return 'Lingua aggiornata.';
  } catch {
    try {
      sessionStorage.setItem(key, choice);
      return 'Lingua salvata solo per questa scheda.';
    } catch { return 'Lingua applicata solo a questa pagina.'; }
  }
}

async function messages(locale) {
  if (locale === 'it') return Object.create(null);
  if (!english) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(new URL('./languages/en.json', import.meta.url), {signal: controller.signal});
      if (!res.ok) throw Error('Language unavailable');
      const data = await res.json();
      if (!data || Array.isArray(data) || typeof data !== 'object' ||
          Object.values(data).some(s => typeof s !== 'string')) throw Error('Invalid catalog');
      english = data;
    } finally { clearTimeout(timeout); }
  }
  return english;
}

// Bind individual text nodes so controls, inline icons, line breaks and event
// listeners survive a switch. Never parse markup from a language file.
function pageLabels() {
  const bindings = [];
  const nodes = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
    if (node.parentElement.closest('script,style,[translate="no"]')) continue;
    const original = node.data;
    const source = original.trim();
    if (!source || !/[a-zA-Z]/.test(source)) continue;
    bindings.push(() => {
      if (node.isConnected) node.data = original.replace(source, () => t(source));
    });
  }
  for (const attr of ['aria-label','title','alt','placeholder','content']) {
    const selector = attr === 'content' ? 'meta[name="description"]' : '[' + attr + ']';
    for (const el of document.querySelectorAll(selector)) {
      const source = el.getAttribute(attr);
      if (source) bindings.push(() => el.setAttribute(attr, t(source)));
    }
  }
  return () => { for (const render of bindings) render(); };
}

async function start() {
  const render = pageLabels();
  const control = document.getElementById('language');
  const status = document.getElementById('language-status');
  let active = 'auto', revision = 0;
  async function apply(choice, manual = false) {
    if (!choices.includes(choice)) choice = 'auto';
    const current = ++revision;
    const locale = resolveLanguage(choice, navigator.language || navigator.languages?.[0]);
    let data;
    try { data = await messages(locale); }
    catch {
      if (current !== revision) return;
      if (control) {
        control.value = active;
        status.textContent = t('Impossibile caricare la lingua. Riprova.');
      }
      return;
    }
    if (current !== revision) return;
    active = choice;
    catalog = data;
    document.documentElement.lang = locale;
    if (control) {
      control.value = choice;
      status.textContent = manual ? t(save(choice)) : '';
    }
    render();
    window.dispatchEvent(new Event('tascabit-language-change'));
  }

  if (control) {
    control.addEventListener('change', () => apply(control.value, true));
    window.addEventListener('languagechange', () => { if (active === 'auto') apply('auto'); });
    window.addEventListener('storage', e => {
      if (e.key === key || e.key === null) apply(preference());
    });
    window.addEventListener('pageshow', e => { if (e.persisted) apply(preference()); });
    window.addEventListener('tascabit-preferences-reset', () => {
      try { sessionStorage.removeItem(key); } catch {}
      apply(preference());
    });
  }
  const ready = apply(preference());
  window.TascaBitLanguage = {t, ready};
  await ready;
}

// Non-browser tools can still render the original Italian artwork.
if (globalThis.document?.createTreeWalker && window.self === window.top) await start();
