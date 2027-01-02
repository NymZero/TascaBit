// SPDX-License-Identifier: GPL-3.0-or-later
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LiveFuse,W,H,HZ,directions} from '../dist/livefuse-engine.mjs';
import {Motion,actorPose,cartPose} from '../dist/livefuse-motion.mjs';
import {drawTitle,drawPower} from '../dist/livefuse-hud.mjs';
import {TouchSteering,padDirection} from '../dist/livefuse-touch.mjs';
import {readChoice,saveChoice,controlStyles,themeKey,controlsKey} from '../dist/livefuse-choice.mjs';
import {encodeSave,decodeSave,restoreEngine,advanceBoundary} from '../dist/save-state.mjs';
import {arenaView,drawArena,drawBorder,drawMine,drawScenery} from '../dist/livefuse-render.mjs';

const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url));
const run=(g,n,d=0)=>{for(let i=0;i<n;i++)g.step(d)};
const save=g=>decodeSave('livefuse',encodeSave('livefuse',g));
test('every arena has five reachable objectives and an unobstructed bent rail',()=>{
  const boards=new Set();
  for(let n=1;n<=36;n++){
    const g=new LiveFuse(n);
    boards.add(g.tiles.join(''));
    assert.equal(g.tiles.length,W*H);
    assert.ok(g.track.every((i,k)=>g.tiles[i]==='.'&&(!k||directions.includes(g.track[k-1]-i))));
    const reached=new Set([g.home]);
    for(const i of reached)for(const d of directions){
      if(g.tiles[i+d]!=='#')reached.add(i+d);
    }
    assert.equal([...reached].filter(i=>g.tiles[i]==='g').length,5);
    assert.equal([...reached].length,g.tiles.filter(c=>c!=='#').length);
    assert.equal(g.enemies.filter(e=>e.kind==='boss').length,n%4?0:1);
    assert.ok(save(g));
  }
  assert.equal(boards.size,36);
});
test('a charge blocks returning until detonation, fuses chain through barrels but stop at cover',()=>{
  const g=new LiveFuse();
  g.enemies=[];
  const i=g.home;
  assert.ok(g.plant());
  assert.equal(g.plant(),false);
  g.cart=-1;
  g.tiles[i+2]='o';
  g.tiles[i+4]='r';
  run(g,9,-1);
  run(g,9,1);
  assert.equal(g.player.place,i-1);
  assert.ok(g.plant());
  run(g,96);
  assert.equal(g.flames.length,0);
  g.step();
  assert.equal(g.bombs.length,0);
  assert.equal(g.tiles[i+2],'.');
  assert.equal(g.tiles[i+4],'h');
  assert.equal(g.flames.some(f=>f.place===i+5),false);
  assert.ok(g.flames.some(f=>f.place===i+3));
  assert.equal(g.lives,2);
  assert.ok(g.combo>=1);
  run(g,30);
  assert.equal(g.lives,2);
  assert.equal(g.flames.length,0);
  g.blast([{place:i+3,radius:2}]);
  assert.equal(g.tiles[i+4],'.');
});
test('the first push arms the cart, subsequent pushes do not extend the fuse',()=>{
  const g=new LiveFuse();g.enemies=[];
  g.step(1);assert.equal(g.cartFuse,0);
  run(g,9,1);
  assert.equal(g.cartFuse,4*HZ-1);
  assert.equal(g.cart,g.track[6]);
  run(g,18,1);
  assert.equal(g.cart,g.track[8]);
  const remaining=g.cartFuse;
  run(g,remaining-1);
  assert.equal(g.cartFuse,1);
  g.step();
  assert.equal(g.cart,-1);
  assert.ok(g.flames.some(f=>f.place===g.track[8]));
});
test('five treasures complete a normal mission, a guardian requires three different hits',()=>{
  for(const n of [1,4]){
    const g=new LiveFuse(n);
    for(const k of g.tiles.keys())if(g.tiles[k]==='g')g.tiles[k]='.';
    g.gems=5;g.step();
    if(n===4){
      assert.equal(g.phase,'playing');
      const boss=g.enemies.find(e=>e.kind==='boss');
      for(const hp of [2,1,0]){
        boss.wait=80;
        g.blast([{place:boss.place,radius:1}]);run(g,58);
        assert.equal(boss.hp,hp);
      }
    }
    assert.equal(g.phase,'won');
    const restored=restoreEngine(new LiveFuse(),save(g));
    advanceBoundary(restored);
    assert.equal(restored.level,n+1);
    assert.equal(restored.gems,0);
    assert.equal(restored.score,g.score);
  }
});
test('simulation round trips mid-movement, with live devices and no input or theme in the slot',()=>{
  const g=new LiveFuse();g.plant();run(g,16,1);
  const a=save(g);
  assert.ok(a);
  for(const key of ['events','controls','theme'])assert.equal(key in a.state,false);
  const copy=restoreEngine(new LiveFuse(),a);
  run(g,150);run(copy,150);
  assert.deepEqual(save(copy).state,save(g).state);
  const invalid=[s=>s.clock=-1,s=>s.tiles[0]='.',s=>s.gems=5,s=>s.enemies[0].kind='invalid',
    s=>s.bombs[0].fuse=1e7,s=>s.cart=0,s=>s.player.place=0,s=>s.track.reverse(),s=>s.combo=500];
  for(const mutate of invalid){
    const changed=structuredClone(a);
    mutate(changed.state);
    assert.equal(decodeSave('livefuse',JSON.stringify(changed)),null);
  }
});
test('each valid tick can be recovered across different seeds, chain explosions and damage',()=>{
  for(let level=1;level<=16;level++){
    const g=new LiveFuse(level);
    let seed=level;
    for(let i=0;i<2000&&g.phase==='playing';i++){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      if(seed%53===0)g.plant();
      g.step(directions[(seed>>>8)%4]);
      if(g.lives&&i%23===0)assert.ok(save(g),[level,i]);
    }
  }
});
test('one finger steers, a second can tap, neither a drag nor a long press plants a charge',()=>{
  const s=new TouchSteering();
  s.down(1,80,40,0);
  assert.equal(s.move(1,104,41),1);
  s.down(2,100,100,30);
  assert.equal(s.up(2,101,100,90),true);
  assert.equal(s.direction,1);
  s.move(1,80,12);
  assert.equal(s.direction,-W);
  assert.equal(s.up(1,80,40,130),false);
  assert.equal(s.direction,0);
  s.down(3,62,70,200);
  assert.equal(s.up(3,62,70,600),false);
  s.down(4,20,20,650);
  s.move(4,30,85);
  s.clear();
  assert.equal(s.up(4,30,85,700),false);
  assert.equal(s.direction,0);
});
test('three control schemes are independent of the two skins, with safe fallbacks',t=>{
  const data=new Map();
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}});
  t.after(()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage});
  assert.equal(readChoice(themeKey),'mine');
  assert.equal(readChoice(controlsKey),'classic');
  for(const mode of controlStyles){
    assert.ok(saveChoice(controlsKey,mode));
    for(const theme of ['mine','factory']){
      assert.ok(saveChoice(themeKey,theme));
      assert.equal(readChoice(themeKey),theme);
      assert.equal(readChoice(controlsKey),mode);
    }
  }
  assert.equal(saveChoice(themeKey,'example'),false);
  assert.equal(saveChoice('unrelated','classic'),false);
  data.set(controlsKey,'broken');
  assert.equal(readChoice(controlsKey),'classic');
  assert.equal(readChoice(themeKey),'factory');
});
test('both themes render only valid sprites with no effect on a running game',()=>{
  for(const theme of ['mine','factory']){
    const sheet=read('assets/livefuse/'+theme+'.png');
    const width=sheet.readUInt32BE(16),height=sheet.readUInt32BE(20);
    const ctx={fillText(){},save(){},restore(){},translate(){},rotate(){},scale(){},fillRect(){},
      drawImage(_,x,y,w,h,dx,dy){assert.ok(x>=0&&y>=0&&x+w<=width&&y+h<=height&&Number.isFinite(dx+dy))}};
    const g=new LiveFuse(4);g.plant();run(g,10);
    const initial=JSON.stringify(g);
    drawMine(ctx,sheet,g,theme==='factory');
    assert.equal(JSON.stringify(g),initial);
    for(const type of ['','-preview','-icon'])assert.equal(read('assets/home/'+theme+type+'.webp').toString('ascii',8,12),'WEBP');
  }
});

