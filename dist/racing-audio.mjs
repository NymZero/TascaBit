// SPDX-License-Identifier: GPL-3.0-or-later
import {createCabinet} from './sound.mjs';

// One second at 2,400 rpm spans 20 complete four-stroke cycles. All partials
// join at the wrap. Playback rate follows the same rpm as the dashboard.
const referenceRPM=2400;
const rate=16000;
const tau=Math.PI*2;
const {sin,min,max}=Math;
const unit=x=>max(0,min(1,x));

function textures(ctx,city){
  const buffer=()=>ctx.createBuffer(1,rate,rate);
  const motor=buffer(),road=buffer(),rubber=buffer();
  const exhaust=motor.getChannelData(0),air=road.getChannelData(0),tyres=rubber.getChannelData(0);
  // A low, slightly uneven four-cylinder and a smoother six-cylinder.
  const strokes=city?[1,.77,.88,.92,.72,.84]:[1,.61,.89,.7];
  let seed=1058,low=0,mid=0,high=0;
  for(let i=0;i<rate;i++){
    const t=i/rate,angle=tau*t;
    const cycle=20*t+sin(7*angle)*.004+sin(13*angle)*.002;
    const firing=cycle*strokes.length,phase=firing*tau;
    const pressure=strokes[Math.floor(firing)%strokes.length];
    const pulse=.44*sin(phase)+.23*sin(phase*2)+.13*sin(phase*3)+.09*sin(phase*5);
    const rumble=.29*sin(phase*.5)+.12*sin(cycle*tau);
    const intake=city ? .13*sin(phase*2.5)+.07*sin(phase*4) : .15*sin(phase*1.5);
    exhaust[i]=Math.tanh((rumble+pressure*pulse+intake)*(city?1.12:1.43));

    // Independent noise and filters for air, wet asphalt and tyre slip.
    // Taper only the noise seam. No calls to the game's random generator.
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    low+=.032*(noise-low);
    mid+=.18*(noise-mid);
    high+=.73*(noise-high);
    const fade=min(1,i/64,(rate-i-1)/64);
    air[i]=fade*(city?(high-mid)*.75+(mid-low):1.55*(mid-low)+.14*(high-mid));
    const flex=sin(684*angle+2*sin(17*angle)+.75*sin(43*angle));
    tyres[i]=fade*(.40*flex+.17*sin(927*angle+sin(29*angle))+.48*(high-mid));
  }
  return {motor,road,rubber};
}

function powertrain(ctx,bus,hit,buffers,city){
  const voices=[];
  function loop(buffer){
    const src=ctx.createBufferSource(),gain=ctx.createGain();
    src.buffer=buffer;src.loop=true;
    gain.gain.value=0;
    src.connect(gain);gain.connect(bus);
    voices.push({src,gain});
    src.start();
    return {pitch:src.playbackRate,volume:gain.gain};
  }
  function stop(){
    for(const {src,gain} of voices){
      try{src.stop()}catch{}
      src.disconnect();gain.disconnect();
    }
    voices.length=0;
  }
  let motor,road,tyres;
  try{
    motor=loop(buffers.motor);road=loop(buffers.road);tyres=loop(buffers.rubber);
  }catch(error){stop();throw error}

  let gear,lastSpeed=0,lastTime=-1,shiftEnd=0;
  function update(run){
    const now=ctx.currentTime,kmh=run.kmh;
    const first=gear===undefined;
    const shifting=!first&&gear!==run.gear;
    // Do not fill the audio timeline on a high refresh-rate display.
    if(!shifting&&now-lastTime<1/60)return;
    const pulling=!first&&kmh>lastSpeed+.05;
    lastTime=now;lastSpeed=kmh;
    if(shifting&&!run.cooldown){
      shiftEnd=now+.105;
      const up=run.gear>gear;
      hit(up?170:105,up?72:213,.115,.16,'triangle');
      hit(0,0,.065,.09,'noise',.015);
    }
    gear=run.gear;
    const speed=unit(kmh/230),rev=run.rpm/referenceRPM;
    const edge=Math.abs(run.x)>4.5;
    const skid=unit((Math.abs(run.steer)-.57)*2.5)*unit((kmh-72)/105);
    // The nearest vehicle raises the wind briefly as we draw alongside.
    // Following it at its own speed does not produce a constant rush.
    const car=run.traffic[0];
    const wash=car?unit((run.speed-car.speed)/24)*unit(1-Math.abs(car.s-run.distance)/14):0;
    const load=pulling?1:kmh>0 ? .76 : .55;
    const clutch=now<shiftEnd ? .38 : run.cooldown>.7 ? .53 : 1;
    const flutter=.004*sin(now*8.6)+.002*sin(now*15.3);
    const pitch=rev*(1+flutter);
    // Rejoining at speed must not replay the acceleration from idle.
    if(first)motor.pitch.setValueAtTime(pitch,now);
    else motor.pitch.setTargetAtTime(pitch,now,shifting ? .024 : .042);
    motor.volume.setTargetAtTime((city ? .217 : .192)*load*clutch,now,now<shiftEnd ? .012 : .045);
    road.pitch.setTargetAtTime(.62+.52*speed,now,.08);
    road.volume.setTargetAtTime(speed*(city ? .105 : .095)+(edge ? .14 : 0)+wash*.19,now,.06);
    tyres.pitch.setTargetAtTime(.65+.43*speed+.08*skid,now,.04);
    tyres.volume.setTargetAtTime(skid*(city ? .066 : .084),now,.035);
  }
  return {update,stop};
}

