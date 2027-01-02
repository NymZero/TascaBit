import {test} from 'node:test';
import assert from 'node:assert/strict';
import {saveKey,slotKeys,readSlot,storeSave,encodeSave,decodeSave,restoreEngine,advanceBoundary} from '../dist/save-state.mjs';
import {checkpoint} from '../dist/checkpoint.mjs';
import {RivieraRun} from '../dist/racing-engine.mjs';
import {PinballGame} from '../dist/pinball-engine.mjs';
import {MazeGame} from '../dist/maze-engine.mjs';
import {BubbleGame} from '../dist/bubble-engine.mjs';
import {BricksGame} from '../dist/bricks-engine.mjs';
import {PatrolGame} from '../dist/patrol-engine.mjs';
import {BlocksGame} from '../dist/blocks-engine.mjs';

const games=['caterpillar','maze','bubble','bricks','patrol','blocks','pinball'];
const ctx=new Proxy({
  createLinearGradient:()=>({addColorStop(){}}),
  createRadialGradient:()=>({addColorStop(){}}),
  measureText:()=>({width:45})
},{get:(target,k)=>target[k]??(()=>{})});

class Element extends EventTarget {
  constructor(id=''){super();this.id=id}
  children=[];style={setProperty(name,value){this[name]=value}};dataset={};textContent='';width=400;height=700;
  classList={remove(){},toggle(){},add(){}};
  setAttribute(k,v){this[k]=v}
  getAttribute(k){return this[k]}
  append(...items){this.children.push(...items)}
  replaceChildren(...items){this.children=items}
  getBoundingClientRect(){return {width:400,height:700,left:0,top:0}}
  getContext(){return ctx}
  querySelector(){return new Element()}
  focus(){}
  remove(){}
  showModal(){this.open=true}
  close(){this.open=false}
  click(){this.dispatchEvent(new Event('click'))}
}

const storage=data=>({
  getItem:k=>data.get(k)??null,
  setItem:(k,v)=>data.set(k,v),
  removeItem:k=>data.delete(k)
});
let visit=0;
function page(data){
  const elements=new Map();
  const el=id=>{
    if(!elements.has(id))elements.set(id,new Element(id));
    return elements.get(id);
  };
  el('best').textContent='000';
  globalThis.localStorage=storage(data);
  globalThis.sessionStorage=storage(new Map());
  globalThis.document=Object.assign(new EventTarget(),{
    body:el('body'),documentElement:el('html'),getElementById:el,querySelector:el,
    createElement:()=>new Element(),createTextNode:s=>s,querySelectorAll:()=>[]
  });
  globalThis.window=Object.assign(new EventTarget(),{confirm:()=>false});
  globalThis.Image=class {width=0};
  let frame;
  globalThis.requestAnimationFrame=cb=>{frame=cb};
  return {el,frame:time=>frame(time),dialog:()=>el('body').children.find(e=>e.open)};
}
async function load(id,data) {
  const ui=page(data);
  await import('../dist/'+id+'.js?visit='+ ++visit);
  return ui;
}

for(const id of games)test(id+' saves on pause and page exit, reloads without advancing, then resumes or restarts',async()=>{
  const key=saveKey(id),best='tascabit-'+id+'-best';
  const data=new Map([[best,'58000'],['tascabit-language','en']]);
  let ui=await load(id,data);
  assert.equal(ui.dialog(),undefined);
  assert.equal(data.has(key),false);
  ui.el('play').click();
  ui.frame(1);
  for(let n=1;n<9;n++)ui.frame(1+40*n);
  ui.el('pause').click();
  assert.ok(decodeSave(id,data.get(key)));
  window.dispatchEvent(new Event('pagehide'));
  const saved=data.get(key),before=decodeSave(id,saved);
  ui=await load(id,data);
  const dialog=ui.dialog();
  assert.ok(dialog?.open);
  ui.frame(40000);
  assert.equal(data.get(key),saved);
  dialog.children.find(e=>e.className==='restart-save').click();
  assert.equal(dialog.open,true);
  assert.equal(data.get(key),saved);
  dialog.children.find(e=>e.className==='continue-save').click();
  assert.equal(ui.el('overlay').hidden,true);
  const after=decodeSave(id,data.get(key));
  if(id==='caterpillar')before.state.phase='running';
  assert.deepEqual(after.state,before.state);
  ui.frame(50000);
  ui.frame(50030);
  document.hidden=true;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.ok(decodeSave(id,data.get(key)));
  ui=await load(id,data);
  let asked=false;
  window.confirm=()=>{asked=true;return true};
  ui.dialog().children.find(e=>e.className==='restart-save').click();
  assert.ok(asked);
  assert.equal(ui.el('overlay').hidden,true);
  assert.equal(decodeSave(id,data.get(key)).state.score,0);
  assert.equal(data.get(best),'58000');
  assert.equal(data.get('tascabit-language'),'en');
});

