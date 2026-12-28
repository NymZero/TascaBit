export const W=400, R=20, GAP=Math.sqrt(3)*R;
export const key=(r,c)=>`${r},${c}`;
export class BubbleGame {
  constructor(height=700,random=Math.random){this.height=height;this.random=random;this.score=0;this.level=1;this.beginLevel();}
  get launcher(){return {x:W/2,y:this.height-48};}
  get danger(){return this.height-112;}
  valid(r,c){return r>=0&&r<40&&c>=0&&c<(r%2?9:10);}
  position(r,c){return {x:R+c*R*2+(r%2?R:0),y:this.top+r*GAP};}
  neighbors(r,c){const shift=r%2?1:-1;return [[r,c-1],[r,c+1],[r-1,c],[r-1,c+shift],[r+1,c],[r+1,c+shift]].filter(([y,x])=>this.valid(y,x));}
  beginLevel(){
    this.top=R+6;this.grid=new Map();this.phase='playing';this.flight=null;this.misses=0;this.events=[];this.revision=(this.revision||0)+1;
    this.limit=Math.max(4,7-Math.ceil(this.level/3));
    const colors=Math.min(5,3+Math.floor((this.level-1)/3));
    const rowCount=Math.min(8,4+Math.floor((this.level-1)/2),Math.floor((this.danger-130-this.top)/GAP)+1);
    for(let r=0;r<Math.max(3,rowCount);r++)for(let c=0;c<(r%2?9:10);c++){
      // Adjacent pairs create openings for aimed matches, without clearing the board at setup.
      const color=(Math.floor(c/2)+Math.floor(r/2)+Math.floor(this.random()*2))%colors;
      this.grid.set(key(r,c),{r,c,color});
    }
    this.current=this.pickColor();this.next=this.pickColor();
  }
  pickColor(){const colors=[...new Set([...this.grid.values()].map(b=>b.color))];return colors[Math.floor(this.random()*colors.length)]??0;}
  aim(angle){return Math.max(-Math.PI+.18,Math.min(-.18,angle));}
  launch(angle){if(this.phase!=='playing'||this.flight)return false;angle=this.aim(angle);this.flight={...this.launcher,vx:Math.cos(angle),vy:Math.sin(angle),color:this.current,travel:0};return true;}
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
  update(dt){if(this.phase!=='playing'||!this.flight)return;this.flight.travel+=Math.max(0,Math.min(dt,.05))*680;while(this.flight&&this.flight.travel>=4){this.flight.travel-=4;this.move(this.flight,4);const hit=this.collision(this.flight);if(hit){const p=this.flight;this.flight=null;const slot=this.landing(p,hit);if(!slot){this.phase='over';this.events.push({type:'over'});return;}this.attach(slot.r,slot.c,p.color);}}}
  connected(start,sameColor=false){const visited=new Set(),todo=[start],color=this.grid.get(start)?.color;while(todo.length){const k=todo.pop();if(visited.has(k))continue;const b=this.grid.get(k);if(!b||(sameColor&&b.color!==color))continue;visited.add(k);for(const [r,c] of this.neighbors(b.r,b.c))todo.push(key(r,c));}return visited;}
  remove(keys,type){const bubbles=[];for(const k of keys){const b=this.grid.get(k);if(b){bubbles.push({...b,...this.position(b.r,b.c)});this.grid.delete(k);}}if(bubbles.length)this.events.push({type,bubbles});return bubbles.length;}
  attach(r,c,color){
    const k=key(r,c);if(!this.valid(r,c)||this.grid.has(k))throw new Error('Invalid bubble slot');this.grid.set(k,{r,c,color});const cluster=this.connected(k,true);
    if(cluster.size>=3){this.score+=this.remove(cluster,'pop')*10;const anchored=new Set();for(const [root,b] of this.grid){if(b.r===0&&!anchored.has(root))for(const n of this.connected(root))anchored.add(n);}const floating=[...this.grid.keys()].filter(n=>!anchored.has(n));this.score+=this.remove(floating,'fall')*20;}
    else this.misses++;
    if(!this.grid.size){this.score+=this.level*100;this.phase='won';this.events.push({type:'won'});}
    else {
      if(this.misses>=this.limit){this.misses=0;this.top+=GAP;this.events.push({type:'lower'});}
      if([...this.grid.values()].some(b=>this.position(b.r,b.c).y+R>=this.danger)){this.phase='over';this.events.push({type:'over'});}
      const colors=new Set([...this.grid.values()].map(b=>b.color));this.current=colors.has(this.next)?this.next:this.pickColor();this.next=this.pickColor();
    }
    this.revision++;
  }
  nextLevel(){if(this.phase!=='won')return false;this.level++;this.beginLevel();return true;}
  drainEvents(){return this.events.splice(0);}
}
