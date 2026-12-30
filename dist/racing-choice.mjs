// SPDX-License-Identifier: GPL-3.0-or-later
// Share the choice without loading the drawing code on the home screen.
export const racingKey='tascabit-racing-theme';
export const coast={id:'riviera',name:'Riviera',detail:'Costa al tramonto'};
export const city={id:'metropolis',name:'Metropoli',detail:'Città al neon'};
export const racingChoices=[coast,city];

export function readRacingChoice(){
  try{return localStorage.getItem(racingKey)===city.id?city:coast}
  catch{return coast}
}

export function saveRacingChoice(id){
  if(!racingChoices.some(theme=>theme.id===id))return false;
  try{localStorage.setItem(racingKey,id);return true}
  catch{return false}
}
