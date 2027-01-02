import {betaId} from './livefuse-choice.mjs';
import {raceSnapshot,restoreRace} from './racing-save.mjs';
import {valid} from './save-validation.mjs';
// One versioned checkpoint per cabinet. No DOM, artwork, audio or input devices.
export const saveKey = id => 'tascabit-save-' + id;
const phases = {
  caterpillar:['running','paused'], maze:['ready','playing','lost','won'],
  bricks:['serve','playing','lost','won'], bubble:['playing','won'],
  livefuse:['playing','won'], racing:['playing'], blocks:['playing'], patrol:['playing'], pinball:['serve','playing','lost']
};

export function encodeSave(id, game, angle) {
  if (id==='racing') game=raceSnapshot(game);
  const revision=globalThis.crypto?.randomUUID?.()??Date.now()+'-'+Math.random();
  return JSON.stringify({version:1,id,savedAt:Date.now(),revision,state:game,angle}, (key,value)=>{
    if (key==='events') return undefined;
    if (value instanceof Map || value instanceof Set) return [...value];
    // An active ball points to a specific ramp object, not a copy of it.
    if (id==='pinball' && key==='ramp') return game.ramps.indexOf(value);
    return value;
  });
}

const integer=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
export function decodeSave(id,raw) {
  if (!raw || typeof raw!=='string' || raw.length>256000) return null;
  try {
    const saved=JSON.parse(raw);
    if (saved.version!==1||saved.id!==id||!integer(saved.savedAt)||
        !Object.hasOwn(phases,id)||!phases[id].includes(saved.state?.phase)||!valid(id,saved.state,saved.angle)) return null;
    // Finish a pre-challenge Live Fuse map with its original guardian.
    if(id==='livefuse'&&!Object.hasOwn(saved.state,'progress'))saved.state.progress=-1;
    // Older Bubbles boards keep their original grid even on a multiple of five.
    if(id==='bubble'){
      if(!Object.hasOwn(saved.state,'special'))saved.state.special=false;
      if(!Object.hasOwn(saved.state,'progress'))saved.state.progress=null;
    }
    return saved;
  } catch { return null; }
}

// Rebuild using a fresh engine. Only fields created by its constructor can
// cross the storage boundary. Keep prototype methods and random generators.
export function restoreEngine(engine, saved) {
  const {id,state}=saved;
  if (id==='racing') return restoreRace(engine,state);
  for (const key of Object.keys(engine)) {
    const current=engine[key];
    if (typeof current==='function'||key==='events') continue;
    if (!Object.hasOwn(state,key)) throw Error('Incomplete checkpoint');
    const value=state[key];
    if (current instanceof Map) engine[key]=new Map(value);
    else if (current instanceof Set) engine[key]=new Set(value);
    else {
      if (current!==null && (typeof current!==typeof value||value===null||
        Array.isArray(current)!==Array.isArray(value))) throw Error('Invalid checkpoint');
      engine[key]=value;
    }
  }
  engine.events=[];
  if (id==='pinball') {
    for (const ball of engine.balls) if (ball.ride) ball.ride.ramp=engine.ramps[ball.ride.ramp];
    engine.setFlippers(false,false);
  }
  if (id==='blocks'&&!engine.fits()) throw Error('Invalid active piece');
  return engine;
}

export function advanceBoundary(game) {
  if (game.phase==='won') game.nextLevel();
  else if (game.phase==='lost') {
    if (game.continueBall) game.continueBall();
    else game.continueLife();
  }
}

export const gameIds=Object.keys(phases);
const backupKey=id=>saveKey(id)+'-backup';
const sourceKey=id=>saveKey(id)+'-source';
export const slotKeys=id=>[saveKey(id),backupKey(id),sourceKey(id)];

// Serialize read/compare/write across tabs. A browser without Web Locks still
// checks both stored copies immediately before every write.
export function withSaveLock(action) {
  const locks=globalThis.navigator?.locks;
  if (!locks) return action();
  let started=false;
  try {
    return locks.request('tascabit-saves',()=>{
      started=true;
      return action();
    }).catch(error=>{
      if (started) throw error;
      return action();
    });
  } catch (error) {
    if (started) throw error;
    return action();
  }
}

