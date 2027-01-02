import {bubbleLevel,specialBoard,MISSION_BONUS} from './bubble-levels.mjs';
import {bubbleLayout} from './bubble-layout.mjs';

export const IDLE_SECONDS=15;
export const W=400, H=700, R=20, GAP=Math.sqrt(3)*R;
export const key=(r,c)=>`${r},${c}`;
export class BubbleGame {
  // Transient play time. Loading a checkpoint never charges time spent away.
  #idle=0;
  resetIdle(){this.#idle=0;}
  get idleWarning(){
    const left=Math.ceil(IDLE_SECONDS-this.#idle-1e-8);
    return this.phase==='playing'&&!this.flight&&left<=5?left:0;
  }
  // Keep the original argument order for callers that supply a seeded RNG.
  // Viewport dimensions must never affect a shot or the number of drops.
  constructor(_viewportHeight,random=Math.random){
    this.random=random;this.score=0;this.level=1;this.beginLevel();
  }
  get launcher(){return {x:W/2,y:this.height-48};}
  get danger(){return this.height-112;}
  valid(r,c){return r>=0&&r<40&&c>=0&&c<(r%2?9:10);}
  position(r,c){return {x:R+c*R*2+(r%2?R:0),y:this.top+r*GAP};}
  neighbors(r,c){const shift=r%2?1:-1;return [[r,c-1],[r,c+1],[r-1,c],[r-1,c+shift],[r+1,c],[r+1,c+shift]].filter(([y,x])=>this.valid(y,x));}
  beginLevel(){
    // A restored board retains its saved height until it is cleared.
    this.height=H;
    this.resetIdle();
    this.top=R+6;this.grid=new Map();this.phase='playing';this.flight=null;this.misses=0;this.events=[];this.revision=(this.revision||0)+1;
    const rules=bubbleLevel(this.level);
    this.limit=rules.limit;
    this.special=!!rules.special;
    this.progress=this.special?0:null;
    const {cells,first}=bubbleLayout(this.level,rules.rows,rules,this.random);
    for(const cell of cells)this.grid.set(key(cell.r,cell.c),cell);
    this.current=first;
    this.next=this.pickColor();
  }
  pickColor(){const colors=[...new Set([...this.grid.values()].map(b=>b.color))];return colors[Math.floor(this.random()*colors.length)]??0;}
  aim(angle){return Math.max(-Math.PI+.18,Math.min(-.18,angle));}
  launch(angle){if(this.phase!=='playing'||this.flight)return false;this.resetIdle();angle=this.aim(angle);this.flight={...this.launcher,vx:Math.cos(angle),vy:Math.sin(angle),color:this.current,travel:0};return true;}
  collision(p){if(p.y<=this.top)return {ceiling:true};let hit=null,distance=Infinity;for(const b of this.grid.values()){const q=this.position(b.r,b.c),d=Math.hypot(p.x-q.x,p.y-q.y);if(d<=R*2-.4&&d<distance){hit=b;distance=d;}}return hit?{bubble:hit}:null;}
  move(p,distance){p.x+=p.vx*distance;p.y+=p.vy*distance;if(p.x<R){p.x=2*R-p.x;p.vx=Math.abs(p.vx);}if(p.x>W-R){p.x=2*(W-R)-p.x;p.vx=-Math.abs(p.vx);}}
  landing(p,hit){
    const candidates=hit.ceiling?Array.from({length:10},(_,c)=>[0,c]):this.neighbors(hit.bubble.r,hit.bubble.c);
    return candidates.filter(([r,c])=>!this.grid.has(key(r,c))).map(([r,c])=>({r,c,...this.position(r,c)})).sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y))[0]??null;
  }
  trace(angle){angle=this.aim(angle);const p={...this.launcher,vx:Math.cos(angle),vy:Math.sin(angle)},points=[{x:p.x,y:p.y}];let hit;
    for(let i=0;i<2000;i++){this.move(p,4);if(i%4===0)points.push({x:p.x,y:p.y});hit=this.collision(p);if(hit){return {points,landing:this.landing(p,hit)};}}
    return {points,landing:null};
  }
  update(dt){
    if(this.phase!=='playing'||!(dt>0))return;
    if(!this.flight){
      this.#idle+=dt;
      if(this.#idle>=IDLE_SECONDS-1e-8){
        this.lower();
        this.checkDanger();
        this.revision++;
      }
      return;
    }
    this.flight.travel+=Math.min(dt,.05)*680;
    while(this.flight&&this.flight.travel>=4){
      this.flight.travel-=4;
      const vx=this.flight.vx;
      this.move(this.flight,4);
      if(vx!==this.flight.vx&&this.mission?.kind==='bank')this.flight.banked=true;
      const hit=this.collision(this.flight);
      if(!hit)continue;
      const p=this.flight;
      this.flight=null;
      const slot=this.landing(p,hit);
      if(!slot){this.phase='over';this.events.push({type:'over'});return;}
      this.attach(slot.r,slot.c,p.color,p.banked);
    }
  }
  lower(){
    this.resetIdle();
    this.misses=0;
    this.top+=GAP;
    this.events.push({type:'lower'});
  }
  checkDanger(){
    for(const b of this.grid.values()){
      if(this.position(b.r,b.c).y+R>=this.danger){
        this.phase='over';
        this.events.push({type:'over'});
        break;
      }
    }
  }
  connected(start,sameColor=false){const visited=new Set(),todo=[start],color=this.grid.get(start)?.color;while(todo.length){const k=todo.pop();if(visited.has(k))continue;const b=this.grid.get(k);if(!b||(sameColor&&b.color!==color))continue;visited.add(k);for(const [r,c] of this.neighbors(b.r,b.c))todo.push(key(r,c));}return visited;}
  remove(keys,type){const bubbles=[];for(const k of keys){const b=this.grid.get(k);if(b){bubbles.push({...b,...this.position(b.r,b.c)});this.grid.delete(k);}}if(bubbles.length)this.events.push({type,bubbles});return bubbles.length;}
  // A null counter also identifies a pre-mission game resumed mid-level.
  get mission(){return this.progress===null?null:specialBoard(this.level)?.mission;}
  get bonusWon(){
    const goal=this.mission;
    return this.phase==='won'&&!!goal&&(goal.kind==='shots'?this.progress<=goal.target:this.progress===goal.target);
  }
  trackShot(matched,fall,broken,banked){
    const goal=this.mission;
    if(!goal)return;
    const {kind,target}=goal;
    if(kind==='shots'){
      // One past the limit means the optional bonus expired. Play continues.
      this.progress=Math.min(this.progress+1,target+1);
      return;
    }
    if(this.progress===target)return;
    switch(kind){
      case 'drop':this.progress=Math.max(this.progress,fall);break;
      case 'streak':this.progress=matched?this.progress+1:0;break;
      case 'total':this.progress+=fall;break;
      case 'bank':if(matched&&banked)this.progress++;break;
      case 'shield':this.progress+=broken;break;
    }
    this.progress=Math.min(this.progress,target);
  }
  attach(r,c,color,banked=false){
    const k=key(r,c);
    if(!this.valid(r,c)||this.grid.has(k))throw new Error('Invalid bubble slot');
    this.grid.set(k,{r,c,color});
    const cluster=this.connected(k,true);
    const matched=cluster.size>=3;
    let fall=0;
    const broken=[];
    if(matched){
      // A shield absorbs just this match. The remaining bubble still needs
      // support, so cutting its connection to the ceiling bypasses the shield.
      for(const id of cluster){
        const b=this.grid.get(id);
        if(!b.shield)continue;
        delete b.shield;
        cluster.delete(id);
        broken.push({...b,...this.position(b.r,b.c)});
      }
      this.score+=this.remove(cluster,'pop')*10;
      if(broken.length)this.events.push({type:'crack',bubbles:broken});
      const anchored=new Set();
      for(const [root,b] of this.grid){
        if(b.r===0&&!anchored.has(root))for(const n of this.connected(root))anchored.add(n);
      }
      const floating=[...this.grid.keys()].filter(n=>!anchored.has(n));
      fall=this.remove(floating,'fall');
      this.score+=fall*20;
    }else this.misses++;
    this.trackShot(matched,fall,broken.length,banked);
    if(!this.grid.size){
      this.phase='won';
      this.score+=this.level*100+(this.bonusWon?MISSION_BONUS:0);
      this.events.push({type:'won'});
    }else {
      if(this.misses>=this.limit)this.lower();
      this.checkDanger();
      const colors=new Set([...this.grid.values()].map(b=>b.color));this.current=colors.has(this.next)?this.next:this.pickColor();this.next=this.pickColor();
    }
    this.revision++;
  }
  nextLevel(){if(this.phase!=='won')return false;this.level++;this.beginLevel();return true;}
  drainEvents(){return this.events.splice(0);}
}
