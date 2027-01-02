// SPDX-License-Identifier: GPL-3.0-or-later
import test from 'node:test';
import assert from 'node:assert/strict';
import {BubbleGame,GAP,key,IDLE_SECONDS} from '../dist/bubble-engine.mjs';
import {readFileSync} from 'node:fs';
import {bubbleLevel,specialBoard} from '../dist/bubble-levels.mjs';
import {jewels} from '../dist/bubble-art.mjs';
import {advanceBoundary,decodeSave,encodeSave,restoreEngine} from '../dist/save-state.mjs';

const vertical=-Math.PI/2;
const snapshot=game=>decodeSave('bubble',encodeSave('bubble',game,vertical));

function board(level,height=700){
  const game=new BubbleGame(height,()=>0);
  game.level=level;
  game.beginLevel();
  return game;
}

test('Bubbles follows the shared milestones without exceeding the screen or the palette',()=>{
  assert.equal(jewels.length,6);
  for(const height of [500,510,511,700,940]){
    const game=board(1,height);
    for(let level=1;level<=100;level++){
      const rows=Math.min(4+Math.floor((level-1)/2),8);
      const colors=level<4?3:level<7?4:level<16?5:6;
      const limit=level<4?6:level<7?5:level<26?4:3;
      assert.equal(game.level,level);
      assert.equal(game.limit,limit);
      assert.equal(game.misses,0);
      const full=10*rows-Math.floor(rows/2);
      assert.equal(game.special,level%5===0);
      if(game.special){
        const mask=specialBoard(level).rows.slice(0,rows);
        assert.equal(game.grid.size,mask.join('').replaceAll('.','').length);
      }else if(level<5)assert.equal(game.grid.size,full);
      else assert.ok(game.grid.size<full&&game.grid.size>=full-12);
      assert.equal(new Set([...game.grid.values()].map(b=>b.r)).size,rows);
      assert.equal(game.connected(key(0,0)).size,game.grid.size);
      assert.equal(new Set([...game.grid.values()].map(b=>b.color)).size,colors);
      assert.ok(game.position(rows-1,0).y<=game.danger-130);
      assert.ok(snapshot(game));
      game.phase='won';
      assert.ok(game.nextLevel());
    }
  }
  assert.deepEqual(bubbleLevel(1000001),bubbleLevel(31));
});

// A vertical shot joins the previous two on the third launch. The other
// colour stays anchored, so a match neither ends the level nor resets misses.
function shootingRange(level){
  const game=board(level);
  game.grid.clear();
  for(let c=0;c<10;c++)game.grid.set(key(0,c),{r:0,c,color:c?0:1});
  game.current=game.next=1;
  return game;
}
function fire(game){
  if(!game.flight)assert.ok(game.launch(vertical));
  for(let i=0;i<100&&game.flight;i++)game.update(1/30);
  assert.equal(game.flight,null);
  return game.drainEvents().map(e=>e.type);
}

test('only non-popping shots advance the countdown and each drop is one row',()=>{
  for(const [level,limit] of [[1,6],[4,5],[7,4],[25,4],[26,3],[30,3],[31,3],[100,3]]){
    const game=shootingRange(level),initial=game.top;
    let misses=0,drops=0;
    for(let shot=1;shot<=14;shot++){
      const events=fire(game);
      if(shot%3===0)assert.deepEqual(events,['pop']);
      else if(++misses===limit){
        assert.deepEqual(events,['lower']);
        misses=0;drops++;
      }else assert.deepEqual(events,[]);
      assert.equal(game.misses,misses);
      assert.ok(Math.abs(game.top-initial-drops*GAP)<1e-8);
    }
  }
});

test('both old and new countdowns survive a mid-flight save at expert levels',()=>{
  for(const limit of [4,3]){
    const game=shootingRange(26);
    game.limit=limit;
    game.misses=limit-1;
    game.launch(vertical);
    game.update(.025);
    const copy=restoreEngine(board(1),snapshot(game));
    assert.deepEqual(copy.flight,game.flight);
    assert.equal(copy.limit,limit);
    assert.equal(copy.misses,limit-1);
    assert.deepEqual(fire(copy),['lower']);
    assert.equal(copy.limit,limit);
    assert.equal(copy.misses,0);
  }
});

