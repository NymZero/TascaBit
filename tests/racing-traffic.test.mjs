// SPDX-License-Identifier: GPL-3.0-or-later
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {RivieraRun,HZ,STEP} from '../dist/racing-engine.mjs';
import {stageInfo,stageAt,LANE,lateral,height,heading,grade} from '../dist/racing-road.mjs';
import {contact,exits} from '../dist/racing-traffic.mjs';

function arrival(meters,ticks){
  const run=new RivieraRun();
  run.traffic=[];
  run.start();
  run.distance=1400-meters;run.speed=50;run.deadline=ticks;
  run.step();
  return run;
}

test('checkpoint before expiry, exact tie, and just too late',()=>{
  const tie=arrival(50*STEP,1);
  assert.equal(tie.stage,2);
  assert.equal(tie.remaining,35);
  assert.equal(tie.score,1900);
  const fraction=arrival(50*STEP*.4,.5);
  assert.equal(fraction.stage,2);
  assert.ok(fraction.distance>1400);
  assert.equal(fraction.bonus,500);
  assert.ok(Math.abs(fraction.remaining-(35-.5*STEP))<1e-8);
  const late=arrival(50*STEP*.6,.5);
  assert.equal(late.phase,'over');
  assert.equal(late.stage,1);
  assert.equal(late.remaining,0);
  assert.equal(late.bonus,0);
  assert.ok(late.distance<1400);
});

test('the 50 second cap applies at the crossing, not the end of the step',()=>{
  const run=arrival(25*STEP,40*HZ);
  assert.ok(Math.abs(run.remaining-(50-STEP/2))<1e-8);
  assert.ok(Math.abs(run.timeBonus-(10+STEP/2))<1e-8);
  assert.equal(run.stage,2);
  run.events.length=0;
  run.step();
  assert.equal(run.bonus,500);
  assert.deepEqual(run.events,[]);
});

test('course geometry joins smoothly and the speed limit plateaus after stage six',()=>{
  const lengths=[1400,1600,1750,1900,2000,2100];
  const saved=structuredClone(stageInfo(8));
  for(let n=1;n<=60;n++){
    const c=stageInfo(n);
    assert.equal(c.top*3.6,Math.min(230,170+n*10));
    assert.equal(c.length,lengths[Math.min(n,6)-1]);
    assert.equal(stageAt(c.start),n);
    assert.equal(stageAt(c.end-.01),n);
    assert.equal(stageAt(c.end),n+1);
    assert.equal(c.end,stageInfo(n+1).start);
    for(const f of [height,lateral,heading,grade])assert.equal(f(c.end),0);
  }
  assert.deepEqual(saved,stageInfo(8));
  assert.notDeepEqual(stageInfo(7).turns.map(t=>t[0]),stageInfo(8).turns.map(t=>t[0]));
});

test('traffic reserves reachable lanes and signals before entering one',()=>{
  assert.deepEqual(exits([-1],[0,-1],70,40),[]);
  assert.deepEqual(exits([-1],[0,-1],100,40),[1]);
  assert.deepEqual(exits([-1,1],[-1,0,1],150,30),[]);
  const run=new RivieraRun();run.start();
  const car=run.traffic[2];
  let first=0,changing=0;
  while(run.ticks<7*HZ){
    run.step();
    if(car.signal&&!first)first=run.ticks;
    if(car.x!==-LANE&&!changing)changing=run.ticks;
  }
  assert.ok(first>0&&changing-first>=HZ);
  assert.equal(car.x,0);
  assert.equal(car.signal,0);
});

test('a lane change is cancelled when a crest hides the turn signal',()=>{
  function carAt(distance){
    const r=new RivieraRun();
    r.start();
    r.distance=distance;r.speed=50;
    const v=r.traffic[2];
    r.traffic=[v];
    v.s=distance+117;
    r.step();
    return v;
  }
  const visible=carAt(50),hidden=carAt(600);
  assert.equal(visible.signal,1);
  assert.equal(visible.signalStart,1);
  assert.equal(hidden.signal,0);
  assert.equal(hidden.to,hidden.lane);
  assert.equal(hidden.signalStart,null);
});

