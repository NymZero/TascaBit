import {betaId} from './livefuse-choice.mjs';
const games = ['caterpillar','maze','bubble','bricks','patrol','blocks','pinball','racing','livefuse'];
const keyFor = game => 'tascabit-' + game + '-best';

// Serialize the read/compare/write and explicit resets across tabs where supported.
// The callback is synchronous. Never retry a callback that already started.
function withRecords(action) {
  let started = false;
  try {
    const locks = globalThis.navigator?.locks;
    if (locks) return locks.request('tascabit-records', () => {
      started = true;
      return action();
    }).catch(error => {
      if (started) throw error;
      return action();
    });
  } catch (error) {
    if (started) throw error;
  }
  return action();
}

export function resetRecords() {
  return withRecords(() => {
    let ok=true;
    for (const game of [...games,betaId]) {
      try { localStorage.removeItem(keyFor(game)); } catch { ok=false; }
    }
    if (!ok) throw Error('Incomplete reset');
  });
}

export function trackRecord(game, display) {
  const key = keyFor(game);
  const draw = typeof display === 'function';
  const digits = draw ? 0 : display.textContent.length;
  let resumeScore = 0;
  let best = -1, saved = 0, generation = 0, suspended = false;

  function show(value) {
    if (value === best) return;
    best = value;
    if (draw) display(best);
    else display.textContent = String(best).padStart(digits, '0');
  }

  function refresh(removed = false) {
    let raw;
    try { raw = localStorage.getItem(key); } catch { return; }
    const value = Number(raw);
    // A reset in another tab must survive queued writes and later HUD redraws.
    if (removed || (raw === null && saved > 0)) {
      generation++;
      suspended = true;
      show(0);
    }
    saved = Number.isSafeInteger(value) && value >= 0 ? value : 0;
    if (saved > best) show(saved);
  }

  show(0);
  refresh();
  window.addEventListener('tascabit-records-reset', () => refresh(true));
  window.addEventListener('pageshow', () => refresh());
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) refresh(event.newValue === null);
  });

  function update(score, urgent = false) {
    if (suspended || score <= resumeScore || !Number.isSafeInteger(score)) return;
    // On page exit a queued lock callback may never run. Flush even a
    // displayed score that is still waiting for its first durable write.
    if (score <= best && !(urgent && score === best && score > saved)) return;
    refresh();
    if (suspended || score < best || score <= saved) return;
    show(score);
    const ticket = generation;
    function commit() {
      refresh();
      if (ticket !== generation || score <= saved) return;
      try {
        localStorage.setItem(key, String(score));
        saved = score;
      } catch { /* Keep the on-screen record when storage is disabled or full. */ }
    }
    return urgent ? commit() : withRecords(commit);
  }
  // A fast-changing counter can draw every metre and persist less often.
  update.preview = score => !suspended && score > resumeScore ? Math.max(score,best) : best;
  // A checkpoint is not a new high score after the user cleared records.
  update.begin = (restoredScore = 0) => {
    resumeScore = restoredScore;
    refresh();
    suspended = false;
  };
  return update;
}
