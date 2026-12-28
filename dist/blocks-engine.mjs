export const COLS=10,ROWS=18;
// Padding keeps each rotation centered. The longest piece spans four rows.
export const SHAPES={
  trave:[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
  arco:[[1,0,1],[1,1,1],[0,0,0]],
  angolo:[[1,0],[1,1]],
  scala:[[1,0,0],[1,1,0],[0,1,1]],
  coppia:[[1,1],[0,0]],
  quadro:[[1,1],[1,1]],
  barra:[[0,0,0],[1,1,1],[0,0,0]],
  gradino:[[1,1,0],[1,1,1],[0,0,0]]
};
const types=Object.keys(SHAPES);
export class BlocksGame{
  constructor(random=Math.random){this.random=random;this.board=Array.from({length:ROWS},()=>Array(COLS).fill(null));this.score=0;this.lines=0;this.level=1;this.queue=[];this.phase='playing';this.events=[];this.serial=0;this.spawn();}
  fillQueue(){while(this.queue.length<2){const bag=types.slice();for(let i=bag.length-1;i>0;i--){const j=Math.floor(this.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]];}this.queue.push(...bag);}}
  spawn(){this.fillQueue();const type=this.queue.shift(),matrix=SHAPES[type].map(r=>[...r]);this.active={type,matrix,x:Math.floor((COLS-matrix.length)/2),y:0};this.serial++;this.gravity=0;this.lockTime=0;this.resets=0;if(!this.fits()){this.phase='over';this.events.push({type:'over'});}}
  cells(piece=this.active){const result=[];piece.matrix.forEach((row,y)=>row.forEach((v,x)=>{if(v)result.push({x:piece.x+x,y:piece.y+y});}));return result;}
  fits(piece=this.active){return this.cells(piece).every(({x,y})=>x>=0&&x<COLS&&y<ROWS&&(y<0||!this.board[y][x]));}
  get grounded(){return !this.fits({...this.active,y:this.active.y+1});}
  get interval(){return Math.max(.065,.8*Math.pow(.82,this.level-1));}
  resetLock(wasGrounded){if(wasGrounded&&this.resets<15){this.lockTime=0;this.resets++;}}
  move(dx){if(this.phase!=='playing'||!Number.isInteger(dx))return false;const was=this.grounded,p={...this.active,x:this.active.x+dx};if(!this.fits(p))return false;this.active=p;this.resetLock(was);return true;}
  rotate(dir=1){if(this.phase!=='playing')return false;if(this.active.type==='quadro')return true;const m=this.active.matrix,n=m.length,rotated=Array.from({length:n},(_,y)=>Array.from({length:n},(_,x)=>dir===1?m[n-1-x][y]:m[x][n-1-y]));const was=this.grounded;for(const [dx,dy] of [[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1],[-1,-1],[1,-1],[0,-2]]){const p={...this.active,matrix:rotated,x:this.active.x+dx,y:this.active.y+dy};if(this.fits(p)){this.active=p;this.resetLock(was);return true;}}return false;}
  stepDown(manual=false){if(this.phase!=='playing')return false;const p={...this.active,y:this.active.y+1};if(!this.fits(p))return false;this.active=p;if(manual)this.score++;return true;}
  ghost(){const p={...this.active};while(this.fits({...p,y:p.y+1}))p.y++;return p;}
  hardDrop(){if(this.phase!=='playing')return false;const p=this.ghost();this.score+=2*(p.y-this.active.y);this.active=p;this.lock();return true;}
  lock(){if(this.phase!=='playing')return;const cells=this.cells();if(cells.some(p=>p.y<0)){this.phase='over';this.events.push({type:'over'});return;}for(const p of cells)this.board[p.y][p.x]=this.active.type;
    const full=[];this.board.forEach((row,i)=>{if(row.every(Boolean))full.push(i);});
    if(full.length){
      // Capture the locked tiles before compaction for the row-clear animation.
      const before=this.board.map(row=>row.slice());
      this.board=this.board.filter((_,i)=>!full.includes(i));
      while(this.board.length<ROWS)this.board.unshift(Array(COLS).fill(null));
      const points=[0,100,300,500,800][full.length]*this.level;
      this.score+=points;
      this.lines+=full.length;
      this.level=1+Math.floor(this.lines/10);
      this.events.push({type:'clear',rows:full,points,before});
    }
    this.events.push({type:'lock'});this.spawn();
  }
  update(dt){if(this.phase!=='playing')return;dt=Math.max(0,Math.min(dt,.1));this.gravity+=dt;while(this.gravity>=this.interval){this.gravity-=this.interval;if(!this.stepDown())break;}if(this.grounded){this.lockTime+=dt;if(this.lockTime>=.45)this.lock();}else this.lockTime=0;}
  drainEvents(){return this.events.splice(0);}
}
