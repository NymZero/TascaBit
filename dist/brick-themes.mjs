import {t} from './language.mjs';
export const brickThemes = [
  {id:'quasar-dock', name:'Quasar Dock', bonus:'moduli', detail:'Satellite e moduli'},
  {id:'pagoda-splash', name:'Pagoda Splash', bonus:'lanterne', detail:'Barca e lanterne'}
];
export const brickKey = 'tascabit-brick-theme';
export function readBrickTheme(){
  let id;
  try { id=localStorage.getItem(brickKey); } catch {}
  return brickThemes.find(theme=>theme.id===id) || brickThemes[0];
}

export function setupBrickThemes(onChange){
  const grid=document.getElementById('brick-grid');
  const status=document.getElementById('brick-status');
  const buttons=brickThemes.map(theme=>{
    const button=document.createElement('button');
    button.type='button';
    button.dataset.world=theme.id;
    const preview=document.createElement('img');
    preview.src='assets/home/'+theme.id+'-preview.webp';
    preview.alt='';
    const title=document.createElement('strong');
    title.textContent=theme.name;
    const line=document.createElement('span');
    const describe=()=>{line.textContent=t(theme.detail)};
    describe();
    window.addEventListener('tascabit-language-change',describe);
    button.append(preview,title,line);
    button.addEventListener('click',()=>{
      let saved=true;
      try {localStorage.setItem(brickKey,theme.id)} catch {saved=false}
      apply(theme,saved);
    });
    grid.append(button);
    return button;
  });
  let selected, persisted;
  window.addEventListener('tascabit-language-change',()=>apply(selected,persisted));
  function apply(theme,saved=true){
    selected=theme;persisted=saved;
    document.documentElement.dataset.bricks=theme.id;
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.world===theme.id));
    status.textContent=theme.name+t(saved?' · Un solo record per i due temi.':' attivo solo qui. Il browser impedisce il salvataggio.');
    onChange(theme);
  }
  apply(readBrickTheme());
  window.addEventListener('storage',e=>{
    if(e.key===brickKey||e.key===null)apply(readBrickTheme());
  });
  window.addEventListener('pageshow',e=>{if(e.persisted)apply(readBrickTheme())});
  window.addEventListener('tascabit-preferences-reset',()=>apply(readBrickTheme()));
}
