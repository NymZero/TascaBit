// Bolle • 20 × 20 sprites, rendered at two game units per pixel.
import {bubbleThemes} from './bubble-themes.mjs';
function bitmap(w,h,paint){
  const image=document.createElement('canvas');
  image.width=w;image.height=h;
  const g=image.getContext('2d');
  g.imageSmoothingEnabled=false;
  function r(x,y,w,h,ink){
    g.fillStyle=ink;
    g.fillRect(Math.floor(x),Math.floor(y),Math.floor(w),Math.floor(h));
  }
  paint(r,g);
  return image;
}
function stamp(r,x,y,rows,colors){
  rows.forEach((s,j)=>[...s].forEach((ch,i)=>{
    if(colors[ch])r(x+i,y+j,1,1,colors[ch]);
  }));
}
const white='#ffffee',edge='#100e29';
export const jewels=[
  ['#640839','#bd0a46','#f31c4c','#ff6171','#ffb9ad'],
  ['#002568','#0636c9','#087cf9','#13cfff','#9ffbff'],
  ['#863107','#db6509','#ffab09','#ffde32','#ffff91'],
  ['#004334','#008046','#00c16e','#49f66b','#b6ffab'],
  ['#40096f','#7421bc','#b537f2','#f073ff','#ffc7ff'],
  ['#243153','#7387aa','#c0d0e6','#e8f4ff','#ffffff']
];
const marks=[
  ['.##.##.','#######','#######','#######','.#####.','..###..','...#...'],
  ['...#...','..###..','.#####.','###.###','.#####.','..###..','...#...'],
  ['...#...','...#...','#######','.#####.','..###..','.##.##.','.#...#.'],
  ['..###..','..###..','##.#.##','#######','##.#.##','...#...','..##...'],
  ['...####','..####.','.###...','#######','...###.','..###..','.##....'],
  ['..###..','.#####.','##...##','##...##','##...##','.#####.','..###..']
];
function orb(i,fair){
  const p=jewels[i];
  return bitmap(20,20,r=>{
    for(let y=0;y<20;y++)for(let x=0;x<20;x++){
      const d=Math.hypot(x-9.5,y-9.5);
      if(d>10.1)continue;
      const shine=Math.hypot(x-7,y-5);
      const n=shine<4?4:shine<6?3:shine<10?2:shine<12?1:0;
      const shade=d>9.45?edge:d>8.5?p[0]:d>7.5&&x+y>19?p[fair?3:2]:p[n];
      r(x,y,1,1,shade);
    }
    // A fixed mark per color on the board, sight and next shot.
    stamp(r,7,8,marks[i],{'#':p[1]});
    stamp(r,7,7,marks[i],{'#':p[0]});
    stamp(r,4,3,['..wwww','.wwww.','www...','ww....','.w....'],{w:white});
    r(3,8,1,2,white);r(13,15,2,1,p[4]);r(15,13,1,2,p[4]);
    if(fair){r(14,3,1,5,white);r(12,5,5,1,white)}
    else {r(13,4,2,1,p[4]);r(14,5,1,1,p[4])}
  });
}
// Draw the plating at the rim, leaving each colour's central glyph clear.
function shield(fair){
  const palette={x:edge,w:white,g:fair?'#5df6ff':'#ffdf49',s:fair?'#317fc2':'#cf6820'};
  const corner=[
    '...xxxxxxx',
    '..xwwggggg',
    '.xwggssxxx',
    'xwgxxx....',
    'xwgx......',
    'xgsx......',
    'xgs.......',
    'xgx.......',
    'xgx.......',
    'xgx.......'
  ];
  return bitmap(20,20,r=>{
    for(const right of [false,true])for(const bottom of [false,true]){
      const rows=corner.map(line=>right?[...line].reverse().join(''):line);
      stamp(r,right?10:0,bottom?10:0,bottom?rows.reverse():rows,palette);
    }
    for(const x of [3,16])for(const y of [3,16]){
      r(x-1,y-1,3,3,edge);r(x,y,1,1,white);
    }
  });
}
const glyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',
 H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',
 P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',
 X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',' ':'00000000000000','-':'0000001f000000',
 0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e'
};
function logo(fair,name){
  const [top,bottom]=name.toUpperCase().split(' ');
  return bitmap(184,95,r=>{
    const a=fair?['#ffffff','#fffec3','#fff076','#ffca48','#ff9847','#ff8353','#ffe992']:['#fffdf3','#fffaaf','#ffea4c','#ffce21','#ffaf12','#ff8223','#ffcd38'];
    const b=fair?['#fff4ff','#ffc5fa','#ff93ef','#ff69dc','#d951f4','#926aff','#73eaff']:['#fbffcd','#e5ff86','#b2ff48','#7aee29','#31d75e','#17bf8f','#79ffe3'];
    function word(text,y,scale,pal){
      const step=scale*6+2;
      const x0=Math.floor((184-step*text.length+scale-2)/2);
      for(const [dy,pad,tint] of [[5,3,edge],[0,3,edge],[4,1,fair?'#6528b7':'#9a3212'],[0,1,'#fffed6'],[0,0,null]]){
        [...text].forEach((ch,i)=>{
          const rise=Math.floor(3*Math.abs((text.length-1)/2-i));
          for(let j=0;j<7;j++){
            const row=parseInt(glyphs[ch].slice(j*2,j*2+2),16);
            for(let k=0;k<5;k++)if(row&(16>>k)){
              r(x0+i*step+k*scale-pad,y+j*scale+rise+dy-pad,scale+2+pad*2,scale+pad*2,tint||pal[j]);
            }
          }
        });
      }
    }
    word(top,4,fair?5:4,a);
    word(bottom,fair?47:45,5,b);
    const accents=fair?[[9,28],[174,26],[28,49],[156,48]]:[[7,26],[176,24],[7,62],[176,60]];
    for(const [x,y] of accents){
      if(fair){
        for(let d=-5;d<=5;d++){
          const w=Math.max(0,3-Math.abs(d)*2);
          r(x-w,y+d,2*w+1,1,'#ffec65');
        }
        r(x-1,y-1,3,3,white);
      }else stamp(r,x-4,y-4,['...www...','..wwwww..','.wwwwwww.','wwwyyywww','wwwyoywww','wwwyyywww','.wwwwwww.','..wwwww..','...www...'],{w:white,y:'#ffd721',o:'#ff8041'});
    }
  });
}
function helper(fair,side,pose){
  const colors={k:edge,w:white,g:'#ffe452',o:'#fb8828',p:'#ff85ac',c:'#aeffff',b:'#60a6e7',
    r:side?'#fc3872':'#28cde4',d:side?'#a21d66':'#3151a8',s:'#ccbff5'};
  return bitmap(32,33,r=>{
    // Two pairs of original assistants, facing the launcher.
    if(!fair){
      stamp(r,0,pose?12:7,[
        '..kkkkk.....','.kwwwwwkk...','kwwcccccck..','kwcccccccbk.','kwcccccccbk.',
        '.kcccbbcccbk','..kkbbbbbbbk','....kkkkkkk.'
      ],colors);
      stamp(r,2,19,[
        '.....kkkkkkkk.....','...kkggkkggkkk....','..kggggkkgggkkk...','.koggkkkgggkkggk..',
        'kkoggkkggggkkggok.','.kkookkggoookooook','...kkokkoookoookk.','.....kkkkkkkkkk...'
      ],colors);
      stamp(r,11,3,['kkk.........kkk','kgk.........kgk','kkk.........kkk','..k.........k..','...k.......k...'],colors);
    }else{
      for(const i of [9,20])stamp(r,i,0,[
        '..kkk..','.kwwwk.','kwpppwk','kwpppwk','kwpppwk','kwpppwk','kwpppwk','kwpppwk','kwwwwwk'
      ],colors);
      stamp(r,9,21,['..kkkkkkkkkkkk..','.krrrwwwwrrrrrk.','krrrwwwwwwrrrdk.','kddrrwwwwrrrddk.','kdddddrdddddddk.','.kkkkkkkkkkkkk..'],colors);
    }
    stamp(r,7,7,[
      '......kkkkkkkk.....','....kkwwwwwwwwkk...','...kwwwwwwwwwwwwk..','..kwwwwwwwwwwwwwwk.',
      '.kwwwwwwwwwwwwwwwk.','.kwwwwwwwwwwwwwwwwk','kwwwwwwwwwwwwwwwwwk','kwwwwwwwwwwwwwwwwwk',
      'kwwwwwwwwwwwwwwwwwk','kwwwwwwwwwwwwwwwwwk','.kswwppwwwwwwwwwppk','.kswwwwwwwwwwwwwwwk',
      '..ksswwwwwwwwwwwwk.','...kksswwwwwwwwkk..','.....kkkkkkkkkk....'
    ],{...colors,w:fair?white:'#ffeb76',s:fair?colors.s:'#ffb233'});
    for(const x of [14,22]){
      if(pose)r(x-1,15,4,1,edge);
      else {r(x,12,2,5,edge);r(x,12,1,1,white)}
    }
    r(17,17,4,1,edge);r(18,18,2,1,'#ff5081');
    stamp(r,7,20,['.kkkkkkkkkkkkkkk.','krrrrrrrgrrrrrrrk','.kdddddgggdddddk.','krrrkkkkkkkkkkk..','kddk.............'],colors);
    stamp(r,22,22,['.kkkk.','kwwwwk','kwwwwk','.kkkk.'],colors);
    stamp(r,10,27,['.kkkk...kkkk.','kwwwwk.kwwwwk','kkkkkk.kkkkkk'],colors);
    if(fair)stamp(r,6,6,['...g...','..ggg..','ggggggg','.ggggg.','..g.g..'],colors);
  });
}
function stand(fair){
  const dark=fair?'#251457':'#402035',mid=fair?'#8732a9':'#a44c22',lite=fair?'#ff8ad7':'#ffd444';
  return bitmap(200,48,r=>{
    function ring(x,y,radius,color){
      for(let j=-radius;j<=radius;j++){
        const d=Math.floor(Math.sqrt(radius*radius-j*j));
        r(x-d,y+j,2*d+1,1,color);
      }
    }
    r(0,24,200,24,edge);
    for(let x=0;x<200;x+=10){
      r(x,25,9,22,mid);r(x+1,26,8,16,dark);
      r(x+1,26,8,2,lite);r(x+2,29,6,2,mid);
      r(x+4,37,2,2,lite);
    }
    r(0,43,200,5,dark);r(0,46,200,1,lite);
    for(const x of [60,100,140]){
      const center=x===100, y=center?24:18;
      const rad=center?19:15;
      for(const [i,tint] of [edge,lite,mid,dark,edge].entries())ring(x,y,rad-i,tint);
      if(center)for(let i=0;i<16;i++){
        const a=i*Math.PI/8;
        r(x+16*Math.cos(a)-1,y+16*Math.sin(a)-1,2,2,i%2?white:lite);
      }
    }
    for(const x of [27,173]){
      r(x-14,32,28,5,edge);r(x-13,33,26,1,lite);
      for(let i=0;i<5;i++)r(x-12+5*i,35,3,2,i%2?mid:lite);
    }
  });
}
function pointer(fair){
  return bitmap(23,32,r=>{
    const mid=fair?'#6c3acf':'#bf5a18',lite=fair?'#73efff':'#ffce38';
    for(let y=0;y<31;y++){
      const w=y<12?Math.floor(y*.9):y<16?15-y:4;
      r(11-w,y,2*w+1,1,edge);
      if(w>1)r(12-w,y,2*w-1,1,mid);
      if(w>2)r(13-w,y,2*w-3,1,lite);
    }
    r(11,3,1,11,white);
    for(let y=17;y<=28;y+=5){r(6,y,11,3,edge);r(7,y,9,1,white);r(7,y+1,9,1,lite)}
    stamp(r,8,7,marks[fair?2:0],{'#':fair?'#ffdf31':'#ff3e59'});
  });
}
export function createArt(theme=bubbleThemes[0],atlas){
  const fair=theme.id==='moon-fair';
  function landscape(height,level){
    const h=Math.ceil(height/2);
    return bitmap(200,h,(r,g)=>{
      r(0,0,200,h,theme.ink);
      if(atlas?.width){
        const half=atlas.width/2;
        g.drawImage(atlas,(fair?half:0)+1,0,half-2,atlas.height,0,0,200,h);
      }
      r(0,0,200,h,fair?'#0c072844':'#001a204d');
      for(let i=0;i<18;i++)r(4+(i*79+level*7)%191,Math.floor(h*(.29+((i*23)%40)/100)),1,1,fair?'#ffc8f4':'#fff885');
    });
  }
  return {fair,landscape,shield:shield(fair),balls:jewels.map((_,i)=>orb(i,fair)),title:logo(fair,theme.name),base:stand(fair),
    helpers:[0,1].map(side=>[0,1].map(pose=>helper(fair,side,pose))),arrow:pointer(fair)};
}
