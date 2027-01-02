// SPDX-License-Identifier: GPL-3.0-or-later
// Run from the repository root with Node and @napi-rs/canvas. No external artwork.
import {terrain} from './terrain.mjs';
import {motionFrames} from './motion.mjs';
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import {LiveFuse} from '../../dist/livefuse-engine.mjs';
import {drawMine} from '../../dist/livefuse-render.mjs';
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
const ink='#08061d',white='#fffee6',gold='#ffd62f';
const colors={X:ink,w:white,g:gold,y:'#ffad14',o:'#e96a14',n:'#8d3017',r:'#f2222c',p:'#ff6271',
  a:'#491932',b:'#703e32',d:'#372138',u:'#ffa262',t:'#ffcd8e',c:'#62fff0',j:'#09bed0',i:'#165893',
  v:'#c85aff',h:'#792dd6',m:'#612b88',l:'#ffe3ff',f:'#92ff65',e:'#0bb988',s:'#27465a',z:'#5e779e',
  k:'#a4c7e9',q:'#dae7fa',B:'#262348'};
const rect=(x,y,w,h,c)=>{g.fillStyle=colors[c]||c;g.fillRect(x,y,w,h)};
let g;
function tile(i,fn){
  g.save();g.translate((i%8)*24,Math.floor(i/8)*24);
  g.beginPath();g.rect(0,0,24,24);g.clip();fn();g.restore();
}
function sprite(rows,x=0,y=0){
  rows.forEach((s,j)=>[...s].forEach((v,i)=>{if(v!=='.')rect(i+x,j+y,1,1,v)}));
}
function box(x,y,w,h,c,r=1){
  rect(x+r,y,w-2*r,h,c);rect(x,y+r,w,h-2*r,c);
}
function slash(x,y,x2,y2,c,w=1){
  const n=Math.max(Math.abs(x2-x),Math.abs(y2-y));
  for(let i=0;i<=n;i++)rect(x+Math.round((x2-x)*i/n),y+Math.round((y2-y)*i/n),w,w,c);
}
function bevel(x,y,w,h,p,r=2){
  box(x,y,w,h,p[0],r);box(x+1,y+1,w-2,h-2,p[1],r-1);
  box(x+1,y+2,w-2,h-3,p[2],r-1);box(x+2,y+2,w-4,h-5,p[3]);
}
const steel=['X','q','s','z'],brass=['X','g','n','o'];
function atlas(factory){
  const sheet=createCanvas(192,432);g=sheet.getContext('2d');
  terrain(factory,{rect,box,slash,tile,sprite});
  // Match the straight sleepers and the concentric rails at both tangents.
  const metal=['X','#eeeeff','#b3bdd8','#626582','X'];
  tile(13,()=>{
    for(const s of [1,13]){
      rect(s,1,6,22,'X');rect(s+1,2,4,20,factory?'z':'#a74e22');
      rect(s+1,2,1,20,factory?'k':'#ed8226');
      for(const y of [2,10,19]){
        rect(s+1,y,4,1,factory?'k':'o');rect(s+2,y,2,1,factory?'q':'y');
      }
    }
    for(const s of [5,15])metal.forEach((v,i)=>rect(0,s+i,24,1,v));
  });
  tile(14,()=>{
    for(const [x,y,a,b] of [[2,3,6,21],[4,4,17,17],[3,2,21,6]]){
      slash(x,y,a,b,'X',4);slash(x+1,y,a+1,b,factory?'z':'o',2);
    }
    for(let y=0;y<24;y++)for(let x=0;x<24;x++){
      const d=Math.round(Math.hypot(x,y));
      const c=metal[d-5]||metal[d-15];
      if(c)rect(x,y,1,1,c);
    }
  });
  tile(15,()=>{
    const hi=factory?'#ffeb60':'#ffb56a',mid=factory?'#ffae00':'#d06926',shade=factory?'#b64e03':'#873519';
    bevel(1,1,22,22,['X',hi,shade,mid]);
    rect(4,4,16,16,'X');
    for(const x of [5,10,15]){
      rect(x,5,4,14,shade);rect(x,6,1,12,mid);
      rect(x,7+(x%3),2,1,mid);rect(x+3,14,1,3,'n');
    }
    for(const d of [1,-1]){
      slash(4,d>0?5:17,16,d>0?17:5,'X',4);
      slash(4,d>0?4:16,16,d>0?16:4,hi,3);
      slash(4,d>0?5:17,16,d>0?17:5,mid,2);
    }
    for(const y of [2,18]){
      rect(2,y,20,1,hi);rect(2,y+1,20,2,mid);rect(4,y+3,16,1,shade);
      rect(6,y+1,4,1,hi);rect(13,y+2,4,1,shade);
      for(const x of [3,19]){rect(x,y+1,2,2,'X');rect(x,y+1,1,1,'z')}
    }
  });
  for(let i=0;i<2;i++)tile(16+i,()=>{
    const lit=factory?'q':'#ffe3b5',shade=factory?'z':'#a64f3f';
    bevel(1,1,22,22,factory?['X','q','s','k']:['X','#ffdb95','#954837','#eb996b'],3);
    for(const j of [4,13,18]){
      rect(j,5+j%5,2,1,lit);rect(j-1,15,2,2,factory?'#8aa1c0':'#ce7656');
    }
    rect(3,3,8,2,lit);rect(4,4,3,3,lit);rect(20,7,1,11,shade);rect(12,18,8,2,shade);
    for(const [x,y,a,b] of [[15,1,9,8],[9,8,14,13],[14,13,7,21],[10,9,2,7],...(i?[[1,15,11,16],[11,16,20,7],[20,6,21,6],[12,16,18,21]]:[])]){
      slash(x,y-1,a,b-1,lit);
      slash(x,y+1,a,b+1,shade);
      slash(x,y,a,b,'X');
    }
    rect(9,8,2,2,'X');rect(14,12,2,2,'X');
    if(i)rect(10,14,4,4,'X');
  });
  tile(18,()=>{
    bevel(2,2,20,21,factory?['X','l','m','h']:['X','p','a','r'],3);
    rect(4,5,3,14,factory?'v':'p');rect(17,5,3,14,factory?'m':'#910329');
    rect(5,8,1,7,factory?'l':'#ffcb94');
    for(const y of [3,15]){
      rect(2,y,20,4,'X');rect(3,y+1,18,2,factory?'v':'o');
      rect(4,y+1,11,1,factory?'l':'y');rect(6,y+1,4,1,'w');
    }
    rect(7,2,10,1,'X');
    if(factory)sprite(['...ggg','..ggg.','.ggg..','gggggg','..ggg.','.ggg..','.gg...','g.....'],10,7);
  });
  tile(19,()=>{
    if(factory){
      bevel(6,3,12,19,steel);rect(8,5,8,14,'e');rect(9,6,6,12,'f');
      rect(10,1,4,2,'X');rect(10,2,4,1,'q');rect(8,4,8,2,'w');
      rect(10,6,4,2,'w');sprite(['wwww','w...','www.','w...','wwww'],10,10);
    }else{
      sprite(['......XX.....','.....XwwX....','....XcwwcX...','...XcjwwjcX..','..XwcjwcjjcX.','.XwwwwwwwwccX','XcjjcwwcccjjX','XijjcwcjjjjiX','.XijcwjijiiX.','..XicjjiisX..','...XijjiiX...','....XijiX....','.....XiX.....','......X......'],5,5);
    }
  });
  tile(20,()=>sprite(['.....XXXXXXX','....XwwgggX.','...XwwgggX..','...XwgggX...','..XgggyX....','.XggggXXXXXX','XgggggggggX.','XXXXggggyX..','...XggyX....','..XggyX.....','..XgyX......','.XgyX.......','XyX.........','XX..........'],6,5));
  tile(21,()=>{box(4,5,16,16,'X',4);box(5,6,14,14,'g',4);box(6,7,12,12,'w',3);rect(11,8,2,6,'X');rect(12,13,4,2,'X');rect(10,3,4,2,'g')});
  for(let frame=0;frame<2;frame++){
    tile(22+frame,()=>{
      slash(14,10,18,4,'X',2);slash(14,9,18,3,'t');
      if(factory){
        sprite([
          '...........XXXXXX....',
          '..........XvlvvhhX...',
          '.........XwXhvmmhhX..',
          '........XccwXhmmmhX..',
          '.......XccjjcXhmhhX..',
          '.....XXccjwwjcXhhX...',
          '....XccjjwwjjjiXX....',
          '...XccjjwwwwcijX.....',
          '..XXcjjwwwwwiiX......',
          '.XvlXjjjcwwiiX.......',
          'XvhvvXjicwiiX........',
          'XvmmhvXiiiiX.........',
          'XmhXmhvXiiX..........',
          'XmhXXmhXXX...........',
          '.XmhhhmX.............',
          '..XmmmX..............',
          '...XXX...............'
        ],1,6);
      }else{
        sprite([
          '...........XXXXXX...',
          '.........XXpwwprrX..',
          '.......XXpprrrrraX..',
          '.....XXppprrraaaXX..',
          '....XpwXrrraaXXprrX.',
          '...XprrrXaaXppprraX.',
          '..XrrrrraXXpprrraaX.',
          '.XppXraaXBXrrraaXX..',
          'XpwrrXaXBzXraaXX....',
          'XprrraXzzXXXX.......',
          'XrrraaXBXXpwrX......',
          '.XaaaXXpprrrraX.....',
          '..XXXpwrrrraaaX.....',
          '....XprrraaaXX......',
          '....XrrraaXX........',
          '.....XaaXX..........',
          '......XX............'
        ],1,6);
        slash(7,11,11,16,'X',2);slash(7,11,11,15,'z');
      }
      const x=frame?18:17,y=frame?3:4;
      for(let d of [-1,1])slash(x-d*3,y-3,x+d*3,y+3,factory?'c':'y');
      rect(x-3,y,7,1,'w');rect(x,y-3,1,7,'w');rect(x-1,y-1,3,3,'w');
    });
    tile(24+frame,()=>{
      for(const [x,y] of [[2,4],[8,1],[14,3]]){
        if(factory){
          bevel(x,y,6,12,['X','w','i','j']);rect(x+2,y+2,1,7,'c');
          rect(x+2,y,2,1,'q');rect(x+2,y+3,1,5,'w');
        }else{
          slash(x,y+6,x+2,y,'X',5);slash(x+1,y+6,x+3,y+1,'r',3);
          rect(x+3,y+1,2,2,'p');rect(x+3,y+1,2,1,'w');rect(x+2,y+4,3,1,'a');
        }
      }
      bevel(2,9,20,11,['X','q','B','z']);
      rect(1,9,22,4,'X');rect(2,9,20,2,'q');rect(2,10,20,1,'k');rect(3,9,9,1,'w');
      if(factory){
        rect(4,12,16,4,'X');
        for(const x of [4,10,16])slash(x,15,x+2,12,'g',2);
      }else{
        rect(5,12,4,5,'k');rect(16,12,2,4,'s');
        for(const x of [4,12,18]){rect(x,14,1,2,'X');rect(x,14,1,1,'q')}
      }
      for(const x of [4,14]){
        box(x-1,16,8,8,'X',2);box(x,17,6,6,'k');rect(x+1,21,4,2,'z');
        box(x+1,18,4,4,'X');rect(x+1+frame,17,2,1,'w');
      }
    });
    tile(26+frame,()=>{
      if(factory){
        rect(4,10,16,4,'X');rect(4,10,16,2,'k');
        bevel(8,8,8,10,steel);box(9,12,6,6,'X');box(10,13,4,4,'r');rect(11,13,2,2,'w');
        for(const x of [0,14]){
          box(x+3,8,4,7,'X');rect(x+4,10,2,4,'k');
          box(x,5,10,7,'X',2);box(x,6,10,4,'v',2);box(x+1,6,8,3,'l');
          rect(x+1,7,8,2,'m');rect(x+(frame?5:2),7,3,1,'v');
          rect(x+2,9,6,1,'v');rect(x+3,6,3,1,'w');
          rect(x+2,10,6,1,'z');
        }
      }else{
        for(const side of [0,1]){
          g.save();if(side){g.translate(24,0);g.scale(-1,1)}
          sprite(frame?['...XXXXXX','..Xvlvvhm','..Xvhhvvm','.XvhXhhvh','XvmX.Xhhm','XmX...Xmm','XX.....Xm']:['....XXXXX','..XXlvvvX','.Xvvhhmvh','Xvhhmmhhv','XhmXXhhhv','XmX..Xhhm','XX....Xmm','.......Xm'],0,frame?9:5);
          g.restore();
        }
        sprite(['X......X','XvXXXXvX','Xhvhhvhm','XmhhhhmX','XggXXggX','XgyXXygX','.XmmmmX.','..XwwX..','..XwXwX.','...XX.X.'],8,7);
      }
    });
    tile(28+frame,()=>{
      const armor=factory?['X','l','m','h']:['X','f','#064353','#16a875'];
      const glow=factory?'v':'#60ed87';
      for(const x of [1,16]){
        bevel(x,12+frame,7,9,factory?steel:armor);
        rect(x+1,16+frame,3,2,factory?'k':'#2bb774');rect(x+1,19+frame,5,1,'B');
      }
      bevel(4,5,16,14,armor,4);
      box(9,10,12,8,'X',2);
      for(const x of [10,16]){rect(x,12,3,3,factory?'r':'y');rect(x+1,12,2,2,factory?'p':'g')}
      rect(7,7,5,2,glow);rect(12,6,4,1,glow);
      if(!factory){
        box(4,9,5,5,'#064353');rect(5,9,3,3,'e');rect(6,9,2,1,'f');
        rect(7,6,3,1,'f');rect(12,5,2,1,'f');
      }
      bevel(8-frame,16,6,6,factory?steel:armor);
    });
  }
  for(const [pose,index] of [30,31,32,126,127].entries())tile(index,()=>{
    const push=pose>2,f=push?pose-2:pose;
    if(factory){
      sprite([
        '....XXX.................',
        '...XwprX................',
        '...XrrrX................',
        '....XzX.................',
        '....XzXXXXXXXXXXX.......',
        '....XXgggggyyyyyyX......',
        '...XggwgyyyyooooooX.....',
        '..XyyyyyyyXXXXXXXXXX....',
        '..XyooooyXBBBBBBBBBX....',
        '..XyoXXoyXiccwwccciX....',
        '..XyoXnoyXiiccccciiX....',
        '..XyooooyXBBBBBBBBBX....',
        '...XooooyyXXXXXXXXX...XX',
        '....XXoooooooyyyX....Xkq',
        '...XggXXXXzzXXXXX..XXkXX',
        '..XgyyoXyyoyyoyXzzzkzkX.',
        '.XyyXnoXoooooooXXXXXkkXX',
        '.XooXXXXXXXXXXXXXXXX.Xkk',
        '..XXkqqqqqqqqqqqqqqkX.XX',
        '..XzBkkkBBkkkBBkkkBBzX..',
        '..XkBkXkBBkXkBBkXkBBkX..',
        '..XzBzzzBBzzzBBzzzBBzX..',
        '...XzzzzzzzzzzzzzzzzX...',
        '....XXXXXXXXXXXXXXXX....'
      ]);
      for(let x=4+f;x<20;x+=4)rect(x,22,2,1,'k');
      if(f){
        rect(10+2*f,9,2,1,'w');
        rect(5+f,20,1,1,'w');rect(10+f,20,1,1,'w');
      }
      if(push){
        rect(15,14,9,3,'X');rect(16,15,7,1,'q');rect(22,12,2,6,'k');
      }
    }else{
      sprite([
        '.......XXXXXXXX......',
        '.....XXgggggyyyXX....',
        '....XgwwggyyyyoooX...',
        '....XgwggyyoyXXkkX...',
        '...XgyyoygyoXzqwwwX..',
        '...XyyyoyyyoXzqwwwX..',
        '..XyyyyggggggXzqqX...',
        '.XoooooyyyyyyyyyyyXX.',
        '..XXXXbbbbbXttttXX...',
        '....XbnnuunXtXttX....',
        '....XbnttunXtXuuutXX.',
        '....XbnuunnntttttttuX',
        '....XXnnnnnnuuuuunXX.',
        '...XtwXjXbnnbbbbbbX..',
        '..XttuXijXbbnnnnnbX..',
        '..XggXijiXbbbbbbbbX..',
        '.XgyygXijjjXXXXXXX...',
        '.XgygyXijjggjiXggX...',
        '.XyygXiiiiiijiXyyX...',
        '..XXXBBBBBBBBBXXX....'
      ],1,f===1?1:0);
      if(f===0){
        for(const x of [5,12]){
          box(x,20,7,4,'X');rect(x+1,20,4,2,'n');rect(x+2,20,3,1,'o');
        }
      }else{
        for(const x of [3,14]){
          const y=(x===3)===(f===1)?19:20;
          box(x,y,7,4,'X');rect(x+1,y+1,5,2,'n');rect(x+2,y+1,3,1,'o');
        }
        if(f===1){
          box(5,16,6,5,'X');rect(6,17,4,3,'y');rect(7,17,2,2,'g');
        }
      }
      if(push){
        rect(16,16,7,4,'X');rect(16,17,6,2,'t');
        box(19,14,5,6,'X');rect(20,15,3,4,'y');rect(21,15,2,2,'g');
      }
    }
  });
  tile(33,()=>sprite(['.XXXX..XXXX.','XppprXXpprrX','XpwprrrprrrX','XprrrrrrrrrX','XrrrrrrrrrrX','.XrrrrrrrnX.','..XrrrrrnX..','...XrrrnX...','....XrnX....','.....XX.....'],6,7));
  for(let f=0;f<3;f++)tile(34+f,()=>{
    const palette=factory?['#1b59ff5a','#055fff','#00cfff','c','w']:['#fa280d66','#ff5305','#ff9708','#ffdd15','w'];
    const waves=[
      [12,11,11,10,9,10,11,12,13,14,15,14,13,12,11,10,9,8,9,10,11,12,13,12],
      [12,13,14,15,16,15,13,12,11,10,9,8,9,10,12,13,12,11,10,9,10,11,12,12],
      [12,11,10,9,9,10,11,12,11,10,11,12,14,15,16,15,14,13,12,11,10,11,11,12]
    ];
    for(let i=0;i<5;i++){
      const c=palette[i];
      for(let x=0;x<24;x++){
        const s=(x*31+x*x*7+f*35)%17;
        const y=factory?waves[f][x]:12+Math.round((waves[f][x]-12)*.45);
        const radius=factory?[7,4,3,2,1][i]:[9,6,5,3,1][i];
        const shift=factory?0:s%4-2;
        const r=Math.max(1,radius+shift);
        const top=factory?r:Math.max(1,radius+(s%7)-3);
        rect(x,y-top,1,r+top+1,c);
        if(factory&&i>0&&i<4&&s%4===0){
          const sign=(s%3===0?-1:1);
          slash(x,y,x-3,y+sign*(r+3),c);
        }
      }
      if(!factory&&i>0&&i<4){
        for(const n of [2,13,20]){
          const x=(n+5*f)%23,tip=n===13?22-i:1+i;
          slash(x,12,x-2,tip, c,4-i);
          slash(x-2,tip,x,tip+(n===13?-3:3),c);
        }
      }
    }
    for(let n=0;n<6;n++)rect((n*17+f*7)%23,n%2===0?1+n:21-n%3,1+n%2,2,palette[1+n%4]);
  });
  for(let f=0;f<2;f++)tile(37+f,()=>{
    for(let r=0;r<4;r++){
      g.save();g.translate(12,12);g.rotate(r*Math.PI/2);
      slash(0,0,f?2:4,9,factory?'j':'o',2);rect(-1,0,2,10,factory?'c':'g');g.restore();
    }
    box(6,6,12,12,factory?'c':'g',3);box(8,8,8,8,'w',2);
    for(const [x,y] of [[2,5],[19,4],[19,18],[4,20]]){
      slash(12,12,x,y,factory?'c':'y',2);
      slash(12,12,x+1,y+1,'w');
    }
  });
  for(const [f,id] of [39,128,40,129,130,131].entries())tile(id,()=>{
    rect(0,0,24,24,'B');for(let x=0;x<24;x+=4)rect(x,2,2,20,'s');
    for(let x=-8+f*2;x<24;x+=12){
      slash(x,7,x+5,12,'y',2);slash(x,17,x+5,12,'g',2);
    }
    for(let y of [0,20]){rect(0,y,24,4,'X');rect(0,y+1,24,1,'k')}
  });
  for(let f=0;f<2;f++)tile(41+f,()=>{
    const shell=factory?['X','q','s','z']:['X','v','a','m'];
    for(let x of [0,17]){
      bevel(x,11+f,7,11,shell);
      rect(x+1,13+f,5,2,factory?'j':'v');
      rect(x+1,19+f,4,2,'X');
    }
    bevel(3,5,18,16,shell,4);
    if(factory){
      for(let x of [5,17]){rect(x,1,2,7,'X');rect(x,1+f,2,2,'r')}
      bevel(8,2,8,6,brass);
    }else{
      for(let x of [3,16]){slash(x+2,7,x,2,'X',3);slash(x+2,6,x,2,'g',2)}
      box(9,2,6,6,'X');box(10,3,4,4,'c');
    }
    box(5,9,14,8,'X',2);
    for(let x of [7,14]){rect(x,11,3,4,'r');rect(x,11,3,2,'g')}
    rect(9,17,6,2,factory?'k':'v');
  });
  motionFrames(factory,{rect,box,slash,tile,sprite,bevel});
  return sheet;
}
for(const theme of ['mine','factory']){
  const sheet=atlas(theme==='factory');
  const write=(c,path)=>writeFileSync('dist/assets/'+path,c.toBuffer(path.endsWith('.png')?'image/png':'image/webp',100));
  write(sheet,'livefuse/'+theme+'.png');
  const state=new LiveFuse();
  state.player.shield=0;
  state.player.place=7*11+4;
  state.tiles[11*11+9]='.';state.tiles[12*11+9]='#';
  state.bombs=[{place:11*11+1,radius:2,fuse:75}];
  state.blast([{place:11*11+9,radius:3}]);
  const scene=createCanvas(264,360);
  drawMine(scene.getContext('2d'),sheet,state,theme==='factory');
  write(scene,'home/'+theme+'-preview.webp');
  state.player=null;state.cart=-1;
  state.tiles[5*11+8]='.'; // Leave room for the enlarged flying enemy on the card.
  drawMine(scene.getContext("2d"),sheet,state,theme==="factory");
  const cover=createCanvas(216,102);
  const c=cover.getContext('2d');c.imageSmoothingEnabled=false;
  c.drawImage(scene,0,108,216,102,0,0,216,102);
  c.drawImage(sheet,144,72,24,24,105,19,72,72);
  c.drawImage(sheet,0,72,24,24,172,46,43,43);
  c.drawImage(sheet,48,72,24,24,173,2,36,36);
  write(cover,'home/'+theme+'.webp');
  const icon=createCanvas(48,48);
  const ic=icon.getContext('2d');ic.imageSmoothingEnabled=false;
  ic.fillStyle=theme==='mine'?'#452036':'#132757';ic.fillRect(0,0,48,48);
  ic.drawImage(sheet,144,72,24,24,2,1,44,44);
  write(icon,'home/'+theme+'-icon.webp');
}
