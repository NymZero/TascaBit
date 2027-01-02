import {t as tr} from './language.mjs';
import {W,R} from './bubble-engine.mjs';
import {bubbleThemes} from './bubble-themes.mjs';
import {createArt,jewels} from './bubble-art.mjs';

const ink='#160f40',white='#ffffed';
export function createRenderer(ctx,theme=bubbleThemes[0],atlas){
  const art=createArt(theme,atlas);
  let scene,sceneKey;
  function box(x,y,w,h,color){
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function ball(x,y,c,size=40,shield=false){
    const left=Math.round(x-size/2),top=Math.round(y-size/2);
    ctx.drawImage(art.balls[c],left,top,size,size);
    if(shield)ctx.drawImage(art.shield,left,top,size,size);
  }
  function sparkle(x,y,r,color){
    box(x-r,y-1,r*2,2,color); box(x-1,y-r,2,r*2,color);
    if(r>4)box(x-2,y-2,4,4,white);
  }
  function ceiling(top){
    // Scalloped canopy for the fair, stacked wax cells for the forest.
    const fair=art.fair;
    box(0,0,W,top,theme.ink);
    for(let y=top-34;y>-34;y-=34){
      for(let x=0;x<W;x+=40){
        const shade=fair?(x%80?'#98307d':'#3e5fb8'):'#8d4720';
        box(x+1,y+1,38,27,shade);
        box(x+4,y+2,32,28,fair?(x%80?'#d04488':'#5787cb'):'#bc6b24');
        box(x+8,y+5,24,20,shade);
        if(fair)sparkle(x+20,y+15,6,theme.gold);
        else {
          box(x+14,y+10,12,11,'#e99831');box(x+18,y+11,6,4,'#ffe989');
        }
      }
    }
    box(0,top-6,W,8,ink);box(0,top-6,W,4,theme.gold);
    for(let i=8;i<W;i+=16)box(i,top-6,5,3,i%32===8?white:theme.ink);
  }
  function cannon(game,angle,t,celebrate){
    const {x,y}=game.launcher;
    const kick=game.flight&&t?Math.max(0,10-Math.hypot(game.flight.x-x,game.flight.y-y)*.06):0;
    ctx.drawImage(art.base,0,y-48,400,96);
    for(let i=0;i<2;i++){
      const helper=art.helpers[i][(t+i*1.1)%4>3.85?1:0];
      const jump=celebrate?Math.round(Math.abs(Math.sin(t*12))*12):Math.floor(t*2+i)%2*2;
      ctx.save();
      ctx.translate(i?374:26,y+26-jump);
      ctx.scale(i?-1:1,1);
      ctx.drawImage(helper,0,-66,64,66);
      ctx.restore();
    }
    ctx.save();ctx.translate(x,y);ctx.rotate(angle+Math.PI/2);
    // Keep the tip clear of both gauges on shallow shots.
    const reach=45+27*Math.abs(Math.sin(angle));
    ctx.drawImage(art.arrow,-23,-reach+kick,46,reach-8);
    ctx.restore();
    if(!game.flight)ball(x,y,game.current);
    ball(120,y-12,game.next,34);
    ctx.font='14px Bits, monospace';ctx.textAlign='center';ctx.textBaseline='middle';
    for(const [text,x] of [[tr('DOPO'),120],[tr('TIRI'),280]]){
      box(x-23,y+17,46,19,ink);ctx.fillStyle=white;ctx.fillText(text,x,y+27);
    }
    box(264,y-28,32,32,ink);
    ctx.font='26px Bits, monospace';
    ctx.fillStyle=game.limit-game.misses===1?'#ff648a':'#ffe66e';
    ctx.fillText(game.limit-game.misses,280,y-11);
  }
  function burst(e){
    const f=e.age/e.duration;
    ctx.globalAlpha=Math.min(1,(1-f)*2);
    if(e.type==='crack'){
      for(const sx of [-1,1])for(const sy of [-1,1]){
        const x=e.x+sx*(13+20*f),y=e.y+sy*(13+16*f)+12*f*f;
        box(x-4,y-4,8,8,ink);box(x-3,y-3,6,6,art.fair?'#5df6ff':'#ffdf49');
        box(x-2,y-2,3,3,white);
      }
    }else if(e.type==='pop'){
      const r=10+Math.sqrt(f)*32;
      for(let n=0;n<8;n++){
        const a=n*Math.PI/4+f*.23;
        sparkle(e.x+r*Math.cos(a),e.y+r*Math.sin(a),Math.ceil(8*(1-f)),n%2?white:jewels[e.color][4]);
      }
    }else ball(e.x,e.y-40*f+450*f*f,e.color,40,e.shield);
    ctx.globalAlpha=1;
  }
  function guide(trace,color,t){
    const p=jewels[color];
    trace.points.forEach(({x,y},i)=>{
      if(i<4)return;
      const r=(i+Math.floor(t*10))%6===0?4:2;
      box(x-r-1,y-r-1,2*r+2,2*r+2,ink);box(x-r,y-r,2*r,2*r,r===4?p[4]:white);
    });
    if(trace.landing){
      const {x,y}=trace.landing;
      ctx.globalAlpha=.35;ball(x,y,color);ctx.globalAlpha=1;
      for(let i=0;i<16;i++){
        const theta=i*Math.PI/8;
        const u=x+(R-2)*Math.cos(theta),v=y+(R-2)*Math.sin(theta);
        box(u-2,v-2,5,5,ink);box(u-1,v-1,3,3,i%2?white:p[4]);
      }
    }
  }
  function draw(game,mode,t,angle,trace,effects){
    ctx.imageSmoothingEnabled=false;
    const key=game.height+':'+game.level+':'+(atlas?.width||0);
    if(sceneKey!==key){scene=art.landscape(game.height,game.level);sceneKey=key;}
    const h=game.height;
    ctx.drawImage(scene,0,0,W,h);
    for(let i=0;i<10;i++){
      const r=Math.round(5*Math.sin(t*3+i*1.9));
      if(r>0){
        const x=12+i*41,y=h*(.22+.04*(i*7%11));
        if(art.fair)sparkle(x,y,r,'#fff4bf');
        else {
          const u=x+6*Math.sin(t+i),v=y+5*Math.cos(t*2+i);
          box(u-r,v-r,r*2,r*2,'#ffd64b44');box(u-1,v-1,3,3,'#fdff8a');
        }
      }
    }
    const ready=mode==='ready';
    ceiling(game.top-R);
    if(!ready){
      const y=game.danger;
      for(let x=0;x<W;x+=14){
        box(x,y-2,9,4,'#5c174a');box(x,y-2,9,2,'#ff8aae');
      }
      for(const x of [0,400])for(let i=0;i<6;i++)box(x?398-i*2:i*2,y-10+2*i,2,22-i*4,'#fc2f72');
      if(trace)guide(trace,game.current,t);
    }
    for(const b of game.grid.values()){
      const p=game.position(b.r,b.c);
      if(ready){
        const edge=Math.abs(200-p.x);
        if(b.r>Math.floor(edge/60))continue;
        ball(p.x,p.y,(Math.floor(edge/37)+b.r*2)%5);
      }else ball(p.x,p.y,b.color,40,b.shield);
    }
    cannon(game,angle,t,effects.some(e=>e.type==='pop'));
    for(const e of effects)burst(e);
    if(game.flight)ball(game.flight.x,game.flight.y,game.flight.color);
  }
  return {draw,title:art.title,art};
}
