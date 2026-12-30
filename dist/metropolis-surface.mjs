// SPDX-License-Identifier: GPL-3.0-or-later
import {surface} from './racing-surface.mjs';

const {floor,round,max,min,abs}=Math;
const width=400;
const pixel=(r,g,b)=>new Uint32Array(Uint8Array.of(r,g,b,255).buffer)[0];
const violet=pixel(74,77,164),white=pixel(237,219,255),blue=pixel(160,194,255);
const edge=pixel(12,9,38),shine=pixel(12,188,253),lit=pixel(169,255,255);
const rail=[pixel(149,181,255),pixel(76,84,181),pixel(42,38,95),pixel(27,26,75),
  pixel(24,18,65),pixel(29,20,71),pixel(48,42,95),pixel(23,21,61),pixel(8,12,39),pixel(77,89,158)];

// A small, repeatable field of broken light. All colour mixing and noise
// generation happen once, independent of the simulation and its traffic seed.
function asphalt(){
  let state=932;
  const noise=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const bytes=new Uint8ClampedArray(512*128*4);
  const lights=[[36,11,22,44,114],[62,10,86,8,134],[85,18,0,133,229],
    [105,16,232,10,127],[125,20,255,156,62],[146,18,0,202,255],
    [196,14,6,158,255],[225,27,118,20,195]];
  for(let y=0;y<128;y++){
    const jitter=noise()*6-3;
    let glint=0;
    for(let i=0;i<512;i++){
      const n=(noise()+noise()-1)*12;
      let r=21+n,g=24+n,b=63+2*n;
      const x=abs(i-256+jitter+noise()*4);
      if(i%3===0)glint=.22+noise()**2*1.15;
      for(const [center,w,red,green,blue] of lights){
        const d=abs(x-center)/w;
        if(d>1)continue;
        const f=(1-d)**2*(glint+.22);
        r+=red*f;g+=green*f;b+=blue*f;
      }
      const j=4*(y*512+i);
      bytes[j]=r;bytes[j+1]=g;bytes[j+2]=b;bytes[j+3]=255;
    }
  }
  return new Uint32Array(bytes.buffer);
}
let texture;
export function nightRoad(g,atlas,height){
  texture??=asphalt();
  const ctx=surface(g,width,height),buffer=ctx.createImageData(width,height);
  const pixels=new Uint32Array(buffer.data.buffer);
  function band(y,x1,x2,color){
    const row=y*width;
    if(x2>0&&x1<width)pixels.fill(color,row+max(0,x1),row+min(width,x2));
  }
  function guard(x,y,k,s){
    if(x<0||x>=width)return;
    const h=max(3,round(k*.96));
    const u=abs(s/2.5-round(s/2.5));
    const glow=u<.098;
    for(let i=max(0,h-y);i<h&&y-h+i<height;i++){
      const t=floor(i*10/h);
      let c=rail[t];
      if(t>2&&t<7){
        if(glow)c=(t===4||t===5)&&u<.063?lit:shine;
        else if(u<.16)c=violet;
      }
      pixels[(y-h+i)*width+x]=c;
    }
  }
  return function draw(rows,top,p){
    pixels.fill(0);
    let lastL=0,lastR=width,lastS=0;
    for(let y=top;y<height;y++){
      const j=y*3,x=rows[j],k=rows[j+1],s=rows[j+2];
      const l=round(x-5.91*k),r=round(x+5.91*k);
      const left=max(0,l),right=min(width,r);
      if(l>0){
        const span=max(1,lastL-l);
        for(let i=0;i<span;i++)guard(l+i,y+1,k,s+(lastS-s)*i/span);
      }
      if(r<width){
        const span=max(1,r-lastR);
        for(let i=0;i<span;i++)guard(r-i,y+1,k,s+(lastS-s)*i/span);
      }
      lastL=l;lastR=r;lastS=s;
      // Light from the skyline is almost vertical. Let it converge gently
      // towards the vanishing point while the wet grain scrolls past.
      const scale=max(.04,1.35-12/(k+9));
      const v=(floor(y*.75-p*1.3)&127)*512;
      const centre=200+(x-200)*min(1,20/k);
      let u=256+(left-centre)/scale;
      for(let i=left;i<right;i++,u+=1/scale)
        pixels[y*width+i]=texture[v+(floor(u)&511)];
      if(l>0||r<width){
        for(const side of [-1,1]){
          const a=round(x+side*5.4*k),b=round(x+side*5.56*k),c=round(x+side*5.91*k);
          band(y,min(a,b),max(a,b),blue);
          band(y,min(b,c),max(b,c),edge);
        }
      }
      if(floor((s+5.15)/5)&1){
        band(y,round(x-1.91*k),round(x-1.69*k),white);
        band(y,round(x+1.69*k),round(x+1.91*k),white);
      }
    }
    const k=rows[3*height-2];
    for(let x=0;x<lastL;x++)guard(x,height+lastL-x,k,lastS-(lastL-x)/(3*k));
    for(let x=lastR;x<width;x++)guard(x,height+x-lastR,k,lastS-(x-lastR)/(3*k));
    ctx.putImageData(buffer,0,0);
    g.drawImage(ctx.canvas,0,0);
  };
}
