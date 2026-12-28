import test from 'node:test';
import assert from 'node:assert/strict';
import {MazeGame,BASES,COLS,DIRS,MAP,PORTAL,ROWS,pos} from '../dist/maze-engine.mjs';

test('all lanes, collectibles and guard bases are connected, with no dead ends',()=>{
  const game=new MazeGame();
  assert.equal(game.items.size,294);
  assert.equal([...game.items.values()].filter(x=>x==='o').length,4);
  const seen=new Set(),pending=[game.player];
  while(pending.length){
    const {x,y}=pending.pop(),id=x+','+y;
    if(seen.has(id))continue;
    seen.add(id);
    const exits=Object.keys(DIRS).map(dir=>game.neighbor(x,y,dir)).filter(Boolean);
    assert.ok(exits.length>=2,id);
    pending.push(...exits);
  }
  for(const key of game.items.keys())assert.ok(seen.has(key));
  for(const base of BASES)assert.ok(seen.has(base.x+','+base.y));
  for(const row of MAP)assert.equal(row.length,COLS);
  assert.equal(seen.size,COLS*ROWS-MAP.join('').split('#').length+1);
});

test('portal wraps and reversals do not move the player off the lane',()=>{
  const g=new MazeGame();
  g.phase='playing';
  g.player=g.actor(0,PORTAL);
  g.turn('left');
  assert.deepEqual(g.neighbor(0,PORTAL,'left'),{x:COLS-1,y:PORTAL});
  assert.equal(g.neighbor(0,PORTAL+1,'left'),null);
  g.advance(g.player,.25,()=>g.wanted);
  const x=pos(g.player).x;
  g.turn('right');
  assert.equal(pos(g.player).x-x,COLS);
  g.advance(g.player,.75,()=>g.wanted);
  assert.equal(pos(g.player).x,.5);
});

test('boost, capture, return home and safe restart on open lanes',()=>{
  const g=new MazeGame();
  g.phase='playing';
  g.player=g.actor(6,5);
  g.eat();
  const guard=g.guards[0];
  Object.assign(guard,g.actor(6,5));
  g.collisions();
  assert.equal(g.score,250);
  assert.equal(guard.mode,'returning');
  g.advance(guard,100,()=>g.chooseGuard(guard));
  assert.equal(guard.mode,'waiting');
  g.fright=0;
  g.player=g.actor(guard.x,guard.y);
  guard.wait=0;
  g.update(.01);
  assert.equal(g.lives,3);
  assert.equal(guard.mode,'waiting');
  g.player=g.actor(6,5);
  g.update(.01);
  assert.equal(guard.mode,'normal');
});

test('loss preserves items and clearing all items refreshes them for the next level',()=>{
  const g=new MazeGame();
  g.phase='playing';
  g.player=g.actor(11,22);
  g.eat();
  Object.assign(g.guards[0],g.player);
  g.collisions();
  assert.equal(g.lives,2);
  assert.ok(g.continueLife());
  assert.equal(g.items.size,293);
  g.phase='playing';
  for(const k of g.items.keys()){
    g.player=g.actor(...k.split(',').map(Number));
    g.eat();
  }
  assert.equal(g.phase,'won');
  assert.equal(g.score,3100);
  assert.deepEqual([...g.bonusMilestones],[70,170]);
  assert.ok(g.nextLevel());
  assert.equal(g.level,2);
  assert.equal(g.items.size,294);
  assert.equal(g.lives,2);
});

test('repeatable game sessions keep every moving character on a valid lane',()=>{
  for(let n=0;n<10;n++){
    let seed=n+1;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    const game=new MazeGame(random);
    for(let i=0;i<1000;i++){
      if(i%9===0)game.turn(Object.keys(DIRS)[Math.floor(random()*4)]);
      game.update(.04);
      for(const actor of [game.player,...game.guards]){
        assert.ok(game.walkable(actor.x,actor.y));
        assert.ok(actor.progress>=0&&actor.progress<1);
      }
      if(game.phase==='lost')game.continueLife();
      if(game.phase==='over')break;
    }
  }
});

test('303 positions form loops even without the portal or any single square',()=>{
  const game=new MazeGame();
  const lanes=new Map();
  MAP.forEach((row,y)=>[...row].forEach((tile,x)=>{
    if(tile==='#')return;
    const adjacent=[];
    for(const dir of Object.keys(DIRS)){
      const n=game.neighbor(x,y,dir);
      if(n&&Math.abs(n.x-x)<=1)adjacent.push(n.x+','+n.y);
    }
    assert.ok(adjacent.length>=2);
    lanes.set(x+','+y,adjacent);
  }));
  assert.equal(lanes.size,303);
  for(const blocked of lanes.keys()){
    const seen=new Set(),pending=[blocked==='0,0'?'1,0':'0,0'];
    while(pending.length){
      const k=pending.pop();
      if(k===blocked||seen.has(k))continue;
      seen.add(k);
      pending.push(...lanes.get(k));
    }
    assert.equal(seen.size,lanes.size-1,blocked);
  }
});

test('both bonus drops are reachable and the four stars are in the preview positions',()=>{
  const g=new MazeGame();
  assert.deepEqual([...g.items].filter(([,v])=>v==='o').map(([key])=>key),['6,5','18,10','13,19','2,21']);
  g.phase='playing';
  let drops=0;
  for(const key of g.items.keys()){
    g.player=g.actor(...key.split(',').map(Number));
    g.eat();
    if(!g.bonus)continue;
    assert.ok(g.route(g.player,g.bonus));
    const score=g.score;
    g.player=g.actor(g.bonus.x,g.bonus.y);
    g.collisions();
    assert.equal(g.score,score+100);
    assert.equal(g.bonus,null);
    drops++;
  }
  assert.equal(drops,2);
});
