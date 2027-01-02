// SPDX-License-Identifier: GPL-3.0-or-later
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LiveFuse} from '../dist/livefuse-engine.mjs';
import {betaId,themeKey,controlsKey} from '../dist/livefuse-choice.mjs';
import {migrateBeta} from '../dist/livefuse-beta.mjs';
import {decodeSave,encodeSave,slotKeys,restoreEngine,readSlot,eraseSlot} from '../dist/save-state.mjs';
import {clearData} from '../dist/clear-data.mjs';

const id='livefuse', prefix='tascabit-'+betaId+'-';
const old=slotKeys(betaId),active=slotKeys(id);
const score='tascabit-livefuse-best';
const storage=(entries=[])=>{
  const data=new Map(entries);
  return {data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
};
const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');

test('home, play page and translated titles use the same cabinet',()=>{
  const home=read('index.html'),page=read('livefuse.html'),en=JSON.parse(read('languages/en.json'));
  for(const html of [home,page]){
    assert.ok(html.includes('src="livefuse-beta.mjs"'));
    assert.ok(html.indexOf('livefuse-beta.mjs')<html.indexOf('language.mjs'));
  }
  assert.match(home,/href="livefuse.html"[^>]+data-game="livefuse"[^>]+>[^]*?class="name">Dinamite<\/span>/);
  assert.match(page,/<span class="sr">Dinamite<\/span>/);
  assert.equal(en.Dinamite,'Live Fuse');
  assert.equal(en['Dinamite · Miniera — TascaBit'],'Live Fuse · Mine — TascaBit');
  assert.equal(en['Dinamite · Fabbrica — TascaBit'],'Live Fuse · Factory — TascaBit');
  assert.equal(en['Arena di Dinamite'],'Live Fuse arena');
  assert.equal(en['Tema di Dinamite'],'Live Fuse theme');
});

test('both checkpoints retain game state and revision, with no second welcome',()=>{
  const game=new LiveFuse(12);
  const backup=encodeSave(betaId,game);
  game.plant();
  for(let i=0;i<36;i++)game.step(1);
  const match=encodeSave(betaId,game);
  const s=storage([[old[0],match],[old[1],backup],[prefix+'theme','factory'],[prefix+'controls','hybrid'],
    [prefix+'best','27000'],['tascabit-last-game',betaId],['tascabit-new-game-seen',betaId],['tascabit-bubble-best','45']]);
  migrateBeta(s);
  for(const [i,raw] of [match,backup].entries()){
    assert.equal(s.getItem(old[i]),null);
    const saved=decodeSave(id,s.getItem(active[i]));
    assert.deepEqual(saved,{...JSON.parse(raw),id});
    assert.equal(restoreEngine(new LiveFuse(),saved).ticks,i?0:36);
  }
  assert.equal(s.getItem(themeKey),'factory');
  assert.equal(s.getItem(controlsKey),'hybrid');
  assert.equal(s.getItem(score),'27000');
  assert.equal(s.getItem('tascabit-bubble-best'),'45');
  for(const k of ['tascabit-last-game','tascabit-new-game-seen'])assert.equal(s.getItem(k),id);
  const after=[...s.data];
  migrateBeta(s);
  assert.deepEqual([...s.data],after);
});

test('temporary saves still match their shared revisions and privacy reset clears both sets of keys',async()=>{
  const a=encodeSave(betaId,new LiveFuse(8)),b=encodeSave(betaId,new LiveFuse(9));
  const local=storage([[old[0],a],[old[1],a],['unrelated','keep']]);
  const revision=JSON.parse(a).revision;
  const tab=storage([[old[0],b],[old[2],JSON.stringify([revision,revision])]]);
  globalThis.window=new EventTarget();
  globalThis.localStorage=local;
  globalThis.sessionStorage=tab;
  migrateBeta(local);migrateBeta(tab);
  const slot=readSlot(id);
  assert.ok(slot.temporary&&!slot.stale);
  assert.equal(slot.saved.state.level,9);
  local.setItem(prefix+'best','10');
  local.setItem(old[1],a);
  tab.setItem(prefix+'controls','touch');
  await clearData(true);
  assert.deepEqual([...local.data],[['unrelated','keep']]);
  assert.equal(tab.data.size,0);
});

test('a blocked write retains the old save and a valid backup can recover a damaged primary',()=>{
  const raw=encodeSave(betaId,new LiveFuse(5));
  const s=storage([[old[0],'broken'],[old[1],raw]]);
  const write=s.setItem;
  s.setItem=()=>{throw Error('quota')};
  assert.throws(()=>migrateBeta(s),/quota/);
  assert.equal(s.getItem(old[1]),raw);
  s.setItem=write;
  migrateBeta(s);
  assert.equal(decodeSave(id,s.getItem(active[0])).state.level,5);
});

test('a newer game, control preference and higher record take precedence',()=>{
  const raw=encodeSave(id,new LiveFuse(15));
  const s=storage([[old[0],encodeSave(betaId,new LiveFuse(2))],[active[0],raw],
    [controlsKey,'touch'],[prefix+'controls','hybrid'],[score,'900'],[prefix+'best','30'],
    ['tascabit-last-game','racing'],[prefix+'theme','invalid']]);
  migrateBeta(s);
  assert.equal(s.getItem(active[0]),raw);
  assert.equal(s.getItem(active[1]),null);
  assert.equal(s.getItem(controlsKey),'touch');
  assert.equal(s.getItem(themeKey),null);
  assert.equal(s.getItem(score),'900');
  assert.equal(s.getItem('tascabit-last-game'),'racing');
});

test('ending a match cannot bring back a leftover beta backup',()=>{
  const local=storage([[active[0],encodeSave(id,new LiveFuse(8))],
    [old[1],encodeSave(betaId,new LiveFuse(2))]]);
  globalThis.localStorage=local;
  globalThis.sessionStorage=storage();
  assert.ok(eraseSlot(id));
  migrateBeta(local);
  assert.equal(readSlot(id).saved,null);
});
