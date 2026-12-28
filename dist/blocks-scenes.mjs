import {t} from './language.mjs';
export const blockThemes=[
  {id:'porto-blu',name:'Porto Blu',detail:'Maioliche sul mare',ink:'#041744',light:'#40eaef'},
  {id:'brass-lift',name:'Brass Lift',detail:'Ingranaggi in ottone',ink:'#180f27',light:'#ffc45c'}
];
export const blockKey='tascabit-block-theme';
export function readBlockTheme(){
  let choice;
  try { choice=localStorage.getItem(blockKey) } catch {}
  return blockThemes.find(t=>t.id===choice) || blockThemes[0];
}

export function setupBlockThemes(change){
  const grid=document.getElementById('block-grid');
  const status=document.getElementById('block-status');
  const buttons=blockThemes.map(theme=>{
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
      try { localStorage.setItem(blockKey,theme.id) } catch { saved=false }
      apply(theme,saved);
    });
    return button;
  });
  let selected, persisted;
  window.addEventListener('tascabit-language-change',()=>apply(selected,persisted));
  function apply(theme,saved=true){
    selected=theme;persisted=saved;
    document.documentElement.dataset.blocks=theme.id;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(theme===blockThemes[i])));
    status.textContent=theme.name+t(saved?' · Un solo record per i due temi.':' attivo solo qui. Il browser impedisce il salvataggio.');
    change(theme);
  }
  apply(readBlockTheme());
  window.addEventListener('storage',e=>{if(e.key===blockKey||e.key===null)apply(readBlockTheme())});
  window.addEventListener('pageshow',e=>{if(e.persisted)apply(readBlockTheme())});
  window.addEventListener('tascabit-preferences-reset',()=>apply(readBlockTheme()));
}