// Canvas space after the header, safe area and active controls have been laid out.
// Include fractional CSS sizes and the extra space when Safari collapses its bars.
const frames={
  classic:[[360,426],[390,494],[390,575.25],[430,548]],
  hybrid:[[375,457],[390,544],[390,625.5],[430,598]],
  touch:[[375,515],[390,607],[390,686],[430,668.75]]
};
test('framing keeps the complete 11 by 15 map centred at the largest uniform scale',()=>{
  assert.equal(arenaView(0,600),null);
  assert.equal(arenaView(390,0),null);
  assert.deepEqual(arenaView(264,360),{width:264,height:360,left:0,top:0});
  for(const mode of controlStyles)for(const [w,h] of frames[mode]){
    const {width,height,left,top}=arenaView(w,h);
    const right=width-left-W*24,bottom=height-top-H*24;
    assert.ok([left,top,right,bottom].every(v=>Number.isInteger(v)&&v>=0));
    assert.ok(Math.abs(left-right)<=1&&Math.abs(top-bottom)<=1);
    assert.ok(width===264||height===360);
    const scale=Math.min(w/width,h/height);
    assert.ok(Math.min(w/264,h/360)-scale<.005);
  }
});

test('all eight perimeter lights stay fully visible in both skins, even during control changes',()=>{
  const game=new LiveFuse();
  game.plant();
  const before=JSON.stringify(game);
  for(const factory of [false,true])for(const mode of controlStyles)for(const [w,h] of frames[mode]){
    const view=arenaView(w,h);
    let x=0,y=0;
    const stack=[],lamps=[];
    const layer={
      canvas:{width:264,height:360},
      save(){},restore(){},translate(){},rotate(){},scale(){},fillRect(){},
      drawImage(sheet,sx,sy,sw,sh,dx,dy){
        if(sx===4*24&&sy===24)lamps.push([dx,dy]); // tile 12, lantern or light strip
      }
    };
    let copies=0;
    const ctx={
      save(){stack.push([x,y])},restore(){[x,y]=stack.pop()},
      translate(dx,dy){x+=dx;y+=dy},fillRect(){},
      drawImage(sheet,...args){
        if(sheet===layer.canvas){
          assert.deepEqual(args,[view.left,view.top]);
          copies++;
        }else{
          const [sx,sy,sw,sh,dx,dy,dw,dh]=args;
          assert.ok(dx+dw<=0||dy+dh<=0||dx>=264||dy>=360);
        }
      }
    };
    drawBorder(ctx,{},factory,view);
    drawArena(ctx,layer,{},game,factory,false,view);
    assert.equal(copies,1);
    assert.equal(lamps.length,8);
    for(const [left,top] of lamps){
      assert.ok(left>=0&&top>=0&&left+24<=264&&top+24<=360,mode);
      assert.ok(left+view.left+24<=view.width&&top+view.top+24<=view.height,mode);
    }
    assert.deepEqual([x,y,stack.length],[0,0,0]);
  }
  assert.equal(JSON.stringify(game),before);
});

