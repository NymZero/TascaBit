import test from 'node:test';
import assert from 'node:assert/strict';
import {bubbleKey,readBubbleTheme,setupBubbleThemes} from '../dist/bubble-themes.mjs';
import {BubbleGame} from '../dist/bubble-engine.mjs';

// Exercise the real controllers and renderer without a browser or external dependencies.
const values=new Map([['tascabit-pinball-theme','temple-prowl'],['tascabit-bubble-best','7300']]);
globalThis.localStorage={
  getItem:key=>values.get(key)??null,
  setItem:(key,value)=>values.set(key,value),
  removeItem:key=>values.delete(key)
};
const context=new Proxy({}, {get:(target,key)=>target[key]??(()=>{})});
class Element extends EventTarget {
  children=[];
  dataset={};
  style={};
  height=270;
  classList={remove(){}};
  textContent='';
  width=400;
  getBoundingClientRect(){return {width:390,height:700}}
  append(...items){this.children.push(...items)}
  getContext(){return context}
  setAttribute(name,value){this[name]=value}
  querySelector(q){if(q==='span')return byId('pause-label');return byId('bubble-grid').children.find(b=>b['aria-pressed']==='true')}
  setPointerCapture(id){this.pointer=id}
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
const selected=()=>document.documentElement.dataset.bubble;

test('home, persistence, invalid settings and preference reset',async()=>{
  values.set(bubbleKey,'invalid');
  await import('../dist/bubble-home.mjs');
  assert.equal(selected(),'bumble-blips');
  const [bumble,moon]=byId('bubble-grid').children;
  moon.click();
  assert.equal(bumble['aria-pressed'],'false');
  assert.equal(moon['aria-pressed'],'true');
  assert.equal(readBubbleTheme().id,'moon-fair');
  assert.equal(byId('.bubble .description').textContent,'Moon Fair');
  values.delete(bubbleKey);
  window.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}));
  assert.equal(selected(),'bumble-blips');
  moon.click();
  await import('../dist/privacy.mjs');
  byId('reset-settings').click();
  await Promise.resolve();
  assert.equal(selected(),'bumble-blips');
  assert.equal(values.has(bubbleKey),false);
  assert.equal(values.get('tascabit-bubble-best'),'7300');
});

test('changing theme while paused preserves the running instance, grid, score, current shot and record',async t=>{
  elements.clear();
  values.set('tascabit-pinball-theme','temple-prowl');
  values.set(bubbleKey,'moon-fair');
  byId('best').textContent='000000';
  values.set('tascabit-brick-theme','pagoda-splash');
  const update=t.mock.method(BubbleGame.prototype,'update');
  await import('../dist/bubble.js');
  assert.equal(byId('logo')['aria-label'],'Moon Fair');
  byId('play').click();
  assert.equal(byId('pause').dataset.paused,'false');
  frame(100);
  const game=update.mock.calls[0].this;
  const canvas=byId('canvas');
  const pointer=(type,x)=>canvas.dispatchEvent(Object.assign(new Event(type),{
    isPrimary:true,button:0,pointerId:42,clientX:x,clientY:100
  }));
  canvas.getBoundingClientRect=()=>({left:0,top:0,width:390,height:700});
  pointer('pointerdown',152);
  pointer('pointerup',152);
  frame(117);
  assert.ok(game.flight);
  game.misses=2;
  game.score=180;
  frame(120);
  byId('pause').click();
  assert.equal(byId('pause').dataset.paused,'true');
  const state=JSON.stringify({...game,grid:[...game.grid]});
  byId('bubble-open').click();
  byId('bubble-grid').children[0].click();
  document.dispatchEvent(Object.assign(new Event('keydown'),{key:'Escape'}));
  byId('bubble-done').click();
  frame(160);
  assert.equal(byId('overlay').hidden,false);
  assert.equal(byId('eyebrow').textContent,'Bumble Blips');
  assert.match(byId('message').textContent,/Mira/);
  assert.equal(JSON.stringify({...game,grid:[...game.grid]}),state);
  assert.equal(update.mock.calls.length,3);
  assert.equal(byId('best').textContent,'007300');
  assert.equal(values.get('tascabit-brick-theme'),'pagoda-splash');
  assert.equal(values.get('tascabit-pinball-theme'),'temple-prowl');
  assert.equal(values.get(bubbleKey),'bumble-blips');
  byId('play').click();
  assert.equal(byId('pause').dataset.paused,'false');
  frame(180);
  assert.equal(update.mock.calls.length,4);
  assert.equal(update.mock.calls.at(-1).this,game);
});

test('switches locally even when storage is disabled',t=>{
  for(const key of ['getItem','setItem'])t.mock.method(localStorage,key,()=>{throw new Error('blocked')});
  elements.clear();
  setupBubbleThemes(()=>{});
  assert.equal(readBubbleTheme().id,'bumble-blips');
  byId('bubble-grid').children[1].click();
  assert.equal(selected(),'moon-fair');
  assert.match(byId('bubble-status').textContent,/solo qui/);
});
