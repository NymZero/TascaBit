// Original pixel graphics for the two cabinets. One pixel = two field units.
// Rebuild static layers only when the theme, background or viewport changes.
const glyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',
 H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',
 P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',
 X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',' ':'00000000000000','-':'0000001f000000',
 0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e'
};

export function createArt(theme,atlas){
 const pagoda=theme.id==='pagoda-splash';
 let c;
 function surface(w,h,paint){
   const image=document.createElement('canvas');
   image.width=w; image.height=h;
   c=image.getContext('2d');
   c.imageSmoothingEnabled=false;
   paint();
   return image;
 }
 const ink=pagoda?'#170a21':'#03041a',hot=pagoda?'#ffbe40':'#ff9732',lite=pagoda?'#ffedab':'#68f6ff',white='#ffffed',dark=pagoda?'#40152d':'#111448';
 function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
 function stamp(x,y,map,colors){map.forEach((row,j)=>[...row].forEach((ch,k)=>{if(ch!=='.')r(x+k,y+j,1,1,colors[ch])}))}
 function txt(str,x,y,col,scale=1,bold=0,italic=0){
  const step=scale*6+bold;
  x=Math.floor(x-(step*str.length-scale)/2);
  [...str].forEach((ch,k)=>{for(let v=0;v<7;v++){
   let row=parseInt(glyphs[ch].slice(v*2,v*2+2),16);
   for(let h=0;h<5;h++)if(row&(16>>h))r(x+step*k+h*scale+(italic?Math.floor((6-v)/2):0),y+v*scale,scale+bold,scale,Array.isArray(col)?col[v]:col);
  }})
 }
 function glint(x,y,color){r(x-2,y,5,1,color);r(x,y-2,1,5,color);r(x,y,1,1,white)}
 function flower(x,y){stamp(x-3,y-3,['.aa.aa.','.ab.ba.','..bab..','abacaba','ab.b.ba','..bab..','..aa...'],{a:'#fa665d',b:'#ffc187',c:white})}

 const fore=pagoda?'#b33229':'#2c51a7';
 const title=surface(216,25,()=>{
 const colors=pagoda?['#fffbd3','#fffbd3','#ffdb71','#ffb737','#ff8939','#ff6332','#ff4125']:['#ecffff','#c8ffff','#65f3ff','#1cb5fa','#7993ff','#87aaff','#b5ccff'];
 const title=theme.name.toUpperCase();

 for(let j=0;j<2;j++){
  c.save();if(j){c.translate(216,0);c.scale(-1,1)}
  if(pagoda){
   for(let i=0;i<3;i++){r(2+i*3,6+5*i,18-4*i,1,i===1?hot:fore);r(3+i*3,7+5*i,15-5*i,1,dark)}
   flower(14,11);flower(8,18);
  }else{
   for(let i=0;i<4;i++){r(2,5+i*4,21-i*3,2,i===0?lite:fore);r(25-i*3,5+i*4,3,2,hot)}
   glint(30,15,lite);
  }
  c.restore();
 }
 txt(title,108,8,dark,2,1,!pagoda);txt(title,108,6,fore,2,1,!pagoda);txt(title,108,4,colors,2,1,!pagoda);
 r(8,24,200,1,fore);

 });
 function backdrop(height){
  const h=Math.ceil(height/2)+8, end=h-20;
  return surface(216,h,()=>{
   r(0,0,216,h,ink);
   if(atlas?.width){
     const half=atlas.width/2;
     c.drawImage(atlas,(pagoda?half:0)+2,1,half-4,atlas.height-2,8,8,200,end-8);
   }
   r(8,8,200,end-8,pagoda?'#15071b35':'#00032a33');
   for(let j=0;j<10;j++){
     const x=16+(j*57)%181,y=Math.round(end*(.38+(j*41%165)/330));
     if(pagoda){if(j%3===0)flower(x,y)}
     else glint(x,y,j%2?'#8efaff':'#adb4fc');
   }
   c.save(); c.translate(0,-50);
 for(let z=0;z<2;z++){
  c.save();if(z){c.translate(216,0);c.scale(-1,1)}
  if(pagoda){
    r(1,51,6,end,'#6d2023');r(2,51,2,end,'#d64828');r(2,51,1,end,'#ffc554');r(6,51,1,end,'#281529');
    for(let y=53;y<end+50;y+=41){
      for(let d of [0,4]){r(0,y+d,8,2,'#9b5621');r(1,y+d,6,1,'#ffde70')}
      r(1,y+18,5,7,'#29132a');r(2,y+19,3,5,'#ff6726');r(3,y+19,1,4,'#ffff94');
    }
  }else{
    r(0,50,8,end,'#151343');r(3,50,1,end,'#4075e1');r(7,50,1,end,'#5aa5ff');
    for(let y=56;y<end+50;y+=36){
      r(1,y,6,25,'#04072b');r(1,y,1,25,'#717ad1');r(3,y+4,2,16,'#1459ac');r(3,y+4,1,16,lite);
      r(0,y+26,8,8,'#393c85');r(0,y+26,8,1,'#8ebcff');r(0,y+32,8,1,ink);r(2,y+28,4,2,hot);
    }
  }c.restore()
 }
 r(0,50,216,6,ink);r(0,51,216,3,fore);r(2,51,212,1,lite);
 if(pagoda){
   for(let x=0;x<216;x+=9){r(x,53,8,2,'#246066');r(x,52,2,3,'#58d8ae');r(x+2,53,1,2,'#17333a')}
 }else for(let x=12;x<212;x+=32){r(x,50,14,5,ink);r(x+1,51,12,2,lite)}

   c.restore();
   r(0,end,216,h-end,ink);r(0,end,216,2,fore);r(0,end,216,1,lite);
   r(0,h-2,216,2,fore);
  });
 }
 const palettes=pagoda?[
  ['#ffd4ae','#fa6041','#9d1c2a','#520d2e'],['#ffef9d','#ee9529','#b54610','#642224'],['#fffbc9','#ffcc49','#d78420','#893622'],
  ['#9aefdf','#1fc395','#127765','#123456'],['#c6f7ff','#419ce9','#315eb1','#112669'],['#ffe2f8','#fc78a1','#b63474','#672960']
 ]:[
  ['#d3ffff','#19dbfa','#1081c1','#113378'],['#e1ddff','#9785fa','#6343bf','#33185e'],['#ffd8f2','#fa418c','#ac2271','#5d1b50'],
  ['#ffe9b0','#ff8c26','#bd3919','#6d210b'],['#ffffda','#f9dc45','#c6791e','#532429'],['#93ffe1','#1bcda6','#037888','#0b365e']
 ];
 function block(x,y,p){
   const [a,b,d,e]=palettes[p];
   r(x+1,y+2,20,10,'#04021590');
   if(pagoda){
    r(x,y+1,20,6,e);r(x+1,y,18,8,b);r(x+2,y,16,1,a);
    for(let k=0;k<4;k++){
      const X=x+5*k;r(X,y+1,1,6,d);r(X+1,y+1,1,4,a);r(X+1,y+6,3,4,e);r(X,y+6,5,3,d);r(X+1,y+6,3,2,b);r(X+1,y+6,2,1,a);
    }
    r(x+2,y+4,17,1,d);r(x+1,y+5,18,1,a);
   }else{
    r(x+2,y,16,10,e);r(x+1,y+1,18,8,b);r(x,y+2,20,6,d);
    r(x+2,y+1,16,6,b);r(x+2,y,16,1,a);r(x+1,y+2,1,5,a);
    r(x+4,y+2,12,5,e);r(x+5,y+2,10,4,d);
    for(let j=0;j<3;j++){r(x+6+3*j,y+3,2,2,b);r(x+6+3*j,y+3,1,1,a)}
    r(x+3,y+8,14,1,b);r(x+18,y+4,1,3,e);
   }
 }
 function paddle(x,y){
  c.save();c.translate(x,y);
  for(let j=0;j<2;j++){
    c.save();if(j)c.scale(-1,1);
    if(pagoda){
     const rows=[
     'nn.......................',
     'nggn.....................',
     'nyyygggnnnnnnnnnnnnnnnnnn',
     '.ngyyyyyyyyyyyyyyyyyyyyyy',
     '..nrggggggggggggggggggggg',
     '...nrrooooooooooooooooooo',
     '....nrrrroorrroorrroorrro',
     '.....nrrrnrrrnrrrnrrrnrrr',
     '......ngggggggggggggggggg',
     '.......nnyyyyyyyyyyyyyyyy',
     '.........nnnnnnnnnnnnnnnn'];
     stamp(-25,-3,rows,{n:ink,g:'#ec921c',y:'#ffed94',r:'#bd182a',o:'#ff5932'});
     r(-9,8,7,1,'#00bc9d');r(-15,8,4,1,'#99ffe6');r(-20,9,6,1,'#0095a9');
    }else{
      r(-25,0,24,8,ink);r(-24,1,16,6,'#a9faff');r(-23,2,14,4,'#0c2461');
      for(let k=0;k<4;k++){r(-23+k*4,2,2,4,'#1075fa');r(-23+k*4,3,2,1,'#36c1ff')}
      r(-18,1,1,6,'#fff');r(-23,0,14,1,'#ffe19d');r(-23,7,14,1,'#ca8531');r(-8,1,8,6,'#d7eaff');r(-7,4,7,3,'#8286bc');
      r(-9,6,5,4,'#171a52');r(-8,7,3,2,'#fa6316');r(-7,7,1,2,'#fffa97');r(-7,10,1,1,hot)
    }c.restore()
  }
  if(pagoda){
    stamp(-5,-1,['....nn....','...nyyn...','..nyttyn..','.nytaatyn.','nytaaaatyn','.nytbbtyn.','..nyttyn..','...nyyn...','....nn....'],{n:ink,y:'#fff0a0',t:'#19d6ba',b:'#008c83',a:'#b6fff1'})
  }else{
   stamp(-7,-3,['.....nnnn.....','....nwaawn....','...nwaaaaan...','..nwacccccan..','..nybbbbbbyn..','.nyybbccbbyyn.','nyogggyygggoyn','nognnnnnnnngon','nognyyyyyyngon','nnnnnnoonnnnnn'],{n:ink,w:white,a:'#b3ffff',c:'#19cfff',b:'#24438f',y:'#ffe482',g:'#ffac14',o:'#ee560c'})
  }
  c.restore()
 }
 function loot(x,y,type){
   const f=type==='E'?'#ff8b38':type==='L'?'#ff5275':'#3be5ff';
   if(pagoda){
    r(x-1,y-9,3,18,ink);r(x,y+5,1,4,hot);r(x-4,y-7,9,14,ink);r(x-6,y-5,13,10,ink);
    r(x-4,y-6,9,12,hot);r(x-5,y-4,11,9,f);r(x-4,y-4,9,9,dark);r(x-2,y-8,5,1,hot);r(x-2,y+7,5,1,hot);
    for(let s of [-1,1]){r(x+6*s,y-3,1,7,hot);r(x+5*s,y-4,1,9,'#fe4932');r(x+4*s,y-4,1,9,'#ffb242')}
    r(x,y+8,1,3,'#fec95b');r(x-1,y+10,3,2,'#ff3018');
   }else{
    for(let d=-8;d<=8;d++){const rad=8-Math.max(0,Math.abs(d)-3);
      r(x-rad-1,y+d,rad*2+3,1,ink);
      r(x-rad,y+d,rad*2+1,1,f);
      if(Math.abs(d)<7)r(x-rad+2,y+d,rad*2-3,1,dark)
    }r(x-1,y-8,3,1,white)
   }
   txt(type,x+1,y-3,white);
 }

 palettes.push(pagoda?['#efffe9','#a3e65a','#44843d','#153431']:['#fff6fa','#ff6061','#cd2466','#681a51']);
 const tiles=Array.from({length:9},(_,j)=>surface(20,10,()=>{
   block(0,0,j<7?j:4);
   if(j>=7){
     r(0,0,20,1,white);r(0,9,20,1,'#93b7d4');
     for(const x of [1,16]){
       r(x,1,3,8,'#312949');r(x,1,2,7,'#c7d8ed');r(x,2,1,1,ink);r(x,6,1,1,ink);
     }
     if(j===8)for(let y=0;y<10;y++)r(y<4?10-y:y<6?10:16-y,y,2,1,ink);
   }
 }));
 const capsules=Object.fromEntries(['M','L','E'].map(type=>[type,surface(19,22,()=>loot(9,9,type))]));
 const ball=surface(9,9,()=>{
   stamp(0,0,['...nnn...','.nnwwwnn.','.nwwwwwn.','nwwwwwwwn','nwwwwwwwn','nwwwwwaan','.naaaabn.','.nnbbbnn.','...nnn...'],{n:ink,w:white,a:lite,b:hot})
 });
 const normal=surface(50,14,()=>paddle(25,3));
 const laser=surface(50,14,()=>{
   paddle(25,3);
   for(const x of [4,45]){
     r(x-2,0,5,10,ink);r(x-1,1,3,8,hot);r(x,1,1,6,white);r(x-2,0,5,2,'#ff3153');
   }
 });
 return {title,tiles,capsules,ball,backdrop,palettes,lite,fore,ink,hot,pagoda,
         paddle:(width,firing)=>firing?laser:normal};
}