test('only permanent scenery is cached and every wall joins its neighbours in both themes',()=>{
  for(const factory of [false,true])for(let n=1;n<=12;n++){
    const game=new LiveFuse(n),sheet={},background={};
    const commands=[];
    const ctx={
      save(){},restore(){},translate(){},rotate(){},scale(){},fillRect(){},fillText(){},
      drawImage(source,x,y,w,h,dx,dy){
        if(source===background){commands.push('cached');return}
        assert.equal(source,sheet);
        commands.push([y/24*8+x/24,dx,dy]);
      }
    };
    drawScenery(ctx,sheet,game,factory);
    const original=commands.splice(0);
    const walls=original.filter(([id])=>id>=48&&id<112);
    assert.equal(walls.length,game.tiles.filter(t=>t==='#').length);
    for(const [id,x,y] of walls){
      const i=y/24*W+x/24;
      assert.equal(game.tiles[i],'#');
      for(const [bit,d] of [[1,-W],[2,1],[4,W],[8,-1]]){
        assert.equal(Boolean(id&bit),game.tiles[i+d]==='#'||game.tiles[i+d]===undefined);
      }
    }
    const crate=game.tiles.indexOf('c');
    game.blast([{place:crate+1,radius:1}]);
    assert.notEqual(game.tiles[crate],'c');
    drawScenery(ctx,sheet,game,factory);
    assert.deepEqual(commands.splice(0),original);
    drawMine(ctx,sheet,game,factory,true,background);
    assert.equal(commands.shift(),'cached');
    assert.ok(commands.every(([id])=>id<48));
    assert.ok(!commands.some(([id,x,y])=>id===15&&x===crate%W*24&&y===Math.floor(crate/W)*24));
  }
});

