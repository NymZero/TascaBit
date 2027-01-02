// SPDX-License-Identifier: GPL-3.0-or-later
import {arenas} from './livefuse-arenas.mjs';
// One simulation for both cabinets. Cell indices and integer ticks are the
// only units used by the rules. Rendering and controls never change a level.
export const W=11, H=15, HZ=60, directions=[1,W,-1,-W];
const size=W*H;
// Lowercase c is a crate. C adds a second blocked route after the first
// guardian. Both become ordinary tiles on creation, before play or saving.
const layouts=[
  [
    '###########',
    '#...#..gC.#',
    '#.b.##.Cb.#',
    '##.##...#.#',
    '#.f..#c##.#',
    '#.#.r#..g.#',
    '###....#..#',
    '#...s.....#',
    '#.c.#...r.#',
    '#..g#..g..#',
    '#.#...r.#.#',
    '#.##c....o#',
    '#c.m..##..#',
    '#gc.#..c..#',
    '###########'
  ],[
    '###########',
    '#g.#..c..g#',
    '#.c..##b..#',
    '#c##..r.#.#',
    '#.b..#..#.#',
    '##.o.#.g..#',
    '#..#..c##.#',
    '#...s.....#',
    '#.#...#.#.#',
    '#g..#r..c.#',
    '##c.###..m#',
    '#..f..#.oC#',
    '#.##r...#.#',
    '#....c#C.g#',
    '###########'
  ],[
    '###########',
    '#..c...#g.#',
    '#g.#b#....#',
    '#c##.###c.#',
    '#..o..g...#',
    '#.#c#.##..#',
    '#b..#...#.#',
    '#...s.....#',
    '#.##..#.#.#',
    '#..r..#.c.#',
    '#g..#...m.#',
    '##c.##r##C#',
    '#..f..o...#',
    '#.##...c.g#',
    '###########'
  ]
];

// The nine plans and four rail orientations coincide again after 36 levels.
// An older checkpoint uses its original three plans until the next level.
const plans=layouts.concat(arenas);
export function layout(level,legacy=false){
  const n=(level-1)%12;
  const pool=legacy?layouts:plans;
  const rows=pool[(level-1)%pool.length].map(row=>row.replaceAll('C',level>4?'c':'.'));
  if(n%6>=3)rows.reverse();
  if(n>=6)return rows.map(row=>[...row].reverse().join(''));
  return rows;
}
export function rail(level){
  const path=[];
  const dx=(level-1)%12>=6?-1:1;
  for(let i=-4;i<=4;i++)path.push(7*W+5+i*dx);
  const dy=(level-1)%6>=3?W:-W;
  for(let i=0;i<5;i++)path.push(path.at(-1)+dy);
  return path;
}
const distance=(a,b)=>Math.abs(a%W-b%W)+Math.abs(Math.floor(a/W)-Math.floor(b/W));
const actor=(place,kind,hp=1)=>({place,kind,hp,wait:0,dir:1,shield:0});
const blocked=cell=>'#croh'.includes(cell);
const at=(items,place)=>items.find(item=>item.place===place);
export const stride=9,enemyStride=10;

// The engine reserves the destination on the first tick of a step. Test
// contact at the moving centres instead, including head-on crossings.
function touching(p,e){
  const a=p.wait/stride,b=e.motion/enemyStride;
  const dx=p.place%W-e.place%W-(p.dir%W)*a+(e.dir%W)*b;
  const dy=Math.floor(p.place/W)-Math.floor(e.place/W)-Math.trunc(p.dir/W)*a+Math.trunc(e.dir/W)*b;
  return dx*dx+dy*dy<=.6*.6;
}

// One distance field for all pursuers ready on this tick. Temporary
// obstacles change with each explosion, so no path is stored in a save.
function routes(game,target=game.player.place){
  const cost=new Int16Array(size).fill(size);
  const queue=[target];
  cost[target]=0;
  for(const p of queue)for(const d of directions){
    const n=p+d;
    if(cost[n]!==size||!game.free(n)||at(game.flames,n))continue;
    cost[n]=cost[p]+1;
    queue.push(n);
  }
  return cost;
}

