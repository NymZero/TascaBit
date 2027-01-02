// SPDX-License-Identifier: GPL-3.0-or-later
import {t} from './language.mjs';
import {themeKey,themes,readChoice,saveChoice} from './livefuse-choice.mjs';
const root=document.documentElement;
const card=document.querySelector('a.game.livefuse');
const grid=document.getElementById('livefuse-grid');
const status=document.getElementById('livefuse-status');
let selected,persisted;
const choices=themes.map(theme=>{
  const button=document.createElement('button');
  const img=document.createElement('img');
  const label=document.createElement('strong');
  const caption=document.createElement('span');
  button.type='button';
  img.alt='';
  img.loading='lazy';
  img.src=theme.id==='mine'?'assets/home/mine-preview.webp':'assets/home/factory-preview.webp';
  button.append(img,label,caption);
  button.addEventListener('click',()=>apply(theme.id,saveChoice(themeKey,theme.id)));
  grid.append(button);
  return {theme,button,label,caption};
});
function apply(id,saved=true){
  selected=id;
  persisted=saved;
  root.dataset.livefuse=id;
  const name=t(themes.find(item=>item.id===id).name);
  card.querySelector('.description').textContent=name;
  card.href=saved?'livefuse.html':id==='mine'?'livefuse.html?theme=mine':'livefuse.html?theme=factory';
  for(const {theme,button,label,caption} of choices){
    button.setAttribute('aria-pressed',String(theme.id===id));
    label.textContent=t(theme.name);
    caption.textContent=t(theme.detail);
  }
  status.textContent=name+t(saved?' · Un solo record per i due temi.':' attivo solo qui. Il browser impedisce il salvataggio.');
}
const refresh=()=>apply(readChoice(themeKey));
refresh();
window.addEventListener('tascabit-language-change',()=>apply(selected,persisted));
window.addEventListener('storage',e=>{if(e.key===themeKey||e.key===null)refresh()});
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
window.addEventListener('tascabit-preferences-reset',refresh);
