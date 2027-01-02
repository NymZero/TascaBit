// SPDX-License-Identifier: GPL-3.0-or-later
// Animated poses in the same 24-pixel grid as the cabinet artwork.
export function motionFrames(factory,{rect,box,slash,tile,sprite,bevel}){
  function miner(back,step){
    const lift=step?0:1;
    // Alternate the leading foot and the opposite glove.
    for(const side of [0,1]){
      const lead=step===side+1,x=side?13:5;
      box(x,17,6,6,'X');rect(x+1,17,4,4,'i');
      box(x-1,lead?19:20,8,4,'X');
      rect(x,lead?20:21,6,2,'n');rect(x+1,lead?20:21,3,1,'o');
      const hand=side?17:1,y=12+(step?(lead?1:-1):0);
      box(hand,y,6,8,'X',2);rect(hand+1,y+1,4,3,back?'j':'t');
      box(hand,y+3,6,5,'X');rect(hand+1,y+4,4,3,'y');rect(hand+1,y+4,3,2,'g');
    }
    box(5,12,14,9,'X');rect(6,13,12,6,'i');
    rect(7,14,10,5,'j');rect(6,18,12,2,'B');rect(10,18,4,2,'g');
    for(const x of [7,15])rect(x,13,2,5,'i');
    if(back){
      sprite([
        '..XXXXXXXXXXXX..',
        '.XnnnnnnnnnnnnX.',
        '.XbbbbbbbbbbbbX.',
        '..XnbbbnnnbbnX..',
        '...XXXXXXXXXX...',
        '..XyoooooooooX..',
        '..XoXXXXgXXXnX..',
        '..XnnbbygybbnX..',
        '..XonnnnnnnnnX..',
        '...XXXXXXXXXX...'
      ],4,8+lift);
    }else{
      sprite([
        '.XXXXXXXXXXXXXXXX.',
        'XnttttttttttttttnX',
        'XnuutXXttttXXtuunX',
        '.XnutXXttttXXtunX.',
        '.XnnuuuuuuuuuunnX.',
        '..XnbnnttttnnbnX..',
        '..XbnbbbbbbbbnbX..',
        '...XbbnnnnnnbbX...',
        '....XXXXXXXXXX....'
      ],3,7+lift);
    }
    sprite([
      '......XXXXXXXX......',
      '....XXggggggyyXX....',
      '...XgwggyygggyyoX...',
      '..XgwgyyoygyoyyooX..',
      '..XggyyooygyoyyooX..',
      '..XyyyyoyygyyyyyyX..',
      '.XggggggggggyyyyyyX.',
      'XyyyyyyooooooooyyyoX',
      '.XXXXXXXXXXXXXXXXXX.'
    ],2,lift);
    if(back){
      rect(4,4+lift,16,2,'b');rect(9,4+lift,6,2,'z');rect(10,4+lift,2,1,'k');
    }else{
      box(8,1+lift,8,7,'X',2);box(9,2+lift,6,5,'z');
      box(10,2+lift,4,4,'q');rect(10,3+lift,4,2,'w');rect(11,2+lift,2,4,'w');
    }
  }
  function robot(back,step){
    for(const x of [2,16]){
      box(x,15,6,9,'X');box(x+1,16,4,7,'s');
      for(let y=16+(back?step:(3-step)%3);y<23;y+=3){
        rect(x+1,y,4,1,'k');rect(x+1,y,1,1,'q');
      }
    }
    bevel(6,12,12,9,['X','g','n','y']);
    rect(8,17,8,2,'X');rect(10,17,4,1,back?'o':'g');
    for(const x of [0,19]){
      const y=step===(x===0?1:2)?13:12;
      box(x,y,5,7,'X');rect(x+1,y+1,3,3,'o');rect(x+1,y+1,2,1,'g');
      rect(x+1,y+4,3,1,'z');rect(x,y+5,5,2,'q');
      rect(x,y+7,2,2,'z');rect(x+3,y+7,2,2,'z');
    }
    const mast=back?16:6;
    rect(mast,1,2,5,'X');rect(mast,2,1,3,'k');box(mast-1,0,4,4,'X');
    rect(mast,1,2,2,'r');rect(mast,1,1,1,'w');
    bevel(2,4,20,12,['X','g','n','y'],3);
    rect(5,5,6,1,'w');rect(4,6,3,1,'g');
    if(back){
      rect(6,7,12,7,'n');
      for(const y of [8,10,12])rect(7,y,10,1,'X');
      rect(4,10,1,2,'r');rect(19,10,1,2,'r');
    }else{
      box(4,7,16,7,'X',2);rect(6,8,12,5,'B');
      rect(6,9,12,3,'i');rect(7,9,10,2,'c');rect(9+step,9,3,1,'w');
    }
  }
  for(let f=0;f<6;f++)tile(120+f,()=>(factory?robot:miner)(f>=3,f%3));

  // Two wing extremes and the intermediate poses. Rotor highlights spin in
  // opposite directions on the twin motors, independently of the hover cycle.
  for(let f=0;f<4;f++)tile(116+f,()=>{
    if(factory){
      rect(4,10,16,4,'X');rect(4,10,16,2,'k');
      bevel(8,8,8,10,['X','q','s','z']);box(9,12,6,6,'X');
      box(10,13,4,4,'r');rect(11,13,2,2,'w');
      for(const x of [0,14]){
        box(x+3,8,4,7,'X');rect(x+4,10,2,4,'k');
        box(x,5,10,7,'X',2);box(x,6,10,4,'v',2);box(x+1,6,8,3,'l');
        rect(x+1,7,8,2,'m');rect(x+2,9,6,1,'v');rect(x+2,10,6,1,'z');
        const phase=x?3-f:f;
        rect(x+1+2*phase,7,2,2,'v');
        rect(x+7-2*phase,6,2,1,'w');
      }
    }else{
      const poses=[
        ['...XXXXX.', '..XvlvvX.', '.XvhhvhX.', '.XhhmhvhX', 'XvmXmmhvX', 'XhX.XmmhX', 'XX...XmmX', '......XmX','.......XX'],
        ['.......XX', '....XXXvv', '..XXvlvhh', '.Xvvhhmhm', '.XhhmXXmm', 'XvhXX..XX', 'XhX......', 'XX.......'],
        ['.....XXXX','..XXXlvvX','.Xvvvvhhv','Xvhhmmhhv','XhmXXhhhv','XmX..Xhhm','XX....Xmm','.......Xm'],
        ['......XXX','....XXvlv','..XXvhhvh','.Xvhhmmhh','XvhXX..Xm','XmX......','XX.......']
      ];
      const wing=poses[f],y=[1,10,5,8][f];
      sprite(wing,0,y);sprite(wing.map(row=>[...row].reverse().join('')),15,y);
      sprite(['X......X','XvXXXXvX','Xhvhhvhm','XmhhhhmX','XggXXggX','XgyXXygX','.XmmmmX.','..XwwX..','..XwXwX.'],8,7);
    }
  });
  if(!factory)return;
  // Six phases of a four-blade exhaust fan inside the existing metal housing.
  for(let f=0;f<6;f++)tile(132+f,()=>{
    for(let y=5;y<19;y++)for(let x=5;x<19;x++){
      const dx=x-11.5,dy=y-11.5,r=Math.hypot(dx,dy);
      if(r>7)continue;
      const a=(Math.atan2(dy,dx)-f*Math.PI/12+r*.08+Math.PI*2)%(Math.PI/2);
      const shade=a<.15?'k':a<.54?'z':a<.9?'s':'X';
      rect(x,y,1,1,r<1?'q':r<2?'s':r<2.8?'X':shade);
    }
  });
}