test('cart follows the actual shove in lockstep across both rail axes',()=>{
  for(const level of [1,4,7,10]){
    for(const vertical of [false,true]){
      const game=new LiveFuse(level),visuals=new Motion();
      game.enemies=[];
      const k=vertical?9:5;
      const dir=game.track[k+1]-game.track[k];
      game.cart=game.track[k];
      game.player.place=game.track[k-1];
      visuals.observe(game);
      assert.equal(visuals.roll,null);
      for(let tick=0;tick<=9;tick++){
        game.step(tick?0:dir);
        const snapshot=JSON.stringify(game);
        visuals.observe(game);
        for(const subframe of [0,.5,.95]){
          const actor=actorPose(game.player,true,subframe);
          const cart=cartPose(game.cart,visuals.roll,game.ticks+subframe);
          assert.equal(cart.x-actor.x,vertical?0:24*dir);
          assert.equal(cart.y-actor.y,vertical?24*dir/W:0);
          assert.ok(Number.isInteger(cart.x)&&Number.isInteger(cart.y));
        }
        assert.equal(JSON.stringify(game),snapshot);
      }
      assert.equal(visuals.roll,null);
      assert.equal(game.cartFuse,230);
    }
  }
});

test('motion history expires on the game clock and never enters a checkpoint',()=>{
  const game=new LiveFuse(),motion=new Motion();
  game.enemies=[];
  motion.observe(game);
  game.plant();
  for(let n=0;n<115;n++){
    game.step(n<18?-1:0);
    motion.observe(game);
    game.events.length=0;
  }
  assert.ok(motion.bursts.some(p=>p.material==='r'));
  const burst=JSON.stringify(motion.bursts);
  const snapshot=save(game).state;
  motion.observe(game);
  assert.equal(JSON.stringify(motion.bursts),burst);
  assert.deepEqual(save(game).state,snapshot);
  assert.ok(!('bursts' in snapshot)&&!('roll' in snapshot));
  run(game,19);
  motion.observe(game);
  assert.equal(motion.bursts.length,0);
  game.player.place=game.tiles.indexOf('g')-1;
  game.player.wait=0;game.step(1);motion.observe(game);
  assert.ok(motion.bursts.some(p=>p.material==='g'));
  game.nextLevel();
  motion.observe(game);
  assert.equal(motion.bursts.length,0);
  assert.equal(motion.roll,null);
});

test('directional sprites, effects and reduced motion render deterministically in both skins',()=>{
  for(const theme of ['mine','factory']){
    const sheet=read('assets/livefuse/'+theme+'.png');
    const width=sheet.readUInt32BE(16),height=sheet.readUInt32BE(20);
    const game=new LiveFuse(4),motion=new Motion();
    const commands=[];
    const ctx={
      save(){},restore(){},translate(){},rotate(){},scale(){},fillText(){},
      fillRect(...args){commands.push(['rect',...args])},
      drawImage(source,x,y,w,h,...dest){
        assert.ok(x>=0&&y>=0&&x+w<=width&&y+h<=height&&dest.every(Number.isFinite));
        commands.push([y/24*8+x/24,...dest]);
      }
    };
    const render=still=>{
      drawMine(ctx,sheet,game,theme==='factory',still,null,motion);
      return commands.splice(0);
    };
    game.ticks=35;motion.observe(game);
    for(const [dir,pose] of [[-W,123],[W,120],[-1,30],[1,30]]){
      game.player.dir=dir;
      assert.ok(render(true).some(([id])=>id===pose));
    }
    const before=JSON.stringify(game);
    const scene=render(false),quiet=render(true);
    assert.deepEqual(render(false),scene);
    assert.equal(JSON.stringify(game),before);
    for(let i=0;i<36;i++){
      game.ticks++;
      assert.deepEqual(render(true),quiet);
      render(false);
    }
    assert.notDeepEqual(render(false),scene);
  }
});

