import {checkpoint} from './checkpoint.mjs';
import {gameSound} from './game-sounds.mjs';
import {t as tr} from './language.mjs';
import {trackRecord} from './record.mjs';
import {MazeGame} from './maze-engine.mjs';
import {setupMazeThemes} from './maze-themes.mjs';
import {W,H,createMazeRenderer} from './maze-render.mjs';
const audio=gameSound('maze');
const $=id=>document.getElementById(id),canvas=$('canvas'),ctx=canvas.getContext('2d'),field=$('field');
const picker=$('maze-picker');
let theme,renderer;
let game=new MazeGame(),mode='ready',last=0,gesture=null,arrows=false,width=400,height=550;
const updateRecord=trackRecord('maze',$('best'));
try{arrows=localStorage.getItem('tascabit-maze-arrows')==='true';}catch{}
function hud(){updateRecord(game.score);$('score').textContent=String(game.score).padStart(6,'0');$('level').textContent=String(game.level).padStart(2,'0');$('lives').textContent=game.lives===1?tr('1 vita'):game.lives+tr(' vite');}
function show(eyebrow,title,message,label){$('eyebrow').textContent=eyebrow;$('title').textContent=title;$('message').textContent=message;$('play').textContent=label;$('rule').hidden=true;$('overlay').hidden=false;}
function enterPlay(){mode='playing';hint();last=0;gesture=null;$('overlay').hidden=true;$('pause').disabled=false;$('pause').dataset.paused='false';$('pause').setAttribute('aria-label',tr('Metti in pausa'));hud();canvas.focus({preventScroll:true});}
function start(){updateRecord.begin();game=new MazeGame();enterPlay();slot.begin();}
function pause(){if(mode!=='playing')return;audio.stop();mode='paused';slot.save();gesture=null;show(theme.name,tr('PAUSA'),tr('Livello {0} · {1} punti',game.level,game.score),tr('RIPRENDI'));$('pause').dataset.paused='true';$('pause').setAttribute('aria-label',tr('Riprendi la partita'));}
function resume(){if(mode!=='paused')return;enterPlay();}
function finish(){
  slot.save();
  mode=game.phase;gesture=null;$('pause').disabled=true;hud();if(mode==='won')show(tr('LABIRINTO COMPLETATO'),tr('EVVIVA!'),tr('{0} punti. Il prossimo livello sarà più veloce.',game.score),tr('PROSSIMO LIVELLO'));else if(mode==='lost')show(tr('UN’ALTRA POSSIBILITÀ'),tr('RIPROVA'),game.lives===1?tr('Ti rimane una vita. Conservi gli oggetti raccolti.'):tr('Ti rimangono {0} vite. Conservi gli oggetti raccolti.',game.lives),tr('CONTINUA'));else show(tr('FINE DELLA PARTITA'),'GAME OVER',tr('{0} punti · livello {1}',game.score,game.level),tr('RIGIOCA'));$('announcement').textContent=$('title').textContent+' '+$('message').textContent;}
