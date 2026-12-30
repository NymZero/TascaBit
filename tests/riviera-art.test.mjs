import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {frames} from '../dist/riviera-sprites.mjs';
import {rivieraFiles,rivieraArt} from '../dist/riviera-art.mjs';

const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url));
test('Riviera has a local panorama and non-overlapping atlas rectangles',()=>{
  const sheet=read(rivieraFiles.atlas),sky=read(rivieraFiles.panorama);
  assert.equal(sheet.toString('ascii',1,4),'PNG');
  assert.equal(sky.toString('ascii',8,12),'WEBP');
  const width=sheet.readUInt32BE(16),height=sheet.readUInt32BE(20);
  const items=Object.entries(frames);
  for(const [i,[name,box]] of items.entries()){
    const [x,y,w,h,ax,ay]=box;
    assert.ok(box.every(Number.isSafeInteger) && box.length===6,name);
    assert.ok(x>0 && y>0 && w>0 && h>0 && x+w<width && y+h<height,name);
    assert.ok(ax>=0 && ay>=0 && ax<=w && ay<=h,name);
    for(const [other,[a,b,c,d]] of items.slice(0,i))
      assert.ok(x+w<a || y+h<b || a+c<x || b+d<y,name+' / '+other);
  }
  for(const id of ['coupe','sedan','hatch','van','truck','gate','palmLeft','palmRight','signLeft','signRight'])
    assert.ok(frames[id],id);
});

function scene(){
  const atlas={},draws=[],letters=[];
  const g={
    drawImage(source,...box){assert.equal(source,atlas);draws.push(box)},
    fillRect(){},save(){},restore(){},measureText(){return {width:8}},
    fillText(v){letters.push(v)}
  };
  return {...rivieraArt(g,{atlas}),draws,letters};
}

test('brake lights track all five poses and keep the wheel contact point fixed',()=>{
  for(let i=0;i<5;i++){
    const {draws,car}=scene();
    car(200,444,i,true);
    assert.equal(draws.length,3);
    const [,body,stop]=draws;
    assert.deepEqual(body.slice(0,4),frames['car'+i].slice(0,4));
    assert.deepEqual(stop.slice(0,4),frames['brake'+i].slice(0,4));
    assert.deepEqual(body.slice(4),stop.slice(4));
    assert.equal(body[4]+frames['car'+i][4],200);
    assert.equal(body[5]+frames['car'+i][5],444);
  }
});

test('a hill hides the lower rows of traffic and eventually the whole sprite',()=>{
  const {draws,stamp}=scene();
  stamp('hatch',200,300,1,280);
  const [x,y,w,h]=frames.hatch;
  assert.deepEqual(draws[0].slice(0,4),[x,y,w,h-20]);
  assert.equal(draws[0][5]+draws[0][7],280);
  stamp('hatch',200,300,1,300-h);
  assert.equal(draws.length,1);
});

test('speed digits and localized labels can change without loading new artwork',()=>{
  for(const speed of [0,7,82,168,230,240]){
    const {draws,dashboard}=scene();
    dashboard(speed,5500);
    assert.deepEqual(draws.slice(1).map(a=>a.slice(0,4)),
      [...String(speed)].map(n=>frames['speed'+n].slice(0,4)));
  }
  for(const en of [true,false]){
    const {letters,raceInfo}=scene();
    raceInfo({stage:2,meters:840,seconds:38,en});
    assert.equal(letters.slice(0,5).join(''),en?'STAGE':'TAPPA');
    assert.deepEqual(letters.slice(5),['02','0','38','840','M']);
  }
});
