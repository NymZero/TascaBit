import {checkpoint} from './checkpoint.mjs';
import {gameSound} from './game-sounds.mjs';
import {t as tr} from './language.mjs';
import {trackRecord} from './record.mjs';
(() => {
  'use strict';
  const audio=gameSound('caterpillar');
  const $=id=>document.getElementById(id);
  let columns=20,rows=20;
  const canvas=$('canvas'),ctx=canvas.getContext('2d'),board=$('board');
  const vectors={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
  let caterpillar=[],food=null,direction='right',queue=[],score=0,state='ready',lastTime=0,accumulator=0;
  const updateRecord=trackRecord('caterpillar',$('best'));
  const format=n=>String(n).padStart(3,'0');
  function spawnFood(){
    const free=[];
    for(let y=0;y<rows;y++)for(let x=0;x<columns;x++)if(!caterpillar.some(s=>s.x===x&&s.y===y))free.push({x,y});
    return free.length?free[Math.floor(Math.random()*free.length)]:null;
  }
  function reset(){const rect=board.getBoundingClientRect();const cell=Math.max(1,Math.min(rect.width,rect.height)/20);columns=Math.max(12,Math.round(rect.width/cell));rows=Math.max(12,Math.round(rect.height/cell));const x=Math.floor(columns/2)-2,y=Math.floor(rows/2);caterpillar=[{x,y},{x:x-1,y},{x:x-2,y},{x:x-3,y}];direction='right';queue=[];score=0;food=spawnFood();accumulator=0;lastTime=0;$('score').textContent='000';}
  function showOverlay(eyebrow,title,message,button){$('eyebrow').textContent=eyebrow;$('title').textContent=title;$('message').textContent=message;$('play').replaceChildren(document.createTextNode(button),Object.assign(document.createElement('span'),{textContent:'↗'}));$('overlay').hidden=false;}
  function start(){updateRecord.begin();reset();state='running';$('overlay').hidden=true;$('pause').disabled=false;$('pause').setAttribute('aria-label',tr('Metti in pausa'));$('status').textContent=tr('Si parte!');draw();slot.begin();}
  function pause(){if(state!=='running')return;audio.stop();state='paused';queue=[];slot.save();showOverlay(tr('PRENDI FIATO'),tr('In pausa.'),tr('Il tuo bruco ti aspetta.'),tr('Riprendi'));$('pause').setAttribute('aria-label',tr('Riprendi la partita'));$('status').textContent=tr('In pausa');}
  function resume(){if(state!=='paused')return;state='running';lastTime=0;accumulator=0;$('overlay').hidden=true;$('pause').setAttribute('aria-label',tr('Metti in pausa'));$('status').textContent=tr('Si riparte!');}
  function finish(won=false){audio.play(won?'won':'crash');state=won?'won':'over';slot.save();updateRecord(score);$('pause').disabled=true;showOverlay(won?tr('CAMPO COMPLETO'):tr('FINE DELLA PARTITA'),won?tr('Grandissimo!'):tr('Un altro giro?'),tr('{0} punti. {1}',score,score>0&&score===Number($('best').textContent)?tr('È il tuo record!'):tr('Il prossimo sarà quello buono.')),tr('Rigioca'));$('status').textContent=won?tr('Hai vinto!'):tr('Partita terminata');}
  function turn(next){if(state!=='running'||!vectors[next]||queue.length>=2)return;const previous=queue.length?queue[queue.length-1]:direction;const a=vectors[previous],b=vectors[next];if(a.x+b.x===0&&a.y+b.y===0||previous===next)return;queue.push(next);}
  function tick(){
    if(state!=='running')return;
    if(queue.length)direction=queue.shift();
    const v=vectors[direction],head={x:(caterpillar[0].x+v.x+columns)%columns,y:(caterpillar[0].y+v.y+rows)%rows};
    const eating=food&&head.x===food.x&&head.y===food.y;
    const body=eating?caterpillar:caterpillar.slice(0,-1);
    if(body.some(s=>s.x===head.x&&s.y===head.y)){finish();return;}
    caterpillar.unshift(head);
    if(eating){score+=10;audio.play(score%50===0&&score<=500?'faster':'eat');$('score').textContent=format(score);updateRecord(score);food=spawnFood();$('status').textContent=score>=100?tr('Bel ritmo!'):tr('Continua così!');if(!food)finish(true);}else caterpillar.pop();
  }
  function rounded(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();ctx.fill();}
  function draw(){
    const width=canvas.width,height=canvas.height,c=Math.min(width/columns,height/rows),w=c*columns,h=c*rows;ctx.clearRect(0,0,width,height);ctx.save();ctx.translate((width-w)/2,(height-h)/2);ctx.fillStyle='#1a2116';ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#293322';ctx.lineWidth=Math.max(1,c/22);ctx.beginPath();for(let i=1;i<columns;i++){ctx.moveTo(i*c,0);ctx.lineTo(i*c,h);}for(let i=1;i<rows;i++){ctx.moveTo(0,i*c);ctx.lineTo(w,i*c);}ctx.stroke();ctx.strokeStyle='#526143';ctx.strokeRect(0,0,w,h);
    if(food){const x=(food.x+.5)*c,y=(food.y+.5)*c;ctx.fillStyle='#ff9975';ctx.beginPath();ctx.arc(x,y,c*.31,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffd6bb';ctx.beginPath();ctx.arc(x-c*.08,y-c*.09,c*.075,0,Math.PI*2);ctx.fill();}
    caterpillar.forEach((s,i)=>rounded(s.x*c+c*.075,s.y*c+c*.075,c*.85,c*.85,c*.19,i===0?'#d1ff88':'#acd968'));
    const head=caterpillar[0];if(head){const d=vectors[direction],side={x:-d.y,y:d.x};for(const sign of [-1,1]){ctx.fillStyle='#243219';ctx.beginPath();ctx.arc((head.x+.5+d.x*.2+side.x*.19*sign)*c,(head.y+.5+d.y*.2+side.y*.19*sign)*c,c*.065,0,Math.PI*2);ctx.fill();}}
    ctx.restore();
  }
  function resize(){const rect=board.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,3);if(rect.width>0&&rect.height>0){canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio);if(state==='ready')reset();draw();}}
  function frame(now){if(state==='running'){if(lastTime){accumulator+=Math.min(now-lastTime,250);const interval=Math.max(82,155-Math.floor(score/50)*8);let steps=0;while(accumulator>=interval&&state==='running'&&steps<3){tick();accumulator-=interval;steps++;}draw();}lastTime=now;}else lastTime=0;slot.tick(now,state==='running');requestAnimationFrame(frame);}
  function setArrows(visible){$('direction-controls').hidden=!visible;$('arrows-toggle').setAttribute('aria-expanded',String(visible));$('arrows-toggle').setAttribute('aria-label',visible?tr('Nascondi frecce direzionali'):tr('Mostra frecce direzionali'));}
  let arrowsVisible=false;try{arrowsVisible=localStorage.getItem('tascabit-caterpillar-arrows')==='true';}catch{}setArrows(arrowsVisible);
  $('arrows-toggle').addEventListener('click',()=>{pause();arrowsVisible=!arrowsVisible;setArrows(arrowsVisible);try{localStorage.setItem('tascabit-caterpillar-arrows',String(arrowsVisible));}catch{}resize();});
  window.addEventListener('orientationchange',pause);
  $('play').addEventListener('click',()=>state==='paused'?resume():start());
  $('pause').addEventListener('click',()=>state==='paused'?resume():pause());
  document.querySelectorAll('[data-direction]').forEach(button=>{button.addEventListener('pointerdown',event=>{event.preventDefault();turn(button.dataset.direction);});button.addEventListener('click',event=>{if(event.detail===0)turn(button.dataset.direction);});});
  let gesture=null;
  board.addEventListener('pointerdown',event=>{if(state!=='running'||!event.isPrimary)return;gesture={x:event.clientX,y:event.clientY,id:event.pointerId};board.setPointerCapture(event.pointerId);});
  board.addEventListener('pointermove',event=>{if(!gesture||gesture.id!==event.pointerId)return;const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;if(Math.max(Math.abs(dx),Math.abs(dy))<16)return;turn(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');gesture.x=event.clientX;gesture.y=event.clientY;});
  function endGesture(event){if(!gesture||gesture.id!==event.pointerId)return;const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;if(event.type==='pointerup'&&Math.max(Math.abs(dx),Math.abs(dy))>=16)turn(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');gesture=null;}
  board.addEventListener('pointerup',endGesture);board.addEventListener('pointercancel',endGesture);
  document.addEventListener('keydown',event=>{const key={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'}[event.key];if(key){event.preventDefault();turn(key);}if((event.code==='Space'||event.key==='Escape')&&!event.repeat&&event.target.tagName!=='BUTTON'){event.preventDefault();state==='running'?pause():state==='paused'?resume():start();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);
  window.addEventListener('resize',resize);if(window.ResizeObserver)new ResizeObserver(resize).observe(board);
  const slot=checkpoint('caterpillar',{
    pause,
    phase:()=>state,
    state:()=>({phase:state,columns,rows,caterpillar,food,direction,queue,score,accumulator}),
    start,
    resume(saved){
      updateRecord.begin(saved.score);
      ({columns,rows,caterpillar,food,direction,queue,score,accumulator}=saved);
      state='running';lastTime=0;
      $('overlay').hidden=true;$('pause').disabled=false;
      $('pause').setAttribute('aria-label',tr('Metti in pausa'));
      $('score').textContent=format(score);
      $('status').textContent=tr('Si riparte!');
      resize();
    }
  });
  reset();resize();requestAnimationFrame(frame);
  $('play').disabled=false;
})();
