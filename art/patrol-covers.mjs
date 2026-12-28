// Run from the project root. All assets use the same sprites as the live game.
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {patrolThemes} from '../dist/patrol-themes.mjs';
import {PatrolGame,W,H} from '../dist/patrol-engine.mjs';
import {createRenderer} from '../dist/patrol-render.mjs';
const {createCanvas,GlobalFonts}=createRequire(import.meta.url)('@napi-rs/canvas');
GlobalFonts.registerFromPath('dist/assets/bubble/pocket-bits.ttf','Bits');
globalThis.document={createElement:()=>createCanvas(1,1)};
const save=(name,canvas)=>writeFileSync('dist/assets/home/'+name+'.webp',canvas.toBuffer('image/webp',98));
for(const theme of patrolThemes){
  const water=theme.id==='sonar-squad';
  const base=water?theme.id:'patrol';
  const canvas=createCanvas(W,H),view=createRenderer(canvas,theme);
  const game=new PatrolGame(()=>.5);
  game.start();
  game.ufo={x:296,y:48};game.time=3;game.invulnerable=0;
  game.shots=[{x:200,y:354},{x:200,y:480}];
  game.bombs=[{x:120,y:317},{x:315,y:398}];
  view.draw(game,'playing',0);
  save(theme.id+'-preview',canvas);
  if(process.argv[2]){
    view.draw(game,'ready',1.8);
    writeFileSync(process.argv[2]+'/'+theme.id+'.png',canvas.toBuffer('image/png'));
  }
  const {art}=view;
  const cover=createCanvas(720,320),c=cover.getContext('2d');
  c.imageSmoothingEnabled=false;
  c.drawImage(art.sky,0,water?151:184,200,89,0,0,720,320);
  function stamp(image,x,y,size){
    const w=image.width*size,h=image.height*size;
    c.drawImage(image,x-Math.floor(w/2),y-Math.floor(h/2),w,h);
  }
  stamp(art.pilot,500,224,11);
  stamp(art.ranks[0][0],353,76,7);
  stamp(art.ranks[1][0],500,54,6);
  stamp(art.ranks[2][1],643,76,7);
  stamp(art.drops[0],380,152,5);
  stamp(art.drops[1],611,166,5);
  c.fillStyle='#fffdba';c.fillRect(497,105,6,32);
  save(base,cover);
  const icon=createCanvas(160,160),ic=icon.getContext('2d');
  ic.imageSmoothingEnabled=false;
  ic.drawImage(art.pilot,3,22,153,117);
  save(base+'-icon',icon);
}
