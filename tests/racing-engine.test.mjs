// SPDX-License-Identifier: GPL-3.0-or-later
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LANE,LENGTH,camera,scanRoad,height,grade,lateral,heading} from '../dist/racing-road.mjs';
import {RivieraRun,HZ,LIMIT} from '../dist/racing-engine.mjs';

function drive(run,steer=()=>0,rate=HZ){
  const events=[];
  run.start();
  for(let frame=0;frame<=rate*LIMIT&&run.stage===1&&run.phase==='running';frame++){
    for(let i=0;i<HZ/rate&&run.stage===1;i++){
      run.step(steer(run.ticks/HZ));
      for(const type of run.events)events.push([type,run.ticks]);
      run.events.length=0;
    }
  }
  return {events,run};
}

test('Riviera starts and ends level, keeps the wheel anchor and hides distant ground at the crest',()=>{
  for(const s of [0,LENGTH]){
    for(const f of [lateral,height,heading,grade])assert.equal(Math.abs(f(s)),0);
  }
  assert.equal(height(650),14);
  for(const [p,end] of [[600,666],[760,1120]]){
    const cam=camera(p,LANE);
    const contact=cam.project(p,LANE);
    assert.equal(contact.x,236);
    assert.equal(contact.y,444);
    assert.equal(cam.project(p-1),null);
    let farthest=0;
    scanRoad(cam,p,480,new Float32Array(182),(a,b,clip)=>{
      assert.ok(a.y>=clip&&b.y<clip);
      farthest=b.s;
    });
    assert.equal(farthest,end);
  }
});

test('one checkpoint, one bonus and no interruption at full speed',()=>{
  const run=new RivieraRun();
  run.traffic=[];
  const {events}=drive(run);
  assert.equal(run.ticks,30*HZ);
  assert.equal(run.peak,180);
  assert.equal(run.distance,LENGTH);
  assert.equal(run.remaining,45);
  assert.equal(run.score,1900);
  assert.deepEqual(events,[['checkpoint',30*HZ]]);
  assert.equal(run.stage,2);
  assert.equal(run.meters,1600);
  assert.equal(run.phase,'running');
  run.step();
  assert.ok(run.distance>LENGTH&&run.kmh>180);
  assert.equal(run.bonus,500);
  assert.deepEqual(run.events,[]);
});

test('clean overtakes on the same line at 30, 60 and 120 frames per second',()=>{
  const script=[[6,6.42,-1],[12.5,12.92,1],[24,24.42,-1]];
  const steer=t=>script.find(([start,end])=>t>=start&&t<end)?.[2]||0;
  const trial=rate=>drive(new RivieraRun(),steer,rate);
  const reference=trial(120);
  assert.deepEqual(trial(60),reference);
  assert.deepEqual(trial(30),reference);
  assert.equal(reference.run.score,4000);
  assert.equal(reference.run.passes,9);
  assert.equal(reference.run.stage,2);
  assert.equal(reference.run.phase,'running');
  assert.equal(reference.events.filter(([type])=>type==='impact').length,0);
});

test('no steering leaves the player following traffic until time expires',()=>{
  const {events,run}=drive(new RivieraRun());
  assert.equal(run.phase,'over');
  assert.equal(run.remaining,0);
  assert.equal(run.ticks,LIMIT*HZ);
  assert.ok(run.distance<LENGTH);
  assert.equal(events.filter(([type])=>type==='impact').length,1);
  assert.equal(events.filter(([type])=>type==='warning').length,10);
  const snapshot=structuredClone(run);
  run.start();run.drag(2);run.step(1);
  assert.deepEqual(structuredClone(run),snapshot);
});

test('relative drag is speed limited, and release cancels pending motion',()=>{
  const run=new RivieraRun();
  run.drag(LANE);run.step();
  assert.equal(run.ticks,0);
  run.start();
  run.drag(LANE);
  for(let i=0;i<27;i++)run.step();
  assert.ok(Math.abs(run.x-LANE/2)<1e-6);
  const x=run.x;
  run.release();
  for(let i=0;i<60;i++)run.step();
  assert.equal(run.x,x);
  assert.equal(run.steer,0);
  run.drag(-LANE);
  for(let i=0;i<54;i++)run.step();
  assert.ok(Math.abs(run.x+LANE/2)<1e-6);
});

test('a guardrail strike breaks the chain and protects against repeated impacts',()=>{
  const run=new RivieraRun();
  run.start();run.x=run.target=5.55;run.chain=3;run.speed=50;
  run.step(1);
  assert.equal(run.chain,0);
  assert.ok(run.kmh<41);
  for(let i=0;i<90;i++)run.step(1);
  assert.deepEqual(run.events,['edge']);
});