function roundtrip(id,engine,angle){
  const saved=decodeSave(id,encodeSave(id,engine,angle));
  assert.ok(saved,id);
  const restored=restoreEngine(new engine.constructor(),saved);
  assert.equal(restored.events.length,0);
  assert.deepEqual(JSON.parse(encodeSave(id,restored,angle)).state,JSON.parse(encodeSave(id,engine,angle)).state);
  return restored;
}
test('multiball on a live ramp restores the ramp by reference',()=>{
  const game=new PinballGame();
  game.launch();game.special=0;game.enterRamp(game.ball,game.ramps[0]);
  const copy=roundtrip('pinball',game);
  assert.equal(copy.ball.ride.ramp,copy.ramps[0]);
  assert.ok(copy.extra);
  copy.update(.02);
  assert.ok(copy.ball.ride.distance>0);
});
test('maze items and thresholds keep collection types, velocities, positions and timers',()=>{
  const game=new MazeGame(()=>.33);
  for(let i=0;i<60;i++)game.update(.04);
  game.bonusMilestones.add(70);
  const copy=roundtrip('maze',game);
  assert.ok(copy.items instanceof Map && copy.bonusMilestones.has(70));
  copy.update(.01);
});
test('mid-flight bubble, active brick bonuses, projectiles and falling pieces survive reload',()=>{
  const b=new BubbleGame();
  b.height=610; // Simulate a pre-update board with a device-specific height.
  b.launch(-1.3);b.update(.03);
  const copy=roundtrip('bubble',b,-1.3);
  assert.ok(copy.grid instanceof Map);
  copy.update(.02);assert.notEqual(copy.flight.y,b.flight.y);
  const a=new BricksGame();
  a.launch();a.collect('M');a.collect('L');a.collect('E');a.update(.04);
  const bricks=roundtrip('bricks',a);
  assert.equal(bricks.balls.length,3);assert.ok(bricks.laserTime&&bricks.wideTime);
  const i=new PatrolGame();i.start();i.update(.03,{fire:true});
  i.shields[0].alive=false;
  const patrol=roundtrip('patrol',i);
  assert.equal(patrol.shots.length,1);
  const t=new BlocksGame();t.hardDrop();t.rotate();t.update(.08);
  const blocks=roundtrip('blocks',t);
  assert.ok(blocks.fits());assert.deepEqual(blocks.queue,t.queue);
});
test('between lives or levels, advance exactly once',()=>{
  for(const [id,Game] of [['pinball',PinballGame],['bricks',BricksGame],['maze',MazeGame]]){
    const game=new Game();game.lives=2;game.phase='lost';game.score=40;
    const copy=roundtrip(id,game);
    advanceBoundary(copy);assert.equal(copy.lives,2);assert.notEqual(copy.phase,'lost');
    assert.equal(copy.score,40);
  }
  for(const [id,Game] of [['bricks',BricksGame],['maze',MazeGame],['bubble',BubbleGame]]){
    const game=new Game();game.phase='won';
    const copy=roundtrip(id,game,-1.5);
    advanceBoundary(copy);advanceBoundary(copy);assert.equal(copy.level,2);
  }
});
test('periodic writes, game over cleanup and cached pages cannot overwrite a newer save',()=>{
  const data=new Map(),key=saveKey('blocks');
  page(data);
  const a=new BlocksGame();
  const options={phase:()=>a.phase,state:()=>a};
  const first=checkpoint('blocks',options);
  first.begin();first.tick(1,true);
  a.score=30;first.tick(2000,true);
  assert.equal(decodeSave('blocks',data.get(key)).state.score,0);
  first.tick(3010,true);
  assert.equal(decodeSave('blocks',data.get(key)).state.score,30);
  const other=encodeSave('blocks',new BlocksGame());
  data.set(key,other);
  first.save();
  assert.equal(data.get(key),other);
  data.clear();
  const second=checkpoint('blocks',options);
  second.begin();
  a.phase='over';second.tick(3050,false);
  assert.equal(data.has(key),false);
  window.dispatchEvent(new Event('pagehide'));
  assert.equal(data.has(key),false);
});
test('home badge follows the right slot, including history navigation and malformed saves',async()=>{
  const data=new Map(),key=saveKey('blocks');
  page(data);
  const cards=games.map(id=>Object.assign(new Element(),{dataset:{game:id}}));
  document.querySelectorAll=()=>cards;
  await import('../dist/saved-home.mjs');
  const visible=()=>cards.filter(c=>!c.children[0].hidden).map(c=>c.dataset.game);
  assert.deepEqual(visible(),[]);
  data.set(key,encodeSave('blocks',new BlocksGame()));
  data.set(saveKey('bubble'),'{bad');
  window.dispatchEvent(new Event('pageshow'));
  assert.deepEqual(visible(),['blocks']);
  data.delete(key);
  window.dispatchEvent(Object.assign(new Event('storage'),{key}));
  assert.deepEqual(visible(),[]);
});

