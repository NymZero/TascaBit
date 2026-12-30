// SPDX-License-Identifier: GPL-3.0-or-later
import {pixels,round} from '../riviera/pixels.mjs';

// The rear axle, rear screen and roof shift by different amounts in a turn.
// Coordinates are measured outwards from the centre of the respective plane.
export function coupe(turn,brake=false){
  const {image,rect,poly,bevel,line,oval}=pixels(304,156);
  const c=152-round(turn*10),roof=152+round(turn*20),belt=152+round(turn*8);
  const ink='09081c',mid='626199',ice='ececff';
  if(!brake){
    for(const s of [-1,1]){
      const t=s*(roof-c),b=s*(belt-c);
      const face=(color,...v)=>poly(color,...v.map((a,i)=>i%2?a:c+s*a));
      face(ink,-1+t,9,42+t,10,49+t,13,72+b,51,103,59,115,81,114,106,103,136,68,124,-1,125);
      face(mid,-1+t,10,44+t,11,48+t,14,72+b,52,98,58,112,81,111,110,101,132,67,123,-1,123);
    }
  }
  for(const s of (turn<0?[1,-1]:[-1,1])){
    const face=(color,...v)=>poly(color,...v.map((a,i)=>i%2?a:c+s*a));
    const box=(color,x,y,w,h)=>rect(color,c+s*x,y,s*w,h);
    const t=s*(roof-c),b=s*(belt-c);
    const highlights=s<0?['ceeaff','21ffff','388aff','4d5fb6']:['ffecff','ff72ff','db49c9','8a4c9d'];
    const [rim,neon,tint,shade]=highlights;
    if(!brake){
      // Tyres, flared arches and the near side of the door.
      box('030310',0,102,98,43);
      bevel('040415',c+s*99-15,91,30,59,3);
      for(let i=0;i<4;i++){
        box('191831',86+i*7,104,5,45);
        box('323053',86+i*7,111,2,34);
        for(let y=116;y<150;y+=7)box('0c0b21',86+i*7,y,5,2);
      }
      face(ink,89,82,87+b,53,79+t,50,89+t,56,94+t,89,111,124);
      face(shade,109,113,113,88,87+b,56,79+b,51,82+b,94);
      face(tint,113,89,90+b,53,82+b,52,93+b,71,113,104);
      face(neon,109,80,87+b,53,79+b,51,90+b,55);
      // Mirrors and canopy.
      face(ink,70+b,50,76+b,41,84+b,37,89+b,38,90+b,45,87+b,47,78+b,47);
      face(rim,71+b,48,77+b,41,85+b,38,89+b,40,89+b,45,77+b,46);
      face('242042',76+b,45,80+b,40,87+b,40,89+b,44,87+b,46);
      face(tint,87+b,41,89+b,41,89+b,44,88+b,44);
      face('8989bf',-1+t,11,42+t,12,53+t,22,-1+t,22);
      face('b5baff',-1+t,10,44+t,11,46+t,13,-1+t,12);
      face(rim,19+t,10,42+t,10,48+t,13,42+t,12);
      face('b6bef5',31+t,12,48+t,14,73+b,52,86,66,34,64);
      face(shade,44+t,14,48+t,14,74+b,50,83,56,67+b,55);
      face(tint,38+t,11,44+t,12,53+t,21,48+t,21);
      face(neon,40+t,11,47+t,13,70+b,49,66+b,46);
      face(rim,38+t,11,41+t,11,60+b,45,55+b,40);
      // Smoked glass with broken bands of reflected windows.
      face(ice,-1+t,20,45+t,20,65+b,49,-1+b,49);
      face(ink,-2+t,21,45+t,21,63+b,48,-2+b,48);
      face('171641',-1+t,23,43+t,23,49+(t+b)/2,33,-1+(t+b)/2,32);
      face('0b0b23',-1+t,23,30+t,23,41+b,47,-1+b,47);
      for(let y=24;y<45;y++){
        const d=(y-21)/26,centre=round(t+(b-t)*d);
        if((y+1)%7>1){
          box(shade+'a8',centre+21+13*d,y,7,1);
          box(tint,centre+23+14*d,y,3,1);
          box('211841',centre+36+13*d,y,5,1);
          box(neon,centre+37+14*d,y,2,1);
        }
        if(y%8<3)box(tint+'8d',centre+12+5*d,y,2,1);
      }
      face('938ec1',-1+b,49,59+b,49,87,68,-1,71);
      face('bbbaf1',-1+b,49,62+b,49,80,61,-1,54);
      face('d4d7ff',-1+b,49,57+b,49,61+b,51,-1,50);
      face(ice,40+b,49,50+b,49,61,62,47,62);
      face(rim,50+b,51,62+b,50,82,65,57,63);
      face(neon,65+b,48,98,57,114,80,102,76,86,67);
      face(tint,72+b,52,98,58,112,77,105,73);
      face(rim,67+b,51,87,56,101,64,78,59);
      face('d0cdff',55+b,49,66+b,49,96,68,76,72);
      face(tint,73,55,96,63,105,76,92,68);
      // Slim upper lip and rear body panels.
      face(ice,-3,60,62,60,74,68,-1,68);
      face('0d0925',-1,62,62,62,69,69,-1,69);
      face('39355c',-1,63,61,63,65,66,-1,66);
      face('9e9aca',-1,66,63,66,68,71,-1,72);
      face('555384',-1,72,93,69,109,87,99,128,73,116,-1,115);
      face('7776ac',-1,74,94,71,104,88,76,112,-1,108);
      face('c7c7fb',-1,88,97,86,87,101,-1,102);
      face(ice,-1,90,91,88,77,95,12,94);
      face('444475',-1,102,76,101,93,131,69,118,-1,119);
      face('302d57',-1,106,77,104,98,133,67,124,-1,118);
      face(ink,-1,108,32,108,39,117,72,117,96,137,91,143,-1,142);
      face('28263e',-1,109,32,109,40,120,72,120,84,133,66,122,40,122,35,127,-1,127);
      face('706498',-1,124,33,124,38,120,72,120,80,126,69,122,40,122,34,127,-1,127);
      // Angular fenders lit by blue and pink rails on opposite sides.
      face('9793cb',88,68,98,64,113,80,112,105,99,138,88,137,72,114);
      face(shade,99,65,113,80,110,109,99,136,91,116);
      face('4b4575',102,87,111,84,109,111,99,132);
      face('b3b0eb',77,95,101,91,97,127,81,110);
      face('706899',76,101,92,96,96,124,83,111);
      face(rim,108,74,114,81,113,85,101,89,112,83);
      face(neon,111,75,114,80,113,105,111,103);
      face('e7dbff',0,100,77,99,87,97,78,101,0,101);
      // Recessed taillights and twin chrome exhaust surrounds.
      face('180b29',25,73,93,73,102,87,85,95,26,92,31,86,32,82);
      face('310f30',32,75,91,75,98,86,82,93,31,91,36,82);
      face('706497',-1,75,34,75,26,89,-1,89);
      face('afa9e4',-1,81,31,81,25,90,-1,90);
      face('ece0ff',-1,89,25,89,26,91,-1,91);
      const pipe=c+s*60;
      bevel('857593',pipe-12,129,24,12,3);
      bevel('fff2ea',pipe-11,130,22,10,3);
      bevel('120e21',pipe-10,131,20,8,2);
      rect('423653',pipe-8,132,16,2);
      rect('473547',pipe-6,139,14);
    }
    for(let i=6;i>=1;i--){
      box(brake?'ff00303b':'ff003019',37-i,78-i,52+i*2,12+i*2);
      oval('ff173826',c+s*85,83,7+i,5+i);
    }
    for(const [color,inset] of [[brake?'ff8691':'ff1934',0],[brake?'ffffed':'fff696',1]]){
      const f=inset;
      face(color,34+f,83-f,38+f,80+f,78,80+f,84,77+f,92-f,77+f,88-f,81-f,80,84-f);
      face(color,31+f,90-f,34+f,87+f,78,87+f,84-f,93-f,79,93-f,76,90-f);
    }
  }
  if(!brake){
    rect('0d0925',c-30,62,60,4);
    rect('39355c',c-30,63,60,3);
    bevel('110e21',c-27,106,54,19);
    rect('c498ad',c-24,108,48,15);
    rect('e9d8e6',c-23,109,46,13);
    rect('fff2fa',c-23,109,46,1);
    line('9a8baf',c-31,125,c+31,125);
  }else{
    rect('ff173a',belt-19,45,38,2);
    rect('ffe5cb',belt-17,45,34,1);
  }
  return image;
}
