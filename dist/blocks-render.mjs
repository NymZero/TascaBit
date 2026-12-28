import {t as tr} from './language.mjs';
import {COLS,ROWS,SHAPES} from './blocks-engine.mjs';
import {CELL,tilesFor} from './blocks-art.mjs';
import {blockThemes} from './blocks-scenes.mjs';

const W=COLS*CELL,H=ROWS*CELL;
const demo=['0.........','000.....11','44.....211','4433...222','5335..4333','5555.44411','0222.00441','0033.00011'];

export function createRenderer(canvas,preview,theme=blockThemes[0]){
  const brass=theme.id==='brass-lift';
  const tiles=tilesFor(brass);
  const colors={trave:3,arco:brass?0:1,angolo:2,scala:4,coppia:brass?1:0,quadro:5,barra:4,gradino:2};
  const g=canvas.getContext('2d'),p=preview.getContext('2d');
  g.imageSmoothingEnabled=false;
  p.imageSmoothingEnabled=false;
  let nextType;
  const box=(x,y,w,h,ink)=>{
    g.fillStyle=ink;
    g.fillRect(Math.round(x),Math.round(y),w,h);
  };
  function sparkle(x,y,d,color){
    if(d<1)return;
    box(x-d,y,2*d+1,1,color);
    box(x,y-d,1,2*d+1,color);
    if(d>2)box(x-1,y-1,3,3,'#ffffeb');
  }

  function block(x,y,type){
    g.drawImage(tiles[colors[type]],x*CELL,Math.round(y*CELL));
  }
  function ghost(x,y){
    if(y<0)return;
    for(const i of [1,10])for(const j of [1,10]){
      box(x*CELL+i,y*CELL+(j===1?1:12),3,1,theme.light);
      box(x*CELL+(i===1?1:12),y*CELL+j,1,3,theme.light);
    }
  }
  function next(type){
    if(type===nextType)return;
    nextType=type;
    p.clearRect(0,0,preview.width,preview.height);
    const m=SHAPES[type].filter(row=>row.some(Boolean));
    const dx=Math.round((preview.width-m[0].length*CELL)/2);
    const dy=Math.round((preview.height-m.length*CELL)/2);
    m.forEach((row,y)=>row.forEach((v,x)=>{
      if(v)p.drawImage(tiles[colors[type]],dx+CELL*x,dy+CELL*y);
    }));
    preview.setAttribute('aria-label',tr('Prossimo pezzo')+', '+tr(type));
  }
  function attract(t){
    demo.forEach((row,y)=>[...row].forEach((v,x)=>{
      if(v!=='.')g.drawImage(tiles[Number(v)],x*CELL,(ROWS-demo.length+y)*CELL);
    }));
    for(let i=0;i<7;i++)sparkle(8+i*20,13+(19*i)%94,Math.round(3*Math.sin(t*2.9+1.6*i)),theme.light);
  }
  function stack(board){
    board.forEach((row,y)=>row.forEach((type,x)=>{if(type)block(x,y,type);}));
  }
  // The animation uses the captured board, leaving gravity and input independent.
  function sweep(effect){
    const {age,rows,before}=effect;
    const duration=rows.length===4 ? .28 : .12;
    const collapse=Math.max(0,Math.min(1,(age-duration)/.11));
    const radius=Math.min(1,age/duration)*W/2;
    before.forEach((row,y)=>{
      if(rows.includes(y)){
        if(age>=duration)return;
        const top=y*CELL;
        row.forEach((type,x)=>block(x,y,type));
        const edge=Math.round(radius);
        box(W/2-edge,top,edge*2,CELL,'#111133');
        box(W/2-edge,top+7,edge*2,2,rows.length===4?'#ffe250':'#8cffff');
        for(const x of [W/2-edge,W/2+edge]){
          box(x-3,top,6,CELL,'#fffbd9');
          sparkle(x,top+7,5,'#ffb938');
        }
      }else{
        const shift=rows.filter(r=>r>y).length;
        row.forEach((type,x)=>{if(type)block(x,y+shift*collapse*collapse,type);});
      }
    });
  }
  function celebrate(effect){
    const f=effect.age/.86;
    const y0=(effect.rows[0]+2)*CELL;
    g.save();
    g.globalAlpha=Math.min(1,Math.max(0,(1-f)*4));
    for(let i=0;i<28;i++){
      const a=i*2.4;
      const x=W/2+Math.cos(a)*(14+90*f);
      const y=y0+Math.sin(a)*35-120*f*(.5+(i%6)/6)+110*f*f;
      sparkle(x,y,Math.round(3.5*(1-f)),i%2?'#fff477':'#8cf8ff');
    }
    if(f>.08){
      const y=Math.round(Math.max(58,Math.min(H-38,y0-82))-12*f);
      box(W/2-61,y-2,122,35,'#0e082a');box(W/2-59,y,118,31,theme.light);
      box(W/2-58,y+1,116,29,'#251346');
      g.textAlign='center';g.textBaseline='middle';
      g.font='16px Bits,monospace';
      g.fillStyle='#bd4725';g.fillText(tr('4 RIGHE!'),W/2,y+12);
      g.fillStyle='#ffec62';g.fillText(tr('4 RIGHE!'),W/2,y+10);
      g.font='12px Bits,monospace';g.fillStyle='#f5fbff';
      const points=String(effect.points);
      const x=W/2-5-points.length*4.2;
      box(x-3,y+22,7,2,'#f5fbff');box(x,y+20,2,6,'#f5fbff');
      g.fillText(points,W/2+5,y+24);
    }
    g.restore();
  }
  function draw(game,mode,t,effect){
    next(game.queue[0]);
    g.clearRect(0,0,W,H);
    if(mode==='ready'){attract(t);return}
    const clearing=effect&&effect.age<(effect.rows.length===4 ? .39 : .23);
    if(clearing)sweep(effect);
    else stack(game.board);
    if(game.phase==='playing'){
      if(!clearing&&!game.grounded)for(const {x,y} of game.cells(game.ghost()))ghost(x,y);
      const cells=game.cells();
      for(const {x,y} of cells)block(x,y,game.active.type);
      if(!game.grounded){
        const {x,y}=cells[0];
        sparkle(x*CELL+2,y*CELL+2,2,theme.light);
      }
    }
    if(effect?.rows.length===4)celebrate(effect);
  }
  return {draw,next};
}
