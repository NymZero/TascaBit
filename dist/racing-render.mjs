// SPDX-License-Identifier: GPL-3.0-or-later
import {scanRoad,stageAt,stageInfo,RANGE} from './racing-road.mjs';
import {HZ} from './racing-engine.mjs';
import {surface} from './racing-surface.mjs';
import {coastalView} from './racing-view.mjs';
import {riviera,metropolis} from './racing-themes.mjs';

const {round,floor,ceil,min,max}=Math;
function sceneryFor({stage,start,length,turns},night){
  const scenery=[];
  const place=(model,s,x,h,lift=0)=>scenery.push({model,s:start+s,x,h,lift});

  if(night){
    for(let i=0,s=13;s<length-15;i++,s+=34){
      const side=i%2?-1:1;
      place(side<0?'lampLeft':'lampRight',s,6.42*side,7.8);
      if(i%3===0)place(side<0?'towerA':'towerB',s+8,12.7*side,12+(i%4),-4.3);
    }
  }else{
    // Leave open stretches between groves, especially on the sea side.
    for(let i=0,s=12;s<length-35;i++,s+=41){
      if(i%4===0||i%4===3){
        const tree=i===3?67:s;
        place('palmLeft',tree,-7.7,9.3);
        place('bush',tree-.3,-7.65,1.45);
      }
      if(i%3!==1)place('palmRight',i===2?68:s+1,8.35,9.3,1.15);
      place('bush',s+11,-7.25,1.36);
      place('cypress',s+9,8.7,5.6,1.16);
      place('flowers',s+4,7.35,2.4,1.1);
      place('bush',s+14,7.2,1.85,1.25);
      place('flowers',s+25,7.8,2.15,1.15);
      place('bush',s+34,7.35,1.9,1.15);
      if(i%5<3)place('villa',s+26,11.8,7.3,1.3);
    }
  }
  if(stage===1){
    for(const s of [24,80,414,458,915,960,1010])place('signRight',s,-6.7,1.78,night ? .7:0);
    for(const s of [238,288,338,778,829,1100,1150])place('signLeft',s,6.6,1.63,night ? .7:1.3);
  }else{
    for(const [size,a,b] of turns){
      for(const f of [.06,.43,.54,.86]){
        const right=(size>0)===(f<.3||f>.7);
        place(right?'signRight':'signLeft',a-start+f*(b-a),right?-6.7:6.6,1.7,night ? .7:right?0:1.3);
      }
    }
  }
  place('gate',length,0,6.1);
  scenery.sort((a,b)=>a.s-b.s);
  return scenery;
}

// Rasterize the panorama only on resize. The camera pans and tilts across
// the same pixels. Preserve the proportions of the village and sunset.
function makeSky(g,image,height){
  const top=max(172,round(170+.49*(height-468))+42);
  const ctx=surface(g,488,top+height);
  const split=round(image.height*.36);
  ctx.drawImage(image,0,0,image.width,split,0,0,488,top-74+1);
  ctx.drawImage(image,0,split,image.width,image.height-split,0,top-74,488,173);
  // Continue the sea with horizontal bands of water below the postcard.
  for(let y=99;y<height;y+=28){
    const from=(y%3)*3;
    ctx.drawImage(ctx.canvas,from,top+68,196,28,0,top+y,214,28);
    ctx.fillStyle='#144438';ctx.fillRect(214,top+y,274,28);
  }
  return {image:ctx.canvas,top,height};
}

function skyline(g,image,height){
  const top=round(170+.49*(height-468))+42;
  const ctx=surface(g,488,top+height);
  const a=round(image.height*.10),b=round(image.height*.96);
  ctx.drawImage(image,0,0,image.width,a,0,0,488,top-151);
  ctx.drawImage(image,0,a,image.width,b-a,0,top-152,488,270);
  ctx.drawImage(image,0,b,image.width,image.height-b,0,top+118,488,height-118);
  return {image:ctx.canvas,top,height};
}

