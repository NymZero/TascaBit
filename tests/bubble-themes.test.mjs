import test from 'node:test';
import assert from 'node:assert/strict';
import {bubbleKey,readBubbleTheme,setupBubbleThemes} from '../dist/bubble-themes.mjs';
import {specialBoard} from '../dist/bubble-levels.mjs';
import {BubbleGame,GAP} from '../dist/bubble-engine.mjs';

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
  style={setProperty(name,value){this[name]=value}};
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
function page(){
  elements.clear();
  globalThis.document=Object.assign(new EventTarget(),{
    documentElement:new Element(),createElement:()=>new Element(),
    getElementById:byId,querySelector:byId
  });
  globalThis.window=Object.assign(new EventTarget(),{confirm:()=>true});
}
page();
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
  assert.equal(game.limit,6);
  game.level=26;
  game.beginLevel();
  game.current=game.next=5;
  const canvas=byId('canvas');
  const pointer=(type,x)=>canvas.dispatchEvent(Object.assign(new Event(type),{
    isPrimary:true,button:0,pointerId:42,clientX:x,clientY:100
  }));
  canvas.getBoundingClientRect=()=>({left:0,top:0,width:390,height:700});
  pointer('pointerdown',152);
  pointer('pointerup',152);
  frame(117);
  assert.equal(game.flight.color,5);
  assert.equal(byId('pressure').textContent,'↓ 3 tiri');
  game.misses=2;
  game.score=180;
  frame(120);
  assert.equal(byId('pressure').textContent,'↓ 1 tiro');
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
  assert.equal(game.limit,3);
  assert.equal(game.flight.color,5);
  assert.equal(game.next,5);
  assert.equal(byId('pressure').textContent,'↓ 1 tiro');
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

test('idle warnings respect aim, pause, theme changes and backgrounding',async t=>{
  page();
  values.clear();
  const update=t.mock.method(BubbleGame.prototype,'update');
  await import('../dist/bubble.js?idle');
  const idle=byId('idle'),canvas=byId('canvas');
  canvas.getBoundingClientRect=()=>({left:0,top:0,width:390,height:700});
  frame(0);frame(20000);
  assert.equal(update.mock.calls.length,0);
  byId('play').click();frame(21000);
  const game=update.mock.calls[0].this;
  const top=game.top;
  frame(31000);
  assert.equal(idle.textContent,'Discesa tra 5 s');
  assert.equal(idle.hidden,false);
  const aim=(type,x)=>canvas.dispatchEvent(Object.assign(new Event(type),{
    isPrimary:true,button:0,pointerId:42,clientX:x,clientY:120
  }));
  aim('pointerdown',116);
  assert.equal(idle.hidden,true);
  frame(42000);
  assert.equal(idle.textContent,'Discesa tra 4 s');
  aim('pointermove',221);
  aim('pointercancel',221);
  assert.equal(idle.hidden,true);
  frame(56000);
  assert.equal(idle.textContent,'Discesa tra 1 s');
  document.dispatchEvent(Object.assign(new Event('keydown'),{key:'ArrowRight'}));
  assert.equal(idle.hidden,true);
  frame(68000);
  assert.equal(idle.textContent,'Discesa tra 3 s');
  byId('pause').click();
  byId('bubble-open').click();
  byId('bubble-grid').children[1].click();
  byId('bubble-done').click();
  frame(95000);
  assert.equal(selected(),'moon-fair');
  assert.equal(idle.hidden,true);
  assert.equal(game.top,top);
  byId('play').click();frame(96000);
  assert.equal(idle.textContent,'Discesa tra 3 s');
  document.hidden=true;
  document.dispatchEvent(new Event('visibilitychange'));
  frame(150000);
  document.hidden=false;
  document.dispatchEvent(new Event('visibilitychange'));
  byId('play').click();frame(151000);
  assert.equal(game.top,top);
  frame(154000);
  assert.equal(game.top,top+GAP);
  assert.equal(idle.hidden,true);
  assert.equal(byId('hint').textContent,'Le bolle scendono!');
  assert.equal(byId('announcement').textContent,'Le bolle sono scese di una fila');
});

