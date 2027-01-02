// Treat local data as untrusted. Validate before displaying a score or handing
// an object to the renderer or physics code. Same checks for primary and backup.
import {validLiveFuse} from './livefuse-save.mjs';
import {validRace} from './racing-save.mjs';
import {MAP,MazeGame} from './maze-engine.mjs';
import {SHAPES,BlocksGame} from './blocks-engine.mjs';
import {bubbleLevel} from './bubble-levels.mjs';
import {makeBricks} from './bricks-levels.mjs';
import {PinballGame} from './pinball-engine.mjs';
import {PatrolGame} from './patrol-engine.mjs';

const integer=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const number=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
const bool=v=>typeof v==='boolean';
const list=(v,max,min=0)=>Array.isArray(v)&&v.length>=min&&v.length<=max;
const fixed=(v,n)=>list(v,n,n);
const point=(p,w=400,h=1000)=>p&&number(p.x,-32,w+32)&&number(p.y,-32,h+32);
const moving=(p,speed,h)=>point(p,400,h)&&number(p.vx,-speed,speed)&&number(p.vy,-speed,speed);
const direction=d=>['up','down','left','right'].includes(d);
const timer=n=>number(n,0,1e9);
const matching=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const unique=items=>new Set(items).size===items.length;
const pairList=(items,limit,check)=>list(items,limit)&&items.every(pair=>fixed(pair,2)&&check(...pair))&&unique(items.map(p=>p[0]));

function caterpillar(s){
  const cell=p=>p&&integer(p.x,0,s.columns-1)&&integer(p.y,0,s.rows-1);
  if (!integer(s.columns,12,512)||!integer(s.rows,12,512)||!direction(s.direction)||
      !cell(s.food)||!list(s.caterpillar,s.columns*s.rows-1,4)||s.score!==(s.caterpillar.length-4)*10||
      !list(s.queue,2)||!s.queue.every(direction)||!number(s.accumulator,0,500)) return false;
  const cells=new Set([s.food.y*s.columns+s.food.x]);
  return s.caterpillar.every((p,i)=>{
    const key=p.y*s.columns+p.x;
    if (!cell(p)||cells.has(key)) return false;
    cells.add(key);
    if (!i) return true;
    const dx=Math.abs(p.x-s.caterpillar[i-1].x),dy=Math.abs(p.y-s.caterpillar[i-1].y);
    return Math.min(dx,s.columns-dx)+Math.min(dy,s.rows-dy)===1;
  });
}

const mazeBoard=new MazeGame(()=>0);
function maze(s){
  const tile=p=>p&&integer(p.x,0,MAP[0].length-1)&&integer(p.y,0,MAP.length-1)&&mazeBoard.walkable(p.x,p.y);
  function actor(a){
    if (!tile(a)||!direction(a.dir)||!number(a.progress,0,1)) return false;
    if (a.to===null) return a.progress===0;
    const n=mazeBoard.neighbor(a.x,a.y,a.dir);
    return n&&tile(a.to)&&n.x===a.to.x&&n.y===a.to.y;
  }
  return actor(s.player)&&direction(s.wanted)&&fixed(s.guards,4)&&
    s.guards.every((g,i)=>actor(g)&&g.index===i&&['waiting','normal','returning'].includes(g.mode)&&
      number(g.wait,-1e9,6)&&bool(g.reverse))&&s.initialItems===mazeBoard.initialItems&&
    pairList(s.items,mazeBoard.initialItems,(k,v)=>mazeBoard.items.has(k)&&mazeBoard.items.get(k)===v)&&
    list(s.bonusMilestones,2)&&unique(s.bonusMilestones)&&s.bonusMilestones.every(n=>n===70||n===170)&&
    (s.bonus===null||(tile(s.bonus)&&number(s.bonus.ttl,0,10)))&&bool(s.extraGiven)&&
    timer(s.time)&&timer(s.lifeTime)&&number(s.ready,-.1,1.5)&&number(s.fright,0,7)&&integer(s.combo,0,1000);
}

