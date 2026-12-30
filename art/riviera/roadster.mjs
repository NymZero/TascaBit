// SPDX-License-Identifier: GPL-3.0-or-later
import {pixels,round} from './pixels.mjs';

// Each pose has a common road contact at (152,150). The screen, seat backs,
// rear axle and bumper have different depths. The driver always sits left.
export function roadster(turn,lights=false){
  const {image,rect,poly,bevel,oval,line}=pixels(304,156);
  const ink='100c1e',dark='00384c',sea='008a91',ice='7affdf',sun='fffbd8';
  const base=152, rear=base-round(10*turn),seat=base+round(10*turn);
  const glass=base+round(25*turn),bow=base+round(19*turn);
  const amount=Math.abs(turn);
  const side=(sign,origin)=>({
    box:(c,x,y,w,h)=>rect(c,origin+sign*x,y,sign*w,h),
    face:(c,...points)=>poly(c,...points.map((a,i)=>i%2?a:origin+sign*a))
  });
  // Stop lights use the same positions as the lenses.
  function lamps(lit){
    for(const s of [-1,1]){
      const {face,box}=side(s,rear);
      face(ink,37,85,96,85,102,92,102,106,44,106);
      for(const row of [0,9]){
        const x=41+row/3,y=88+row;
        face(lit?'fc3835':'96162c',x,y,97,y,97,y+6,x+2,y+6);
        box(lit?'fff9b8':'ff3044',x+2,y+1,29,4);
        box(lit?'ffbd35':'da102d',x+16,y+1,5,4);
        box('ff7830',73,y+1,23,4);
        box('ffc535',73,y+1,9,4);
        box(lit?'ffffff':'ff98a0',x+4,y,14,1);
        box('ffbe58',84,y,10,1);
      }
    }
  }
  if(lights){lamps(true);return image}
  // Tyre treads and underbody.
  rect(ink,rear-100,99,200,45);
  for(const s of [-1,1]){
    const x=rear+s*99;
    bevel('0b0813',x-19,83,38,67,6);
    for(let i=0;i<5;i++){
      const a=x-16+i*7;
      rect('2b2034',a,111,5,34);
      rect('43314b',a,118,2,23);
      for(let j=0;j<4;j++)line('110d20',a,117+j*7,a+4,120+j*7,2);
    }
    const nx=glass+s*79;
    bevel(ink,nx-10,63,23,45,5);
    // Outer wing visible on the inside of a turn.
    const edge=rear+s*119, nose=bow+s*92;
    poly(dark,edge,121,nose,93,nose,46,seat+s*80,48,rear+s*93,111);
    poly('00a3ad',edge,109,nose,69,nose,46,seat+s*70,48,rear+s*105,86);
    line('67eed7',nose,46,edge,74,3);
  }
  // Windscreen opening, top rail, pillars and mirror.
  poly(ink,seat-87,48,seat-74,36,seat+74,36,seat+87,48);
  poly('7cb9cf33',glass-52,11,glass+52,11,seat+68,34,seat-69,34);
  poly('9ddde333',glass-49,12,glass-20,12,seat-48,32,seat-67,32);
  rect(ink,glass-58,7,116,6);rect('04bebb',glass-59,7,118,2);
  rect(sun,glass-52,7,29,1);rect(ice,glass+4,7,38,1);
  line('a8f3ea',seat-66,35,seat+66,35,2);
  for(const s of [-1,1]){
    const a=glass+56*s,b=seat+76*s;
    line(ink,a,11,b,43,9);line('008e96',a+3*s,10,b+3*s,42,3);
    line(ice,a+3*s,10,b+3*s,42);
    const m=bow+s*83;
    bevel(dark,m-9,35,18,14,5);bevel('00c8bf',m-8,35,16,10,4);
    rect(ice,m-5,35,10);rect('0b6476',m-6,43,10,2);
  }
  rect(ink,glass-1,10,4,4);
  bevel(ink,glass-12,12,25,9);
  rect('7898ab',glass-10,14,21,5);rect('afd8dd',glass-7,14,12,2);
  // Steering wheel, hands and driver's silhouette.
  const head=seat-39+round(3*turn);
  oval(ink,seat-29,43,17,15);oval('005360',seat-29,43,13,12);
  line('a05a38',seat-25,29,seat-20,31,2);
  rect('de7640',seat-19,35,5,9);rect('ffc480',seat-18,37,5,7);
  rect('ffd490',seat-19,34,4,4);
  rect('341727',seat-13,42,5,2);
  rect('ffd293',head-9,16,18,16);rect('9e462b',head-7,25,15,12);
  rect('ff9659',head+9,21,2,5);
  bevel('1d0e17',head-11,6,22,22,4);
  for(let i=-10;i<11;i+=3){
    const y=5+round(Math.abs(i)*.27)+[0,2,-1,1][(i+10)%4];
    rect('170e18',head+i,y,4,11);
    rect('482127',head+i,y+2,3,(i+12)%4+2);
    rect('6d3428',head+i,y+3,2);
  }
  for(let i=0;i<6;i++)rect('552a26',head-9+3*i,10+i%3,2,i%4+1);
  for(const s of [-1,1]){
    const x=seat+s*41;
    bevel('673022',x-20,39,40,17,5);
    bevel('de8134',x-17,28,34,25,5);
    bevel('ffbf55',x-14,28,28,18,3);
    rect('ffeb91',x-11,28,22,2);
    bevel('ba5925',x-12,31,24,17,3);
    rect('823321',x-13,41,26,6);
    rect('ff993e',x-16,34,2,8);
  }
  // Deck and flared rear fenders.
  const deck=base+round(6*turn);
  poly('008c96',bow-89,48,seat-76,42,seat+76,42,bow+89,48,rear+98,66,rear-98,66);
  poly('008c96',bow-89,48,deck-68,43,deck+68,43,bow+89,48,rear+110,75,rear-110,75);
  poly('00e6c6',deck-63,44,deck+63,44,rear+89,77,rear-89,77);
  poly('00c6be',deck-52,47,deck+52,47,rear+68,71,rear-68,71);
  for(const s of [-1,1]){
    const a=bow+s*89,b=deck+s*64,c=base+s*99,d=rear+s*119;
    poly('00d6c6',b,44,a,48,d,72,d,105,rear+s*73,88);
    poly('079797',b,45,deck+s*82,48,rear+s*78,73,rear+s*67,69);
    poly('14f4d0',a,48,c,49,d,72,c,80,rear+s*83,68);
    poly(sun,b,44,b+s*4,44,rear+s*81,69,rear+s*78,68);
    line(ice,a,48,c,50,2);line(sun,c,50,d,72,2);
    const {face}=side(s,rear);
    face('008291',96,72,114,63,120,75,120,108,108,130,91,117);
    face('00afac',101,79,115,66,119,76,108,98);
    face(dark,114,111,119,91,119,119,107,130,98,126);
    face(s===-1?'fffcc9':'99fff2',96,72,111,55,115,61,103,81);
    face('23fad0',88,72,107,54,110,56,95,74);
    for(let i=0;i<3;i++){
      const from=deck-round(i*turn*1.6)+s*(19+i),y=51+4*i;
      rect('006677',from,y,s*(26+i),2);rect('08243a',from,y+1,s*(26+i));
      rect(ice,from,y+2,s*(26+i));
    }
  }
  line(sun,deck-69,44,deck+69,44,2);
  line(ice,rear-91,69,rear+91,69,2);
  // Bumper, inset grille, plate, chrome and twin pipes.
  bevel('005366',rear-106,72,212,59,11);
  bevel('007d86',rear-103,76,206,47,7);
  rect('00475e',rear-94,82,188,5);
  rect('009e99',rear-42,87,84,21);
  rect('00d8ba',rear-37,100,74,10);
  rect('007477',rear-9,91,19,3);
  for(const dx of [-5,0,6])rect('069b94',rear+dx,91,2,3);
  rect('8cffdd',rear-95,72,190,2);rect(sun,rear-88,72,123);
  rect('103749',rear-104,108,208,15);
  rect('00273c',rear-102,115,204,13);
  rect(ice,rear-104,107,208,2);
  lamps(false);
  bevel('00435b',rear-33,101,66,32,5);
  bevel('0c1123',rear-29,104,58,27,3);
  rect('733745',rear-23,107,46,14);rect('ffe5b6',rear-23,109,46,12);
  bevel('090916',rear-76,119,152,20,7);
  bevel('2d2944',rear-46,123,92,14,4);
  rect('5c5770',rear-41,124,82,2);rect('110e22',rear-43,129,86,8);
  for(const s of [-1,1]){
    const x=rear+s*59;
    bevel('e6cca7',x-10,122,20,11,2);rect('fff9cd',x-7,122,14,2);
    bevel('0b0914',x-8,124,16,8,2);rect('947689',x-6,132,12);
    rect('514258',x+12*s,133,4,3);
  }
  if(amount>.6)line('fff4c0',rear-91,74,rear-72,74);
  return image;
}
