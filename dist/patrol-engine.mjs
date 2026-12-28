export const W=400,H=640;
export const UFO_POINTS=150;
export const alienPoints=row=>row===0?30:row<3?20:10;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export class PatrolGame{
 constructor(random=Math.random){this.random=random;this.score=0;this.lives=3;this.wave=1;this.time=0;this.phase='ready';this.player={x:200,y:588};this.events=[];this.setupWave();}
 setupWave(){
   // Alternate a pair of flying chevrons and a shallow arc. Keep the same
   // count, ranks, collision sizes and timing in both themes.
   const offsets=this.wave%2 ? [0,14,28,14,0,-12,0,14,28,14,0] : [25,12,2,-6,-10,-12,-10,-6,2,12,25];
   this.aliens=Array.from({length:55},(_,i)=>{
     const col=i%11,type=Math.floor(i/11);
     return {x:42+col*30,y:100+type*30+offsets[col],type,alive:true};
   });
   this.direction=1;this.march=0;this.pose=0;this.fireClock=1;
   this.shots=[];this.bombs=[];this.ufo=null;this.ufoClock=12+this.random()*7;
   this.cool=0;this.invulnerable=1.5;this.wait=0;this.shields=[];
   const barrier=['...3443...','.33444433.','3443333443','2332222332','.22111122.','...1221...'];
   for(const x of [51,137,223,309]){
     barrier.forEach((row,r)=>[...row].forEach((value,c)=>{
       if(value!=='.')this.shields.push({x:x+c*4,y:506+r*4,shade:+value-1,alive:true});
     }));
   }
 }
 start(){if(this.phase==='ready')this.phase='playing';}
 hit(){if(this.invulnerable>0)return;this.lives--;this.events.push({type:'hit',x:this.player.x,y:this.player.y});this.shots=[];this.bombs=[];this.player.x=200;this.invulnerable=2;if(this.lives<=0)this.phase='over';}
 shieldHit(b){const cell=this.shields.find(c=>c.alive&&Math.abs(b.x-(c.x+2))<5&&Math.abs(b.y-(c.y+2))<7);if(!cell)return false;this.events.push({type:'spark',x:cell.x+2,y:cell.y+2});for(const c of this.shields)if(Math.hypot(c.x-cell.x,c.y-cell.y)<9)c.alive=false;return true;}
 update(dt,input={}){if(this.phase!=='playing')return;let left=clamp(dt,0,.05);while(left>1e-8&&this.phase==='playing'){const h=Math.min(left,1/120);left-=h;this.step(h,input);}}
 step(dt,input){this.time+=dt;this.invulnerable=Math.max(0,this.invulnerable-dt);this.cool=Math.max(0,this.cool-dt);
 if(this.wait>0){this.wait-=dt;if(this.wait<=0){this.wave++;this.setupWave();}return;}
 if(Number.isFinite(input.targetX))this.player.x+=clamp(input.targetX-this.player.x,-480*dt,480*dt);else this.player.x+=(Number(!!input.right)-Number(!!input.left))*260*dt;
 this.player.x=clamp(this.player.x,18,W-18);
 if(input.fire&&this.cool<=0&&this.shots.length<2){this.shots.push({x:this.player.x,y:this.player.y-14});this.cool=.25;}
 const living=this.aliens.filter(a=>a.alive);this.march+=dt;
 const interval=Math.max(.07,.55-(55-living.length)*.008-(this.wave-1)*.035);
 if(this.march>=interval){this.march=0;this.pose=1-this.pose;const edge=living.some(a=>a.x+this.direction*7<18||a.x+this.direction*7>W-18);if(edge)this.direction*=-1;for(const a of living){if(edge)a.y+=14;else a.x+=this.direction*7;for(const c of this.shields)if(c.alive&&Math.abs(c.x-a.x)<14&&Math.abs(c.y-a.y)<12)c.alive=false;}if(living.some(a=>a.y>=this.player.y-17)){this.lives=0;this.phase='over';return;}}
 this.fireClock-=dt;if(this.fireClock<=0&&living.length){const col=Math.floor(this.random()*11),column=living.filter(a=>this.aliens.indexOf(a)%11===col);const a=column.at(-1)||living[Math.floor(this.random()*living.length)];this.bombs.push({x:a.x,y:a.y+12});this.fireClock=Math.max(.22,.95-this.wave*.06)+this.random()*.35;}
 this.ufoClock-=dt;if(!this.ufo&&this.ufoClock<=0){this.ufo={x:-24,y:52};this.ufoClock=16+this.random()*10;}if(this.ufo){this.ufo.x+=65*dt;if(this.ufo.x>W+25)this.ufo=null;}
 this.shots=this.shots.filter(b=>{b.y-=510*dt;if(b.y<0||this.shieldHit(b))return false;if(this.ufo&&Math.abs(b.x-this.ufo.x)<21&&Math.abs(b.y-this.ufo.y)<12){this.score+=UFO_POINTS;this.events.push({type:'score',x:this.ufo.x,y:this.ufo.y,points:UFO_POINTS});this.ufo=null;return false;}const a=living.find(a=>a.alive&&Math.abs(b.x-a.x)<13&&Math.abs(b.y-a.y)<12);if(a){a.alive=false;const points=alienPoints(a.type);this.score+=points;this.events.push({type:'score',x:a.x,y:a.y,points});return false;}return true;});
 let hurt=false;this.bombs=this.bombs.filter(b=>{b.y+=(155+Math.min(this.wave,10)*13)*dt;if(b.y>H||this.shieldHit(b))return false;const shot=this.shots.find(s=>Math.abs(s.x-b.x)<5&&Math.abs(s.y-b.y)<10);if(shot){this.events.push({type:'spark',x:b.x,y:b.y});this.shots.splice(this.shots.indexOf(shot),1);return false;}if(Math.abs(b.x-this.player.x)<15&&Math.abs(b.y-this.player.y)<12){hurt=true;return false;}return true;});if(hurt)this.hit();
 if(this.phase==='playing'&&this.aliens.every(a=>!a.alive)){this.wait=1.4;this.bombs=[];this.shots=[];this.events.push({type:'wave'});}
 }
 drainEvents(){return this.events.splice(0);}
}