function cue(hit,name,run,city){
  switch(name){
    case 'on':hit(445,860,.13,.2,'triangle');break;
    case 'count':
      hit(487,482,.24,.25,'triangle');hit(974,964,.11,.08);break;
    case 'go':
      hit(972,1015,.49,.28,'triangle');hit(1944,2030,.2,.08);break;
    case 'pass':{
      const boost=run.chain;
      hit(280,86,.32,.16,'triangle');
      hit(0,0,.15,.105,'noise');
      hit(510+100*boost,870+145*boost,.16,.155,'triangle',.048);
      break;
    }
    case 'scrape':
      hit(0,0,.145,.22,'noise');hit(895,340,.19,.12,'sawtooth');
      hit(0,0,.105,.13,'noise',.067);break;
    case 'edge':
      hit(185,58,.28,.32,'triangle');
      for(let i=0;i<3;i++)hit(0,0,.075,.22-i*.05,'noise',i*.047);
      hit(city?950:640,248,.26,.115,'triangle',.025);break;
    case 'impact':
      hit(205,37,.42,.46,'triangle');hit(0,0,.15,.33,'noise');
      hit(352,91,.18,.13,'sawtooth',.034);hit(0,0,.11,.16,'noise',.09);break;
    case 'warning':
      hit(780,725,.12,.17,'triangle');
      if(run.remaining<=3)hit(960,940,.1,.15,'triangle',.115);
      break;
    case 'checkpoint':
      hit(610,1150,.31,.29,'triangle');
      hit(1260,1280,.52,.24,'triangle',.15);hit(1890,1920,.35,.08,'sine',.16);break;
    case 'over':
      hit(416,83,.73,.265,'triangle');hit(204,43,.62,.18,'triangle',.085);break;
  }
}

export function racingAudio(button){
  let city=false,lastPass=-Infinity;
  const bank=new Map();
  function build(ctx,bus,hit){
    if(!bank.has(city))bank.set(city,textures(ctx,city));
    return powertrain(ctx,bus,hit,bank.get(city),city);
  }
  const audio=createCabinet(button,(hit,name,run,now)=>{
    if(name==='pass'){
      // Side-by-side vehicles can finish a few milliseconds apart.
      if(now>=lastPass&&now-lastPass<.08)return;
      lastPass=now;
    }
    cue(hit,name,run,city);
  },'on');
  return {
    get enabled(){return audio.enabled},
    setTheme(id){city=id==='metropolis'},
    play:audio.play,
    update(run){audio.sustain(build,run)},
    stop(){lastPass=-Infinity;audio.stop()}
  };
}
