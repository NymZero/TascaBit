// SPDX-License-Identifier: GPL-3.0-or-later
import {actorPose,cartPose,drawBursts} from './livefuse-motion.mjs';
import {W,H} from './livefuse-engine.mjs';
const T=24;
const mapWidth=W*T,mapHeight=H*T;

// Fit the whole map, including the outer row of lamps and both side walls.
// Only the surrounding scenery changes when the controls or Safari bars move.
export function arenaView(width,height){
  if(!(width>0&&height>0))return null;
  const scale=Math.min(width/mapWidth,height/mapHeight);
  // Limit the backing store during transient, very narrow resize events.
  const w=Math.min(2*mapWidth,Math.round(width/scale));
  const h=Math.min(2*mapHeight,Math.round(height/scale));
  return {width:w,height:h,left:Math.floor((w-mapWidth)/2),top:Math.floor((h-mapHeight)/2)};
}

// The extension uses plain rock or continuous pipe tiles. Keep illuminated
// landmarks on the complete, unscaled 11 x 15 grid inside this border.
const rock=[4,5,7,10];
// Continue the coloured elbows through any extra space around the grid.
const roofPorts=[1,2,5,7],sidePorts=[4,8,11,12];
function pipeColor(side,pos,far){
  return (pos<(side?9:5))!==far;
}
function extension(side,pos,far,depth){
  if((side?sidePorts:roofPorts).includes(pos)){
    const violet=pipeColor(side,pos,far);
    return side?(violet?114:10):(violet?9:115);
  }
  return [4,5,7][(pos+depth/T)%3];
}
export function drawBorder(ctx,sheet,factory,view){
  const {width,height,left,top}=view;
  ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#150e24';
  ctx.fillRect(0,0,width,height);
  ctx.save();
  ctx.translate(left,top);
  const bottom=height-mapHeight-top,right=width-mapWidth-left;
  ctx.globalAlpha=.55;
  for(let i=0;i<bottom;i+=T){
    for(let x=0;x<W;x++){
      const stone=rock[(x+i/T)%rock.length];
      stamp(ctx,sheet,factory?extension(false,x,false,i):stone,x*T,-T-i);
      stamp(ctx,sheet,factory?extension(false,x,true,i):stone,x*T,mapHeight+i);
    }
  }
  for(let i=0;i<right;i+=T){
    for(let y=0;y<H;y++){
      const stone=rock[(y+i/T)%rock.length];
      stamp(ctx,sheet,factory?extension(true,y,false,i):stone,-T-i,y*T);
      stamp(ctx,sheet,factory?extension(true,y,true,i):stone,mapWidth+i,y*T);
    }
  }
  ctx.restore();
}

// Keep sprite sampling independent of the margins, including when a device
// changes its viewport mid-frame. Blit at 1:1, leaving the static border intact.
export function drawArena(ctx,layer,sheet,game,factory,still,view,background=null,motion=null,subframe=0){
  drawMine(layer,sheet,game,factory,still,background,motion,subframe);
  ctx.drawImage(layer.canvas,view.left,view.top);
}

export function stamp(ctx,sheet,i,x,y,w=T){
  ctx.drawImage(sheet,(i%8)*T,Math.floor(i/8)*T,T,T,Math.round(x),Math.round(y),w,w);
}
const icons={c:15,r:16,h:17,o:18,g:19,f:20,a:22,x:21};
const xx=i=>(i%W)*T,yy=i=>Math.floor(i/W)*T;
function oriented(ctx,sheet,i,n,angle,mirror=false){
  ctx.save();ctx.translate(xx(i)+12,yy(i)+12);
  ctx.rotate(angle);if(mirror)ctx.scale(-1,1);
  stamp(ctx,sheet,n,-12,-12);ctx.restore();
}

