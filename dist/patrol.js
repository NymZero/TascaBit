import {checkpoint} from './checkpoint.mjs';
import {gameSound} from './game-sounds.mjs';
import {t as tr} from './language.mjs';
import {PatrolGame,W} from './patrol-engine.mjs';
import {setupPatrolThemes} from './patrol-themes.mjs';
import {trackRecord} from './record.mjs';
import {createRenderer,impact} from './patrol-render.mjs';

const audio=gameSound('patrol');
const $=id=>document.getElementById(id);
const canvas=$('canvas');
const picker=$('patrol-picker');
let renderer,theme;
const updateRecord=trackRecord('patrol',$('best'));
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const keys=new Set(),pointers=new Map();
let game=new PatrolGame(),mode='ready',last=0,introTime=0,effects=[];
let drag=null,targetX=null;

function release(){
  keys.clear();
  pointers.clear();
  drag=null;
  targetX=null;
}
function hud(){
  updateRecord(game.score);
  $('score').textContent=String(game.score).padStart(5,'0');
  $('wave').textContent=String(game.wave).padStart(2,'0');
  $('lives').textContent=game.lives===1?tr('1 vita'):game.lives+tr(' vite');
}
function overlay(title,message,label){
  $('overlay').classList.remove('intro');
  for(const id of ['title','message'])$(id).classList.remove('sr-only');
  $('title').textContent=title;
  $('message').textContent=message;
  $('play').textContent=label;
  $('overlay').hidden=false;
  $('play').focus({preventScroll:true});
}
function enterPlay(){
  mode='playing';
  last=0;
  release();
  $('overlay').hidden=true;
  $('pause').disabled=false;
  $('pause').dataset.paused='false';
  $('pause').setAttribute('aria-label',tr('Metti in pausa'));
  hud();
  canvas.focus({preventScroll:true});
  draw();
}
function start(){
  updateRecord.begin();
  game=new PatrolGame();
  game.start();
  effects=[];
  enterPlay();
  slot.begin();
}
function pauseHelp(){
  return tr('Trascina per muovere il {0} e sparare. Da tastiera usa frecce e spazio. Bonus {1} · 150 punti.',tr(theme.pilot),tr(theme.bonus));
}
function pause(){
  if(mode!=='playing')return;
  audio.stop();mode='paused';slot.save();
  release();
  $('pause').dataset.paused='true';
  $('pause').setAttribute('aria-label',tr('Riprendi'));
  overlay(tr('In pausa'),pauseHelp(),tr('Riprendi'));
  $('announcement').textContent=tr('Partita in pausa');
}
function finish(){
  mode='over';
  release();
  $('pause').disabled=true;
  overlay('Game over',tr('{0} punti · Ondata {1}',game.score,game.wave),tr('Rigioca'));
  $('announcement').textContent=tr('Partita terminata. {0} punti.',game.score);
}
$('play').addEventListener('click',()=>mode==='paused'?enterPlay():start());
$('pause').addEventListener('click',()=>mode==='paused'?enterPlay():pause());
$('controls').addEventListener('click',()=>{
  const show=$('pads').hidden;
  $('pads').hidden=!show;
  $('controls').setAttribute('aria-expanded',String(show));
  release();
  if(mode==='playing')canvas.focus({preventScroll:true});
});

