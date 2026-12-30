// SPDX-License-Identifier: GPL-3.0-or-later
// All Racing skins use the same car origin, cropping rules and score layout.
const {round}=Math;
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const number=(n,digits)=>String(Math.max(0,Math.floor(n))).padStart(digits,'0');

export function instruments(g,atlas,frames,ink,cream){
  // Anchors are contact points for scenery and vehicles. Coordinates refer
  // to the upper left for the interface. A ridge can mask the bottom rows.
  function stamp(name,x,y,scale=1,clip=Infinity){
    const [sx,sy,w,h,ax,ay]=frames[name];
    const left=round(x-ax*scale),top=round(y-ay*scale);
    const width=round(w*scale),height=round(h*scale);
    const rows=Math.min(height,Math.floor(clip)-top);
    if(width<1||rows<1)return;
    g.drawImage(atlas,sx,sy,w,h*rows/height,left,top,width,rows);
  }
  function car(x,y,pose=2,braking=false,scale=1){
    const i=clamp(round(pose),0,4);
    stamp('shadow',x+(2-i)*4*scale,y,scale);
    stamp('car'+i,x,y,scale);
    if(braking)stamp('brake'+i,x,y,scale);
  }
  function label(value,x,y,size,color=cream){
    g.fillStyle=color;g.font=size+'px Bits, monospace';g.textAlign='left';
    g.textBaseline='alphabetic';g.fillText(value,round(x-g.measureText(value).width/2),y+round(size*.7));
  }
  function tracked(value,x,y){
    for(let i=0;i<value.length;i++)label(value[i],round(x+9*(i-(value.length-1)/2)),y,10);
  }
  function header({score,best,muted=false,en=false}){
    g.save();
    g.fillStyle=ink;g.fillRect(0,0,400,52);
    stamp('home',6,4);stamp('scores',70,4);stamp(muted?'mute':'sound',278,4);stamp('pause',340,4);
    tracked(en?'SCORE':'PUNTI',110,12);
    tracked(en?'BEST':'RECORD',110,31);
    for(const [n,y] of [[score,8],[best,27]]){
      const str=number(n,6);
      label(str,208,y,Math.min(20,Math.floor(146/str.length)));
    }
    g.restore();
  }
  function raceInfo({stage,seconds,meters,en=false}){
    g.save();
    stamp('stage',16,0);stamp('timer',146,0);stamp('finish',276,0);
    tracked(en?'STAGE':'TAPPA',51,10);
    const section=number(stage,2);
    label(section,101,6,Math.min(20,Math.floor(48/section.length)));
    const time=Math.ceil(clamp(seconds,0,50));
    label('0',190,6,20,time<=10?'#ff7854':cream);
    g.fillRect(198,9,3,3);g.fillRect(198,15,3,3);
    label(number(time,2),220,6,20,time<=10?'#ff7854':cream);
    label(number(Math.ceil(meters),1),333,6,20);
    label('M',369,10,10);
    g.restore();
  }
  return {stamp,car,header,raceInfo};
}
