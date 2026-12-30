// SPDX-License-Identifier: GPL-3.0-or-later
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RivieraRun,HZ} from '../dist/racing-engine.mjs';
import {LANE} from '../dist/racing-road.mjs';
import {encodeSave,decodeSave,restoreEngine} from '../dist/save-state.mjs';
import {raceSnapshot} from '../dist/racing-save.mjs';
import {trackRecord} from '../dist/record.mjs';

function race(ticks=0){
  const r=new RivieraRun();
  r.start();
  for(let n=0;n<ticks;n++)r.step();
  return r;
}

function roundTrip(r){
  const raw=encodeSave('racing',r);
  assert.ok(raw.length<8192);
  const saved=decodeSave('racing',raw);
  assert.ok(saved);
  const copy=restoreEngine(new RivieraRun(1),saved);
  assert.deepEqual(raceSnapshot(copy),saved.state);
  assert.deepEqual(copy.events,[]);
  assert.equal(copy.target,copy.x);
  assert.equal(copy.steer,0);
  assert.equal(copy.remaining,r.remaining);
  return copy;
}

test('only an active race can be saved, without a theme, input, audio or pending events',()=>{
  assert.throws(()=>encodeSave('racing',new RivieraRun()));
  assert.throws(()=>encodeSave('racing',race(40*HZ)));
  const r=race();
  r.theme='metropolis';
  r.drag(2);
  r.events.push('go');
  const copy=roundTrip(r);
  assert.equal(copy.lastPass,-Infinity);
  assert.equal(copy.theme,undefined);
  assert.equal(copy.target,0);
  assert.equal(copy.remaining,40);
  assert.equal(copy.phase,'running');
});

test('resuming a manoeuvre, a pass chain or an impact matches an ordinary pause',()=>{
  const r=race();
  const events=new Set();
  for(let i=0;i<1200;i++){
    r.step();
    const event=r.events[0]??(r.traffic.some(v=>v.signal&&v.x!==LANE*v.lane)?'change':null);
    if(event&&!events.has(event)){
      events.add(event);
      r.release();
      const copy=roundTrip(r);
      r.events.length=0;
      for(let j=0;j<90;j++){r.step();copy.step()}
      assert.deepEqual(copy.events,r.events);
      assert.deepEqual(raceSnapshot(copy),raceSnapshot(r));
    }
    r.events.length=0;
  }
  assert.deepEqual([...events].sort(),['change','impact','pass']);
});

test('a scrape can leave the driver just inside a marked vehicle at the rear corner',()=>{
  const r=race(956);
  const car=r.traffic[0];
  assert.ok(car.hit);
  car.s=r.distance-(4.1+car.length)/2+.08;
  r.x=car.x+.88+car.width/2-.03;
  assert.equal(roundTrip(r).traffic[0].hit,true);
  car.hit=false;
  assert.equal(decodeSave('racing',encodeSave('racing',r)),null);
});

// Drive toward the closest free lane when approaching the next row.
function steer(run){
  const first=run.traffic[0];
  const occupied=run.traffic.filter(v=>v.group===first.group).map(v=>v.signal?v.to:v.lane);
  const free=[-LANE,0,LANE].filter(x=>!occupied.includes(x/LANE));
  assert.ok(free.length);
  const target=free.sort((a,b)=>Math.abs(run.x-a)-Math.abs(run.x-b))[0];
  if(first.s-run.distance>2.1*(run.course.top-first.speed)+5)return 0;
  return Math.abs(target-run.x)>.05?Math.sign(target-run.x):0;
}

test('the gate bonus is applied once and the traffic generator continues past the timer cap',()=>{
  const r=race();
  let copy=roundTrip(r),pairs=false,fractional=false;
  while(r.stage<=8&&r.phase==='running'){
    const dir=steer(r);
    r.step(dir);
    copy.step(dir);
    if(r.events.includes('checkpoint')||r.ticks%361===0){
      assert.deepEqual(raceSnapshot(copy),raceSnapshot(r));
      const bonus=r.bonus;
      r.release();
      copy=roundTrip(r);
      assert.equal(copy.bonus,bonus);
      assert.equal(copy.timeBonus,0);
      if(!Number.isInteger(r.deadline))fractional=true;
      if(r.traffic.some((v,i)=>r.traffic[i-1]?.group===v.group))pairs=true;
    }
    r.events.length=copy.events.length=0;
  }
  assert.equal(r.stage,9);
  assert.ok(pairs&&fractional);
  assert.deepEqual(raceSnapshot(copy),raceSnapshot(r));
});

test('reject invalid clocks, scores, traffic, course versions and untrusted fields before restore',()=>{
  const original=encodeSave('racing',race(600));
  for(const damage of [
    s=>s.stage++,s=>s.courseVersion++,s=>s.phase='over',s=>s.ticks=s.deadline,
    s=>s.deadline+=HZ,s=>s.distance=-1,s=>s.peak=999,s=>s.speed=-1,s=>s.x=12,
    s=>s.score++,s=>s.bonus+=1,s=>s.chain=4,s=>s.lastPass=s.ticks+1,
    s=>s.seed=-1,s=>s.target=0,s=>s.cooldown=2,s=>s.traffic=[],
    s=>s.traffic=Array(15).fill(s.traffic[0]),s=>s.traffic[1].id=s.traffic[0].id,
    s=>s.traffic[0].group=0,s=>s.traffic[0].model='__proto__',s=>s.traffic[0].x+=.2,
    s=>s.traffic[0].lane=9,s=>s.traffic[0].passed=true,s=>s.traffic[0].hit='false',
    s=>s.traffic[0].signalStart=s.ticks+1,s=>s.traffic[0].s=-1,
    s=>s.traffic[0].speed=90,s=>s.traffic[1].s=s.traffic[0].s,
    s=>s.traffic[0].constructor={},s=>delete s.traffic[0].to
  ]){
    const data=JSON.parse(original);
    damage(data.state);
    assert.equal(decodeSave('racing',JSON.stringify(data)),null,String(damage));
    assert.throws(()=>restoreEngine(new RivieraRun(),data));
  }
});

test('record preview respects resets, resumed points and outstanding writes on page exit',t=>{
  const data=new Map([['tascabit-racing-best','200']]),jobs=[];
  for(const [name,value] of Object.entries({
    window:new EventTarget(),
    localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},
    navigator:{locks:{request:(name,f)=>new Promise(resolve=>jobs.push(()=>resolve(f())))}}
  })){
    const old=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{value,configurable:true});
    t.after(()=>old?Object.defineProperty(globalThis,name,old):delete globalThis[name]);
  }
  let shown;
  const update=trackRecord('racing',n=>shown=n);
  update.begin();
  assert.equal(shown,200);
  assert.equal(update.preview(201),201);
  update(201);
  update(201,true);
  assert.equal(data.get('tascabit-racing-best'),'201');
  data.clear();
  window.dispatchEvent(new Event('tascabit-records-reset'));
  jobs.shift()();
  assert.equal(update.preview(201),0);
  update.begin(201);
  update(201,true);
  assert.equal(data.size,0);
  assert.equal(update.preview(201),0);
  update(202,true);
  assert.equal(shown,202);
  assert.equal(data.get('tascabit-racing-best'),'202');
});