function bubble(s,angle){
  const f=s.flight;
  const {limit,colors,special,rows}=bubbleLevel(s.level);
  if(s.special!==undefined&&(!bool(s.special)||(s.special&&!special)))return false;
  const goal=s.special&&s.progress!=null&&special?.mission;
  if(s.progress!=null&&(!goal||!integer(s.progress,0,goal.target+(goal.kind==='shots'?1:0))))return false;
  if(f?.banked!==undefined&&(!goal||goal.kind!=='bank'||f.banked!==true))return false;
  // Shields can only occupy their initial positions or their mirror image.
  const shield=b=>b.shield===undefined||(goal&&b.shield===true&&b.r<rows&&
    (special.rows[b.r][b.c]==='@'||special.rows[b.r].at(-1-b.c)==='@'));
  // A pre-update save may already have used three of its four misses.
  // Finish that board as saved. The next one uses the new limit.
  if(s.limit!==limit&&!(limit===3&&s.limit===4))return false;
  const color=id=>integer(id,0,colors-1);
  return number(angle,-Math.PI,0)&&number(s.top,26,s.height)&&integer(s.revision,1)&&
    integer(s.misses,0,s.limit-1)&&color(s.current)&&color(s.next)&&
    pairList(s.grid,400,(k,b)=>integer(b.r,0,39)&&integer(b.c,0,b.r%2?8:9)&&
      k===b.r+','+b.c&&color(b.color)&&shield(b)&&s.top+b.r*Math.sqrt(3)*20+20<s.height-112)&&
    (s.grid.length>0||s.phase==='won')&&
    (f===null||(moving(f,1,s.height)&&f.vy<0&&Math.abs(Math.hypot(f.vx,f.vy)-1)<.00001&&
      number(f.travel,0,4)&&color(f.color)));
}

function bricks(s){
  const layout=makeBricks(s.level),p=s.paddle;
  return number(p?.x,0,400)&&number(p.target,0,400)&&number(p.w,76,150)&&p.h===16&&
    fixed(s.bricks,layout.length)&&s.bricks.every((b,i)=>{
      const ref=layout[i];
      return ['x','y','w','h','color','maxHp'].every(k=>b[k]===ref[k])&&integer(b.hp,0,ref.maxHp);
    })&&integer(s.broken,0,layout.length)&&integer(s.hits,0,layout.length*2)&&
    integer(s.dropCount,0,3)&&integer(s.untilDrop,0,10)&&number(s.dropDelay,0,10)&&
    number(s.laserTime,0,10)&&number(s.wideTime,0,15)&&number(s.cooldown,0,1)&&
    list(s.balls,3,s.phase==='lost'?0:1)&&s.balls.every(b=>moving(b,600,s.height))&&
    list(s.capsules,3)&&s.capsules.every(c=>point(c,400,s.height)&&['E','L','M'].includes(c.kind))&&
    list(s.beams,12)&&s.beams.every(b=>point(b,400,s.height));
}

const piece=k=>typeof k==='string'&&Object.hasOwn(SHAPES,k);
function blocks(s){
  const a=s.active;
  if (!fixed(s.board,18)||!s.board.every(row=>fixed(row,10)&&row.includes(null)&&row.every(k=>k===null||piece(k)))||
      !list(s.queue,8,1)||!s.queue.every(piece)||!piece(a?.type)||!integer(a.x,-4,9)||!integer(a.y,-4,17)||
      !integer(s.lines,0,1e7)||s.level!==1+Math.floor(s.lines/10)||!integer(s.serial,1)||
      !number(s.gravity,0,1)||!number(s.lockTime,0,.5)||!integer(s.resets,0,15)) return false;
  let m=SHAPES[a.type];
  if (!fixed(a.matrix,m.length)||!a.matrix.every(row=>fixed(row,m.length))) return false;
  for(let turn=0;turn<4;turn++){
    if (matching(m,a.matrix)) {
      return BlocksGame.prototype.cells(a).every(({x,y})=>x>=0&&x<10&&y<18&&(y<0||s.board[y][x]===null));
    }
    m=m.map((row,y)=>row.map((_,x)=>m[m.length-1-x][y]));
  }
  return false;
}

