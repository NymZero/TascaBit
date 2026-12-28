import {t} from './language.mjs';
export const patrolThemes=[
  {id:'canyon-cadets',name:'Canyon Cadets',detail:'Volo sul canyon',ink:'#120d23',light:'#ffcd56',accent:'#ff815f',bonus:'dirigibile',pilot:'biplano'},
  {id:'sonar-squad',name:'Sonar Squad',detail:'Barriera corallina',ink:'#031029',light:'#56ffea',accent:'#ff91c9',bonus:'balena',pilot:'sommergibile'}
];
export const patrolKey='tascabit-patrol-theme';
export function readPatrolTheme(){
  let choice;
  try {choice=localStorage.getItem(patrolKey)} catch {}
  return patrolThemes.find(t=>t.id===choice)||patrolThemes[0];
}
export function setupPatrolThemes(change){
  const grid=document.getElementById('patrol-grid');
  const status=document.getElementById('patrol-status');
  const buttons=patrolThemes.map(theme=>{
    const button=document.createElement('button');
    button.type='button';
    const img=document.createElement('img');
    img.src='assets/home/'+theme.id+'-preview.webp';
    img.alt='';
    const title=document.createElement('strong');
    title.textContent=theme.name;
    const caption=document.createElement('span');
    const describe=()=>{caption.textContent=t(theme.detail)};
    describe();
    window.addEventListener('tascabit-language-change',describe);
    button.append(img,title,caption);
    grid.append(button);
    button.addEventListener('click',()=>{
      let saved=true;
      try {localStorage.setItem(patrolKey,theme.id)} catch {saved=false}
      apply(theme,saved);
    });
    return button;
  });
  let selected, persisted;
  window.addEventListener('tascabit-language-change',()=>apply(selected,persisted));
  function apply(theme,saved=true){
    selected=theme;persisted=saved;
    document.documentElement.dataset.patrol=theme.id;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(theme===patrolThemes[i])));
    status.textContent=theme.name+t(saved?' · Un solo record per i due temi.':' attivo solo qui. Il browser impedisce il salvataggio.');
    change(theme);
  }
  apply(readPatrolTheme());
  window.addEventListener('storage',e=>{if(e.key===patrolKey||e.key===null)apply(readPatrolTheme())});
  window.addEventListener('pageshow',e=>{if(e.persisted)apply(readPatrolTheme())});
  window.addEventListener('tascabit-preferences-reset',()=>apply(readPatrolTheme()));
}
