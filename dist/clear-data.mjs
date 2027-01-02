import {betaId} from './livefuse-choice.mjs';
import {gameIds,slotKeys,withSaveLock} from './save-state.mjs';
import {resetRecords} from './record.mjs';

const preferences = [
  'tascabit-sound', 'tascabit-language', 'tascabit-home-theme', 'tascabit-app-icon', 'tascabit-last-game',
  'tascabit-caterpillar-arrows', 'tascabit-maze-arrows', 'tascabit-pinball-theme',
  'tascabit-brick-theme', 'tascabit-block-theme', 'tascabit-patrol-theme', 'tascabit-bubble-theme', 'tascabit-maze-theme', 'tascabit-racing-theme', 'tascabit-livefuse-theme', 'tascabit-livefuse-controls',
  'tascabit-'+betaId+'-theme','tascabit-'+betaId+'-controls'
];
const storedGames=[...gameIds,betaId];
const saves=storedGames.flatMap(slotKeys);
const allData=[...saves,...preferences,'tascabit-install-guide-seen','tascabit-new-game-seen','tascabit-game-update-seen'];
const tabData=[...allData,...storedGames.map(id=>'tascabit-'+id+'-best')];
const signal='tascabit-privacy-action';

// Only known TascaBit keys. A denied removal must not skip the remaining keys.
function remove(name,keys){
  let ok=true;
  try {
    const storage=globalThis[name];
    if (!storage) return name==='sessionStorage';
    for (const key of keys) {
      try { storage.removeItem(key); } catch { ok=false; }
    }
  } catch { ok=false; }
  return ok;
}

export function resetPreferences(){
  const local=remove('localStorage',preferences);
  if (!remove('sessionStorage',preferences)||!local) throw Error('Preferences');
}

function notify(all){
  window.dispatchEvent(new Event('tascabit-saves-reset'));
  if (!all) return;
  window.dispatchEvent(new Event('tascabit-records-reset'));
  window.dispatchEvent(new Event('tascabit-preferences-reset'));
}

// A session-only copy belongs to its tab. Signal other open tabs even when
// this browser has no persistent checkpoint to generate a storage event.
const listening=new WeakSet();
export function watchErasure(){
  if (!window.addEventListener||listening.has(window)) return;
  listening.add(window);
  window.addEventListener('storage',e=>{
    if (e.key!==signal||!['saves','all'].includes(e.newValue)) return;
    const all=e.newValue==='all';
    remove('sessionStorage',all?tabData:saves);
    notify(all);
  });
}

export async function clearData(all=false){
  let ok=true;
  if (all) {
    try { await resetRecords(); } catch { ok=false; }
  }
  await withSaveLock(()=>{
    if (!remove('localStorage',all?allData:saves)) ok=false;
    if (!remove('sessionStorage',all?tabData:saves)) ok=false;
    try {
      localStorage.setItem(signal,all?'all':'saves');
      localStorage.removeItem(signal);
    } catch { ok=false; }
    notify(all);
  });
  if (!ok) throw Error('Incomplete removal');
}
