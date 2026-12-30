// SPDX-License-Identifier: GPL-3.0-or-later
import {pixels} from '../riviera/pixels.mjs';
import {progressPoint,bars} from '../../dist/metropolis-progress.mjs';

const cyan='34faff',white='b5fbff',dark='04041e';
export function control(icon){
  const badge=['timer','finish','stage'].includes(icon);
  const w=badge?108:icon==='scores'?200:56,h=badge?26:44;
  const {image,bevel,poly,rect,line,oval}=pixels(w,h);
  for(const [i,c] of [[0,'8146f0'],[1,'5428a4'],[2,dark]]){
    bevel(c,i,i,w-i*2,h-i*2,(badge?4:7)-i);
  }
  rect('d7a8ff',6,0,w-12);rect('b089ff',6,h-1,w-12);
  if(icon==='pause'){
    for(const x of [18,31])rect(white,x,12,7,20);
  }else if(icon==='home'){
    poly(white,14,22,28,8,42,22,39,22,39,34,30,34,30,24,26,24,26,34,17,34,17,22);
  }else if(icon==='sound'||icon==='mute'){
    poly(white,14,18,19,18,28,12,28,32,19,26,14,26);
    if(icon==='sound'){
      for(const size of [5,10,15])
        for(let i=-Math.floor(size*.63);i<=size*.63;i++)rect(white,27+Math.sqrt(size*size-i*i),21+i,2,2);
    }else{
      line(white,33,18,42,27,2);line(white,33,27,42,18,2);
    }
  }else if(icon==='timer'){
    oval(cyan,22,14,8);oval(dark,22,14,6);
    rect(cyan,19,3,6,2);rect(cyan,21,9,2,6);line(cyan,21,14,25,16,2);
  }else if(icon==='finish'){
    line(white,8,21,13,5,2);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2===0)rect(white,14+i*4-j,5+j*4,4,4);
  }
  return image;
}

export function cluster(){
  const {image,poly,rect,line,oval,text}=pixels(400,130);
  rect('0d0e2e',0,0,400,130);
  const cap=[0,25,32,6,126,6,136,13,264,13,274,6,368,6,400,25,400,130,0,130];
  for(const [n,c] of [[-2,'020114'],[0,'ada6ff'],[1,'453da7'],[3,'141550'],[7,'030426'],[8,'0ff4ff'],[9,'292773'],[12,'090922']]){
    poly(c,...cap.map((a,i)=>i%2&&a<100?a+n:a));
  }
  rect('232553',0,122,400,8);rect('504794',0,123,400);rect('0b0a1a',0,125,400,5);
  for(const s of [-1,1]){
    const shape=[9,48,29,30,134,30,141,37,141,87,112,117,25,117,9,101];
    for(const [i,c] of [[0,'5a54aa'],[1,'171b56'],[2,'06aff9'],[3,'091133'],[5,'02051f']]){
      poly(c,...shape.map((a,j)=>j%2?a+(a>64?-i:i):(s===1?400-a:a)+s*(a>70?i:-i)));
    }
    for(const y of [35,116]){
      const x=200+s*192;
      oval('040517',x,y,4);oval('625cb0',x,y,3);rect('fafaff',x-2,y-2,3,2);
      line('271457',x-1,y+2,x+2,y-1);
    }
  }
  for(const [n,c] of [[0,'4f55a3'],[2,'020219'],[4,'00e7ff'],[5,'0c2651'],[6,'02051c']]){
    const points=[144,40,156,28,244,28,256,40,256,85,244,97,156,97,144,85];
    poly(c,...points.map((a,i)=>a+(a>(i%2?62:200)?-n:n)));
  }
  for(let i=0;i<12;i++){
    rect(bars[i]+'25',20+10*i,80-i*3,8,5+i*3);
    if(!(i%2))rect(white,23+i*10,89,2,4);
  }
  for(let l=0;l<3;l++){
    let [x,y]=progressPoint(0);
    for(let i=1;i<=128;i++){
      const [u,v]=progressPoint(i/128);
      line(['08416e','12639c',cyan][l],x,y,u,v,[5,4,2][l]);
      x=u;y=v;
    }
  }
  const [x,y]=progressPoint(1);
  rect(white,x-1,y-12,2,13);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)
    if(!(i+j&1))rect('fffaff',x+i*3,y-12+j*3,3,3);
  text(white,'RPM',76,98,10);
  text(white,'KM H',200,79,10);line(white,200,87,203,78);
  for(const s of [-1,1])rect(cyan,200+s*75,110,-s*12,2);
  return image;
}
