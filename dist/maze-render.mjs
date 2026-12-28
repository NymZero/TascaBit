import {t as tr} from './language.mjs';
import {MAP,COLS,PORTAL,pos} from './maze-engine.mjs';
import {artwork,box} from './maze-art.mjs';

export const W=824,H=1212;
const X=52,Y=222,S=36;
function sheet(){
  const el=document.createElement('canvas');
  el.width=W;el.height=H;
  return el;
}

// Sample the distance to the very same horizontal/vertical lanes used by the
// engine. Three screen pixels per sample give the outline its stepped bevels.
function contours(){
  const stride=COLS*12+16,rows=MAP.length*12+16;
  const field=new Float32Array(stride*rows).fill(Infinity);
  function segment(x,y,w,h){
    const l=14+12*x,t=14+12*y;
    for(let i=-12;i<=12+w;i++)for(let j=-12;j<=12+h;j++){
      if(l+i<0||l+i>=stride)continue;
      const dx=Math.max(0,-i,i-w),dy=Math.max(0,-j,j-h);
      const k=(t+j)*stride+l+i;
      field[k]=Math.min(field[k],Math.max(dx,dy,.75*(dx+dy)));
    }
  }
  MAP.forEach((row,y)=>[...row].forEach((tile,x)=>{
    if(tile==='#')return;
    if(x+1<COLS&&row[x+1]!=='#')segment(x,y,12,0);
    if(y+1<MAP.length&&MAP[y+1][x]!=='#')segment(x,y,0,12);
  }));
  segment(-2,PORTAL,24,0);
  segment(COLS-1,PORTAL,24,0);
  const bands=[[],[],[],[],[]];
  field.forEach((d,k)=>{
    if(d<8||d>12)return;
    const band=d<9?0:d<10?1:d<=10.5?2:d<12?3:4;
    bands[band].push(X+(k%stride-14)*3-1,Y+(Math.floor(k/stride)-14)*3-1);
  });
  return bands;
}
const edges=contours();
function walls(c,goblin){
  const palette=goblin?['#410c6e','#a822ff','#ff9cff','#351075','#09070f']:
    ['#041d66','#0053ff','#4fdfff','#0a2488','#030615'];
  c.save();
  c.beginPath();c.rect(12,180,W-24,H-268);c.clip();
  edges.forEach((points,band)=>{
    c.fillStyle=palette[band];
    for(let i=0;i<points.length;i+=2)c.fillRect(points[i],points[i+1],3,3);
  });
  c.restore();
}
function text(c,str,x,y,f,color){
  c.font=f+'px Bits,monospace';c.textAlign='center';c.fillStyle=color;
  c.fillText(str,x,y);
}
function marquee(c,theme,goblin){
  const title=theme.name.toUpperCase(),accent=theme.light,color=goblin?'#a222ff':'#0050ff';
  box(c,0,0,W,180,theme.ink);
  c.save();c.translate(W/2,80);c.transform(1.13,0,-.18,1,0,0);
  const grad=c.createLinearGradient(0,-61,0,2);
  if(grad){
    grad.addColorStop(0,'#ffffff');grad.addColorStop(.42,accent);grad.addColorStop(1,color);
    c.font='77px Bits,monospace';
    c.scale(500/c.measureText(title).width,1);
    text(c,title,0,9,77,goblin?'#5705af':'#0023b6');
    text(c,title,0,0,77,grad);
  }
  c.restore();
  for(const sign of [-1,1])for(let i=0;i<3;i++){
    const x=W/2+sign*344+(i-1)*-5;
    box(c,x-32,32+i*17,64,8,[accent,goblin?'#c963ff':'#00caff',color][i]);
  }
  [tr('PUNTI'),tr('RECORD'),tr('LIVELLO')].forEach((label,i)=>text(c,label,[139,412,685][i],130,26,'#fffdf4'));
}

function guardOpacity(game,guard){
  const first=game.phase==='ready'&&guard.mode==='normal';
  const waiting=game.phase==='playing'&&guard.mode==='waiting';
  if(!first&&!waiting)return 1;
  const remaining=first?game.ready:guard.wait;
  if(remaining>.8)return waiting ? .55 : 1;
  // Use game time, including any extra wait while the player is near the base.
  return Math.floor((.8-remaining)*5)%2===0 ? 1 : .22;
}

export function createMazeRenderer(theme){
  const goblin=theme.id==='goblin-juke',art=artwork(theme);
  const layer=sheet(),board=layer.getContext('2d'),scene=sheet(),c=scene.getContext('2d');
  box(board,0,0,W,H,theme.ink);
  walls(board,goblin);
  let items,count,stars=[],header='';
  function draw(game,best=game.score){
    const status=[game.score,best,game.level,document.fonts?.status].join('/');
    if(header!==status){
      marquee(board,theme,goblin);
      [game.score,best,game.level].forEach((v,i)=>{
        text(board,String(v).padStart(i===2?2:6,'0'),[139,412,685][i],168,34,i===1?'#ffe32c':'#fffdf4');
      });
      header=status;
    }
    if(items!==game.items||count!==items.size){
      // Only clear centers of lanes. No path segment or wall is repainted.
      if(items)for(const point of dots)box(board,point.x-4,point.y-4,9,9,theme.ink);
      items=game.items;count=items.size;stars=[];dots.length=0;
      for(const [key,value] of items){
        const [i,j]=key.split(',').map(Number),x=X+i*S,y=Y+j*S;
        if(value==='o')stars.push({x,y});
        else {art.pickup(board,x,y);dots.push({x,y})}
      }
    }
    c.drawImage(layer,0,0);
    const step=Math.floor(game.time*7)%2;
    for(const point of stars)art.power(c,point.x,point.y,step?.85:1);
    if(game.bonus)art.bonus(c,X+game.bonus.x*S,Y+game.bonus.y*S);
    function paintActor(actor,paint){
      const p=pos(actor),y=Math.round(Y+p.y*S);
      // The tunnel includes the outside gutter. Cross both edges smoothly.
      if(p.x<0||p.x>COLS-1){
        const progress=p.x<0?p.x+1:p.x-COLS+1;
        const x=Math.round(X+(COLS-1)*S+2*X*progress);
        paint(x,y);paint(x-W,y);
      }else paint(Math.round(X+p.x*S),y);
    }
    for(const g of game.guards)paintActor(g,(x,y)=>{
      if(g.mode==='returning'){
        for(let i=0;i<3;i++)box(c,x+i*9-12,y-i%2*8,6,6,theme.light);
        return;
      }
      const vulnerable=game.fright>0&&g.mode==='normal';
      c.globalAlpha=guardOpacity(game,g);
      art.enemy(c,x,y,3,g.index,vulnerable,step);
      c.globalAlpha=1;
      if(vulnerable&&game.fright<1.6&&step)box(c,x-9,y-23,18,4,theme.gold);
    });
    const hero=game.player;
    paintActor(hero,(x,y)=>art.hero(c,x,y-2,3,hero.dir,hero.to&&step));
    for(let i=0;i<game.lives-1;i++)art.hero(c,70+70*i,H-44,3);
    art.bonus(c,W-66,H-44,5);
    if(game.phase==='ready')text(c,tr('VIA TRA ')+Math.ceil(game.ready),W/2,H-33,26,theme.gold);
    else if(game.fright){
      box(c,W/2-145,H-51,290,13,'#363457');
      box(c,W/2-145,H-51,Math.ceil(game.fright*290/Math.max(2,7-(game.level-1)*.4)),13,theme.gold);
    }
    return scene;
  }
  const dots=[];
  return {draw,art};
}
