export const W=400,H=720,R=8;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function closest(x,y,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1);return{x:ax+t*dx,y:ay+t*dy,t};}
export class PinballGame{
  constructor(){this.score=0;this.lives=3;this.events=[];this.time=0;this.left=false;this.right=false;this.flippers=[{x:105,y:606,angle:.43,rest:.43,up:-.52,length:62,omega:0},{x:265,y:606,angle:Math.PI-.43,rest:Math.PI-.43,up:Math.PI+.52,length:62,omega:0}];
    this.flippers.push({x:93,y:292,angle:-.35,rest:-.35,up:-1.25,length:40,omega:0,side:0},{x:320,y:397,angle:Math.PI+.35,rest:Math.PI+.35,up:Math.PI+1.25,length:40,omega:0,side:1});
    this.ramps=[{name:'sinistra',entry:{x:143,y:235},path:[[143,235],[150,170],[123,105],[80,100],[57,151],[48,265],[43,390],[54,470],[62,565],[125,583]],cool:0},{name:'destra',entry:{x:278,y:321},path:[[278,321],[290,250],[305,170],[294,106],[253,88],[219,117],[240,166],[306,238],[326,365],[316,466],[308,565],[245,583]],cool:0}];
    this.rails=[[22,480,22,158],[22,158,57,62],[57,62,100,26],[100,26,300,26],[300,26,345,62],[345,62,382,158],[382,158,382,702],[350,190,350,700],[28,458,70,548],[70,548,105,606],[334,458,300,548],[300,548,265,606]];
    this.slings=[[40,485,126,535],[126,535,82,568],[82,568,40,485],[330,485,244,535],[244,535,288,568],[288,568,330,485]];this.launchGate=[350,190,382,174];this.gateClosed=false;this.slingState=[{armed:true,cool:0},{armed:true,cool:0}];
    this.bumpers=[{x:87,y:351,r:22,flash:0,cool:0},{x:149,y:324,r:22,flash:0,cool:0},{x:117,y:401,r:22,flash:0,cool:0}];
    this.targets=[174,205,236,267].map(x=>({x,y:196,r:13,lit:false,cool:0}));this.tokens=[{x:190,y:276},{x:227,y:374},{x:188,y:460}].map(p=>({...p,lit:false,cool:0}));this.special=null;
    this.nextRamp=0;
    this.skill={x:175,y:99};
    this.serve();
  }
  get ride(){return this.ball.ride??null;}
  get balls(){return this.extra?[this.ball,this.extra]:[this.ball];}
  serve(){
    this.extra=null;
    this.skillTime=0;
    this.nudges=[];
    this.combo=null;
    this.ramps.forEach(r=>r.cool=0);
    this.phase='serve';this.gateClosed=false;this.slingState.forEach(s=>{s.armed=true;s.cool=0;});this.ball={x:368,y:658,vx:0,vy:0};this.left=false;this.right=false;}
  setFlippers(left,right){this.left=!!left;this.right=!!right;}
  launch(power=.55){
    if(this.phase!=='serve')return false;
    this.phase='playing';
    this.ball.vy=-(870+320*clamp(power,0,1));
    this.skillTime=1.65;
    this.events.push({type:'launch'});
    return true;
  }
  nudge(direction=1){
    if(this.phase!=='playing'||!this.gateClosed||this.time-this.nudges.at(-1)<.32)return false;
    this.nudges.push(this.time);
    if(this.nudges.length>=3){
      this.events.push({type:'tilt'});
      this.extra=null;
      this.lose();
    }else{
      for(const b of this.balls)if(!b.ride){
        b.vx+=Math.sign(direction)*95;
        b.vy-=90;
      }
      this.events.push({type:'nudge'});
    }
    return true;
  }
  enterRamp(b,ramp){
    const index=this.ramps.indexOf(ramp);
    b.ride={ramp,distance:0,speed:clamp(Math.hypot(b.vx,b.vy),410,680)};
    const {x,y}=ramp.entry;
    this.add(500,'ramp',x,y);
    if(this.combo&&this.combo.next===index){
      this.add(2000,'jackpot',185,355);
      this.combo=null;
    }else this.combo={next:1-index,until:this.time+8};
    if(index===this.special&&!this.extra){
      this.special=null;
      // The second ball drops from the top lane while the first rides the wireform.
      this.extra={x:184,y:54,vx:index?-165:165,vy:130};
      this.events.push({type:'multiball'});
    }
  }
  continueBall(){if(this.phase!=='lost'||this.lives<=0)return false;this.serve();return true;}
  lose(){this.combo=null;this.skillTime=0;this.lives--;this.phase=this.lives>0?'lost':'over';this.left=false;this.right=false;this.events.push({type:this.phase});}
  add(points,type,x,y){this.score+=points;this.events.push({type,points,x,y});}
  segment(segment,radius=4,bounce=.82,surface={vx:0,vy:0},b=this.ball){
    const p=closest(b.x,b.y,...segment),dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy),limit=R+radius;if(d>=limit)return null;
    let nx=dx/(d||1),ny=dy/(d||1);if(d<.001){const sx=segment[2]-segment[0],sy=segment[3]-segment[1],len=Math.hypot(sx,sy)||1;nx=-sy/len;ny=sx/len;if(b.vx*nx+b.vy*ny>0){nx=-nx;ny=-ny;}}
    b.x=p.x+nx*(limit+.04);b.y=p.y+ny*(limit+.04);const vn=(b.vx-surface.vx)*nx+(b.vy-surface.vy)*ny;if(vn<0){b.vx-=(1+bounce)*vn*nx;b.vy-=(1+bounce)*vn*ny;}
    return {nx,ny,approaching:vn<0,speed:-vn,point:p};
  }
  sling(index,dt,b=this.ball){
    const edges=this.slings.slice(index*3,index*3+3),state=this.slingState[index];

    const winding=index===0?1:-1;
    const inside=edges.every(([ax,ay,bx,by])=>winding*((bx-ax)*(b.y-ay)-(by-ay)*(b.x-ax))>=0);
    let nearest=null;
    edges.forEach((edge,i)=>{const p=closest(b.x,b.y,...edge),d=Math.hypot(b.x-p.x,b.y-p.y);if(!nearest||d<nearest.d)nearest={edge,i,p,d};});
    if(!inside&&nearest.d>R+18&&state.cool===0)state.armed=true;
    if(!inside&&nearest.d>=R+3)return;
    const {edge,i,p,d}=nearest,dx=edge[2]-edge[0],dy=edge[3]-edge[1],len=Math.hypot(dx,dy);
    // Resolve a solid triangle once, including accidental penetration at a corner.
    const nx=inside||d<.001?winding*dy/len:(b.x-p.x)/d;
    const ny=inside||d<.001?-winding*dx/len:(b.y-p.y)/d;
    b.x=p.x+nx*(R+3+.04);b.y=p.y+ny*(R+3+.04);
    const incoming=-(b.vx*nx+b.vy*ny);
    if(incoming>0){b.vx+=1.45*incoming*nx;b.vy+=1.45*incoming*ny;}
    // Only the upper, playfield-facing rubber fires; the underside is passive.
    if(i===0&&incoming>90&&state.armed&&state.cool===0){
      b.vx=index===0?Math.max(b.vx,220):Math.min(b.vx,-220);
      b.vy=Math.min(b.vy,-420);state.armed=false;state.cool=.3;
      this.add(10,'sling',p.x,p.y);
    }
  }
  circle(obstacle,boost=0,b=this.ball){const dx=b.x-obstacle.x,dy=b.y-obstacle.y,d=Math.hypot(dx,dy),limit=R+obstacle.r;if(d>=limit)return false;const nx=d?dx/d:0,ny=d?dy/d:-1;b.x=obstacle.x+nx*(limit+.1);b.y=obstacle.y+ny*(limit+.1);const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.8*vn*nx;b.vy-=1.8*vn*ny;}const outgoing=b.vx*nx+b.vy*ny;if(outgoing<boost){b.vx+=(boost-outgoing)*nx;b.vy+=(boost-outgoing)*ny;}return true;}
  update(dt){if(!['serve','playing'].includes(this.phase))return;let remaining=clamp(dt,0,.05);while(remaining>1e-8&&['serve','playing'].includes(this.phase)){const step=Math.min(remaining,1/360);remaining-=step;this.step(step);}}
  step(dt){
    this.time+=dt;for(const p of [...this.bumpers,...this.targets,...this.tokens]){p.cool=Math.max(0,p.cool-dt);if(p.flash)p.flash=Math.max(0,p.flash-dt);}
    this.flippers.forEach((f,i)=>{const target=((f.side??i)===0?this.left:this.right)?f.up:f.rest,old=f.angle;f.angle+=clamp(target-f.angle,-15*dt,15*dt);f.omega=(f.angle-old)/dt;});
    if(this.phase!=='playing')return;
    this.skillTime=Math.max(0,this.skillTime-dt);
    if(this.combo&&this.time>=this.combo.until)this.combo=null;
    if(this.nudges.length&&this.time-this.nudges[0]>=5)this.nudges.shift();
    for(const ramp of this.ramps)ramp.cool=Math.max(0,ramp.cool-dt);
    for(const sling of this.slingState)sling.cool=Math.max(0,sling.cool-dt);
    const second=this.extra;
    this.move(this.ball,dt);
    if(second)this.move(second,dt);
    if(this.extra){
      this.collideBalls();
      if(this.extra.y>H+R||this.ball.y>H+R){
        if(this.ball.y>H+R)this.ball=this.extra;
        this.extra=null;
        this.events.push({type:'single'});
      }
    }
    if(this.ball.y>H+R)this.lose();
  }
  collideBalls(){
    const a=this.ball,b=this.extra;
    if(a.ride||b.ride)return;
    const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if(d>=2*R)return;
    const nx=d?dx/d:1,ny=d?dy/d:0,overlap=R-d/2;
    a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
    const impact=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
    if(impact<=0)return;
    a.vx-=nx*impact*.96;a.vy-=ny*impact*.96;
    b.vx+=nx*impact*.96;b.vy+=ny*impact*.96;
    if(impact>110)this.events.push({type:'metal'});
  }
  move(b,dt){
    if(b.ride){
      const ride=b.ride,path=ride.ramp.path;
      ride.distance+=ride.speed*dt;
      let distance=ride.distance;
      for(let i=1;i<path.length;i++){
        const a=path[i-1],z=path[i],dx=z[0]-a[0],dy=z[1]-a[1],len=Math.hypot(dx,dy);
        if(distance<=len){
          const t=distance/len;
          b.x=a[0]+dx*t;b.y=a[1]+dy*t;
          ride.speed=clamp(ride.speed+220*dt*dy/len,330,680);
          return;
        }
        distance-=len;
      }
      const end=path.at(-1);
      b.x=end[0];b.y=end[1];
      b.vx=ride.ramp===this.ramps[0]?90:-90;b.vy=ride.speed*.33;
      ride.ramp.cool=1;b.ride=null;return;
    }
    if(this.skillTime&&Math.hypot(b.x-this.skill.x,b.y-this.skill.y)<6){
      this.add(750,'skill',this.skill.x,this.skill.y);
      this.skillTime=0;
    }
    for(const ramp of this.ramps){
      if(!ramp.cool&&b.vy<-180&&Math.abs(b.x-ramp.entry.x)<17&&Math.abs(b.y-ramp.entry.y)<14){
        this.enterRamp(b,ramp);return;
      }
    }
    b.vy+=510*dt;b.vx*=Math.exp(-.035*dt);b.x+=b.vx*dt;b.y+=b.vy*dt;
    for(const rail of this.rails){
      const hit=this.segment(rail,4,.9,undefined,b);
      if(hit?.speed>160)this.events.push({type:'metal'});
    }
    // Close only after the entire ball has cleared the one-way launch gate.
    if(!this.gateClosed&&b.y<160)this.gateClosed=true;
    if(this.gateClosed)this.segment(this.launchGate,4,.65,undefined,b);
    for(let i=0;i<2;i++)this.sling(i,dt,b);
    for(const bumper of this.bumpers)if(this.circle(bumper,640,b)&&bumper.cool<=0){bumper.cool=.12;bumper.flash=.18;this.add(100,'bumper',bumper.x,bumper.y);}
    for(const target of this.targets)if(this.circle(target,190,b)&&target.cool<=0){target.cool=.35;if(!target.lit){target.lit=true;this.add(75,'letter',target.x,target.y);}if(this.targets.every(t=>t.lit)){this.add(1000,'mission',185,170);
      if(this.special===null&&!this.extra){
        this.special=this.nextRamp;
        this.nextRamp=1-this.nextRamp;
      }
      this.targets.forEach(t=>{t.lit=false;t.cool=1.2;});}}
    for(const token of this.tokens)if(!token.lit&&token.cool<=0&&Math.hypot(b.x-token.x,b.y-token.y)<R+14){token.lit=true;token.cool=.8;this.add(50,'token',token.x,token.y);if(this.tokens.every(t=>t.lit)){this.add(300,'collection',185,395);this.tokens.forEach(t=>{t.lit=false;t.cool=1;});}}
    for(const f of this.flippers){
      const tx=f.x+Math.cos(f.angle)*f.length,ty=f.y+Math.sin(f.angle)*f.length;
      const p=closest(b.x,b.y,f.x,f.y,tx,ty);
      const surface={vx:-f.omega*(p.y-f.y),vy:f.omega*(p.x-f.x)};
      const rising=f.omega*(f.up-f.rest)>0;
      const hit=this.segment([f.x,f.y,tx,ty],10,rising?.52:.48,surface,b);
      // A late tip shot is faster. A falling bat must never fire a ball upwards.
      if(hit?.approaching&&hit.ny<-.15&&rising){
        b.vy=Math.min(b.vy,-310-220*p.t);
        this.events.push({type:'flip'});
      }
    }
    const speed=Math.hypot(b.vx,b.vy);if(speed>1200){b.vx*=1200/speed;b.vy*=1200/speed;}
    // Guard against numerical escapes past the outside rails; the bottom stays open.
    if(b.x<R+6){b.x=R+6;b.vx=Math.abs(b.vx);}if(b.x>W-R-6){b.x=W-R-6;b.vx=-Math.abs(b.vx);}if(b.y<R){b.y=R;b.vy=Math.abs(b.vy);}

  }
  drainEvents(){return this.events.splice(0);}
}
