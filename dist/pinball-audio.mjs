import {createCabinet} from './sound.mjs';

// Keep the original table's impacts, envelopes and layered effects.
export function cabinet(){
  return createCabinet(document.getElementById('sound'), (hit, type) => {
    switch(type){
      case 'bat':case 'sling':case 'nudge':
        hit(220,48,.11,.46,'triangle');hit(0,0,.045,.27,'noise');break;
      case 'launch':
        hit(0,0,.14,.28,'noise');hit(460,84,.27,.25,'triangle');break;
      case 'bumper':
        hit(155,62,.13,.43);hit(950,940,.32,.16);hit(2160,2120,.17,.1);break;
      case 'metal':hit(1960,1770,.075,.09);hit(0,0,.027,.09,'noise');break;
      case 'ramp':hit(180,960,.37,.21,'triangle');break;
      case 'letter':case 'token':hit(820,1270,.16,.17);break;
      case 'tilt':case 'over':case 'lost':hit(220,45,.64,.14,'sawtooth');break;
      case 'jackpot':case 'multiball':case 'skill':case 'collection':case 'mission':
        hit(310,1520,.55,.21,'triangle');hit(760,2300,.48,.12,'sine',.09);break;
    }
  }, 'bumper');
}
