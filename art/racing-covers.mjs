// SPDX-License-Identifier: GPL-3.0-or-later
// Run from the project root. Use the same cars, road textures and scenery
// as the race, with a wider lens and room at the left for the home labels.
import {writeFileSync} from 'node:fs';
import {pixels,loadImage} from './riviera/pixels.mjs';
import {RivieraRun,HZ} from '../dist/racing-engine.mjs';
import {riviera,metropolis} from '../dist/racing-themes.mjs';
import {renderer} from '../dist/racing-render.mjs';

function save(name,canvas){
  writeFileSync('dist/assets/home/'+name+'.webp',canvas.image.toBuffer('image/webp',96));
}

function cover(theme,images){
  const scene=pixels(400,172),{g}=scene,night=theme===metropolis;
  const {stamp}=theme.art(g,images);
  const ink=night?'#0c0937':'#24143c';
  g.fillStyle=ink;
  g.fillRect(0,0,400,172);
  g.imageSmoothingEnabled=true;
  if(night)g.drawImage(images.panorama,87,-8,368,133);
  else g.drawImage(images.panorama,90,-63,364,203);
  g.imageSmoothingEnabled=false;
  if(night){
    stamp('flyover',276,73,.53);
    stamp('lampLeft',164,105,.37);
    stamp('lampRight',388,116,.42);
  }else{
    stamp('palmLeft',137,108,.5);
    stamp('palmRight',399,94,.41);
    stamp('flowers',389,112,.82);
    stamp('sail',173,84,.34);
    stamp('cape',310,80,.51);
  }
  const horizon=71,rows=new Float32Array(172*3);
  for(let y=horizon;y<172;y++){
    const d=y-horizon,k=1+d*.53;
    rows[3*y]=278+35*Math.exp(-d/11)-d*.16;
    rows[3*y+1]=k;
    rows[3*y+2]=318/k;
  }
  theme.road(g,images.atlas,172)(rows,horizon,0);
  stamp('signRight',157,112,.5);
  if(night)for(const x of [241,308])stamp('reflection',x,153,.7);
  stamp('shadow',274,155,.63);
  stamp('car1',274,155,.63);
  const veil=g.createLinearGradient(88,0,182,0);
  veil.addColorStop(0,ink);
  veil.addColorStop(1,ink+'00');
  g.fillStyle=veil;
  g.fillRect(0,0,182,172);
  return scene;
}

function icon(theme,images){
  const tile=pixels(160,160),{g}=tile;
  const {stamp}=theme.art(g,images);
  g.imageSmoothingEnabled=true;
  g.drawImage(images.panorama,theme===metropolis?-65:-7,0,247,146);
  g.imageSmoothingEnabled=false;
  const rows=new Float32Array(160*3);
  for(let y=90;y<160;y++){
    const k=1+.8*(y-90);
    rows.set([80,k,260/k],3*y);
  }
  theme.road(g,images.atlas,160)(rows,90,0);
  stamp('shadow',80,143,.59);
  stamp('car2',80,143,.59);
  return tile;
}

function preview(theme,images,en=false){
  // A real frame three seconds in, without language-specific HUD labels.
  const run=new RivieraRun(1987);
  run.start();
  for(let i=0;i<3*HZ;i++)run.step();
  const track=pixels(400,548),portrait=pixels(400,638);
  renderer(track.g,images,theme)(run,false);
  portrait.g.drawImage(track.image,0,-40);
  portrait.g.translate(0,508);
  theme.art(portrait.g,images).dashboard(run.kmh,run.rpm,1-run.meters/run.course.length,en);
  return portrait;
}

for(const theme of [riviera,metropolis]){
  const images={atlas:await loadImage('dist/'+theme.files.atlas),panorama:await loadImage('dist/'+theme.files.panorama)};
  save(theme.id,cover(theme,images));
  save(theme.id+'-icon',icon(theme,images));
  save(theme.id+'-preview',preview(theme,images));
  if(theme===metropolis)save('metropolis-preview-en',preview(theme,images,true));
}
