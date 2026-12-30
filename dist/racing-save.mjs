// SPDX-License-Identifier: GPL-3.0-or-later
import {HZ,LIMIT} from './racing-engine.mjs';
import {LANE,RANGE,stageAt,stageInfo} from './racing-road.mjs';
import {models,laneProgress} from './racing-traffic.mjs';

// Keep only the current simulation. The seed is the generator's *current*
// position. Restoring it after construction keeps the next rows identical.
const courseVersion=1;
const fields=['stage','ticks','deadline','distance','speed','peak','x','cooldown',
  'impactSide','seed','serial','score','bonus','passes','chain'];
const vehicle=['id','group','model','lane','to','x','s','cruise','speed',
  'signal','signalStart','hit','passed'];
function copy(keys,from,to={}){
  for(const key of keys)to[key]=from[key];
  return to;
}

export function raceSnapshot(run){
  if(run.phase!=='running')throw Error('No active race');
  return copy(fields,run,{
    phase:'playing',courseVersion,lastPass:run.lastPass===-Infinity?null:run.lastPass,
    traffic:run.traffic.map(v=>copy(vehicle,v))
  });
}

const number=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
const integer=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const exact=(obj,keys)=>obj&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
const keys=[...fields,'phase','courseVersion','lastPass','traffic'];

function validTraffic(r){
  const cars=r.traffic;
  if(!Array.isArray(cars)||!cars.length||cars.length>14||cars.length>r.serial)return false;
  let previous;
  for(let i=0;i<cars.length;i++){
    const v=cars[i];
    if(!exact(v,vehicle)||v.id!==r.serial-cars.length+i+1||!integer(v.group,1,v.id)||
       typeof v.model!=='string'||!Object.hasOwn(models,v.model)||
       !integer(v.lane,-1,1)||!integer(v.to,-1,1)||Math.abs(v.to-v.lane)>1||
       !number(v.s,0,r.distance+RANGE+120+r.ticks*28/HZ)||
       !integer(v.cruise,14,28)||!number(v.speed,0,v.cruise)||
       typeof v.hit!=='boolean'||typeof v.passed!=='boolean')return false;
    const [width,length]=models[v.model],gap=v.s-r.distance,clearance=(4.1+length)/2;
    // A shorter car may already be counted while its partner still
    // leads the queue, even if the player subsequently slows down.
    if(v.passed?previous?.group!==v.group:-gap>=clearance)return false;
    if(previous){
      if(v.group===previous.group){
        if(cars[i-2]?.group===v.group||v.s!==previous.s||v.speed!==previous.speed||
           v.cruise!==previous.cruise||v.model===previous.model||v.lane===previous.lane||
           v.lane!==v.to||previous.lane!==previous.to)return false;
      }else if(v.group!==previous.group+1||v.s-previous.s<(v.group<=3?23:91))return false;
    }
    const started=v.signalStart!==null;
    if(started&&!integer(v.signalStart,1,r.ticks))return false;
    const t=started?laneProgress(r.ticks-v.signalStart,HZ):0;
    if(started&&((t===1)!==(v.lane===v.to)))return false;
    if(v.signal!==(started?v.to-v.lane:0)||
       v.x!==LANE*(v.lane+(v.to-v.lane)*t*t*(3-2*t)))return false;
    // A resolved scrape may leave a marked body just inside the contact
    // box. Adjacent cars can also push the driver against one another.
    if(!v.hit&&Math.abs(gap)<clearance-1e-6&&Math.abs(v.x-r.x)<.88+width/2-1e-6&&
       previous?.group!==v.group&&cars[i+1]?.group!==v.group)return false;
    previous=v;
  }
  const cleared=r.serial-cars.length+cars.filter(v=>v.passed&&!v.hit).length;
  return r.passes<=cleared&&previous.s>=r.distance+RANGE+1;
}

export function validRace(r,angle){
  if(angle!==undefined||!exact(r,keys)||r.phase!=='playing'||r.courseVersion!==courseVersion||
     !integer(r.stage,1,1000000)||!number(r.distance,0,2100000000)||stageAt(r.distance)!==r.stage)return false;
  const top=stageInfo(r.stage).top,limit=(LIMIT+35*(r.stage-1))*HZ;
  if(!integer(r.ticks,0,limit-1)||!number(r.deadline,r.ticks,limit)||
     r.deadline<=r.ticks||r.deadline-r.ticks>50*HZ||(r.stage===1&&r.deadline!==limit)||
     !number(r.speed,0,top)||!number(r.peak,r.speed*3.6,top*3.6)||
     r.distance>r.peak*r.ticks/(3.6*HZ)+.001||
     !number(r.x,-5.55,5.55)||!number(r.cooldown,0,.95)||!integer(r.impactSide,-1,1)||
     (r.cooldown>0&&!r.impactSide)||!integer(r.seed,0,0xffffffff)||
     !integer(r.serial,3,6+2*Math.floor((r.distance+RANGE)/92)))return false;
  const awards=r.bonus-500*(r.stage-1);
  return integer(r.passes,0,r.serial)&&integer(r.chain,0,Math.min(3,r.passes))&&
    (r.passes?integer(r.lastPass,1,r.ticks):r.lastPass===null)&&
    Number.isSafeInteger(r.bonus)&&integer(awards/100,r.passes,3*r.passes)&&
    r.score===Math.floor(r.distance)+r.bonus&&validTraffic(r);
}

export function restoreRace(run,state){
  if(!validRace(state))throw Error('Invalid race');
  copy(fields,state,run);
  run.lastPass=state.lastPass??-Infinity;
  run.traffic=state.traffic.map(v=>{
    const [width,length]=models[v.model];
    return copy(vehicle,v,{width,length,prevS:v.s,prevX:v.x});
  });
  run.phase='running';
  run.events=[];
  run.timeBonus=0;
  run.release();
  return run;
}
