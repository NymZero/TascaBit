// SPDX-License-Identifier: GPL-3.0-or-later
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LANE,LENGTH,RANGE,camera,scanRoad} from '../dist/racing-road.mjs';
import {coastalView} from '../dist/racing-view.mjs';

const heights=[432,468,580,684,800];

test('the 400 by 468 reference keeps the sea and roadster aligned with the illustration',()=>{
  const cam=coastalView(0,0,468);
  assert.equal(cam.sea,170);
  assert.equal(cam.feet,440);
  const car=cam.project(0,0);
  assert.equal(car.x,200);
  assert.equal(car.y,cam.feet);
  assert.equal(car.k,100);
});

test('framing follows the player but preserves a full lane between two vehicles',()=>{
  for(const height of heights){
    for(let p=0;p<=LENGTH;p+=10){
      for(const x of [-5.55,-LANE,0,LANE,5.55]){
        const cam=coastalView(p,x,height);
        const car=cam.project(p,x);
        assert.ok(Math.abs(car.x-200-10*x)<1e-6);
        assert.ok(Math.abs(car.y-cam.feet)<1e-6);
        assert.ok(car.y+17<height&&car.y-150>cam.sea);
        assert.ok(cam.project(p+3.1).y<car.y-110);
        assert.equal(cam.project(p-1),null);
        for(const d of [5,26,50,100,200,RANGE]){
          const a=cam.project(p+d,0),b=cam.project(p+d,LANE);
          assert.ok(Math.abs(b.x-a.x-LANE*a.k)<1e-6);
          assert.equal(a.y,b.y);
          assert.ok(a.y>36&&a.y<height);
        }
      }
    }
  }
});

test('traffic is more legible in the middle distance and grows continuously on approach',()=>{
  for(const height of heights){
    const cam=coastalView(0,0,height);
    let lastK=Infinity,lastY=Infinity;
    for(let i=0;i<=RANGE*10;i++){
      const {k,y}=cam.project(i/10);
      assert.ok(k<lastK&&k>0&&y<lastY);
      lastK=k;lastY=y;
    }
    for(const d of [26,50])assert.ok(cam.project(d).k>1.5*camera(0,0).project(d).k);
  }
});

test('the view preserves the same visible road segments across both slopes',()=>{
  function visible(view,p,h){
    const parts=[];
    scanRoad(view,p,h,new Float32Array(182),(_,b)=>parts.push(b.s));
    return parts;
  }
  for(const h of heights){
    for(let p=380;p<=920;p+=5){
      const base=camera(p,0,h-312);
      const view=coastalView(p,0,h);
      assert.deepEqual(visible(view,p,h),visible(base,p,h));
    }
  }
});
