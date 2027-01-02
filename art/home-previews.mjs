// SPDX-License-Identifier: GPL-3.0-or-later
// Run from the project root after regenerating the game artwork.
// Illustrate the four phone layouts without reading browser or player data.
import {readFileSync, writeFileSync} from 'node:fs';
import {createCanvas, loadImage} from './riviera/pixels.mjs';
import {themes} from '../dist/livefuse-choice.mjs';

const home=readFileSync('dist/index.html','utf8');
const css=readFileSync('dist/arcade.css','utf8');
const cards=[...home.matchAll(/<a [^>]*data-game="([\w-]+)"[^>]*>(.*?)<\/a>/gs)].map(([,id,body])=>{
  const label=key=>body.split('class="'+key+'">')[1].split('<')[0];
  return {id,name:label('name'),number:label('number'),description:label('description')};
});
const count=String(cards.length).padStart(2,'0')+' GIOCHI';
async function artwork(card,selector='.'+card.id){
  const rule=css.split('\n').find(line=>line.startsWith(selector+' ')&&line.includes('--art:'));
  if(!rule)throw Error('Missing cover for '+selector);
  const asset=key=>loadImage('dist/'+rule.split('--'+key+':')[1].split('"')[1]);
  return {...card,art:await asset('art'),icon:await asset('icon'),tint:rule.match(/--tint:\s*(#\w+)/)[1]};
}
const games=await Promise.all(cards.slice(0,5).map(card=>artwork(card)));
const last=await artwork(cards.find(c=>c.id==='livefuse'),'[data-livefuse=factory] .livefuse');
last.description=themes.find(t=>t.id==='factory').name;
const joystick=await loadImage('dist/assets/icons/joystick-48.png');
const cup=await loadImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="32" viewBox="0 0 11 8" fill="#a46120">'+
  home.split('id="cup" viewBox="0 0 11 8">')[1].split('</symbol>')[0].replace('currentColor','#a46120')+'</svg>'));
const gear=await loadImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#babaca" stroke-width="2">'+
  home.split('id="settings"')[1].split('class="line-icon">')[1].split('</svg>')[0]+'</svg>'));

// Render at phone scale before reducing to 3x the 58 × 70 CSS slot.
const phone=createCanvas(390,471),g=phone.getContext('2d');
const small=createCanvas(174,210),out=small.getContext('2d');
out.imageSmoothingQuality='high';
const white='#fbfaf3',ink='#252531',gold='#ffcb54';
function box(x,y,w,h,r,fill,stroke){
  g.beginPath();g.roundRect(x,y,w,h,r);
  g.fillStyle=fill;g.fill();
  if(stroke){g.strokeStyle=stroke;g.stroke()}
}
function text(s,x,y,size,color=white,weight='bold',face='"Liberation Sans",Arial,sans-serif'){
  g.font=weight+' '+size+'px '+face;
  g.fillStyle=color;g.fillText(s,x,y);
}
function mono(s,x,y,color){
  text(s,x,y,13,color,'bold','"DejaVu Sans Mono",monospace');
}
function header(theme,background,panel){
  const light=theme==='records',color=light?ink:white;
  box(0,0,390,471,0,background);
  if(light) ['#e0563b','#f49d34','#edc74d','#258789'].forEach((c,i)=>box(0,i*4,390,4,0,c));
  const y=light?56:40;
  if(theme==='mini'){
    text('TASCA',18,48,23,white,'normal','Bits');
    text('BIT',18+g.measureText('TASCA').width,48,23,'#c3adff','normal','Bits');
  }else if(theme==='classic')mono('TASCABIT',18,45,'#bcf86a');
  else text('TascaBit',18,y+9,25,color,light?'italic bold':'bold');
  const line=light?'#28263644':'#ffffff33';
  box(227,y-22,92,44,22,panel,line);
  g.drawImage(joystick,238,y-12,24,24);
  text('Tema',269,y+5,15,color);
  box(328,y-22,44,44,22,panel,line);
  g.drawImage(gear,338,y-12,24,24);
}
function save(theme){
  out.drawImage(phone,0,0,174,210);
  writeFileSync('dist/assets/home/'+theme+'.webp',small.toBuffer('image/webp',95));
}
function cover(card,x,y,w,h,layout){
  g.save();
  box(x,y,w,h,layout==='grid'?0:16,card.tint);g.clip();
  const scale=Math.max(h/card.art.height,layout==='grid'||layout==='recent'?w/card.art.width:0);
  const dw=scale*card.art.width,dh=scale*card.art.height;
  const align=layout==='grid' ? .5 : layout==='recent' ? .72 : 1;
  g.imageSmoothingEnabled=false;
  g.drawImage(card.art,x+(w-dw)*align,y+(h-dh)/2,dw,dh);
  if(layout!=='grid'){
    const fade=g.createLinearGradient(x,0,x+w,0);
    if(layout==='recent'){
      fade.addColorStop(0,'#0d0a23f5');fade.addColorStop(.44,'#17132d9c');fade.addColorStop(.85,'#17132d00');
    }else{
      fade.addColorStop(.06,card.tint);fade.addColorStop(.55,card.tint+'00');
    }
    g.fillStyle=fade;g.fillRect(x,y,w,h);
  }
  if(layout!=='grid'){g.strokeStyle='#ffffff38';g.stroke()}
  g.restore();
}
function triangle(x,y,color){
  g.fillStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x+10,y+6);g.lineTo(x,y+12);g.fill();
}
function play(x,y,color,large=false){
  box(x,y,large?104:84,large?42:33,22,color);
  triangle(x+(large?18:12),y+(large?15:11),ink);
  text('Gioca',x+(large?37:30),y+(large?27:22),large?16:14,ink);
}
function row(card,y,light){
  const w=light?54:73;
  g.save();
  box(18,y,w,54,12,card.tint);g.clip();
  g.drawImage(card.icon,18+(w-54)/2,y,54,54);
  g.restore();
  text(card.name,34+w,y+34,19,light?ink:white);
  if(light)text('—',316,y+32,17,ink);
  text('›',361,y+34,26,light?'#6b635f':'#b6b3c2','normal');
}