function setTarget(e){
  const rect=canvas.getBoundingClientRect();
  targetX=Math.max(18,Math.min(W-18,(e.clientX-rect.left)*W/rect.width));
}
canvas.addEventListener('pointerdown',e=>{
  if(mode!=='playing'||e.button!==0||drag!==null)return;
  e.preventDefault();
  drag=e.pointerId;
  canvas.setPointerCapture(drag);
  setTarget(e);
});
canvas.addEventListener('pointermove',e=>{
  if(e.pointerId===drag){e.preventDefault();setTarget(e);}
});
const endings=['pointerup','pointercancel','lostpointercapture'];
for(const event of endings)canvas.addEventListener(event,e=>{
  if(e.pointerId===drag){drag=null;targetX=null;}
});
for(const side of ['left','right','fire']){
  const button=$(side);
  button.addEventListener('pointerdown',e=>{
    if(mode!=='playing'||e.button!==0)return;
    e.preventDefault();
    pointers.set(e.pointerId,side);
    button.setPointerCapture(e.pointerId);
  });
  for(const event of endings)button.addEventListener(event,e=>pointers.delete(e.pointerId));
  button.addEventListener('click',e=>{
    if(e.detail===0&&mode==='playing'){
      const input=side==='fire'?{fire:true}:{targetX:game.player.x+(side==='left'?-20:20)};
      update(.05,input);
    }
  });
}
document.addEventListener('keydown',e=>{
  if(picker.open)return;
  if(e.key==='Escape'){
    if(!e.repeat){
      if(mode==='playing')pause();
      else if(mode==='paused')enterPlay();
    }
    return;
  }
  if(e.target.closest?.('button,a'))return;
  if(['ArrowLeft','ArrowRight','Space'].includes(e.code)&&mode==='playing'){
    e.preventDefault();
    keys.add(e.code);
  }
});
document.addEventListener('keyup',e=>keys.delete(e.code));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
for(const event of ['blur','pagehide','orientationchange'])window.addEventListener(event,pause);

function draw(){
  renderer.draw(game,mode,introTime,effects,reduced);
}
function update(dt,input){
  const {wave,cool,pose}=game;
  game.update(dt,input);
  if(game.cool>cool)audio.play('shot');
  if(wave===game.wave&&game.pose!==pose)audio.play('step');
  const events=game.drainEvents();
  for(const event of events){
    audio.play(event.type,event.points);
    const fx=impact(event,reduced);
    if(fx)effects.push(fx);
    if(event.type==='hit')$('announcement').textContent=game.lives===1?tr('Colpito. 1 vita rimasta.'):tr('Colpito. {0} vite rimaste.',game.lives);
    if(event.type==='wave')$('announcement').textContent=tr('Ondata completata!');
  }
  if(events.length||wave!==game.wave||game.phase==='over')hud();
  if(game.phase==='over'){
    slot.save();
    if(!events.some(e=>e.type==='hit'))audio.play('over');
    release();
    $('pause').disabled=true;
    // Leave the last ship's explosion visible before showing the score.
    if(effects.some(e=>e.type==='hit'))mode='ending';
    else finish();
  }
}
function frame(now){
  const dt=last?Math.min((now-last)/1000,.05):0;
  last=now;
  if(mode==='ready'&&!reduced){
    introTime+=dt;
    draw();
  }else if(mode==='playing'||mode==='ending'){
    effects.forEach(e=>e.age+=dt);
    effects=effects.filter(e=>e.age<e.duration);
    if(mode==='playing'){
      const pads=[...pointers.values()];
      update(dt,{
        left:keys.has('ArrowLeft')||pads.includes('left'),
        right:keys.has('ArrowRight')||pads.includes('right'),
        fire:drag!==null||keys.has('Space')||pads.includes('fire'),
        targetX:drag!==null?targetX:undefined
      });
    }else if(!effects.some(e=>e.type==='hit'))finish();
    draw();
  }
  slot.tick(now,mode==='playing');
  requestAnimationFrame(frame);
}

$('patrol-open').addEventListener('click',()=>{
  picker.showModal();
  picker.querySelector('[aria-pressed=true]').focus({preventScroll:true});
});
for(const id of ['patrol-close','patrol-done'])$(id).addEventListener('click',()=>picker.close());

setupPatrolThemes(next=>{
  if(theme===next)return;
  // Keep the live wave, projectiles, shield damage and timers intact.
  theme=next;
  renderer=createRenderer(canvas,theme);
  $('patrol-name').textContent=theme.name;
  $('game-title').textContent=tr('Pattuglia')+' · '+theme.name;
  document.title=theme.name+' · '+tr('Pattuglia')+' — TascaBit';
  document.querySelector('meta[name="theme-color"]').content=theme.ink;
  if(mode==='ready')$('title').textContent=theme.name;
  if(mode==='paused')$('message').textContent=pauseHelp();
  draw();
});
hud();
document.fonts?.ready.then(draw);
const slot=checkpoint('patrol',{
  pause,
  state:()=>game,phase:()=>game.phase,create:()=>new PatrolGame(),start,
  resume(restored){
    updateRecord.begin(restored.score);
    game=restored;
    enterPlay();
  }
});
requestAnimationFrame(frame);
$('play').disabled=false;