test('swept contact catches a crossing between samples, but ignores a separating bumper',()=>{
  const car={length:4,width:2,prevS:6,s:6,prevX:0,x:0};
  assert.ok(contact(car,0,15,0,0).rear);
  assert.equal(contact(car,0,15,2.1,2.1),null);
  assert.equal(contact(car,6,6,-3,3).rear,false);
  assert.equal(contact(car,1.95+1e-12,1.91,0,-.05),null);
});

function single(gap,x=0){
  const r=new RivieraRun();
  r.start();r.speed=50;r.distance=100;
  const v=r.traffic[0];
  v.s=100+gap;v.lane=v.to=0;v.x=0;v.speed=v.cruise=17;
  r.traffic=[v];
  r.x=r.target=x;
  return {r,v};
}

test('a rear impact breaks the chain, slows once and never rewards that car',()=>{
  const {r,v}=single(4);
  r.chain=3;
  r.step();
  assert.ok(v.hit);
  assert.equal(r.chain,0);
  assert.equal(r.kmh,40);
  assert.equal(r.remaining,40-STEP);
  for(let i=0;i<180;i++){
    const prev=r.x;
    r.step();
    assert.ok(Math.abs(r.x-prev)<=8*STEP+1e-7);
    assert.ok(v.s-r.distance>=(4.1+v.length)/2-1e-7);
  }
  assert.deepEqual(r.events,['impact']);
  for(let i=0;i<42;i++)r.step(-1);
  for(let i=0;i<160;i++)r.step();
  assert.ok(v.passed);
  assert.equal(r.passes,0);
});

test('a sideswipe separates the bodies and applies a lighter speed penalty',()=>{
  const {r,v}=single(2,-1.78);
  r.step(1);
  assert.deepEqual(r.events,['scrape']);
  assert.equal(r.kmh,90);
  assert.ok(Math.abs(v.x-r.x)>=v.width/2+.88-1e-7);
  assert.equal(r.bonus,0);
});

test('passing requires full clearance, pays once and respects the four second chain',()=>{
  for(const [delta,previous,award] of [[480,1,200],[481,2,100],[45,3,300],[12,2,300]]){
    const {r,v}=single(-3.5,LANE);
    r.chain=previous;r.lastPass=2-delta;
    r.step();assert.equal(r.bonus,0);
    r.step();assert.equal(r.bonus,award);
    assert.deepEqual(r.events,['pass']);
    assert.ok(v.passed);
    assert.equal(r.passes,1);
    r.traffic.unshift(v);v.s=r.distance+1;
    for(let i=0;i<30;i++)r.step();
    assert.equal(r.passes,1);
  }
});

// Follow the nearest open lane using only steering and indicated turns.
function steer(run){
  const first=run.traffic[0];
  const occupied=run.traffic.filter(v=>v.group===first.group).map(v=>v.signal?v.to:v.lane);
  const free=[-LANE,0,LANE].filter(x=>!occupied.includes(x/LANE));
  assert.ok(free.length);
  const target=free.sort((a,b)=>Math.abs(run.x-a)-Math.abs(run.x-b))[0];
  if(first.s-run.distance>2.1*(run.course.top-first.speed)+5)return 0;
  return Math.abs(target-run.x)>.05?Math.sign(target-run.x):0;
}
test('multiple seeds allow eight consecutive stages with bounded traffic and unique passes',()=>{
  const totals=new Set();
  for(const seed of [0,1,2,42,106,1987]){
    const r=new RivieraRun(seed);
    r.start();
    let pairs=0,flags=0;
    while(r.phase==='running'&&r.stage<=8){
      if(r.traffic[1]?.group===r.traffic[0].group)pairs++;
      if(r.traffic.some(v=>v.signal))flags++;
      r.step(steer(r));
      assert.ok(r.traffic.length<=14);
      assert.ok(r.remaining<=50);
      assert.ok(r.passes<=r.serial);
      assert.ok(r.events.every(e=>['pass','checkpoint','warning'].includes(e)));
      r.events.length=0;
    }
    assert.equal(r.stage,9);
    assert.equal(r.peak,230);
    assert.ok(pairs>0&&flags>0&&r.passes>80);
    totals.add(r.score);
  }
  assert.ok(totals.size>1);
});
