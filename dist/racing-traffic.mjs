// SPDX-License-Identifier: GPL-3.0-or-later
import {camera,LANE,RANGE,stageAt,stageInfo} from './racing-road.mjs';

// Dimensions in metres, then cruising speed relative to a truck.
export const models={
  hatch:[1.76,3.55,3],sedan:[1.84,4.35,4],coupe:[1.90,4.15,6],
  van:[2.04,5.25,2],truck:[2.30,7.40,0]
};
const names=Object.keys(models);
const lanes=[-1,0,1];
const reaction=.8,laneTime=LANE/8;
const spacing=[103,100,98,96,94,92];
const warning=1.15,change=1.25;
export function laneProgress(ticks,hz){
  return Math.max(0,Math.min(1,(ticks-Math.round(warning*hz))/(change*hz)));
}

function random(run){
  run.seed=(Math.imul(run.seed,1664525)+1013904223)>>>0;
  return run.seed/4294967296;
}

function add(run,model,s,lane,to,speed,group){
  const [width,length]=models[model];
  run.traffic.push({
    id:++run.serial,group,model,width,length,lane,to,
    s,x:lane*LANE,prevS:s,prevX:lane*LANE,cruise:speed,speed,
    signal:0,signalStart:null,hit:false,passed:false
  });
}

export function startTraffic(run){
  // The two opening cars leave the middle free while the driver accelerates.
  add(run,'hatch',26,1,1,14,1);
  add(run,'sedan',50,-1,-1,17,2);
  add(run,'coupe',135,-1,0,22,3);
  fillTraffic(run);
}

// Conservative occupancy: reserve both lanes of every planned manoeuvre
// for the entire encounter. Between successive rows allow time to react,
// cross the intervening lanes and clear both bumpers at maximum closure.
export function exits(previous,occupied,space,closing){
  return lanes.filter(lane=>!occupied.includes(lane)&&previous.some(from=>
    (space-12)/closing>=reaction+Math.abs(from-lane)*laneTime+.25));
}

export function fillTraffic(run){
  // A new group always enters beyond the far clipping plane. The queue
  // is ordered from the nearest group to the furthest, never by score.
  while(run.traffic.length&&run.traffic.at(-1).s<run.distance+RANGE+1){
    const tail=run.traffic.at(-1);
    const {level,top}=stageInfo(stageAt(tail.s+100));
    const gap=spacing[level-1]+Math.floor((18-level*2)*random(run));
    const s=tail.s+gap;
    const before=run.traffic.filter(v=>v.group===tail.group);
    const open=lanes.filter(l=>before.every(v=>l!==v.lane&&l!==v.to));
    let lane,to,pair,free;
    for(let attempt=0;attempt<5;attempt++){
      lane=Math.floor(random(run)*3)-1;
      pair=level>1&&random(run)<.08*level;
      const move=!pair&&random(run)<.16+.055*level;
      to=lane;
      if(pair)to=lanes.filter(l=>l!==lane)[Math.floor(random(run)*2)];
      else if(move)to=lane===0?(random(run)<.5?-1:1):0;
      free=exits(open,[lane,to],spacing[level-1],top-(16+level));
      if(free.length)break;
    }
    // A rejected row costs space, never a blocked lane.
    if(!free.length){lane=open[0]===1?-1:1;to=lane;pair=false}
    const model=names[Math.floor(random(run)*names.length)];
    const speed=16+level+models[model][2];
    add(run,model,s,lane,pair?lane:to,speed,tail.group+1);
    if(pair){
      const other=names.filter(name=>name!==model)[Math.floor(random(run)*(names.length-1))];
      add(run,other,s,to,to,speed,tail.group+1);
    }
  }
}

function visible(p,s){
  const view=camera(p,0);
  const target=view.project(s).y;
  for(let m=p+4;m<s;m+=4)if(view.project(m).y<target)return false;
  return true;
}

function manoeuvre(run,v,hz){
  if(v.to===v.lane)return;
  if(v.signalStart===null){
    const closing=stageInfo(stageAt(v.s)).top-v.speed;
    const gap=v.s-run.distance;
    if(gap>closing*(warning+change+1.6)+8)return;
    // Do not start a hidden manoeuvre or cut in close after a crest.
    if(gap<closing*(warning+change+1.4)+6||!visible(run.distance,v.s)){
      v.to=v.lane;
      return;
    }
    v.signalStart=run.ticks;
    v.signal=v.to-v.lane;
  }
  const t=laneProgress(run.ticks-v.signalStart,hz);
  v.x=LANE*(v.lane+(v.to-v.lane)*t*t*(3-2*t));
  if(t===1){v.lane=v.to;v.signal=0}
}

export function advanceTraffic(run,seconds,hz){
  let leader;
  for(let i=run.traffic.length-1;i>=0;i--){
    const v=run.traffic[i];
    v.prevS=v.s;v.prevX=v.x;
    v.speed=v.cruise;
    if(leader){
      // A faster vehicle eases off behind the next group. The opening
      // stretch has closer traffic in separate, non-converging lanes.
      if(v.group===leader.group)v.speed=leader.speed;
      else if(v.group>=3){
        const room=leader.s-v.s-spacing[stageInfo(stageAt(leader.s)).level-1];
        v.speed=Math.min(v.cruise,Math.max(0,room/seconds));
      }
    }
    v.s+=v.speed*seconds;
    manoeuvre(run,v,hz);
    leader=v;
  }
}

// Entry/exit fractions for a moving point against an expanded rectangle.
// A graze exactly on an edge, moving away, is not a second contact.
export function contact(v,from,to,left,right){
  const length=(4.1+v.length)/2,width=.88+v.width/2;
  const z=v.prevS-from,x=v.prevX-left;
  const dz=v.s-to-z,dx=v.x-right-x;
  // A bumper stopped exactly at the boundary can be a few ulps inside
  // after subtracting the two world positions. Ignore separating motion.
  if((Math.abs(z)>=length-1e-7&&z*dz>=0)||
     (Math.abs(x)>=width-1e-7&&x*dx>=0))return null;
  const enterZ=dz?(-Math.sign(dz)*length-z)/dz:-Infinity;
  const exitZ=dz?(Math.sign(dz)*length-z)/dz:Infinity;
  const enterX=dx?(-Math.sign(dx)*width-x)/dx:-Infinity;
  const exitX=dx?(Math.sign(dx)*width-x)/dx:Infinity;
  const enter=Math.max(0,enterZ,enterX);
  if(enter>=Math.min(1,exitZ,exitX))return null;
  const rear=enterZ>=enterX&&z>=length-1e-7;
  return {v,enter,rear,length,width,side:x+dx*enter>=0?-1:1};
}
