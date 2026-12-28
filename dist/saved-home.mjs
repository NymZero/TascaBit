import {t} from './language.mjs';
import {readSlot} from './save-state.mjs';

const badges=[...document.querySelectorAll('a.game[data-game]')].map(card=>{
  const badge=document.createElement('span');
  badge.className='save-badge';
  badge.setAttribute('role','img');
  card.append(badge);
  return {badge,id:card.dataset.game};
});
function refresh(){
  for (const {badge,id} of badges) {
    badge.hidden=!readSlot(id).saved;
    badge.setAttribute('aria-label',t('Partita in sospeso'));
    badge.title=t('Partita in sospeso');
  }
}
window.addEventListener('pageshow',refresh);
window.addEventListener('tascabit-saves-reset',refresh);
window.addEventListener('storage',e=>{if(e.key===null||e.key.startsWith('tascabit-save-'))refresh();});
window.addEventListener('tascabit-language-change',refresh);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
refresh();
