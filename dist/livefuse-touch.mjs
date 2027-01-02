// SPDX-License-Identifier: GPL-3.0-or-later
import {W} from './livefuse-engine.mjs';

// A small overlap between the four sectors lets a thumb track a straight
// line without oscillating between directions near the diagonal.
function axis(dx,dy,previous){
  const x=Math.abs(dx),y=Math.abs(dy);
  if(Math.abs(previous)===1&&y<x*1.22)return Math.sign(dx);
  if(Math.abs(previous)===W&&x<y*1.22)return W*Math.sign(dy);
  return x>y?Math.sign(dx):W*Math.sign(dy);
}

export function padDirection(x,y,rect,previous=0){
  if(!(rect.width>0&&rect.height>0))return 0;
  const dx=2*(x-rect.left)/rect.width-1,dy=2*(y-rect.top)/rect.height-1;
  const reach=Math.max(Math.abs(dx),Math.abs(dy));
  if(reach<.21||reach>1.16)return 0;
  return axis(dx,dy,previous);
}

// Each pointer owns one gesture. A drag cannot become a tap again, even
// after crossing the starting point. A second finger can plant while moving.
export class TouchSteering {
  pointers=new Map();
  direction=0;
  down(id,x,y,now){
    if(this.pointers.size>=2||this.pointers.has(id))return false;
    const steer=!this.pointers.size;
    this.pointers.set(id,{x,y,now,steer,drag:false});
    return true;
  }
  move(id,x,y){
    const p=this.pointers.get(id);
    if(!p)return;
    const dx=x-p.x,dy=y-p.y;
    const reach=Math.max(Math.abs(dx),Math.abs(dy));
    if(reach<10){
      if(p.steer&&this.direction&&reach<7){
        this.direction=0;
        return 0;
      }
      return;
    }
    p.drag=true;
    if(!p.steer)return;
    const dir=axis(dx,dy,this.direction);
    // Let the origin follow a long drag so reversing takes a short stroke.
    if(reach>21){
      p.x=x-dx*21/reach;
      p.y=y-dy*21/reach;
    }
    if(this.direction===dir)return;
    this.direction=dir;
    return dir;
  }
  up(id,x,y,now){
    const p=this.pointers.get(id);
    if(!p)return false;
    this.move(id,x,y);
    this.cancel(id);
    return !p.drag&&now-p.now<260;
  }
  cancel(id){
    const steering=this.pointers.get(id)?.steer;
    this.pointers.delete(id);
    if(steering)this.direction=0;
    return steering;
  }
  clear(){this.direction=0;this.pointers.clear()}
}
