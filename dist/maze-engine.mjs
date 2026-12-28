// Shared lanes from the approved 21 × 25 design. Spaces are clear lanes, o marks a star.
export const MAP=[
'.....................',
'.#.#######.####.####.',
'.#.......#.#.......#.',
'.###.#.#.#.#.#####.#.',
'.....#.#........## #.',
'.#####o###.####.##.#.',
'.#...#........#......',
'.#.#.###.####.#.####.',
'.#.#.....##...#....#.',
'.. ###.####.###.##.#.',
'.#.###.##.......##o#.',
'.#.###.##.#####.##.#.',
'..........#. .#......',
'.###.##.###.#.######.',
'.#...    ...#....#...',
'.#.######.###.##.#.#.',
'..........#...## ..#.',
'.####.#####.####.###.',
'.#....##....#........',
'.#.#.###.##.#o#.##.#.',
'...#.....##...#....#.',
'.#o#####.####.####.#.',
'.#... .#....#......#.',
'.#####.####.###.####.',
'.....................'];
export const PORTAL=12;
export const BASES=[{x:18,y:4},{x:2,y:9},{x:16,y:16},{x:5,y:22}];
export const COLS=MAP[0].length,ROWS=MAP.length,DIRS={up:{x:0,y:-1},left:{x:-1,y:0},down:{x:0,y:1},right:{x:1,y:0}},OPPOSITE={up:'down',down:'up',left:'right',right:'left'};
export const pos=a=>({x:a.x+(a.to?DIRS[a.dir].x*a.progress:0),y:a.y+(a.to?DIRS[a.dir].y*a.progress:0)});
const id=(x,y)=>`${x},${y}`;
export class MazeGame{
 constructor(random=Math.random){this.random=random;this.score=0;this.lives=3;this.level=1;this.extraGiven=false;this.events=[];this.beginLevel();}
 beginLevel(){this.items=new Map();MAP.forEach((row,y)=>[...row].forEach((tile,x)=>{if(tile==='.'||tile==='o')this.items.set(id(x,y),tile);}));this.initialItems=this.items.size;this.bonus=null;this.bonusMilestones=new Set();this.time=0;this.resetActors();}
 actor(x,y,dir='left'){return{x,y,dir,to:null,progress:0};}
 resetActors(){this.player=this.actor(8,14,'right');this.wanted='right';this.fright=0;this.combo=0;this.lifeTime=0;this.phase='ready';this.ready=1.5;this.guards=BASES.map(({x,y},i)=>({...this.actor(x,y),index:i,mode:i?'waiting':'normal',wait:i*2,reverse:false}));}
 walkable(x,y){if(y===PORTAL&&(x===-1||x===COLS))return true;return x>=0&&x<COLS&&y>=0&&y<ROWS&&MAP[y][x]!=='#';}
 neighbor(x,y,dir){const d=DIRS[dir];let nx=x+d.x,ny=y+d.y;if(!this.walkable(nx,ny))return null;if(ny===PORTAL)nx=(nx+COLS)%COLS;return{x:nx,y:ny};}
 turn(dir){if(!DIRS[dir]||!['ready','playing'].includes(this.phase))return;this.wanted=dir;const a=this.player;if(a.to&&dir===OPPOSITE[a.dir]){const origin={x:a.x,y:a.y};a.x=a.to.x;a.y=a.to.y;a.to=origin;a.progress=1-a.progress;a.dir=dir;}}
 advance(actor,distance,choose,onArrival=()=>{}){while(distance>1e-8){if(!actor.to){const dir=choose();if(!dir)return;const next=this.neighbor(actor.x,actor.y,dir);if(!next)return;actor.dir=dir;actor.to=next;actor.progress=0;}const step=Math.min(distance,1-actor.progress);actor.progress+=step;distance-=step;if(actor.progress>=1-1e-8){actor.x=actor.to.x;actor.y=actor.to.y;actor.to=null;actor.progress=0;onArrival();if(this.phase!=='playing')return;}}}
 add(points){this.score+=points;if(this.score>=10000&&!this.extraGiven){this.extraGiven=true;this.lives++;this.events.push({type:'extra'});}}
 eat(){const k=id(this.player.x,this.player.y),tile=this.items.get(k);if(tile){this.items.delete(k);this.add(tile==='o'?50:10);if(tile==='o'){this.fright=Math.max(2,7-(this.level-1)*.4);this.combo=0;this.guards.forEach(g=>{if(g.mode==='normal')g.reverse=true;});this.events.push({type:'power'});}const eaten=this.initialItems-this.items.size;for(const threshold of [70,170])if(eaten>=threshold&&!this.bonusMilestones.has(threshold)){this.bonusMilestones.add(threshold);this.bonus={x:12,y:12,ttl:10};}if(!this.items.size){this.phase='won';this.events.push({type:'won'});}}}
 route(start,target){const queue=[{x:start.x,y:start.y,first:null}],seen=new Set([id(start.x,start.y)]);for(let i=0;i<queue.length;i++){const p=queue[i];if(p.x===target.x&&p.y===target.y)return p.first;for(const dir of Object.keys(DIRS)){const n=this.neighbor(p.x,p.y,dir);if(n&&!seen.has(id(n.x,n.y))){seen.add(id(n.x,n.y));queue.push({...n,first:p.first||dir});}}}return null;}
 chooseGuard(g){
  const home=BASES[g.index];
  if(g.mode==='returning'){
    if(g.x===home.x&&g.y===home.y){g.mode='waiting';g.wait=.9;return null;}
    return this.route(g,home);
  }
  if(g.mode==='waiting')return null;
  let options=Object.keys(DIRS).filter(dir=>this.neighbor(g.x,g.y,dir));
  if(g.reverse){g.reverse=false;const reverse=OPPOSITE[g.dir];if(options.includes(reverse))return reverse;}
  if(options.length>1)options=options.filter(dir=>dir!==OPPOSITE[g.dir]);
  if(this.fright>0)return options[Math.floor(this.random()*options.length)];
  const p=pos(this.player),d=DIRS[this.player.dir];let target;
  // Each sentry patrols a different junction, then moves to intercept.
  if(this.lifeTime%27<7)target=[{x:15,y:2},{x:4,y:4},{x:18,y:20},{x:4,y:20}][g.index];
  else if(g.index===0)target=p;
  else if(g.index===1)target={x:p.x+d.x*3,y:p.y+d.y*3};
  else if(g.index===2)target={x:p.x+d.y*3,y:p.y-d.x*3};
  else target=this.bonus&&Math.hypot(p.x-g.x,p.y-g.y)>5?this.bonus:p;
  return options.sort((a,b)=>{const x=this.neighbor(g.x,g.y,a),y=this.neighbor(g.x,g.y,b);return Math.hypot(x.x-target.x,x.y-target.y)-Math.hypot(y.x-target.x,y.y-target.y);})[0];
 }
 collisions(){const p=pos(this.player);for(const guard of this.guards){if(guard.mode!=='normal')continue;const g=pos(guard);let dx=Math.abs(p.x-g.x);if(Math.abs(p.y-PORTAL)<.3&&Math.abs(g.y-PORTAL)<.3)dx=Math.min(dx,COLS-dx);if(Math.hypot(dx,p.y-g.y)<.7){if(this.fright>0){guard.mode='returning';guard.reverse=false;this.add(200*2**Math.min(3,this.combo++));this.events.push({type:'guard'});}else{this.lives--;this.phase=this.lives?'lost':'over';this.events.push({type:this.phase});return;}}}if(this.bonus&&Math.hypot(p.x-this.bonus.x,p.y-this.bonus.y)<.6){this.add(Math.min(1000,100*this.level));this.bonus=null;this.events.push({type:'bonus'});}}
 update(dt){if(this.phase==='ready'){this.ready-=Math.max(0,Math.min(dt,.05));if(this.ready<=0)this.phase='playing';return;}if(this.phase!=='playing')return;let remaining=Math.max(0,Math.min(dt,.05));while(remaining>1e-8&&this.phase==='playing'){const step=Math.min(remaining,1/120);remaining-=step;this.time+=step;this.lifeTime+=step;this.fright=Math.max(0,this.fright-step);if(this.bonus){this.bonus.ttl-=step;if(this.bonus.ttl<=0)this.bonus=null;}
  this.collisions();if(this.phase!=='playing')break;
  const speed=Math.min(9,6.8+(this.level-1)*.25);this.advance(this.player,step*speed,()=>this.neighbor(this.player.x,this.player.y,this.wanted)?this.wanted:this.neighbor(this.player.x,this.player.y,this.player.dir)?this.player.dir:null,()=>this.eat());if(this.phase!=='playing')break;
  for(const g of this.guards){
    if(g.mode==='waiting'){
      g.wait-=step;
      // Bases lie on open lanes. Never reactivate on top of the player.
      const p=pos(this.player);
      if(g.wait>0||Math.hypot(p.x-g.x,p.y-g.y)<1.6)continue;
      g.mode='normal';
    }
    const tunnel=g.y===PORTAL&&(g.x<4||g.x>COLS-5);
    const gs=g.mode==='returning'?13:this.fright?4:Math.min(8.6,6.1+(this.level-1)*.3)*(tunnel?.65:1);
    this.advance(g,step*gs,()=>this.chooseGuard(g));
  }
  this.collisions();
 }}
 continueLife(){if(this.phase!=='lost')return false;this.resetActors();return true;}
 nextLevel(){if(this.phase!=='won')return false;this.level++;this.beginLevel();return true;}
 drainEvents(){return this.events.splice(0);}
}