header('classic','#111411','#202820');
text('A cosa',18,115,41);text('giochiamo',18,158,41);
text('?',18+g.measureText('giochiamo').width,158,41,'#bcf86a');
mono(count,298,154,'#b5beb2');
for(const [i,card] of games.slice(0,2).entries()){
  const y=192+i*156;
  cover(card,18,y,354,142,'classic');
  mono(card.number,38,y+34,i?'#6affec':gold);
  text(card.name.toLowerCase()+'.',38,y+83,34);
  text(card.description,38,y+121,15);
}
save('classic');

header('mini','#0e101c','#1e2133');
text('Scegli un gioco',19,93,17,'#d4d3e2');mono(count,298,93,'#b6b3cc');
cover(games[0],18,110,354,126,'mini');
text(games[0].name,35,144,26);text(games[0].description,35,170,16,gold);
play(35,187,gold);
games.slice(1).forEach((card,i)=>{
  const x=18+183*(i%2),y=247+151*Math.floor(i/2);
  box(x,y,171,140,16,'#1e2133');g.save();g.clip();
  cover(card,x,y,171,97,'grid');
  g.restore();
  text(card.name,x+12,y+125,18);box(x+135,y+106,25,25,13,'#36364b');
  triangle(x+143,y+112,i?'#ffd273':'#6affec');
});
save('mini');

header('records','#f5f1e8','#fffcf5');
mono('I TUOI GIOCHI',18,123,'#6b635f');g.drawImage(cup,273,111,19,14);mono('RECORD',300,123,'#6b635f');
box(18,139,354,2,0,ink);
games.slice(0,4).forEach((card,i)=>{
  row(card,155+81*i,true);
  box(18,221+81*i,354,1,0,'#d5cfc4');
});
save('records');

header('recent','#101117','#21212b');
cover(last,18,80,354,224,'recent');
mono('ULTIMO GIOCO',40,113,'#ffdbbd');
text(last.name,40,164,34);text(last.description,40,194,16,'#5bf4ff');
text('Record —',40,216,16,white,'normal');
play(40,239,'#ffb58b',true);
text('Altri giochi',18,349,21);box(144,342,228,1,0,'#343441');
games.filter(c=>c.id!==last.id).slice(0,2).forEach((card,i)=>row(card,370+i*78,false));
save('recent');
