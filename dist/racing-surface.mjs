// SPDX-License-Identifier: GPL-3.0-or-later
import {frames} from './riviera-sprites.mjs';

const {round,floor,max,min}=Math;
const width=400;
const pixel=(r,g,b)=>new Uint32Array(Uint8Array.of(r,g,b,255).buffer)[0];
const ink=pixel(53,42,66),grass=pixel(52,82,56),sage=pixel(110,133,57);
const sand=pixel(255,238,208),white=pixel(255,233,206);
const stripe=[pixel(255,230,200),pixel(255,116,78)];
const pavement=[pixel(99,87,111),pixel(92,82,107)];

export function surface(g,w,h){
  const doc=g.canvas.ownerDocument;
  const canvas=doc?doc.createElement('canvas'):new g.canvas.constructor(w,h);
  canvas.width=w;canvas.height=h;
  return canvas.getContext('2d');
}

// Read the two tiny textures once, off the main canvas. Screen strips
// share one pixel buffer, avoiding hundreds of drawImage calls per frame.
function texture(g,atlas,name){
  const [x,y,w,h]=frames[name];
  const ctx=surface(g,w,h);
  ctx.drawImage(atlas,x,y,w,h,0,0,w,h);
  return {w,h,data:new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer)};
}

export function coastline(g,atlas,height){
  const ctx=surface(g,width,height);
  const buffer=ctx.createImageData(width,height);
  const pixels=new Uint32Array(buffer.data.buffer);
  const wall=texture(g,atlas,'wall'),rail=texture(g,atlas,'rail');
  function band(y,x1,x2,color){
    const row=y*width;
    if(x2>0&&x1<width)pixels.fill(color,row+max(0,x1),row+min(width,x2));
  }
  function column(tex,x,y,h,s){
    if(x<0||x>=width)return;
    const u=floor((s-floor(s))*tex.w),step=tex.h/h;
    for(let i=max(0,h-y);i<h&&y-h+i<height;i++){
      const c=tex.data[u+floor(i*step)*tex.w];
      if(c)pixels[(y-h+i)*width+x]=c;
    }
  }

  return function draw(rows,top){
    pixels.fill(0);
    let lastLeft=0,lastRight=width,lastS=0;
    for(let y=top;y<height;y++){
      const i=3*y,x=rows[i],k=rows[i+1],s=rows[i+2];
      const l=round(x-5.913*k),r=round(x+5.913*k);
      if(l>0){
        const edge=l-round(k*.67);
        band(y,edge-1,l,grass);
        band(y,edge,edge+max(1,round(k*.18)),sage);
        band(y,l-round(k*.29),l,ink);
        const h=max(3,round(.78*k)),span=max(1,lastLeft-l);
        for(let j=0;j<span;j++)column(rail,l+j,y+1,h,(s+(lastS-s)*j/span)/4);
      }
      if(r<width){
        band(y,r,r+round(k*.25),grass);
        const h=max(4,round(1.82*k)),span=max(1,r-lastRight);
        for(let j=0;j<span;j++)column(wall,r-j,y+1,h,(s+(lastS-s)*j/span)/6);
      }
      lastLeft=l;lastRight=r;lastS=s;

      if(x-5.4*k>0||x+5.4*k<width){
        band(y,l,r,sand);
        band(y,round(x-5.751*k),round(x+5.751*k),stripe[floor(s/2)&1]);
      }
      band(y,round(x-5.4*k),round(x+5.4*k),pavement[floor(s/6)&1]);
      if(floor((s+5.15)/5)&1){
        band(y,round(x-1.91*k),round(x-1.69*k),white);
        band(y,round(x+1.69*k),round(x+1.91*k),white);
      }
    }
    // When the car brushes the shoulder the near edge leaves the image
    // through the bottom. Continue the texture to the edge of the glass.
    const k=rows[3*height-2];
    for(let x=lastRight;x<width;x++){
      const d=x-lastRight;
      column(wall,x,height+d,round(k*1.82+d*1.5),lastS/6-d/(3*k));
    }
    ctx.putImageData(buffer,0,0);
    g.drawImage(ctx.canvas,0,0);
  };
}
