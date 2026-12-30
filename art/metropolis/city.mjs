// SPDX-License-Identifier: GPL-3.0-or-later
import {pixels,seed,round} from '../riviera/pixels.mjs';
import {vehicle} from '../riviera/traffic.mjs';

const ink='04061c',cyan='28eeff',pink='ff40d0',white='edfcff';
const paints={
  hatch:['422657','681791','bc36bb','ff86ff','ffccff'],
  sedan:['762d1d','c8611f','ffac10','ffeb55','ffffd8'],
  coupe:['202261','41239b','5b64cf','11d8ff','acffff'],
  van:['402e65','695382','a689c9','d7ccfa','e0ffff'],
  truck:['5b1938','ac1948','db195a','ff5268','ffa474']
};
export function traffic(name){
  const base=vehicle(name,paints[name]),taxi=name==='sedan';
  const p=pixels(76,base.height+(taxi?7:0));
  const h=p.image.height;
  p.g.drawImage(base,0,taxi?7:0);
  if(taxi){
    p.bevel(ink,28,0,20,9);
    p.rect('ff9d1c',29,1,18,7);
    p.rect('ffffc9',31,2,14,5);
    for(let i=0;i<6;i++)p.rect(ink,26+i*4,h-32,2,2);
  }
  for(const s of [-1,1]){
    const x=38+23*s,y=h-(h>70?21:25);
    for(let j=12;j>=4;j-=2)p.oval('ff003836',x,y,j,j*.7);
    p.rect('ff2038',x-7,y-3,15,6);
    p.rect('fffaac',x-5,y-2,11,3);
    p.rect('ffcecb',x-6,y-2,2,3);
    p.rect(s<0?cyan:pink,38+s*32,h-28,1,12);
  }
  return p.image;
}

export function reflection(){
  const p=pixels(104,90),rand=seed(5918);
  for(let y=0;y<90;y++){
    const dx=rand()*6-3;
    for(let x=0;x<104;x++){
      const d=Math.abs(x-52+dx)/50;
      const light=(1-y/90)**.85*Math.max(0,1-d)**2;
      if(light<.012)continue;
      const a=light*(.98+1.5*rand());
      const c=d<.14&&rand()>.43?'ff5061':d<.35?'ff003a':'f9004e';
      p.rect(c+Math.min(255,round(a*290)).toString(16).padStart(2,'0'),x,y);
    }
  }
  return p.image;
}

export function lamp(side){
  const p=pixels(138,246),{line,oval,rect}=p;
  const x=69,head=x+side*42;
  rect(ink,x-5,49,10,197);rect('4f3d87',x-3,49,6,197);
  rect('ffd063',x+side*2,50,2,183);
  rect('b08dff',x-side*3,50,1,185);
  for(let i=0;i<=39;i++){
    const y=20+30*(1-Math.sqrt(1-(1-i/39)**2));
    line(ink,x+side*i,y,x+side*i,y+1,9);
    line('8762a4',x+side*i,y,x+side*i,y+1,6);
    line('ff9c2a',x+side*i,y+1,x+side*i,y+2,3);
    line('ffef94',x+side*i,y+2,x+side*i,y+3,1);
  }
  for(let j=26;j>0;j-=2)oval('ff8d150f',head,24,j,j*.88);
  p.bevel(ink,head-15,15,30,9,3);
  rect('ff9545',head-13,18,26,6);
  rect('fff892',head-12,20,24,4);rect(white,head-10,20,20,3);
  p.bevel('211943',60,218,18,28,2);
  rect('675dbb',62,220,4,26);rect('ffc095',75,220,2,26);
  return p.image;
}

export function sign(left){
  const {image,rect,bevel,line}=pixels(104,58);
  for(const x of [13,87])rect('171639',x,35,5,23);
  bevel(pink,0,0,104,48,3);bevel('f8adff',1,1,102,46,3);bevel('110b32',3,3,98,42,2);
  for(const x of [25,52,79]){
    const d=left?-1:1;
    for(const [w,c] of [[15,'650e70'],[10,'d51bc2'],[7,'ff66d8'],[4,'fff3ff']]){
      line(c,x-d*6,11,x+d*6,24,w);line(c,x+d*6,24,x-d*6,37,w);
    }
  }
  return image;
}

export function gate(){
  const {image,rect,bevel,text}=pixels(360,170);
  for(const x of [3,342]){
    rect(ink,x,34,15,136);rect('473281',x+2,37,11,133);
    rect(cyan,x+3,37,3,133);rect(pink,x+10,37,3,133);
    for(let y=38;y<163;y+=20)rect('2b194c',x+2,y,11,4);
  }
  bevel('412074',0,0,360,47,5);bevel(pink,2,2,356,42,5);
  bevel(ink,4,4,352,38,3);
  text('5d23d5','CHECKPOINT',180,14,30);
  text('9ffbff','CHECKPOINT',180,12,30);
  for(const x of [10,302])for(let i=0;i<6;i++)for(let j=0;j<4;j++)
    if((i+j)%2===0)rect(white,x+i*8,7+j*8,8,8);
  rect(cyan,7,43,346);
  return image;
}

// An elevated spur recedes towards the central vanishing point. It is
// behind all road objects and moves independently of the distant skyline.
export function flyover(){
  const {image,rect,poly,oval}=pixels(296,182);
  for(const x of [13,41,98,211]){
    const y=65-58*Math.sqrt(x/296),w=4+x*.09;
    rect('110c35',x,y,w,182-y);
    rect('35316d',x+1,y,w*.55,182-y);
    rect('8d58ba',x,y,1,182-y);
    poly('191740',x-w,y,x+2*w,y,x+w,y+2*w,x,y+2*w);
  }
  let light=0;
  for(let x=0;x<296;x++){
    const y=round(62-59*Math.sqrt(x/296)),k=.28+x/215;
    rect('100925',x,y,1,21*k);
    rect('35205b',x,y,1,16*k);
    rect('1b1553',x,y,1,11*k);
    rect('af9aff',x,y,1,Math.max(1,2*k));rect('8562bd',x,y+11*k,1,Math.max(1,k*2));
    light+=1/k;
    if(light>14){
      light=0;
      oval('1485ff82',x,y+6*k,4*k,3*k);
      rect(cyan,x-2*k,y+4*k,4*k,Math.max(1,4*k));rect(white,x-k,y+5*k,2*k,Math.max(1,k));
    }
  }
  return image;
}

export function tower(variant){
  const p=pixels(128,260),{rect,oval}=p;
  const rand=seed(143+variant),neon=variant?pink:cyan;
  rect(ink,8,39,112,221);rect('221453',13,45,103,215);rect('0b0b33',43,40,70,220);
  for(const x of [21,76,108]){
    const h=7+rand()*22;
    rect('371858',x,h,3,40);oval('f712862e',x,h,8);rect('ff3983',x,h,3,5);rect(white,x+1,h,1,2);
  }
  rect(neon,10,46,109,3);
  for(let x=16;x<110;x+=9){
    for(let y=54;y<260;y+=11){
      const c=rand()<.52?'212358':rand()<.65?'ffd176':'52f6ff';
      rect(c,x,y,6,6);rect('070d552f',x,y+4,6,2);
    }
  }
  rect(neon,41,50,3,174);
  p.bevel('100724',36,78,78,68,4);
  rect(neon,38,80,74,63);
  rect('1f1848',40,82,70,59);
  for(let i=0;i<5;i++){
    const x=42+i*10;
    p.poly([cyan,'55bcff','a868ff','f963ff',pink][i],x,139,x+18,84,x+25,84,x+7,139);
  }
  return p.image;
}
