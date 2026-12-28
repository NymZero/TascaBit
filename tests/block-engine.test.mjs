import test from 'node:test';
import assert from 'node:assert/strict';
import {BlocksGame,COLS,ROWS,SHAPES} from '../dist/blocks-engine.mjs';
import {createRenderer} from '../dist/blocks-render.mjs';
import {blockThemes} from '../dist/blocks-scenes.mjs';

test('10 × 18, every shape rotates, fits and drops on both edges',()=>{
  assert.equal(COLS,10);
  assert.equal(ROWS,18);
  for(const [type,matrix] of Object.entries(SHAPES))for(const direction of [1,-1]){
    const game=new BlocksGame();
    game.active={type,matrix,x:3,y:2};
    const count=game.cells().length;
    assert.ok(count>=2 && count<=5);
    while(game.move(direction)){}
    for(let i=0;i<4;i++){
      assert.ok(game.rotate(direction),type);
      assert.equal(game.cells().length,count);
      assert.ok(game.fits());
    }
    const cells=game.cells(game.ghost());
    assert.ok(game.hardDrop());
    for(const {x,y} of cells)assert.equal(game.board[y][x],type);
  }
});

test('each bag contains all shapes and the preview is always the next shape',()=>{
  const game=new BlocksGame();
  for(let n=0;n<10;n++){
    const seen=new Set();
    for(let i=0;i<Object.keys(SHAPES).length;i++){
      seen.add(game.active.type);
      const next=game.queue[0];
      game.spawn();
      assert.equal(game.active.type,next);
    }
    assert.equal(seen.size,Object.keys(SHAPES).length);
  }
});

test('single, double, split and four-row clears preserve the previous level multiplier and the captured board',()=>{
  const ctx={fillRect(){},clearRect(){},save(){},restore(){},fillText(){},drawImage(img,...xy){assert.ok(img);assert.ok(xy.every(Number.isFinite))}};
  const make=()=>({width:64,height:45,getContext:()=>ctx,setAttribute(){}});
  globalThis.document={createElement:make};
  for(const offsets of [[1],[1,3],[1,2,4],[1,2,3,4]]){
    const game=new BlocksGame(()=>.999);
    game.level=2;
    game.lines=18;
    game.rotate();
    const hole=game.cells()[0].x;
    const rows=offsets.map(n=>ROWS-n).reverse();
    for(const y of rows){
      game.board[y].fill('angolo');
      game.board[y][hole]=null;
    }
    game.hardDrop();
    const event=game.drainEvents().find(e=>e.type==='clear');
    assert.deepEqual(event.rows,rows);
    assert.equal(event.before.length,ROWS);
    assert.equal(event.points,[0,100,300,500,800][rows.length]*2);
    assert.equal(game.score,event.points+(ROWS-4)*2);
    assert.equal(game.lines,18+rows.length);
    assert.equal(game.level,rows.length===1?2:3);
    const before=JSON.stringify(game);
    for(const theme of blockThemes){
      const view=createRenderer(make(),make(),theme);
      for(const age of [0,.16,.29,.34,.41,.78,.85])view.draw(game,'playing',age,{...event,age});
    }
    assert.equal(JSON.stringify(game),before);
    const captured=structuredClone(event.before);
    game.hardDrop();
    assert.deepEqual(event.before,captured);
  }
});

test('both themes render the full grid, including the bottom right cell',()=>{
  let endCell=false;
  const ctx={
    fillRect(){},clearRect(){},
    drawImage(img,x,y){if(x===135&&y===255&&img.width===15&&img.height===15)endCell=true}
  };
  const make=()=>({width:150,height:270,getContext:()=>ctx,setAttribute(){}});
  globalThis.document={createElement:make};
  for(const theme of blockThemes){
    const game=new BlocksGame();
    game.board[ROWS-1][COLS-1]='quadro';
    const renderer=createRenderer(make(),make(),theme);
    endCell=false;
    renderer.draw(game,'playing',0,null);
    assert.ok(endCell);
  }
});