// Pipe runs turn into the wall at each end. Each edge has its own direction.
function conduit(ctx,sheet,i,x,y){
  const side=!x||x===W-1;
  const pos=side?y:x;
  const ports=side?sidePorts:roofPorts;
  if(pos<ports[0]||pos>ports[3]||(pos>ports[1]&&pos<ports[2]))return;
  const violet=pipeColor(side,pos,side?x!==0:y!==0);
  const start=pos===ports[0]||pos===ports[2];
  if(start||pos===ports[1]||pos===ports[3]){
    const east=side?x!==0:start;
    const south=side?start:y!==0;
    const quarter=south?(east?2:3):(east?1:0);
    oriented(ctx,sheet,i,violet?112:113,quarter*Math.PI/2);
  }else{
    stamp(ctx,sheet,side?(violet?9:115):(violet?114:10),xx(i),yy(i));
  }
}

// The solid walls and their light pools never move during a level. The game
// caches this layer. The artwork generator uses the same path for the covers.
export function drawScenery(ctx,sheet,game,factory){
  ctx.imageSmoothingEnabled=false;
  const {tiles,level}=game;
  const tile=(i,n)=>stamp(ctx,sheet,n,xx(i),yy(i));
  const lamps=[],clusters=[];
  const variant=i=>Math.imul(i+level*37,0x9e3779b1)>>>16;
  for(let i=0;i<tiles.length;i++)tile(i,variant(i)%4);
  for(let i=0;i<tiles.length;i++){
    if(tiles[i]!=='#')continue;
    const x=i%W,y=Math.floor(i/W);
    const side=x===0||x===W-1,edge=side||!y||y===H-1;
    const lamp=edge&&(side?y%6===3:x%5===3);
    const mask=(!y||tiles[i-W]==='#'?1:0)|(x===W-1||tiles[i+1]==='#'?2:0)|
      (y===H-1||tiles[i+W]==='#'?4:0)|(!x||tiles[i-1]==='#'?8:0);
    const hash=variant(i);
    if(!(mask&4)){
      ctx.fillStyle=factory?'#030922a6':'#1408229e';
      ctx.fillRect(xx(i)+1,yy(i)+22,23,5);
      ctx.fillStyle='#0c011744';ctx.fillRect(xx(i)+3,yy(i)+27,20,1);
    }
    if(!(mask&2)){
      ctx.fillStyle='#0c021752';ctx.fillRect(xx(i)+24,yy(i)+4,2,20);
    }
    tile(i,48+mask+16*((hash>>5)%4));
    if(lamp){lamps.push(i);continue}
    if(factory){
      if(side&&(!y||y===H-1))tile(i,44);
      else if(edge)conduit(ctx,sheet,i,x,y);
    }else{
      if(edge){
        if((x===1&&!y)||(x===6&&y===H-1)||(!x&&y===12))tile(i,45);
        if((x===6&&!y)||(x===1&&y===H-1)||(x===W-1&&y===12))tile(i,44);
      }else if(y>1&&y<H-2&&hash%4!==0&&!clusters.some(other=>Math.abs(other%W-x)+Math.abs(Math.floor(other/W)-y)<4)){
        clusters.push(i);
        tile(i,46);
      }
    }
  }
  for(const i of lamps){
    const x=i%W,y=Math.floor(i/W);
    if(!factory){
      if(x===0||x===W-1)oriented(ctx,sheet,i,112,0,x!==0);
      else{
        tile(i,47);
        // Keep the braces confined to the solid rim, even on mirrored levels.
        oriented(ctx,sheet,i-1,112,0);
        oriented(ctx,sheet,i+1,112,0,true);
      }
    }
    const size=factory?62:68;
    const dx=factory?(x===0?6:x===W-1?-6:0):0;
    const dy=factory&&y===H-1?-6:4;
    stamp(ctx,sheet,43,xx(i)+12-size/2+dx,yy(i)+12-size/2+dy,size);
    tile(i,12);
    ctx.save();ctx.globalAlpha=.4;
    stamp(ctx,sheet,43,xx(i)-8+dx,yy(i)-8+dy,40);
    ctx.restore();
  }
}
// The terrain remains cached. Only the small animated details are overlaid.
const fans=[0,W-1,(H-1)*W,W*H-1];
const lights=[3,8,3*W,4*W-1,9*W,10*W-1,(H-1)*W+3,(H-1)*W+8];
const belt=[39,128,40,129,130,131];
const wings=[116,118,119,27,117,27,119,118];
function ambience(ctx,sheet,factory,time){
  if(factory){
    for(const i of fans)stamp(ctx,sheet,132+Math.floor(time/5)%6,xx(i),yy(i));
  }
  ctx.save();
  for(const i of lights){
    const x=xx(i)+12,y=yy(i)+(factory?9:15);
    if(factory){
      const phase=(Math.floor(time/3)+i*13)%48;
      if(phase<12){
        ctx.fillStyle='#b9ffff';
        ctx.fillRect(x-6+phase,y-1,2,3);
      }
    }else{
      // Layer two quiet, asynchronous rhythms so the lamps do not pulse in sync.
      ctx.globalAlpha=.36+.14*Math.sin(time*.12+i)+.1*Math.sin(time*.33+i*7);
      stamp(ctx,sheet,43,x-25,y-25,50);
      ctx.fillStyle='#fffcc3';
      ctx.fillRect(x-2,y-2,4,4);
    }
  }
  ctx.restore();
}