const barriers=new PatrolGame(()=>0).shields;
function patrol(s){
  return integer(s.wave,1,1e6)&&number(s.player?.x,18,382)&&s.player.y===588&&timer(s.time)&&
    fixed(s.aliens,55)&&s.aliens.every((a,i)=>point(a,400,640)&&a.type===Math.floor(i/11)&&bool(a.alive))&&
    fixed(s.shields,barriers.length)&&s.shields.every((c,i)=>bool(c.alive)&&['x','y','shade'].every(k=>c[k]===barriers[i][k]))&&
    list(s.shots,2)&&s.shots.every(b=>point(b,400,640))&&list(s.bombs,64)&&s.bombs.every(b=>point(b,400,640))&&
    (s.ufo===null||point(s.ufo,400,640))&&[1,-1].includes(s.direction)&&integer(s.pose,0,1)&&
    number(s.march,0,1)&&number(s.fireClock,0,2)&&number(s.ufoClock,-30,30)&&
    number(s.cool,0,.25)&&number(s.invulnerable,0,2)&&number(s.wait,0,1.4);
}

const table=new PinballGame();
function pinball(s){
  const ball=b=>moving(b,1900,720)&&(b.ride==null||(integer(b.ride.ramp,0,1)&&
    number(b.ride.distance,0,1500)&&number(b.ride.speed,300,700)));
  const parts=(key,dynamic,check)=>fixed(s[key],table[key].length)&&s[key].every((item,i)=>
    check(item)&&Object.keys(table[key][i]).every(k=>dynamic.includes(k)||matching(item[k],table[key][i][k])));
  const cooling=o=>number(o.cool,0,2);
  const target=o=>cooling(o)&&bool(o.lit);
  return ball(s.ball)&&(s.extra===null||ball(s.extra))&&timer(s.time)&&bool(s.left)&&bool(s.right)&&bool(s.gateClosed)&&
    ['rails','slings','launchGate','skill'].every(k=>matching(s[k],table[k]))&&
    parts('ramps',['cool'],cooling)&&parts('flippers',['angle','omega'],f=>
      number(f.angle,Math.min(f.rest,f.up)-1e-8,Math.max(f.rest,f.up)+1e-8)&&number(f.omega,-16,16))&&
    parts('bumpers',['cool','flash'],o=>cooling(o)&&number(o.flash,0,1))&&
    parts('targets',['cool','lit'],target)&&parts('tokens',['cool','lit'],target)&&
    parts('slingState',['cool','armed'],o=>cooling(o)&&bool(o.armed))&&
    integer(s.nextRamp,0,1)&&(s.special===null||integer(s.special,0,1))&&number(s.skillTime,0,2)&&
    list(s.nudges,3)&&s.nudges.every(n=>number(n,0,s.time))&&
    (s.combo===null||(integer(s.combo.next,0,1)&&number(s.combo.until,0,s.time+9)));
}

const checks={livefuse:validLiveFuse,caterpillar,maze,bricks,bubble,blocks,patrol,pinball,racing:validRace};
export function valid(id,s,angle){
  if (!s||!Object.hasOwn(checks,id)||!integer(s.score)) return false;
  if (['bricks','maze','bubble','blocks'].includes(id)&&!integer(s.level,1,1000001)) return false;
  if (['bricks','maze','patrol','pinball'].includes(id)&&!integer(s.lives,1,id==='maze'?4:3)) return false;
  if (['bricks','bubble'].includes(id)&&!number(s.height,500,940)) return false;
  return !!checks[id](s,angle);
}
