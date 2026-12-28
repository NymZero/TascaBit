import {t as tr} from './language.mjs';
// Screen-printed playfield, wireforms and inserts in 400 x 720 table coordinates.
import {tables} from './pinball-themes.mjs';
export function art(c,theme,img) {
  const i=tables.indexOf(theme);
  const code=tr(theme.code), word=theme.name.toUpperCase(), bonus=tr(theme.bonus).toUpperCase();
  function fill(color){c.fillStyle=color;c.fill()}
  function stroke(color,width=1){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function oval(x,y,r,color,h=r){
    c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);fill(color);
  }
  function poly(points,color,edge,w){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    if(color){c.closePath();fill(color)}
    if(edge)stroke(edge,w);
  }
  function line(x,y,a,b,color,w){poly([x,y,a,b],null,color,w)}
  function grad(x,y,u,v,...colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g;
  }
  function label(msg,x,y,size,color,outline,width=2,max=400){
    c.textAlign='center';c.textBaseline='middle';
    c.font='900 '+size+'px DejaVu Sans, sans-serif';
    if(outline){c.strokeStyle=outline;c.lineWidth=width;c.strokeText(msg,x,y,max)}
    c.fillStyle=color;c.fillText(msg,x,y,max);
  }
  const ink='#0b0920',cream='#fff0a0',gold='#ffac19';
  function at(x,y,angle,s,draw){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);draw();c.restore();
  }
  function bolt(x,y,r=4){
    oval(x,y,r+1,ink);oval(x,y,r,grad(x,y-r,x,y+r,'#fff','#7a95a8','#3a3554','#e4fdff'));
    line(x-1,y+1,x+1,y-1,ink,1.3);
  }
  function glow(x,y,r,color,strength=1){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.save();c.globalAlpha*=strength;c.globalCompositeOperation='lighter';oval(x,y,r,g);c.restore();
  }
  function lamp(x,y,r,color,on){
    oval(x,y,r+1.6,ink);oval(x,y,r+.65,'#ae805e');oval(x,y,r,color);
    if(on){glow(x,y,r*3.6,color,.62);oval(x,y,r*.58,'#fffcd1')}
    else oval(x,y,r,'#19092c99');
    oval(x-r*.33,y-r*.48,r*.28,'#ffffffaa',r*.18);
  }
  function star(x,y,r,color,n=5){
    const pts=[];
    for(let i=0;i<2*n;i++){
      const a=i*Math.PI/n,t=i%2?r*.5:r;pts.push(x+Math.sin(a)*t,y-Math.cos(a)*t);
    }
    poly(pts,color,ink,1.2);
  }
  const [night,shadow,mid,hi,hot]=[
    ['#031823','#00523c','#07b879','#adffb3','#ffc32c'],
    ['#190d33','#89162c','#ff451d','#ffcb23','#ff6229'],
    ['#080c2a','#0d3478','#0484b1','#59ebff','#ff3a4b'],
    ['#10083e','#620849','#f11886','#42ecff','#ff39bf']
  ][i];
  function emblem(x,y,scale){
    at(x,y,0,scale,()=>{
      if(i===0){
        poly([-11,-4,-6,-10,6,-10,11,-4,0,11],'#45ff8a',ink,2);
        poly([-10,-4,0,11,-4,-4],'#05a782');
        poly([-4,-4,0,11,4,-4],'#c1ff62');
        poly([10,-4,0,11,4,-4],'#088054');
        poly([-10,-4,-6,-9,-3,-4],'#f6fff1');
        line(-10,-4,10,-4,'#fffad9',1.2);
      }else if(i===1){
        oval(0,0,8.5,ink,11);oval(0,0,7,grad(-7,-8,6,9,'#fffa8a','#ffbd27','#ce3e0a'),9.6);
        for(const [a,b] of [[-2,-4],[3,0],[-3,5]])oval(a,b,1.9,'#9b2516');
        poly([-6,1,-1,-1,0,2,6,0],null,ink,1.6);
      }else if(i===2){
        oval(0,0,10,ink);oval(0,0,9,grad(-5,-6,6,6,'#fff7b0','#ffbe24','#de5f0d'));
        oval(0,0,7,'#af3916');star(0,0,6.6,'#ffe051',5);
      }else{
        poly([-1,-11,10,-11,3,-2,9,-2,-7,12,-2,2,-9,2],'#fff33d',ink,1.8);
      }
    });
  }
  function bumper({x,y,flash}){
    oval(x+2,y+5,28,'#03031ecc');
    oval(x,y,27,ink);
    oval(x,y,25,grad(x,y-26,x,y+26,'#fffaea',hot,shadow,hi));
    oval(x,y,22,ink);
    for(let n=0;n<16;n++){const q=n*Math.PI/8;oval(x+23*Math.sin(q),y+23*Math.cos(q),1.25,flash?'#fff':cream)}
    oval(x,y,20,grad(x,y-20,x,y+21,'#fff',hi,mid,shadow,night));
    oval(x,y,16,shadow);oval(x,y,14,night);
    for(let k=-1;k<=1;k++)star(x+6*k,y-9+2*Math.abs(k),2.6,k===0?'#fff':hi,4);
    label('100',x,y+2,13,'#ffffdd',ink,2,31);
    line(x-6,y+9,x+6,y+9,hi,1.1);oval(x-6,y-16,6,'#ffffffaa',1.5);
    if(flash)glow(x,y,55,hi,Math.min(1,flash*8));
  }
  function token({x,y,lit}){
    oval(x,y+2,17,'#050522ad');oval(x,y,16,ink);oval(x,y,14.4,lit?'#fffccc':hi);
    oval(x,y,13.2,lit?mid:night);emblem(x,y,1);
    if(lit)glow(x,y,27,hi,.36);
  }
  function title(){
    const col=i===0?['#ffffd0','#ffde3d','#ea7216']:i===1?['#fffddf','#fff341','#ff2815']:i===2?['#ffffff','#d5fdff','#68bcff']:['#fffdfa','#ffa4ed','#ff089a'];
    c.save();c.translate(199,50);c.rotate([-.028,-.065,-.035,-.054][i]);c.transform(1,0,i===2?0:-.14,1,0,0);
    c.textAlign='center';c.textBaseline='middle';
    c.font='900 '+[51,56,44,48][i]+'px '+(i===2?'DejaVu Serif':'DejaVu Sans');
    let width=[272,251,282,296][i];
    c.scale(width/c.measureText(word).width,1);
    function type(y,t,w=0){if(w){c.lineWidth=w;c.strokeStyle=t;c.strokeText(word,0,y)}else{c.fillStyle=t;c.fillText(word,0,y)}}
    type(5,ink,13);type(1,ink,12);type(3,hi,9);type(3,shadow,7);type(0,ink,6);
    type(0,grad(0,-20,0,18,col[0],col[1],col[2]));
    c.restore();
  }
  function board(g){
    box(0,0,400,720,grad(0,0,0,720,shadow,night,night,night,shadow));
    for(let n=0;n<40;n++) {
      const t=n*Math.PI/20;
      const p=a=>[200+410*Math.sin(a),145+410*Math.cos(a)];
      poly([200,145,...p(t),...p(t+.07)],mid+'80');
    }
    // Screen-printed skyline and jackpot lane behind the wire rails.
    box(0,77,400,165,grad(0,77,0,234,night,shadow,night));
    c.save();c.beginPath();c.rect(9,65,382,162);c.clip();
    for(let n=0;n<45;n++){
      const x=(n*89.1)%386, y=75+(n*31.123)%107;
      if(n%7)oval(x,y,n%3?.55:1,hi+'bc');
      else star(x,y,3,'#ffffbe',4);
    }
    const moon=(x,y,r,color)=>{
      glow(x,y,1.65*r,color,.19);oval(x,y,r,grad(x,y-r,x,y+r,'#fff2c6',color,mid))
    };
    if(i===0){
      moon(215,151,46,'#ffb83c');
      for(const x of [68,285,191]){
        const Y=x===191?119:144;
        for(let j=0;j<7;j++){
          box(x-12-j*6,Y+j*8,24+j*12,8,'#042726');
          box(x-12-j*6,Y+j*8,24+j*12,1.5,'#e3bf5a');
          box(x-6,Y+j*8,12,8,'#002020');
        }
        box(x-10,Y-12,20,12,'#102733');box(x-5,Y-10,10,9,'#041816');
      }
      for(const x of [15,365])for(let n=0;n<11;n++){
        const d=x===15?1:-1,y=55+n*12;
        poly([x,y,x+15*d,y+3,x+d*(25+16*Math.sin(n)),y+22,x+d*6,y+11],n%2?'#00ab5e':'#066c42',ink,1.4);
      }
    }else if(i===1){
      for(const [x,y] of [[85,122],[135,135],[309,109],[217,109],[340,153],[56,147]]){
        poly([x-3,y-3,x+43,y-26,x+3,y+3],hot);oval(x,y,3,cream);glow(x,y,16,hot,.6);
      }
      glow(191,142,54,'#ff5800',.98);
      poly([15,186,95,148,118,163,168,132,205,136,260,164,309,146,379,190],night);
      poly([94,180,167,131,207,135,246,165,204,143,214,162,183,141,146,173,165,146],'#fe6a13');
      line(170,132,205,136,'#fff573',4);
      for(let j=0;j<14;j++)line(189,131,170+42*Math.sin(1.7*j),115+15*Math.cos(j),'#ffb14f',1.3);
    }else if(i===2){
      glow(117,124,85,hi,.34);
      poly([145,76,108,124,124,119,97,162,150,108,129,111,161,78],hi);
      poly([263,76,236,117,252,110,221,157,273,102,253,108,282,76],'#d3fffc');
      for(const x of [89,202,285]){
        line(x,105,x,174,ink,3);
        for(let j=0;j<3;j++){
          const y=114+j*16,w=13+j*3;
          poly([x-w,y,x+w,y-2,x+w+6,y+11,x+1,y+10,x-w+4,y+12],ink);
          line(x-w,y-1,x+w,y-2,hi,1);
        }
        poly([x,105,x-18,104,x-10,110,x,110],'#ff5246',ink,1);
        poly([x-33,162,x+33,157,x+19,173,x-15,173],ink);
      }
      for(let j=0;j<5;j++)for(let n=0;n<18;n++){
        const x=6+n*22,y=165+j*6+4*Math.sin(n+j);
        poly([x,y+3,x+13,y,x+24,y+3],null,j%2?mid:hi,1.4);
      }
    }else{
      glow(197,159,78,mid,.42);
      for(let j=0;j<20;j++){
        const a=20+j*18;
        line(a,78,187+(a-187)*.35,170,j%2?mid:shadow,1);
      }
      for(const x of [25,255])for(let n=0;n<10;n++)for(let m=0;m<3;m++){
        const y=79+m*9+5*Math.sin(n*.53);
        poly([x+n*10,y, x+n*10+10,y+2*Math.cos(n*.53),x+n*10+10,y+9+2*Math.cos(n*.53),x+n*10,y+9],(n+m)%2?night:'#f8ebff');
      }
      for(let j=0;j<3;j++)line(36,123+6*j,345,123+6*j,mid,1);
      for(let j=0;j<35;j++){
        const x=11+j*11,y=176-(Math.abs(190-x)/4)-17*Math.sin(j*19);
        box(x,y,13,195-y,night);line(x,y,x+11,y,hi,1.25);
        if(j%3===0)line(x+7,y,x+7,y-10,mid,1);
        for(let n=0;n<5;n++)box(x+2,y+5+n*5,4,1,n%2?mid:hi);
      }
      for(let j=0;j<=5;j++)line(11,169+j*5,385,169+j*5,mid,1);
    }
    box(0,159,400,72,grad(0,159,0,221,night+'00',night));
    c.restore();
    const [X,Y,sz]=[[76,174,293],[65,214,284],[55,174,312],[75,186,261]][i];
    function print(x,y,size){
      if(!img.width || !img.height)return;
      const half=img.width/2;
      c.drawImage(img,3+half*(i%2),3+half*Math.floor(i/2),half-6,half-6,x,y,size,size);
    }
    box(0,222,400,260,night);
    c.save();c.beginPath();c.rect(X,Y,sz,sz);c.clip();print(X,Y,sz);
    for(const [x,y,a,b] of [[X,Y,X+38,Y],[X,Y,X,Y+33],[X+sz,Y,X+sz-34,Y],[X,Y+sz,X,Y+sz-39]]){
      const gr=c.createLinearGradient(x,y,a,b);gr.addColorStop(0,night);gr.addColorStop(1,night+'00');box(X,Y,sz,sz,gr);
    }
    c.restore();
    const shade=c.createRadialGradient(221,321,58,221,321,203);
    shade.addColorStop(0,night+'06');shade.addColorStop(.48,night+'38');shade.addColorStop(1,night+'93');
    box(0,186,400,350,shade);
    box(0,440,400,112,grad(0,440,0,523,night+'00',night,night));
    for(let y=198;y<=442;y+=24)for(const x of [33,337]){
      const k=x===33?1:-1;
      poly([x,y-8,x+6*k,y,x,y+8],null,mid+'90',2);
    }
    for(let n=0;n<40;n++){
      const a=n*Math.PI/20;
      const p=t=>[185+224*Math.sin(t),538+160*Math.cos(t)];
      poly([185,538,...p(a),...p(a+.05)],mid+'44');
    }
    for(const k of [-1,1]){
      const x=v=>185+k*v;
      for(let j=0;j<3;j++){
        poly([x(153),410+j*14,x(114),475+j*14,x(42),507+j*14],null,[mid,hi,hot][j],4.6);
      }
    }
    for(const [x,y] of [[188,520],[187,579]]){
      const hw=y===520?51:65;
      poly([x-hw,y-18,x+hw,y-18,x+hw-11,y+17,x-hw+11,y+17],night,mid,1.8);
      for(const k of [-1,1])star(x+k*(hw-8),y-11,3.8,hi,4);
    }
    for(let j=0;j<3;j++){
      const y=610+j*12;
      poly([155+j*4,y,185,y+12,215-j*4,y],null,[mid,hi,hot][j],5);
    }
    for(const k of [-1,1])for(let n=0;n<5;n++)star(200+k*(136+n*11),12+n*13,n%2?4:7,n%2?hi:hot,4);
    for(let n=0;n<5;n++)lamp(170+15*n,11,2.4,n%2?hi:hot,n%2);
    for(let n=0;n<8;n++)lamp(164+16*n,172,2.4,n%2?hot:hi,n%3);
    // Shooter lane, rails and red laminated cabinet trim
    box(349,191,36,514,grad(350,0,382,0,'#000316','#1e213e','#413451','#15122f','#060a24'));
    for(let i=0;i<15;i++){
      const y=214+i*26;
      poly([359,y+7,366,y,373,y+7,366,y+4],'#ada4b754');
    }
    for(const x of [0,391]){
      box(x,0,9,720,grad(x,0,x+9,0,'#270923',shadow,hi,mid,'#14051a'));
      for(let y=18;y<720;y+=170)bolt(x+4,y,2.8);
    }
    for(const [a,b,x,y] of g.rails){
      line(a,b+2,x,y+2,ink,13);line(a,b,x,y,'#2c395a',9);
      line(a-1,b-1,x-1,y-1,'#91a6b0',6);line(a-2,b-2,x-2,y-2,'#fffae3',2);
    }
    for(const [x,y] of g.rails)bolt(x,y,3);
    for(const side of [-1,1]){
      const x=side<0?13:388;
      for(let y=60;y<500;y+=20)line(x,y,x,y+9,hi+'66',1);
      const ox=side<0?0:370;
      at(ox,0,0,1,()=>{
        if(side>0)c.scale(-1,1);
        poly([10,495,29,508,100,617,171,652,171,707,10,707],grad(0,524,0,707,mid,shadow,night),ink,3);
        poly([13,521,89,627,164,659,91,640,45,597],hi);
        poly([10,555,92,651,150,663,67,656],mid);

        for(let i=0;i<4;i++)star(38+i*18,612+i*13,5,cream);
      });
    }
    box(10,663,330,47,grad(0,663,0,710,'#181330','#060815','#29243d'));
    line(12,663,337,663,hi,2);
    for(const x of [19,255]){
      for(let j=0;j<6;j++){
        line(x,674+j*5,x+66,674+j*5,'#635460',2.5);
        line(x,673+j*5,x+66,673+j*5,'#050410',2.5);
      }
    }
    label('★  '+word+'  ★',174,685,13,'#fffbe6',shadow,3,155);
    for(const x of [15,334])bolt(x,686);

    title();
  }
  function wireforms(g){
    for(const {path} of g.ramps){
      const tracks=[[],[]];
      for(let j=0;j<path.length;j++){
        const [x,y]=path[j],a=path[Math.max(0,j-1)],b=path[Math.min(path.length-1,j+1)];
        const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
        for(let i=0;i<2;i++){
          const d=i?10:-10;
          tracks[i].push([x+Math.sin(angle)*d,y-Math.cos(angle)*d]);
        }
      }
      for(const rail of tracks)poly(rail.flatMap(([x,y])=>[x+4,y+7]),null,'#02051794',6);
      poly(path.flat(),null,'#b4eaf621',18);
      for(let j=1;j<path.length;j++){
        const len=Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]);
        for(let k=0;k<len;k+=25){
          const xy=tracks.flatMap(track=>track[j-1].map((p,m)=>p+(track[j][m]-p)*k/len));
          poly(xy,null,'#0e1229',4);poly(xy,null,'#86a8b7',2);
        }
      }
      for(const rail of tracks){
        const pts=rail.flat();
        poly(pts,null,'#03081f',6);
        poly(pts,null,'#576782',4.5);
        poly(pts.map(v=>v-.65),null,'#bcf0ff',2.2);
        for(let j=1;j<rail.length;j++){
          const [x,y]=rail[j-1],[u,v]=rail[j];
          line(x,y,x+(u-x)*.32,y+(v-y)*.32,'#fffdf3',1.8);
        }
        bolt(...rail.at(-1),3);
      }
    }
  }
  function slings(g){
    for(const j of [0,3]){
      const points=g.slings.slice(j,j+3).flatMap(a=>a.slice(0,2));
      poly(points,'#200826',ink,10);
      poly(points,grad(0,490,0,571,hi,mid,shadow,night),shadow,6);
      poly(points,null,hi,2);
      const [x,y,u,v]=points;
      line(x,y,u,v,'#fff8c8',3);
      at(j?287:83,532,j?.43:-.43,1,()=>{
        emblem(0,0,1.35);
      });
      for(let i=0;i<6;i+=2)bolt(points[i],points[i+1]);
    }
  }
  function bat({x,y,angle,length}){
    at(x,y,angle,1,()=>{
      const L=length;
      line(1,3,L,3,'#06091ec9',24);
      line(0,0,L,0,ink,22);
      line(0,0,L,0,grad(0,-10,0,10,'#fff6b8',hi,shadow,'#fffcb4'),20);
      line(0,0,L,0,shadow,16);
      line(0,0,L,0,grad(0,-6,0,7,hi,mid,shadow),13);
      line(8,-4,L,-4,'#ffffffbb',1.6);
      for(let k=13;k<L-7;k+=6)line(k,-1,k+3,4,shadow,1.5);
      oval(L,0,4.2,cream);bolt(0,0,5);
    });
  }
  function ball(b,offset=0){
    const x=b.x,y=b.y+offset;
    oval(x+2,y+4,9,'#04041ac9');
    oval(x,y,9.3,'#00051c');
    oval(x,y,8.3,grad(x-2,y-8,x+2,y+8,'#fff','#c8fbff','#87a6d0','#08162d','#466693','#fff'));
    oval(x-2,y-3,4,'white',2.7);oval(x+4,y+4,1.4,'#fffac1');
  }
  function inserts(g,time,power,party){
    for(const [j,{entry:{x,y}}] of g.ramps.entries()){
      const special=g.special===j,combo=g.combo?.next===j;
      const color=special?'#31ff98':combo?'#ff477c':'#ffc327';
      const lit=special||combo;
      box(x-16,y-8,32,16,ink);
      for(let k=0;k<2;k++){
        const Y=y-12-k*11;
        poly([x-9,Y,x,Y-10,x+9,Y,x,Y-4],lit||k===Math.floor(time*3)%2?color:'#82502b',ink,1.3);
      }
      label(special?'MULTI':combo?'JP':'500',x,y+1,11,color,null,0,29);
      for(const s of [-1,1])lamp(x+16*s,y,3.8,color,lit||party);
      if(lit)glow(x,y,32,color,.34+.18*Math.sin(time*8));
    }
    for(const [index,t] of g.targets.entries()){
      const lit=t.lit||party&&(Math.floor(time*8)+index)%4<2;
      oval(t.x,t.y+2,15,ink);
      oval(t.x,t.y,14,lit?'#fff77a':hi);oval(t.x,t.y,12,lit?mid:shadow);
      label(code[index],t.x,t.y+1,18,cream,ink,2);
      if(lit)glow(t.x,t.y,24,'#ffaf12',.67);
    }
    for(const b of g.bumpers)bumper(b);
    for(const b of g.tokens)token(b);
    for(const f of g.flippers)bat(f);
    if(g.skillTime||g.phase==='serve'){
      const {x,y}=g.skill;
      oval(x,y,13,ink);star(x,y,11,hi);
      glow(x,y,23,'#0bffea',.52+.22*Math.sin(time*6));
      label('750',x,y+21,11,'#a9ffff',ink,3);
    }
    for(let j=0;j<7;j++){
      const on=party?(j+Math.floor(time*9))%3!==0:Math.floor(time*6)%7===j;
      for(const x of [19,348])lamp(x,227+j*34,3.3,j%2?mid:hi,on);
    }
    for(let j=0;j<3;j++)lamp(166+j*22,497,5,'#38ff94',party||g.tokens[j].lit);
    label(bonus.split('').join(' '),188,515,11,cream,ink,3);
    label('300',188,529,13,'#5affca',ink,3);
    for(let j=0;j<4;j++)lamp(154+j*22,565,5,'#ff9b0e',party||g.targets[j].lit);
    label(code.split('').join(' ')+'   1 0 0 0',187,583,11,cream,ink,3,102);
    for(const side of [-1,1]){
      const x=185+side*72;
      lamp(x,640,4.5,'#fe2640',g.nudges.length>0);
      lamp(x+side*15,640,4.5,'#fe2640',g.nudges.length>1);
    }
    const spring=667+power*25;
    for(let j=0;j<7;j++){
      const dy=(704-spring)/7;
      line(359,spring+j*dy,376,spring+(j+.7)*dy,'#d7f0ff',2);
    }
    line(359,spring,376,spring,'#ff5124',5);
    for(let j=0;j<12;j++)lamp(366,615-j*14,4,j>8?'#ff3e47':j>4?'#ffb229':'#42ffb2',power*12>j);
    if(g.gateClosed)line(...g.launchGate,'#e1faff',5);
  }
  return {board,wireforms,slings,inserts,ball,glow,label};
}
