// SPDX-License-Identifier: GPL-3.0-or-later
import {t} from './language.mjs';
import {checkpoint} from './checkpoint.mjs';
import {trackRecord} from './record.mjs';
import {racingAudio} from './racing-audio.mjs';
import {readRacingChoice,saveRacingChoice} from './racing-choice.mjs';
import {racingTheme,metropolis} from './racing-themes.mjs';
import {RivieraRun,STEP,HZ} from './racing-engine.mjs';
import {LANE} from './racing-road.mjs';
import {renderer} from './racing-render.mjs';

const $=id=>document.getElementById(id);
const cabinet=$('cabinet'),wheel=$('wheel'),track=$('track'),play=$('play');
const pause=$('pause'),signal=$('signal'),soundButton=$('sound');
const en=document.documentElement.lang==='en';
const options=[...$('themes').querySelectorAll('button')];
function preferredTheme(){
  const requested=new URLSearchParams(location.search).get('theme');
  return racingTheme(requested??readRacingChoice().id);
}
const initial=preferredTheme();
const failure=theme=>t(theme===metropolis?'Impossibile caricare Metropoli.':'Impossibile caricare Riviera.');
function identify(theme){
  cabinet.dataset.theme=theme.id;
  $('theme-title').textContent=t(theme.name);
  document.title=t(theme===metropolis?'Corse · Metropoli — TascaBit':'Corse · Riviera — TascaBit');
  for(const button of options)button.setAttribute('aria-pressed',String(button.value===theme.id));
}
async function load(theme){
  const [atlas,panorama]=await Promise.all([
    picture(theme.files.atlas),picture(theme.files.panorama),document.fonts.load('20px Bits')
  ]);
  return {atlas,panorama};
}

function picture(file){
  return new Promise((resolve,reject)=>{
    const img=new Image();
    const timeout=setTimeout(()=>reject(new Error('Image timeout')),12000);
    img.onload=()=>{clearTimeout(timeout);resolve(img)};
    img.onerror=error=>{clearTimeout(timeout);reject(error)};
    img.src=file;
  });
}

