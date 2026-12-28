import test from 'node:test';
import assert from 'node:assert/strict';
import {mazeKey,readMazeTheme,setupMazeThemes} from '../dist/maze-themes.mjs';
import {MazeGame} from '../dist/maze-engine.mjs';

// Exercise the real controllers and renderer without a browser or external dependencies.
const values=new Map([['tascabit-pinball-theme','temple-prowl'],['tascabit-maze-best','7300']]);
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
  querySelector(q){if(q==='span')return byId('pause-label');return byId('maze-grid').children.find(b=>b['aria-pressed']==='true')}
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
  getElementById:byId,querySelector:byId,querySelectorAll:()=>[]
});
globalThis.window=Object.assign(new EventTarget(),{confirm:()=>true});
globalThis.Image=class {width=0};
let frame,record;
globalThis.requestAnimationFrame=callback=>{frame=callback};
const selected=()=>document.documentElement.dataset.maze;

test('home, persistence, invalid settings and preference reset',async()=>{
  values.set(mazeKey,'invalid');
  await import('../dist/maze-home.mjs');
  assert.equal(selected(),'astro-swerve');
  const [astro,goblin]=byId('maze-grid').children;
  goblin.click();
  assert.equal(astro['aria-pressed'],'false');
  assert.equal(goblin['aria-pressed'],'true');
  assert.equal(readMazeTheme().id,'goblin-juke');
  assert.equal(byId('.maze .description').textContent,'Goblin Juke');
  values.delete(mazeKey);
  window.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}));
  assert.equal(selected(),'astro-swerve');
  goblin.click();
  await import('../dist/privacy.mjs');
  byId('reset-settings').click();
  await Promise.resolve();
  assert.equal(selected(),'astro-swerve');
  assert.equal(values.has(mazeKey),false);
  assert.equal(values.get('tascabit-maze-best'),'7300');
});

test('changing theme while paused preserves the running instance, items, score, direction and record',async t=>{
  elements.clear();
  values.set('tascabit-pinball-theme','temple-prowl');
  values.set(mazeKey,'goblin-juke');
  record=byId('best');
  record.textContent='000000';
  values.set('tascabit-brick-theme','pagoda-splash');
  const update=t.mock.method(MazeGame.prototype,'update');
  await import('../dist/maze.js');
  assert.equal(byId('title').textContent,'Goblin Juke');
  assert.match(byId('rule').textContent,/bonus pozione viola$/);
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
  pointer('pointerup',72);
  assert.equal(game.wanted,'left');
  byId('arrows').click();
  assert.equal(values.get('tascabit-maze-arrows'),'true');
  game.phase='playing';
  game.fright=5;
  frame(117);
  assert.ok(game.player.to);
  game.score=180;
  frame(120);
  byId('pause').click();
  assert.equal(byId('pause').dataset.paused,'true');
  const state=JSON.stringify({...game,items:[...game.items]});
  byId('maze-open').click();
  byId('maze-grid').children[0].click();
  document.dispatchEvent(Object.assign(new Event('keydown'),{key:'Escape'}));
  byId('maze-done').click();
  frame(160);
  assert.equal(byId('overlay').hidden,false);
  assert.equal(byId('eyebrow').textContent,'Astro Swerve');
  assert.match(byId('message').textContent,/punti/);
  assert.equal(JSON.stringify({...game,items:[...game.items]}),state);
  assert.equal(update.mock.calls.length,3);
  assert.equal(byId('best').textContent,'007300');
  assert.equal(values.get('tascabit-brick-theme'),'pagoda-splash');
  assert.equal(values.get('tascabit-pinball-theme'),'temple-prowl');
  assert.equal(values.get(mazeKey),'astro-swerve');
  byId('play').click();
  assert.equal(byId('pause').dataset.paused,'false');
  frame(180);
  assert.equal(update.mock.calls.length,4);
  assert.equal(update.mock.calls.at(-1).this,game);
});

test('switches locally even when storage is disabled',t=>{
  for(const key of ['getItem','setItem'])t.mock.method(localStorage,key,()=>{throw new Error('blocked')});
  elements.clear();
  setupMazeThemes(()=>{});
  assert.equal(readMazeTheme().id,'astro-swerve');
  byId('maze-grid').children[1].click();
  assert.equal(selected(),'goblin-juke');
  assert.match(byId('maze-status').textContent,/solo qui/);
});

test('record refresh respects higher scores saved elsewhere',()=>{
  values.set('tascabit-maze-best','15000');
  window.dispatchEvent(Object.assign(new Event('storage'),{key:'tascabit-maze-best',newValue:'15000'}));
  assert.equal(record.textContent,'015000');
});

test('only current theme IDs select a maze theme',()=>{
  for(const [value,id] of [['unknown','astro-swerve'],['goblin-juke','goblin-juke']]){
    values.set(mazeKey,value);
    assert.equal(readMazeTheme().id,id);
  }
  values.delete(mazeKey);
});

test('both themes warn before launch and stay in sync during pauses and safety delays',async()=>{
  const {createMazeRenderer}=await import('../dist/maze-render.mjs');
  const {mazeThemes}=await import('../dist/maze-themes.mjs');
  for(const theme of mazeThemes){
    const game=new MazeGame();
    const view=createMazeRenderer(theme);
    const alpha=[];
    view.art.enemy=(ctx,x,y,size,index)=>{alpha[index]=ctx.globalAlpha};
    function sample(){
      alpha.length=0;
      view.draw(game);
      assert.equal(context.globalAlpha,1);
      return [...alpha];
    }
    assert.deepEqual(sample(),[1,1,1,1]);
    game.ready=.5;
    assert.deepEqual(sample(),[.22,1,1,1]);
    game.phase='playing';
    const guard=game.guards[1];
    assert.deepEqual(sample(),[1,.55,.55,.55]);
    for(const [wait,opacity] of [[.9,.55],[.7,1],[.5,.22],[.3,1],[.1,.22]]){
      guard.wait=wait;
      assert.deepEqual(sample(),[1,opacity,.55,.55]);
      assert.equal(sample()[1],opacity);
    }
    game.player=game.actor(guard.x,guard.y);
    guard.wait=0;
    game.update(.04);
    assert.equal(guard.mode,'waiting');
    assert.equal(sample()[1],1);
    guard.wait=-.25;
    assert.equal(sample()[1],.22);
    game.player=game.actor(8,14,'right');
    game.update(.04);
    assert.equal(guard.mode,'normal');
    assert.equal(sample()[1],1);
  }
});