function pair(storage,id) {
  return [storage.getItem(saveKey(id)),storage.getItem(backupKey(id))];
}
function source(shared) {
  // A pre-upgrade save has no revision. Compare its original text instead.
  return JSON.stringify(shared.map(raw=>{
    try {
      const revision=JSON.parse(raw)?.revision;
      if (typeof revision==='string') return revision;
    } catch {}
    return raw;
  }));
}
function clearTab(id){
  try { for(const key of slotKeys(id)) sessionStorage.removeItem(key); } catch {}
}

export function readSlot(id){
  let shared=null, tab=[null,null], base=null;
  try { shared=pair(localStorage,id); } catch {}
  try {
    tab=pair(sessionStorage,id);
    base=sessionStorage.getItem(sourceKey(id));
  } catch {}
  const temporary=tab.some(v=>v!==null);
  // A tab copy is only a continuation of its original shared revision.
  // Never promote it over a save made later in a different tab.
  const stale=temporary&&shared!==null&&
    (base===null ? shared.some(v=>v!==null) : base!==source(shared));
  const [raw,backup]=temporary&&!stale ? tab : shared??[null,null];
  const primary=decodeSave(id,raw);
  // If both tab copies are unreadable, a matching persistent save may
  // still be usable. Never offer deletion while any such copy is valid.
  let saved=primary, validRaw=primary&&raw;
  const alternatives=[backup];
  if (temporary&&!stale&&shared) alternatives.push(...shared);
  for (const other of alternatives) {
    if (saved) break;
    saved=decodeSave(id,other);
    if (saved) validRaw=other;
  }
  return {raw,backup,shared,stale,saved,validRaw,recovered:!primary&&!!saved,
    damaged:!saved&&(raw!==null||backup!==null),temporary:temporary&&!stale};
}

export function sameSlot(a,b){
  return a.raw===b.raw&&a.backup===b.backup&&a.temporary===b.temporary&&
    a.shared?.[0]===b.shared?.[0]&&a.shared?.[1]===b.shared?.[1];
}

export function eraseSlot(id){
  // A leftover beta backup must never reappear after game over or deletion.
  const keys=slotKeys(id);
  if(id==='livefuse')keys.push(...slotKeys(betaId));
  let success=true;
  for(const name of ['localStorage','sessionStorage']){
    try {
      const storage=globalThis[name];
      if (!storage) continue;
      for(const key of keys){
        try { storage.removeItem(key); } catch { success=false; }
      }
    } catch { success=false; }
  }
  return success;
}

function writePair(storage,id,raw,backup,fresh){
  // Do not recover a previous *match* after an explicit restart.
  storage.setItem(saveKey(id),raw);
  if (fresh && storage.getItem(backupKey(id))!==null) storage.removeItem(backupKey(id));
  try { storage.setItem(backupKey(id),backup); }
  catch { return false; }
  return true;
}

export function storeSave(id,raw,expected=readSlot(id),fresh=false){
  const current=readSlot(id);
  if (!sameSlot(current,expected)) return 'conflict';
  if (raw===null) return eraseSlot(id)?'deleted':'blocked';
  const next=decodeSave(id,raw);
  if (!next) return 'invalid';
  const previous=current.saved;
  let backup=raw;
  if (!fresh&&previous) {
    // Repeated pause, visibilitychange and pagehide events must not rotate
    // an identical snapshot over the last distinct state.
    const same=previous.angle===next.angle&&JSON.stringify(previous.state)===JSON.stringify(next.state);
    const keepBackup=same&&!current.recovered&&decodeSave(id,current.backup);
    if (keepBackup&&!current.temporary&&!current.stale) return 'unchanged';
    backup=keepBackup ? current.backup : current.validRaw;
  }
  if (current.shared) {
    try {
      const copied=writePair(localStorage,id,raw,backup,fresh);
      clearTab(id);
      return copied?'local':'single';
    } catch { /* Continue in session storage if the shared store is full. */ }
  }
  try {
    // Never relabel an older fallback as a continuation of a newer save
    // if writing this tab's replacement then fails due to quota.
    if (current.stale) clearTab(id);
    if (current.shared) sessionStorage.setItem(sourceKey(id),source(current.shared));
    else if (!current.temporary) sessionStorage.removeItem(sourceKey(id));
    writePair(sessionStorage,id,raw,backup,fresh);
    return 'tab';
  } catch { return 'blocked'; }
}
