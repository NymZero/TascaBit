// SPDX-License-Identifier: GPL-3.0-or-later
// Build from the exposed edge upwards. A row is indexed in the same
// staggered 10/9-column coordinates as the physics grid.
function outline(level,rows,random,special){
  if(special){
    // New masks, same colour balancing and guaranteed opening shot.
    const flip=random()<.5;
    return special.rows.slice(0,rows).map(line=>{
      const row=Array.from(line,ch=>ch==='.'?false:ch);
      return flip?row.reverse():row;
    });
  }
  const mask=Array.from({length:rows},(_,r)=>Array(10-r%2).fill(true));
  if(level<5)return mask;

  const cut=(r,start,length)=>{
    mask[r].fill(false,start,start+length);
  };
  if(level<11){
    // A shallow notch leaves two easy approaches to the lower edge.
    const gap=2+Math.floor(random()*5);
    cut(rows-1,gap,1+Math.floor(random()*2));
    if(level>=7)cut(rows-2,gap,1);
  }else{
    // A side cluster hangs from a narrow neck. Leave a channel beside
    // it that a bank shot can open further by cutting the support.
    const wing=3+Math.floor(random()*2);
    const depth=2+(level>=16&&random()<.5?1:0);
    const neck=rows-depth-1;
    const support=level<16?2:1;
    const start=Math.floor(random()*(wing-support+1));
    cut(neck,0,wing+1);
    mask[neck].fill(true,start,start+support);
    for(let r=neck+1;r<rows;r++)cut(r,wing,1);
    if(level>=21){
      // A second approach along the opposite wall, with a varying lip.
      const reach=2+Math.floor(random()*(level>=31?3:2));
      for(let r=rows-reach;r<rows;r++)cut(r,mask[r].length-1,1);
      if(level>=26&&random()<.5)cut(rows-1,mask.at(-1).length-2,1);
    }
  }
  if(random()<.5)for(const row of mask)row.reverse();
  return mask;
}

// Keep track of groups, not just horizontal runs. Two equal colours on
// opposite sides of a new cell must not join into an oversized cluster.
export function bubbleLayout(level,rows,{colors,cap,join,special},random){
  const mask=outline(level,rows,random,special);
  const bottom=mask.at(-1);
  const pairs=bottom.flatMap((open,i)=>open&&bottom[i+1]?[i]:[]);
  const pick=items=>items[Math.floor(random()*items.length)];
  const opening=pick(pairs);
  const palette=Array.from({length:colors},(_,i)=>i);
  const count=palette.map(()=>0);
  const cells=mask.map(()=>[]);
  let below=[],first;
  for(let r=rows-1;r>=0;r--){
    const line=[];
    for(let c=0;c<mask[r].length;c++){
      if(!mask[r][c])continue;
      const adjacent=[...new Set([line[c-1],below[c],below[c+(r%2?1:-1)]].filter(Boolean))];
      const fresh=palette.filter(i=>!adjacent.some(g=>g.color===i));
      const reserve=r===rows-1&&c===opening?1:0;
      const extend=adjacent.filter(g=>g.size+reserve<cap&&!adjacent.some(h=>g!==h&&g.color===h.color));
      let group;
      if(r===rows-1&&c===opening+1){
        // The first ball always has a reachable pair, even on a compact field.
        group=line[c-1];
        first=group.color;
      }else if(extend.length&&random()<join)group=pick(extend);
      else if(fresh.length){
        const least=Math.min(...fresh.map(i=>count[i]));
        group={color:pick(fresh.filter(i=>count[i]===least)),size:0};
      }else{
        // Three different neighbours can exhaust the beginner palette.
        group=adjacent.reduce((a,b)=>a.size<=b.size?a:b);
      }
      line[c]=group;
      group.size++;
      count[group.color]++;
      const cell={r,c,color:group.color};
      if(mask[r][c]==='@')cell.shield=true;
      cells[r].push(cell);
    }
    below=line;
  }
  return {cells:cells.flat(),first};
}
