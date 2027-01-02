// SPDX-License-Identifier: GPL-3.0-or-later
import {LiveFuse,HZ,W} from './livefuse-engine.mjs';
import {Motion} from './livefuse-motion.mjs';
import {drawTitle,drawPower} from './livefuse-hud.mjs';
import {stamp,arenaView,drawBorder,drawArena,drawScenery} from './livefuse-render.mjs?v=5';
import {TouchSteering,padDirection} from './livefuse-touch.mjs?v=5';
import {readChoice,saveChoice,themes,themeKey,controlsKey} from './livefuse-choice.mjs';
import {liveFuseAudio,frameCues,timerCue} from './livefuse-audio.mjs';
import {checkpoint} from './checkpoint.mjs';
import {trackRecord} from './record.mjs';
import {t} from './language.mjs';

const $=id=>document.getElementById(id);
const cabinet=$('cabinet'),arena=$('arena'),menu=$('menu'),pad=$('pad');
const screen=arena.getContext('2d',{alpha:false});
const map=document.createElement('canvas');
map.width=arena.width;
map.height=arena.height;
const layer=map.getContext('2d',{alpha:false});
const saved=readChoice(themeKey);
const requested=new URLSearchParams(location.search).get('theme');
let theme=themes.some(q=>q.id===requested)?requested:saved;
let style=readChoice(controlsKey);
let game=new LiveFuse(),mode='ready',frame=0,last=0,elapsed=0,noticeUntil=0;
const sheets={};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const motion=new Motion();
const factory=()=>theme==='factory';
function scoreDigits(id,value){
  const digits=String(value).padStart(6,'0');
  if($(id).textContent===digits)return;
  $(id).textContent=digits;
  $(id).dataset.digits=digits.length>10?'wide':digits.length>7?'long':'normal';
}
const updateRecord=trackRecord('livefuse',value=>scoreDigits('best',value));
const audio=liveFuseAudio($('sound'),factory);
const keys=new Map(),gesture=new TouchSteering();
let padId=null,held=0,queued=0,pendingSource=null,lit=0;
const active=()=>mode==='playing';
function tell(message,duration=110){
  $('message').textContent=message;
  noticeUntil=game.ticks+duration;
}
function label(id,text){if($(id).textContent!==text)$(id).textContent=text}
function stats(){
  const time=Math.ceil(game.clock/HZ);
  scoreDigits('score',game.score);
  label('level',t(factory()?'Fabbrica':'Miniera')+' '+String(game.level).padStart(2,'0'));
  if($('gems').textContent!==game.gems+'/5'||lastGoalTheme!==theme){
    lastGoalTheme=theme;
    label('gems',game.gems+'/5');
    $('gems').setAttribute('aria-label',t(factory()?'Celle raccolte {0} su 5':'Cristalli raccolti {0} su 5',game.gems));
  }
  label('time',Math.floor(time/60)+':'+String(time%60).padStart(2,'0'));
  $('time').classList.toggle('urgent',time<=10);
  if(game.ticks>=noticeUntil){
    if(active()&&game.cartFuse&&game.mission?.kind==='cart')label('message',challengeText());
    else label('message','');
  }
}
let lastHud='',lastGoalTheme;
function icons(){
  const sheet=sheets[theme];
  if(!sheet)return;
  const key=[theme,style,game.lives,game.bombs.length,game.capacity,game.radius].join();
  if(lastHud===key)return;
  lastHud=key;
  for(const [id,n] of [['goal',19],['clock',21],['stick',22]]){
    const ctx=$(id).getContext('2d');ctx.clearRect(0,0,24,24);stamp(ctx,sheet,n,0,0);
  }
  const hearts=$('hearts').getContext('2d');
  hearts.clearRect(0,0,48,22);
  for(let i=0;i<game.lives;i++)stamp(hearts,sheet,33,i*16-4,-1);
  $('hearts').setAttribute('aria-label',t('Vite')+' '+game.lives);
  const available=game.capacity-game.bombs.length;
  $('charge').setAttribute('aria-disabled',String(available===0));
  drawPower($('power'),sheet,stamp,game,style==='touch',factory());
  $('power').setAttribute('aria-label',t('Cariche disponibili {0} su {1}. Raggio {2}.',available,game.capacity,game.radius));
}
const scenery=document.createElement('canvas');
scenery.width=map.width;
scenery.height=map.height;
let view,backdropSheet,backdropTiles;
function paint(){
  const sheet=sheets[theme];
  if(!sheet||!view)return;
  if(motion.map!==game.tiles)motion.observe(game);
  if(backdropSheet!==sheet||backdropTiles!==game.tiles){
    drawScenery(scenery.getContext('2d',{alpha:false}),sheet,game,factory());
    backdropSheet=sheet;
    backdropTiles=game.tiles;
  }
  drawArena(screen,layer,sheet,game,factory(),reduce.matches,view,scenery,motion,Math.min(elapsed,1));
  icons();stats();
}
function resize(){
  const {width,height}=arena.getBoundingClientRect();
  view=arenaView(width,height);
  if(!view)return;
  if(arena.width!==view.width)arena.width=view.width;
  if(arena.height!==view.height)arena.height=view.height;
  if(sheets[theme])drawBorder(screen,sheets[theme],factory(),view);
  paint();
}
function release(){
  held=queued=0;padId=pendingSource=null;gesture.clear();keys.clear();
  setDirection(0);
  $('charge').classList.remove('held');
}
const tasks={
  cart:'Spinte al carrello',crates:'Casse distrutte',chain:'Reazioni a catena',
  combo:'Combo massima',hunters:'Nemici eliminati'
};
const tactics={
  hunter:'Il guardiano ti insegue.',
  ambush:'Il guardiano prova a tagliarti la strada.',
  rush:'Il guardiano scatta. Evita le frecce!'
};
function challengeText(){
  const goal=game.mission;
  if(!goal)return '';
  const count=game.progress+'/'+goal.target;
  const name=t(tasks[goal.kind]);
  if(mode==='won')return game.bonusWon?t('Bonus ottenuto · +{0} punti',game.bonusWon):
    t('Bonus mancato · {0} {1}',name,count);
  if(mode==='paused')return t('Bonus facoltativo · {0} {1} · +{2} punti a fine livello',name,count,goal.points);
  if(game.progress===goal.target)return t('Bonus pronto · +{0} a fine livello',goal.points);
  return t('Bonus · {0} {1}',name,count);
}
function configure(){
  cabinet.dataset.theme=theme;
  drawTitle($('title-art'),factory(),document.documentElement.lang==='en');
  cabinet.dataset.style=style;
  document.title=t(factory()?'Dinamite · Fabbrica — TascaBit':'Dinamite · Miniera — TascaBit');
  for(const id of ['themes','schemes']){
    for(const button of $(id).children)button.setAttribute('aria-pressed',String(button.value===(id==='themes'?theme:style)));
  }
  const hints={
    classic:'Usa la croce per muoverti e il tasto per piazzare la carica.',
    hybrid:'Trascina per muoverti. Premi il tasto per piazzare la carica.',
    touch:'Trascina per muoverti. Tocca brevemente per piazzare la carica, anche con un secondo dito.'
  };
  label('hint',t(hints[style]));
  const boss=game.enemies.find(e=>e.kind==='boss');
  const goal=factory()?'Raccogli 5 celle di energia.':'Raccogli 5 cristalli.';
  let objective;
  if(mode==='over')objective=t('Punti')+' '+game.score;
  else if(mode==='won'){
    objective=t('Bonus tempo incluso nel punteggio.');
    if(game.level%4===0&&game.lives<3)objective+=' '+t('Recuperi una vita al prossimo livello.');
  }else{
    const hint=boss?t('Vita del guardiano · {0}/3',boss.hp):
      game.level===1?t('Fai saltare le casse e riparati dietro un angolo.'):
      t('La prima spinta accende il carrello. Hai 4 secondi per allontanarti.');
    objective=game.gems===5?hint:t(goal)+' '+hint;
  }
  label('objective',objective);
  const extra=mode==='paused'&&boss?t(tactics[game.guardian]):
    mode==='paused'||mode==='won'?challengeText():'';
  label('challenge',extra);
  $('challenge').hidden=!extra;
  resize();
}
function show(next){
  mode=next;
  release();
  if(!active())label('message','');
  $('pause').disabled=!active();
  $('pull').hidden=!active();
  $('controls').inert=!active();
  menu.hidden=active();
  if(!active()){
    cancelAnimationFrame(frame);
    audio.stop();
    game.events.length=0;
    label('heading',mode==='ready'?t('Livello {0}',String(game.level).padStart(2,'0')):
      t({paused:'Pausa',over:'Partita finita',won:'Livello superato'}[mode]));
    label('play',t({ready:'Gioca',paused:'Riprendi',over:'Gioca ancora',won:'Prossimo livello'}[mode]));
    $('restart').hidden=mode!=='paused';
    configure();
  }
}
function pause(){
  if(!active())return;
  show('paused');
  updateRecord(game.score,true);
  slot.save(true);
}
function run(newLevel=false){
  if(!loaded){show('paused');return}
  if(newLevel){
    audio.stop();
    audio.play(game.enemies.some(e=>e.kind==='boss')?'boss':'start');
  }
  motion.observe(game);
  show('playing');
  last=performance.now();elapsed=0;
  frame=requestAnimationFrame(loop);
}
function start(){
  game=new LiveFuse();
  updateRecord.begin();
  tell(t(factory()?'Trova 5 celle':'Trova 5 cristalli'));
  slot.begin();
  run(true);
}
function play(){
  audio.unlock();
  if(mode==='paused')run();
  else if(mode==='won'){
    game.nextLevel();
    tell(game.guardian?t(tactics[game.guardian]):challengeText(),195);
    slot.save(true);run(true);
  }else if(!active())start();
}
function loop(now){
  if(!active())return;
  elapsed+=Math.max(0,Math.min(now-last,100))*HZ/1000;
  last=now;
  const before=game.score,progress=game.progress;
  let warning;
  while(elapsed>=1&&game.phase==='playing'){
    const dir=currentDirection()||queued;
    // The engine decrements the cooldown before testing whether it can move.
    if(game.player.wait<=1){queued=0;pendingSource=null}
    game.step(dir);
    if(audio.enabled)warning=timerCue(game)||warning;
    motion.observe(game);
    elapsed--;
  }
  if(game.score!==before)updateRecord(game.score);
  const sounds=new Set(game.events);
  game.events.length=0;
  if(sounds.has('armed'))tell(t('Carrello innescato!'),50);
  else if(game.progress!==progress)tell(challengeText(),130);
  if(sounds.has('damage'))tell(t('Vita persa'),50);
  else if(sounds.has('gem')&&game.gems===5&&game.phase==='playing')tell(t('Sconfiggi il guardiano'));
  if(game.phase!=='playing'){
    show(game.phase);
    updateRecord(game.score,true);
    slot.save(true);
  }
  if(game.phase==='over')audio.play('over');
  else if(audio.enabled&&(sounds.size||warning)){
    for(const cue of frameCues(sounds,warning))audio.play(cue,game);
  }
  if(!active())return;
  paint();slot.tick(now,true);
  if(active())frame=requestAnimationFrame(loop);
}
for(const id of ['themes','schemes'])for(const b of $(id).children){
  b.addEventListener('click',()=>{
    if(active())return;
    if(id==='themes')theme=b.value;
    else style=b.value;
    const ok=saveChoice(id==='themes'?themeKey:controlsKey,b.value);
    $('warning').hidden=ok;
    if(!ok)label('warning',t('Il browser impedisce di salvare la scelta.'));
    configure();
  });
}
$('play').addEventListener('click',play);
$('restart').addEventListener('click',()=>{
  if(mode==='paused'&&confirm(t('Iniziare una nuova partita? Perderai quella in sospeso.')))start();
});
$('pause').addEventListener('click',pause);
$('pull').addEventListener('click',()=>{pause();$('schemes').querySelector('[aria-pressed=true]').focus()});
function setDirection(dir){
  if(dir===lit)return;
  lit=dir;
  cabinet.dataset.direction=String(dir);
  for(const b of pad.children)b.classList.toggle('held',dir===Number(b.dataset.dir));
}
function currentDirection(){
  return [...keys.values()].at(-1)||held||gesture.direction;
}
// Buffer a quick tap for only the next step. A cancellation or a deliberate
// return to the centre clears the pending step from that pointer alone.
function steer(dir,source){
  if(dir||source===pendingSource){
    queued=dir;
    pendingSource=source;
  }
  setDirection(currentDirection());
}
function plant(){
  if(active()&&game.plant())icons();
}
const keymap={ArrowLeft:-1,ArrowRight:1,ArrowUp:-W,ArrowDown:W,KeyW:-W,KeyA:-1,KeyS:W,KeyD:1};
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.code==='Escape'||e.code==='KeyP'){
    if(e.repeat)return;
    if(active())pause();else if(mode==='paused')run();
    return;
  }
  if(!active())return;
  if(keymap[e.code]){
    e.preventDefault();
    if(!e.repeat){
      keys.set(e.code,keymap[e.code]);
      steer(keymap[e.code],e.code);
    }
  }else if(e.code==='Space'){
    e.preventDefault();
    if(!e.repeat){
      $('charge').classList.add('held');
      plant();
    }
  }
});
window.addEventListener('keyup',e=>{
  if(e.code==='Space')$('charge').classList.remove('held');
  if(keys.delete(e.code))setDirection(currentDirection());
});