function applyArrows(){ $('directions').hidden=!arrows;$('arrows').setAttribute('aria-expanded',String(arrows));}
$('arrows').addEventListener('click',()=>{arrows=!arrows;applyArrows();try{localStorage.setItem('tascabit-maze-arrows',String(arrows));}catch{}resize();});
$('play').addEventListener('click',()=>{if(mode==='paused')resume();else if(mode==='lost'){game.continueLife();enterPlay();}else if(mode==='won'){game.nextLevel();enterPlay();}else start();});$('pause').addEventListener('click',()=>mode==='paused'?resume():pause());
function turn(dir){if(mode==='playing')game.turn(dir);}
document.querySelectorAll('[data-dir]').forEach(button=>{button.addEventListener('pointerdown',e=>{e.preventDefault();turn(button.dataset.dir);});button.addEventListener('click',e=>{if(e.detail===0)turn(button.dataset.dir);});});
canvas.addEventListener('pointerdown',e=>{if(mode!=='playing'||!e.isPrimary||e.button!==0)return;e.preventDefault();gesture={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
function swipe(e){if(!gesture||gesture.id!==e.pointerId)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(Math.max(Math.abs(dx),Math.abs(dy))<12)return;turn(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');gesture.x=e.clientX;gesture.y=e.clientY;}
canvas.addEventListener('pointermove',e=>{if(gesture){e.preventDefault();swipe(e);}});canvas.addEventListener('pointerup',e=>{swipe(e);gesture=null;});canvas.addEventListener('pointercancel',()=>{gesture=null;});
document.addEventListener('keydown',e=>{if(picker.open||e.target.closest?.('button,a'))return;const dir={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'}[e.key];if(dir){e.preventDefault();turn(dir);}if((e.key==='Escape'||e.code==='Space')&&!e.repeat){e.preventDefault();mode==='playing'?pause():resume();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);window.addEventListener('orientationchange',pause);
function resize(){const r=field.getBoundingClientRect();if(!r.width||!r.height)return;width=r.width;height=r.height;const dpr=Math.min(window.devicePixelRatio||1,3);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);draw();}
window.addEventListener('resize',resize);if(window.ResizeObserver)new ResizeObserver(resize).observe(field);

function draw(){
  if(!renderer)return;
  const scale=Math.min(canvas.width/W,canvas.height/H);
  const w=Math.round(W*scale),h=Math.round(H*scale);
  ctx.fillStyle=theme.ink;ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(renderer.draw(game,$('best').textContent),Math.floor((canvas.width-w)/2),Math.floor((canvas.height-h)/2),w,h);
}
function hint(){
  $('hint').textContent=game.fright?tr('Cattura i nemici bianchi prima che la barra si svuoti!'):tr('Scorri per girare, anche prima dell’incrocio.');
}
function frame(now){
  const dt=last?Math.min((now-last)/1000,.04):0;last=now;
  if(mode==='playing'){
    const score=game.score,items=game.items.size,active=!!game.fright;
    game.update(dt);
    const events=game.drainEvents();
    if(game.items.size<items&&!events.some(e=>e.type==='power'))audio.play('dot');
    for(const event of events){
      audio.play(event.type);
      if(['won','lost','over'].includes(event.type))finish();
      if(event.type==='extra')$('announcement').textContent=tr('Vita extra!');
    }
    if(active!==!!game.fright)hint();
    if(score!==game.score||events.length)hud();
    draw();
  }
  slot.tick(now,mode==='playing');
  requestAnimationFrame(frame);
}
$('maze-open').addEventListener('click',()=>{
  picker.showModal();
  picker.querySelector('[aria-pressed=true]').focus({preventScroll:true});
});
for(const id of ['maze-close','maze-done'])$(id).addEventListener('click',()=>picker.close());
setupMazeThemes(next=>{
  if(theme===next)return;
  theme=next;
  renderer=createMazeRenderer(theme);
  document.title=theme.name+' · '+tr('Labirinto')+' — TascaBit';
  document.querySelector('meta[name="theme-color"]').content=theme.ink;
  const cast=$('cast').getContext('2d'),art=renderer.art;
  cast.clearRect(0,0,256,56);
  art.hero(cast,37,28,3);
  art.pickup(cast,92,28);
  art.power(cast,140,28);
  art.enemy(cast,210,28,3);
  if(mode==='ready'){
    $('title').textContent=theme.name;
    $('message').textContent=tr(theme.intro);
    $('rule').textContent=tr('3 vite · tunnel laterale · bonus {0}',tr(theme.bonus));
  }else if(mode==='paused')$('eyebrow').textContent=theme.name;
  draw();
});
const slot=checkpoint('maze',{
  pause,
  state:()=>game,phase:()=>game.phase,create:()=>new MazeGame(),start,
  resume(restored){
    updateRecord.begin(restored.score);
    game=restored;
    enterPlay();
    draw();
  }
});
applyArrows();hud();resize();requestAnimationFrame(frame);
document.fonts?.ready.then(draw);
$('play').disabled=false;