test('a blocked persistent store falls back to the tab without losing other games',async t=>{
  const data=new Map(), tab=new Map();
  page(data);
  globalThis.sessionStorage=storage(tab);
  localStorage.setItem=()=>{throw Error('blocked')};
  t.mock.method(globalThis,'setTimeout',()=>0);
  const a=new BlocksGame(),b=new PinballGame();
  const first=checkpoint('blocks',{state:()=>a,phase:()=>a.phase});
  const second=checkpoint('pinball',{state:()=>b,phase:()=>b.phase});
  first.begin();second.begin();
  assert.ok(decodeSave('pinball',tab.get(saveKey('pinball'))));
  assert.ok(decodeSave('blocks',tab.get(saveKey('blocks'))));
  b.phase='over';second.save();
  assert.equal(tab.has(saveKey('pinball')),false);
  assert.ok(tab.has(saveKey('blocks')));
  sessionStorage.setItem=()=>{throw Error('blocked')};
  assert.doesNotThrow(()=>first.save());
});

test('wrong versions and malformed values cannot open the resume prompt',async()=>{
  const key=saveKey('blocks'),data=new Map();
  const raw=encodeSave('blocks',new BlocksGame());
  assert.equal(decodeSave('caterpillar',raw),null);
  for(const broken of ['bad',raw.replace('"version":1','"version":9'),raw.replace('"score":0','"score":-1')]){
    data.clear();
    data.set(key,broken);
    const ui=await load('blocks',data);
    const dialog=ui.dialog();
    assert.ok(dialog);
    assert.ok(!dialog.children.some(e=>e.className==='continue-save'));
    const discard=dialog.children.find(e=>e.className==='restart-save');
    discard.click();
    assert.equal(data.get(key),broken);
    window.confirm=()=>true;
    discard.click();
    assert.equal(data.has(key),false);
    ui.el('play').click();
    assert.ok(decodeSave('blocks',data.get(key)));
  }
});

test('all seven games accept legacy saves but reject unsafe nested data',async()=>{
  const damage={
    caterpillar:s=>s.caterpillar[1]=s.caterpillar[0],
    maze:s=>s.guards[0].to={x:0,y:0},
    blocks:s=>s.active.matrix=[[1]],
    patrol:s=>s.shields[0].alive='yes',
    bubble:s=>s.grid.push(s.grid[0]),
    bricks:s=>s.bricks[0].w=-3,
    pinball:s=>s.ramps[0].path[0]=null
  };
  for (const id of games){
    const data=new Map(),ui=await load(id,data);
    ui.el('play').click();
    const legacy=JSON.parse(data.get(saveKey(id)));
    delete legacy.revision;
    assert.ok(decodeSave(id,JSON.stringify(legacy)),id);
    damage[id](legacy.state);
    assert.equal(decodeSave(id,JSON.stringify(legacy)),null,id);
  }
});

