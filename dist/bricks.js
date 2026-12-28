import {checkpoint} from './checkpoint.mjs';
import {gameSound} from './game-sounds.mjs';
import {t as tr} from './language.mjs';
import {createRenderer,RAIL,VIEW_WIDTH} from './bricks-render.mjs';
import {setupBrickThemes} from './brick-themes.mjs';
import {BricksGame} from './bricks-engine.mjs';
import {trackRecord} from './record.mjs';
const audio=gameSound('bricks');
const $=id=>document.getElementById(id),canvas=$('canvas'),ctx=canvas.getContext('2d'),field=$('field');
const updateRecord=trackRecord('bricks',$('best'));
const atlas=new Image(),picker=$('brick-picker');
let renderer,theme;
const trails=new Map();
let elapsed=0;
let game=new BricksGame(),mode='ready',last=0,drag=null,keys=new Set(),effects=[],finishDelay=0;
let cssWidth=400,cssHeight=700,scale=1,offsetX=0,offsetY=0;
const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function heightForScreen(){const r=field.getBoundingClientRect();return Math.max(500,Math.min(940,Math.round(VIEW_WIDTH*r.height/Math.max(1,r.width)-RAIL)));}
function hud(){
  updateRecord(game.score);$('score').textContent=String(game.score).padStart(6,'0');$('level').textContent=String(game.level).padStart(2,'0');
  $('lives').textContent=game.lives===1?tr('1 vita rimasta'):game.lives+tr(' vite rimaste');
  const count=game.bricks.filter(b=>b.hp>0).length;$('remaining').textContent=`${count} ${count===1?tr('mattone'):tr('mattoni')}`;
}
function show(eyebrow,title,message,label,rule=''){
  $('overlay').classList.remove('intro');
  $('eyebrow').textContent=eyebrow;
  $('title').textContent=title;
  $('message').textContent=message;
  $('play').textContent=label;
  $('rule').textContent=rule;
  $('rule').hidden=!rule;
  $('overlay').hidden=false;
  $('play').focus({preventScroll:true});
}
function enterPlay(){mode='playing';last=0;drag=null;keys.clear();effects=[];trails.clear();finishDelay=0;$('overlay').hidden=true;$('pause').disabled=false;$('pause').setAttribute('aria-label',tr('Metti in pausa'));$('hint').textContent=tr('Tocca e rilascia per lanciare');hud();resize();canvas.focus({preventScroll:true});}
function start(){updateRecord.begin();game=new BricksGame(heightForScreen());enterPlay();slot.begin();$('announcement').textContent=tr('Livello 1. Hai 3 vite. Tocca il campo e rilascia per lanciare.');}
function pause(){if(mode!=='playing')return;audio.stop();mode='paused';slot.save();drag=null;keys.clear();show(theme.name.toUpperCase(),tr('Pausa'),tr('Trascina o usa le frecce. Colpisci con i lati della racchetta per cambiare direzione.'),tr('Riprendi'),tr('M · Tre palline   L · Laser automatico per 10 s   E · Racchetta estesa per 15 s'));$('pause').setAttribute('aria-label',tr('Riprendi la partita'));$('announcement').textContent=tr('Partita in pausa');}
function resume(){if(mode!=='paused')return;mode='playing';last=0;drag=null;$('overlay').hidden=true;$('pause').setAttribute('aria-label',tr('Metti in pausa'));canvas.focus({preventScroll:true});}
function finish(){
  keys.clear();drag=null;$('pause').disabled=true;
  if(game.phase==='won'){mode='won';show(tr('CAMPO LIBERO'),tr('Livello {0} superato!',game.level),tr('{0} punti, inclusi {1} di bonus.',game.score,game.level*100),tr('Prossimo livello'));}
  else if(game.phase==='lost'){mode='lost';show(tr('PALLINA PERSA'),tr('Riprova'),game.lives===1?tr('Ti rimane 1 vita. I mattoni già distrutti restano eliminati.'):tr('Ti rimangono {0} vite. I mattoni già distrutti restano eliminati.',game.lives),tr('Continua'));}
  else{mode='over';show(tr('FINE DELLA PARTITA'),'Game Over',tr('{0} punti al livello {1}.',game.score,game.level),tr('Rigioca'));}
  $('announcement').textContent=$('title').textContent+' '+$('message').textContent;
}
function launch(){if(mode==='playing'&&game.launch()){audio.play('launch');$('hint').textContent=tr('Trascina per muovere la racchetta');trails.clear();}}
function point(event){const rect=canvas.getBoundingClientRect();game.movePaddle((event.clientX-rect.left-offsetX)/scale);}
canvas.addEventListener('pointerdown',event=>{if(!event.isPrimary||event.button!==0||mode!=='playing')return;event.preventDefault();drag=event.pointerId;canvas.setPointerCapture(drag);point(event);});
canvas.addEventListener('pointermove',event=>{if(mode!=='playing')return;if(drag===event.pointerId){event.preventDefault();point(event);}else if(event.pointerType==='mouse'&&drag===null)point(event);});
canvas.addEventListener('pointerup',event=>{if(drag!==event.pointerId)return;event.preventDefault();point(event);drag=null;launch();});
canvas.addEventListener('pointercancel',()=>{drag=null;});canvas.addEventListener('lostpointercapture',()=>{drag=null;});
document.addEventListener('keydown',event=>{if(picker.open)return;if(event.target.closest?.('button,a')&&event.key!=='Escape')return;if(event.key==='Escape'){event.preventDefault();mode==='playing'?pause():resume();return;}if(mode!=='playing')return;if(['ArrowLeft','ArrowRight','a','d'].includes(event.key)){event.preventDefault();keys.add(event.key);}if(event.code==='Space'&&!event.repeat){event.preventDefault();launch();}});
document.addEventListener('keyup',event=>keys.delete(event.key));
$('play').addEventListener('click',()=>{if(mode==='paused')resume();else if(mode==='won'){game.nextLevel();enterPlay();}else if(mode==='lost'){game.continueLife();enterPlay();}else start();});
$('pause').addEventListener('click',()=>mode==='paused'?resume():pause());
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);window.addEventListener('orientationchange',pause);
function resize(){const rect=field.getBoundingClientRect();if(!rect.width||!rect.height)return;cssWidth=rect.width;cssHeight=rect.height;const dpr=Math.min(window.devicePixelRatio||1,3);canvas.width=Math.round(cssWidth*dpr);canvas.height=Math.round(cssHeight*dpr);if(mode==='ready')game=new BricksGame(heightForScreen());scale=Math.min(cssWidth/VIEW_WIDTH,cssHeight/(game.height+RAIL));
  offsetX=(cssWidth-VIEW_WIDTH*scale)/2+RAIL*scale;
  offsetY=(cssHeight-(game.height+RAIL)*scale)/2+RAIL*scale;
  draw();}
