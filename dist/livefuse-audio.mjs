// SPDX-License-Identifier: GPL-3.0-or-later
import {createCabinet} from './sound.mjs';
import {HZ} from './livefuse-engine.mjs';

// Check on simulation ticks, never schedule a whole countdown. A chain can
// consume a live charge early. Only the next detonation gets a warning.
export function timerCue(game){
  let left=game.cartFuse||Infinity;
  for(const bomb of game.bombs)left=Math.min(left,bomb.fuse);
  if(left===180||left===120||left===72||left===36)return 'tick';
  if(left===18||left===8)return 'urgent';
  if(game.clock%HZ===0&&(game.clock===10*HZ||game.clock<=5*HZ))return 'clock';
}

// One physical impact and one outcome at most, even after a slow frame.
// A step is deliberately silent under a pickup, a cart or a warning.
export function frameCues(events,warning){
  if(events.has('win'))return ['win'];
  const cues=[];
  if(events.has('blast')){
    cues.push(events.has('chain')?'chain':events.has('debris')?'debris':'blast');
  }else if(events.has('fuse'))cues.push('fuse');
  else if(events.has('cart'))cues.push(events.has('armed')?'armed':'cart');

  if(events.has('damage'))cues.push('damage');
  else if(events.has('break'))cues.push('break');
  else if(events.has('armor'))cues.push('armor');
  else if(events.has('bonus'))cues.push(events.has('gem')?'gem':'bonus');
  else if(events.has('hit'))cues.push('hit');
  else if(warning&&!events.has('blast'))cues.push(warning);
  if(!cues.length&&events.has('step'))cues.push('step');
  return cues;
}

function explosion(hit,name,factory){
  // A midrange attack for phone speakers, a low body and a short tail.
  // Chains have one delayed secondary impact regardless of source count.
  hit(factory?196:162,39,.43,.365,'sine');
  hit(0,0,.142,factory ? .145 : .21,'noise');
  if(factory){
    hit(1480,67,.225,.124,'sawtooth',.012);
    hit(765,82,.18,.13,'triangle',.064);
  }else{
    hit(305,54,.31,.16,'triangle',.019);
    hit(124,42,.35,.135,'sine',.104);
  }
  if(name==='chain'){
    hit(factory?375:215,46,.37,.28,'triangle',.137);
    hit(0,0,.132,.16,'noise',.146);
  }else if(name==='debris'){
    hit(factory?1320:530,factory?1075:159,.17,.105,'triangle',.095);
    hit(factory?875:285,factory?786:111,.15,.087,'triangle',.151);
  }
}

// Original short arcade effects. All voices go through the shared master
// gain and its mute, background and interruption handlers.
function effect(hit,name,game,factory){
  const edge=factory?'square':'triangle';
  switch(name){
    case 'on':
      hit(factory?670:455,factory?1160:805,.16,.17,'triangle');
      break;
    case 'start':
      hit(factory?285:215,factory?980:740,.265,.19,'triangle');
      hit(factory?1160:895,factory?1310:898,.27,.12,edge,.077);
      break;
    case 'boss':
      hit(factory?185:135,65,.48,factory ? .158 : .235,edge);
      hit(factory?535:334,94,.37,.145,'triangle',.128);
      break;
    case 'step':{
      const strong=game.player.place%2===0;
      // Light boot on gravel or the two contacts of a track link.
      if(factory){
        hit(strong?610:490,155,.076,.056,'triangle');
        hit(950,370,.05,.024,'square',.032);
      }else{
        hit(strong?192:165,77,.102,.069,'triangle');
        hit(0,0,.063,strong ? .041 : .029,'noise',.01);
      }
      break;
    }
    case 'fuse':
      if(factory){
        hit(330,1950,.18,.151,'triangle');
        hit(1240,880,.128,.081,'square',.05);
      }else{
        hit(312,78,.15,.195,'triangle');
        hit(0,0,.148,.115,'noise',.021);
        hit(0,0,.063,.068,'noise',.1);
      }
      break;
    case 'tick':
    case 'urgent':{
      const fast=name==='urgent';
      if(factory)hit(fast?1280:945,fast?1120:800,.081,fast ? .111 : .078,'square');
      else{
        hit(fast?925:650,fast?590:352,.088,fast ? .177 : .125,'triangle');
        hit(0,0,.055,fast ? .10 : .059,'noise',.006);
      }
      break;
    }
    case 'armed':
    case 'cart':
      hit(factory?435:254,factory?160:81,.15,.17,'triangle');
      hit(factory?960:635,factory?710:450,.128,.085,edge,.043);
      if(name==='armed')hit(factory?610:890,factory?1700:865,.28,.155,'sine',.095);
      break;
    case 'blast':
    case 'debris':
    case 'chain':
      explosion(hit,name,factory);
      break;
    case 'gem':{
      // The collection count raises the resonance of a crystal or cell.
      const pitch=(factory?565:784)+game.gems*(factory?73:63);
      if(factory){
        hit(pitch*.6,pitch*1.52,.185,.126,'square');
        hit(pitch*1.55,pitch*1.42,.235,.16,'triangle',.052);
      }else{
        hit(pitch,pitch*.995,.39,.2);
        hit(pitch*2.08,pitch*2.04,.21,.076,'sine',.009);
        hit(pitch*1.48,pitch*1.47,.31,.099,'sine',.082);
      }
      break;
    }
    case 'bonus':
      hit(factory?370:295,factory?1760:1360,.245,.155,edge);
      hit(factory?955:715,factory?1900:1520,.23,.145,'triangle',.087);
      break;
    case 'hit':
      hit(factory?1100:585,84,.215,factory ? .112 : .148,edge,.052);
      hit(factory?525:312,62,.17,.133,'triangle',.101);
      break;
    case 'armor':
      hit(factory?1335:972,factory?998:795,.29,.145,'triangle',.041);
      hit(factory?618:462,factory?553:458,.31,.162,'sine',.059);
      break;
    case 'break':
      hit(factory?812:456,58,.42,factory ? .12 : .165,edge,.049);
      hit(factory?1510:1120,127,.23,.127,'triangle',.173);
      break;
    case 'damage':
      hit(factory?332:270,64,.32,.153,factory?'sawtooth':'square',.014);
      hit(factory?207:164,46,.33,.2,'triangle',.124);
      break;
    case 'clock':
      hit(factory?498:415,factory?483:392,.155,.14,'triangle');
      break;
    case 'win':
      hit(factory?390:318,factory?1900:1560,.38,.15,edge);
      hit(factory?998:832,factory?1315:868,.51,.19,'triangle',.112);
      hit(factory?1950:1752,factory?1990:1745,.39,.087,'sine',.175);
      break;
    case 'over':
      hit(factory?610:422,68,.59,factory ? .127 : .16,edge);
      hit(factory?292:228,47,.51,.208,'triangle',.153);
      break;
  }
}

export function liveFuseAudio(button,isFactory){
  let lastBlast=-Infinity;
  const cabinet=createCabinet(button,(hit,name,game,now)=>{
    if(name==='chain'||name==='blast'||name==='debris'){
      // Neighbouring charges can detonate one tick apart.
      if(now>=lastBlast&&now-lastBlast<.08)return;
      lastBlast=now;
    }
    effect(hit,name,game,isFactory());
  },'on');
  return {
    get enabled(){return cabinet.enabled},
    unlock:cabinet.unlock,
    play:cabinet.play,
    stop(){lastBlast=-Infinity;cabinet.stop()}
  };
}