const clickChoice=(ui,cls)=>ui.dialog().children.find(el=>el.className===cls).click();
test('a damaged primary offers the previous distinct save even after repeated exits',async()=>{
  const [key,backup]=slotKeys('blocks'),data=new Map();
  page(data);
  const a=new BlocksGame(), slot=checkpoint('blocks',{state:()=>a,phase:()=>a.phase});
  slot.begin();
  a.hardDrop();slot.save();
  const score=a.score;
  a.hardDrop();slot.save();
  window.dispatchEvent(new Event('pagehide'));
  assert.equal(decodeSave('blocks',data.get(backup)).state.score,score);
  data.set(key,'{broken');
  const ui=await load('blocks',data);
  assert.ok(ui.dialog().children.some(e=>e.className==='save-notice'));
  clickChoice(ui,'continue-save');
  assert.equal(decodeSave('blocks',data.get(key)).state.score,score);
  assert.ok(decodeSave('blocks',data.get(backup)));
  const next=await load('blocks',data);
  window.confirm=()=>true;
  clickChoice(next,'restart-save');
  assert.equal(decodeSave('blocks',data.get(backup)).state.score,0);
});

test('if both copies fail, discarding damages no other game or record',async()=>{
  const [primary,backup]=slotKeys('pinball');
  const data=new Map([[primary,'bad'],[backup,'bad'],['tascabit-pinball-best','52000'],[saveKey('caterpillar'),'other']]);
  const ui=await load('pinball',data);
  window.confirm=()=>true;
  clickChoice(ui,'restart-save');
  assert.equal(ui.dialog(),undefined);
  assert.deepEqual([...data],[['tascabit-pinball-best','52000'],[saveKey('caterpillar'),'other']]);
});

async function privacy(data,tab=new Map()){
  const ui=page(data);
  globalThis.sessionStorage=storage(tab);
  await import('../dist/privacy.mjs?visit='+ ++visit);
  return async id=>{
    ui.el(id).click();
    await new Promise(resolve=>setImmediate(resolve));
    return ui.el('privacy-status').textContent;
  };
}

test('delete saves and erase app data require independent confirmation, scoped to TascaBit',async()=>{
  const other=[['pomodoro','x'],['tascabit-other-best','123'],['tascabit-save-unrelated','keep']];
  const cabinets=[...games,'racing','livefuse'];
  const prefs=['sound','language','home-theme','app-icon','last-game','caterpillar-arrows','maze-arrows',
    'pinball-theme','brick-theme','block-theme','patrol-theme','bubble-theme','maze-theme','racing-theme','livefuse-theme','livefuse-controls',
    'install-guide-seen','new-game-seen','game-update-seen',...cabinets.map(id=>id+'-best')].map(k=>['tascabit-'+k,'1']);
  const saves=cabinets.flatMap(slotKeys).map(k=>[k,'test']);
  const all=[...other,...prefs,...saves],data=new Map(all),tab=new Map(all);
  const click=await privacy(data,tab);
  await click('delete-saves');await click('delete-all');
  assert.deepEqual([...data],all);
  assert.deepEqual([...tab],all);
  window.confirm=()=>true;
  assert.match(await click('delete-saves'),/eliminate/);
  for (const store of [data,tab]){
    assert.deepEqual([...store],[...other,...prefs]);
    for (const [k,v] of saves)store.set(k,v);
  }
  assert.match(await click('delete-all'),/cancellati/);
  assert.deepEqual([...data],other);
  assert.deepEqual([...tab],other);
});

