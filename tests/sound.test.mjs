import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gameSound} from '../dist/game-sounds.mjs';
import {cabinet} from '../dist/pinball-audio.mjs';
import {BricksGame} from '../dist/bricks-engine.mjs';

const key='tascabit-sound';
const source=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');

function stage(t,initial=[]) {
  const values=new Map(initial),contexts=[],started=[];
  class Button extends EventTarget {
    setAttribute(k,v){this[k]=v}
    click(){this.dispatchEvent(new Event('click'))}
  }
  const button=new Button(),master=Object.assign(new Button(),{id:'sound-setting'});
  const document=Object.assign(new EventTarget(),{hidden:false,getElementById:id=>({
    sound:button,'sound-setting':master,overlay:{hidden:false}
  })[id]});
  const param=()=>({
    setValueAtTime(v){this.from=v},
    linearRampToValueAtTime(v){this.peak=v},
    exponentialRampToValueAtTime(v){this.to=v}
  });
  const node=()=>({connect(){},disconnect(){this.cut=true}});
  function tone(type){
    return {...node(),type,frequency:param(),start(time){this.startTime=time;started.push(this)},
      stop(time){this.stopTime=time}};
  }
  class Context {
    currentTime=1;
    sampleRate=44100;
    state='suspended';
    constructor(){contexts.push(this)}
    createGain(){return {...node(),gain:param()}}
    createOscillator(){return tone('sine')}
    createBufferSource(){return tone('noise')}
    createBuffer(ch,length){return {getChannelData:()=>new Float32Array(length)}}
    async resume(){this.state='running'}
    async suspend(){this.state='suspended'}
  }
  const window=Object.assign(new EventTarget(),{AudioContext:Context});
  const localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
  for(const [name,value] of Object.entries({window,document,localStorage})){
    const old=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{value,configurable:true});
    t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]});
  }
  const gesture=()=>document.dispatchEvent(new Event('touchend'));
  return {values,button,master,document,window,contexts,started,gesture,localStorage};
}

