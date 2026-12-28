import {createCabinet} from './sound.mjs';

// Each hit is a short pitch sweep or a burst of noise. Frequent cues stay
// quieter than one-off bonuses. Simultaneous hits share one sound per type.
const voices = {
  caterpillar: {
    eat(hit) { hit(380,940,.105,.29); hit(170,75,.045,.12,'triangle'); },
    faster(hit) { hit(410,1680,.24,.25,'triangle'); hit(700,1730,.11,.08,'sine',.065); },
    crash(hit) { hit(260,51,.36,.19,'triangle'); hit(0,0,.09,.13,'noise'); }
  },
  maze: {
    dot(hit) { hit(640,350,.063,.135); },
    power(hit) { hit(280,1430,.32,.21,'triangle'); hit(560,2040,.21,.08); },
    guard(hit) { hit(1320,160,.23,.14,'square'); hit(250,980,.12,.19,'triangle',.04); },
    bonus(hit) { hit(760,1560,.22,.21); hit(1890,1850,.22,.09); },
    extra(hit) { hit(520,1580,.36,.24,'triangle'); },
    lost(hit) { hit(460,64,.41,.13,'square'); hit(615,50,.39,.09,'triangle'); }
  },
  bricks: {
    launch(hit) { hit(150,520,.105,.19,'triangle'); },
    paddle(hit) { hit(235,112,.115,.34,'triangle'); hit(0,0,.026,.10,'noise'); },
    wall(hit) { hit(790,480,.045,.11); },
    crack(hit) { hit(0,0,.06,.17,'noise'); hit(380,155,.085,.18,'triangle'); },
    brick(hit) { hit(640,1090,.093,.13,'square'); hit(0,0,.04,.13,'noise'); },
    bonus(hit) { hit(310,1340,.32,.22,'triangle'); hit(540,2320,.22,.11,'sine',.055); },
    laser(hit) { hit(1590,390,.115,.078,'sawtooth'); },
    'ball-out'(hit) { hit(410,100,.18,.13); },
    lost(hit) { hit(260,58,.36,.19,'triangle'); }
  },
  blocks: {
    rotate(hit) { hit(480,760,.061,.16,'triangle'); hit(0,0,.018,.064,'noise'); },
    lock(hit) { hit(165,52,.125,.36,'triangle'); hit(0,0,.048,.12,'noise'); },
    clear(hit, rows) {
      hit(350,740+rows*260,.15+rows*.045,.23,'triangle');
      if(rows>1) hit(710,1600+rows*180,.27,.12,'sine',.045);
      if(rows===4) hit(1180,2540,.4,.105,'triangle',.08);
    }
  },
  patrol: {
    shot(hit) { hit(1150,265,.122,.084,'square'); },
    step(hit) { hit(113,64,.084,.13,'triangle'); },
    spark(hit) { hit(0,0,.045,.095,'noise'); },
    score(hit, points) {
      hit(0,0,.138,.18,'noise'); hit(196,42,.195,.19,'sawtooth');
      if(points===150) hit(340,1480,.29,.175,'triangle',.035);
    },
    hit(hit) { hit(0,0,.15,.25,'noise'); hit(132,31,.38,.18,'square'); },
    wave(hit) { hit(185,1140,.43,.21,'triangle'); hit(365,2250,.31,.095,'triangle',.06); }
  },
  bubbles: {
    launch(hit) { hit(175,720,.148,.22); },
    bounce(hit) { hit(570,275,.085,.16); },
    stick(hit) { hit(310,155,.09,.18); },
    pop(hit, size) {
      // A single, bounded burst even for a very large group.
      for(let i=0;i<Math.min(5,size);i++) hit(460+i*86,1250+i*145,.078,.205,'sine',i*.026);
    },
    fall(hit) { hit(980,135,.38,.18,'triangle',.12); hit(800,105,.28,.13,'sine',.19); },
    lower(hit) { hit(185,96,.19,.18,'triangle'); }
  }
};

const common = {
  test(hit) { hit(420,820,.135,.21,'triangle'); },
  won(hit) { hit(365,1360,.37,.22,'triangle',.055); hit(710,2200,.31,.104,'sine',.10); },
  over(hit) { hit(320,55,.46,.17,'sawtooth'); }
};

export function gameSound(game) {
  const button = document.getElementById('sound');
  const recent = new Map();
  const audio = createCabinet(button, (hit, type, detail, now) => {
    const cue = voices[game][type] || common[type];
    if (!cue || now - recent.get(type) < .035) return;
    recent.set(type, now);
    cue(hit, detail);
  }, 'test');
  button.addEventListener('click', () => {
    if (document.getElementById('overlay').hidden) {
      document.getElementById('canvas').focus({preventScroll:true});
    }
  });
  return audio;
}