test('resetting scores leaves a resumed score at zero on the leaderboard until new points',async()=>{
  const data=new Map(),best='tascabit-blocks-best';
  let ui=await load('blocks',data);
  ui.el('play').click();ui.el('drop').click();ui.el('pause').click();
  const before=Number(data.get(best));
  assert.ok(before>0);
  const click=await privacy(data);
  window.confirm=()=>true;
  await click('reset-records');
  ui=await load('blocks',data);
  clickChoice(ui,'continue-save');
  ui.frame(1);
  assert.equal(readSlot('blocks').saved.state.score,before);
  assert.equal(data.has(best),false);
  assert.equal(Number(ui.el('best').textContent),0);
  ui.el('drop').click();
  assert.ok(Number(data.get(best))>before);
});

test('partial browser denial reports incomplete deletion and still clears accessible keys',async()=>{
  const [primary,backup]=slotKeys('bubble'),data=new Map([[primary,'1'],[backup,'2']]);
  const click=await privacy(data);
  window.confirm=()=>true;
  localStorage.removeItem=k=>{if(k===primary)throw Error('denied');data.delete(k)};
  assert.match(await click('delete-saves'),/incompleta/);
  assert.deepEqual([...data],[[primary,'1']]);
});

test('saving from a stale tab pauses it and never overwrites newer progress, even on exit',()=>{
  const data=new Map(),ui=page(data),a=new BlocksGame();
  let paused=0;
  const options={state:()=>a,phase:()=>a.phase,pause:()=>paused++};
  const first=checkpoint('blocks',options),second=checkpoint('blocks',options);
  first.begin();
  const raw=data.get(saveKey('blocks'));
  second.begin();
  assert.equal(paused,1);
  assert.ok(ui.dialog().children.some(e=>e.className==='save-notice'));
  clickChoice(ui,'restart-save');
  a.hardDrop();second.save(true);
  assert.equal(data.get(saveKey('blocks')),raw);
});

test('session-only copy cannot overwrite a more recent shared game after quota recovery',t=>{
  t.mock.method(globalThis,'setTimeout',()=>0);
  const data=new Map(),ui=page(data),a=new BlocksGame();
  const first=checkpoint('blocks',{state:()=>a,phase:()=>a.phase});
  first.begin();a.hardDrop();
  const setter=localStorage.setItem,tab=sessionStorage;
  localStorage.setItem=()=>{throw Error('quota')};
  first.save();
  assert.equal(readSlot('blocks').temporary,true);
  localStorage.setItem=setter;
  globalThis.sessionStorage=storage(new Map());
  const b=new BlocksGame();
  b.hardDrop();b.hardDrop();
  const newer=encodeSave('blocks',b);
  assert.equal(storeSave('blocks',newer),'local');
  globalThis.sessionStorage=tab;
  assert.equal(readSlot('blocks').stale,true);
  assert.equal(readSlot('blocks').raw,newer);
  first.save();window.dispatchEvent(new Event('pagehide'));
  assert.ok(ui.dialog()?.open);
  assert.equal(data.get(saveKey('blocks')),newer);
});

test('a deletion in another tab stops a pending tab-only save and clears session copies',t=>{
  t.mock.method(globalThis,'setTimeout',()=>0);
  const ui=page(new Map()),tab=new Map(),game=new BlocksGame();
  globalThis.sessionStorage=storage(tab);
  localStorage.setItem=()=>{throw Error('quota')};
  const slot=checkpoint('blocks',{state:()=>game,phase:()=>game.phase});
  slot.begin();
  assert.ok(tab.has(saveKey('blocks')));
  window.dispatchEvent(Object.assign(new Event('storage'),{key:'tascabit-privacy-action',newValue:'saves'}));
  slot.save(true);
  assert.ok(ui.dialog()?.open);
  assert.equal(tab.size,0);
});

test('all four flippers can reach their upper stop while a game is being saved',()=>{
  const game=new PinballGame();
  game.launch();game.setFlippers(true,true);
  game.update(.05);game.update(.05);
  const loaded=restoreEngine(new PinballGame(),decodeSave('pinball',encodeSave('pinball',game)));
  assert.deepEqual(loaded.flippers,game.flippers);
  assert.ok(!loaded.left&&!loaded.right);
});

