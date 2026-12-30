// SPDX-License-Identifier: GPL-3.0-or-later
import {pixels,round,seed} from './pixels.mjs';

export function palm(wind){
  const {image,line,rect,oval,poly}=pixels(216,260);
  const rand=seed(144+wind);
  // A gently curved trunk, with alternating light and shade on old leaf scars.
  const trunk=y=>112-wind*(31*Math.sin((y-60)/135)+.06*(y-60));
  for(let y=258;y>=51;y--){
    const x=trunk(y),r=6+(y-55)/41,d=y%9;
    rect('24152b',x-r,y,2*r);
    rect(d<3?'422033':'77372d',x-r+1,y,r*1.35);
    rect(d<3?'903e2b':'c66331',x-r+2,y,r/2);
    rect('f9a43c',x-r+2,y,1);
    if(!d)line('32152d',x-r-1,y+1,x+r,y-4,2);
    if(rand()<.4)rect('9e4b33',x+r*rand(),y,2,2);
  }
  const shade=['09182c','0a2e33','124034','296134','739122','d0c536','ffe35d'];
  function frond(s,length,arch,fall,light){
    const point=t=>[112+s*Math.sin(t*1.45)*length,54-4*arch*t*(1-t)+fall*t*t];
    const count=Math.floor(length*.37);
    for(let i=0;i<count;i++){
      const t=i/count,[x,y]=point(t),[u,v]=point((i+1)/count);
      const size=(8+Math.sin(Math.PI*t)*17)*(1-t*.58)*(.65+.45*rand());
      const dx=(.26+.54*t)*s*size;
      const col=Math.max(0,Math.min(5,light+Math.floor(rand()*3)-1));
      poly(shade[0],x-2*s,y,u+6*s,v,x+dx+3*s,y+size*.7,x+dx,y+size+4,x+dx*.42,y+size*.6);
      line(shade[col],x,y,x+dx*.8,y+size*.5,4);
      line(shade[Math.max(1,col-1)],x+dx*.8,y+size*.5,x+dx,y+size,2);
      line(shade[Math.min(6,col+2)],x,y,x+dx*.55,y+size*.28,2);
      if(i%3===0)rect(shade[6],x,y-1,2,1);
      line(shade[Math.min(6,light+1)],x,y,u,v,3);
    }
  }
  for(const s of [-1,1]){
    frond(s,42+7*s*wind,48,-8,3);
    frond(s,89-9*s*wind,33,5,3);
    frond(s,95-2*s*wind,14,32,2);
    frond(s,32,0,66,2);
    frond(s,80+7*s*wind,26,46,4);
    frond(s,54,10,57,3);
  }
  frond(wind,25,39,-18,4);
  for(const [x,y] of [[103,57],[117,59],[111,65]]){
    oval('1a1524',x,y,5);oval('593024',x-1,y-2,3);rect('b46525',x-2,y-3,3,2);
  }
  return image;
}

export function cypress(){
  const {image,rect,poly}=pixels(40,150),rand=seed(65);
  rect('432735',17,119,6,31);
  poly('0c2032',4,116,8,56,17,5,21,1,25,19,30,55,36,116,26,132,11,130);
  for(let i=0;i<800;i++){
    const y=5+rand()*120,r=4+Math.min(y/8,9),u=rand();
    const k=round(Math.min(4,4*(1-u)**1.8+rand()*.75));
    rect(['102f35','17483c','356134','728729','adc32e'][k],18+(u*2-1)*r,y,1+rand()*3,2+rand()*7);
  }
  return image;
}
function bush(p,x,y,w,h,flowers,rand){
  const colors=flowers?['471435','83104c','b40958','de0065','ff1872','ff559a','ffacd1']:
    ['0a2131','142d34','1c4937','356031','6a8b28','abbb1e','ffdb3a'];
  p.oval(colors[0],x,y,w,h);
  for(let i=0;i<Math.max(28,w*h*.9);i++){
    const a=rand()*6.2832,r=Math.sqrt(rand()),dx=Math.cos(a)*r,dy=Math.sin(a)*r;
    const c=round(Math.max(0,Math.min(6,1.3-dx*1.7-dy*2.7+rand()*2.2)));
    p.rect(colors[c],x+w*dx,y+h*dy,1+rand()*3,1+rand()*4);
  }
}
export function shrubs(flowers){
  const p=pixels(106,68),rand=seed(flowers?328:2);
  for(const [x,y,r] of [[59,30,25],[31,39,19],[81,44,19],[17,50,13],[44,54,10],[66,51,12]])
    bush(p,x,y,r,r*.86,false,rand);
  if(flowers)for(const [x,y,r] of [[50,23,15],[33,31,9],[65,29,9],[24,40,9],[21,48,5],[74,36,5],[42,37,8]])
    bush(p,x,y,r,r*.85,true,rand);
  return p.image;
}

export function wall(){
  const p=pixels(108,105),rand=seed(916);
  p.rect('e5aa84',0,13,108,92);
  for(let i=0;i<9;i++){
    for(let j=0;j<7;j++){
      const x=j*21-(i%2?7:16),y=i*11+16;
      p.rect(['f9cca0','ffdcb4','f4ba98','ffdfa7','edb192'][round(rand()*4)],x,y,20,10);
      p.rect('fff1cc',x+2,y,10+rand()*7);
      p.rect('d89583',x+18,y+rand()*6,1,3);
      p.rect('d89583',x+4,y+6,3,2);
    }
  }
  p.rect('99616a',0,11,108,6);p.rect('ffebbf',0,11,108,3);p.rect('905d72',0,101,108,4);
  for(let i=0;i<16;i++){
    const x=i*7-1;
    bush(p,x,11+rand()*4,7,5,false,rand);
    if(i>5&&i<14)bush(p,x,14+rand()*21,8,11,true,rand);
  }
  for(let i=0;i<6;i++)bush(p,58+i*4,32+i*5,9-i,9,true,rand);
  return p.image;
}

