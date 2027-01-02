// SPDX-License-Identifier: GPL-3.0-or-later
// Original bitmap lettering. The translated, semantic title stays in the h1.
const letters={
  D:['111110','110011','110011','110011','110011','110011','111110'],
  I:['1111','0110','0110','0110','0110','0110','1111'],
  L:['110000','110000','110000','110000','110000','110000','111111'],
  V:['110011','110011','110011','110011','110011','011110','001100'],
  F:['111111','110000','110000','111110','110000','110000','110000'],
  U:['110011','110011','110011','110011','110011','110011','011110'],
  S:['011111','110000','110000','011110','000011','000011','111110'],
  N:['110011','111011','111011','111111','110111','110111','110011'],
  A:['011110','110011','110011','111111','110011','110011','110011'],
  M:['1100011','1110111','1111111','1101011','1100011','1100011','1100011'],
  T:['111111','111111','001100','001100','001100','001100','001100'],
  E:['111111','110000','110000','111110','110000','110000','111111']
};
const gold=['#fffdb1','#ffe535','#ffcf0a','#ffad0a','#ff9400','#ff7300','#ff5506','#bc2b0d'];
const chrome=['#fff','#e8f4ff','#bbd5ff','#7cbeff','#00f8ff','#00cfff','#1277ff','#1633b5'];

export function drawTitle(canvas,factory,english){
  const ctx=canvas.getContext('2d'),colors=factory?chrome:gold;
  const word=english?'LIVE FUSE':'DINAMITE';
  ctx.clearRect(0,0,116,23);
  let x=english?1:4;
  for(const letter of word){
    if(letter===' '){x+=6;continue}
    const rows=letters[letter];
    for(let y=0;y<=6;y++){
      const skew=Math.floor((6-y)/2);
      for(let j=0;j<rows[y].length;j++){
        if(rows[y][j]==='0')continue;
        const left=x+j*2+skew,top=5+y*2;
        ctx.fillStyle=colors[7];ctx.fillRect(left,top+2,2,2);
        ctx.fillStyle=colors[y];ctx.fillRect(left,top,2,2);
        if(y===0||rows[y-1][j]==='0'){
          ctx.fillStyle=colors[Math.max(0,y-2)];ctx.fillRect(left,top,2,1);
        }
      }
    }
    x+=rows[0].length*2+2;
  }
  ctx.fillStyle=colors[4];
  ctx.fillRect(44,0,1,5);ctx.fillRect(41,2,7,1);
  ctx.fillRect(41,0,1,1);ctx.fillRect(47,0,1,1);
  ctx.fillStyle='#fff';ctx.fillRect(43,2,3,1);ctx.fillRect(44,1,1,3);
}

export function drawPower(canvas,sheet,stamp,game,inline,factory){
  canvas.width=inline?124:58;
  canvas.height=inline?22:46;
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  for(let row=0;row<2;row++){
    const x=inline?row*66:0,y=inline?0:row*24;
    if(!inline){
      ctx.fillStyle='#87a7d1';
      for(const line of [y,y+20])ctx.fillRect(x+3,line,52,1);
      for(const col of [x,x+57])ctx.fillRect(col,y+3,1,15);
      for(const col of [x+1,x+55])for(const line of [y+1,y+18])ctx.fillRect(col,line,2,2);
      ctx.fillStyle='#111632';ctx.fillRect(x+2,y+2,54,17);
    }
    stamp(ctx,sheet,row?37:22,x+2,y+1,19);
    const count=row?game.radius:game.capacity-game.bombs.length;
    const slots=row?5:game.capacity;
    // Hollow sockets are equipped charges, temporarily in use on the board.
    for(let i=0;i<slots;i++){
      const col=x+24+3*(5-slots)+i*6;
      ctx.fillStyle=i<count?(factory?'#17caff':'#ffb200'):'#87a7d1';
      ctx.fillRect(col,y+8,5,6);
      ctx.fillRect(col+1,y+7,3,8);
      if(i<count){
        ctx.fillStyle=factory?'#dfffff':'#fffd9a';ctx.fillRect(col+1,y+8,3,2);
        ctx.fillStyle=factory?'#3076ff':'#fa7408';ctx.fillRect(col+1,y+13,3,2);
      }else{
        ctx.fillStyle='#10132b';ctx.fillRect(col+1,y+8,3,6);
      }
    }
  }
}
