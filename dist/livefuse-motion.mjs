// SPDX-License-Identifier: GPL-3.0-or-later
import {W,stride,enemyStride} from './livefuse-engine.mjs';

// Visual history only. Sample once per simulation tick, even when multiple
// ticks fit in a display frame. Nothing here is written to a save or the engine.
const lifetime=19;
export class Motion {
  bursts=[];
  observe(game){
    const {tiles,ticks,cart}=game;
    if(this.map!==tiles){
      this.map=tiles;
      this.previous=tiles.slice();
      this.enemies=game.enemies;
      this.cart=cart;
      this.roll=null;
      this.bursts.length=0;
    }
    if(this.roll&&ticks-this.roll.start>=stride)this.roll=null;
    if(cart!==this.cart){
      this.roll=cart<0||this.cart<0?null:{from:this.cart,to:cart,start:ticks};
      this.cart=cart;
    }
    while(this.bursts.length&&ticks-this.bursts[0].start>=lifetime)this.bursts.shift();
    if(this.enemies!==game.enemies){
      for(const enemy of this.enemies){
        if(!enemy.hp)this.bursts.push({place:enemy.place,start:ticks,material:'enemy'});
      }
      this.enemies=game.enemies;
    }
    if(!game.events.includes('blast')&&!game.events.includes('bonus'))return;
    for(let i=0;i<tiles.length;i++){
      const before=this.previous[i];
      if(before===tiles[i])continue;
      this.previous[i]=tiles[i];
      if(before==='o')continue; // Already covered by the blast.
      this.bursts.push({place:i,start:ticks,material:before});
    }
  }
}

export function actorPose(actor,hero,subframe){
  const remaining=hero?actor.wait:actor.motion;
  const duration=hero?stride:enemyStride;
  const progress=1-Math.max(0,remaining-subframe)/duration;
  const x=actor.place%W,y=Math.floor(actor.place/W);
  const gait=remaining&&progress>=.12&&progress<.84?1+(x+y)%2:0;
  // One rounded offset for the whole sprite, including its shadow and badges.
  const drift=Math.round(24*(1-progress));
  return {
    x:x*24-(Math.abs(actor.dir)===1?drift*actor.dir:0),
    y:y*24-(Math.abs(actor.dir)===W?drift*actor.dir/W:0),
    gait,progress
  };
}

export function cartPose(place,roll,time){
  const moving=roll&&roll.to===place&&time>=roll.start&&time<roll.start+stride;
  const elapsed=moving?time-roll.start:stride;
  const from=moving?roll.from:place;
  const drift=Math.round(24*(1-elapsed/stride));
  return {
    x:place%W*24+(from%W-place%W)*drift,
    y:Math.floor(place/W)*24+(Math.floor(from/W)-Math.floor(place/W))*drift,
    wheel:moving?Math.floor(elapsed/2)%2:0
  };
}

const splinters=[[-.9,-1.1],[.6,-1.7],[-.38,-1.78],[.97,-.55],[-.82,-.38],[.22,-1]];
const wood=['#ffbb57','#bf5725'],stone=['#ffc787','#b66452'],steel=['#cee6ff','#5c8dc6'];
const crystal=['#e3ffff','#34edff'],cell=['#f7ffe1','#7dff5c'],gold=['#fff2a1','#ffae31'];
export function drawBursts(ctx,bursts,time,factory){
  for(const {place,start,material} of bursts){
    const age=time-start;
    if(age<0||age>=lifetime)continue;
    const loot='gfax'.includes(material);
    let palette=factory?steel:stone;
    if(material==='c')palette=wood;
    if(loot)palette=material==='g'?(factory?cell:crystal):gold;
    if(material==='enemy')palette=factory?crystal:gold;
    const cx=place%W*24+12,cy=Math.floor(place/W)*24+12;
    const count=material==='r'?3:6;
    for(let j=0;j<count;j++){
      const [vx,vy]=splinters[j];
      const x=Math.round(cx+vx*(age+2));
      const y=Math.round(cy+vy*age+(loot?0:.092*age*age));
      const size=age<8?3:age<14?2:1;
      ctx.fillStyle=palette[1];
      if(loot){
        ctx.fillRect(x-size,y,2*size+1,1);
        ctx.fillRect(x,y-size,1,2*size+1);
      }else{
        ctx.fillRect(x,y,size,size);
      }
      ctx.fillStyle=palette[0];
      ctx.fillRect(x,y,loot?1:size,1);
    }
  }
}
