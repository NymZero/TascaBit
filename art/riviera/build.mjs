// SPDX-License-Identifier: GPL-3.0-or-later
// Run from the project root with Node and @napi-rs/canvas.
import {collection} from '../racing-sheet.mjs';
import {roadster} from './roadster.mjs';
import {shadow,fx,vehicle,vehicles} from './traffic.mjs';
import * as coast from './coast.mjs';
import * as panel from './panel.mjs';

const {add,build}=collection('riviera');
for(const [i,t] of [-1,-.48,0,.48,1].entries()){
  add('car'+i,roadster(t),152,150);
  add('brake'+i,roadster(t,true),152,150);
}
for(const type of Object.keys(vehicles))add(type,vehicle(type));
for(const type of ['blink','sparks','smoke'])add(type,fx(type),20,20);
add('shadow',shadow(),128,11);
add('palmLeft',coast.palm(1),81,258);
add('palmRight',coast.palm(-1),143,258);
add('signLeft',coast.sign(true));add('signRight',coast.sign(false));
add('flowers',coast.shrubs(true));add('bush',coast.shrubs(false));
add('cape',coast.cape());add('asphalt',coast.asphalt(),0,0);
for(const name of ['villa','cypress','rail','wall','gate','sail'])add(name,coast[name]());
add('cluster',panel.cluster(),0,0);
for(let i=0;i<10;i++)add('speed'+i,panel.numeral(i),0,0);
for(const type of ['home','pause','mute','sound'])add(type,panel.button(type),0,0);
for(const type of ['timer','finish','stage'])add(type,panel.badge(type),0,0);
add('scores',panel.scores(),0,0);
await build();
