// SPDX-License-Identifier: GPL-3.0-or-later
import {camera,lateral,RANGE} from './racing-road.mjs';

// The artwork is composed for a 400 x 468 view. Distribute extra portrait
// height between the sky and the approach, keeping the sprites square.
export function coastalView(p,u,bottom){
  const extra=bottom-468;
  const horizon=Math.round(170+.49*extra);
  const feet=bottom-28-Math.round(Math.max(0,extra)*.05);
  const base=camera(p,u,0);
  const origin=lateral(p);
  const pitch=180*base.dy;
  const sea=Math.round(horizon+pitch);
  const far=sea+8;
  const depth=feet-far;
  const scale=276/(276-pitch);
  const pan=Math.max(-48,Math.min(40,-205*base.dx-1.8*u));
  // Monotone vertical mapping preserves all occlusion at the hilltop.
  // Leave room just above the windscreen for the closest vehicle.
  function perspective(t){
    if(t<0)return 5*t/(1-70*t);
    const rise=.28*t/(.075+.925*t)+.72*t*t;
    const turn=57*t/(.092+t)*Math.max(0,1-2*t)**3;
    return rise+turn/depth;
  }
  function project(s,offset=0){
    const point=base.project(s,offset);
    if(!point)return null;
    const d=s-p;
    // Compress the middle distance to reveal the line through the bends.
    // The car, other vehicles and every trackside object share this lens.
    const z=d*(.318+1.79/(1+d/3.5)+.72*(Math.max(0,d)/RANGE)**1.5);
    const farK=360/(z+3.6);
    // Keep straight lane markings straight at the player's wheels.
    const blend=Math.max(0,Math.min(1,(d-4)/9));
    const k=d>=13?farK:farK*blend+100*perspective(point.k/100)*(1-blend);
    const bend=lateral(s)-origin-d*base.dx;
    const relief=.55*Math.min(1,Math.max(0,(d-25)/96));
    return {s,k,x:200+k*((point.x-200)/point.k+bend*relief),y:far+depth*perspective((point.y-pitch)*scale/276)};
  }
  return {project,feet,sea,pan};
}
