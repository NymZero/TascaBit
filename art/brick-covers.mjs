// Rebuild the picker and covers with the actual game sprites, from the project root.
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {brickThemes} from '../dist/brick-themes.mjs';
import {BricksGame} from '../dist/bricks-engine.mjs';
import {createRenderer} from '../dist/bricks-render.mjs';
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');
globalThis.document={createElement:()=>createCanvas(1,1)};
const atlas=await loadImage('dist/assets/brick-worlds.webp');
for(const theme of brickThemes){
  const game=new BricksGame(704);
  game.launch();
  game.ball.x=195;game.ball.y=361;
  game.capsules.push({kind:'M',x:105,y:254});
  const field=createCanvas(432,720),ctx=field.getContext('2d');
  ctx.translate(16,16);
  const view=createRenderer(ctx,theme,atlas);
  view.draw(game,'playing',0,[],new Map());
  const write=(file,cv)=>writeFileSync('dist/assets/home/'+file+'.webp',cv.toBuffer('image/webp',95));
  write(theme.id+'-preview',field);
  const base=theme.id==='pagoda-splash'?'pagoda-splash':'bricks';
  const cover=createCanvas(512,320),c=cover.getContext('2d');
  c.imageSmoothingEnabled=false;
  c.drawImage(field,16,203,400,250,0,0,512,320);
  c.drawImage(view.art.paddle(100,false),172,252,168,47);
  write(base,cover);
  const icon=createCanvas(160,160),ic=icon.getContext('2d');
  ic.imageSmoothingEnabled=false;
  ic.drawImage(view.art.paddle(100,false),5,91,150,42);
  ic.drawImage(view.art.ball,67,54,27,27);
  for(let i=0;i<3;i++)ic.drawImage(view.art.tiles[i],9+48*i,19,44,22);
  write(base+'-icon',icon);
}
