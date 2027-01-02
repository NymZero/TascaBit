// SPDX-License-Identifier: GPL-3.0-or-later
export const themes=[
  {id:'mine',name:'Miniera',detail:'Cristalli e lanterne'},
  {id:'factory',name:'Fabbrica',detail:'Circuiti e droni'}
];
export const controlStyles=['classic','hybrid','touch'];
// Only for importing or clearing local data from the private beta.
export const betaId='dynamite';
export const themeKey='tascabit-livefuse-theme', controlsKey='tascabit-livefuse-controls';
export function readChoice(key){
  const valid=key===themeKey?themes.map(x=>x.id):controlStyles;
  try{
    const v=localStorage.getItem(key);
    if(valid.includes(v))return v;
  }catch{}
  return valid[0];
}
export function saveChoice(key,value){
  if(!(key===themeKey?themes.some(t=>t.id===value):key===controlsKey&&controlStyles.includes(value)))return false;
  try{localStorage.setItem(key,value);return true}catch{return false}
}