export function villa(){
  const p=pixels(144,144),rand=seed(44);
  function house(x,y,w,h){
    p.rect('90526a',x+6,y,w-12,h);
    p.rect('ffc99f',x+8,y,w-23,h);
    p.rect('fff5c3',x+8,y,10,h);
    p.poly('893b43',x,y+1,x+13,y-12,x+w-15,y-12,x+w,y+1,x+w-5,y+5,x+5,y+5);
    p.poly('ef7030',x+2,y,x+13,y-12,x+w-22,y-12,x+w-12,y);
    for(let i=0;i<w-32;i+=5)p.line('ffae41',x+13+i,y-11,x+4+i,y-1,2);
    p.rect('ffc777',x+2,y,w-8,2);
    for(let a=15;a<w-24;a+=20){
      for(let b=11;b<h-16;b+=27){
        p.rect('b15d4a',x+a-1,y+b-1,9,17);
        p.rect('23203b',x+a,y+b,7,16);p.rect('286167',x+a-3,y+b,3,15);
        p.rect('133942',x+a+7,y+b,3,15);p.rect('fff2da',x+a-2,y+b+15,11,2);
      }
    }
  }
  house(48,17,65,58);house(18,51,80,74);house(74,76,65,58);
  for(let i=0;i<13;i++)bush(p,i*9+13,128,11,8+rand()*6,false,rand);
  for(let i=0;i<6;i++)bush(p,26+i*7,110+rand()*13,9,7,true,rand);
  return p.image;
}

export function sign(left){
  const {image,rect,poly,bevel}=pixels(78,56);
  for(const x of [12,60]){
    rect('262137',x,25,5,31);rect('f8d7b5',x,26,2,29);
  }
  bevel('332037',0,1,78,35);bevel('fff5cb',1,0,76,33);
  for(let i=0;i<3;i++){
    const x=left?75-23*i:3+23*i,s=left?-1:1;
    poly('b21925',x,2,x+s*12,2,x+s*23,16,x+s*12,31,x,31,x+s*11,16);
  }
  return image;
}

export function gate(){
  const {image,rect,bevel,text}=pixels(360,170);
  for(const x of [3,342]){
    rect('16132d',x,34,15,136);rect('faf2ce',x+2,37,10,133);
    for(let y=38;y<163;y+=20)rect('ea4622',x+2,y,10,10);
    rect('673d68',x+10,34,3,136);
  }
  bevel('0c142e',0,0,360,47,5);bevel('ffcb53',2,2,356,42,4);
  bevel('151633',4,4,352,38,3);
  text('fff1bc','CHECKPOINT',180,12,30);
  for(const x of [10,302])for(let i=0;i<6;i++)for(let j=0;j<4;j++)
    if((i+j)%2===0)rect('fff8d5',x+i*8,7+j*8,8,8);
  return image;
}
export function rail(){
  const {image,rect}=pixels(80,34);
  rect('241831',34,10,9,24);rect('7a6381',35,10,6,24);rect('ce9e9d',35,10,2,24);
  for(const [y,h,c] of [[0,2,'fff2c3'],[2,2,'af95a6'],[4,3,'634d71'],[7,4,'372c4e'],[11,2,'a38ca1'],[13,3,'20192f']])
    rect(c,0,y,80,h);
  rect('fff5db',36,4,3,3);
  return image;
}
export function sail(){
  const {image,poly,rect}=pixels(29,39);
  rect('4d354c',14,0,1,32);
  poly('fffadc',13,3,13,30,1,30);poly('ffb294',16,6,27,29,16,29);
  poly('68304a',0,32,29,32,25,36,5,36);rect('ffecab',5,33,20);
  rect('fff7cf',8,37,16);
  return image;
}

// Translucent repeating chips of asphalt. Offset the pattern by travelled distance.
export function asphalt(){
  const {image,rect}=pixels(64,64),rand=seed(438);
  for(let i=0;i<460;i++){
    const x=rand()*63,y=rand()*63;
    rect(i%2?'fbb8980e':'08092217',x,y,i%3===0?2:1,1);
    if(i%5===0)rect('1a17360f',x+2,y+2,1,1);
  }
  return image;
}

// A headland for the middle distance, independent of the horizon.
export function cape(){
  const p=pixels(182,86),rand=seed(103);
  p.poly('4a4665',3,77,26,68,34,54,69,44,100,16,167,35,181,78);
  for(let i=0;i<64;i++){
    const x=16+i*2.35;
    const y=68-42*Math.exp(-(((x-112)/55)**2)) +rand()*7;
    const l=7+rand()*12;
    p.poly(['af8192','e9ac94','976e87','665579'][i%4],x,y,x+8,y+1,x+6,76,x-l,76);
    p.line(i%3?'ffe4ad':'cd9e9c',x+1,y+1,x-l*.6,y+(76-y)*.7,2);
  }
  for(let i=0;i<24;i++){
    const x=25+i*6;
    bush(p,x,64-40*Math.exp(-(((x-110)/55)**2)),8,5+rand()*9,false,rand);
  }
  for(let i=0;i<90;i++)p.rect(i%3?'fff1c8':'9ce4f2',rand()*170,75+rand()*5,rand()*8+1,1);
  return p.image;
}