function sparkle(ctx,x,y,r,tint){
  ctx.fillStyle=tint;
  ctx.fillRect(x-r,y,r*2+1,1);ctx.fillRect(x,y-r,1,r*2+1);
  ctx.fillStyle='#ffffe8';ctx.fillRect(x-1,y-1,3,3);
}

function drawFlames(ctx,sheet,flames,factory,animate,time,subframe){
  if(!flames.length)return;
  const burning=new Set(flames.map(f=>f.place));
  ctx.save();
  for(const f of flames){
    const i=f.place,x=xx(i),y=yy(i);
    const h=burning.has(i+1)||burning.has(i-1),v=burning.has(i+W)||burning.has(i-W);
    const age=23-f.ttl+subframe;
    const pattern=animate?Math.floor(age/(factory?2:3)):1;
    const idx=34+(pattern+i)%3;
    // Keep every dangerous cell lit for all 23 ticks. Only the halo recedes.
    const halo=animate?Math.round(34+18*(1-age/23)):40;
    stamp(ctx,sheet,43,x+12-halo/2,y+12-halo/2,halo);
    if(h)stamp(ctx,sheet,idx,x,y);
    if(v)oriented(ctx,sheet,i,idx,Math.PI/2);
    if(h===v){
      const size=animate?Math.round(18+10*(1-age/23)):T;
      stamp(ctx,sheet,37+(animate?Math.floor(age/3)%2:0),x+12-size/2,y+12-size/2,size);
    }
    if(!animate)continue;
    ctx.fillStyle=factory?'#afffff':'#fff79b';
    if(age<4){
      if(h)ctx.fillRect(x,y+11,24,2);
      if(v)ctx.fillRect(x+11,y,2,24);
    }
    for(let j=0;j<3;j++){
      const n=(i*17+j*7+Math.floor(time/(factory?3:6)))%21;
      const rise=(Math.floor(age)+j*8+i)%22;
      const sx=x+1+n,sy=y+22-rise;
      if(factory)ctx.fillRect(sx,sy,1+(j%2),2);
      else ctx.fillRect(sx,sy,2,1+(rise<10?2:0));
    }
  }
  ctx.restore();
}

