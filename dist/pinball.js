import {checkpoint} from './checkpoint.mjs';
import {t as tr} from './language.mjs';
import {PinballGame} from './pinball-engine.mjs';
import {trackRecord} from './record.mjs';
import {renderer,display} from './pinball-render.mjs';
import {readTable,setupTables} from './pinball-themes.mjs';
import {cabinet} from './pinball-audio.mjs';

const $=id=>document.getElementById(id);
const canvas=$('canvas'),field=$('field'),pad=$('launch');
const updateRecord=trackRecord('pinball',$('best'));
const reduceMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let theme=readTable();
const print=new Image(),table=renderer(canvas,print,reduceMotion,theme);
const dmd=display($('dmd')),audio=cabinet();
const pointers=new Map(),keys=new Set();
let game=new PinballGame(),mode='ready',last=0,effects=[];
let charge=null,power=0,notice='',noticeUntil=0,priority=0;
let leftPulse=0,rightPulse=0,lastDraw=-Infinity,previousHud='';
function invalidate(){lastDraw=-Infinity;previousHud=''}
function text(id,value){
  if($(id).textContent!==value)$(id).textContent=value;
}
function pressed(el,on){
  if(el.getAttribute('aria-pressed')!==String(on))el.setAttribute('aria-pressed',String(on));
}
function sync(){
  const sides=[...pointers.values()];
  const l=keys.has('ArrowLeft')||keys.has('KeyA')||leftPulse>0||sides.includes('left');
  const r=keys.has('ArrowRight')||keys.has('KeyD')||rightPulse>0||sides.includes('right');
  if(mode==='playing'&&((l&&!game.left)||(r&&!game.right)))audio.play('bat');
  game.setFlippers(mode==='playing'&&l,mode==='playing'&&r);
  pressed($('left'),game.left);pressed($('right'),game.right);
}
function cancelCharge(){
  charge=null;power=0;pressed(pad,false);
}
function releaseAll(){
  pointers.clear();keys.clear();leftPulse=rightPulse=0;cancelCharge();sync();
}
function notify(msg,level=1){
  if(game.time<noticeUntil&&level<priority)return;
  priority=level;notice=msg;noticeUntil=game.time+1.35;
  text('announcement',msg);
}
function hud(){
  const noticeFrame=game.time<noticeUntil?Math.ceil((noticeUntil-game.time)*24):0;
  const state=[mode,game.phase,game.score,$('best').textContent,game.lives,game.special,!!game.extra,
    game.nudges.length,game.gateClosed,game.combo?.next,game.combo&&Math.ceil(game.combo.until-game.time),
    notice,noticeFrame,!!charge,Math.round(power*100)].join('|');
  if(state===previousHud)return;
  previousHud=state;
  updateRecord(game.score);
  const score=String(game.score).padStart(6,'0');
  text('score',score);
  text('lives',Array.from({length:3},(_,i)=>i<game.lives?'●':'○').join(' '));
  $('lives').setAttribute('aria-label',game.lives===1?tr('1 pallina rimasta'):game.lives+tr(' palline rimaste'));
  const serving=game.phase==='serve';
  const warning=game.nudges.length===2;
  const combo=game.combo;
  const side=i=>tr(game.ramps[i].name);
  const jackpot=combo?'Jackpot '+side(combo.next)+' '+Math.ceil(combo.until-game.time)+'s':'';
  const mission=game.special!==null?tr('Multiball a ')+side(game.special):
    game.extra?'Multiball':(tr(theme.code)+' '+game.targets.filter(t=>t.lit).length+'/4');
  const tokens=tr(theme.bonus)+' '+game.tokens.filter(t=>t.lit).length+'/3';
  text('mission',mode==='ready'?tr('Accendi {0} per la rampa speciale',tr(theme.code)):
    [mission,jackpot||tokens].join(' · '));
  pad.disabled=mode!=='playing'||(!serving&&!game.gateClosed);
  pad.classList.toggle('danger',warning);
  text('launch',serving?tr('Lancia'):warning?tr('Scossa!'):tr('Scossa'));
  pad.setAttribute('aria-label',serving?tr('Tieni premuto per lanciare'):warning?tr('Scossa, rischio tilt'):tr('Scossa'));
  let msg=theme.name.toUpperCase(),offset=0;
  let hint=tr('Tre palline · Quattro palette · Due rampe');
  if(mode==='playing'){
    if(serving){
      msg=charge?tr('POTENZA ')+Math.round(power*100)+' / 100':'SKILL SHOT +750';
      hint=tr('Tieni premuto Lancia e rilascia per tirare');
    }else{
      msg=warning?tr('ATTENZIONE TILT!'):jackpot.toUpperCase()||
        (game.special!==null?'MULTI '+side(game.special).toUpperCase():
        game.extra?'MULTIBALL':tr(theme.code)+' +1000');
      hint=warning?tr('Un’altra scossa ora ti costa una vita'):tr('Tocca i lati per azionare le palette');
      if(game.time<noticeUntil){
        msg=notice;
        if(!reduceMotion)offset=Math.round(Math.max(0,noticeUntil-game.time-1.08)*24);
      }
    }
  }else if(mode==='paused')msg=tr('PAUSA');
  else if(mode==='lost'||mode==='over')msg=notice==='TILT!'?notice:mode==='lost'?tr('PALLINA PERSA'):'GAME OVER';
  dmd(score,$('best').textContent,msg,offset);
  text('hint',hint);
}
function show(title,message,label){
  for(const id of ['left','right','pause'])$(id).disabled=true;
  $('overlay').classList.remove('ready');
  $('title').hidden=$('message').hidden=false;
  text('title',title);text('message',message);text('play',label);
  $('overlay').hidden=false;
  text('announcement',title+' '+message);
  hud();
}
function enterPlay(){
  invalidate();mode='playing';last=0;releaseAll();
  $('overlay').hidden=true;
  for(const id of ['left','right','pause'])$(id).disabled=false;
  canvas.focus({preventScroll:true});hud();
}
function start(){
  updateRecord.begin();
  game=new PinballGame();effects=[];notice='';noticeUntil=0;
  enterPlay();
  slot.begin();text('announcement',tr('Hai tre palline. Premi Lancia.'));
}
function launch(force){
  cancelCharge();
  if(mode==='playing'&&game.launch(force))hud();
}
function pause(){
  if(mode!=='playing')return;
  audio.stop();invalidate();mode='paused';slot.save();releaseAll();show(tr('Pausa'),tr('La partita è sospesa.'),tr('Riprendi'));
}
function resume(){if(mode==='paused')enterPlay()}
function finish(){
  slot.save();
  invalidate();mode=game.phase;releaseAll();
  const over=mode==='over';
  const result=tr('{0} punti. {1}',game.score,over?tr('Partita terminata.'):game.lives===1?tr('Rimane una pallina.'):tr('Rimangono due palline.'));
  show(notice==='TILT!'?'Tilt!':over?'Game over':tr('Pallina persa'),result,over?tr('Rigioca'):tr('Continua'));
}
function events(){
  for(const e of game.drainEvents()){
    if(e.points||e.type==='nudge')effects.push({...e,age:0});
    if(!['lost','over'].includes(e.type)||notice!=='TILT!')audio.play(e.type);
    switch(e.type){
      case 'skill':notify('SKILL SHOT +750',3);break;
      case 'ramp':notify(tr('RAMPA +500'));break;
      case 'jackpot':notify('JACKPOT +2000',4);break;
      case 'multiball':notify('MULTIBALL!',4);break;
      case 'single':notify(tr('UNA PALLINA'));break;
      case 'collection':notify(tr(theme.bonus).toUpperCase()+' +300',2);break;
      case 'mission':notify(tr(theme.code)+' +1000',3);break;
      case 'nudge':notify(game.nudges.length===2?tr('ATTENZIONE TILT!'):tr('SCOSSA'),5);break;
      case 'tilt':notify('TILT!',6);break;
      case 'over':case 'lost':finish();break;
    }
  }
}
function begin(id){
  if(mode!=='playing'||charge||pad.disabled)return;
  audio.unlock();
  if(game.phase==='serve'){
    charge={id,start:performance.now()};pressed(pad,true);
  }else{
    game.nudge(game.ball.x<185?1:-1);events();hud();
  }
}
function strength(now){return Math.min(1,Math.max(0,(now-charge.start)/1250))}
function release(id){
  if(charge?.id!==id)return;
  const value=strength(performance.now());
  launch(value<.1?undefined:value);
}
pad.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  e.preventDefault();pad.setPointerCapture(e.pointerId);begin(e.pointerId);
});
pad.addEventListener('pointerup',e=>release(e.pointerId));
for(const type of ['pointercancel','lostpointercapture'])pad.addEventListener(type,e=>{
  if(charge?.id===e.pointerId)cancelCharge();
});
pad.addEventListener('click',e=>{
  if(!e.detail){begin('click');release('click')}
});
function bindPad(element,side){
  element.addEventListener('pointerdown',e=>{
    if(mode!=='playing'||e.button!==0)return;
    e.preventDefault();audio.unlock();
    const rect=canvas.getBoundingClientRect();
    const selected=side||((e.clientX-rect.left)<rect.width/2?'left':'right');
    pointers.set(e.pointerId,selected);element.setPointerCapture(e.pointerId);sync();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    element.addEventListener(event,e=>{pointers.delete(e.pointerId);sync()});
  }
}
bindPad(canvas);bindPad($('left'),'left');bindPad($('right'),'right');
for(const id of ['left','right'])$(id).addEventListener('click',e=>{
  if(e.detail===0&&mode==='playing'){
    if(id==='left')leftPulse=.15;else rightPulse=.15;
    sync();
  }
});
$('pause').addEventListener('click',pause);
$('play').addEventListener('click',()=>{
  audio.unlock();
  if(mode==='paused')resume();
  else if(mode==='lost'){
    game.continueBall();effects=[];notice='';noticeUntil=0;enterPlay();
  }else start();
});
$('rules').addEventListener('click',()=>$('help').showModal());
$('sound').addEventListener('click',()=>{
  if(mode==='playing')canvas.focus({preventScroll:true});
});
for(const type of ['storage','pageshow'])window.addEventListener(type,()=>{invalidate();hud()});
document.addEventListener('keydown',e=>{
  if($('help').open||$('table-picker').open)return;
  if(e.code==='Escape'&&!e.repeat){
    e.preventDefault();mode==='paused'?resume():pause();return;
  }
  if(mode!=='playing'||e.target.closest?.('button,a'))return;
  if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
    e.preventDefault();keys.add(e.code);sync();
  }
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)begin('key')}
});
document.addEventListener('keyup',e=>{
  keys.delete(e.code);sync();
  if(e.code==='Space')release('key');
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',pause);
window.addEventListener('pagehide',pause);
window.addEventListener('orientationchange',pause);
function resize(){
  invalidate();
  const rect=field.getBoundingClientRect();
  if(rect.width&&rect.height)table.resize(rect.width,rect.height);
}
window.addEventListener('resize',resize);
if(window.ResizeObserver)new ResizeObserver(resize).observe(field);
const picker=$('table-picker');
$('table-open').addEventListener('click',()=>{
  picker.showModal();
  picker.querySelector('[aria-pressed=true]').focus({preventScroll:true});
});
for(const id of ['table-close','table-done'])$(id).addEventListener('click',()=>picker.close());
setupTables(next=>{
  // Only the artwork and labels change. Preserve physics and mission progress.
  if(notice===tr(theme.code)+' +1000')notice=tr(next.code)+' +1000';
  if(notice===tr(theme.bonus).toUpperCase()+' +300')notice=tr(next.bonus).toUpperCase()+' +300';
  theme=next;
  table.setTable(theme);
  text('rules-title',theme.name);
  text('rules-collect',tr(theme.collect));
  text('rules-code',tr(theme.code));
  document.title=theme.name+' · '+tr('Flipper')+' — TascaBit';
  invalidate();
  hud();
});
print.onload=()=>{table.refresh();invalidate()};
print.src='assets/pinball-tables.webp';
function frame(now){
  const dt=last?Math.min((now-last)/1000,.05):0;last=now;
  if(mode==='playing'){
    if(charge)power=strength(now);
    leftPulse=Math.max(0,leftPulse-dt);rightPulse=Math.max(0,rightPulse-dt);
    sync();game.update(dt);events();
    effects=effects.filter(e=>(e.age+=dt)<.85);
    hud();
  }
  // Let the idle cabinet chase its lights slowly and freeze the paused table.
  if(lastDraw===-Infinity||mode==='playing'||(mode==='ready'&&!reduceMotion&&now-lastDraw>=80)){
    table.draw(game,mode==='ready'?now/1000:game.time,power,effects);
    lastDraw=now;
  }
  slot.tick(now,mode==='playing');
  requestAnimationFrame(frame);
}
const slot=checkpoint('pinball',{
  pause,
  state:()=>game,phase:()=>game.phase,create:()=>new PinballGame(),start,
  resume(restored){
    updateRecord.begin(restored.score);
    game=restored;
    audio.unlock();
    enterPlay();
  }
});
resize();hud();requestAnimationFrame(frame);
$('play').disabled=false;
