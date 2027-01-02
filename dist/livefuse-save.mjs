// SPDX-License-Identifier: GPL-3.0-or-later
import {W,H,directions,LiveFuse} from './livefuse-engine.mjs';
const number=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const places=(list,limit,check)=>Array.isArray(list)&&list.length<=limit
  &&list.every(check)&&new Set(list.map(e=>e.place)).size===list.length;
export function validLiveFuse(s){
  if(!number(s.level,1,100000)||!number(s.ticks,0,1e7)||!number(s.clock,1,60*300)||
    !number(s.lives,1,3)||!number(s.radius,2,5)||!number(s.capacity,2,4)||
    !number(s.streak,0,180)||!number(s.combo,1,5)||!number(s.gems,0,5)||
    !Array.isArray(s.tiles)||s.tiles.length!==W*H||!Array.isArray(s.track))return false;
  const legacy=s.progress===undefined||s.progress===-1;
  const base=new LiveFuse(s.level,legacy);
  if(!legacy&&!number(s.progress,0,base.mission?.target??0))return false;
  if(s.home!==base.home||base.track.length!==s.track.length||
     !base.track.every((n,i)=>n===s.track[i])||!(s.cart===-1||base.track.includes(s.cart))||
     !number(s.cartFuse,0,240)||(s.cart===-1&&s.cartFuse))return false;
  const changes={'#':'#','.':'.',r:'rh.',c:'cafx.',f:'f.',g:'g.',o:'o.'};
  if(!s.tiles.every((c,i)=>typeof c==='string'&&c.length===1&&changes[base.tiles[i]].includes(c))||
      s.tiles.filter(c=>c==='g').length+s.gems!==5)return false;
  const floor=u=>u&&number(u.place,0,W*H-1)&&'.gfax'.includes(s.tiles[u.place]);
  const actor=u=>floor(u)&&directions.includes(u.dir)&&number(u.shield,0,150)&&number(u.wait,0,90);
  if(!actor(s.player)||s.player.kind!=='hero'||s.player.wait>9||s.player.hp!==1||
     !places(s.enemies,6,e=>actor(e)&&number(e.motion,0,10)&&['b','m','boss'].includes(e.kind)&&number(e.hp,1,e.kind==='boss'?3:1))||
     !places(s.bombs,s.capacity,b=>floor(b)&&number(b.fuse,1,115)&&number(b.radius,2,s.radius))||
     !places(s.flames,W*H,f=>floor(f)&&number(f.ttl,1,23)))return false;
  if(s.enemies.some(e=>e.charge!==undefined&&
    (e.kind!=='boss'||base.guardian!=='rush'||!number(e.charge,1,3)||e.wait>42)))return false;
  const bosses=s.enemies.filter(e=>e.kind==='boss').length;
  return bosses<=(s.level%4===0?1:0)&&(s.phase==='won')===(s.gems===5&&!bosses);
}
