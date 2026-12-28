export const CELL=15;
export function tilesFor(brass){
 const ink=brass?'#180f27':'#03174b',white='#ffffea';
 let c;
 function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function stamp(x,y,map,colors){map.forEach((row,j)=>[...row].forEach((ch,k)=>{if(ch!=='.')r(x+k,y+j,1,1,colors[ch])}))}
 function outline(x,y,w,h,tint){
   r(x+2,y,w-4,h,tint);r(x,y+2,w,h-4,tint);r(x+1,y+1,w-2,h-2,tint);
 }
 function glyph(x,y,rows,color){stamp(x,y,rows,{x:color})}
 const palette=brass?[
 ['#fffbbb','#fed33b','#d67115','#8a271e'],['#dcffff','#53e5e9','#267a9e','#293a70'],
 ['#ffe2ce','#ff6844','#cd3832','#801838'],['#e1ffbf','#82e449','#379451','#106354'],
 ['#fff1ff','#e382ff','#9e41c8','#5d237b'],['#ecfbff','#92bcff','#5864ce','#30387d']
 ]:[
 ['#fffbb0','#ffc829','#ec710a','#993526'],['#e7ffff','#31e9e9','#099ec9','#0856a4'],
 ['#fff2cb','#ff7247','#ed322f','#a01e41'],['#d8ffac','#61ea80','#0aab79','#046b6a'],
 ['#ffe4f9','#ff7cc3','#df368d','#a91e67'],['#f5f7ff','#8d9aff','#4c59d4','#2f2695']
 ];
 const patterns=[
  ['...x...','...x...','..xxx..','xxxxxxx','..xxx..','...x...','...x...'],
  ['.......','..xx...','.x..x.x','x....x.','..xx...','.x..x.x','x....x.'],
  ['...x...','..xxx..','.xxxxx.','xxx.xxx','.xxxxx.','..xxx..','...x...'],
  ['.xx.xx.','xxxxxxx','xx.x.xx','..xxx..','...x...','...x...','..xxx..'],
  ['...x...','.x.x.x.','..xxx..','xxx.xxx','..xxx..','.x.x.x.','...x...'],
  ['..xxx..','.x...x.','x.xxx.x','x.x.x.x','x.xx..x','.x...x.','..xxx..']
 ];
 function tile(x,y,i){
  const [a,b,d,e]=palette[i],s=CELL;
  r(x,y,s,s,ink);
  if(!brass){
    outline(x,y,14,14,e);outline(x,y,14,12,a);outline(x+1,y+1,13,11,b);r(x+1,y+11,12,2,d);
    r(x+1,y+1,12,10,d);r(x+2,y+2,10,9,b);
    glyph(x+4,y+4,patterns[i],d);glyph(x+3,y+3,patterns[i],a);
    for(let dx of [1,11])for(let dy of [1,10])r(x+dx,y+dy,2,1,a);
    r(x+2,y,4,1,white)
  }else{
    outline(x,y,14,14,e);outline(x,y,14,12,d);
    r(x+3,y,8,1,a);r(x+1,y+1,12,1,b);r(x+1,y+2,12,9,e);
    for(const dx of [1,11])for(const dy of [1,10]){r(x+dx,y+dy,2,2,ink);r(x+dx,y+dy,1,1,a)}
    for(let j=-4;j<=4;j++){
      let m=4-Math.max(0,Math.abs(j)-1);
      r(x+7-m,y+6+j,2*m+1,1,j<-2?a:j<=0?b:d);
      if(m>=3)r(x+8-m,y+6+j,2*m-2,1,b);
    }
    r(x+4,y+4,2,1,white);r(x+4,y+5,1,1,a);
    r(x+3,y+12,8,1,d);r(x+6,y+13,3,1,b);
    r(x+6,y+5,3,3,d);r(x+6,y+5,3,1,a);r(x+6,y+6,1,1,a);
  }
 }

 return palette.map((_,i)=>{
   const image=document.createElement('canvas');
   image.width=image.height=CELL;
   c=image.getContext('2d');
   tile(0,0,i);
   return image;
 });
}
