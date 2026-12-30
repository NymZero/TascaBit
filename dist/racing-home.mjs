// SPDX-License-Identifier: GPL-3.0-or-later
import {t} from './language.mjs';
import {city,racingKey,racingChoices,readRacingChoice,saveRacingChoice} from './racing-choice.mjs';

const root=document.documentElement;
const card=document.querySelector('a.game.racing');
const grid=document.getElementById('racing-grid');
const status=document.getElementById('racing-status');
let selected,persisted;
const choices=racingChoices.map(theme=>{
  const button=document.createElement('button');
  const img=document.createElement('img');
  const label=document.createElement('strong');
  const caption=document.createElement('span');
  button.type='button';
  img.alt='';
  img.loading='lazy';
  button.append(img,label,caption);
  button.addEventListener('click',()=>apply(theme,saveRacingChoice(theme.id)));
  grid.append(button);
  return {theme,button,img,label,caption};
});

function apply(choice,saved=true){
  selected=choice;
  persisted=saved;
  root.dataset.racing=choice.id;
  card.querySelector('.description').textContent=t(choice.name);
  // A blocked preference still works for this launch. Only fixed local
  // URLs ever reach the link, even when stored values are malformed.
  card.href=saved?'racing.html':choice===city?'racing.html?theme=metropolis':'racing.html?theme=riviera';
  for(const {theme,button,img,label,caption} of choices){
    const suffix=theme===city&&root.lang==='en'?'-en':'';
    img.src='assets/home/'+theme.id+'-preview'+suffix+'.webp';
    button.setAttribute('aria-pressed',String(theme===choice));
    label.textContent=t(theme.name);
    caption.textContent=t(theme.detail);
  }
  status.textContent=t(choice.name)+t(saved?' · Un solo record per i due temi.':' attivo solo qui. Il browser impedisce il salvataggio.');
}

const refresh=()=>apply(readRacingChoice());
refresh();
window.addEventListener('tascabit-language-change',()=>apply(selected,persisted));
window.addEventListener('storage',e=>{if(e.key===racingKey||e.key===null)refresh()});
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
window.addEventListener('tascabit-preferences-reset',refresh);
