import {art} from './pinball-art.mjs';
import {W,H} from './pinball-engine.mjs';

export function renderer(canvas,print,reduceMotion,theme){
  const c=canvas.getContext('2d');
  let a=art(c,theme,print);
  let base,tracks,scale,ox,oy;
  const trails=new WeakMap();
  function resize(w,h){
    const dpr=Math.min(window.devicePixelRatio||1,3);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    scale=Math.min(canvas.width/W,canvas.height/H);
    ox=(canvas.width-W*scale)/2;oy=(canvas.height-H*scale)/2;
    base=null;
  }
  function layer(paint){
    const image=document.createElement('canvas');
    const k=Math.max(2,Math.min(4,Math.ceil(scale)));
    image.width=W*k;image.height=H*k;
    const ctx=image.getContext('2d');
    ctx.scale(k,k);ctx.lineJoin=ctx.lineCap='round';
    paint(art(ctx,theme,print));return image;
  }
  function draw(g,time,power,effects){
    if(!scale)return;
    if(!base){
      base=layer(p=>p.board(g));
      tracks=layer(p=>{p.wireforms(g);p.slings(g)});
    }
    const shake=effects.find(e=>e.type==='nudge');
    const dx=shake&&!reduceMotion?4*Math.sin(shake.age*80)*Math.max(0,1-shake.age*6):0;
    c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);
    c.setTransform(scale,0,0,scale,ox+dx*scale,oy);
    c.lineJoin=c.lineCap='round';
    c.drawImage(base,0,0,W,H);
    const balls=g.phase==='playing'||g.phase==='serve'?g.balls:[];
    for(const b of balls){
      if(!reduceMotion&&g.phase==='playing'){
        const trail=trails.get(b)||[];
        trail.forEach((v,i)=>{
          c.fillStyle='rgba(185,241,255,'+(.055*i)+')';
          c.beginPath();c.arc(v.x,v.y,2+i,0,Math.PI*2);c.fill();
        });
        trail.push({x:b.x,y:b.y});if(trail.length>5)trail.shift();trails.set(b,trail);
      }
    }
    // Raised wireforms pass over the loose ball, but under a captured one.
    for(const b of balls)if(!b.ride&&g.phase==='playing')a.ball(b);
    c.drawImage(tracks,0,0,W,H);
    const party=!reduceMotion&&effects.some(e=>['jackpot','multiball','mission','collection','skill'].includes(e.type)&&e.age<.84);
    a.inserts(g,reduceMotion?.5:time,power,party);
    for(const b of balls){
      if(b.ride||g.phase==='serve')a.ball(b,power*25);
      else {
        // Keep the steel highlight readable even through the wire gaps.
        c.globalAlpha=.76;a.ball(b);c.globalAlpha=1;
      }
    }
    for(const e of effects){
      if(!e.points||reduceMotion)continue;
      c.globalAlpha=Math.max(0,1-e.age*1.35);
      a.label('+'+e.points,e.x,e.y-16-e.age*48,e.points>=300?20:15,'#fff8b4','#1f0a29',3);
    }
    c.globalAlpha=1;
  }
  return {draw,resize,refresh(){base=null},setTable(next){
    if(theme===next)return;
    theme=next;
    a=art(c,theme,print);
    base=tracks=null;
  }};
}

// A 5-by-7 amber dot matrix. Each pixel is an individual lamp.
const font={
  0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',
  4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',
  8:'0e11110e11110e',9:'0e11110f01010e',A:'0e11111f111111',B:'1e11111e11111e',
  C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',
  G:'0f10101711110f',H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',
  K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',
  O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',
  S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'111111110a0a04',
  W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
  '+':'0004041f040400','!':'04040404040004','-':'0000001f000000','/':'01010204081010',
  '.':'00000000000606'
};
export function display(canvas){
  const c=canvas.getContext('2d');
  let prev='';
  function row(str,y,color,offset=0){
    const left=Math.round((144-str.length*6)/2)+offset;
    c.fillStyle=color;
    Array.from(str).forEach((ch,j)=>{
      const glyph=font[ch];if(!glyph)return;
      for(let v=0;v<7;v++){
        const bits=parseInt(glyph.slice(2*v,2*v+2),16);
        for(let u=0;u<5;u++)if(bits&(16>>u))c.fillRect(4*(left+j*6+u),4*(v+y),3.4,3.4);
      }
    });
  }
  return (score,best,message,offset)=>{
    const stats=score+'   HI '+best;
    const key=stats+message+offset;if(prev===key)return;prev=key;
    c.fillStyle='#160605';c.fillRect(0,0,576,76);
    c.fillStyle='#341309';
    for(let i=0;i<144;i++)for(let j=0;j<19;j++)c.fillRect(i*4,j*4,3.2,3.2);
    row(stats,1,'#ffb234');
    row(message,11,'#ff6815',offset);
  };
}
