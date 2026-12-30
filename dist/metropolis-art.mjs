// SPDX-License-Identifier: GPL-3.0-or-later
import {frames} from './metropolis-sprites.mjs';
import {instruments,clamp} from './racing-art.mjs';
import {progressPoint,bars} from './metropolis-progress.mjs';

export const metropolisFiles={
  panorama:'assets/racing/metropolis/panorama.webp',
  atlas:'assets/racing/metropolis/atlas.png'
};

export function metropolisArt(g,{atlas}){
  const ui=instruments(g,atlas,frames,'#06051e','#b4faff');
  const {stamp}=ui;
  function dashboard(speed,rpm,progress=0,en=false){
    g.save();
    stamp('cluster',0,0);
    const count=Math.round(clamp(rpm/8000,0,1)*bars.length);
    for(let i=0;i<count;i++){
      const x=20+10*i,y=80-i*3;
      g.fillStyle='#'+bars[i];
      g.fillRect(x,y,8,85-y);
      g.fillStyle='#ffffff65';g.fillRect(x,y,8,1);
      g.fillStyle='#26005640';
      for(let j=83;j>y;j-=4)g.fillRect(x,j,8,1);
    }
    const digits=String(clamp(Math.round(speed),0,240));
    for(let i=0;i<digits.length;i++)stamp('speed'+digits[i],200-12*digits.length+24*i,40);
    const [x,y]=progressPoint(progress);
    for(let j=0;j<13;j++){
      const w=j>>1;
      g.fillStyle='#0b052d';g.fillRect(x-w-1,y-7+j,2*w+3,3);
    }
    g.fillStyle='#ffffff';
    for(let j=0;j<12;j++){
      const w=j>>1;
      if(j<10)g.fillRect(x-w,y-6+j,2*w+1,1);
      else for(const s of [-1,1])g.fillRect(x+s*(w-1)-1,y-6+j,3,1);
    }
    g.translate(200,115);g.transform(1,0,-.2,1,0,0);
    g.font='15px Bits, monospace';g.textAlign='center';
    g.fillStyle='#ff52cc';g.fillText(en?'METROPOLIS':'METROPOLI',0,0);
    g.restore();
  }
  return {...ui,dashboard};
}
