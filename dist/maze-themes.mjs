import {t} from './language.mjs';
export const mazeThemes=[
  {id:'astro-swerve',name:'Astro Swerve',detail:'Navicella e robot',ink:'#020206',gold:'#ffe32c',light:'#54faff',
    intro:'Raccogli i punti ed evita i robot. Prendi una stella per catturarli.',bonus:'cristallo'},
  {id:'goblin-juke',name:'Goblin Juke',detail:'Mostro e alieni',ink:'#020206',gold:'#ffe32c',light:'#ff8bff',
    intro:'Raccogli i punti ed evita gli alieni. Prendi una stella per catturarli.',bonus:'pozione viola'}
];
export const mazeKey='tascabit-maze-theme';
export function readMazeTheme(){
  let choice;
  try {choice=localStorage.getItem(mazeKey)} catch {}
  return mazeThemes.find(t=>t.id===choice)||mazeThemes[0];
}
export function setupMazeThemes(change){
  const grid=document.getElementById('maze-grid');
  const status=document.getElementById('maze-status');
  const buttons=mazeThemes.map(theme=>{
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
      try {localStorage.setItem(mazeKey,theme.id)} catch {saved=false}
      apply(theme,saved);
    });
    return button;
  });
  let selected, persisted;
  window.addEventListener('tascabit-language-change',()=>apply(selected,persisted));
  function apply(theme,saved=true){
    selected=theme;persisted=saved;
    document.documentElement.dataset.maze=theme.id;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(theme===mazeThemes[i])));
    status.textContent=theme.name+t(saved?' · Un solo record per i due temi.':' attivo solo qui. Il browser impedisce il salvataggio.');
    change(theme);
  }
  apply(readMazeTheme());
  window.addEventListener('storage',e=>{if(e.key===mazeKey||e.key===null)apply(readMazeTheme())});
  window.addEventListener('pageshow',e=>{if(e.persisted)apply(readMazeTheme())});
  window.addEventListener('tascabit-preferences-reset',()=>apply(readMazeTheme()));
}
