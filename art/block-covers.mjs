// Run from the project root. No canvas library is shipped to the browser.
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {blockThemes} from '../dist/blocks-scenes.mjs';
import {tilesFor,CELL} from '../dist/blocks-art.mjs';
import {BlocksGame,SHAPES,COLS,ROWS} from '../dist/blocks-engine.mjs';
import {createRenderer} from '../dist/blocks-render.mjs';
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');
globalThis.document={createElement:()=>createCanvas(1,1)};
const save=(name,canvas)=>writeFileSync('dist/assets/home/'+name+'.webp',canvas.toBuffer('image/webp',97));
for(const theme of blockThemes){
  const brass=theme.id==='brass-lift';
  const base=brass?theme.id:'blocks';
  const scene=await loadImage('dist/assets/'+theme.id+'.png');
  const tiles=tilesFor(brass);
  const field=createCanvas(COLS*CELL,ROWS*CELL),next=createCanvas(64,45);
  next.setAttribute=()=>{};
  const game=new BlocksGame(()=>.999);
  const view=createRenderer(field,next,theme);
  game.active={type:'arco',x:4,y:3,matrix:SHAPES.arco};
  const ids=[brass?'arco':'coppia',brass?'coppia':'arco','angolo','trave','scala','quadro'];
  const rows=['0.........','000.....11','44.....211','4433...222','5335..4333','5555.44411','0222.00441','0033.00011'];
  rows.forEach((s,j)=>[...s].forEach((a,i)=>{if(a!=='.')game.board[ROWS-rows.length+j][i]=ids[+a]}));
  view.draw(game,'playing',0,null);
  const card=createCanvas(scene.width*2,scene.height*2),ctx=card.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(scene,0,0,card.width,card.height);
  ctx.drawImage(field,24,68,field.width*2,field.height*2);
  ctx.drawImage(next,149,9,50,35);
  ctx.fillStyle='#fffee9';ctx.font='bold 17px monospace';ctx.textAlign='center';
  ctx.fillText('012480',96,42);ctx.fillText('036200',252,42);
  ctx.fillText('04',84,644);ctx.fillText('36',308,644);
  for(let i=0;i<10;i++){
    ctx.fillStyle=i<6?theme.light:'#514768';
    ctx.fillRect(116+i*10,630,7,14);
  }
  save(theme.id+'-preview',card);

  const icon=createCanvas(160,160),ic=icon.getContext('2d');
  ic.imageSmoothingEnabled=false;
  for(const [x,y,i] of [[0,0,0],[2,0,1],[0,1,2],[1,1,3],[2,1,4]])ic.drawImage(tiles[i],5+x*50,30+y*50,50,50);
  save(base+'-icon',icon);
  for(const wide of [false,true]){
    const cover=createCanvas(wide?720:512,320),c=cover.getContext('2d');
    c.imageSmoothingEnabled=false;
    const w=cover.width;
    // The full-width panorama comes from the approved artwork.
    const art=await loadImage('art/'+theme.id+'.png');
    c.drawImage(art,0,brass?132:166,216,wide?96:135,0,0,w,320);
    c.fillStyle='#05092740';c.fillRect(0,0,w,320);
    const x=wide?370:117;
    for(const [i,j,k] of [[0,1,0],[0,2,0],[1,2,0],[2,2,3],[2,1,3],[3,1,3],[3,2,4],[4,2,4],[4,1,4]]){
      c.drawImage(tiles[k],x+i*54,123+j*54,54,54);
    }
    for(const [i,j] of [[0,0],[0,1],[1,1],[2,1],[2,0]])c.drawImage(tiles[brass?1:2],x+54+i*54,27+j*54,54,54);
    save(base+(wide?'-wide':''),cover);
  }
}
