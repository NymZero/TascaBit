// SPDX-License-Identifier: GPL-3.0-or-later
import {stageInfo,curvature} from './racing-road.mjs';
import {startTraffic,advanceTraffic,fillTraffic,contact} from './racing-traffic.mjs';

export const HZ=120, STEP=1/HZ, LIMIT=40;
const approach=(x,goal,amount)=>x+Math.max(-amount,Math.min(amount,goal-x));
const clamp=(x,limit)=>Math.max(-limit,Math.min(limit,x));
const EPSILON=1e-7;
const ratios=[0,119,70,47,37,29];

export class RivieraRun{
  constructor(seed=1987){
    this.phase='ready';
    this.ticks=0;
    this.deadline=LIMIT*HZ;
    this.stage=1;
    this.seed=seed>>>0;
    this.serial=0;
    this.x=this.target=this.distance=this.speed=this.steer=0;
    this.score=this.bonus=this.passes=this.chain=this.cooldown=this.peak=0;
    this.lastPass=-Infinity;
    this.events=[];
    this.traffic=[];
    this.impactSide=0;
    this.timeBonus=0;
    startTraffic(this);
  }
  get course(){return stageInfo(this.stage)}
  get remaining(){return Math.max(0,(this.deadline-this.ticks)/HZ)}
  get meters(){return this.course.end-this.distance}
  get kmh(){return this.speed*3.6}
  get gear(){
    const v=this.kmh;
    return v<48?1:v<88?2:v<133?3:v<170?4:5;
  }
  get rpm(){return Math.min(7800,950+this.kmh*ratios[this.gear])}
  start(){if(this.phase==='ready')this.phase='running'}
  release(){this.target=this.x;this.steer=0}
  drag(delta){
    if(this.phase==='running')this.target=clamp(this.target+delta,5.55);
  }
  hit(side,event){
    this.speed=Math.min(this.speed,(event==='scrape'?90:40)/3.6);
    this.cooldown=.95;
    this.chain=0;
    this.impactSide=-side;
    this.target=clamp(this.x+side*.85,4.4);
    this.events.push(event);
  }

  move(direction,dt){
    const from=this.distance,prev=this.x;
    this.cooldown=Math.max(0,this.cooldown-dt);
    const drift=clamp(-curvature(from)*this.speed*this.speed*.115,1.05)*dt;
    this.target=clamp(this.target+drift+direction*8*dt,5.55);
    this.x=approach(this.x,this.target,8*dt);
    this.steer+=((this.x-prev)/(8*dt)-this.steer)*.14;
    const edge=Math.abs(this.x);
    if(edge>=5.54&&!this.cooldown)this.hit(-Math.sign(this.x),'edge');
    const top=edge>4.5?25:this.course.top;
    const oldSpeed=this.speed;
    this.speed=approach(oldSpeed,top,dt*(oldSpeed>top?25:12.5));
    this.peak=Math.max(this.peak,this.kmh);
    this.distance+=(this.speed+oldSpeed)*dt/2;

    advanceTraffic(this,dt,HZ);
    let first=null;
    for(const v of this.traffic){
      if(v.passed||v.s-this.distance>7)continue;
      const hit=contact(v,from,this.distance,prev,this.x);
      if(hit&&(!first||hit.enter<first.enter))first=hit;
    }
    if(first){
      const {v,side,length,width,rear}=first;
      if(rear){
        // Maintain a real following gap, including during protection.
        this.distance=Math.max(from,v.s-length);
        this.speed=Math.min(this.speed,v.speed);
      }else{
        this.x=clamp(v.x+side*width,5.55);
      }
      if(!v.hit&&!this.cooldown)this.hit(side,rear?'impact':'scrape');
      v.hit=true;
    }
    for(const v of this.traffic){
      if(v.passed||this.distance-v.s<(4.1+v.length)/2)continue;
      v.passed=true;
      if(v.hit)continue;
      this.chain=this.ticks-this.lastPass<=4*HZ?Math.min(3,this.chain+1):1;
      this.lastPass=this.ticks;
      this.bonus+=this.chain*100;
      this.passes++;
      this.events.push('pass');
    }
    while(this.traffic[0]?.passed)this.traffic.shift();
    fillTraffic(this);
  }

  step(direction=0){
    if(this.phase!=='running')return;
    const before=this.distance,gate=this.course.end;
    const time=this.deadline-this.ticks;
    const fraction=Math.min(1,time);
    this.ticks++;
    this.move(direction,fraction*STEP);

    // Time is stored in ticks. Interpolate the instant of crossing so the
    // reserve cap is applied at the gate and a tie beats the timer.
    if(this.distance>=gate-EPSILON){
      const elapsed=fraction*Math.min(1,(gate-before)/(this.distance-before));
      const crossing=this.ticks-1+elapsed;
      if(Math.abs(this.distance-gate)<EPSILON)this.distance=gate;
      this.stage++;
      this.bonus+=500;
      const extended=Math.min(this.deadline+35*HZ,crossing+50*HZ);
      this.timeBonus=(extended-this.deadline)/HZ;
      this.deadline=extended;
      this.events.push('checkpoint');
      if(fraction<1)this.move(direction,(1-fraction)*STEP);
    }else if(time<=1+EPSILON){
      this.deadline=this.ticks;
      this.phase='over';this.events.push('over');
    }else if(this.remaining<=10&&Math.ceil(time/HZ)>Math.ceil(this.remaining)){
      this.events.push('warning');
    }
    this.score=Math.floor(this.distance)+this.bonus;
  }
}
