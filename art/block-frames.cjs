const {createCanvas,loadImage}=require('@napi-rs/canvas');
const fs=require('fs');
const glyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',
 H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',
 P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',
 X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',' ':'00000000000000','-':'0000001f000000',
 0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e'
};
// Logical pixel coordinates, shared with the overlay positions in blocks.css.
const W=174,H=354;
function scene(art,brass){
 const canvas=createCanvas(W,H),c=canvas.getContext('2d');
 c.imageSmoothingEnabled=false;
 c.drawImage(art,0,0,W,H);
 const ink=brass?'#180f27':'#03174b',hot=brass?'#ffc45c':'#40eaef',
 white='#ffffea',dark=brass?'#471b2b':'#073077',shade=brass?'#7b3731':'#0e5caa',light=brass?'#ffe89a':'#c6ffff',mid=brass?'#c06a30':'#00abc7';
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
 function outline(x,y,w,h,tint){
   r(x+2,y,w-4,h,tint);r(x,y+2,w,h-4,tint);r(x+1,y+1,w-2,h-2,tint);
 }
 function badge(x,y,w,h,body=ink){
   outline(x-1,y-1,w+2,h+4,ink);outline(x,y,w,h,shade);outline(x,y,w,h-2,hot);
   outline(x+1,y+1,w-2,h-3,mid);outline(x+2,y+2,w-4,h-4,body);
   r(x+4,y,w-8,1,light);r(x+4,y+h-2,w-8,1,shade);
   for(const i of [x+2,x+w-4])for(const j of [y+2,y+h-4]){
     r(i,j,2,2,shade);r(i,j,1,1,white);
   }
 }
 function glyph(x,y,rows,color){stamp(x,y,rows,{x:color})}
 function print(s,x,y,tint,scale=1,bold=0,it=0){
  txt(s,x+1,y+1,ink,scale,bold,it);txt(s,x,y,tint,scale,bold,it);
 }

 // Keep the entire top rail in a single row.
 for(const x of [1,151])badge(x,2,22,22,dark);
 glyph(6,7,['.....xx.....','....xxxx....','...xxxxxx...','..xxxxxxxx..','.xxxxxxxxxx.','xxxxxxxxxxxx','..xxxxxxxx..','..xxxxxxxx..','..xxx..xxx..','..xxx..xxx..','..xxx..xxx..'],white);
 r(158,8,3,10,white);r(163,8,3,10,white);

 badge(25,1,124,23);
 print('PUNTI',48,4,hot);print('RECORD',126,4,hot);
 for(const x of [70,103])r(x,4,1,17,shade);
 const left=12,top=34,bw=150,bh=270;
 r(left-6,top-6,bw+12,bh+14,'#03031680');
 r(left-5,top-5,bw+10,bh+10,ink);
 r(left-4,top-4,bw+8,bh+8,mid);
 r(left-3,top-3,bw+6,bh+6,light);
 r(left-2,top-2,bw+4,bh+4,shade);
 r(left-1,top-1,bw+2,bh+2,ink);
 // Tint a second pass of the panorama inside the window.
 c.drawImage(art,left*art.width/W,top*art.height/H,bw*art.width/W,bh*art.height/H,left,top,bw,bh);
 r(left,top,bw,bh,brass?'#100822b0':'#00134da9');
 for(let x=left;x<left+bw;x+=15)r(x,top,1,bh,'#ceeaff16');
 for(let y=top;y<top+bh;y+=15)r(left,y,bw,1,'#ceeaff10');
 for(let i=1;i<10;i++)for(let j=1;j<18;j++)r(left+i*15,top+j*15,1,1,'#f8f9ff55');
 for(const x of [left-5,left+bw-1]){
   for(let j=0;j<=6;j++){
     let y=top+j*45-2;
     if(brass){
        r(x-1,y-2,8,6,ink);r(x,y-1,6,4,mid);r(x,y-1,6,1,light);r(x+2,y,2,2,shade);r(x+2,y,1,1,white);
     }else{
        r(x+1,y,4,6,white);r(x+1,y,4,3,'#ff5930');r(x+2,y,1,3,'#ffaa64');
     }
   }
 }
 for(const x of [left-3,left+bw+2])for(const y of [top-3,top+bh+2]){
  outline(x-5,y-5,11,11,ink);outline(x-4,y-4,9,9,mid);outline(x-3,y-3,7,7,light);
  outline(x-2,y-2,5,5,dark);r(x-1,y-1,3,3,brass?hot:'#ff4e28');r(x-1,y-1,1,1,white)
 }

 r(0,312,W,14,ink);
 print('LIV',21,315,hot);print('RIGHE',126,315,hot);
 for(const x of [2,89]){
   const body=x===2?dark:brass?'#923a1d':'#bb292d';
   badge(x,327,83,24,body);
   r(x+4,330,75,1,x===2?shade:'#ed6641');
   r(x+4,347,75,1,ink);
 }
 glyph(10,333,['...xxxxxx....','..xxxxxxxx...','.xxx....xxx.x','xxx......xxxx','xx......xxxxx','xx.......xxxx','xx........xxx','xx...........','xxx.......xx.','.xxx.....xxx.','..xxxxxxxxx..','...xxxxxxx...'],light);
 glyph(96,333,['....xxx....','....xxx....','....xxx....','....xxx....','xxxxxxxxxxx','.xxxxxxxxx.','..xxxxxxx..','...xxxxx...','....xxx....','.....x.....','...........','xxxxxxxxxxx'],white);
 print('RUOTA',51,336,white,1,1);print('SCENDI',138,336,white,1,1);
 return canvas;
}
(async()=>{
 for(const name of ['porto-blu','brass-lift']){
   const image=await loadImage('art/'+name+'.png');
   const frame=scene(image,name==='brass-lift');
   fs.writeFileSync('dist/assets/'+name+'.png',frame.toBuffer('image/png'));
 }
})();
