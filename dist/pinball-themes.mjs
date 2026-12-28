import {t} from './language.mjs';
// The order of the four prints matches the quadrants of the artwork.
export const tables = [
  {id:'temple-prowl', name:'Temple Prowl', code:'JADE', bonus:'Gemme', collect:'tre gemme'},
  {id:'rex-rebound', name:'Rex Rebound', code:'DINO', bonus:'Uova', collect:'tre uova'},
  {id:'plunder-tilt', name:'Plunder Tilt', code:'MARE', bonus:'Dobloni', collect:'tre dobloni'},
  {id:'nitro-sundown', name:'Nitro Sundown', code:'NEON', bonus:'Turbo', collect:'tre fulmini'}
];
export const tableKey = 'tascabit-pinball-theme';
export const tableFor = id => tables.find(t => t.id === id) || tables[2];

export function readTable(){
  try { return tableFor(localStorage.getItem(tableKey)); }
  catch { return tableFor(); }
}

// Shared picker on the home page and at the cabinet. A failed write still
// allows the player to use the chosen artwork for the current page.
export function setupTables(onChange){
  const grid = document.getElementById('table-grid');
  const status = document.getElementById('table-status');
  const buttons = tables.map(table => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.table = table.id;
    const cover = document.createElement('img');
    cover.alt = '';
    cover.src = 'assets/home/' + table.id + '.webp';
    const name = document.createElement('strong');
    name.textContent = table.name;
    const detail = document.createElement('span');
    const describe = () => { detail.textContent = t(table.code) + ' · ' + t(table.bonus); };
    describe();
    window.addEventListener('tascabit-language-change',describe);
    button.append(cover, name, detail);
    button.addEventListener('click', () => {
      let saved = true;
      try { localStorage.setItem(tableKey, table.id); }
      catch { saved = false; }
      apply(table, saved);
    });
    grid.append(button);
    return button;
  });

  let selected, persisted;
  window.addEventListener('tascabit-language-change',()=>apply(selected,persisted));
  function apply(table, saved = true){
    selected=table; persisted=saved;
    document.documentElement.dataset.pinball = table.id;
    for(const button of buttons){
      button.setAttribute('aria-pressed',String(button.dataset.table === table.id));
    }
    status.textContent = saved ? table.name + t(' · Record condiviso tra i quattro tavoli.') :
      table.name + t(' attivo solo qui. Il browser impedisce il salvataggio.');
    onChange(table);
  }

  apply(readTable());
  window.addEventListener('storage',e=>{
    if(e.key === tableKey || e.key === null) apply(readTable());
  });
  window.addEventListener('pageshow',e=>{ if(e.persisted) apply(readTable()); });
  window.addEventListener('tascabit-preferences-reset',()=>apply(readTable()));
}
