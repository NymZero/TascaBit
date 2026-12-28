import test from 'node:test';
import assert from 'node:assert/strict';
import {blockKey,readBlockTheme,setupBlockThemes} from '../dist/blocks-scenes.mjs';
import {BlocksGame} from '../dist/blocks-engine.mjs';

// Exercise the real controllers and renderer without a browser or external dependencies.
const values=new Map([['tascabit-pinball-theme','temple-prowl'],['tascabit-blocks-best','7300']]);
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
  width=300;
  getBoundingClientRect(){return {width:390,height:700}}
  append(...items){this.children.push(...items)}
  getContext(){return context}
  setAttribute(name,value){this[name]=value}
  querySelector(q){if(q==='span')return byId('pause-label');return byId('block-grid').children.find(b=>b['aria-pressed']==='true')}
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
const selected=()=>document.documentElement.dataset.blocks;

test('home, persistence, invalid settings and preference reset',async()=>{
  values.set(blockKey,'invalid');
  await import('../dist/block-home.mjs');
  assert.equal(selected(),'porto-blu');
  const [porto,brass]=byId('block-grid').children;
  brass.click();
  assert.equal(porto['aria-pressed'],'false');
  assert.equal(brass['aria-pressed'],'true');
  assert.equal(readBlockTheme().id,'brass-lift');
  assert.equal(byId('.blocks .description').textContent,'Brass Lift');
  values.delete(blockKey);
  window.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}));
  assert.equal(selected(),'porto-blu');
  brass.click();
  await import('../dist/privacy.mjs');
  byId('reset-settings').click();
  await Promise.resolve();
  assert.equal(selected(),'porto-blu');
  assert.equal(values.has(blockKey),false);
  assert.equal(values.get('tascabit-blocks-best'),'7300');
});

test('changing theme while paused preserves the running instance, score, queue and record',async t=>{
  elements.clear();
  values.set('tascabit-pinball-theme','temple-prowl');
  values.set(blockKey,'brass-lift');
  byId('best').textContent='000000';
  values.set('tascabit-brick-theme','pagoda-splash');
  const update=t.mock.method(BlocksGame.prototype,'update');
  await import('../dist/blocks.js');
  assert.equal(byId('eyebrow').textContent,'Brass Lift');
  byId('play').click();
  frame(100);
  const game=update.mock.calls[0].this;
  const field=byId('field'),canvas=byId('canvas');
  field.getBoundingClientRect=()=>({width:300,height:540});
  canvas.getBoundingClientRect=()=>({width:348,height:540});
  window.dispatchEvent(new Event('resize'));
  const pointer=(type,x,y)=>canvas.dispatchEvent(Object.assign(new Event(type),{
    isPrimary:true,button:0,pointerId:42,clientX:x,clientY:y
  }));
  const startX=game.active.x;
  pointer('pointerdown',10,20);
  assert.equal(canvas.pointer,42);
  pointer('pointermove',32,20);
  assert.equal(game.active.x,startX+1);
  pointer('pointermove',340,20);
  assert.equal(Math.max(...game.cells().map(({x})=>x)),9);
  pointer('pointermove',1,20);
  assert.equal(Math.min(...game.cells().map(({x})=>x)),0);
  pointer('pointerup',1,20);
  byId('rotate').click();
  byId('drop').click();
  assert.ok(game.board.flat().some(Boolean));
  game.stepDown();
  game.score=180;
  frame(120);
  byId('pause').click();
  const state=JSON.stringify(game);
  byId('block-open').click();
  byId('block-grid').children[0].click();
  document.dispatchEvent(Object.assign(new Event('keydown'),{key:'Escape'}));
  byId('block-done').click();
  frame(160);
  assert.equal(byId('overlay').hidden,false);
  assert.equal(byId('eyebrow').textContent,'Porto Blu');
  assert.equal(JSON.stringify(game),state);
  assert.equal(update.mock.calls.length,2);
  assert.equal(byId('best').textContent,'007300');
  assert.equal(values.get('tascabit-brick-theme'),'pagoda-splash');
  assert.equal(values.get('tascabit-pinball-theme'),'temple-prowl');
  assert.equal(values.get(blockKey),'porto-blu');
  byId('play').click();
  frame(180);
  assert.equal(update.mock.calls.length,3);
  assert.equal(update.mock.calls.at(-1).this,game);
});

test('switches locally even when storage is disabled',t=>{
  for(const key of ['getItem','setItem'])t.mock.method(localStorage,key,()=>{throw new Error('blocked')});
  elements.clear();
  setupBlockThemes(()=>{});
  assert.equal(readBlockTheme().id,'porto-blu');
  byId('block-grid').children[1].click();
  assert.equal(selected(),'brass-lift');
  assert.match(byId('block-status').textContent,/solo qui/);
});