test('queued saves cannot revive a deleted game, including during page exit',t=>{
  const data=new Map(),ui=page(data),a=new BlocksGame(),pending=[];
  const old=Object.getOwnPropertyDescriptor(globalThis,'navigator');
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{locks:{
    request:(name,fn)=>new Promise(resolve=>pending.push(()=>resolve(fn())))
  }}});
  t.after(()=>old?Object.defineProperty(globalThis,'navigator',old):delete globalThis.navigator);
  const slot=checkpoint('blocks',{state:()=>a,phase:()=>a.phase});
  slot.begin();pending.shift()();
  a.hardDrop();slot.save();
  data.clear();
  window.dispatchEvent(new Event('pagehide'));
  pending.shift()();
  assert.ok(ui.dialog()?.open);
  assert.equal(data.size,0);
});

test('damaged tab copies still allow recovery from matching persistent storage',()=>{
  const data=new Map(),tab=new Map(),g=new BlocksGame();
  page(data);
  globalThis.sessionStorage=storage(tab);
  const [key,backup]=slotKeys('blocks');
  const first=encodeSave('blocks',g);
  assert.equal(storeSave('blocks',first),'local');
  const setter=localStorage.setItem;
  localStorage.setItem=()=>{throw Error('quota')};
  g.hardDrop();
  assert.equal(storeSave('blocks',encodeSave('blocks',g)),'tab');
  tab.set(key,'damaged');tab.set(backup,'damaged');
  assert.equal(readSlot('blocks').recovered,true);
  assert.equal(readSlot('blocks').validRaw,first);
  localStorage.setItem=setter;
  assert.equal(storeSave('blocks',first),'local');
  assert.equal(data.get(backup),first);
  assert.equal(tab.size,0);
});

test('Racing restart discards both copies before countdown but respects newer saves',()=>{
  const data=new Map(),ui=page(data),r=new RivieraRun();
  const slot=checkpoint('racing',{state:()=>r,phase:()=>r.phase});
  r.start();
  slot.begin();
  r.step();
  slot.save(true);
  assert.ok(readSlot('racing').backup);
  assert.equal(slot.discard(),true);
  window.dispatchEvent(new Event('pagehide'));
  assert.equal(data.size,0);

  slot.begin();
  r.step();
  const newer=encodeSave('racing',r);
  storeSave('racing',newer);
  assert.equal(slot.discard(),false);
  assert.ok(ui.dialog()?.open);
  assert.equal(readSlot('racing').raw,newer);
});

test('Live Fuse plays in three control modes and resumes the same match across skins',async()=>{
  const data=new Map([['tascabit-racing-best','7420']]);
  const key=saveKey('livefuse');
  const current=()=>decodeSave('livefuse',data.get(key)).state;
  async function visitCabinet(){
    const ui=page(data);
    Object.assign(globalThis,{
      Image:class {set src(v){queueMicrotask(()=>this.onload())}},
      location:{search:''},matchMedia:()=>({matches:false}),
      ResizeObserver:class {observe(){}},cancelAnimationFrame(){}
    });
    for(const [id,values] of [['themes',['mine','factory']],['schemes',['classic','hybrid','touch']]]){
      ui.el(id).append(...values.map(value=>Object.assign(ui.el(value),{value})));
    }
    const padRight=Object.assign(ui.el('right'),{dataset:{dir:'1'}});
    ui.el('pad').append(padRight);
    document.elementFromPoint=()=>({closest:()=>padRight});
    ui.el('pad').setPointerCapture=ui.el('arena').setPointerCapture=()=>{};
    await import('../dist/livefuse.js?visit='+ ++visit);
    await new Promise(resolve=>setImmediate(resolve));
    return ui;
  }
  let ui=await visitCabinet();
  const tap=(id,type,x=80,y=80)=>ui.el(id).dispatchEvent(Object.assign(new Event(type),{pointerId:1,button:0,clientX:x,clientY:y}));
  const click=id=>ui.el(id).click();
  assert.equal(ui.el('play').disabled,false);
  click('play');
  tap('pad','pointerdown');ui.frame(performance.now()+100);
  tap('pad','lostpointercapture');
  click('pull');
  assert.equal(current().player.place,current().home+1);
  click('hybrid');click('factory');click('play');
  tap('arena','pointerdown');tap('arena','pointerup');
  tap('charge','pointerdown');
  tap('arena','pointerdown');tap('arena','pointermove',20);
  ui.frame(performance.now()+100);tap('arena','pointerup',20);
  click('pause');
  assert.equal(current().bombs.length,1);
  assert.equal(current().player.place,current().home);
  click('touch');click('play');
  tap('arena','pointerdown');tap('arena','pointerup');
  window.dispatchEvent(new Event('blur'));
  assert.equal(current().bombs.length,2);
  const state=current();
  ui=await visitCabinet();
  clickChoice(ui,'continue-save');
  assert.equal(ui.el('cabinet').dataset.theme,'factory');
  assert.equal(ui.el('cabinet').dataset.style,'touch');
  assert.equal(ui.el('menu').hidden,false);
  assert.deepEqual(current(),state);
  click('mine');click('play');
  window.dispatchEvent(Object.assign(new Event('keydown'),{code:'ArrowUp'}));
  ui.frame(performance.now()+100);
  window.dispatchEvent(new Event('pagehide'));
  assert.ok(current().ticks>state.ticks);
  assert.equal(data.get('tascabit-racing-best'),'7420');
});

