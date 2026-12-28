import {t as tr} from './language.mjs';
import {createArt} from './bricks-art.mjs';
import {WIDTH} from './bricks-engine.mjs';

export const RAIL=16;
export const VIEW_WIDTH=WIDTH+2*RAIL;

export function createRenderer(ctx,theme,atlas){
  const art=createArt(theme,atlas);
  let scene,key='';
  function rect(x,y,w,h,color){
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function sprite(image,x,y,w=image.width*2,h=image.height*2){
    ctx.drawImage(image,Math.round(x),Math.round(y),w,h);
  }
  function label(text,x,y,size,color,align='center'){
    ctx.fillStyle=color;
    ctx.textAlign=align;
    ctx.textBaseline='middle';
    ctx.font=size+'px Bits,monospace';
    ctx.fillText(text,x,y);
  }
  function deck(game){
    const y=game.height-20;
    for(let i=0;i<game.lives;i++)sprite(art.paddle(100,false),8+i*37,y-9,32,18);
    const gauges=[];
    if(game.balls.length>1)gauges.push(['M','X'+game.balls.length]);
    if(game.laserTime>0)gauges.push(['L',Math.ceil(game.laserTime)+'S']);
    if(game.wideTime>0)gauges.push(['E',Math.ceil(game.wideTime)+'S']);
    if(!gauges.length){
      for(let x=306;x<390;x+=11){
        rect(x,y-4,7,9,art.fore);
        rect(x,y-4,7,2,art.hot);
      }
    }
    gauges.forEach(([kind,count],i)=>{
      const x=398-(gauges.length-i)*89;
      sprite(art.capsules[kind],x,y-15,28,32);
      label(count,x+43,y+1,16,'#f9ffc9','left');
    });
  }
  function draw(game,mode,t,effects,trails){
    ctx.imageSmoothingEnabled=false;
    const cacheKey=(atlas?.width||0)+'-'+game.height;
    if(key!==cacheKey){
      scene=art.backdrop(game.height,game.level);
      key=cacheKey;
    }
    sprite(scene,-RAIL,-RAIL,VIEW_WIDTH,game.height+RAIL);
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,WIDTH,game.height-34);ctx.clip();
    for(const b of game.bricks){
      if(!b.hp)continue;
      rect(b.x+3,b.y+5,b.w,b.h,'#01021790');
    }
    for(const b of game.bricks){
      if(!b.hp)continue;
      const tile=b.maxHp===2?(b.hp===2?7:8):b.color;
      sprite(art.tiles[tile],b.x,b.y);
    }
    // A single, narrow specular reflection passes over the wall.
    if(t>0){
      const x=Math.floor(t*125%890)-140;
      for(const b of game.bricks){
        if(!b.hp)continue;
        const shine=x-b.x-Math.floor(b.y*.33);
        if(shine>2&&shine<30)for(let k=0;k<6;k++){
          rect(b.x+shine+5-k,b.y+2+2*k,4,2,'#ffffff54');
        }
      }
    }
    for(const e of effects){
      const k=e.age/e.duration;
      ctx.globalAlpha=1-k;
      rect(e.x+e.dx*k,e.y+e.dy*k+52*k*k,5,4,e.color);
    }
    ctx.globalAlpha=1;
    for(const beam of game.beams){
      rect(beam.x-3,beam.y,6,18,'#ff1545');
      rect(beam.x-1,beam.y,2,16,'#ffffb3');
      rect(beam.x-4,beam.y+1,8,2,'#ffb428');
    }
    for(const item of game.capsules)sprite(art.capsules[item.kind],item.x-16,item.y-16,32,36);
    for(const ball of game.balls){
      const path=trails.get(ball);
      if(path)path.forEach(({x,y},i)=>{
        ctx.globalAlpha=.04*(i+1);
        rect(x-3,y-3,6,6,art.lite);
      });
      ctx.globalAlpha=1;
      sprite(art.ball,ball.x-9,ball.y-9);
    }
    const p=game.paddle;
    rect(p.x-p.w/2+3,game.paddleY+8,p.w,14,'#03031db3');
    sprite(art.paddle(p.w,game.laserTime>0),p.x-p.w/2,game.paddleY-6,p.w,28);
    if(mode==='playing'&&game.phase==='serve'){
      const y=game.paddleY-55;
      rect(54,y-17,292,35,art.ink);
      rect(54,y-17,292,2,art.lite);
      rect(54,y+16,292,2,art.fore);
      label(tr('TOCCA O PREMI SPAZIO'),200,y,18,art.lite);
    }
    ctx.restore();
    deck(game);
  }
  return {draw,art};
}
