// SPDX-License-Identifier: GPL-3.0-or-later
// Runs before the home and game controllers. Keep revisions and timestamps
// intact so a temporary checkpoint still refers to the same shared pair.
import {decodeSave,slotKeys} from './save-state.mjs';
import {betaId,themeKey,controlsKey,themes,controlStyles} from './livefuse-choice.mjs';

const id='livefuse';
const prefix='tascabit-'+betaId+'-';
const oldSlots=slotKeys(betaId),slots=slotKeys(id);

function convert(raw){
  if(!raw||raw.length>256000)return null;
  try{
    const saved=JSON.parse(raw);
    if(saved.id!==betaId)return null;
    saved.id=id;
    const updated=JSON.stringify(saved);
    return decodeSave(id,updated)?updated:null;
  }catch{return null}
}

function moveMatch(storage){
  const old=oldSlots.map(key=>storage.getItem(key));
  if(!old[0]&&!old[1])return;
  const primary=convert(old[0]),backup=convert(old[1]);
  if(!primary&&!backup)return;
  // Never mix two different matches. A full or read-only store must keep
  // the original until a validated replacement is available.
  const next=[primary??backup,backup,old[2]];
  const current=slots.map(key=>storage.getItem(key));
  if(current.some((v,i)=>v!==null&&v!==next[i]))return;
  for(const i of [2,0,1]){
    if(next[i]!==null&&current[i]===null)storage.setItem(slots[i],next[i]);
  }
  if(slots.every((key,i)=>storage.getItem(key)===next[i])){
    for(const key of oldSlots)storage.removeItem(key);
  }
}

export function migrateBeta(storage){
  for(const key of ['tascabit-last-game','tascabit-new-game-seen']){
    if(storage.getItem(key)===betaId)storage.setItem(key,id);
  }
  for(const [suffix,key,allowed] of [
    ['theme',themeKey,themes.map(t=>t.id)],['controls',controlsKey,controlStyles]
  ]){
    const value=storage.getItem(prefix+suffix);
    if(!allowed.includes(value))continue;
    if(!allowed.includes(storage.getItem(key)))storage.setItem(key,value);
    storage.removeItem(prefix+suffix);
  }
  const score=Number(storage.getItem(prefix+'best'));
  const bestKey='tascabit-livefuse-best';
  if(Number.isSafeInteger(score)&&score>0){
    const current=Number(storage.getItem(bestKey));
    if(!Number.isSafeInteger(current)||score>current)storage.setItem(bestKey,String(score));
    storage.removeItem(prefix+'best');
  }
  moveMatch(storage);
}

if(globalThis.window&&window.self===window.top){
  for(const name of ['localStorage','sessionStorage']){
    try{migrateBeta(globalThis[name])}catch{ /* Storage unavailable. Retry on next load. */ }
  }
}
