// SPDX-License-Identifier: GPL-3.0-or-later
// All positions use total metres. Stage boundaries join on a straight.
export const LENGTH=1400, LANE=3.6, RANGE=360;
const starts=[0,LENGTH,3000,4750,6650,8650];
const cache=new Map();
export function stageAt(s){
  if(s<8650){
    for(let i=1;i<starts.length;i++)if(s<starts[i])return i;
  }
  return 6+Math.floor((s-8650)/2100);
}

export function stageInfo(stage){
  if(cache.has(stage))return cache.get(stage);
  const level=Math.min(stage,6);
  const start=starts[level-1]+(stage-level)*2100;
  const length=(starts[level]??start+2100)-start;
  const top=(170+level*10)/3.6;
  const turns=[],hills=[];
  if(stage===1){
    turns.push([22,80,520],[-21,760,1200]);
    hills.push([14,380,920]);
  }else{
    // Independent of the traffic seed. Each module has zero slope and
    // curvature at both ends, including the view beyond the next gate.
    let seed=Math.imul(stage,2654435761)>>>0;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const count=level<5?3:4,span=(length-180)/count;
    let sign=stage%2?-1:1;
    for(let i=0;i<count;i++){
      const a=start+80+span*i;
      turns.push([sign*(15+level+random()*5),a,a+span-20]);
      if(random()<.8)sign*=-1;
    }
    const crests=level>=4?[.30,.71]:[.42+.18*random()];
    for(const fraction of crests){
      const center=start+length*fraction;
      hills.push([8+random()*3,center-320,center+320]);
    }
  }
  const info={stage,level,start,length,end:start+length,top,turns,hills};
  if(cache.size>=4)cache.delete(cache.keys().next().value);
  cache.set(stage,info);
  return info;
}

function bump(s,a,b){
  const t=(2*s-a-b)/(b-a);
  return Math.max(0,1-t*t)**3;
}
function slope(s,a,b){
  const t=(2*s-a-b)/(b-a);
  return -12*t*Math.max(0,1-t*t)**2/(b-a);
}
function sample(s,field,fn){
  const features=stageInfo(stageAt(s))[field];
  for(const feature of features)if(s>feature[1]&&s<feature[2])return feature[0]*fn(s,feature[1],feature[2]);
  return 0;
}
export const lateral=s=>sample(s,'turns',bump);
export const heading=s=>sample(s,'turns',slope);
export const height=s=>sample(s,'hills',bump);
export const grade=s=>sample(s,'hills',slope);
export const curvature=s=>heading(s+.5)-heading(s-.5);

export function camera(p,u,horizon=168){
  const x=lateral(p),y=height(p),dx=heading(p),dy=grade(p);
  function project(s,offset=0){
    const d=s-p;
    if(d<-.601)return null;
    const k=360/(d+3.6);
    return {s,k,x:200+k*(lateral(s)-x-d*dx+offset-.9*u),
      y:horizon+k*(2.76-height(s)+y+d*dy)};
  }
  return {project,dx,dy};
}

// Visit the visible part of each interval near to far. Keep the horizon
// reached before each interval so a crest can clip just the wheels of a car.
export function scanRoad(cam,p,bottom,limits,draw){
  let a=cam.project(p-.6),clip=bottom;
  const first=Math.floor(a.s/2)*2+2;
  for(let i=0,s=first;s<=p+RANGE;i++,s+=2){
    const b=cam.project(s);
    limits[i]=clip;
    if(b.y<clip){
      draw(a,b,clip);
      clip=b.y;
    }
    a=b;
  }
  return first;
}
