// SPDX-License-Identifier: GPL-3.0-or-later
// Both themes use the same starting rows, palette and missed-shot budget.
// cap is the target group size ceiling, join the chance of extending a
// neighbouring group when there is a choice. The last tier is open-ended.
const milestones=[
  {from: 1, rows:4, colors:3, limit:6, cap:6, join:.88},
  {from: 3, rows:5, colors:3, limit:6, cap:6, join:.88},
  {from: 4, rows:5, colors:4, limit:5, cap:6, join:.88},
  {from: 5, rows:6, colors:4, limit:5, cap:5, join:.72},
  {from: 7, rows:7, colors:5, limit:4, cap:5, join:.72},
  {from: 9, rows:8, colors:5, limit:4, cap:5, join:.72},
  {from:11, rows:8, colors:5, limit:4, cap:4, join:.56},
  {from:16, rows:8, colors:6, limit:4, cap:4, join:.48},
  {from:21, rows:8, colors:6, limit:4, cap:3, join:.41},
  {from:26, rows:8, colors:6, limit:3, cap:3, join:.36},
  {from:31, rows:8, colors:6, limit:3, cap:3, join:.31}
];

export const MISSION_BONUS=500;

// @ marks a shield. Mirror shields with the formation and leave the
// opening pair unprotected. The launcher always uses normal colours.
// The same six formations cycle every 30 levels. Masks use the staggered
// 10/9-column grid. Level five uses only the first six rows on all screens.
const formations=[
  {
    name:'Portale',tip:'Tira attraverso il varco centrale per raggiungere le bolle in alto.',
    join:0.61,
    mission:{kind:'shots',target:24,label:'Tiri usati',task:'Libera il campo entro {0} tiri.'},
    rows:[
      '##@####@##',
      '#########',
      '####..####',
      '##@...@##',
      '###....###',
      '##....###',
      '###....###',
      '###...###'
    ]
  },
  {
    name:'Clessidra',tip:'Libera un fianco, poi mira al punto più stretto.',
    join:0.58,
    mission:{kind:'drop',target:6,label:'Caduta migliore',task:'Fai cadere {0} bolle con un solo tiro.'},
    rows:[
      '##@####@##',
      '#########',
      '.#######..',
      '...#@#...',
      '...####...',
      '.#@###@#.',
      '##########',
      '#########'
    ]
  },
  {
    name:'Tridente',tip:'Libera prima una delle tre punte per aprire un passaggio.',
    join:0.5,
    mission:{kind:'streak',target:4,label:'Serie',task:'Fai scoppiare gruppi per {0} tiri di fila.'},
    rows:[
      '#@###@##@#',
      '#########',
      '##########',
      '###.##.##',
      '##..###.##',
      '#@.#@#.@#',
      '##..##..##',
      '##..##.##'
    ]
  },
  {
    name:'Isole sospese',tip:'Spezza i due sostegni per far cadere le isole.',
    join:0.42,
    mission:{kind:'total',target:15,label:'Bolle cadute',task:'Fai cadere {0} bolle in totale.'},
    rows:[
      '#@##@###@#',
      '#########',
      '####..####',
      '###...###',
      '..@....@..',
      '.###..##.',
      '##@#..#@##',
      '####.####'
    ]
  },
  {
    name:'Serpentina',tip:'Segui le curve e alterna i rimbalzi sulle due pareti.',
    join:0.34,
    mission:{kind:'bank',target:6,label:'Di sponda',task:'Fai scoppiare gruppi con {0} tiri di sponda.'},
    rows:[
      '##@###@###',
      '#########',
      '.....###@#',
      '....#####',
      '##@###@##.',
      '#@##.....',
      '#######@##',
      '#########'
    ]
  },
  {
    name:'Fortezza',tip:'Apri una breccia nella fila in basso per raggiungere il centro.',
    join:0.30,
    mission:{kind:'shield',target:6,label:'Scudi rotti',task:'Rompi {0} scudi con gli abbinamenti.'},
    rows:[
      '#@#@##@#@#',
      '#########',
      '#@#....#@#',
      '##..#..##',
      '##.@##@.##',
      '##.###.##',
      '#@#.####@#',
      '#########'
    ]
  }
];
export function specialBoard(level){
  if(level<=0||level%5!==0)return null;
  const board=formations[(level/5-1)%formations.length];
  // The returning Gateway has eight rows and six colours instead of four.
  if(level>5&&board.mission.kind==='shots')return {...board,mission:{...board.mission,target:64}};
  return board;
}

export function bubbleLevel(level){
  let rules=milestones[0];
  for(const entry of milestones){
    if(entry.from>level)break;
    rules=entry;
  }
  const special=specialBoard(level);
  return {...rules,special,join:special?Math.min(rules.join,special.join):rules.join};
}
