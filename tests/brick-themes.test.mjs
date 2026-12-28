import test from 'node:test';
import assert from 'node:assert/strict';
import {brickKey,readBrickTheme,setupBrickThemes} from '../dist/brick-themes.mjs';
import {BricksGame} from '../dist/bricks-engine.mjs';

// Exercise the real controllers and renderer without a browser or external dependencies.
const values=new Map([['tascabit-pinball-theme','temple-prowl'],['tascabit-bricks-best','7300']]);
globalThis.localStorage={
  getItem:key=>values.get(key)??null,
  setItem:(key,value)=>values.set(key,value),
  removeItem:key=>values.delete(key)
};
const context=new Proxy({}, {get:(target,key)=>target[key]??(()=>{})});
class Element extends EventTarget {
  children=[];
  dataset={};
  classList={remove(){}};
  textContent='';
  width=300;
  getBoundingClientRect(){return {width:390,height:700}}
  append(...items){this.children.push(...items)}
  getContext(){return context}
  setAttribute(name,value){this[name]=value}
  querySelector(){return byId('brick-grid').children.find(b=>b['aria-pressed']==='true')}
  focus(){}
  click(){this.dispatchEvent(new Event('click'))}
  showModal(){this.open=true}
  close(){this.open=false}
}
const elements=new Map();
function byId(key){
  if(!elements.has(key))elements.set(key,new Element());
  return elements.get(key);
}
globalThis.document=Object.assign(new EventTarget(),{
  documentElement:new Element(),createElement:()=>new Element(),
  getElementById:byId,querySelector:byId
});
globalThis.window=Object.assign(new EventTarget(),{confirm:()=>true});
globalThis.Image=class {width=0};
let frame;
globalThis.requestAnimationFrame=callback=>{frame=callback};
const selected=()=>document.documentElement.dataset.bricks;

test('home, persistence, invalid settings and preference reset',async()=>{
  values.set(brickKey,'invalid');
  await import('../dist/brick-home.mjs');
  assert.equal(selected(),'quasar-dock');
  const [quasar,pagoda]=byId('brick-grid').children;
  pagoda.click();
  assert.equal(quasar['aria-pressed'],'false');
  assert.equal(pagoda['aria-pressed'],'true');
  assert.equal(readBrickTheme().id,'pagoda-splash');
  assert.equal(byId('.bricks .description').textContent,'Pagoda Splash');
  values.delete(brickKey);
  window.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}));
  assert.equal(selected(),'quasar-dock');
  pagoda.click();
  await import('../dist/privacy.mjs');
  byId('reset-settings').click();
  await Promise.resolve();
  assert.equal(selected(),'quasar-dock');
  assert.equal(values.has(brickKey),false);
  assert.equal(values.get('tascabit-bricks-best'),'7300');
});

test('changing theme while paused preserves the running instance, score, bonuses and record',async t=>{
  elements.clear();
  values.set('tascabit-pinball-theme','temple-prowl');
  values.set(brickKey,'pagoda-splash');
  byId('best').textContent='000000';
  const update=t.mock.method(BricksGame.prototype,'update');
  await import('../dist/bricks.js');
  assert.equal(byId('logo')['aria-label'],'Pagoda Splash');
  byId('play').click();
  frame(100);
  const game=update.mock.calls[0].this;
  game.launch();
  game.wideTime=9;
  game.score=180;
  frame(120);
  byId('pause').click();
  const state=JSON.stringify(game);
  byId('brick-open').click();
  byId('brick-grid').children[0].click();
  document.dispatchEvent(Object.assign(new Event('keydown'),{key:'Escape'}));
  byId('brick-done').click();
  frame(160);
  assert.equal(byId('overlay').hidden,false);
  assert.equal(byId('eyebrow').textContent,'QUASAR DOCK');
  assert.equal(JSON.stringify(game),state);
  assert.equal(update.mock.calls.length,2);
  assert.equal(byId('best').textContent,'007300');
  assert.equal(values.get('tascabit-pinball-theme'),'temple-prowl');
  assert.equal(values.get(brickKey),'quasar-dock');
  byId('play').click();
  frame(180);
  assert.equal(update.mock.calls.length,3);
  assert.equal(update.mock.calls.at(-1).this,game);
});

test('switches locally even when storage is disabled',t=>{
  for(const key of ['getItem','setItem'])t.mock.method(localStorage,key,()=>{throw new Error('blocked')});
  elements.clear();
  setupBrickThemes(()=>{});
  assert.equal(readBrickTheme().id,'quasar-dock');
  byId('brick-grid').children[1].click();
  assert.equal(selected(),'pagoda-splash');
  assert.match(byId('brick-status').textContent,/solo qui/);
});
