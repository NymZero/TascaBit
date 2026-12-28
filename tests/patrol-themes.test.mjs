import test from 'node:test';
import assert from 'node:assert/strict';
import {patrolKey,readPatrolTheme,setupPatrolThemes} from '../dist/patrol-themes.mjs';
import {PatrolGame} from '../dist/patrol-engine.mjs';

// Exercise the real controllers and renderer without a browser or external dependencies.
const values=new Map([['tascabit-pinball-theme','temple-prowl'],['tascabit-patrol-best','7300']]);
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
  querySelector(q){if(q==='span')return byId('pause-label');return byId('patrol-grid').children.find(b=>b['aria-pressed']==='true')}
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
const selected=()=>document.documentElement.dataset.patrol;

test('home, persistence, invalid settings and preference reset',async()=>{
  values.set(patrolKey,'invalid');
  await import('../dist/patrol-home.mjs');
  assert.equal(selected(),'canyon-cadets');
  const [canyon,sonar]=byId('patrol-grid').children;
  sonar.click();
  assert.equal(canyon['aria-pressed'],'false');
  assert.equal(sonar['aria-pressed'],'true');
  assert.equal(readPatrolTheme().id,'sonar-squad');
  assert.equal(byId('.patrol .description').textContent,'Sonar Squad');
  values.delete(patrolKey);
  window.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}));
  assert.equal(selected(),'canyon-cadets');
  sonar.click();
  await import('../dist/privacy.mjs');
  byId('reset-settings').click();
  await Promise.resolve();
  assert.equal(selected(),'canyon-cadets');
  assert.equal(values.has(patrolKey),false);
  assert.equal(values.get('tascabit-patrol-best'),'7300');
});

test('changing theme while paused preserves the running instance, score, shots and record',async t=>{
  elements.clear();
  values.set('tascabit-pinball-theme','temple-prowl');
  values.set(patrolKey,'sonar-squad');
  byId('best').textContent='000000';
  values.set('tascabit-brick-theme','pagoda-splash');
  const update=t.mock.method(PatrolGame.prototype,'update');
  await import('../dist/patrol.js');
  assert.equal(byId('patrol-name').textContent,'Sonar Squad');
  byId('play').click();
  assert.equal(byId('pause').dataset.paused,'false');
  frame(100);
  const game=update.mock.calls[0].this;
  const canvas=byId('canvas');
  const pointer=(type,x)=>canvas.dispatchEvent(Object.assign(new Event(type),{
    isPrimary:true,button:0,pointerId:42,clientX:x,clientY:100
  }));
  canvas.getBoundingClientRect=()=>({left:0,width:390});
  pointer('pointerdown',152);
  frame(117);
  assert.ok(game.shots.length);
  assert.ok(game.player.x<200);
  pointer('pointerup',152);
  game.shields[0].alive=false;
  game.score=180;
  frame(120);
  byId('pause').click();
  assert.equal(byId('pause').dataset.paused,'true');
  const state=JSON.stringify(game);
  byId('patrol-open').click();
  byId('patrol-grid').children[0].click();
  document.dispatchEvent(Object.assign(new Event('keydown'),{key:'Escape'}));
  byId('patrol-done').click();
  frame(160);
  assert.equal(byId('overlay').hidden,false);
  assert.equal(byId('patrol-name').textContent,'Canyon Cadets');
  assert.match(byId('message').textContent,/biplano/);
  assert.equal(JSON.stringify(game),state);
  assert.equal(update.mock.calls.length,3);
  assert.equal(byId('best').textContent,'007300');
  assert.equal(values.get('tascabit-brick-theme'),'pagoda-splash');
  assert.equal(values.get('tascabit-pinball-theme'),'temple-prowl');
  assert.equal(values.get(patrolKey),'canyon-cadets');
  byId('play').click();
  assert.equal(byId('pause').dataset.paused,'false');
  frame(180);
  assert.equal(update.mock.calls.length,4);
  assert.equal(update.mock.calls.at(-1).this,game);
});

test('switches locally even when storage is disabled',t=>{
  for(const key of ['getItem','setItem'])t.mock.method(localStorage,key,()=>{throw new Error('patroled')});
  elements.clear();
  setupPatrolThemes(()=>{});
  assert.equal(readPatrolTheme().id,'canyon-cadets');
  byId('patrol-grid').children[1].click();
  assert.equal(selected(),'sonar-squad');
  assert.match(byId('patrol-status').textContent,/solo qui/);
});