window.addEventListener('resize',resize);if(window.ResizeObserver)new ResizeObserver(resize).observe(field);
function draw(){
  if(!canvas.width||!canvas.height)return;
  const ratio=canvas.width/cssWidth;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.clearRect(0,0,cssWidth,cssHeight);
  ctx.translate(offsetX,offsetY);
  ctx.scale(scale,scale);
  renderer.draw(game,mode,elapsed,effects,trails);
}
function handleEvents(events){
  for(const event of events){
    audio.play(event.type);
    if((event.type==='brick'||event.type==='crack')&&!reduceMotion){
      const b=event.brick;
      for(let i=0;i<6;i++)effects.push({
        x:b.x+b.w/2,y:b.y+b.h/2,dx:(i-2.5)*15,dy:i%2?-20:-48,
        color:b.maxHp>1?'#ccedff':renderer.art.palettes[b.color][i%3],age:0,duration:.36
      });
    }
    if(event.type==='bonus'){
      const hint={M:tr('Multiball! Tre palline in gioco'),L:tr('Laser automatico per 10 s'),E:tr('Racchetta estesa per 15 s')}[event.kind];
      $('hint').textContent=hint;
      $('announcement').textContent=hint;
    }
    if(event.type==='ball-out')$('hint').textContent=game.balls.length===1?tr('Una pallina in gioco'):tr('Due palline in gioco');
    if(['lost','over','won'].includes(event.type))finishDelay=reduceMotion?.05:.42;
  }
  if(events.length)hud();
}
function frame(now){
  const dt=last?Math.min((now-last)/1000,.04):0;
  last=now;
  if(mode==='playing'){
    const direction=Number(keys.has('ArrowRight')||keys.has('d'))-Number(keys.has('ArrowLeft')||keys.has('a'));
    if(direction)game.movePaddle(game.paddle.target+direction*500*dt);
    const laser=game.laserTime,wide=game.wideTime;
    game.update(dt);
    if((laser&&!game.laserTime)||(wide&&!game.wideTime)){
      $('hint').textContent=game.laserTime?tr('Laser automatico'):game.wideTime?tr('Racchetta estesa'):tr('Trascina per muovere la racchetta');
    }
    handleEvents(game.drainEvents());
    effects.forEach(e=>e.age+=dt);
    effects=effects.filter(e=>e.age<e.duration);
    if(game.phase==='playing'&&!reduceMotion){
      for(const b of trails.keys())if(!game.balls.includes(b))trails.delete(b);
      for(const b of game.balls){
        if(!trails.has(b))trails.set(b,[]);
        const path=trails.get(b);
        path.push({x:b.x,y:b.y});
        if(path.length>6)path.shift();
      }
    }else trails.clear();
    if(finishDelay>0){
      finishDelay-=dt;
      if(finishDelay<=0)finish();
    }
  }
  if(mode==='playing'||(mode==='ready'&&!reduceMotion)){
    if(!reduceMotion)elapsed+=dt;
    draw();
  }
  slot.tick(now,mode==='playing');
  requestAnimationFrame(frame);
}
function paintSprite(id,image){
  const target=$(id);
  target.width=image.width;
  target.height=image.height;
  target.getContext('2d').drawImage(image,0,0);
}
$('brick-open').addEventListener('click',()=>{
  picker.showModal();
  picker.querySelector('[aria-pressed=true]').focus({preventScroll:true});
});
for(const id of ['brick-close','brick-done'])$(id).addEventListener('click',()=>picker.close());