test('special previews, tips and counters follow the running game in both themes',async t=>{
  page();
  values.clear();
  const update=t.mock.method(BubbleGame.prototype,'update');
  await import('../dist/bubble.js?formations');
  byId('play').click();
  let time=0;
  frame(time);
  const game=update.mock.calls[0].this;
  function clear(){
    game.grid.clear();
    for(const c of [4,5])game.grid.set('0,'+c,{r:0,c,color:0});
    game.attach(1,4,0);
    for(let i=0;i<22;i++)frame(time+=40);
    assert.equal(byId('overlay').hidden,false);
  }
  for(const level of [5,10,15,20,25,30,35]){
    const {name,tip,mission}=specialBoard(level);
    game.level=level-1;game.beginLevel();
    clear();
    assert.equal(byId('formation').hidden,false);
    assert.equal(byId('formation-title').textContent,'Speciale '+level+' · '+name);
    assert.equal(byId('formation-tip').textContent,tip);
    assert.ok(byId('announcement').textContent.includes(tip));
    assert.equal(byId('mission').hidden,false);
    assert.ok(byId('mission-task').textContent.includes(mission.task.replace('{0}',mission.target)));
    assert.ok(byId('mission-task').textContent.includes('500'));
    const score=game.score;
    byId('play').click();
    assert.equal(game.level,level);
    assert.equal(game.score,score);
    assert.equal(byId('level-label').textContent,'Speciale');
    assert.equal(byId('hint').textContent,'Speciale '+level+' · '+name);
    const grid=game.grid;
    for(const [index,id] of [[1,'moon-fair'],[0,'bumble-blips']]){
      byId('pause').click();
      assert.equal(byId('formation').hidden,false);
      assert.equal(byId('formation-tip').textContent,tip);
      assert.equal(byId('mission').hidden,false);
      byId('bubble-open').click();
      byId('bubble-grid').children[index].click();
      byId('bubble-done').click();
      assert.equal(selected(),id);
      byId('play').click();
      frame(time+=16000);
      assert.equal(game.grid,grid);
      assert.equal(game.top,26);
    }
    clear();
    assert.equal(byId('formation').hidden,true);
    assert.equal(byId('mission').hidden,true);
    if(mission.kind==='shots')assert.match(byId('message').textContent,/500 di bonus/);
    byId('play').click();
    assert.equal(game.level,level+1);
    assert.equal(byId('level-label').textContent,'Livello');
    assert.equal(game.special,false);
  }
});

test('both themes fit the same board and map touch to the same shot after resizing',async t=>{
  const update=t.mock.method(BubbleGame.prototype,'update');
  for(const id of ['bumble-blips','moon-fair']){
    page();values.clear();values.set(bubbleKey,id);
    const canvas=byId('canvas'),field=byId('field');
    let rect={left:13,top:57,width:350,height:id==='moon-fair'?820:450};
    canvas.getBoundingClientRect=()=>rect;
    window.devicePixelRatio=2.5;
    await import('../dist/bubble.js?size='+id);
    byId('play').click();
    frame(0);
    const game=update.mock.calls.at(-1).this;
    assert.equal(selected(),id);
    assert.equal(game.height,700);
    game.level=20;game.beginLevel();
    const grid=game.grid;
    for(const [width,height] of [[321,440],[350.5,813],[600,340],[400,700]]){
      rect={...rect,width,height};
      window.dispatchEvent(new Event('resize'));
      assert.equal(game.grid,grid);
      assert.equal(game.height,700);
      assert.equal(game.danger,588);
      const scale=Math.min(width/400,height/700);
      const left=(width-400*scale)/2,top=(height-700*scale)/2;
      assert.ok(Math.abs(parseFloat(field.style['--pad-x'])-left)<1e-8);
      assert.ok(Math.abs(parseFloat(field.style['--pad-y'])-top)<1e-8);
      const pointer=type=>canvas.dispatchEvent(Object.assign(new Event(type),{
        isPrimary:true,button:0,pointerId:7,clientX:rect.left+left+100*scale,clientY:rect.top+top+452*scale
      }));
      pointer('pointerdown');pointer('pointerup');
      assert.ok(Math.abs(game.flight.vx+1/Math.sqrt(5))<1e-10);
      assert.ok(Math.abs(game.flight.vy+2/Math.sqrt(5))<1e-10);
      const flight={...game.flight};
      rect={...rect,width:280,height:560};
      window.dispatchEvent(new Event('resize'));
      assert.deepEqual(game.flight,flight);
      game.flight=null;
    }
  }
});

test('a special shows shot progress, pauses with the objective and allows play past the bonus',async t=>{
  page();
  values.clear();
  const update=t.mock.method(BubbleGame.prototype,'update');
  await import('../dist/bubble.js?bonus');
  byId('play').click();
  let time=0;
  frame(time);
  const game=update.mock.calls[0].this;
  game.level=5;game.beginLevel();
  const shoot=()=>{
    document.dispatchEvent(Object.assign(new Event('keydown'),{code:'Space'}));
    assert.ok(game.flight);
    for(let i=0;i<100&&game.flight;i++)frame(time+=40);
    assert.equal(game.flight,null);
  };
  shoot();
  assert.equal(byId('hint').textContent,'Tiri usati · 1/24');
  byId('pause').click();
  assert.match(byId('mission-task').textContent,/500.*24 tiri/);
  byId('bubble-open').click();
  byId('bubble-grid').children[1].click();
  byId('bubble-done').click();
  byId('play').click();frame(time+=20000);
  assert.equal(game.progress,1);
  game.progress=23;
  game.misses=game.limit-1;
  shoot();
  assert.equal(game.phase,'playing');
  assert.match(byId('hint').textContent,/Bonus scaduto/);
  assert.equal(byId('hint').hidden,false);
  frame(time+=10000);
  assert.equal(byId('hint').hidden,true);
  assert.equal(byId('idle').textContent,'Discesa tra 5 s');
  frame(time+=5000);
  assert.equal(byId('hint').hidden,false);
  assert.match(byId('hint').textContent,/Bonus scaduto/);
  shoot();
  assert.equal(game.phase,'playing');
});
