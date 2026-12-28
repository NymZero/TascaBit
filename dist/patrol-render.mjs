import {t as tr} from './language.mjs';
import {W,H,alienPoints,UFO_POINTS} from './patrol-engine.mjs';
import {patrolThemes} from './patrol-themes.mjs';
import {createArt} from './patrol-art.mjs';

export const rankOf=row=>row===0?0:row<3?1:2;
const valueForRank=[alienPoints(0),alienPoints(1),alienPoints(3)];

// Short, discrete bursts. Each impact keeps its original location even when
// the ship has already respawned at the centre.
export function impact(event,reduced=false){
  if(reduced&&event.type!=='score')return null;
  if(!['spark','hit','score'].includes(event.type))return null;
  const duration=event.type==='spark' ? .14 : event.type==='hit' ? .4 : .58;
  return {...event,duration,age:0};
}

export function createRenderer(canvas,theme=patrolThemes[0]){
  const g=canvas.getContext('2d',{alpha:false});
  const art=createArt(theme);
  const white='#fffde8',mint=theme.light,red=theme.accent;
  const ink='#05081c';
  const halo=document.createElement('canvas');
  halo.width=W/4;halo.height=H/4;
  const soft=halo.getContext('2d',{alpha:false});
  g.imageSmoothingEnabled=false;
  const box=(x,y,w,h,ink)=>{
    g.fillStyle=ink;
    g.fillRect(Math.round(x),Math.round(y),w,h);
  };
  function sprite(image,x,y,unit=2){
    const w=image.width*unit,h=image.height*unit;
    g.drawImage(image,Math.round(x-w/2),Math.round(y-h/2),w,h);
  }
  function text(value,x,y,size,color,align='center'){
    g.font=size+'px Bits,monospace';
    g.textBaseline='middle';
    g.textAlign=align;
    g.fillStyle=ink;
    g.fillText(value,x+1,y+2);
    g.fillStyle=color;
    g.fillText(value,x,y);
  }
  function atmosphere(time){
    g.drawImage(art.sky,0,0,W,H);
    for(let i=0;i<53;i++){
      const x=7+(i*137)%386;
      if(art.sea){
        const y=542-((i*89+time*(7+i%5))%542);
        const u=x+Math.round(Math.sin(time+i)*4);
        box(u,y,2,2,'#3885ae');
        if(i%5===0){
          box(u-2,y+2,2,3,'#3774a0');box(u+3,y+1,2,3,'#327398');
          box(u,y+5,3,1,'#52b3c4');
        }
      }else{
        const y=(i*67+23)%335;
        const bright=Math.sin(i+time*1.6)>.65;
        box(x,y,2,2,bright?'#ccc6da':'#706286');
        if(bright&&i%3===0){box(x-2,y,6,2,'#c7afc1');box(x,y-2,2,6,'#eed0bd')}
      }
    }
  }
  function intro(t){
    const pose=Math.floor(t*2)%2;
    sprite(art.title,200,94);
    sprite(art.bonus[pose],(225+Math.floor(t*57))%490-45,196,3);
    text('BONUS  '+UFO_POINTS,200,234,16,red);
    for(let i=0;i<3;i++){
      const x=76+i*124;
      sprite(art.ranks[i][pose],x,297,5);
      text(valueForRank[i]+' PT',x,349,17,art.colors[i]);
    }
    const x=200+Math.round(15*Math.sin(t*1.3));
    const y=436+Math.round(3*Math.sin(t*3));
    if(!art.sea)for(const d of [-8,8])box(x+d-1,y+15,3,16+pose*4,'#ffe899');
    sprite(art.pilot,x,y,4);
    for(let i=0;i<5;i++){
      const d=(i*8+Math.floor(t*20))%39;
      box(105-d,434,5,3,mint);box(290+d,434,5,3,mint);
    }
    box(0,604,W,36,ink);
    text(tr('3 VITE   4 RIPARI'),200,623,16,mint);
  }
  function explosion(e,reduced){
    const t=e.age/e.duration;
    if(e.type==='spark'){
      for(const side of [-1,1]){
        box(e.x+side*(4+t*6),e.y-3,2,3,mint);
        box(e.x-side*(1+t*5),e.y+4,3,2,white);
      }
      return;
    }
    const size=e.type==='hit'||e.points===UFO_POINTS?3:2;
    if(!reduced&&t<.45){
      const step=Math.min(2,Math.floor(t*7));
      sprite(art.blast[step],e.x,e.y,size);
      if(step>0)for(let i=0;i<8;i++){
        const a=i*Math.PI/4+.2;
        const radius=size*(4+Math.floor(t*16));
        box(e.x+Math.cos(a)*radius,e.y+Math.sin(a)*radius,2,2,i%2?white:'#ff874c');
      }
    }
    if(e.points&&(reduced||t>=.45)){
      const y=Math.max(11,e.y-(reduced?0:Math.round((t-.45)*9)));
      const x=Math.min(W-24,Math.max(24,e.x));
      g.globalAlpha=Math.min(1,(1-t)*5);
      const color=e.points===UFO_POINTS?red:mint;
      const left=x-String(e.points).length*4.55-5;
      box(left-3,y-1,7,2,color);box(left,y-4,2,8,color);
      text(String(e.points),x+4,y,13,color);
      g.globalAlpha=1;
    }
  }
  function battle(game,effects,reduced){
    const pose=reduced?0:game.pose;
    const phase=reduced?0:Math.floor(game.time*6)%2;
    for(const a of game.aliens)if(a.alive)sprite(art.ranks[rankOf(a.type)][pose],a.x,a.y);
    for(const cell of game.shields)if(cell.alive){
      box(cell.x,cell.y,4,4,art.shield[cell.shade]);
      if(cell.shade===3)box(cell.x,cell.y,3,1,white);
    }
    if(game.ufo)sprite(art.bonus[phase],game.ufo.x,game.ufo.y,2.4);
    if(game.phase!=='over'){
      if(game.invulnerable>0)g.globalAlpha=reduced ? .7 : Math.floor(game.time*8)%2 ? .55 : 1;
      sprite(art.pilot,game.player.x,game.player.y);
      g.globalAlpha=1;
    }
    for(const shot of game.shots){
      box(shot.x-3,shot.y-8,6,16,ink);
      box(shot.x-2,shot.y-6,4,12,art.sea?'#88fff6':'#fff352');
      box(shot.x-1,shot.y-6,2,9,white);
    }
    for(const bomb of game.bombs)sprite(art.drops[phase],bomb.x,bomb.y,2.4);
    for(const e of effects)explosion(e,reduced);
    box(0,605,W,35,ink);box(8,605,W-16,2,mint);
    text(tr('VITE'),12,624,16,mint,'left');
    for(let i=0;i<game.lives;i++)sprite(art.pilot,88+32*i,623,1.6);
    text(tr('ONDATA ')+String(game.wave).padStart(2,'0'),W-12,624,16,white,'right');
    if(game.wait>0){
      box(36,304,328,52,'#020603');
      text(tr('ONDATA COMPLETATA'),200,330,18,mint);
    }
  }
  function phosphor(){
    // Add a dim blurred copy under the scanlines. Keep the sharp raster intact.
    soft.drawImage(canvas,0,0,halo.width,halo.height);
    g.save();
    g.imageSmoothingEnabled=true;
    g.globalCompositeOperation='lighter';
    g.globalAlpha=.1;
    g.drawImage(halo,0,0,W,H);
    g.restore();
    g.fillStyle='rgba(0,0,0,.11)';
    for(let y=2;y<H;y+=3)g.fillRect(0,y,W,1);
  }
  function draw(game,mode,t,effects=[],reduced=false){
    const ready=mode==='ready';
    atmosphere(reduced?0:ready?t:game.time);
    if(ready)intro(reduced?0:t);
    else battle(game,effects,reduced);
    phosphor();
  }
  return {draw,art};
}