// Side goals rotate independently of the maps. A guardian is already a
// second objective, so those rounds and the tutorial have no side goal.
function challenge(level){
  if(level===1||level%4===0)return null;
  const tier=Math.min(3,Math.floor((level-1)/12));
  const index=(level-2-Math.floor(level/4))%5;
  const [kind,start,limit]=[
    ['cart',1,3],['crates',2,4],['chain',1,2],['combo',3,5],['hunters',1,3]
  ][index];
  const target=Math.min(start+tier,limit);
  return {kind,target,points:500+tier*250};
}

export class LiveFuse {
  constructor(level=1,legacy=false){
    this.level=level-1;
    this.lives=3;
    this.score=0;
    this.radius=2;
    this.capacity=2;
    this.events=[];
    this.nextLevel(legacy);
  }
  get mission(){return this.progress<0?null:challenge(this.level)}
  get guardian(){
    if(this.level%4)return null;
    if(this.progress<0)return 'hunter';
    // Rotate roles on a return to the same arena.
    return ['hunter','ambush','rush'][(this.level/4-1+Math.floor((this.level-1)/36))%3];
  }
  get bonusWon(){
    const goal=this.mission;
    return this.phase==='won'&&goal&&this.progress===goal.target?goal.points:0;
  }
  advance(kind,value){
    const goal=this.mission;
    if(goal?.kind!==kind)return;
    this.progress=Math.min(goal.target,kind==='combo'?Math.max(this.progress,value):this.progress+1);
  }
  nextLevel(legacy=false){
    // Both the Continue button and a restored victory cross this boundary.
    if(this.phase==='won'&&this.level%4===0)this.lives=Math.min(3,this.lives+1);
    this.level++;
    this.phase='playing';
    this.ticks=0;
    this.clock=(Math.max(75,118-this.level*3)+(this.level%4===0?30:0))*HZ;
    this.gems=0;
    this.progress=legacy?-1:0;
    this.combo=1;
    this.streak=0;
    this.bombs=[];
    this.flames=[];
    this.enemies=[];
    this.cart=rail(this.level)[5];
    this.cartFuse=0;
    this.track=rail(this.level);
    this.tiles=layout(this.level,legacy).join('').split('').map((ch,i)=>{
      if(ch==='s')this.player=actor(i,'hero');
      if(ch==='b'||ch==='m'){
        // Leave the first approach to the cart open for practice.
        if(this.level===1&&ch==='b'&&this.enemies.length)return '.';
        const boss=ch==='m'&&this.level%4===0;
        const enemy=actor(i,boss?'boss':ch,boss?3:1);
        enemy.motion=0;
        enemy.wait=60+i%30;
        this.enemies.push(enemy);
      }
      return 'sbm'.includes(ch)?'.':ch;
    });
    this.player.dir=this.track[1]-this.track[0];
    this.home=this.player.place;
    this.player.shield=100;
    // Increase the population after each guardian, never on a boss level.
    const extra=Math.min(3,Math.floor((this.level-1)/4));
    if(extra){
      const cost=routes(this);
      const sites=this.tiles.flatMap((c,i)=>c==='.'&&!this.track.includes(i)&&cost[i]<size&&
        distance(i,this.home)>6&&!at(this.enemies,i)?[i]:[]);
      for(let i=0;i<extra;i++){
        const place=sites.splice((this.level+i*5)%sites.length,1)[0];
        if(place!==undefined)this.enemies.push({...actor(place,i%2?'b':'m'),wait:80,motion:0});
      }
    }
    // On later circuits move the three exposed treasures within the same
    // accessible region. Keep sealed rooms, rails and the start untouched.
    if(!legacy&&this.level>36){
      const cost=routes(this);
      const open=this.tiles.flatMap((c,i)=>cost[i]<size&&c==='g'?[i]:[]);
      const sites=this.tiles.flatMap((c,i)=>cost[i]<size&&c==='.'&&!this.track.includes(i)&&
        !at(this.enemies,i)&&distance(i,this.home)>3?[i]:[]);
      for(const i of open){
        if(!sites.length)break;
        const index=(Math.floor((this.level-1)/36)*7+i)%sites.length;
        this.tiles[sites.splice(index,1)[0]]='g';
        this.tiles[i]='.';
      }
    }
  }
  free(place){
    return place>=0&&place<size&&!blocked(this.tiles[place])&&!at(this.bombs,place)&&this.cart!==place;
  }
  plant(){
    const place=this.player.place;
    if(this.phase!=='playing'||this.bombs.length>=this.capacity||!this.free(place)||at(this.flames,place))return false;
    this.bombs.push({place,fuse:115,radius:this.radius});
    this.events.push('fuse');
    return true;
  }
  push(dir){
    const target=this.cart+dir;
    const k=this.track.indexOf(this.cart);
    if(!this.track.includes(target)||Math.abs(this.track.indexOf(target)-k)!==1||
       !this.free(target)||at(this.enemies,target))return false;
    this.cart=target;
    this.advance('cart');
    // The first shove arms the cart. Further shoves steer it around the bend.
    if(!this.cartFuse){
      this.cartFuse=4*HZ;
      this.events.push('armed');
    }
    this.events.push('cart');
    return true;
  }
  move(dir){
    const p=this.player;
    if(p.wait||!directions.includes(dir))return;
    p.dir=dir;
    const dest=p.place+dir;
    if(dest===this.cart&&!this.push(dir))return;
    if(!this.free(dest))return;
    p.place=dest;
    p.wait=stride;
    const loot=this.tiles[dest];
    if(!'gfax'.includes(loot)){
      this.events.push('step');
      return;
    }
    this.tiles[dest]='.';
    if(loot==='g')this.gems++;
    if(loot==='f')this.radius=Math.min(5,this.radius+1);
    if(loot==='a')this.capacity=Math.min(4,this.capacity+1);
    if(loot==='x')this.clock+=8*HZ;
    this.reward(loot==='g'?200:75);
    this.events.push('bonus');
    if(loot==='g')this.events.push('gem');
  }
  reward(amount){
    this.combo=this.streak?Math.min(5,this.combo+1):1;
    this.streak=180;
    this.advance('combo',this.combo);
    this.score+=amount*this.combo;
  }
  blast(origins){
    // Consume every triggered source once before extending any of its rays.
    // Remember barriers for the entire tick so two simultaneous waves cannot
    // tunnel through an obstacle that the first wave just opened.
    const initial=origins.length;
    const barriers=new Set(), hot=new Set(this.flames.map(f=>f.place));
    const ignite=place=>{
      if(hot.has(place))return;
      hot.add(place);
      this.flames.push({place,ttl:23});
      const bomb=at(this.bombs,place);
      if(bomb){
        this.bombs.splice(this.bombs.indexOf(bomb),1);
        origins.push({place,radius:bomb.radius});
      }
      if(place===this.cart){
        this.cart=-1;
        this.cartFuse=0;
        origins.push({place,radius:5});
      }
      if(this.tiles[place]==='o'){
        this.tiles[place]='.';
        origins.push({place,radius:4});
        this.reward(50);
      }
    };
    for(const {place,radius} of origins){
      ignite(place);
      for(const d of directions){
        for(let i=1;i<=radius;i++){
          const cell=place+i*d,material=this.tiles[cell];
          if(!material||material==='#'||barriers.has(cell))break;
          if('crh'.includes(material)){
            barriers.add(cell);
            if(material==='c')this.advance('crates');
            this.tiles[cell]=material==='r'?'h':material==='h'?'.':['a','x','f'][cell%3];
            this.reward(20);
            break;
          }
          ignite(cell);
        }
      }
    }
    this.events.push('blast');
    if(origins.length>1)this.events.push('chain');
    // Simultaneous independent fuses do not earn a chain objective.
    if(origins.length>initial)this.advance('chain');
    if(barriers.size)this.events.push('debris');
  }
  enemyStep(e,cost){
    if(e.motion)e.motion--;
    if(e.wait>0){e.wait--;return}
    const shelter=this.player.shield>0&&distance(this.player.place,this.home)<=2;
    const clearance=Math.min(3,distance(e.place,this.home)+1);
    const opts=directions.filter(d=>{
      const target=e.place+d;
      if(shelter&&distance(target,this.home)<clearance)return false;
      return this.free(target)&&!at(this.enemies,target)&&!at(this.flames,target);
    });
    const role=e.kind==='boss'?this.guardian:null;
    const player=this.player;
    if(role==='rush'){
      // Commit to one lane. A fresh obstacle or spawn protection can
      // interrupt a charge, but dodging cannot make it turn mid-run.
      if(e.charge){
        if(!shelter&&opts.includes(e.dir)){
          e.place+=e.dir;
          e.motion=enemyStride;
          if(--e.charge){e.wait=enemyStride-1;return}
        }
        delete e.charge;
        e.wait=45;
        return;
      }
      const gap=distance(e.place,player.place);
      const dir=(player.place-e.place)/gap;
      if(!shelter&&gap>=2&&gap<=4&&opts.includes(dir)&&cost[e.place]===gap){
        e.dir=dir;
        e.charge=Math.min(gap,3);
        e.wait=42;
        return;
      }
    }
    if(role==='ambush'&&!shelter&&player.wait&&cost[e.place]>2&&cost[e.place]<size){
      // Aim ahead only along an open corridor, never beyond a wall.
      let lead=player.place;
      for(let i=0;i<2;i++){
        const next=lead+player.dir;
        if(!this.free(next)||at(this.flames,next))break;
        lead=next;
      }
      if(lead!==player.place)cost=routes(this,lead);
    }
    const pressure=Math.min(12,this.level-1);
    // Fliers only break patrol at close range. Ground enemies can follow
    // around corners, while a guardian can track across the whole arena.
    const range=e.kind==='b'?3:e.kind==='boss'?size-1:5+Math.floor(pressure/4);
    if(opts.length){
      const pursue=!shelter&&cost[e.place]<=range;
      const best=pursue&&opts.find(d=>cost[e.place+d]<cost[e.place]);
      if(!best&&opts.length>1){
        const back=opts.indexOf(-e.dir);
        if(back>=0)opts.splice(back,1);
      }
      e.dir=best||opts[(this.ticks+e.place)%opts.length];
      e.place+=e.dir;
      e.motion=enemyStride;
    }
    e.wait=(e.kind==='b'?36:e.kind==='boss'?24+e.hp*3:42)-pressure;
  }
  hurt(){
    this.lives--;
    this.events.push('damage');
    if(!this.lives){this.phase='over';return}
    this.player.place=this.home;
    this.player.shield=150;
    // A hit in the last seconds must not immediately cost a second life.
    this.clock=Math.max(this.clock,8*HZ);
    this.player.wait=0;
    this.combo=1;
    this.streak=0;
  }
  step(dir=0){
    if(this.phase!=='playing')return;
    this.ticks++;
    if(--this.clock<=0){this.hurt();this.clock=45*HZ;return}
    if(this.streak&&!--this.streak)this.combo=1;
    const p=this.player;
    if(p.wait)p.wait--;
    if(p.shield)p.shield--;
    this.move(dir);
    this.flames=this.flames.filter(f=>--f.ttl>0);
    const sources=this.bombs.filter(b=>--b.fuse<=0);
    this.bombs=this.bombs.filter(b=>b.fuse>0);
    if(this.cartFuse&&(--this.cartFuse===0||at(this.flames,this.cart))){
      sources.push({place:this.cart,radius:5});
      this.cart=-1;
      this.cartFuse=0;
    }
    if(sources.length)this.blast(sources);
    for(const e of this.enemies){
      if(e.shield)e.shield--;
      if(!e.shield&&at(this.flames,e.place)){
        e.hp--;
        if(!e.hp)this.advance('hunters');
        e.shield=55;
        this.reward(e.hp?150:e.kind==='boss'?1200:300);
        this.events.push(e.kind==='boss'?(e.hp?'armor':'break'):'hit');
      }
    }
    this.enemies=this.enemies.filter(e=>e.hp);
    const cost=this.enemies.some(e=>!e.wait)?routes(this):null;
    for(const e of this.enemies)this.enemyStep(e,cost);
    const inFire=p.wait<=stride/2&&at(this.flames,p.place);
    if(!p.shield&&(inFire||this.enemies.some(e=>touching(p,e))))this.hurt();
    if(this.lives&&this.gems===5&&!this.enemies.some(e=>e.kind==='boss')){
      this.phase='won';
      this.score+=Math.ceil(this.clock/HZ)*10+this.bonusWon;
      this.events.push('win');
    }
  }
}
