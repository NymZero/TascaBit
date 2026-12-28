import {checkpoint} from './checkpoint.mjs';
import {gameSound} from './game-sounds.mjs';
import {t as tr} from './language.mjs';
import {BlocksGame,COLS,ROWS} from './blocks-engine.mjs';
import {trackRecord} from './record.mjs';
import {createRenderer} from './blocks-render.mjs';
import {setupBlockThemes} from './blocks-scenes.mjs';

const audio=gameSound('blocks');
const $=id=>document.getElementById(id);
const canvas=$('canvas');
const picker=$('block-picker');
let renderer,theme;
const updateRecord=trackRecord('blocks',$('best'));
const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let hintTimer;
let game=new BlocksGame(),mode='ready',last=0,gesture=null,effect=null,elapsed=0;
let cell=24,dirty=true;

function hud(){
  updateRecord(game.score);
  $('score').textContent=String(game.score).padStart(6,'0');
  $('lines').textContent=String(game.lines).padStart(2,'0');
  $('level').textContent=String(game.level).padStart(2,'0');
  $('progress').textContent=game.lines%10+' / 10';
  $('meter').style.width=game.lines%10*10+'%';
  renderer.next(game.queue[0]);
  dirty=true;
}
function show(eyebrow,title,message,label){
  $('overlay').classList.remove('intro');
  $('title').classList.remove('sr-only');
  $('eyebrow').textContent=eyebrow;
  $('title').textContent=title;
  $('message').textContent=message;
  $('play').textContent=label;
  $('overlay').hidden=false;
  $('play').focus({preventScroll:true});
}
function controls(enabled){
  $('rotate').disabled=!enabled;
  $('drop').disabled=!enabled;
}
function enterPlay(){
  mode='playing';
  last=0;
  gesture=null;
  $('overlay').hidden=true;
  $('pause').disabled=false;
  $('pause').querySelector('span').textContent='Ⅱ';
  $('pause').setAttribute('aria-label',tr('Metti in pausa'));
  controls(true);
  canvas.focus({preventScroll:true});
  hud();
}
function start(){
  updateRecord.begin();
  if(mode!=='ready')game=new BlocksGame();
  effect=null;
  $('hint').hidden=true;
  enterPlay();
  slot.begin();
}
function pause(){
  if(mode!=='playing')return;
  audio.stop();mode='paused';slot.save();
  gesture=null;
  controls(false);
  show(theme.name,tr('Pausa'),tr('Ogni 10 righe aumenta la velocità.'),tr('Riprendi'));
  $('pause').querySelector('span').textContent='▷';
  $('pause').setAttribute('aria-label',tr('Riprendi la partita'));
  $('announcement').textContent=tr('Partita in pausa');
}
function resume(){
  if(mode==='paused')enterPlay();
}
function finish(){
  slot.save();
  mode='over';
  gesture=null;
  effect=null;
  controls(false);
  $('pause').disabled=true;
  show(theme.name,'Game over',tr('{0} punti · {1} righe · livello {2}',game.score,game.lines,game.level),tr('Rigioca'));
  $('announcement').textContent=tr('Partita terminata. {0} punti.',game.score);
}
function consume(){
  const events=game.drainEvents();
  // A second lock may follow a hard drop before the previous effect has ended.
  if(events.some(e=>e.type==='lock'))effect=null;
  for(const e of events){
    audio.play(e.type,e.rows?.length);
    if(e.type==='clear'){
      const quad=e.rows.length===4;
      if(!reduceMotion)effect={...e,age:0,duration:quad ? .86 : .23};
      const count=quad?tr('Quattro righe in un colpo!'):e.rows.length===1?tr('Riga completata'):e.rows.length+tr(' righe completate');
      $('hint').textContent=count+' · +'+e.points;
      $('announcement').textContent=$('hint').textContent;
      $('hint').hidden=false;
      clearTimeout(hintTimer);
      hintTimer=setTimeout(()=>{$('hint').hidden=true},1400);
    }
    if(e.type==='over')finish();
  }
  hud();
}
function rotate(direction){if(game.rotate(direction))audio.play('rotate');}
function act(action){if(mode!=='playing')return;if(action==='rotate')rotate();if(action==='drop')game.hardDrop();consume();if(mode==='playing')canvas.focus({preventScroll:true});}
$('rotate').addEventListener('click',()=>act('rotate'));$('drop').addEventListener('click',()=>act('drop'));$('play').addEventListener('click',()=>mode==='paused'?resume():start());$('pause').addEventListener('click',()=>mode==='paused'?resume():pause());
canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||mode!=='playing')return;e.preventDefault();gesture={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false,serial:game.serial};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!gesture||gesture.id!==e.pointerId||mode!=='playing')return;e.preventDefault();if(gesture.serial!==game.serial){gesture.moved=true;return;}const threshold=Math.max(14,Math.min(28,cell*.7));if(Math.hypot(e.clientX-gesture.startX,e.clientY-gesture.startY)>8)gesture.moved=true;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;const steps=Math.trunc(dx/threshold);if(steps){for(let i=0;i<Math.min(COLS,Math.abs(steps));i++)game.move(Math.sign(steps));gesture.x+=steps*threshold;}
  const down=Math.floor(dy/threshold);if(down>0){for(let i=0;i<Math.min(ROWS,down);i++)game.stepDown(true);gesture.y+=down*threshold;}else if(dy<0)gesture.y=e.clientY;
  consume();
});
canvas.addEventListener('pointerup',e=>{if(!gesture||gesture.id!==e.pointerId)return;e.preventDefault();if(mode==='playing'&&gesture.serial===game.serial&&!gesture.moved&&Math.hypot(e.clientX-gesture.startX,e.clientY-gesture.startY)<8)act('rotate');gesture=null;});
canvas.addEventListener('pointercancel',()=>{gesture=null;});canvas.addEventListener('lostpointercapture',()=>{gesture=null;});
document.addEventListener('keydown',e=>{if(picker.open)return;if(e.target.closest?.('button,a')&&e.key!=='Escape')return;if(e.key==='Escape'){e.preventDefault();mode==='playing'?pause():resume();return;}if(mode!=='playing')return;const key=e.key;if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','z','x',' '].includes(key)){e.preventDefault();if(key==='ArrowLeft')game.move(-1);if(key==='ArrowRight')game.move(1);if(key==='ArrowDown')game.stepDown(true);if(!e.repeat){if(key==='ArrowUp'||key==='x')rotate();if(key==='z')rotate(-1);if(key===' ')game.hardDrop();}consume();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);window.addEventListener('orientationchange',pause);
function resize(){
  cell=$('field').getBoundingClientRect().width/COLS;
  dirty=true;
}
window.addEventListener('resize',resize);
if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas);
function frame(now){
  const dt=last?Math.min((now-last)/1000,.04):0;
  last=now;
  if(mode==='playing'){
    if(effect){
      effect.age+=dt;
      if(effect.age>=effect.duration)effect=null;
      dirty=true;
    }
    const previousSerial=game.serial,previousY=game.active.y;
    game.update(dt);
    if(game.serial!==previousSerial||game.phase==='over')consume();
    if(game.active.y!==previousY)dirty=true;
  }else if(mode==='ready'&&!reduceMotion){
    elapsed+=dt;
    dirty=true;
  }
  if(dirty){
    renderer.draw(game,mode,elapsed,effect);
    dirty=false;
  }
  slot.tick(now,mode==='playing');
  requestAnimationFrame(frame);
}
$('block-open').addEventListener('click',()=>{
  picker.showModal();
  picker.querySelector('[aria-pressed=true]').focus({preventScroll:true});
});
for(const id of ['block-close','block-done'])$(id).addEventListener('click',()=>picker.close());

setupBlockThemes(next=>{
  if(next===theme)return;
  // The same game, including any pending row animation, survives the switch.
  theme=next;
  renderer=createRenderer(canvas,$('preview'),theme);
  $('game-title').textContent=tr('Blocchi')+' · '+theme.name;
  $('eyebrow').textContent=theme.name;
  document.title=theme.name+' · '+tr('Blocchi')+' — TascaBit';
  document.querySelector('meta[name="theme-color"]').content=theme.ink;
  renderer.draw(game,mode,elapsed,effect);
  dirty=false;
});
const slot=checkpoint('blocks',{
  pause,
  state:()=>game,phase:()=>game.phase,create:()=>new BlocksGame(),start,
  resume(restored){
    updateRecord.begin(restored.score);
    game=restored;
    enterPlay();
  }
});
resize();hud();requestAnimationFrame(frame);
$('play').disabled=false;