async function setup(){
  identify(initial);
  const loaded=new Map([[initial,await load(initial)]]);
  const context=canvas=>canvas.getContext('2d',{alpha:false});
  let header,dashboard,scene,theme,loading=false;
  const audio=racingAudio(soundButton);
  let run=new RivieraRun(),mode='ready';
  let previous=0,remainder=0,frameId=0,count=0,until=0;
  const keys=new Set();
  let pointer=null,lastX=0,width=0;
  const live=()=>mode==='drive'||mode==='count';
  // The instruments are independent canvases. Redraw only the ones
  // whose readings changed, including when sound changes in another tab.
  let points=-1,record=-1,muted,speed=-1,revs=-1,progress=-1;
  const updateRecord=trackRecord('racing',()=>{if(header)score()});
  function apply(next){
    const images=loaded.get(next);
    header=next.art(context($('header')),images).header;
    dashboard=next.art(context($('dash')),images).dashboard;
    scene=renderer(context(track),images,next);
    theme=next;
    audio.setTheme(theme.id);
    identify(theme);
    points=record=speed=revs=progress=-1;
    resize();
  }
  async function change(next){
    if(live()||loading)return;
    const status=$('theme-status');
    status.hidden=true;
    if(next===theme)return;
    loading=play.disabled=pause.disabled=$('restart').disabled=true;
    for(const button of options)button.disabled=true;
    $('themes').setAttribute('aria-busy','true');
    try{
      if(!loaded.has(next))loaded.set(next,await load(next));
      apply(next);
      if(!saveRacingChoice(next.id)){
        status.textContent=t(next.name)+t(' attivo solo qui. Il browser impedisce il salvataggio.');
        status.hidden=false;
      }
      try{history.replaceState(null,'',next===metropolis?'racing.html?theme=metropolis':'racing.html?theme=riviera')}catch{}
    }catch{
      status.textContent=failure(next);
      status.hidden=false;
    }finally{
      loading=play.disabled=$('restart').disabled=false;
      pause.disabled=mode!=='paused';
      for(const button of options)button.disabled=false;
      $('themes').removeAttribute('aria-busy');
    }
  }
  function score(){
    const best=updateRecord.preview(run.score);
    if(points===run.score&&record===best&&muted===!audio.enabled)return;
    points=run.score;record=best;muted=!audio.enabled;
    header({en,score:points,best:record,muted});
  }
  new MutationObserver(score).observe(soundButton,{attributes:true,attributeFilter:['aria-pressed']});

  function say(message,seconds=0,kind=''){
    signal.className=kind;
    signal.textContent=message;
    until=run.ticks+Math.round(seconds*HZ);
  }
  function draw(){
    const lag=mode==='drive'?STEP-remainder:0;
    scene(run,en,lag);
    const kmh=run.kmh,rpm=run.rpm;
    const gauge=theme===metropolis?Math.round(128*(1-run.meters/run.course.length)):0;
    if(kmh!==speed||rpm!==revs||gauge!==progress){
      speed=kmh;revs=rpm;
      progress=gauge;
      dashboard(speed,revs,gauge/128,en);
    }
    score();
  }
  function resize(){
    const box=$('scene').getBoundingClientRect();
    if(!box.width)return;
    const height=Math.max(432,Math.min(800,Math.round(400*box.height/box.width)));
    if(track.height!==height)track.height=height;
    draw();
  }
  function release(){
    const id=pointer;
    pointer=null;
    if(id!==null&&wheel.hasPointerCapture(id))wheel.releasePointerCapture(id);
    keys.clear();
    run.release();
  }
  function menu(next){
    mode=cabinet.dataset.mode=next;
    $('theme-status').hidden=true;
    const paused=next==='paused';
    $('menu').hidden=live();
    pause.disabled=!live()&&!paused;
    pause.setAttribute('aria-label',t(paused?'Riprendi la partita':'Metti in pausa'));
    $('restart').hidden=!paused;
    if(live())return;
    if(next==='ready')return;
    play.textContent=t(paused?'Riprendi':'Rigioca');
    $('heading').textContent=t(paused?'In pausa':'Tempo scaduto');
    const time=(run.ticks/HZ).toFixed(2).replace('.',en?'.':',');
    $('details').textContent=t('Punti')+' '+run.score+' · '+t('Sorpassi')+' '+run.passes+
      '\n'+t('Tappe completate')+' '+(run.stage-1)+
      '\n'+Math.floor(run.distance)+' m  ·  '+time+' s  ·  '+Math.round(run.peak)+' km/h';
    play.focus({preventScroll:true});
  }
  function suspend(){
    if(!live())return;
    cancelAnimationFrame(frameId);
    release();
    audio.stop();
    say('');
    menu('paused');
    if(run.phase==='running'){
      updateRecord(run.score,true);
      slot.save();
    }
    draw();
  }
  function start(retry=false){
    if(live()||loading)return;
    release();
    if(mode!=='paused'||retry){
      if(retry&&!slot.discard())return;
      audio.stop();
      run=new RivieraRun(Math.floor(Math.random()*4294967296));
      updateRecord.begin();
      count=3*HZ;
      audio.play('count');
    }
    say(count?String(Math.ceil(count/HZ)):'');
    menu(count?'count':'drive');
    play.blur();
    pause.blur();
    remainder=0;
    previous=performance.now();
    draw();
    frameId=requestAnimationFrame(frame);
  }
  function step(){
    if(count){
      count--;
      if(count===0){
        run.start();
        menu('drive');
        slot.begin();
        say(t('VIA!'),.64);
        audio.play('go');
      }else if(count%HZ===0){
        say(String(count/HZ));audio.play('count');
      }
      return;
    }
    const right=keys.has('ArrowRight')||keys.has('KeyD');
    const left=keys.has('ArrowLeft')||keys.has('KeyA');
    const before=run.bonus;
    run.step(Number(right)-Number(left));
    // Draw the live record on every frame, but avoid a storage write per metre.
    if(run.ticks%(HZ/4)===0||run.bonus!==before)updateRecord(run.score);
    let passed=false;
    for(const event of run.events){
      if(event==='pass'&&passed)continue;
      if(event==='over')audio.stop();
      audio.play(event,run);
      if(event==='checkpoint'){
        slot.save();
        const stage=t('TAPPA')+' '+String(run.stage).padStart(2,'0');
        say(stage+'\n+'+Math.round(run.timeBonus)+' s  ·  +500',1.55,'gate');
      }else if(event==='pass'){
        passed=true;
        // Two side-by-side cars can clear the rear bumper almost together.
        if(!signal.classList.contains('gate')&&!run.events.includes('checkpoint')){
          const previous=signal.classList.contains('pass')?signal.textContent+'  ':'';
          say(previous+'+'+(run.bonus-before),.68,'small pass');
        }
      }else if(event==='impact')say(t('SORPASSA'),.9,'small');
      else if(event==='edge'||event==='scrape')say(t('URTO'),.58,'small');
    }
    run.events.length=0;
    if(until&&run.ticks>=until)say('');
    if(run.phase!=='running'){
      updateRecord(run.score,true);
      slot.save(true);
      release();
      say('');
      menu(run.phase);
    }
  }
  // Integrate up to each input before changing its value. Frames and input
  // share one clock, so a short swipe between two frames is still a command.
  function advance(){
    if(!live())return;
    const now=performance.now(),dt=(now-previous)/1000;
    previous=now;
    if(dt>.5){suspend();return}
    remainder+=dt;
    while(live()&&remainder>=STEP){
      remainder-=STEP;
      step();
    }
  }
  function frame(){
    advance();
    if(mode==='drive')slot.tick(previous,true);
    // Countdown digits are DOM text over a stationary scene.
    if(mode!=='count')draw();
    if(live()){
      audio.update(run);
      frameId=requestAnimationFrame(frame);
    }
  }
  wheel.addEventListener('pointerdown',e=>{
    if(mode!=='drive'||pointer!==null||!e.isPrimary||e.button!==0)return;
    advance();
    if(mode!=='drive')return;
    pointer=e.pointerId;
    lastX=e.clientX;
    width=wheel.getBoundingClientRect().width;
    wheel.setPointerCapture(pointer);
  });
  wheel.addEventListener('pointermove',e=>{
    if(pointer!==e.pointerId)return;
    advance();
    if(pointer!==e.pointerId)return;
    run.drag(4*LANE*(e.clientX-lastX)/width);
    lastX=e.clientX;
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    wheel.addEventListener(name,e=>{
      if(pointer===e.pointerId){advance();release()}
    });
  }
  const steering=['ArrowLeft','ArrowRight','KeyA','KeyD'];
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(steering.includes(e.code)){
      e.preventDefault();
      if(mode==='drive'&&!e.repeat){advance();if(mode==='drive')keys.add(e.code)}
    }else if(!e.repeat&&e.key==='Escape'){
      if(mode==='paused')start();else suspend();
    }else if(['Space','Enter'].includes(e.code)&&!e.target.closest('button,a')){
      e.preventDefault();
      if(!e.repeat&&!live())start();
    }
  });
  window.addEventListener('keyup',e=>{
    if(keys.has(e.code)){advance();keys.delete(e.code)}
  });
  for(const name of ['pagehide','blur','orientationchange'])window.addEventListener(name,suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
  play.addEventListener('click',()=>start());
  $('restart').addEventListener('click',()=>start(true));
  pause.addEventListener('click',()=>mode==='paused'?start():suspend());
  menu('ready');
  apply(initial);
  const slot=checkpoint('racing',{
    // A periodic snapshot can fall between two record updates.
    state:()=>{updateRecord(run.score);return run},
    phase:()=>count?'count':run.phase,
    create:()=>new RivieraRun(),pause:suspend,start:()=>start(true),
    resume(restored){
      run=restored;
      updateRecord.begin(run.score);
      count=0;
      mode='paused';
      start();
    }
  });
  for(const button of options){
    button.disabled=false;
    button.addEventListener('click',()=>change(racingTheme(button.value)));
  }
  new ResizeObserver(resize).observe($('scene'));
  play.disabled=false;
}

if(window.self===window.top){
  setup().catch(()=>{
    $('hint').textContent=failure(initial);
    play.textContent=t('Riprova');
    play.addEventListener('click',()=>location.reload(),{once:true});
    play.disabled=false;
  });
}
