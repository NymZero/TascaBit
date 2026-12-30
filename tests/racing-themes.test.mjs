// SPDX-License-Identifier: GPL-3.0-or-later
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {riviera,metropolis,racingTheme} from '../dist/racing-themes.mjs';
import {progressPoint} from '../dist/metropolis-progress.mjs';
import {RivieraRun} from '../dist/racing-engine.mjs';
import {renderer} from '../dist/racing-render.mjs';

test('Racing only loads known local themes and defaults to Riviera',()=>{
  assert.equal(racingTheme('metropolis'),metropolis);
  for(const id of [null,'','riviera','__proto__','../../night','https://invalid.test'])
    assert.equal(racingTheme(id),riviera);
  for(const theme of [riviera,metropolis]){
    for(const file of Object.values(theme.files)){
      assert.ok(file.startsWith('assets/racing/'+theme.id+'/'));
      assert.ok(readFileSync(new URL('../dist/'+file,import.meta.url)).length);
    }
  }
});

test('night atlas keeps every sprite and anchor inside its own rectangle',()=>{
  const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url));
  const png=read(metropolis.files.atlas),sky=read(metropolis.files.panorama);
  assert.equal(png.toString('ascii',1,4),'PNG');
  assert.equal(sky.toString('ascii',8,12),'WEBP');
  const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
  const items=Object.entries(metropolis.frames);
  for(const [i,[name,box]] of items.entries()){
    const [x,y,w,h,ax,ay]=box;
    assert.ok(box.every(Number.isSafeInteger)&&box.length===6,name);
    assert.ok(x>0&&y>0&&w>0&&h>0&&x+w<width&&y+h<height,name);
    assert.ok(ax>=0&&ay>=0&&ax<=w&&ay<=h,name);
    for(const [other,[a,b,c,d]] of items.slice(0,i))
      assert.ok(x+w<a||y+h<b||a+c<x||b+d<y,name+' / '+other);
  }
  for(const name of ['lampRight','lampLeft','gate','flyover','signRight','signLeft','reflection'])
    assert.ok(metropolis.frames[name]);
  for(let i=0;i<5;i++){
    const pose=metropolis.frames['car'+i].slice(2);
    assert.deepEqual(pose,riviera.frames['car'+i].slice(2));
    assert.deepEqual(pose,metropolis.frames['brake'+i].slice(2));
  }
});

class Canvas{
  constructor(width,height){this.width=width;this.height=height}
  getContext(){
    const data=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
    return {
      canvas:this,draws:[],labels:[],
      save(){},restore(){},translate(){},transform(){},beginPath(){},lineTo(){},closePath(){},clip(){},
      fillRect(){},createImageData:data,getImageData(x,y,w,h){return data(w,h)},putImageData(){},
      drawImage(source,...coords){this.draws.push([source,...coords])},
      fillText(s){this.labels.push(s)},measureText(){return {width:8}}
    };
  }
}
function scene(theme,height){
  const g=new Canvas(400,height).getContext();
  const images={atlas:{},panorama:{height:1024,width:1536}};
  const draw=renderer(g,images,theme);
  return run=>{
    g.draws.length=0;
    draw(run,false);
    return g.draws.filter(([source])=>source===images.atlas).map(([,x,y,,,l,t,w,h])=>{
      const name=Object.keys(theme.frames).find(k=>theme.frames[k][0]===x&&theme.frames[k][1]===y);
      return [name,l,t,w,h];
    });
  };
}

test('the two lenses agree on vehicle positions, occlusion and checkpoints without changing state',()=>{
  for(const height of [432,684,800]){
    const day=scene(riviera,height),night=scene(metropolis,height);
    const run=new RivieraRun(1987);
    run.start();
    const critical=([name])=>['car2','shadow','blink','gate','truck','coupe','van','hatch'].includes(name);
    for(let i=0;i<3900;i++){
      const t=run.ticks/120;
      const steer=t>=6&&t<6.42||t>=24&&t<24.42?-1:t>=12.5&&t<12.92?1:0;
      run.step(steer);
      run.events.length=0;
      if(i%240!==0)continue;
      const before=structuredClone(run);
      const road=day(run),city=night(run);
      assert.deepEqual(city.filter(critical),road.filter(critical));
      assert.ok(city.some(([name])=>name==='reflection'));
      assert.deepEqual(structuredClone(run),before);
    }
    assert.equal(run.stage,2);
  }
});

test('the dashboard uses actual speed, localised lettering and monotone stage progress',()=>{
  for(const en of [false,true]){
    const g=new Canvas(400,130).getContext();
    const ui=metropolis.art(g,{atlas:{}});
    ui.dashboard(168,5500,.5,en);
    assert.deepEqual(g.labels,[en?'METROPOLIS':'METROPOLI']);
    assert.deepEqual(g.draws.slice(1).map(a=>a.slice(1,5)),[1,6,8].map(n=>metropolis.frames['speed'+n].slice(0,4)));
  }
  assert.deepEqual(progressPoint(-1),progressPoint(0));
  assert.deepEqual(progressPoint(2),progressPoint(1));
  let prev=100;
  for(let i=0;i<=128;i++){
    const [x,y]=progressPoint(i/128);
    assert.ok(x>=275&&x<=360&&y>=45&&y<=prev);
    prev=y;
  }
});
