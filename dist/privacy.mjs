import {t} from './language.mjs';
import {resetRecords} from './record.mjs';
import {resetPreferences,clearData,watchErasure} from './clear-data.mjs';

watchErasure();
const status = document.getElementById('privacy-status');
function bind(id, question, reset, event, result) {
  const button = document.getElementById(id);
  button.addEventListener('click', async () => {
    status.textContent = '';
    if (!window.confirm(t(question))) return;
    button.disabled = true;
    try {
      await reset();
      status.textContent = t(result);
    } catch {
      status.textContent = t('Operazione incompleta. Controlla se il browser consente l’accesso ai dati del sito.');
    } finally {
      button.disabled = false;
      if (event) window.dispatchEvent(new Event(event));
    }
  });
}

bind('reset-records',
  'Azzerare i record di tutti i giochi in questo browser? Le partite e le preferenze resteranno invariate. Riprendendo una partita, il record si aggiornerà solo dopo aver guadagnato altri punti.',
  resetRecords, 'tascabit-records-reset', 'Record azzerati.');
bind('reset-settings',
  'Ripristinare la lingua, i temi della home e dei giochi, icona, comandi e audio e dimenticare l’ultimo gioco? Non si può annullare. I record resteranno invariati.',
  resetPreferences, 'tascabit-preferences-reset', 'Preferenze ripristinate. Riapri i giochi per applicarle.');
bind('delete-saves',
  'Eliminare le partite salvate di tutti i giochi e le relative copie di sicurezza in questo browser? Non si può annullare. Record e preferenze resteranno invariati.',
  () => clearData(), null, 'Partite salvate e copie di sicurezza eliminate.');
bind('delete-all',
  'Cancellare tutti i dati di TascaBit in questo browser? Perderai partite, copie di sicurezza, record e preferenze. La guida iniziale e gli avvisi di nuovi giochi e aggiornamenti potranno ricomparire. Non si può annullare.',
  () => clearData(true), null, 'Dati dell’app cancellati. Riapri i giochi per applicare le preferenze predefinite.');
