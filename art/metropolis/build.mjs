// SPDX-License-Identifier: GPL-3.0-or-later
import {collection} from '../racing-sheet.mjs';
import {coupe} from './coupe.mjs';
import * as city from './city.mjs';
import * as panel from './panel.mjs';
import {numeral} from '../riviera/panel.mjs';
import {shadow,fx,vehicles} from '../riviera/traffic.mjs';

const {add,build}=collection('metropolis');
for(const [i,t] of [-1,-.48,0,.48,1].entries()){
  add('car'+i,coupe(t),152,150);
  add('brake'+i,coupe(t,true),152,150);
}
for(const type of Object.keys(vehicles))add(type,city.traffic(type));
for(const type of ['blink','sparks','smoke'])add(type,fx(type),20,20);
add('shadow',shadow(),128,11);add('reflection',city.reflection(),52,0);
add('lampLeft',city.lamp(1));add('lampRight',city.lamp(-1));
add('signLeft',city.sign(true));add('signRight',city.sign(false));
add('towerA',city.tower(0));add('towerB',city.tower(1));
add('gate',city.gate());add('flyover',city.flyover(),0,0);
add('cluster',panel.cluster(),0,0);
for(let i=0;i<10;i++)add('speed'+i,numeral(i,'36f9ff'),0,0);
for(const type of ['home','pause','mute','sound','scores','timer','finish','stage'])
  add(type,panel.control(type),0,0);
await build();
