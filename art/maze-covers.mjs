import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {mazeThemes} from '../dist/maze-themes.mjs';
import {MazeGame} from '../dist/maze-engine.mjs';
import {createMazeRenderer} from '../dist/maze-render.mjs';
const {createCanvas,GlobalFonts}=createRequire(import.meta.url)('@napi-rs/canvas');
GlobalFonts.registerFromPath('dist/assets/bubble/pocket-bits.ttf','Bits');
globalThis.document={createElement:()=>createCanvas(1,1)};
const save=(name,canvas)=>writeFileSync('dist/assets/home/'+name+'.webp',canvas.toBuffer('image/webp',98));
for(const theme of mazeThemes){
  const base=theme.id==='astro-swerve'?'maze':theme.id;
  const game=new MazeGame(),{draw,art}=createMazeRenderer(theme);
  game.phase='playing';game.score=1280;
  game.items.delete('9,14');
  for(const g of game.guards)g.mode='normal';
  const screen=draw(game,7300);
  save(theme.id+'-preview',screen);
  const card=createCanvas(512,320),c=card.getContext('2d');
  c.imageSmoothingEnabled=false;
  c.drawImage(screen,66,182,256,160,0,0,512,320);
  c.fillStyle=theme.ink+'70';c.fillRect(0,0,512,320);
  art.hero(c,235,160,13);
  if(theme.id==='goblin-juke') art.bonus(c,417,158,8);
  else art.power(c,417,158,2);
  save(base,card);
  const icon=createCanvas(160,160);
  art.hero(icon.getContext('2d'),80,80,theme.id==='goblin-juke'?8:7);
  save(base+'-icon',icon);
}
