// SPDX-License-Identifier: GPL-3.0-or-later
// Draw-only resources. The caller supplies decoded local images and the projection.
import {frames} from './riviera-sprites.mjs';
import {instruments,clamp} from './racing-art.mjs';

export const rivieraFiles={
  panorama:'assets/racing/riviera/panorama.webp',
  atlas:'assets/racing/riviera/atlas.png'
};

const {round}=Math;
export function rivieraArt(g,{atlas,panorama}){
  const {stamp,car,header,raceInfo}=instruments(g,atlas,frames,'#0b0a1e','#ffedb4');
  function backdrop(horizon=168,pan=0){
    // Leave a margin for the camera to follow hills and bends.
    const w=488,h=round(w*panorama.height/panorama.width);
    const left=round(-40+clamp(pan,-48,40)),top=round(horizon-.634*h);
    g.fillStyle='#4b63e7';g.fillRect(0,0,400,480);
    g.fillStyle='#126da9';g.fillRect(0,top+h,400,480-top-h);
    g.imageSmoothingEnabled=true;
    g.drawImage(panorama,left,top,w,h);
    g.imageSmoothingEnabled=false;
  }
  // Draw one projected scanline. halfWidth excludes the kerbs.
  function roadRow(y,center,halfWidth,s){
    const band=(l,r,c)=>{
      const x=round(center+halfWidth*l);
      g.fillStyle=c;g.fillRect(x,y,round(center+halfWidth*r)-x,1);
    };
    const alt=Math.floor(s/6)&1;
    band(-1.095,1.095,'#ffeed0');
    band(-1.065,1.065,(Math.floor(s/2)&1)?'#ff744e':'#ffe6c8');
    band(-1,1,alt?'#594f69':'#645770');
    if(Math.floor(s/5)&1){
      band(-.354,-.313,'#ffe9ce');
      band(.313,.354,'#ffe9ce');
    }
  }
  function needle(x,value,max){
    const angle=Math.PI*(.75+1.5*clamp(value/max,0,1));
    const dx=Math.cos(angle),dy=Math.sin(angle);
    const box=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(round(a),round(b),w,h)};
    const y=66;
    for(let i=0;i<48;i++){
      const r=round(2.4-2*i/48);
      box('#710c1a',x+dx*i-r,y+dy*i-r+1,r*2+1,r*2+1);
      box('#ff4021',x+dx*i-r,y+dy*i-r,r*2+1,r*2+1);
      box('#ffb033',x+dx*i,y+dy*i-1,1,1);
    }
    for(const [r,c] of [[8,'#0c091a'],[7,'#8e1220'],[6,'#eb231b'],[4,'#ff4a19']]){
      for(let j=-r;j<=r;j++){
        const w=round(Math.sqrt(r*r-j*j));
        box(c,x-w,y+j,2*w+1,1);
      }
    }
    box('#ffac33',x-4,y-4,5,2);
  }
  function dashboard(speed,rpm){
    g.save();
    stamp('cluster',0,0);
    needle(76,rpm,8000);needle(324,speed,240);
    const digits=String(clamp(round(speed),0,240));
    for(let i=0;i<digits.length;i++)stamp('speed'+digits[i],200-12*digits.length+24*i,39);
    g.restore();
  }
  return {stamp,car,backdrop,roadRow,dashboard,header,raceInfo};
}