test('D-pad has four continuous sectors, a neutral centre and a release margin',()=>{
  const rect={left:20,top:50,width:120,height:120};
  assert.equal(padDirection(80,110,rect,1),0);
  assert.equal(padDirection(78,60,rect),-W);
  assert.equal(padDirection(80,169,rect),W);
  assert.equal(padDirection(135,108,rect),1);
  assert.equal(padDirection(16,123,rect),-1);
  assert.equal(padDirection(30,65,rect),-1);
  assert.equal(padDirection(30,65,rect,-W),-W);
  assert.equal(padDirection(35,51,rect,-1),-W);
  assert.equal(padDirection(80,182,rect,W),0);
  assert.equal(padDirection(10,10,{width:0,height:0}),0);
});

test('a thumb can stop, reverse and turn without converting a drag into a charge',()=>{
  const s=new TouchSteering();
  s.down(1,80,40,0);
  assert.equal(s.move(1,91,40),1);
  s.move(1,91,52);
  assert.equal(s.direction,1);
  assert.equal(s.move(1,91,57),W);
  assert.equal(s.move(1,82,41),0);
  assert.equal(s.direction,0);
  assert.equal(s.move(1,68,40),-1);
  assert.equal(s.up(1,80,40,180),false);
  assert.equal(s.direction,0);
});

test('cancelling a second finger leaves steering intact and can never plant',()=>{
  const s=new TouchSteering();
  assert.ok(s.down(2,1,1,0));s.move(2,35,3);
  assert.ok(s.down(3,80,10,30));
  assert.equal(s.down(4,51,2,35),false);
  s.cancel(3);
  assert.equal(s.direction,1);
  assert.equal(s.up(3,80,10,80),false);
  assert.ok(s.down(5,90,90,85));
  assert.equal(s.up(5,90,90,116),true);
  assert.equal(s.direction,1);
  s.cancel(2);
  assert.equal(s.direction,0);
  assert.equal(s.pointers.size,0);
});

test('both title translations and meter layouts fit the pixel grid for every capacity',()=>{
  const titles=new Set();
  for(const factory of [false,true])for(const english of [false,true]){
    const ops=[];
    const canvas={width:116,height:23,getContext:()=>ctx};
    const ctx={clearRect(){},fillRect(x,y,w,h){
      assert.ok(x>=0&&y>=0&&x+w<=canvas.width&&y+h<=canvas.height);
      ops.push([x,y,w,h,this.fillStyle]);
    }};
    drawTitle(canvas,factory,english);
    titles.add(JSON.stringify(ops));
    for(const inline of [false,true])for(const capacity of [2,3,4]){
      for(let n=0;n<=capacity;n++){
        const sprites=[];
        drawPower(canvas,{},(_,sheet,id,x,y,size)=>{
          assert.ok(x>=0&&y>=0&&x+size<=canvas.width&&y+size<=canvas.height);
          sprites.push(id);
        },{capacity,bombs:Array(n),radius:5},inline,factory);
        assert.deepEqual(sprites,[22,37]);
      }
    }
  }
  assert.equal(titles.size,4);
});

test('each arena needs demolition, with a second sealed objective after the first guardian',()=>{
  for(let n=1;n<=144;n++){
    const g=new LiveFuse(n);
    assert.equal(g.enemies.length,n===1?2:3+Math.min(3,Math.floor((n-1)/4)));
    assert.ok(g.enemies.every(e=>g.free(e.place)&&!g.track.includes(e.place)));
    assert.ok(g.clock>=HZ*(n%4===0?105:75));
    // Ignore the movable cart. Only a real barrier should prevent a walk-in win.
    g.cart=-1;
    const reachable=()=>{
      const seen=new Set([g.home]);
      for(const i of seen)for(const d of directions)if(g.free(i+d))seen.add(i+d);
      return [...seen].filter(i=>g.tiles[i]==='g').length;
    };
    assert.equal(reachable(),n<=4?4:3,n);
    g.tiles=g.tiles.map(c=>c==='c'?'.':c);
    assert.equal(reachable(),5,n);
  }
});

