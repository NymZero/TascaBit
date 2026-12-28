import {makeBricks} from './bricks-levels.mjs';
export const WIDTH=400, BALL_RADIUS=7;
const BONUS_ORDER=['M','L','E'];
const FIRST_DROP=6, DROP_INTERVAL=10, DROP_DELAY=10;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Swept circle against a rectangle expanded by the ball radius.
// The earliest contact is resolved before using the remaining frame time.
export function sweep(x,y,dx,dy,rect,r=BALL_RADIUS){
  const minX=rect.x-r,maxX=rect.x+rect.w+r,minY=rect.y-r,maxY=rect.y+rect.h+r;
  let enter=-Infinity,exit=Infinity,nx=0,ny=0;
  for(const [p,d,lo,hi,axis] of [[x,dx,minX,maxX,'x'],[y,dy,minY,maxY,'y']]){
    if(Math.abs(d)<1e-10){if(p<lo||p>hi)return null;continue;}
    const a=(lo-p)/d,b=(hi-p)/d,near=Math.min(a,b),far=Math.max(a,b);
    if(near>enter){enter=near;nx=axis==='x'?(d>0?-1:1):0;ny=axis==='y'?(d>0?-1:1):0;}
    exit=Math.min(exit,far);
  }
  if(enter<-.00001||enter>1||exit<Math.max(enter,0))return null;
  return {t:Math.max(0,enter),nx,ny};
}
export class BricksGame {
  constructor(height=700){this.height=height;this.score=0;this.level=1;this.lives=3;this.events=[];this.beginLevel();}
  get paddleY(){return this.height-94;}
  get speed(){return Math.min(550,310+(this.level-1)*25+this.hits*2);}
  get normalWidth(){return Math.max(76,100-(this.level-1)*3);}
  get ball(){return this.balls[0];}
  beginLevel(){
    this.hits=0;
    this.events=[];
    this.bricks=makeBricks(this.level);
    this.broken=0;
    this.dropCount=0;
    this.untilDrop=FIRST_DROP;
    this.dropDelay=0;
    this.paddle={x:WIDTH/2,target:WIDTH/2,w:this.normalWidth,h:16};
    this.serve();
  }
  clearBonuses(){
    this.capsules=[];
    this.beams=[];
    this.laserTime=0;
    this.wideTime=0;
    this.cooldown=0;
    this.paddle.w=this.normalWidth;
  }
  serve(){
    this.clearBonuses();
    this.phase='serve';
    this.balls=[{x:this.paddle.x,y:this.paddleY-BALL_RADIUS-2,vx:0,vy:0}];
  }
  movePaddle(x){if(Number.isFinite(x))this.paddle.target=clamp(x,this.paddle.w/2+4,WIDTH-this.paddle.w/2-4);}
  launch(){if(this.phase!=='serve')return false;const a=-Math.PI/2+(this.level%2?.25:-.25);this.ball.vx=Math.cos(a)*this.speed;this.ball.vy=Math.sin(a)*this.speed;this.phase='playing';return true;}
  continueLife(){if(this.phase!=='lost'||this.lives<=0)return false;this.serve();return true;}
  nextLevel(){if(this.phase!=='won')return false;this.level++;this.beginLevel();return true;}
  lose(){
    this.lives--;
    this.phase=this.lives>0?'lost':'over';
    this.clearBonuses();
    this.events.push({type:this.phase});
  }
  hitBrick(brick,source='ball'){
    if(!brick.hp || this.phase!=='playing')return;
    brick.hp--;
    this.hits++;
    this.events.push({type:brick.hp?'crack':'brick',brick:{...brick}});
    if(brick.hp)return;
    this.score+=10*brick.maxHp;
    this.broken++;
    if(this.broken===this.bricks.length){
      this.score+=this.level*100;
      this.phase='won';
      this.clearBonuses();
      this.events.push({type:'won'});
      return;
    }
    // Count only ball kills. A laser volley cannot feed the next bonus.
    // The budget and timer belong to the level and survive a lost life.
    if(source!=='ball'||this.dropCount>=BONUS_ORDER.length)return;
    if(this.untilDrop>0)this.untilDrop--;
    if(this.untilDrop||this.dropDelay>0||this.capsules.length)return;
    if(this.bricks.length-this.broken<3)return;
    const kind=BONUS_ORDER[(this.dropCount+this.level-1)%BONUS_ORDER.length];
    this.capsules.push({kind,x:brick.x+brick.w/2,y:brick.y+brick.h/2});
    this.dropCount++;
    this.untilDrop=DROP_INTERVAL;
    this.dropDelay=DROP_DELAY;
  }
  collect(kind){
    if(kind==='M'){
      // Balls already below the paddle cannot be recovered. Split a live
      // ball, or fire from the paddle if the capsule arrives just in time.
      const source=this.balls.find(b=>b.y<=this.paddleY-BALL_RADIUS);
      const x=source?.x??this.paddle.x;
      const y=source?.y??this.paddleY-BALL_RADIUS-2;
      if(!source)this.balls=[];
      const sign=source?.vx<0?-1:1;
      const spread=source && Math.abs(source.vx)>this.speed*.55 ? .24 : .97;
      for(const angle of [-sign*.68,sign*spread,sign*.15]){
        if(this.balls.length>=3)break;
        this.balls.push({x,y,vx:this.speed*Math.sin(angle),
          vy:(source?.vy>0?1:-1)*this.speed*Math.cos(angle)});
      }
    }else if(kind==='E'){
      this.wideTime=15;
      this.paddle.w=this.normalWidth*1.5;
      const edge=this.paddle.w/2+4;
      this.paddle.x=clamp(this.paddle.x,edge,WIDTH-edge);
      this.movePaddle(this.paddle.target);
    }else if(kind==='L'){
      this.laserTime=10;
      this.cooldown=0;
    }
    this.events.push({type:'bonus',kind});
  }
  updateBonuses(dt){
    this.dropDelay=Math.max(0,this.dropDelay-dt);
    if(this.wideTime>0){
      this.wideTime=Math.max(0,this.wideTime-dt);
      if(!this.wideTime)this.paddle.w=this.normalWidth;
    }
    const p=this.paddle;
    for(const item of this.capsules){
      item.y+=dt*145;
      if(item.y+9>=this.paddleY && item.y-9<=this.paddleY+p.h &&
         Math.abs(item.x-p.x)<=p.w/2+17){
        this.collect(item.kind);
        item.caught=true;
      }
    }
    if(this.capsules.length)this.capsules=this.capsules.filter(item=>!item.caught&&item.y<this.height+10);
    if(this.laserTime>0){
      this.laserTime=Math.max(0,this.laserTime-dt);
      this.cooldown-=dt;
      if(this.cooldown<=0){
        this.cooldown=.55;
        this.events.push({type:'laser'});
        for(const side of [-1,1])this.beams.push({x:p.x+side*(p.w/2-9),y:this.paddleY-6});
      }
    }
    for(const beam of this.beams){
      beam.y-=dt*760;
      // Rows are ordered top to bottom. Check the lowest intact brick first.
      const target=this.bricks.findLast(b=>b.hp && beam.x>=b.x-2 && beam.x<=b.x+b.w+2 &&
        beam.y<=b.y+b.h && beam.y+18>=b.y);
      if(target){
        beam.hit=true;
        this.hitBrick(target,'laser');
        if(this.phase==='won')return;
      }
    }
    if(this.beams.length)this.beams=this.beams.filter(beam=>!beam.hit&&beam.y>-18);
  }
  update(dt){
    if(this.phase!=='playing'&&this.phase!=='serve')return;
    let left=clamp(dt,0,.05);
    while(left>1e-8){
      const step=Math.min(left,1/180);
      left-=step;
      this.paddle.x+=clamp(this.paddle.target-this.paddle.x,-1500*step,1500*step);
      if(this.phase==='serve'){
        this.ball.x=this.paddle.x;
        continue;
      }
      for(const ball of this.balls){
        this.advance(ball,step);
        if(this.phase==='won')return;
      }
      if(this.balls.some(b=>b.y-BALL_RADIUS>this.height)){
        this.balls=this.balls.filter(b=>b.y-BALL_RADIUS<=this.height);
        if(!this.balls.length){this.lose();return;}
        this.events.push({type:'ball-out'});
      }
      this.updateBonuses(step);
      if(this.phase==='won')return;
    }
  }
  advance(b,dt){
    let remaining=dt;
    for(let pass=0;pass<6&&remaining>1e-8&&this.phase==='playing';pass++){
      const dx=b.vx*remaining,dy=b.vy*remaining;let hit=null;
      const offer=h=>{if(h&&h.t>=0&&h.t<=1&&(!hit||h.t<hit.t-1e-9))hit=h;};
      if(dx<0)offer({t:(BALL_RADIUS-b.x)/dx,nx:1,ny:0,type:'wall'});
      if(dx>0)offer({t:(WIDTH-BALL_RADIUS-b.x)/dx,nx:-1,ny:0,type:'wall'});
      if(dy<0)offer({t:(BALL_RADIUS-b.y)/dy,nx:0,ny:1,type:'wall'});
      if(dy>0&&b.y<=this.paddleY-BALL_RADIUS+.01){const t=(this.paddleY-BALL_RADIUS-b.y)/dy;const x=b.x+dx*t;if(x>=this.paddle.x-this.paddle.w/2-BALL_RADIUS&&x<=this.paddle.x+this.paddle.w/2+BALL_RADIUS)offer({t,nx:0,ny:-1,type:'paddle'});}
      for(const brick of this.bricks){if(!brick.hp)continue;const h=sweep(b.x,b.y,dx,dy,brick);if(h)offer({...h,type:'brick',brick});}
      if(!hit){b.x+=dx;b.y+=dy;remaining=0;}else{
        b.x+=dx*hit.t;b.y+=dy*hit.t;remaining*=1-hit.t;
        if(hit.type==='wall')this.events.push({type:'wall'});
        if(hit.type==='paddle'){
          const offset=clamp((b.x-this.paddle.x)/(this.paddle.w/2),-1,1),a=offset*1.1;let vx=Math.sin(a)*this.speed;
          if(Math.abs(vx)<45)vx=(b.vx<0?-1:1)*45;b.vx=vx;b.vy=-Math.sqrt(this.speed*this.speed-vx*vx);this.events.push({type:'paddle',x:b.x,y:b.y});
        }else{
          if(hit.nx)b.vx=-b.vx;if(hit.ny)b.vy=-b.vy;
          if(hit.type==='brick'){
            this.hitBrick(hit.brick);
            const magnitude=Math.hypot(b.vx,b.vy);
            b.vx=b.vx/magnitude*this.speed;
            b.vy=b.vy/magnitude*this.speed;
          }
        }
        b.x+=hit.nx*.03;b.y+=hit.ny*.03;
      }
    }
  }
  drainEvents(){return this.events.splice(0);}
}
