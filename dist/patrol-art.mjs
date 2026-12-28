// Original low-resolution sprites. Two hand-keyed poses per target.
import {patrolThemes} from './patrol-themes.mjs';

export const ranks=[
  [
    ['....www....','...wrrrw...','..wryyyro..','..yryyyro..','..oryyyro..','...orrro...','....w.w....','....yyy....'],
    ['....www....','...wrrrw...','..wrryyyo..','..yrryyyo..','..orryyyo..','...orrro...','....w.w....','....ooo....']
  ],[
    ['..yy...yy..','...ooyoo...','....owo....','y...owo...y','yy.yyyyw.yy','yyyyyyyyyyy','..oooyooo..','....www....'],
    ['..yy...yy..','...ooyoo...','....owo....','....owo....','yy.yyyyw.yy','yyyyyyyyyyy','y.oooyooo.y','...wwwww...']
  ],[
    ['.....a.....','....awa....','...aaab....','..aaaaabb..','.waa.w.aab.','aaa..w..abb','a...bbb...b','....a.a....'],
    ['.....a.....','....awa....','...aaab....','..aaaaabb..','..aa.w.ab..','.aa..w..ab.','wa..bbb..ab','a...a.a...b']
  ]
];
export const seaRanks=[
  [
    ['....ppp....','..pwwpppm..','.pwwpppppm.','.pppmppppm.','.mpmpmpmpm.','..p..m..p..','...p.p.p...','..m..p..m..'],
    ['...ppppp...','..pwwpppm..','..ppppppm..','..mpmmmpp..','...p.p.p...','..p..m..p..','...m.m.m...','...p...p...']
  ],[
    ['.....oo....','....oyyo...','y..yywwyy..','yyyyyooyky.','.oyyyooyyy.','y..ooyyoo..','....oo.....','....o......'],
    ['.....oo....','oo..oyyo...','.y.yywwyy..','..yyyooyky.','..yyyooyyy.','.y.ooyyoo..','oo..oo.....','.....o.....']
  ],[
    ['.....b.....','a....b....a','aa...a...aa','.aawaawaaa.','..aakakaa..','...bbabb...','.....a.....','.....b.....'],
    ['.....b.....','.....b.....','....aaa....','..awaawaa..','.aaakakaaa.','a..bbabb..a','a....a....a','.....b.....']
  ]
];
export const saucers=[
 ['rr....yyyyyy......','orr.ywwwwwwwwy....','.oyyyryyryyryyyo..','yyywyyywyyywyyyyyo','.oyyyryyryyryyyo..','orr.oooooooooo....','rr....w....w......','......rrrrrr......','.......yy.........'],
 ['.r....yyyyyy......','orr.ywwwwwwwwy....','.oyyyryyryyryyyo..','yyywyyywyyywyyyyyo','.oyyyryyryyryyyo..','orr.oooooooooo....','.r....w....w......','......rrrrrr......','..........yy......']
];
export const whales=[
 ['..........a.a.....','aa..a......a......','.aaa.....aaaaaa...','..a....aaawwaaaaa.','..aaa.aabbaaaakaaa','...aaaaabbaaawwwww','.....bbbbbwwwwwww.','.......baabb..a...','........aa........'],
 ['.........a..aa....','..........aa......','.....a...aaaaaa...','....a..aaawwaaaaa.','.a.aa.aabbaaaakaaa','..aaaaaabbaaawwwww','.a...bbbbbwwwwwww.','.......baabb..a...','..........a.......']
];
export const player=[
 '......www......','....y..y..y....','......ywy......','.wwwwwyrywwwww.','yyyyyyrrryyyyyy','.rrr..rar..rrr.','..w...rar...w..','.yyyyyrrryyyyy.','..ooo.rrr.ooo..','.....wwrww.....','....rrryrrr....'
];
export const sub=[
 '.......yy......','.......w.......','......yyyo.....','...wwwwwwwyy...','y.yyyyyyyyyyo..','ooyakkayakayyyo','y.yawaayawayyyo','..oyyyyyyyyyyo.','...oooooooooo..','.....o...o.....'
];
export const bolts=[['.r.','owo','owo','.y.','.r.'],['.o.','ryr','ywy','ror','.r.']];
export const burst=[
 ['.........','....y....','...ywy...','..ywwwy..','...ywy...','....y....','.........'],
 ['.y..w..y.','..o.y.o..','...www...','wywwwwwyw','...www...','..o.y.o..','.y..w..y.'],
 ['o...y...o','..y...y..','.........','y.......y','.........','..y...y..','o...y...o']
];