// Time comes from the fixed game clock. Resizing, pausing and redrawing the
// same state never advance the animation or cause a second impact.
export function drawMine(ctx,sheet,game,factory,still=false,background=null,motion=null,subframe=0){
  ctx.imageSmoothingEnabled=false;
  const {tiles,player,track,ticks}=game;
  const animate=!still&&ticks>0;
  const time=ticks+subframe;
  const flip=track[0]>track[1];
  const up=track.at(-1)<track.at(-2);
  const tile=(i,n,dy=0)=>stamp(ctx,sheet,n,xx(i),yy(i)+dy);
  const turn=(i,n,angle,mirror)=>oriented(ctx,sheet,i,n,angle,mirror);
  if(background)ctx.drawImage(background,0,0);
  else drawScenery(ctx,sheet,game,factory);
  if(animate)ambience(ctx,sheet,factory,time);
  for(let i=0;i<W*H;i++){
    const ch=tiles[i];
    if(ch==='#')continue;
    if(factory&&i>=W+1&&i<=W+3)tile(i,animate?belt[Math.floor(time/4)%belt.length]:39);
    if(icons[ch]!==undefined){
      const floating=animate&&'gfax'.includes(ch);
      const lift=floating?Math.round(1.2*Math.sin(time*.10+i)) - 1:0;
      ctx.fillStyle='#0b021977';
      ctx.fillRect(xx(i)+4,yy(i)+21,16,3);
      tile(i,icons[ch],lift);
      if(floating){
        const glint=(ticks+i*29)%117;
        if(glint<12)sparkle(ctx,xx(i)+15,yy(i)+7+lift,2+Math.floor((6-Math.abs(6-glint))/2),
          factory?'#b9ffcf':'#70ffff');
      }
    }
  }
  for(let k=0;k<track.length;k++){
    const i=track[k];
    if(k===8)turn(i,14,up?0:Math.PI,up?flip:!flip);
    else if(k<8)tile(i,13);
    else turn(i,13,Math.PI/2);
  }
  const roll=motion?.roll;
  const cart=game.cart>=0?cartPose(game.cart,roll,time):null;
  if(cart){
    stamp(ctx,sheet,24+(animate?cart.wheel:0),cart.x-3,cart.y-5,30);
    if(animate&&game.cartFuse){
      const flicker=Math.floor(game.cartFuse/5)%2;
      sparkle(ctx,cart.x+12+flicker,cart.y-3,2+flicker,factory?'#50e7ff':'#ffb320');
    }
  }
  for(const b of game.bombs){
    const phase=animate?Math.floor(b.fuse/(b.fuse<35?3:6))%2:0;
    const x=xx(b.place),y=yy(b.place);
    if(animate){
      const size=32+Math.round(10*(1-b.fuse/115)+4*Math.sin(time*.22));
      stamp(ctx,sheet,43,x+12-size/2,y+9-size/2,size);
    }
    tile(b.place,22+phase);
    if(animate){
      ctx.fillStyle=factory?'#77f9ff':'#ffd631';
      const spark=(115-b.fuse)%9;
      ctx.fillRect(x+18+Math.round(spark*.5),y+5-spark,2,2);
    }
  }
  let playerPose;
  function figure(e,offset){
    const hero=e===player,boss=e.kind==='boss',flying=e.kind==='b';
    const pose=actorPose(e,hero,subframe);
    if(hero)playerPose=pose;
    const {x,y,gait,progress}=pose;
    const step=animate?gait:0;
    const clock=time+offset*11;
    const s=boss?38:hero?34:flying?36:30;
    let idx,lift=0;
    if(hero){
      const pushing=roll&&roll.from===e.place&&roll.to===game.cart&&e.wait;
      const frame=factory&&animate&&e.wait?Math.min(2,Math.floor(progress*3)):step;
      if(e.dir===W)idx=120+frame;
      else if(e.dir===-W)idx=123+frame;
      else if(animate&&pushing)idx=126+(frame===2?1:0);
      else idx=30+frame;
      lift=4;
      if(animate&&!e.wait&&time%115>86)lift++;
    }else if(flying){
      idx=!animate?26:factory?116+Math.floor(clock/3)%4:wings[Math.floor(clock/4)%8];
      lift=4+(animate?Math.round(1.7*Math.sin(clock*.13)):0);
    }else{
      idx=(boss?41:28)+(animate?(e.motion?Number(step!==0):Math.floor(clock/26)%2):0);
      lift=1+(animate&&step?1:0);
    }
    const inset=flying&&lift>4?2:0;
    ctx.fillStyle='#080720a8';
    ctx.fillRect(x+3+inset,y+21,18-2*inset,3);
    ctx.fillRect(x+6+inset,y+20,12-2*inset,5);
    ctx.save();ctx.translate(x+12,y+12);
    if(e.dir===-1)ctx.scale(-1,1);
    if(e.shield&&animate)ctx.globalAlpha=.81+.18*Math.cos(time*.33);
    stamp(ctx,sheet,idx,-s/2,-s/2-lift,s);
    if(animate&&hero){
      const side=Math.abs(e.dir)===1;
      if(factory&&e.dir!==-W){
        const scan=Math.floor((clock%64)/4);
        ctx.fillStyle='#edffff';
        ctx.fillRect((side?0:-6)+Math.min(scan,15-scan),-4-lift,2,2);
      }else if(!factory&&e.dir!==-W){
        const cx=side?8:0,cy=(side?-10:-11)-lift;
        ctx.globalAlpha=.4+.14*Math.sin(clock*.13);
        stamp(ctx,sheet,43,cx-12,cy-12,24);
      }
    }
    ctx.restore();
    if(boss)for(let k=0;k<e.hp;k++){ctx.fillStyle='#ff4458';ctx.fillRect(x-1+k*9,y-7,7,3)}
    if(hero&&game.combo>1){
      ctx.font='bold 11px monospace';ctx.fillStyle='#140c2e';ctx.fillRect(x+14,y-7,16,12);
      ctx.fillStyle='#ffda35';ctx.fillText('×'+game.combo,x+15,y+2);
    }
  }
  // Mark the committed lane while winding up, even with reduced motion.
  for(const e of game.enemies){
    if(!e.charge)continue;
    const dx=e.dir%W,dy=Math.trunc(e.dir/W);
    for(let i=1;i<=e.charge;i++){
      const cell=e.place+e.dir*i;
      if(!game.free(cell)||game.flames.some(f=>f.place===cell))break;
      const x=xx(cell)+11,y=yy(cell)+11;
      for(const size of [5,3]){
        ctx.fillStyle=size===5?'#120823':factory?'#77ffff':'#ffce44';
        for(let j=-2;j<=2;j++){
          const a=2-2*Math.abs(j),b=j*2;
          ctx.fillRect(x+dx*a-dy*b-(size-3)/2,y+dy*a+dx*b-(size-3)/2,size,size);
        }
      }
    }
  }
  game.enemies.forEach(figure);
  drawFlames(ctx,sheet,game.flames,factory,animate,time,subframe);
  if(animate&&motion)drawBursts(ctx,motion.bursts,time,factory);
  if(player)figure(player,0);

  // The fuse stays readable when a player or enemy overlaps a charge.
  function fuse(x,y,left,total){
    ctx.fillStyle='#080720';ctx.fillRect(x+2,y-1,20,4);
    ctx.fillStyle=left<50?'#ff3a52':'#fff447';ctx.fillRect(x+3,y,Math.ceil(18*left/total),2);
  }
  if(cart&&game.cartFuse)fuse(cart.x,cart.y-9,game.cartFuse,240);
  for(const b of game.bombs){
    const x=xx(b.place),y=yy(b.place);
    const distance=playerPose?Math.abs(x-playerPose.x)+Math.abs(y-playerPose.y):T;
    const lift=Math.max(0,Math.round(13*(1-distance/T)));
    fuse(x,y-lift,b.fuse,115);
  }
}