test('all seven pages have a single accessible toggle and load the sound controller',()=>{
  const home=source('index.html');
  assert.match(home,/id="sound-setting" role="switch"/);
  assert.match(home,/src="sound.mjs"/);
  const pages=['caterpillar','maze','bubble','blocks','patrol','bricks','pinball'];
  for (const page of pages) {
    assert.match(home,new RegExp('<a href="'+page+'\\.html"[^>]*data-game="'+page+'"'));
    const html=source(page+'.html');
    assert.equal(html.split('id="sound"').length,2,page);
    assert.match(html,/id="sound" aria-label="Audio"/);
    const js=source(page+'.js');
    assert.match(js,/audio.stop\(\)/);
    assert.match(js,/audio.play\(/);
  }
  assert.match(source('clear-data.mjs'),/'tascabit-sound'/);
});

test('the setting preserves an existing mute, applies to new games and resets',async t=>{
  const s=stage(t,[[key,'off'],['tascabit-pinball-best','52000']]);
  await import('../dist/sound.mjs?home-test');
  assert.equal(s.master['aria-checked'],'false');
  assert.equal(s.contexts.length,0);
  s.master.click();
  assert.equal(s.values.get(key),'on');
  assert.equal(s.master['aria-checked'],'true');
  assert.equal(s.started.length,1);
  gameSound('maze');
  assert.equal(s.button['aria-pressed'],'true');
  s.button.click();
  assert.equal(s.values.get(key),'off');
  s.window.dispatchEvent(new Event('pageshow'));
  assert.equal(s.master['aria-checked'],'false');
  s.values.delete(key);
  s.window.dispatchEvent(new Event('tascabit-preferences-reset'));
  assert.equal(s.button['aria-pressed'],'true');
  assert.equal(s.master['aria-checked'],'true');
  assert.equal(s.values.get('tascabit-pinball-best'),'52000');
});

const cues={
  caterpillar:'eat faster crash won',
  maze:'dot power guard bonus extra lost won over',
  bricks:'launch paddle wall crack brick bonus laser ball-out lost won over',
  blocks:'rotate lock clear over',
  bubbles:'launch bounce stick pop fall lower won over',
  patrol:'shot step spark score hit wave over'
};
for(const [game,types] of Object.entries(cues))test(game+' has bounded effects on user input and cancels all tones on mute',t=>{
  const s=stage(t);
  const a=gameSound(game);
  a.play(types.split(' ')[0]);
  assert.equal(s.contexts.length,0);
  s.gesture();
  assert.equal(s.contexts.length,1);
  for(const type of types.split(' ')){
    const data=type==='score'?150:type==='pop'?50:4;
    const before=s.started.length;
    a.play(type,data);
    const count=s.started.length-before;
    assert.ok(count>=1&&count<=5,type);
    a.play(type,data);
    assert.equal(s.started.length,before+count);
  }
  for(const src of s.started){
    assert.ok(src.stopTime>src.startTime&&src.stopTime<1.7);
    if(src.type!=='noise')assert.ok(src.frequency.from>0&&src.frequency.to>0);
  }
  s.button.click();
  assert.equal(s.values.get(key),'off');
  assert.ok(s.started.every(src=>src.cut));
  const n=s.started.length;
  s.contexts[0].currentTime=4;
  a.play(types.split(' ')[0]);
  assert.equal(s.started.length,n);
});

test('pinball keeps the three bumper layers and cancels delayed effects when hidden',t=>{
  const s=stage(t),a=cabinet();
  a.unlock();a.play('bumper');
  assert.deepEqual(s.started.map(src=>[src.frequency.from,src.frequency.to]),[[155,62],[950,940],[2160,2120]]);
  a.play('jackpot');
  assert.equal(s.started.at(-1).startTime,1.09);
  s.document.hidden=true;
  s.document.dispatchEvent(new Event('visibilitychange'));
  assert.ok(s.started.every(src=>src.cut));
  assert.equal(s.contexts[0].state,'suspended');
  a.play('bat');
  assert.equal(s.started.length,5);
  s.document.hidden=false;
  s.document.dispatchEvent(new Event('visibilitychange'));
  s.gesture();a.play('bat');
  assert.equal(s.started.length,7);
  s.window.dispatchEvent(new Event('pagehide'));
  assert.ok(s.started.every(src=>src.cut));
});

test('blocked storage, missing audio and a cross-tab mute never stop play',t=>{
  const s=stage(t);
  s.window.AudioContext=undefined;
  s.localStorage.setItem=()=>{throw Error('disabled')};
  const a=gameSound('blocks');
  s.gesture();a.play('lock');s.button.click();s.button.click();
  assert.equal(s.contexts.length,0);
  assert.equal(a.enabled,true);
  s.values.set(key,'off');
  s.window.dispatchEvent(Object.assign(new Event('storage'),{key}));
  assert.equal(a.enabled,false);
});

test('bricks report one real wall bounce and a single sound event for twin lasers',()=>{
  const game=new BricksGame();
  game.launch();
  Object.assign(game.ball,{x:8,y:game.paddleY-50,vx:-220,vy:0});
  game.laserTime=1;
  game.update(.04);
  const events=game.drainEvents().map(e=>e.type);
  assert.equal(game.beams.length,2);
  assert.equal(events.filter(type=>type==='laser').length,1);
  assert.equal(events.filter(type=>type==='wall').length,1);
  assert.ok(game.ball.vx>0);
});

test('if persistent storage is blocked a mute follows the same tab into another game',t=>{
  const s=stage(t),tab=new Map();
  const old=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
  Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
    getItem:k=>tab.get(k),setItem:(k,v)=>tab.set(k,v),removeItem:k=>tab.delete(k)
  }});
  t.after(()=>{if(old)Object.defineProperty(globalThis,'sessionStorage',old);else delete globalThis.sessionStorage});
  s.localStorage.setItem=()=>{throw Error('disabled')};
  gameSound('maze');
  s.button.click();
  assert.equal(tab.get(key),'off');
  const pinball=cabinet();
  assert.equal(pinball.enabled,false);
  s.window.dispatchEvent(new Event('tascabit-preferences-reset'));
  assert.equal(pinball.enabled,true);
  assert.equal(tab.has(key),false);
});