test('a saved victory starts the next board once, with the current budget and score',()=>{
  for(const level of [25,26]){
    const game=board(level);
    game.limit=4;
    game.grid.clear();
    for(const c of [4,5])game.grid.set(key(0,c),{r:0,c,color:0});
    game.attach(1,4,0);
    assert.equal(game.phase,'won');
    const copy=restoreEngine(board(1),snapshot(game));
    advanceBoundary(copy);advanceBoundary(copy);
    assert.equal(copy.level,level+1);
    assert.equal(copy.limit,3);
    assert.equal(copy.misses,0);
    assert.equal(copy.score,30+level*100);
  }
});

test('invalid budgets, spent countdowns and unavailable colours are rejected',()=>{
  for(const [level,limit] of [[1,3],[7,6],[25,3],[26,2],[26,5],[31,3.5]]){
    const game=board(level);game.limit=limit;
    assert.equal(snapshot(game),null);
  }
  for(const [level,missing] of [[15,5],[16,6],[26,6]]){
    for(const mutate of [g=>g.misses=g.limit,g=>g.current=missing,g=>g.next=missing,
      g=>g.grid.get(key(0,0)).color=missing,g=>g.flight.color=missing]){
      const game=board(level);game.launch(vertical);mutate(game);
      assert.equal(snapshot(game),null);
    }
  }
});

test('a saved level 15 victory unlocks silver on the next board',()=>{
  const game=board(15);
  game.grid.clear();
  for(const c of [4,5])game.grid.set(key(0,c),{r:0,c,color:0});
  game.attach(1,4,0);
  assert.equal(game.phase,'won');
  const copy=restoreEngine(board(1),snapshot(game));
  advanceBoundary(copy);
  assert.equal(copy.level,16);
  assert.equal(copy.score,1530);
  assert.deepEqual(new Set([...copy.grid.values()].map(b=>b.color)),new Set([0,1,2,3,4,5]));
});

test('silver survives a mid-flight save and leaves the launcher when the last group pops',()=>{
  const game=board(16);
  game.grid.clear();
  for(let c=0;c<10;c++)game.grid.set(key(0,c),{r:0,c,color:c===4||c===5?5:0});
  game.current=game.next=5;
  assert.ok(game.launch(vertical));
  game.update(.025);
  const copy=restoreEngine(board(1),snapshot(game));
  assert.equal(copy.flight.color,5);
  assert.equal(copy.next,5);
  assert.deepEqual(fire(copy),['pop']);
  assert.equal(copy.score,30);
  assert.ok([...copy.grid.values()].every(b=>b.color===0));
  assert.deepEqual([copy.current,copy.next],[0,0]);
});

test('resuming a five-colour board at level 16 keeps its layout and available shots',()=>{
  const game=board(16);
  for(const b of game.grid.values())if(b.color===5)b.color=1;
  game.current=2;game.next=4;
  const copy=restoreEngine(board(1),snapshot(game));
  advanceBoundary(copy);
  assert.deepEqual(copy.grid,game.grid);
  assert.deepEqual([copy.current,copy.next],[2,4]);
  for(let i=0;i<6;i++){
    copy.random=()=>(i+.5)/6;
    assert.ok(copy.pickColor()<5);
  }
});