export function renderer(g,images,theme=riviera){
  const night=theme===metropolis,{frames}=theme;
  const {stamp,car,raceInfo}=theme.art(g,images);
  let sky,drawSurface,section=0,scenery;
  const limits=new Float32Array(182),rows=new Float32Array(800*3);
  const objects=[];
  return function render(run,en,lag=0){
    const bottom=g.canvas.height;
    const p=max(0,run.distance-lag*run.speed),u=run.x;
    const cam=coastalView(p,u,bottom);
    const {sea,pan}=cam;
    if(sky?.height!==bottom){
      sky=(night?skyline:makeSky)(g,images.panorama,bottom);
      drawSurface=theme.road(g,images.atlas,bottom);
    }
    g.imageSmoothingEnabled=false;
    g.drawImage(sky.image,round(-40+pan),sea-sky.top);
    if(night){
      stamp('flyover',214+pan*1.35,sea-15,.91);
    }else{
      stamp('sail',146+pan,sea+24,.42);
      // Tie the headland to the distant bend. The rock face supports the
      // road even when the climb lifts the vanishing point above the sea.
      const tip=cam.project(p+220);
      const bend=cam.project(p+125);
      stamp('cape',tip.x+14,max(sea+26,tip.y+24),.83);
      stamp('cape',bend.x+10,max(sea+34,bend.y+24),.68);
    }

    let top=bottom;
    function segment(a,b,clip){
      // Smaller spans near the camera prevent the lane lines from flexing
      // as the front wheels move through a two-metre sampling interval.
      if(a.y-b.y>10&&b.s-a.s>.12){
        const mid=cam.project((a.s+b.s)*.5);
        if(mid.y<clip)segment(a,mid,clip);
        segment(mid,b,min(clip,mid.y));
        return;
      }
      for(let y=ceil(b.y);y<ceil(clip);y++){
        const f=(a.y-y)/(a.y-b.y);
        const x=a.x+(b.x-a.x)*f,k=a.k+(b.k-a.k)*f;
        const s=a.s+(b.s-a.s)*f*b.k/k;
        rows[3*y]=x;rows[3*y+1]=k;rows[3*y+2]=s;
        top=min(top,y);
      }
    }
    const first=scanRoad(cam,p,bottom,limits,segment);

    // Prepare the next stretch before its scenery reaches the horizon.
    const current=stageAt(p);
    if(current!==section){
      section=current;
      scenery=sceneryFor(stageInfo(current),night).concat(sceneryFor(stageInfo(current+1),night));
    }

    if(night){
      // Towers reach below the elevated road. Draw them behind the road
      // itself so a crest cannot leave a billboard hanging in mid-air.
      for(let j=scenery.length-1;j>=0;j--){
        const obj=scenery[j];
        if(obj.s<p)break;
        if(obj.lift>=0||obj.s>p+175)continue;
        const {x,y,k}=cam.project(obj.s,obj.x);
        const [sx,sy,w,h,ax]=frames[obj.model];
        const scale=k*obj.h/h,l=round(x-ax*scale),base=round(y-obj.lift*k);
        const size=round(w*scale);
        if(l>=400||l+size<0)continue;
        g.globalAlpha=min(1,(p+175-obj.s)/36);
        stamp(obj.model,x,base,scale);
        if(base<bottom)g.drawImage(images.atlas,sx,sy+h-44,w,44,l,base-1,size,bottom-base+1);
        g.globalAlpha=1;
      }
      drawSurface(rows,top,p);
    }else{
      // Low shrubs sit behind the parapet. The nearest leaves hide the
      // bottom of the village at the outside of a right-hand bend.
      for(let s=floor((p+42)/2)*2;s>=p-.6;s-=2){
        const a=cam.project(s,7.65);
        if(a.x-a.k*2.7<400)
          stamp(s%8?'bush':'flowers',a.x,a.y+.15*a.k,a.k*.055);
      }
      drawSurface(rows,top);
      g.save();
      g.beginPath();
      for(let y=top;y<bottom;y+=3)g.lineTo(rows[y*3]-5.4*rows[y*3+1],y);
      for(let y=bottom-1;y>=top;y-=3)g.lineTo(rows[y*3]+5.4*rows[y*3+1],y);
      g.closePath();g.clip();
      for(let y=bottom%64+floor(p*3)%64-128;y<bottom;y+=64)
        if(y+64>=top)for(let x=0;x<400;x+=64)stamp('asphalt',x,y);
      g.restore();
    }

    objects.length=0;
    for(const obj of scenery){
      if(obj.s>p+RANGE)break;
      if(obj.lift>=0 && obj.s>=p-.6 && (obj.s<=p+175||obj.model==='gate'))objects.push(obj);
    }
    for(const vehicle of run.traffic){
      const s=vehicle.s-lag*vehicle.speed;
      if(s>=p-.6 && s<=p+RANGE){
        const x=vehicle.x+(vehicle.prevX-vehicle.x)*lag*HZ;
        objects.push({...vehicle,s,x});
      }
    }
    objects.sort((a,b)=>b.s-a.s);
    for(const obj of objects){
      const {x,y,k}=cam.project(obj.s,obj.x);
      const clip=limits[max(0,min(floor((p+RANGE-first)/2),ceil((obj.s-first)/2)))];
      if(obj.width){
        const scale=(obj.width*k*1.08+min(3,k))/76;
        if(night&&y<clip+2){
          for(const s of [-1,1])stamp('reflection',x+s*23*scale,y,.72*scale);
        }
        stamp('shadow',x,y,.32*scale,clip);
        stamp(obj.model,x,y,scale,clip);
        if(obj.signal&&y<=clip+2&&(run.ticks-obj.signalStart)%(HZ*.45)<HZ*.27){
          const side=obj.signal, lamp=y-scale*(obj.length>5?21:25);
          stamp('blink',x+side*24*scale,lamp,max(.30,scale),clip);
          // Keep the intended turn legible even on a distant car.
          const cx=round(x+side*(38*scale+6)),cy=round(lamp);
          for(let j=-4;j<=4;j++){
            const start=cx+side*(2-Math.abs(j));
            g.fillStyle='#231326';g.fillRect(start-3,cy+j-1,7,3);
          }
          for(let j=-4;j<=4;j++){
            g.fillStyle='#ffdc40';g.fillRect(cx+side*(2-Math.abs(j))-1,cy+j,3,1);
          }
        }
      }else{
        const frame=frames[obj.model],scale=k*obj.h/frame[3];
        if(x-frame[4]*scale<400&&x+(frame[2]-frame[4])*scale>0)
          stamp(obj.model,x,y-obj.lift*k,scale,clip);
      }
    }
    const hero=cam.project(p,u);
    const braking=run.cooldown>0||Math.abs(u)>4.5;
    if(night){
      for(const s of [-1,1])
        stamp('reflection',hero.x-10*run.steer+s*58,hero.y-4,braking?1.12:.9);
    }
    car(hero.x,hero.y,2+run.steer*2,braking);
    if(run.cooldown>.7){
      const offset=hero.x+run.impactSide*102;
      stamp('sparks',offset,hero.y-40,1.14);
      stamp('smoke',offset,hero.y-8,1.2);
    }
    g.save();g.translate(0,10);
    raceInfo({stage:run.stage,seconds:run.remaining,meters:run.meters,en});
    g.restore();
  };
}
