// SPDX-License-Identifier: GPL-3.0-or-later
// Run from the project root with the same Canvas dependency as the game artwork.
import {readFileSync,writeFileSync} from 'node:fs';
import {loadImage,pixels,seed} from './riviera/pixels.mjs';
import {riviera} from '../dist/racing-themes.mjs';

const width=1280,height=640;
const {image,g,rect}=pixels(width,height);
const games=['livefuse','racing','patrol','maze','pinball','blocks','bricks','bubble','caterpillar'];
const tileSize=116,spacing=128;

// Extend the night sky above the README banner. Rasterise at a whole multiple
// of the SVG's pixel grid before fitting it to the full width.
rect('100d2e',0,0,width,height);
rect('0e101c',0,0,width,58);
const random=seed(1987);
for(let i=0;i<32;i++){
  const tint=['322c5c','40346a','594779'][Math.floor(random()*3)];
  rect(tint,random()*(width-4),random()*54,4,4);
}
const svg=readFileSync('docs/images/tascabit.svg','utf8')
  .replace('width="1120" height="232"','width="2240" height="464"');
g.drawImage(await loadImage(Buffer.from(svg)),0,58,width,265);

// Pocket Bits has no full stop. Draw the two dots on the same pixel grid.
g.font='30px Bits';
g.fillStyle='#eee6ff';
const phrases=['NINE GAMES','ONE ARCADE IN YOUR POCKET'];
const advances=phrases.map(s=>Math.round(g.measureText(s).width)+8);
let left=Math.round((width-advances[0]-22-advances[1])/2);
for(const [i,s] of phrases.entries()){
  g.fillText(s,left,391);
  left+=advances[i];
  g.fillRect(left-6,386,6,6);
  left+=22;
}

function tile(x,y){
  function layer(color,inset,offset){
    const side=tileSize-2*inset;
    for(const [a,b] of [[16,0],[8,8],[0,16]]){
      rect(color,x+a+inset,y+b+inset+offset,side-2*a,side-2*b);
    }
  }
  layer('080620',0,6);
  layer('393160',0,0);
  layer('201b43',4,0);
}

// Match the home screen order. Use the miner and the car directly from
// their sprite sheets so every tile has the same background.
for(const [i,game] of games.entries()){
  const x=width/2+(i-(games.length-1)/2)*spacing,y=508;
  tile(x-tileSize/2,y-tileSize/2);
  if(game==='livefuse'){
    const mine=await loadImage('dist/assets/livefuse/mine.png');
    g.drawImage(mine,144,72,24,24,x-48,y-48,96,96);
  }else if(game==='racing'){
    const atlas=await loadImage('dist/'+riviera.files.atlas);
    riviera.art(g,{atlas}).car(x,y+29,2,false,.4);
  }else{
    const icon=await loadImage('dist/assets/home/'+game+'-icon.webp');
    g.drawImage(icon,x-48,y-48,96,96);
  }
}
writeFileSync('docs/images/social-preview.png',image.toBuffer('image/png'));