test('damage follows the moving bodies, not the tile that was just reserved',()=>{
  for(const d of [1,-1,W,-W]){
    const g=new LiveFuse();
    g.player.shield=0;
    g.tiles[g.home+d]='.';
    const enemy=g.enemies[0];
    g.enemies=[enemy];
    Object.assign(enemy,{place:g.home+d,dir:-d,wait:70});
    g.step(d);
    assert.equal(g.player.place,enemy.place);
    assert.equal(g.lives,3);
    run(g,4);
    assert.equal(g.lives,2);
  }
  const g=new LiveFuse();
  g.player.shield=0;
  g.enemies=[Object.assign(g.enemies[0],{place:g.home+1,dir:-1,wait:0})];
  g.step();
  assert.equal(g.enemies[0].place,g.home);
  assert.equal(g.lives,3);
  g.step(1); // The two centres cross even though their destinations differ.
  run(g,3);
  assert.equal(g.lives,2);
});

test('a late hit leaves time to escape and enemies clear the protected start',()=>{
  const g=new LiveFuse(3);
  const hunter=Object.assign(g.enemies[0],{place:g.home,wait:15});
  g.enemies=[hunter];
  g.clock=2;
  g.player.shield=0;
  g.step();
  assert.equal(g.lives,2);
  assert.equal(g.clock,8*HZ);
  run(g,149);
  assert.equal(g.lives,2);
  const range=Math.abs(hunter.place%W-g.home%W)+Math.abs(Math.floor(hunter.place/W)-Math.floor(g.home/W));
  assert.ok(range>=3);
  assert.ok(save(g));
  g.clock=1;
  g.step();
  assert.equal(g.lives,1);
  assert.equal(g.clock,45*HZ);
});

test('a guardian navigates a detour and respects newly blocked passages',()=>{
  const g=new LiveFuse(4);
  const boss=g.enemies.find(e=>e.kind==='boss');
  g.enemies=[boss];
  g.player.shield=0;
  // A U-shaped passage initially leads away from the target.
  g.cart=-1;
  g.tiles.fill('#');
  const path=[0,-1,W-1,2*W-1,2*W,2*W+1,2*W+2,W+2,2].map(n=>g.home+n);
  for(const i of path)g.tiles[i]='.';
  Object.assign(boss,{place:path.at(-1),wait:0});
  g.step();
  assert.equal(boss.place,path.at(-2));
  g.bombs=[{place:path.at(-3),fuse:115,radius:2}];
  run(g,boss.wait+1);
  assert.equal(boss.place,path.at(-1));
  g.bombs=[];
  g.tiles[boss.place+1]='.'; // Dead end directly ahead, usable route behind.
  boss.dir=1;
  run(g,boss.wait+1);
  assert.equal(boss.place,path.at(-2));
});

test('beating a guardian restores one missing life exactly once across a save boundary',()=>{
  for(const level of [3,4,8])for(const lives of [1,2,3]){
    const g=new LiveFuse(level);
    g.lives=lives;
    g.enemies=[];
    g.tiles=g.tiles.map(tile=>tile==='g'?'.':tile);
    g.gems=5;
    g.step();
    assert.equal(g.phase,'won');
    const resumed=restoreEngine(new LiveFuse(),save(g));
    advanceBoundary(resumed);
    g.nextLevel();
    assert.equal(g.lives,level%4===0?Math.min(lives+1,3):lives);
    assert.deepEqual(save(resumed).state,save(g).state);
    const again=restoreEngine(new LiveFuse(),save(resumed));
    advanceBoundary(again);
    assert.equal(again.lives,g.lives);
  }
});

test('later circuits move exposed objectives without disturbing the rail or sealed rooms',()=>{
  for(let n=37;n<=108;n++){
    const g=new LiveFuse(n);
    const previous=new LiveFuse(n-36);
    assert.notDeepEqual(g.tiles,previous.tiles);
    assert.ok(g.track.every(i=>g.tiles[i]==='.'));
    assert.equal(g.tiles.filter(c=>c==='g').length,5);
    assert.ok(save(g));
    if(g.guardian){
      assert.notEqual(g.guardian,previous.guardian);
      assert.equal(g.mission,null);
    }else{
      assert.equal(g.mission.points,1250);
      assert.equal(g.progress,0);
    }
  }
});

