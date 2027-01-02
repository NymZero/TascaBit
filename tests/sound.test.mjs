import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gameSound} from '../dist/game-sounds.mjs';
import {racingAudio} from '../dist/racing-audio.mjs';
import {liveFuseAudio,frameCues,timerCue} from '../dist/livefuse-audio.mjs';
import {LiveFuse,HZ} from '../dist/livefuse-engine.mjs';
import {RivieraRun} from '../dist/racing-engine.mjs';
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
    setValueAtTime(v){this.from=this.value=v},
    setTargetAtTime(v,t,constant){this.value=v;this.time=t;this.constant=constant},
    linearRampToValueAtTime(v){this.peak=v},
    exponentialRampToValueAtTime(v){this.to=v}
  });
  const node=()=>({connect(to){this.output=to},disconnect(){this.cut=true}});
  function tone(type){
    return {...node(),type,frequency:param(),playbackRate:param(),start(time){this.startTime=time;started.push(this)},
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
    createBuffer(ch,length,rate){
      const samples=new Float32Array(length);
      return {sampleRate:rate,getChannelData:()=>samples};
    }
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

test('all nine pages have a single accessible toggle and load the sound controller',()=>{
  const home=source('index.html');
  assert.match(home,/id="sound-setting" role="switch"/);
  assert.match(home,/src="sound.mjs"/);
  const pages=['caterpillar','maze','bubble','blocks','patrol','bricks','pinball','racing','livefuse'];
  for (const page of pages) {
    assert.match(home,new RegExp('<a href="'+page+'\\.html"[^>]*data-game="'+page+'"'));
    const html=source(page+'.html');
    assert.equal(html.split('id="sound"').length,2,page);
    assert.match(html,/id="sound" aria-label="Audio"/);
    const js=source(page+(page==='racing'?'.mjs':'.js'));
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

test('Racing uses the dashboard ratios and sounds one change when crossing each gear boundary',t=>{
  const s=stage(t),audio=racingAudio(s.button),race=new RivieraRun();
  audio.update(race);
  assert.equal(s.contexts.length,0);
  s.gesture();
  audio.update(race);
  const [motor,road,tyres]=s.started;
  assert.equal(s.started.length,3);
  assert.ok(s.started.every(n=>n.loop));
  assert.equal(road.output.gain.value,0);
  assert.equal(tyres.output.gain.value,0);
  const limits=[0,48,88,133,170],ratios=[119,70,47,37,29];
  for(let kmh=0;kmh<=230;kmh++){
    s.contexts[0].currentTime+=.02;
    race.speed=kmh/3.6;
    const index=limits.filter(k=>k<=race.kmh).length-1;
    const rpm=Math.min(7800,950+race.kmh*ratios[index]);
    assert.equal(race.gear,index+1);
    assert.equal(race.rpm,rpm);
    audio.update(race);
    assert.ok(Math.abs(motor.playbackRate.value*2400/rpm-1)<.007);
    assert.equal(s.started.length,3+2*index);
  }
  assert.ok(road.output.gain.value>0);
  assert.equal(tyres.output.gain.value,0);
  race.steer=.96;
  s.contexts[0].currentTime+=.02;
  audio.update(race);
  assert.ok(tyres.output.gain.value>0);
  audio.stop();
  assert.ok(s.started.every(n=>n.cut));
});

test('both Racing themes have reusable, distinct waveforms and resume with the current rpm',t=>{
  const s=stage(t),audio=racingAudio(s.button),race=new RivieraRun(123);
  race.start();race.speed=50;
  s.gesture();
  const before=structuredClone(race);
  const start=theme=>{
    audio.setTheme(theme);
    audio.update(race);
    const loops=s.started.filter(n=>n.loop&&!n.cut);
    assert.equal(loops.length,3);
    const rate=loops[0].playbackRate.from;
    assert.ok(Math.abs(rate*2400-race.rpm)<50);
    for(const n of loops){
      const data=n.buffer.getChannelData(0);
      assert.equal(data.length,n.buffer.sampleRate);
      assert.ok(data.every(v=>Number.isFinite(v)&&Math.abs(v)<=1));
      assert.ok(data.some(v=>Math.abs(v)>.2));
    }
    audio.stop();
    return loops.map(n=>n.buffer);
  };
  const day=start('riviera'),night=start('metropolis'),again=start('riviera');
  assert.equal(day[0],again[0]);
  for(const i of [0,1])assert.notDeepEqual(day[i].getChannelData(0),night[i].getChannelData(0));
  assert.deepEqual(structuredClone(race),before);
  assert.equal(s.contexts.length,1);
});

test('Racing prevents overlapping pass cues and silences scheduled sounds on hide and mute',t=>{
  const s=stage(t),audio=racingAudio(s.button),r=new RivieraRun();
  r.chain=2;r.deadline=2*120;
  s.gesture();audio.update(r);
  for(const event of ['count','go','pass','edge','impact','scrape','checkpoint','warning','over']){
    const n=s.started.length;
    audio.play(event,r);
    const amount=s.started.length-n;
    assert.ok(amount>=1&&amount<=5,event);
    if(event==='pass'){
      audio.play(event,r);
      assert.equal(s.started.length,n+amount);
    }
    if(event==='warning')assert.equal(amount,2);
  }
  assert.ok(s.started.filter(n=>!n.loop).every(n=>n.stopTime>n.startTime&&n.stopTime<2));
  s.document.hidden=true;
  s.document.dispatchEvent(new Event('visibilitychange'));
  audio.update(r);
  assert.ok(s.started.every(n=>n.cut));
  s.document.hidden=false;
  s.document.dispatchEvent(new Event('visibilitychange'));
  s.gesture();audio.update(r);
  assert.equal(s.started.filter(n=>n.loop&&!n.cut).length,3);
  s.values.set(key,'off');
  s.window.dispatchEvent(Object.assign(new Event('storage'),{key}));
  audio.play('go');audio.update(r);
  assert.equal(audio.enabled,false);
  assert.ok(s.started.every(n=>n.cut));
  s.button.click();audio.update(r);
  assert.equal(s.started.filter(n=>n.loop&&!n.cut).length,3);
  s.button.click();audio.update(r);
  assert.ok(s.started.every(n=>n.cut));
});

test('Racing starts muted and also works without continuous Web Audio support',t=>{
  const s=stage(t,[[key,'off']]),audio=racingAudio(s.button),r=new RivieraRun();
  s.gesture();audio.update(r);
  assert.equal(s.contexts.length,0);
  s.button.click();
  const ctx=s.contexts[0];
  const original=ctx.createBufferSource;
  ctx.createBufferSource=()=>({...original(),playbackRate:undefined});
  audio.update(r);
  assert.ok(s.started.some(n=>n.loop));
  assert.ok(s.started.filter(n=>n.loop).every(n=>n.cut));
  const before=s.started.length;
  audio.update(r);
  assert.equal(s.started.length,before);
  audio.play('count');
  assert.ok(s.started.length>before);
});

const liveFuseEffects=[
  'on','start','boss','step','fuse','tick','urgent','armed','cart',
  'blast','chain','debris','gem','bonus','hit','armor','break',
  'damage','clock','win','over'
];

test('Live Fuse has distinct, finite effects for both themes on one audio context',t=>{
  const s=stage(t),game=new LiveFuse();
  let factory=false;
  const audio=liveFuseAudio(s.button,()=>factory);
  audio.play('start');
  assert.equal(s.contexts.length,0);
  s.gesture();
  const before=structuredClone(game);
  function bank(){
    return liveFuseEffects.map(name=>{
      const start=s.started.length;
      s.contexts[0].currentTime+=1;
      const now=s.contexts[0].currentTime;
      audio.play(name,game);
      const voices=s.started.slice(start);
      assert.ok(voices.length>0&&voices.length<=6,name);
      for(const src of voices){
        assert.ok(src.startTime>=now&&src.stopTime>src.startTime&&src.stopTime<=now+.72,name);
        assert.ok(src.output.gain.peak>0&&src.output.gain.peak<=.4,name);
        if(src.type!=='noise'){
          assert.ok(src.frequency.from>0&&src.frequency.to>0,name);
          assert.ok(src.frequency.from<3000&&src.frequency.to<3000,name);
        }
      }
      return voices.map(v=>[v.type,v.frequency.from,v.frequency.to,v.output.gain.peak]);
    });
  }
  const mine=bank();
  factory=true;
  const factoryBank=bank();
  assert.equal(s.contexts.length,1);
  for(const [i,name] of liveFuseEffects.entries())assert.notDeepEqual(mine[i],factoryBank[i],name);
  for(const sounds of [mine,factoryBank]){
    assert.equal(new Set(sounds.map(sound=>JSON.stringify(sound))).size,liveFuseEffects.length);
  }
  assert.deepEqual(structuredClone(game),before);
});

test('Live Fuse tracks the shortest live fuse, without scheduling ticks after a chain',()=>{
  const game=new LiveFuse();
  game.enemies=[];
  game.cart=-1;
  game.plant();
  function advance(ticks,dir=0){
    const warnings=[];
    for(let i=0;i<ticks;i++){
      game.step(dir);
      const cue=timerCue(game);
      if(cue)warnings.push([game.ticks,cue]);
    }
    return warnings;
  }
  assert.deepEqual(advance(12,1),[]);
  assert.equal(game.plant(),true);
  assert.deepEqual(advance(103),[[43,'tick'],[79,'tick'],[97,'urgent'],[107,'urgent']]);
  assert.equal(game.bombs.length,0);
  assert.ok(game.events.includes('chain'));
  assert.deepEqual(advance(120),[]);
  game.clock=10*HZ+1;
  assert.equal(advance(10*HZ).filter(([,n])=>n==='clock').length,6);
  assert.equal(timerCue(game),undefined);
});

test('Live Fuse separates arming from rolling, with one countdown for the cart',()=>{
  const g=new LiveFuse();
  g.enemies=[];
  const log=[];
  for(let i=0;i<260;i++){
    g.step(i<20?1:0);
    log.push(...frameCues(new Set(g.events),timerCue(g)));
    g.events.length=0;
  }
  assert.deepEqual(log.slice(0,3),['step','armed','cart']);
  assert.deepEqual(log.slice(3,9),['tick','tick','tick','tick','urgent','urgent']);
  assert.ok(['blast','debris','chain'].includes(log[9]));
  assert.equal(g.cart,-1);
});

test('Live Fuse prioritises danger and outcomes over a crowd of simultaneous events',()=>{
  const cues=(events,warning)=>frameCues(new Set(events.split(' ')),warning);
  assert.deepEqual(cues('fuse step'),['fuse']);
  assert.deepEqual(cues('step','urgent'),['urgent']);
  assert.deepEqual(cues('blast hit hit damage chain debris step','tick'),['chain','damage']);
  assert.deepEqual(cues('blast debris armor hit'),['debris','armor']);
  assert.deepEqual(cues('blast break hit'),['blast','break']);
  assert.deepEqual(cues('blast break win damage','urgent'),['win']);
  for(const [loot,expected] of [['g','gem'],['a','bonus'],['f','bonus'],['x','bonus']]){
    const g=new LiveFuse();
    g.tiles[g.home+1]=loot;g.step(1);
    assert.deepEqual(frameCues(new Set(g.events)),[expected]);
  }
  const g=new LiveFuse(4);
  const boss=g.enemies.find(e=>e.kind==='boss');
  for(const expected of ['armor','armor','break']){
    g.events.length=0;
    boss.shield=0;
    g.blast([{place:boss.place,radius:1}]);
    g.step();
    assert.equal(frameCues(new Set(g.events)).at(-1),expected);
  }
});

test('Live Fuse cuts delayed impacts on pause, mute or hide, with no replay on wake',t=>{
  const s=stage(t,[[key,'off']]),audio=liveFuseAudio(s.button,()=>true);
  s.gesture();audio.play('blast');
  assert.equal(s.contexts.length,0);
  s.button.click();
  const ctx=s.contexts[0];
  audio.play('chain');
  const first=s.started.length;
  assert.ok(s.started.some(n=>n.startTime>ctx.currentTime+.12));
  ctx.currentTime+=.02;
  audio.play('blast');
  assert.equal(s.started.length,first);
  audio.stop();
  assert.ok(s.started.every(n=>n.cut));
  audio.play('debris');
  assert.ok(s.started.length>first);
  s.button.click();
  assert.ok(s.started.every(n=>n.cut));
  const muted=s.started.length;
  audio.play('win');
  assert.equal(s.started.length,muted);
  ctx.currentTime+=1;
  s.button.click();audio.play('chain');
  assert.ok(s.started.some(n=>!n.cut));
  s.document.hidden=true;
  s.document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(ctx.state,'suspended');
  assert.ok(s.started.every(n=>n.cut));
  const hidden=s.started.length;
  audio.play('tick');
  s.document.hidden=false;
  s.document.dispatchEvent(new Event('visibilitychange'));
  s.gesture();
  assert.equal(s.started.length,hidden);
  audio.play('fuse');
  assert.ok(s.started.length>hidden);
  s.values.set(key,'off');
  s.window.dispatchEvent(Object.assign(new Event('storage'),{key}));
  assert.ok(s.started.every(n=>n.cut));
});
