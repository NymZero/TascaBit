import {checkpoint} from './checkpoint.mjs';
import {gameSound} from './game-sounds.mjs';
import {t as tr} from './language.mjs';
import {BubbleGame,W} from './bubble-engine.mjs';
import {createRenderer} from './bubble-render.mjs';
import {setupBubbleThemes} from './bubble-themes.mjs';
import {trackRecord} from './record.mjs';
const audio=gameSound('bubbles');
const $=id=>document.getElementById(id),canvas=$('canvas'),ctx=canvas.getContext('2d'),field=$('field');
const updateRecord=trackRecord('bubble',$('best'));
const picker=$('bubble-picker'),atlas=new Image();
let renderer,theme;
let clock=0;
let game=new BubbleGame(),mode='ready',angle=-Math.PI/2,drag=null,last=0,effects=[],finishDelay=0,traceKey='',trace=null;
let scale=1,offsetX=0,offsetY=0,cssWidth=400,cssHeight=700;
const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function screenSize(){const rect=canvas.getBoundingClientRect();return Math.max(500,Math.min(940,W*rect.height/Math.max(rect.width,1)));}
function updateHUD(){
  updateRecord(game.score);$('score').textContent=String(game.score).padStart(6,'0');$('level').textContent=String(game.level).padStart(2,'0');
  const remaining=game.limit-game.misses;$('pressure').textContent=`↓ ${remaining} ${remaining===1?tr('tiro'):tr('tiri')}`;$('pressure').setAttribute('aria-label',tr('{0} tiri senza scoppio prima della discesa',remaining));
}
function overlay(eyebrow,title,message,label,rule=''){
  $('eyebrow').textContent=eyebrow;$('title').textContent=title;$('message').textContent=message;$('overlay').classList.remove('intro');$('play').textContent=label;$('rule').textContent=rule;$('rule').hidden=!rule;$('overlay').hidden=false;
}
function enterPlay(){mode='playing';canvas.focus({preventScroll:true});last=0;finishDelay=0;effects=[];traceKey='';$('overlay').hidden=true;$('pause').disabled=false;$('pause').dataset.paused='false';$('pause').setAttribute('aria-label',tr('Metti in pausa'));$('hint').textContent=tr('Discesa dopo {0} tiri senza scoppi',game.limit);updateHUD();resize();}
function start(){updateRecord.begin();game=new BubbleGame(screenSize());angle=-Math.PI/2;enterPlay();slot.begin();$('announcement').textContent=tr('Livello 1. Mira e rilascia per lanciare.');}
function pause(){if(mode!=='playing')return;audio.stop();mode='paused';slot.save();drag=null;overlay(theme.name,tr('Pausa'),tr('Mira con le frecce e tira con lo spazio, oppure trascina e rilascia.'),tr('Riprendi'),tr('A zero tiri le bolle scendono. Tienile sopra la linea rosa.'));$('pause').dataset.paused='true';$('pause').setAttribute('aria-label',tr('Riprendi la partita'));$('announcement').textContent=tr('Partita in pausa');}
function resume(){if(mode!=='paused')return;mode='playing';canvas.focus({preventScroll:true});last=0;drag=null;$('overlay').hidden=true;$('pause').dataset.paused='false';$('pause').setAttribute('aria-label',tr('Metti in pausa'));}
function finish(){
  if(game.phase==='won'){mode='won';overlay(tr('CAMPO LIBERO'),tr('Livello {0} superato!',game.level),tr('{0} punti. Pronto per il prossimo?',game.score),tr('Prossimo livello'));}
  else{mode='over';overlay(tr('FINE DELLA PARTITA'),'Game Over',tr('{0} punti al livello {1}.',game.score,game.level),tr('Rigioca'),tr('Le bolle hanno raggiunto la linea rosa.'));}
  drag=null;$('pause').disabled=true;$('announcement').textContent=$('title').textContent;
}
function aimAt(event){const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left-offsetX)/scale,y=(event.clientY-rect.top-offsetY)/scale;const origin=game.launcher;if(y<origin.y-12)angle=game.aim(Math.atan2(y-origin.y,x-origin.x));}
function shoot(){if(mode!=='playing')return;if(game.launch(angle)){audio.play('launch');$('hint').textContent=tr('Unisci 3 bolle dello stesso colore');traceKey='';}}
canvas.addEventListener('pointerdown',event=>{if(!event.isPrimary||mode!=='playing'||game.flight||game.phase!=='playing')return;event.preventDefault();drag=event.pointerId;canvas.setPointerCapture(drag);aimAt(event);});
canvas.addEventListener('pointermove',event=>{if(drag===event.pointerId){event.preventDefault();aimAt(event);}else if(event.pointerType==='mouse'&&mode==='playing'&&!game.flight)aimAt(event);});
canvas.addEventListener('pointerup',event=>{if(drag!==event.pointerId)return;event.preventDefault();aimAt(event);drag=null;shoot();});
canvas.addEventListener('pointercancel',()=>{drag=null;});canvas.addEventListener('lostpointercapture',()=>{drag=null;});
document.addEventListener('keydown',event=>{
  if(picker.open)return;
  if(event.target.closest?.('button,a')&&event.key!=='Escape')return;
  if(event.key==='Escape'){event.preventDefault();mode==='playing'?pause():resume();return;}
  if(mode!=='playing')return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();angle=game.aim(angle+(event.key==='ArrowLeft'?-.035:.035));}
  if(event.code==='Space'&&!event.repeat){event.preventDefault();shoot();}
});
$('pause').addEventListener('click',()=>mode==='paused'?resume():pause());
$('play').addEventListener('click',()=>{if(mode==='paused')resume();else if(mode==='won'){game.nextLevel();angle=-Math.PI/2;enterPlay();$('announcement').textContent=tr('Livello {0}',game.level);}else start();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);window.addEventListener('orientationchange',pause);
function resize(){const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;cssWidth=rect.width;cssHeight=rect.height;const ratio=Math.min(window.devicePixelRatio||1,3);canvas.width=Math.round(cssWidth*ratio);canvas.height=Math.round(cssHeight*ratio);if(mode==='ready')game=new BubbleGame(screenSize());scale=Math.min(cssWidth/W,cssHeight/game.height);offsetX=(cssWidth-W*scale)/2;offsetY=(cssHeight-game.height*scale)/2;traceKey='';draw();}
window.addEventListener('resize',resize);if(window.ResizeObserver)new ResizeObserver(resize).observe(field);
function draw(){
  const ratio=canvas.width/cssWidth;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,cssWidth,cssHeight);
  ctx.save();
  ctx.translate(offsetX,offsetY);
  ctx.scale(scale,scale);
  if(!game.flight&&game.phase==='playing'&&mode==='playing'){
    const k=game.revision+':'+angle;
    if(k!==traceKey){trace=game.trace(angle);traceKey=k;}
  }else{trace=null;traceKey='';}
  renderer.draw(game,mode,clock,angle,trace,effects);
  ctx.restore();
}
function frame(now){const dt=last?Math.min((now-last)/1000,.04):0;last=now;
  if(mode==='playing'){
    const flight=game.flight, vx=flight?.vx;
    game.update(dt);const events=game.drainEvents();
    if(flight&&flight.vx!==vx)audio.play('bounce');
    if(flight&&!game.flight&&!events.length)audio.play('stick');
    for(const event of events){
      audio.play(event.type,event.bubbles?.length);
      if(event.bubbles&&!reduceMotion)for(const b of event.bubbles)effects.push({...b,type:event.type,age:0,duration:event.type==='fall'?.8:.4});
      if(event.type==='pop'){$('hint').textContent='Pop!';$('announcement').textContent=tr('Gruppo eliminato. {0} punti.',game.score);}
      if(event.type==='fall')$('hint').textContent=tr('Caduta libera!');
      if(event.type==='lower'){$('hint').textContent=tr('Le bolle scendono!');$('announcement').textContent=tr('Le bolle sono scese di una fila');}
      if(event.type==='won'||event.type==='over')finishDelay=reduceMotion?.05:.8;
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