setupBrickThemes(next=>{
  if(theme===next)return;
  // Rebuild only the graphics. In particular, keep the current ball paths,
  // bonus durations, brick hit points and paused/running state unchanged.
  theme=next;
  renderer=createRenderer(ctx,theme,atlas);
  paintSprite('logo',renderer.art.title);
  for(const [kind,image] of Object.entries(renderer.art.capsules))paintSprite(kind,image);
  $('logo').setAttribute('aria-label',theme.name);
  $('game-title').textContent=tr('Mattoni')+' · '+theme.name;
  document.title=theme.name+' · '+tr('Mattoni')+' — TascaBit';
  document.querySelector('meta[name="theme-color"]').content=renderer.art.ink;
  if(mode==='paused')$('eyebrow').textContent=theme.name.toUpperCase();
  if(mode==='ready')$('message').textContent=theme.bonus==='moduli'?tr('Raccogli i moduli'):tr('Raccogli le lanterne');
  draw();
});
atlas.onload=draw;
atlas.src='assets/brick-worlds.webp';
const slot=checkpoint('bricks',{
  pause,
  state:()=>game,phase:()=>game.phase,create:()=>new BricksGame(),start,
  resume(restored){
    updateRecord.begin(restored.score);
    game=restored;
    enterPlay();
    if(game.phase==='playing')$('hint').textContent=game.laserTime?tr('Laser automatico'):game.wideTime?tr('Racchetta estesa'):tr('Trascina per muovere la racchetta');
  }
});
resize();hud();requestAnimationFrame(frame);

document.fonts?.ready.then(draw);
$('play').disabled=false;