test('each optional objective responds to its own actions, with no duplicate credit',()=>{
  assert.equal(new LiveFuse().mission,null);
  const cart=new LiveFuse(2);
  run(cart,28,1);
  assert.equal(cart.progress,1);
  assert.equal(cart.mission.kind,'cart');
  const crates=new LiveFuse(3);
  const c=crates.tiles.indexOf('c');
  crates.blast([{place:c-1,radius:1},{place:c+1,radius:1}]);
  assert.equal(crates.progress,1);
  const chain=new LiveFuse(5);
  chain.blast([{place:chain.home,radius:0},{place:chain.home-1,radius:0}]);
  assert.equal(chain.progress,0);
  chain.blast([{place:chain.tiles.indexOf('o'),radius:1}]);
  assert.equal(chain.progress,1);
  const combo=new LiveFuse(6);
  combo.reward(20);combo.reward(20);combo.reward(20);
  combo.enemies=[];
  run(combo,181);
  assert.equal(combo.combo,1);
  assert.equal(combo.progress,3);
  const defeat=new LiveFuse(7);
  defeat.blast([{place:defeat.enemies[0].place,radius:1}]);
  defeat.step();
  assert.equal(defeat.progress,1);
});

test('a completed side goal pays once on victory, missing it never blocks advancement',()=>{
  for(const earned of [true,false]){
    const g=new LiveFuse(2);
    if(earned)run(g,10,1);
    assert.equal(g.bonusWon,0);
    const restored=restoreEngine(new LiveFuse(),save(g));
    restored.tiles=restored.tiles.map(c=>c==='g'?'.':c);
    restored.gems=5;
    restored.step();
    assert.equal(restored.phase,'won');
    assert.equal(restored.score,g.score+Math.ceil(restored.clock/HZ)*10+(earned?500:0));
    const next=restoreEngine(new LiveFuse(),save(restored));
    next.step();
    advanceBoundary(next);
    assert.equal(next.score,restored.score);
    assert.equal(next.level,3);
    assert.equal(next.progress,0);
    next.progress=next.mission.target+1;
    assert.equal(save(next),null);
  }
});

test('a saved pre-challenge board keeps the old rules until its next boundary',()=>{
  const g=new LiveFuse(8,true);
  delete g.progress;
  const r=restoreEngine(new LiveFuse(),save(g));
  assert.equal(r.guardian,'hunter');
  assert.equal(r.progress,-1);
  assert.deepEqual(r.tiles,g.tiles);
  assert.notDeepEqual(r.tiles,new LiveFuse(8).tiles);
  const again=restoreEngine(new LiveFuse(),save(r));
  again.nextLevel();
  assert.deepEqual(again.tiles,new LiveFuse(9).tiles);
  assert.equal(again.progress,0);
  assert.ok(again.mission);
});

test('an ambusher cuts ahead of a moving player on an open route',()=>{
  for(const level of [4,8]){
    const g=new LiveFuse(level);
    const boss=g.enemies.find(e=>e.kind==='boss');
    g.enemies=[boss];g.cart=-1;
    for(let i=1;i<=5;i++)for(let j=1;j<=6;j++)g.tiles[i*W+j]='.';
    Object.assign(g.player,{place:4*W+2,dir:1,wait:6,shield:0});
    Object.assign(boss,{place:W+3,wait:0});
    g.step();
    assert.equal(boss.dir,level===4?W:1);
  }
});

test('a rush warns, survives a checkpoint, stays straight and stops at new obstacles',()=>{
  const g=new LiveFuse(12);
  const boss=g.enemies.find(e=>e.kind==='boss');
  g.enemies=[boss];g.cart=-1;
  g.player.shield=0;
  Object.assign(boss,{place:g.home+3,wait:0});
  g.step();
  assert.equal(boss.charge,3);
  assert.equal(boss.wait,42);
  const blocked=restoreEngine(new LiveFuse(),save(g));
  blocked.bombs=[{place:g.home+2,radius:2,fuse:115}];
  run(blocked,43);
  assert.equal(blocked.enemies[0].place,g.home+3);
  assert.equal(blocked.enemies[0].charge,undefined);
  run(g,42,-1);
  assert.equal(boss.place,g.home+3);
  run(g,21);
  assert.equal(boss.place,g.home);
  assert.equal(boss.charge,undefined);
  assert.equal(boss.wait,45);
  boss.charge=4;
  assert.equal(save(g),null);
});
