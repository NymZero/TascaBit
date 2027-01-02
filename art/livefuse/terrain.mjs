// SPDX-License-Identifier: GPL-3.0-or-later
// Generate the immovable scenery at the game's native resolution. Neighbour
// bits are N, E, S, W in clockwise order. A joined edge has no exposed rim.
export function terrain(factory,{rect,box,slash,tile,sprite}){
  let seed=0;
  const roll=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)%n;
  // Integer scanlines keep the small facets crisp at non-integer display scales.
  function facet(color,...points){
    const ys=points.map(p=>p[1]);
    for(let y=Math.min(...ys);y<Math.max(...ys);y++){
      const xs=[];
      for(let i=0;i<points.length;i++){
        const [a,b]=points[i],[c,d]=points[(i+1)%points.length];
        if((b>y)!==(d>y))xs.push(Math.round(a+(y-b)*(c-a)/(d-b)));
      }
      const x=Math.min(...xs);
      rect(x,y,Math.max(...xs)-x,1,color);
    }
  }
  for(let k=0;k<4;k++)tile(k,()=>{
    seed=k;
    rect(0,0,24,24,factory?'#080f2b':'#291631');
    rect(1,1,23,23,factory?['#172758','#1a2c5e','#192955','#18285a'][k]:['#50294b','#49244a','#4d2849','#512949'][k]);
    rect(2,1,21,1,factory?'#263c71':'#5c3153');
    if(factory){
      for(const x of [2,21])for(const y of [2,21]){
        rect(x,y,1,2,'#101937');rect(x,y,1,1,'#405480');
      }
      rect(2,23,20,1,'#12204a');
    }else{
      for(let i=0;i<36;i++){
        const x=roll(23)+1,y=roll(23)+1;
        rect(x,y,1+roll(3),1+roll(2),['#592e50','#432040','#613455','#401d40'][roll(4)]);
      }
      for(let i=0;i<6;i++)rect(1+roll(23),1+roll(23),1,1,'#713855');
    }
  });

  // A chipped cap and two shaded faces, with a different fracture on each stone.
  const rock=['#180c25','#34132f','#52203c','#752e4b','#99405b','#b55158','#d26b5b','#f68a60','#ffb573'];
  function boulder(x,y,w,h,light){
    const cut=2+roll(3),a=x+cut,b=x+w-3,r=x+w,m=x+Math.floor(w*.5)+roll(3)-1;
    const lip=y+Math.floor(h*.43),foot=y+h;
    const p=i=>rock[Math.max(1,Math.min(8,i+light))];
    facet(rock[0],[x,y+3],[a,y],[b,y],[r,y+3],[r-1,foot-3],[b-1,foot],[a-1,foot-1],[x,foot-4]);
    facet(p(2),[x+1,y+4],[b,y+2],[r-1,y+4],[r-2,foot-4],[b-2,foot-1],[a,foot-2],[x+1,foot-5]);
    facet(p(4),[x+1,y+4],[m,lip],[m-1,foot-4],[a,foot-3],[x+1,foot-6]);
    facet(p(3),[a,lip],[m-1,lip+1],[m-2,foot-4],[a+1,foot-5]);
    facet(p(3),[m+2,lip],[r-1,y+4],[b,foot-6],[m+1,foot-4]);
    facet(p(5),[x+1,y+3],[a,y],[b,y+1],[r-1,y+4],[m+1,lip+2],[a,lip]);
    facet(p(6),[x+1,y+3],[a,y],[b-1,y+1],[m+2,lip-1],[a,lip]);
    slash(x+2,y+3,a,y+1,p(7));rect(a,y+1,2+roll(3),1,p(7));
    slash(a,lip,m,lip+1,p(7));rect(m-1,lip+2,2,1,p(5));
    for(let j=0;j<8;j++){
      rect(a+roll(w-cut-3),y+1+roll(lip-y),1+roll(2),1,p(4+roll(4)));
    }
    rect(m+1,lip+3,1,3,p(1));rect(x+2,lip+2,1,2,p(5));
    rect(b-1,lip+1,1,2,p(4));rect(m-1,foot-5,1,1,p(4));
  }
  function crag(mask,k){
    seed=62*k+mask*453;
    const left=mask&8?-3:0,right=mask&2?26:24,top=mask&1?-4:0;
    const split=10+roll(6),low=7+roll(4);
    box(0,0,24,24,rock[0],4);
    if(mask&1)rect(0,0,24,10,rock[1]);
    if(mask&4)rect(0,14,24,10,rock[1]);
    if(mask&8)rect(0,0,7,24,rock[1]);
    if(mask&2)rect(17,0,7,24,rock[1]);
    boulder(left,top,split-left+2,17,roll(2));
    boulder(split-1,top+roll(2),right-split+1,16,roll(2)-1);
    const joint=split<13?14:10;
    boulder(left,low+roll(2),joint-left+2,23-low,roll(2)-1);
    boulder(joint-1,low-1,right-joint+1,25-low,roll(2)-1);
    if(mask&4)boulder(1+roll(6),17+roll(3),13+roll(4),14,-1);
  }
  const rivet=(x,y)=>{rect(x,y,1,2,'#132041');rect(x,y,1,1,'#d7eaff')};
  function hull(mask,k){
    const n=mask&1,e=mask&2,s=mask&4,w=mask&8;
    const l=w?-5:0,r=e?29:24,t=n?-5:0,b=s?30:24;
    const plate=(dx,dy,dw,dh,c,cut=3)=>{
      const x=l+dx,y=t+dy,end=r-dw,base=b-dh;
      facet(c,[x,y+cut],[x+cut,y],[end-cut,y],[end,y+cut],[end,base-cut],[end-cut,base],[x+cut,base],[x,base-cut]);
    };
    plate(0,0,0,0,'#05071e',4);
    plate(1,1,1,2,'#23345d');
    plate(1,1,2,5,'#adcfff');
    plate(2,2,2,4,'#40588c');
    plate(3,2,3,7,'#6e91c6');
    plate(3,3,3,6,'#5473af');
    if(!n){rect(w?0:4,1,w?15:7,1,'#f3faff');if(!w)slash(1,4,4,1,'w')}
    if(!s){
      rect(w?0:4,18,24-(w?0:4)-(e?0:4),1,'#334878');
      rect(w?0:4,19,24-(w?0:4)-(e?0:4),1,'#7591c8');
      if(!e)rect(19,19,1,3,'#0e2243');
    }
    if(!w)rivet(3,5);
    if(!e)rivet(19,4);
    if(!s){
      rect(w?0:4,15,24-(w?0:4)-(e?0:4),1,'#21365f');
      rect(w?0:4,16,24-(w?0:4)-(e?0:4),1,'#45619a');
    }
    if(!e)rect(20,6,1,9,'#35487a');
    if(k===0||k===1){
      box(5,5,14,11,'#8baada');
      rect(5,5,14,10,'#22315a');
      for(const y of [6,9,12]){
        rect(6,y,12,2,'#090e25');
        rect(6,y+2,12,1,'#627fb6');
      }
    }else if(k===2){
      box(5,6,14,8,'#91a7cf');box(5,5,14,8,'#142146');rect(6,6,12,6,'X');
      for(const x of [7,11,15]){
        rect(x,7,2,4,'#ef5c0b');rect(x,7,1,3,'#fff380');
      }
    }else{
      rect(8,3,1,14,'#90b0db');rect(7,3,1,15,'#2c477e');
      box(10,6,10,9,'#354771');box(11,7,8,7,'#14152c');
      box(12,8,6,5,'#c50937');rect(13,9,4,2,'#ff553a');rect(13,9,2,1,'w');
      rivet(4,13);
    }
    if(k===1){
      rect(0,4,6,14,'#131933');
      for(const y of [7,13,19])for(let i=0;i<6;i++){
        const py=y-i;
        if(py>=4&&py<16)rect(i,py,1,3,'g');
      }
    }
  }
  for(let k=0;k<4;k++)for(let mask=0;mask<16;mask++){
    tile(48+mask+k*16,()=>factory?hull(mask,k):crag(mask,k));
  }
  if(factory)machinery();else cavern();

  // Light falloff is pre-rendered once. No CSS blur or canvas filters.
  tile(43,()=>{
    for(let y=0;y<24;y++)for(let x=0;x<24;x++){
      const d=Math.hypot(x-11.5,y-11.5)/12;
      if(d<1){
        const alpha=Math.round(156*(1-d)**2).toString(16).padStart(2,'0');
        rect(x,y,1,1,(factory?'#00ceff':'#ff8000')+alpha);
      }
    }
  });

  function cavern(){
    for(const [k,id] of [4,5,7,10].entries())tile(id,()=>crag(15,k));
    for(let k=0;k<3;k++)tile(44+k,()=>{
      const c=k===1?['#49096b','#9911ce','#ef43ff','#ffadff']:['#043059','#036992','#08c4d2','#65fcff'];
      function quartz(x,y,h,lean){
        const a=x+lean;
        facet('X',[x-4,y],[a-4,y-h+3],[a,y-h-1],[a+4,y-h+3],[x+4,y]);
        facet(c[0],[x-3,y-1],[a-3,y-h+3],[a,y-h],[a+3,y-h+3],[x+3,y-1]);
        facet(c[2],[x-2,y-2],[a-2,y-h+3],[a,y-h],[a+1,y-h+4],[x,y-2]);
        facet(c[1],[a,y-h+1],[a+3,y-h+3],[x+1,y-2]);
        slash(a-2,y-h+3,a,y-h+1,c[3]);
        rect(a,y-h+2,1,3,'w');rect(a-1,y-h+3,3,1,'w');
      }
      const y=k===2?16:21;
      quartz(6,y,k===2?6:11,-2);quartz(12,y,k===2?11:18,0);quartz(17,y+1,k===2?7:13,3);
      rect(19,y+1,2,1,c[3]);rect(20,y,1,2,c[3]);
    });
    tile(47,()=>{
      rect(0,0,24,6,'X');rect(1,1,22,4,'n');rect(1,1,22,2,'o');
      rect(1,1,7,1,'y');rect(14,2,6,1,'y');
      rect(9,0,6,6,'X');rect(10,1,4,4,'z');rivet(11,2);
    });
    tile(112,()=>{
      rect(1,2,6,22,'X');rect(2,2,4,20,'n');rect(2,3,2,18,'o');rect(2,5,1,12,'y');
      slash(3,12,12,3,'X',4);slash(4,12,12,4,'n',3);slash(4,11,11,4,'o',2);
      rect(0,0,24,6,'X');rect(1,1,23,3,'o');rect(2,1,18,1,'y');rect(10,3,9,1,'n');
      rect(0,19,8,5,'X');rect(1,20,6,3,'z');rivet(4,21);
    });
    tile(12,()=>{
      rect(11,4,2,5,'X');rect(11,5,1,2,'q');
      box(6,8,12,14,'X',2);box(8,7,8,4,'X');
      rect(9,8,6,2,'n');rect(10,8,3,1,'y');
      rect(7,11,10,8,'o');rect(8,12,8,6,'y');rect(9,12,6,6,'g');
      rect(10,13,4,5,'w');rect(11,11,2,6,'w');rect(8,20,8,1,'o');rect(9,20,3,1,'g');
      rect(7,11,1,7,'n');rect(16,11,1,7,'n');
    });
  }

  function machinery(){
    function tube(violet,bend=false,vertical=false){
      const palette=violet?['X','#351067','#7612c9','#ad24fa','#ec81ff','#fff3ff','#cd55ff','#7010bd','X']:
        ['X','#84260e','#ca4600','#f27a0a','#ffbb1a','#fff3ac','#ff920e','#bd3a0c','X'];
      rect(0,0,24,24,'#0b1533');
      for(const x of [1,20]){
        rect(x,0,3,24,'#23345a');rect(x,0,1,24,'#3b4873');
      }
      for(let y=0;y<24;y++)for(let x=0;x<24;x++){
        const a=vertical?y:x,b=vertical?x:y;
        const d=bend?Math.round(Math.hypot(a,b)):b;
        if(d>=8&&d<=16)rect(x,y,1,1,palette[d-8]);
      }
      if(bend)return;
      const band=(x,y,w,h,c)=>vertical?rect(y,x,h,w,c):rect(x,y,w,h,c);
      band(9,6,6,13,'X');band(10,7,4,11,'z');band(10,8,1,8,'q');
      band(11,10,3,3,'k');band(12,9,1,2,'X');band(12,9,1,1,'w');
    }
    for(const k of [4,5,7])tile(k,()=>hull(15,k%4));
    tile(9,()=>tube(true,false,true));
    tile(10,()=>tube(false));
    tile(112,()=>tube(true,true));
    tile(113,()=>tube(false,true));
    tile(114,()=>tube(true));
    tile(115,()=>tube(false,false,true));
    tile(44,()=>{
      box(0,0,24,24,'#060c23',3);box(1,1,22,22,'z',2);box(1,1,21,20,'k',2);
      box(2,2,19,18,'#5478ae',2);box(4,4,16,16,'#19284a',5);
      box(5,5,14,14,'X',4);
      for(const x of [3,20])for(const y of [3,20])rivet(x,y);
      sprite(['.....zzkz....','..z..zkq.....','.zkz.zk......','.kqzz.z...zz.',
        '..zzz.XXzzkkz','.....XzzXkqk.','zkkzXzqzX....','.qkkzXzX.zz..','..zz...zzzkz.',
        '......z..zkz.','....zkz...z..','...zkkz......','...zkzz......'],5,5);
    });
    tile(12,()=>{
      rect(0,0,24,24,'#22386a');rect(3,3,18,21,'#101d44');
      facet('#5878ad',[0,0],[24,0],[24,12],[19,6],[5,6],[0,12]);
      rect(0,0,24,1,'q');rect(0,1,24,1,'k');
      rect(0,5,24,1,'#3d5786');
      box(3,6,18,7,'X');rect(4,7,16,4,'#0fa0cc');rect(5,8,14,3,'c');rect(6,8,12,2,'w');
      rect(11,13,1,11,'#172947');rivet(8,19);rivet(15,19);
    });
  }
}
