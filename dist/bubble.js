import {checkpoint} from './checkpoint.mjs';
import {gameSound} from './game-sounds.mjs';
import {t as tr} from './language.mjs';
import {BubbleGame,W,IDLE_SECONDS} from './bubble-engine.mjs';
import {specialBoard,MISSION_BONUS} from './bubble-levels.mjs';
import {createRenderer} from './bubble-render.mjs';
import {setupBubbleThemes} from './bubble-themes.mjs';
import {trackRecord} from './record.mjs';
const audio=gameSound('bubbles');
const $=id=>document.getElementById(id),canvas=$('canvas'),ctx=canvas.getContext('2d'),field=$('field');
const updateRecord=trackRecord('bubble',$('best'));
const picker=$('bubble-picker'),atlas=new Image();
let renderer,theme;
let clock=0;
let game=new BubbleGame(),mode='ready',angle=-Math.PI/2,drag=null,last=null,effects=[],finishDelay=0,traceKey='',trace=null;
let lastAim=angle;
let scale=1,offsetX=0,offsetY=0,cssWidth=400,cssHeight=700;
const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function updateHUD(){
  updateRecord(game.score);$('score').textContent=String(game.score).padStart(6,'0');$('level').textContent=String(game.level).padStart(2,'0');
  const remaining=game.limit-game.misses;$('pressure').textContent=`↓ ${remaining} ${remaining===1?tr('tiro'):tr('tiri')}`;$('pressure').setAttribute('aria-label',tr('{0} tiri senza scoppio prima della discesa',remaining));
}
function showIdleWarning(){
  const seconds=mode==='playing'?game.idleWarning:0;
  const idle=$('idle');
  if(idle.dataset.seconds===String(seconds))return;
  const warning=Number(idle.dataset.seconds)>0;
  idle.dataset.seconds=String(seconds);
  idle.hidden=!seconds;
  $('hint').hidden=!!seconds;
  if(seconds){
    idle.textContent=tr('Discesa tra {0} s',seconds);
    if(!warning)$('announcement').textContent=idle.textContent;
  }else if(warning)$('announcement').textContent='';
}
function formationTitle(level,board){
  return tr('Speciale {0} · {1}',level,tr(board.name));
}
function missionStatus(){
  const goal=game.mission;
  if(goal.kind==='shots'&&game.progress>=goal.target&&game.phase==='playing')return tr('Bonus scaduto · Continua');
  if(goal.kind!=='shots'&&game.progress===goal.target)return tr('Bonus pronto · Libera il campo');
  return tr('{0} · {1}/{2}',tr(goal.label),game.progress,goal.target);
}
function showMission(){
  $('hint').dataset.mission='true';
  $('hint').textContent=missionStatus();
}
function shieldSample(){
  const ctx=$('shield-sample').getContext('2d');
  ctx.clearRect(0,0,20,20);
  ctx.drawImage(renderer.art.balls[0],0,0);
  ctx.drawImage(renderer.art.shield,0,0);
}
function overlay(eyebrow,title,message,label,rule='',specialLevel=0){
  const board=specialBoard(specialLevel);
  $('formation').hidden=!board;
  const goal=mode==='paused'?game.mission:board?.mission;
  $('mission').hidden=!goal;
  if(goal){
    const task=tr(goal.task,goal.target);
    $('mission-task').textContent=tr('+{0} a fine livello · {1}',MISSION_BONUS,task);
  }
  if(board){
    $('formation-title').textContent=formationTitle(specialLevel,board);
    $('formation-tip').textContent=tr(board.tip);
  }
  $('eyebrow').textContent=eyebrow;$('title').textContent=title;$('message').textContent=message;$('overlay').classList.remove('intro');$('play').textContent=label;$('rule').textContent=rule;$('rule').hidden=!rule;$('overlay').hidden=false;
}
function enterPlay(){
  finishDelay=0;effects=[];traceKey='';
  $('pause').disabled=false;
  const board=game.special&&specialBoard(game.level);
  $('level-label').textContent=board?tr('Speciale'):tr('Livello');
  $('level-label').dataset.special=String(!!board);
  $('hint').dataset.mission='false';
  $('hint').textContent=board?formationTitle(game.level,board):tr('{0} tiri a vuoto o {1} s di inattività',game.limit,IDLE_SECONDS);
  if(game.mission&&game.progress>0)showMission();
  activate();
  $('announcement').textContent=board?formationTitle(game.level,board):tr('Livello {0}',game.level);
  updateHUD();
  resize();
}
function start(){updateRecord.begin();game=new BubbleGame();angle=-Math.PI/2;enterPlay();slot.begin();$('announcement').textContent=tr('Livello 1. Mira e rilascia per lanciare.');}
function pause(){
  if(mode!=='playing')return;
  audio.stop();
  mode='paused';
  showIdleWarning();
  slot.save();
  drag=null;
  overlay(theme.name,tr('Pausa'),tr('Mira con le frecce e tira con lo spazio, oppure trascina e rilascia.'),
    tr('Riprendi'),tr('Le bolle scendono a zero tiri o dopo {0} secondi di inattività. Tienile sopra la linea rosa.',IDLE_SECONDS),game.special?game.level:0);
  $('pause').dataset.paused='true';
  $('pause').setAttribute('aria-label',tr('Riprendi la partita'));
  $('announcement').textContent=tr('Partita in pausa');
}
function activate(){
  mode='playing';
  canvas.focus({preventScroll:true});
  // Start a new frame interval. A pause must never count as idle time.
  last=null;lastAim=angle;drag=null;
  showIdleWarning();
  $('overlay').hidden=true;
  $('pause').dataset.paused='false';
  $('pause').setAttribute('aria-label',tr('Metti in pausa'));
}
function resume(){if(mode==='paused')activate();}
function finish(){
  if(game.phase==='won'){
    mode='won';
    const next=game.level+1;
    const message=game.bonusWon?tr('{0} punti, inclusi {1} di bonus.',game.score,MISSION_BONUS):
      specialBoard(next)?tr('{0} punti',game.score):tr('{0} punti. Pronto per il prossimo?',game.score);
    overlay(tr('CAMPO LIBERO'),tr('Livello {0} superato!',game.level),message,tr('Prossimo livello'),'',next);
  }else{
    mode='over';
    overlay(tr('FINE DELLA PARTITA'),'Game Over',tr('{0} punti al livello {1}.',game.score,game.level),tr('Rigioca'),tr('Le bolle hanno raggiunto la linea rosa.'));
  }
  drag=null;$('pause').disabled=true;
  const preview=$('formation').hidden?'':' '+$('formation-title').textContent+'. '+$('formation-tip').textContent;
  const reward=game.bonusWon?' '+$('message').textContent:'';
  const task=$('mission').hidden?'':' '+$('mission-task').textContent;
  $('announcement').textContent=$('title').textContent+preview+task+reward;
}
function setAim(value){
  angle=game.aim(value);
  // Ignore pointer jitter, but count small deliberate adjustments cumulatively.
  if(Math.abs(angle-lastAim)>=.01){
    lastAim=angle;
    game.resetIdle();
    showIdleWarning();
  }
}
function aimAt(event){const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left-offsetX)/scale,y=(event.clientY-rect.top-offsetY)/scale;const origin=game.launcher;if(y<origin.y-12)setAim(Math.atan2(y-origin.y,x-origin.x));}
function shoot(){
  if(mode!=='playing'||!game.launch(angle))return;
  showIdleWarning();
  audio.play('launch');
  if(!game.mission)$('hint').textContent=tr('Unisci 3 bolle dello stesso colore');
  traceKey='';
}
canvas.addEventListener('pointerdown',event=>{if(!event.isPrimary||mode!=='playing'||game.flight||game.phase!=='playing')return;event.preventDefault();drag=event.pointerId;canvas.setPointerCapture(drag);aimAt(event);});
canvas.addEventListener('pointermove',event=>{if(drag===event.pointerId){event.preventDefault();aimAt(event);}else if(event.pointerType==='mouse'&&mode==='playing'&&!game.flight)aimAt(event);});
canvas.addEventListener('pointerup',event=>{if(drag!==event.pointerId)return;event.preventDefault();aimAt(event);drag=null;shoot();});
canvas.addEventListener('pointercancel',()=>{drag=null;});canvas.addEventListener('lostpointercapture',()=>{drag=null;});
document.addEventListener('keydown',event=>{
  if(picker.open)return;
  if(event.target.closest?.('button,a')&&event.key!=='Escape')return;
  if(event.key==='Escape'){event.preventDefault();mode==='playing'?pause():resume();return;}
  if(mode!=='playing')return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();setAim(angle+(event.key==='ArrowLeft'?-.035:.035));}
  if(event.code==='Space'&&!event.repeat){event.preventDefault();shoot();}
});
$('pause').addEventListener('click',()=>mode==='paused'?resume():pause());
$('play').addEventListener('click',()=>{if(mode==='paused')resume();else if(mode==='won'){game.nextLevel();angle=-Math.PI/2;enterPlay();}else start();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);window.addEventListener('orientationchange',pause);
function resize(){
  const rect=canvas.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  cssWidth=rect.width;cssHeight=rect.height;
  const ratio=Math.min(window.devicePixelRatio||1,3);
  canvas.width=Math.round(cssWidth*ratio);
  canvas.height=Math.round(cssHeight*ratio);
  // Only the non-playable title artwork fills the entire viewport.
  if(mode==='ready')game.height=Math.max(500,Math.min(940,W*cssHeight/cssWidth));
  // Keep the full canvas as the touch target. Rails, sprites and aimAt
  // all use the same inset and uniform scale, including after a rotation.
  scale=Math.min(cssWidth/W,cssHeight/game.height);
  offsetX=Math.max(0,(cssWidth-W*scale)/2);
  offsetY=Math.max(0,(cssHeight-game.height*scale)/2);
  field.style.setProperty('--pad-x',offsetX+'px');
  field.style.setProperty('--pad-y',offsetY+'px');
  traceKey='';
  draw();
}
window.addEventListener('resize',resize);if(window.ResizeObserver)new ResizeObserver(resize).observe(field);
function draw(){
  ctx.setTransform(canvas.width/cssWidth,0,0,canvas.height/cssHeight,0,0);
  ctx.clearRect(0,0,cssWidth,cssHeight);
  ctx.save();
  ctx.translate(offsetX,offsetY);
  ctx.scale(scale,scale);
  ctx.beginPath();ctx.rect(0,0,W,game.height);ctx.clip();
  if(!game.flight&&game.phase==='playing'&&mode==='playing'){
    const k=game.revision+':'+angle;
    if(k!==traceKey){trace=game.trace(angle);traceKey=k;}
  }else{trace=null;traceKey='';}
  renderer.draw(game,mode,clock,angle,trace,effects);
  ctx.restore();
}
function frame(now){
  const elapsed=last===null?0:Math.max(0,(now-last)/1000);
  const dt=Math.min(elapsed,.04);
  last=now;
  if(mode==='playing'){
    const flight=game.flight, vx=flight?.vx;
    game.update(flight?dt:elapsed);
    showIdleWarning();
    const events=game.drainEvents();
    if(flight&&flight.vx!==vx)audio.play('bounce');
    if(flight&&!game.flight&&!events.length)audio.play('stick');
    for(const event of events){
      // Shield fragments accompany the existing pop sound.
      if(event.type!=='crack')audio.play(event.type,event.bubbles?.length);
      if(event.bubbles&&!reduceMotion)for(const b of event.bubbles)effects.push({...b,type:event.type,age:0,duration:event.type==='fall'?.8:.4});
      if(event.type==='pop'){$('hint').textContent='Pop!';$('announcement').textContent=tr('Gruppo eliminato. {0} punti.',game.score);}
      if(event.type==='crack')$('announcement').textContent=tr('Scudo rotto!');
      if(event.type==='fall')$('hint').textContent=tr('Caduta libera!');
      if(event.type==='lower'){$('hint').textContent=tr('Le bolle scendono!');$('announcement').textContent=tr('Le bolle sono scese di una fila');}
      if(event.type==='won'||event.type==='over')finishDelay=reduceMotion?.05:.8;
    }
    if(game.mission&&game.phase==='playing'&&((flight&&!game.flight)||events.some(e=>e.type==='lower'))){
      showMission();
      $('announcement').textContent=(events.length?$('announcement').textContent+' ':'')+$('hint').textContent;
    }
    if(events.length)updateHUD();
    // Non-matching shots also update the countdown.
    const remaining=game.limit-game.misses;if($('pressure').dataset.remaining!==String(remaining)){updateHUD();$('pressure').dataset.remaining=String(remaining);}
    effects.forEach(e=>e.age+=dt);effects=effects.filter(e=>e.age<e.duration);
    if(finishDelay>0){finishDelay-=dt;if(finishDelay<=0){finish();draw();}}
  }
  if(!reduceMotion&&(mode==='playing'||mode==='ready'))clock+=dt;
  if(mode==='playing'||(mode==='ready'&&!reduceMotion))draw();
  slot.tick(now,mode==='playing');
  requestAnimationFrame(frame);
}
$('bubble-open').addEventListener('click',()=>{
  picker.showModal();
  picker.querySelector('[aria-pressed=true]').focus({preventScroll:true});
});
for(const id of ['bubble-close','bubble-done'])$(id).addEventListener('click',()=>picker.close());

setupBubbleThemes(next=>{
  if(theme===next)return;
  // Changing the artwork must never relaunch the current shot or rebuild the grid.
  theme=next;
  renderer=createRenderer(ctx,theme,atlas);
  shieldSample();
  $('game-title').textContent=tr('Bolle')+' · '+theme.name;
  document.title=theme.name+' · '+tr('Bolle')+' — TascaBit';
  document.querySelector('meta[name="theme-color"]').content=theme.ink;
  if(mode==='ready'){
    const logo=$('logo'),pen=logo.getContext('2d');
    pen.clearRect(0,0,logo.width,logo.height);
    pen.drawImage(renderer.title,0,0);
    logo.setAttribute('aria-label',theme.name);
    logo.textContent=theme.name;
  }else if(mode==='paused')$('eyebrow').textContent=theme.name;
  draw();
});
atlas.onload=draw;
atlas.src='assets/bubble/worlds.webp';
const slot=checkpoint('bubble',{
  pause,
  state:()=>game,phase:()=>game.phase,create:()=>new BubbleGame(),start,
  angle:()=>angle,
  resume(restored,savedAngle,phase){
    updateRecord.begin(restored.score);
    game=restored;
    angle=phase==='won'?-Math.PI/2:savedAngle;
    enterPlay();
  }
});
resize();updateHUD();requestAnimationFrame(frame);
document.fonts?.ready.then(draw);
$('play').disabled=false;
