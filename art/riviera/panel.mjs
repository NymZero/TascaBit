// SPDX-License-Identifier: GPL-3.0-or-later
import {pixels,round} from './pixels.mjs';

const cream='ffedb4',ink='0b0a1e',rim='5b608d',edge='bac2ef',red='ff4620';
function dial(p,x,y,max){
  const {oval,rect,line,text}=p;
  for(const [r,c] of [[63,'06061b'],[62,'64617e'],[61,'f5ce94'],[60,'242239'],[57,'0b0c1e']])
    oval(c,x,y,r);
  const polar=(r,a)=>[x+r*Math.cos(a),y+r*Math.sin(a)];
  for(let i=0;i<320;i++){
    const a=2*Math.PI*i/320,c=Math.sin(a*4-.5);
    line(c>0?'fff5cb':c>-.7?'ada5ad':'4c4561',...polar(59,a),...polar(62,a),2);
    if(c>.8)line('fffbe3',...polar(63,a),...polar(63,a),1);
  }
  const tach=max===8,n=tach?8:6;
  for(let i=0;i<=n*4;i++){
    const a=(135+i*270/(n*4))*Math.PI/180;
    const major=i%4===0,hot=tach&&i>=27;
    line(hot?red:cream,...polar(54,a),...polar(major?49:51,a),major?2:hot?3:1);
    if(major){
      const [tx,ty]=polar(tach?38:35,a);
      text(cream,String(max*i/(n*4)),tx,ty-4,10);
    }
  }
  if(tach){
    text(cream,'X1000',x,y+31,10);
  }else text(cream,'KM H',x,y+31,10);
  if(!tach)line(cream,x+1,y+38,x+4,y+30);
}
export function cluster(){
  const p=pixels(400,130),{poly,rect,line,bevel,oval,text}=p;
  const cap=[0,24,29,8,45,3,111,3,127,11,273,11,289,3,355,3,371,8,400,24,400,130,0,130];
  for(const [dy,c] of [[-2,ink],[0,edge],[1,rim],[3,'32365c'],[8,'0c0b21'],[10,'191b37']]){
    poly(c,...cap.map((a,i)=>i%2&&a<100?a+dy:a));
  }
  rect('2b2c51',0,123,400,7);rect('0b0a1a',0,127,400,3);
  for(const x of [7,145,255,393]){
    for(const y of [31,118]){
      if(y===118&&x>10&&x<390)continue;
      oval(ink,x,y,5);oval('7e7891',x,y-1,4);oval('ffdeb3',x,y-2,3);
      oval('463852',x,y-1,2);line('211936',x-2,y+1,x+2,y-3);
    }
  }
  for(const [c,i] of [[ink,0],[rim,2],[ink,4]])
    bevel(c,146+i,26+i,108-i*2,69-i*2,12-i);
  dial(p,76,66,8);dial(p,324,66,240);
  for(const s of [-1,1]){
    rect('0d6e87',200+s*51,100,-s*12,2);rect('60ffe4',200+s*51,100,-s*12);
    rect('0d6e87',200+s*62,111,-s*22,2);rect('60ffe4',200+s*62,111,-s*22);
  }
  const {g}=p;
  g.save();g.translate(200,111);g.transform(1,0,-.2,1,0,0);
  text('f5b740','RIVIERA',0,-5,15);g.restore();
  text(cream,'KM H',200,77,10);line(cream,200,85,203,76);
  return p.image;
}

export function numeral(n,gold='ffda50'){
  const p=pixels(24,33);
  if(n===1){
    p.poly(gold,7,5,14,0,18,0,13,33,7,33,11,8,7,9);
    return p.image;
  }
  // A seven-segment face with slanted, bevelled strokes.
  const strokes=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'][n];
  for(const [name,y] of [['a',0],['g',14],['d',28]]){
    if(strokes.includes(name)){
      const x=5-y/7;
      p.poly(gold,x,y,x+16,y,x+18,y+2,x+14,y+5,x+2,y+5,x-1,y+2);
    }
  }
  for(const [name,x,y] of [['b',18,2],['c',16,16],['e',2,16],['f',4,2]]){
    if(strokes.includes(name))
      p.poly(gold,x,y+3,x+4,y,x+6,y+2,x+4,y+13,x+1,y+15,x-2,y+12);
  }
  return p.image;
}
export function button(icon){
  const p=pixels(56,44),{bevel,poly,rect,line,oval}=p;
  for(const [i,c] of [[0,'191830'],[1,rim],[2,'353758'],[3,'100f24']])bevel(c,i,i,56-2*i,44-2*i,6-i);
  rect(edge,7,1,42);
  if(icon==='pause'){
    for(const x of [18,31])rect(cream,x,13,7,19);
  }else if(icon==='home'){
    poly(cream,14,22,28,10,42,22,40,25,38,24,38,33,18,33,18,24,16,25);
    rect('100f24',26,25,5,8);
  }else{
    poly(cream,15,19,19,19,26,12,26,32,19,25,15,25);
    if(icon==='sound'){
      for(const size of [5,10,15])
        for(let i=-size*.66;i<=size*.66;i++)rect(cream,26+Math.sqrt(size*size-i*i),21+i,2,2);
    }else{
      line(cream,32,18,41,27,2);line(cream,32,27,41,18,2);
    }
  }
  return p.image;
}
export function scores(){
  const {image,bevel,rect}=pixels(200,44);
  bevel(rim,0,0,200,44,7);bevel('282944',1,1,198,42,6);bevel(ink,2,2,196,40,5);
  rect(edge,7,0,184);
  return image;
}
export function badge(kind){
  const {image,bevel,rect,line,oval}=pixels(108,26);
  bevel('090c26cc',0,0,108,26,4);
  if(kind==='timer'){
    oval('ffb21d',22,14,8);oval('161836',22,14,6);
    rect('ffb21d',19,3,6,2);rect('ffb21d',21,9,2,6);line('ffb21d',21,14,25,16,2);
  }else if(kind==='finish'){
    line(cream,8,21,13,5,2);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2===0)rect(cream,14+4*i-j,5+4*j,4,4);
  }
  return image;
}
