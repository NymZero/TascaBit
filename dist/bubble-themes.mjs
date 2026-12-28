import {t} from './language.mjs';
export const bubbleThemes=[
  {id:'bumble-blips',name:'Bumble Blips',detail:'Api e alveari',ink:'#072720',gold:'#ffd45c'},
  {id:'moon-fair',name:'Moon Fair',detail:'Luna park e stelle',ink:'#19103d',gold:'#ff98d5'}
];
export const bubbleKey='tascabit-bubble-theme';
export function readBubbleTheme(){
  let choice;
  try {choice=localStorage.getItem(bubbleKey)} catch {}
  return bubbleThemes.find(t=>t.id===choice)||bubbleThemes[0];
}
export function setupBubbleThemes(change){
  const grid=document.getElementById('bubble-grid');
  const status=document.getElementById('bubble-status');
  const buttons=bubbleThemes.map(theme=>{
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
      try {localStorage.setItem(bubbleKey,theme.id)} catch {saved=false}
      apply(theme,saved);
    });
    return button;
  });
  let selected, persisted;
  window.addEventListener('tascabit-language-change',()=>apply(selected,persisted));
  function apply(theme,saved=true){
    selected=theme;persisted=saved;
    document.documentElement.dataset.bubble=theme.id;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(theme===bubbleThemes[i])));
    status.textContent=theme.name+t(saved?' · Un solo record per i due temi.':' attivo solo qui. Il browser impedisce il salvataggio.');
    change(theme);
  }
  apply(readBubbleTheme());
  window.addEventListener('storage',e=>{if(e.key===bubbleKey||e.key===null)apply(readBubbleTheme())});
  window.addEventListener('pageshow',e=>{if(e.persisted)apply(readBubbleTheme())});
  window.addEventListener('tascabit-preferences-reset',()=>apply(readBubbleTheme()));
}
