// SPDX-License-Identifier: GPL-3.0-or-later
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
export const {createCanvas,GlobalFonts,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');
GlobalFonts.registerFromPath(fileURLToPath(new URL('../../dist/assets/bubble/pocket-bits.ttf',import.meta.url)),'Bits');
export const round=Math.round;
export function seed(n){
  return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
}
// All primitive edges land on whole pixels, including angled bodywork.
export function pixels(w,h){
  const image=createCanvas(w,h),g=image.getContext('2d');
  g.imageSmoothingEnabled=false;
  const rect=(c,x,y,a=1,b=1)=>{
    g.fillStyle='#'+c;
    g.fillRect(round(x),round(y),round(a),round(b));
  };
  function poly(c,...v){
    const xs=[],ys=[];
    for(let i=0;i<v.length;i+=2){xs.push(v[i]);ys.push(v[i+1]);}
    const bottom=Math.min(h,round(Math.max(...ys)));
    for(let y=Math.max(0,round(Math.min(...ys)));y<bottom;y++){
      const scan=y+.5,cuts=[];
      for(let i=0,j=ys.length-1;i<ys.length;j=i++){
        if((ys[i]>scan)!==(ys[j]>scan))
          cuts.push(xs[i]+(xs[j]-xs[i])*(scan-ys[i])/(ys[j]-ys[i]));
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length;i+=2)
        rect(c,round(cuts[i]),y,round(cuts[i+1])-round(cuts[i]));
    }
  }
  function line(c,x,y,u,v,t=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))),d=Math.floor(t/2);
    for(let i=0;i<=n;i++)rect(c,x+(u-x)*i/n-d,y+(v-y)*i/n-d,t,t);
  }
  function oval(c,x,y,a,b=a){
    for(let i=-Math.floor(b);i<=b;i++){
      const d=Math.round(a*Math.sqrt(1-(i/b)**2));
      rect(c,x-d,y+i,2*d+1);
    }
  }
  function bevel(c,x,y,a,b,r=2){
    poly(c,x+r,y,x+a-r,y,x+a,y+r,x+a,y+b-r,x+a-r,y+b,x+r,y+b,x,y+b-r,x,y+r);
  }
  function text(c,s,x,y,size,align='center'){
    g.font=size+'px Bits';g.fillStyle='#'+c;g.textAlign=align;
    g.textBaseline='alphabetic';g.fillText(s,round(x),round(y+size*.7));
  }
  return {image,g,rect,poly,line,oval,bevel,text};
}