test('Live Fuse consumes a quick turn once and keeps two-finger gestures independent',async()=>{
  for(const theme of ['mine','factory']){
    const data=new Map([['tascabit-livefuse-theme',theme]]);
    const ui=page(data),el=ui.el;
    Object.assign(globalThis,{
      Image:class {set src(v){queueMicrotask(()=>this.onload())}},
      location:{search:''},matchMedia:()=>({matches:false}),
      ResizeObserver:class {observe(){}},cancelAnimationFrame(){}
    });
    for(const [id,values] of [['themes',['mine','factory']],['schemes',['classic','hybrid','touch']]]){
      el(id).append(...values.map(value=>Object.assign(el(value),{value})));
    }
    const pad=el('pad');
    pad.getBoundingClientRect=()=>({left:0,top:0,width:120,height:120});
    pad.setPointerCapture=el('arena').setPointerCapture=()=>{};
    document.elementFromPoint=()=>pad;
    pad.closest=()=>null;
    await import('../dist/livefuse.js?visit='+ ++visit);
    await new Promise(resolve=>setImmediate(resolve));
    const input=(id,type,x,pointerId=1)=>el(id).dispatchEvent(Object.assign(new Event(type),{
      pointerId,button:0,clientX:x,clientY:60
    }));
    const saved=()=>decodeSave('livefuse',data.get(saveKey('livefuse'))).state;
    const frame=()=>ui.frame(now+=50);
    el('play').click();
    let now=performance.now();
    input('pad','pointerdown',105);
    frame();
    input('pad','pointerup',105);
    // Tap the other way during a step, then wait long enough for an unwanted repeat.
    input('pad','pointerdown',15);
    input('pad','pointerup',15);
    for(let i=0;i<8;i++)frame();
    el('pause').click();
    assert.equal(saved().player.place,saved().home);
    el('touch').click();el('play').click();now=performance.now();
    input('arena','pointerdown',80);
    input('arena','pointermove',109);
    input('arena','pointerdown',40,2);
    input('arena','pointercancel',40,2);
    assert.equal(el('cabinet').dataset.direction,'1');
    frame(); // Leave the starting cell free for the quick return.
    input('arena','pointerdown',40,3);
    input('arena','pointerup',40,3);
    input('arena','lostpointercapture',109);
    assert.equal(el('cabinet').dataset.direction,'0');
    input('arena','pointerdown',80,4);
    input('arena','pointerup',55,4);
    for(let i=0;i<8;i++)frame();
    el('pause').click();
    const after=saved();
    assert.equal(after.player.place,after.home);
    assert.equal(after.bombs.length,1);
    assert.equal(after.bombs[0].place,after.home+1);
    assert.equal(el('cabinet').dataset.theme,theme);
    assert.equal(el('power').getAttribute('aria-label'),'Cariche disponibili 1 su 2. Raggio 2.');
  }
});
