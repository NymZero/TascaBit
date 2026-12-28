// Original pixel masks shared by both the cabinet and its covers.
const robot=[
  '...w.......w...',
  '...a.......a...',
  '....a.....a....',
  '..haaaaaaaaah..',
  '.haaaaaaaaaaaa.',
  '.adkkkkkkkkkda.',
  '.adkccwwccckda.',
  '.adkkkkkkkkkda.',
  '.aaaaaaaaaaaaa.',
  '..ddddddddddd..',
  '....fg...fg....',
  '...gg.....gg...',
  '..www.....www..'
];

const bug=[
  '....a.....a....',
  'h...da...ad...h',
  'ah...addda...ha',
  'aah.daaaaad.haa',
  '.aaadkkkkkdaaa.',
  '..addgykygdda..',
  '...adkkkkkda...',
  '...daaaaaaad...',
  '..a..ddddd..a..',
  '.a..ahhhhha..a.',
  '.d.a..aaa..a.d.',
  '..a....d....a..',
  '..d.........d..'
];

const ship=[
  '....wwy.............',
  '.....yyo............',
  '......yyo...........',
  '......oywy..........',
  '.....gyyyyyy........',
  '..orygyyyykkkhy.....',
  'roywygyyykccwkkhy...',
  'ywwwwgyyykbbckyyyyy.',
  'roywygyooooooyyoo...',
  '..orygooyyyyo.......',
  '.....goyyyo.........',
  '......yyy...........',
  '.....yyg............',
  '....wyg.............'
];

const runner=[
  '....h........h..',
  '....ah......ha..',
  '....aahhhhhaaa..',
  '.....ahhhhaaa...',
  '....haaaaaaaaa..',
  '....aaawwwaaww..',
  '....aaawwkaawk..',
  '...daaaawkhaak..',
  'a..daaaaaaaaaaa.',
  'ah..dadahkkkkaa.',
  '.aaadaahhrrrdd..',
  '..daadaahhhh....',
  '...ddaaaaaaaaa..',
  '.....adaaaa..d..',
  '....aa...da.....',
  '..wrrr...rrrw...',
  '..wwww...wwww...'
];

const diamond=[
  '...wwwww...',
  '..wcchhcw..',
  '.wcbchhbcw.',
  'wcbchhhcbcw',
  'wcbchhhcbcw',
  '.bcbchcbcb.',
  '..bchhhcb..',
  '...bchcb...',
  '....bcb....',
  '.....b.....'
];

const potion=[
  '...yooor...',
  '....oor....',
  '...wwhhl...',
  '....wkl....',
  '...whkkl...',
  '..whkkkhl..',
  '.wwhmmmvvl.',
  '.whwvvvvdl.',
  '.hmvvvmvdl.',
  '..lvvvddl..',
  '...lllll...'
];

const pal={k:'#07091a',w:'#ffffed',y:'#ffdf17',o:'#ff8a08',r:'#ff330c',g:'#93703c',b:'#0661ff',c:'#55faff',f:'#6f7281'}
function sprite(c,map,x,y,z,colors={}){
 const p={...pal,...colors}
 map.forEach((row,j)=>[...row].forEach((v,i)=>{if(v!=='.')box(c,x+z*(i-(map[0].length>>1)),y+z*(j-(map.length>>1)),z,z,p[v])}))
}

export function box(c,x,y,w,h,t){
  c.fillStyle=t;
  c.fillRect(x,y,w,h);
}

export function artwork(theme){
  const goblin=theme.id==='goblin-juke';
  const paints=goblin?[
    ['#ff4bb6','#ffabef','#ba2175'],['#ff8018','#ffed74','#c34500'],
    ['#00deff','#adfdff','#1572dd'],['#fb3b40','#ff9777','#be1823']
  ]:[
    ['#f93222','#ff8d70','#ac1423'],['#22ef99','#a1ffc0','#078d69'],
    ['#ff38b6','#ffadfb','#bc166c'],['#ff9b0a','#fff38c','#ab4b09']
  ];
  const suit=goblin?{a:'#7fff16',h:'#deff57',d:'#219440'}:{h:'#ffed6a'};
  const stride=runner.slice(0,-3).concat('.....aa...aa....','.....rrr..rrr...','.....www..www...');
  const flying=ship.map(row=>row.replace(/^[roy]{1,3}(?=[wygo])/,v=>'.'.repeat(v.length)));
  const walking=robot.slice(0,-3).concat('.....gf.g......','.....gg.gww....','....www........');
  const wings=bug.map((row,i)=>i<4?'...'+row.slice(3,-3)+'...':row);
  return {
    hero(c,x,y,z=1,dir='right',step=false){
      c.save();
      c.translate(x,y);
      if(dir==='left')c.scale(-1,1);
      else if(!goblin&&dir!=='right')c.rotate(dir==='up'?-Math.PI/2:Math.PI/2);
      sprite(c,goblin?(step?stride:runner):(step?flying:ship),0,0,z,suit);
      c.restore();
    },
    enemy(c,x,y,z=1,index=0,vulnerable=false,step=false){
      const [a,h,d]=vulnerable?['#ffffff','#ffffff','#a6caff']:paints[index];
      sprite(c,goblin?(step?wings:bug):(step?walking:robot),x,y,z,
        {a,h,d,g:goblin?'#fffb51':'#cbd2e0',c:vulnerable?'#fe6276':pal.c});
    },
    bonus(c,x,y,z=4){
      if(goblin) sprite(c,potion,x,y,z,{h:'#bdf9ff',l:'#a6a4ff',m:'#f899ff',v:'#ad36ff',d:'#6321c6'});
      else sprite(c,diamond,x,y,z,{h:'#a4ffff'});
    },
    power(c,x,y,z=1){
      for(let i=-5;i<=5;i++){
        const t=1+Math.floor(6/(Math.abs(i)+1));
        box(c,x-(t*3-1)*z,y+(4*i-2)*z,(6*t-2)*z,4*z,'#ffb308');
        if(Math.abs(i)<4)box(c,x-(2*t-1)*z,y+(4*i-2)*z,(4*t-2)*z,4*z,'#fffee0');
      }
    },
    pickup(c,x,y){box(c,x-4,y-4,9,9,'#fff2c4')}
  };
}
