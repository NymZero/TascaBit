// Use the same board, themed launcher and sprites as the live game.
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {bubbleThemes} from '../dist/bubble-themes.mjs';
import {BubbleGame,W} from '../dist/bubble-engine.mjs';
import {createRenderer} from '../dist/bubble-render.mjs';
const {createCanvas,loadImage,GlobalFonts}=createRequire(import.meta.url)('@napi-rs/canvas');
GlobalFonts.registerFromPath('dist/assets/bubble/pocket-bits.ttf','Bits');
globalThis.document={createElement:()=>createCanvas(1,1)};
const save=(name,canvas)=>writeFileSync('dist/assets/home/'+name+'.webp',canvas.toBuffer('image/webp',97));
const atlas=await loadImage('dist/assets/bubble/worlds.webp');
for(const theme of bubbleThemes){
  const fair=theme.id==='moon-fair',base=fair?theme.id:'bubble';
  const screen=createCanvas(W,660),view=createRenderer(screen.getContext('2d'),theme,atlas);
  let seed=97;
  const game=new BubbleGame(undefined,()=>((seed=seed*16807%2147483647)/2147483647));
  game.level=7;game.beginLevel();game.current=0;game.next=3;
  game.height=screen.height; // Keep the original crop for the non-playable cover.
  for(const [key,b] of game.grid)if(b.r>4+Math.floor(Math.abs(b.c-4.5)/2))game.grid.delete(key);
  const a=-1.05;
  view.draw(game,'playing',.7,a,game.trace(a),[]);
  save(theme.id+'-preview',screen);
  if(process.argv[2])writeFileSync(process.argv[2]+'/'+theme.id+'.png',view.title.toBuffer('image/png'));
  const {helpers,balls,landscape}=view.art;
  const card=createCanvas(512,320),c=card.getContext('2d');
  c.imageSmoothingEnabled=false;
  c.drawImage(landscape(640,1),0,126,200,125,0,0,512,320);
  for(const [x,y,t] of [[5,66,2],[60,8,1],[142,6,0],[219,40,4],[296,8,3],[378,6,1],[433,65,2]]){
    c.drawImage(balls[t],x,y,84,84);
  }
  c.drawImage(helpers[0][0],150,98,204,210);
  save(base,card);
  const icon=createCanvas(160,160),ic=icon.getContext('2d');
  ic.imageSmoothingEnabled=false;
  ic.drawImage(helpers[0][0],-2,1,152,156);
  ic.drawImage(balls[fair?4:0],98,78,62,62);
  save(base+'-icon',icon);
}