function seeded(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

test('layouts vary, stay attached and always offer a real first match',()=>{
  for(const level of [1,4,5,7,9,10,11,12,15,16,20,21,25,26,30,31,35,75]){
    const forms=new Set();
    for(const height of [500,511,700,940])for(let n=0;n<6;n++){
      const random=n===0?()=>0:n===1?()=>.99999:seeded(n*height+level);
      const game=new BubbleGame(height,random);
      game.level=level;game.beginLevel();
      const cells=[...game.grid.values()];
      assert.ok(cells.every(b=>game.valid(b.r,b.c)));
      assert.equal(game.connected(key(0,0)).size,cells.length);
      assert.equal(new Set(cells.map(b=>b.color)).size,bubbleLevel(level).colors);
      assert.ok(cells.some(b=>b.color===game.next));
      assert.ok(snapshot(game));
      if(height===700)forms.add([...game.grid.keys()].join(' '));
      const row=Math.max(...cells.map(b=>b.r));
      const pair=cells.find(b=>b.r===row&&b.color===game.current&&
        game.grid.get(key(row,b.c+1))?.color===game.current);
      assert.ok(pair);
      const p=game.position(row+1,pair.c+row%2);
      assert.ok(game.launch(Math.atan2(p.y-game.launcher.y,p.x-game.launcher.x)));
      assert.ok(fire(game).includes('pop'));
    }
    if(level>=5)assert.ok(forms.size>1);
  }
});

test('six named specials rotate every five levels, with playable mirrored masks on compact screens',()=>{
  const names=['Portale','Clessidra','Tridente','Isole sospese','Serpentina','Fortezza'];
  const en=JSON.parse(readFileSync(new URL('../dist/languages/en.json',import.meta.url)));
  const shapes=new Set();
  for(let level=1;level<=60;level++){
    const special=specialBoard(level);
    if(level%5){assert.equal(special,null);continue;}
    const {name,tip,rows}=special;
    assert.equal(name,names[(level/5-1)%6]);
    assert.ok(en[name]&&en[tip]&&en[special.mission.task]&&en[special.mission.label]);
    assert.equal(rows.length,8);
    shapes.add(rows.join('/'));
    rows.forEach((line,r)=>{
      assert.match(line,/^[#@.]+$/);
      assert.equal(line.length,10-r%2);
    });
    for(const height of [500,700])for(const flip of [true,false]){
      const game=new BubbleGame(height,()=>flip?0:.99999);
      game.level=level;game.beginLevel();
      const depth=level===5?6:8;
      const expected=rows.slice(0,depth).map(line=>flip?[...line].reverse().join(''):line);
      const actual=expected.map((line,r)=>Array.from(line,(_,c)=>{
        const b=game.grid.get(key(r,c));
        return b?.shield?'@':b?'#':'.';
      }).join(''));
      assert.ok(actual.some(line=>line.includes('@')));
      assert.ok(!actual.at(-1).includes('@'));
      assert.deepEqual(actual,expected);
      assert.equal(game.connected(key(0,0)).size,game.grid.size);
      assert.ok(game.position(depth-1,0).y<=game.danger-130);
      for(const k of game.grid.keys())assert.ok(game.connected(k,true).size<=bubbleLevel(level).cap);
    }
  }
  assert.equal(shapes.size,6);
  assert.equal(specialBoard(0),null);
});

test('special saves preserve shots and descending rows, and legacy saves keep their original board',()=>{
  for(const level of [5,10,15,20,25,30,35]){
    const game=board(level);
    game.update(IDLE_SECONDS);
    assert.deepEqual(game.drainEvents(),[{type:'lower'}]);
    game.misses=game.limit-1;
    game.launch(vertical);game.update(.025);
    const copy=restoreEngine(board(1),snapshot(game));
    assert.equal(copy.special,true);
    assert.deepEqual(copy.grid,game.grid);
    assert.deepEqual(copy.flight,game.flight);
    assert.deepEqual([copy.top,copy.misses],[game.top,game.misses]);
    assert.deepEqual(fire(copy),fire(game));
    assert.deepEqual(copy.grid,game.grid);
  }
  const old=board(9);
  old.level=10;
  delete old.special;
  const legacy=restoreEngine(board(1),snapshot(old));
  assert.equal(legacy.special,false);
  assert.deepEqual(legacy.grid,old.grid);
  for(const [level,special] of [[4,true],[5,'Portale'],[10,1],[15,null]]){
    const game=board(level);game.special=special;
    assert.equal(snapshot(game),null);
  }
});

test('same-colour groups get smaller with level and stay bounded on advanced boards',()=>{
  const sizes=[1,7,12,16,21,26,31].map(level=>{
    let total=0,groups=0;
    for(let i=1;i<=60;i++){
      const game=new BubbleGame(700,seeded(i*47));
      game.level=level;game.beginLevel();
      const unseen=new Set(game.grid.keys());
      while(unseen.size){
        const group=game.connected(unseen.values().next().value,true);
        if(level>=11)assert.ok(group.size<=(level>=21?3:4));
        total+=group.size;groups++;
        for(const k of group)unseen.delete(k);
      }
    }
    return total/groups;
  });
  for(let i=1;i<sizes.length;i++)assert.ok(sizes[i]<sizes[i-1],sizes.join(', '));
});

test('screen height never changes a new board, its bank shots or the danger line',()=>{
  for(const [level,drops] of [[1,13],[3,12],[5,11],[7,10],[9,9],[15,9],[16,9],[26,9],[30,9],[61,9]]){
    const reference=board(level);
    for(const height of [500,510,511,550,650,700,800,940]){
      const game=board(level,height);
      assert.equal(game.height,700);
      assert.deepEqual(game.grid,reference.grid);
      assert.deepEqual(game.launcher,reference.launcher);
      assert.equal(game.danger,588);
      assert.deepEqual(game.trace(-.8),reference.trace(-.8));
      for(let i=1;i<=drops;i++){
        game.update(IDLE_SECONDS);
        assert.equal(game.phase,i===drops?'over':'playing');
      }
    }
  }
});

test('legacy saves keep the active shot and use the standard field on the next level',()=>{
  for(const height of [500,550.5,800,940]){
    const game=board(15);
    game.height=height;
    game.grid.clear();
    for(const c of [4,5])game.grid.set(key(0,c),{r:0,c,color:1});
    game.current=1;
    game.score=800;
    game.launch(vertical);
    game.update(.04);
    const copy=restoreEngine(board(1),snapshot(game));
    assert.equal(copy.height,height);
    assert.deepEqual(copy.flight,game.flight);
    assert.deepEqual(fire(copy),['pop','won']);
    const won=restoreEngine(board(1),snapshot(copy));
    for(const g of [copy,won]){
      advanceBoundary(g);
      assert.equal(g.level,16);
      assert.equal(g.score,2330);
      assert.equal(g.height,700);
      assert.deepEqual(g.grid,board(16).grid);
    }
  }
});

test('inactivity drops a single row per interval, resetting misses without consuming a ball',()=>{
  for(const fps of [20,60,120]){
    const game=board(12),{top,revision,current,next}=game;
    game.misses=game.limit-1;
    for(let i=1;i<=IDLE_SECONDS*fps;i++){
      game.update(1/fps);
      if(i%fps===0){
        const left=IDLE_SECONDS-i/fps;
        assert.equal(game.idleWarning,left>5?0:left);
      }
      if(i<IDLE_SECONDS*fps)assert.equal(game.top,top);
    }
    assert.equal(game.top,top+GAP);
    assert.deepEqual(game.drainEvents(),[{type:'lower'}]);
    assert.equal(game.revision,revision+1);
    assert.equal(game.misses,0);
    assert.deepEqual([game.current,game.next,game.score],[current,next,0]);
    game.update(IDLE_SECONDS);
    assert.equal(game.top,top+GAP+GAP);
  }
});

test('a late shot, time in flight and restoring a checkpoint never trigger an idle penalty',()=>{
  const game=shootingRange(12);
  const {top}=game;
  game.update(IDLE_SECONDS-.1);
  assert.equal(game.idleWarning,1);
  const copy=restoreEngine(board(1),snapshot(game));
  assert.equal(copy.idleWarning,0);
  copy.update(1);
  assert.equal(copy.top,top);
  assert.ok(game.launch(vertical));
  assert.equal(game.idleWarning,0);
  assert.deepEqual(fire(game),[]);
  game.update(IDLE_SECONDS-.1);
  assert.equal(game.top,top);
  assert.equal(game.misses,1);
  game.resetIdle();
  game.update(1);
  assert.equal(game.idleWarning,0);
  assert.equal(game.top,top);
});

test('the danger line ends an idle game once and cleared levels never descend',()=>{
  const game=board(26,500);
  for(let i=0;i<20&&game.phase==='playing';i++)game.update(IDLE_SECONDS);
  assert.equal(game.phase,'over');
  assert.deepEqual(game.drainEvents().slice(-2),[{type:'lower'},{type:'over'}]);
  const top=game.top;
  game.update(IDLE_SECONDS);
  assert.equal(game.top,top);
  assert.deepEqual(game.drainEvents(),[]);
  const won=board(5);
  won.phase='won';
  won.update(IDLE_SECONDS);
  assert.deepEqual(won.drainEvents(),[]);
});

test('a matched shield breaks once and the remaining bubble can be matched normally',()=>{
  const game=board(30);
  game.grid.clear();
  game.grid.set('0,1',{r:0,c:1,color:2,shield:true});
  game.grid.set('0,2',{r:0,c:2,color:2});
  game.misses=2;
  game.attach(1,1,2);
  assert.deepEqual(game.drainEvents().map(e=>e.type),['pop','crack']);
  assert.deepEqual([...game.grid.values()],[{r:0,c:1,color:2}]);
  assert.deepEqual([game.score,game.misses,game.progress],[20,2,1]);
  assert.equal(game.current,2);
  const copy=restoreEngine(board(1),snapshot(game));
  copy.attach(0,2,2);
  copy.attach(1,1,2);
  assert.equal(copy.phase,'won');
  assert.equal(copy.progress,1);
  assert.equal(copy.score,3050);
  assert.equal(copy.bonusWon,false);
});

test('cutting the support drops a shield intact and scores the fallen group only once',()=>{
  for(const level of [10,20,30]){
    const game=board(level);
    game.grid.clear();
    game.grid.set('0,3',{r:0,c:3,color:1});
    game.grid.set('0,4',{r:0,c:4,color:1});
    for(let r=1;r<=6;r++)game.grid.set(key(r,3),{r,c:3,color:2,shield:true});
    game.attach(1,4,1);
    const events=game.drainEvents();
    assert.deepEqual(events.map(e=>e.type),['pop','fall','won']);
    assert.ok(events[1].bubbles.every(b=>b.shield));
    assert.equal(game.progress,level===30?0:6);
    assert.equal(game.score,level*100+30+120+(level===10?500:0));
  }
});

test('the shot bonus includes the last allowed shot, never blocks victory and cannot be paid twice',()=>{
  for(const level of [5,35])for(const extra of [0,1]){
    const game=board(level);
    const target=level===5?24:64;
    assert.equal(game.mission.target,target);
    game.progress=target-1+extra;
    game.grid.clear();
    for(const c of [4,5])game.grid.set(key(0,c),{r:0,c,color:1});
    game.current=1;
    game.launch(vertical);game.update(.04);
    const copy=restoreEngine(board(1),snapshot(game));
    assert.deepEqual(fire(copy),['pop','won']);
    assert.equal(copy.bonusWon,!extra);
    const score=level*100+30+(extra?0:500);
    assert.equal(copy.score,score);
    const won=restoreEngine(board(1),snapshot(copy));
    advanceBoundary(won);advanceBoundary(won);
    assert.equal(won.level,level+1);
    assert.equal(won.progress,null);
    assert.equal(won.score,score);
  }
});

test('mission counters distinguish a single drop, cumulative drops, matches in a row and shields',()=>{
  const drop=board(10),total=board(20),streak=board(15),armor=board(30);
  for(const game of [drop,total,streak,armor]){
    game.trackShot(true,4,2,false);
    game.trackShot(true,5,1,false);
    game.trackShot(false,0,0,false);
  }
  assert.deepEqual([drop.progress,total.progress,streak.progress,armor.progress],[5,9,0,3]);
  for(let i=0;i<4;i++)streak.trackShot(true,0,0,false);
  streak.trackShot(false,0,0,false);
  assert.equal(streak.progress,4);
  total.trackShot(true,10,0,false);
  assert.equal(total.progress,15);
  assert.equal(total.bonusWon,false);
});

test('a banked shot only counts once, including a save between wall bounces',()=>{
  const game=board(25);
  game.grid.clear();
  for(let c=0;c<10;c++)game.grid.set(key(0,c),{r:0,c,color:2});
  game.current=2;
  game.progress=5;
  game.launch(-.53);
  for(let i=0;i<30&&!game.flight.banked;i++)game.update(1/30);
  assert.equal(game.flight.banked,true);
  const copy=restoreEngine(board(1),snapshot(game));
  assert.equal(copy.flight.banked,true);
  assert.deepEqual(fire(copy),['pop','won']);
  assert.equal(copy.progress,6);
  assert.equal(copy.score,3110);
  const direct=board(25);
  direct.trackShot(true,1,1,false);
  direct.trackShot(false,0,0,true);
  assert.equal(direct.progress,0);
});

test('legacy specials remain playable and forged counters, bank flags and shields are rejected',()=>{
  const old=board(9);
  old.level=10;old.special=true;delete old.progress;
  const copy=restoreEngine(board(1),snapshot(old));
  assert.equal(copy.mission,null);
  assert.deepEqual(copy.grid,old.grid);
  for(const [level,n] of [[4,0],[5,26],[10,-1],[15,1.5],[20,16],[25,'2'],[30,7]]){
    const game=board(level);game.progress=n;
    assert.equal(snapshot(game),null);
  }
  for(const level of [1,5,20,30]){
    const game=board(level);
    game.launch(vertical);game.flight.banked=true;
    assert.equal(snapshot(game),null);
    delete game.flight.banked;
    game.grid.get('0,0').shield=true;
    assert.equal(snapshot(game),null);
  }
});
