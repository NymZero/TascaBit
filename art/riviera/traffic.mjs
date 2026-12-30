// SPDX-License-Identifier: GPL-3.0-or-later
import {pixels,seed} from './pixels.mjs';

export const vehicles={
  hatch:['552950','862465','ce448e','ff8cc6','ffe5b9'],
  sedan:['76273a','c0571d','ff9c12','ffe452','fff8bc'],
  coupe:['122442','204791','3970c6','52bffc','a5fcff'],
  van:['493157','836887','c1a699','f3cfaa','ffffd8'],
  truck:['631a2c','9a2330','dd4030','ff7c37','ffdc83']
};
export function vehicle(type,palette=vehicles[type]){
  const [base,dark,paint,light,hi]=palette;
  const tall=type==='truck'||type==='van',h=type==='truck'?98:tall?78:type==='hatch'?59:type==='sedan'?53:45;
  const {image,rect,poly,bevel,line}=pixels(76,h);
  const mid=38,y=h-33;
  const ink='130e22',glass='241b35';
  for(const s of [-1,1]){
    bevel(ink,mid+s*26-6,h-20,12,20,2);
    rect('392740',mid+s*26-4,h-15,2,13);
    bevel(ink,mid+s*33-4,y-8,8,7);
    rect(light,mid+s*33-3,y-7,6,2);
  }
  rect(ink,9,h-17,58,14);
  bevel(ink,4,y,68,28,3);bevel(base,5,y+1,66,23);
  rect(dark,6,y+5,64,15);
  rect(paint,6,y+1,64,12);
  rect(hi,7,y+1,56,2);rect(light,7,y+3,4,11);
  if(!tall){
    const slant=type==='hatch'?10:15;
    poly(ink,5,y+2,slant,2,slant+4,0,72-slant,0,76-slant,2,71,y+2);
    poly(paint,6,y+2,slant+2,2,74-slant,2,70,y+2);
    rect(hi,slant+4,1,65-2*slant,2);
    line(light,slant+1,4,8,y,3);
    const low=type==='hatch'?y:y-2;
    poly(ink,12,low,slant+5,5,71-slant,5,64,low);
    poly(glass,15,low-1,slant+7,6,69-slant,6,61,low-1);
    poly('544164',16,low-2,slant+7,6,slant+20,6,29,low-2);
    if(type==='hatch'){
      rect('372546',17,y-5,42,4);line('0f0b20',35,y-1,53,y-6,2);
      rect(ink,12,1,52,2);rect(light,13,0,48,1);
    }else if(type==='coupe'){
      rect(ink,6,y,64,5);rect(light,6,y,60,2);
      rect(ink,11,y,3,9);rect(ink,62,y,3,9);
    }else rect(light,10,y+1,54,2);
  }else if(type==='van'){
    bevel(ink,6,0,64,y+8,5);bevel(light,8,2,60,y+5,3);
    rect(hi,11,2,49,2);rect(paint,62,4,5,y-2);
    for(const x of [12,40]){
      bevel(ink,x,10,24,21);rect(glass,x+1,12,21,17);
      poly('494567',x+2,26,x+3,12,x+16,12,x+7,26);
    }
    rect(base,37,5,2,y+7);rect(dark,40,y-5,7,3);
  }else{
    rect(ink,2,0,72,y+11);rect(paint,4,2,68,y+6);
    rect('ffd59a',7,5,62,y-1);rect('ffedd0',10,6,54,y-4);
    for(let i=10;i<y;i+=5)rect('e7b997',9,i,56);
    for(const x of [14,37,60]){
      rect(base,x,5,3,y-1);rect('e7ceb3',x,6,1,y-2);
      rect(dark,x-2,y-8,7,5);
    }
    rect(light,3,2,70,2);
  }
  const lampY=tall?y+10:y+6;
  for(const s of [-1,1]){
    const x=mid+s*23-7;
    bevel('6d102f',x-1,lampY-1,17,9);
    rect('ff2431',x,lampY,15,5);
    rect('ff802b',x+(s>0?10:0),lampY,5,5);
    rect('fff09c',x+4,lampY+1,7,2);
  }
  rect('0d0a1a',7,h-12,62,7);rect('544156',7,h-12,61,2);
  rect(ink,28,h-18,20,8);rect('ffdfb6',30,h-17,16,5);
  rect('987f88',53,h-6,7,2);
  return image;
}

export function fx(kind){
  const p=pixels(40,40),rand=seed(124);
  if(kind==='blink'){
    for(let i=17;i>2;i-=3)p.oval('ffc62d25',19,19,i);
    p.rect('ff890b',10,15,20,10);p.rect('fffa98',12,16,16,7);p.rect('fffadc',14,17,12,3);
  }else if(kind==='sparks'){
    for(let i=0;i<16;i++){
      const a=rand()*6.28,d=6+rand()*12;
      p.line(i%2?'fffab1':'ffab29',20+d*.5*Math.sin(a),20+d*.5*Math.cos(a),20+d*Math.sin(a),20+d*Math.cos(a),1+i%2);
    }
  }else{
    for(let i=0;i<20;i++)p.oval(i%2?'fff1d854':'88769443',10+rand()*20,10+rand()*19,rand()*6+2);
  }
  return p.image;
}

export function shadow(){
  const p=pixels(256,28);
  p.oval('1b123449',128,14,127,13);
  p.oval('100e2c99',128,13,124,11);
  p.oval('10081fcc',128,10,112,9);
  return p.image;
}