const inks={w:'#fffde5',k:'#090824',p:'#ff8bd6',m:'#bd42ba',a:'#58fee5',b:'#258bff',r:'#ff4d40',y:'#ffda46',o:'#ff8a24'};
function bitmap(width,height,paint){
  const image=document.createElement('canvas');
  image.width=width;image.height=height;
  const g=image.getContext('2d');
  const r=(x,y,w,h,ink)=>{g.fillStyle=ink;g.fillRect(Math.floor(x),Math.floor(y),Math.floor(w),Math.floor(h))};
  paint(r,g);
  return image;
}
function icon(rows){
  return bitmap(rows[0].length+2,rows.length+2,r=>{
    for(const outline of [true,false])rows.forEach((row,y)=>[...row].forEach((v,x)=>{
      if(v==='.')return;
      if(outline)r(x,y,3,3,'#060820');
      else r(x+1,y+1,1,1,inks[v]);
    }));
  });
}
const glyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',
 H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',
 P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',
 X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',' ':'00000000000000','-':'0000001f000000',
 0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e'
};
function sign(name,sea){
  const [a,b]=name.toUpperCase().split(' ');
  return bitmap(196,67,r=>{
    function word(s,base,scale,colors){
      const step=6*scale+1;
      const left=Math.round((196-step*s.length+scale-2)/2);
      for(const depth of [4,2,0])for(const [i,ch] of [...s].entries()){
        for(let y=0;y<7;y++){
          const bits=parseInt(glyphs[ch].slice(y*2,y*2+2),16);
          for(let x=0;x<5;x++)if(bits&(16>>x)){
            const u=left+step*i+scale*x+(sea?0:Math.floor((6-y)*.85));
            r(u,base+scale*y+depth,scale+1,scale,depth===4?'#0c0529':depth===2?(sea?'#3758bd':'#a02a48'):colors[y]);
          }
        }
      }
    }
    word(a,0,4,['#ffffff','#ffffff','#ffffce','#fff9bd','#ffe874','#ffcf54','#ff9837']);
    word(b,34,4,sea?['#ffffff','#ccffff','#77fff7','#47f9ea','#19d7f0','#1ba5ff','#4480ff']:['#fffbd5','#fff287','#ffcc44','#ff9e1d','#ff7533','#ff5133','#ff375a']);
    for(let i=0;i<3;i++)for(const side of [-1,1]){
      const len=sea?28-i*6:12-i*3;
      const inset=sea?8+4*i:4+2*i;
      const x=side<0?inset:196-inset-len;
      r(x,7+i*6,len,3,sea?['#43fff4','#47c2ff','#7667d9'][i]:['#fff8bc','#ffb43b','#ff5531'][i]);
    }
  });
}
function terrain(sea){
  return bitmap(200,320,r=>{
    // A deterministic, tiled sky or seabed. The centre stays dark behind shots.
    let seed=213;
    function roll(n){seed=(seed*16807)%2147483647;return seed%n}
    const bands=sea?[
      [0,'#10529c'],[4,'#0e397f'],[12,'#092760'],[24,'#0a1e50'],[47,'#081744'],[83,'#071338'],[126,'#071133'],[183,'#080e30'],[224,'#10103a'],[274,'#080a2b']
    ]:[
      [0,'#0a0824'],[58,'#100d2e'],[100,'#19123b'],[140,'#221648'],[169,'#321947'],[185,'#481c50'],[199,'#672054'],[211,'#862349'],[221,'#a03442'],[230,'#b44b39'],[237,'#dd723c']
    ];
    for(const [y,color] of bands)r(0,y,200,320-y,color);
    if(!sea){
      for(let y=-33;y<=18;y++){
        const d=Math.round(Math.sqrt(33*33-y*y));
        if(y>0&&y%4===0)continue;
        r(99-d,224+y,2*d+1,1,y<-22?'#ffcd68':y<-10?'#ff9a3c':y<0?'#ff6735':'#e9463a');
      }
      for(let i=0;i<40;i++){
        const x=roll(215)-15,y=142+roll(86),n=5+roll(29);
        r(x,y,n,1,'#ff746033');
        r(x+4,y-1,n/2,1,'#ff9e6535');
      }
      for(let layer=0;layer<3;layer++){
        let ridge=0;
        for(let x=0;x<200;x++){
          if(x%3===0)ridge=Math.max(-4,Math.min(4,ridge+roll(5)-2));
          const y=232+layer*18+ridge-Math.floor(8*Math.sin(.11*x+layer))-Math.floor(Math.abs(100-x)*.12);
          r(x,y,1,320-y,['#632047','#34173c','#190f31'][layer]);
          if(roll(3)===0)r(x,y,1,1,'#ff833633');
        }
      }
      function mesa(x,y,w,lit){
        for(let i=0;i<67;i++){
          const dx=Math.floor(Math.max(0,i-26)/3)+Math.floor(i/14);
          r(x-dx,y+i,w+2*dx,1,'#201033');
          r(x-dx+(lit>0?w+2*dx-4:0),y+i,4,1,i<32?'#923143':'#501a3c');
        }
        r(x+1,y-2,w-2,2,'#b74540');
        for(let i=1;i<w-3;i+=4)r(x+i,y,1,roll(28)+5,'#4e2040');
      }
      mesa(-3,184,19,1);mesa(17,203,7,1);mesa(172,192,9,-1);mesa(185,175,18,-1);
      for(let x=0;x<200;x++){
        const y=277+Math.floor(Math.sin(x*.13)*4)-roll(4);
        r(x,y,1,320-y,'#0c0b21');
        if(roll(6)===0)r(x,y+3,1,1,'#ffc554');
      }
      for(const [x,y] of [[37,253],[153,257],[24,261],[169,263]]){
        r(x,y,2,25,'#0d0a21');r(x-3,y+3,8,2,'#0d0a21');
        r(x,y-2,2,2,'#ff613a');
      }
      for(let i=0;i<17;i++){
        const dx=16+i*2;
        for(const x of [100-dx,100+dx])r(x,285+i,3,1,i%4===0?'#ff9441':'#492543');
      }
    }else{
      for(let i=0;i<65;i++)r(roll(200),roll(11),roll(14)+1,1,i%3?'#1e70bb':'#33b4d7');
      for(const [x,w] of [[22,7],[37,2],[60,13],[156,5],[167,12],[184,3]]){
        for(let y=0;y<156;y++)r(x-y*.32,y,w+y*.04,1,y<48?'#3effff0c':y<110?'#42dfff07':'#47eaff04');
      }
      // A broken colonnade behind the targets.
      for(const [x,y] of [[-5,188],[20,205],[39,214],[155,220],[174,191],[192,182]]){
        r(x,y,10,78,'#14225c');r(x+1,y,2,78,'#1b326b');r(x+7,y,3,78,'#0c194c');
        r(x-2,y-2,14,4,'#223977');r(x-1,y+4,12,2,'#191d58');
        for(let j=0;j<8;j++)r(x+roll(9),y+roll(54),2,3,'#0b214d');
      }
      for(let x=0;x<200;x++){
        const y=259-Math.floor(Math.abs(95-x)*.27+Math.cos(.13*x)*5)-roll(4);
        r(x,y,1,320-y,'#121453');
        r(x,y+roll(4),1,3,'#26428d');
        r(x,y+19+roll(6),1,88,'#060c29');
      }
      function branch(x,y,len,dir,depth,tone){
        for(let i=0;i<len;i++){
          x+=i%2===0?dir:0;y--;
          r(x,y,depth+1,2,tone);r(x,y,1,1,'#ffb0756e');
          if(depth>0&&i===Math.floor(len/2))branch(x,y,Math.ceil(len*.72),dir?-dir:1,depth-1,tone);
        }
        r(x,y,2,1,'#fff2a1');
      }
      for(let j=0;j<34;j++){
        const x=roll(200),edge=Math.abs(100-x);
        branch(x,295-roll(9)-Math.floor(edge*.49),5+roll(10),roll(3)-1,1,['#19569b','#145495','#312479'][j%3]);
      }
      for(const [x,y,h] of [[1,256,33],[14,250,19],[27,274,16],[50,290,13],[178,267,19],[186,247,26],[197,252,31]]){
        branch(x,y,h,x<100?1:-1,2,x%2?'#d24374':'#0fa8b6');
      }
      for(let i=0;i<105;i++)r(roll(200),277+roll(23),1+roll(3),1,'#26448a');
    }
    return;
  });
}
export function createArt(theme=patrolThemes[0]){
  const sea=theme.id==='sonar-squad';
  return {
    sea,sky:terrain(sea),title:sign(theme.name,sea),
    ranks:(sea?seaRanks:ranks).map(poses=>poses.map(icon)),
    bonus:(sea?whales:saucers).map(icon),pilot:icon(sea?sub:player),
    drops:bolts.map(icon),blast:burst.map(icon),
    colors:[sea?inks.p:'#ff7754',inks.y,inks.a],
    shield:sea?['#11297f','#2478de','#32d3ec','#a6fff5']:['#592049','#ac4234','#f88139','#ffec7d']
  };
}