function hold(e,initial=false){
  const button=initial&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-dir]');
  const next=button?Number(button.dataset.dir):padDirection(e.clientX,e.clientY,pad.getBoundingClientRect(),held);
  if(held===next)return;
  held=next;
  steer(next,padId);
}
pad.addEventListener('pointerdown',e=>{
  if(!active()||style!=='classic'||padId!==null||e.button!==0)return;
  padId=e.pointerId;
  pad.setPointerCapture(padId);
  hold(e,true);
});
pad.addEventListener('pointermove',e=>{if(padId===e.pointerId)hold(e)});
function liftPad(e){
  if(padId!==e.pointerId)return;
  held=0;padId=null;
  if(e.type==='pointerup')setDirection(currentDirection());
  else steer(0,e.pointerId);
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,liftPad);
for(const button of pad.children){
  button.addEventListener('click',e=>{
    if(active()&&style==='classic'&&!e.detail)steer(Number(button.dataset.dir),'button');
  });
}
$('charge').addEventListener('pointerdown',e=>{
  if(style!=='touch'&&e.button===0)plant();
});
$('charge').addEventListener('click',e=>{if(style!=='touch'&&!e.detail)plant()});
arena.addEventListener('pointerdown',e=>{
  if(!active()||style==='classic'||e.button!==0)return;
  if(gesture.down(e.pointerId,e.clientX,e.clientY,e.timeStamp))arena.setPointerCapture(e.pointerId);
});
function drag(e){
  const dir=gesture.move(e.pointerId,e.clientX,e.clientY);
  if(dir!==undefined)steer(dir,e.pointerId);
}
arena.addEventListener('pointermove',drag);
arena.addEventListener('pointerup',e=>{
  // A short flick may arrive as down/up without a separate move event.
  drag(e);
  const tap=gesture.up(e.pointerId,e.clientX,e.clientY,e.timeStamp);
  setDirection(currentDirection());
  if(tap&&style==='touch')plant();
});
for(const type of ['pointercancel','lostpointercapture']){
  arena.addEventListener(type,e=>{
    if(gesture.cancel(e.pointerId))steer(0,e.pointerId);
  });
}
window.addEventListener('blur',pause);
window.addEventListener('pagehide',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
new ResizeObserver(resize).observe(arena);
function picture(src){
  return new Promise((resolve,reject)=>{
    const image=new Image();
    image.onload=()=>resolve(image);
    image.onerror=reject;
    image.src=src;
  });
}
let loaded=false;
const slot=checkpoint('livefuse',{
  create:()=>new LiveFuse(),state:()=>game,phase:()=>game.phase,start,pause,
  resume:loaded=>{
    game=loaded;
    updateRecord.begin(game.score);
    tell(t('Livello {0}',game.level));
    show('paused');
  }
});
Promise.all([picture('assets/livefuse/mine.png?v=4'),picture('assets/livefuse/factory.png?v=4')]).then(([mine,factory])=>{
  Object.assign(sheets,{mine,factory});
  loaded=true;
  if(active())configure();else show(mode);
  $('play').disabled=false;
}).catch(()=>{label('heading',t('Grafica non disponibile. Ricarica la pagina.'))});
