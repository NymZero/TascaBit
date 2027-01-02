import {HZ} from './racing-engine.mjs';
import {t} from './language.mjs';
import {watchErasure} from './clear-data.mjs';
import {readSlot,sameSlot,saveKey,storeSave,encodeSave,restoreEngine,advanceBoundary,withSaveLock} from './save-state.mjs';

const names={caterpillar:'Bruco',maze:'Labirinto',blocks:'Blocchi',patrol:'Pattuglia',
  bubble:'Bolle',bricks:'Mattoni',pinball:'Flipper',racing:'Corse',livefuse:'Dinamite'};

function make(tag, label, cls) {
  const el=document.createElement(tag);
  if (label) el.textContent=label;
  if (cls) el.className=cls;
  return el;
}

function promptForSave(id,slot,choose) {
  const {saved,recovered,damaged,conflict}=slot;
  const dialog=make('dialog',null,'saved-match');
  dialog.dataset.game=id;
  dialog.setAttribute('aria-labelledby','save-title');
  const label=conflict?'Partita modificata':damaged?'Salvataggio danneggiato':'Partita in sospeso';
  const title=make('h2',t(label));
  title.id='save-title';
  dialog.append(make('div',t(names[id]),'save-game'),title);
  function message(text){
    const note=make('p',t(text),'save-notice');
    note.id='save-notice';
    dialog.setAttribute('aria-describedby',note.id);
    dialog.append(note);
  }
  if (conflict) message('Un’altra scheda ha aggiornato o eliminato la partita. Qui il salvataggio è sospeso.');
  else if (damaged) message('La partita non è leggibile e non ci sono copie valide. Puoi eliminarla senza perdere il record.');
  else if (recovered) message('Il salvataggio più recente non è leggibile. Puoi riprendere dall’ultima copia valida.');
  else if (slot.stale) message('Un’altra scheda ha aggiornato la partita. È disponibile il salvataggio condiviso.');
  if (saved) {
    const s=saved.state;
    const stats=make('dl');
    function add(name,n){
      const entry=make('div');
      entry.append(make('dt',t(name)),make('dd',String(n)));
      stats.append(entry);
    }
    add('Punti',s.score);
    if (id==='racing') {
      add('Tappa',s.stage);
      add('Tempo',Math.ceil((s.deadline-s.ticks)/HZ)+' s');
    }
    if (s.level) add('Livello',s.level);
    if (s.wave) add('Ondata',s.wave);
    if (id==='blocks') add('Righe',s.lines);
    if (s.lives) add(id==='pinball'?'Palline':'Vite',s.lives);
    dialog.append(stats);
  }
  function close(){
    window.removeEventListener('keydown',shield,true);
    dialog.close?.();
    dialog.remove();
  }
  function action(label,cls,kind,question){
    const button=make('button',t(label),cls);
    button.type='button';
    button.addEventListener('click',()=>{
      if (question&&!window.confirm(t(question))) return;
      close();
      choose(kind);
    });
    dialog.append(button);
  }
  if (conflict) {
    action('Riapri il gioco','continue-save','reload');
    action('Continua senza salvare','restart-save','ignore');
  } else if (damaged) {
    action('Elimina salvataggio','restart-save','discard','Eliminare la partita danneggiata e la sua copia? Il record resterà invariato.');
  } else {
    action('Riprendi partita','continue-save','resume');
    action('Nuova partita','restart-save','new','Iniziare una nuova partita? Perderai quella in sospeso.');
  }
  const back=make('a',t('Torna alla scelta dei giochi'));
  back.href='index.html';
  dialog.append(back);
  function shield(event){event.stopPropagation();}
  dialog.addEventListener('cancel',e=>e.preventDefault());
  document.body.append(dialog);
  if (typeof dialog.showModal==='function') dialog.showModal();
  else {
    dialog.setAttribute('role','dialog');
    dialog.setAttribute('aria-modal','true');
    dialog.setAttribute('open','');
    dialog.classList.add('save-fallback');
    dialog.querySelector('button').focus();
  }
  window.addEventListener('keydown',shield,true);
  return close;
}

export function checkpoint(id,{state,phase,create,angle,resume,start,pause}) {
  watchErasure();
  let previous, active=false, lastPhase, next=0, closePrompt, warning;
  let ticket=0, fresh=false, conflict=false;
  function warn(message) {
    if (!document.body || warning===message) return;
    warning=message;
    const note=make('div',t(message),'save-warning');
    note.setAttribute('role','status');
    document.body.append(note);
    setTimeout(()=>note.remove(),4200);
  }
  function changed(){
    active=false;
    ticket++;
    if (conflict) return;
    conflict=true;
    pause?.();
    closePrompt?.();
    closePrompt=promptForSave(id,{conflict:true},kind=>{
      closePrompt=null;
      if (kind==='reload') window.location.reload();
    });
  }
  function save(urgent=false) {
    if (!active) return;
    const job=++ticket;
    lastPhase=phase();
    const ended=lastPhase==='over'||(id==='caterpillar'&&lastPhase==='won');
    let raw=null;
    try {
      if (!ended) raw=encodeSave(id,state(),angle?.());
    } catch {
      warn('Salvataggio non disponibile in questo browser.');
      return;
    }
    function commit(){
      if (job!==ticket||!active) return;
      const result=storeSave(id,raw,previous,fresh);
      if (result==='conflict') { changed(); return; }
      if (result==='unchanged') return;
      if (ended) active=false;
      if (result==='blocked'||result==='invalid') {
        warn('Salvataggio non disponibile in questo browser.');
        return;
      }
      fresh=false;
      const written=readSlot(id);
      if (written.raw!==raw || (result==='tab'&&written.stale)) { changed(); return; }
      previous=written;
      if (result==='tab') warn('Partita salvata solo per questa scheda.');
      else if (result==='single') warn('Partita salvata senza copia di sicurezza. Spazio insufficiente.');
      else warning=null;
    }
    // A closing page may freeze before a queued callback runs. Invalidate
    // pending callbacks and do one final synchronous revision check and write.
    if (urgent) commit();
    else withSaveLock(commit);
  }
  // A restart with a countdown abandons the previous match immediately.
  // Never save the countdown itself or erase a newer revision from another tab.
  function discard(){
    if (conflict) return true;
    active=false;
    ticket++;
    const result=storeSave(id,null,previous);
    if (result==='conflict') { changed(); return false; }
    if (result==='blocked') warn('Operazione incompleta. Controlla se il browser consente l’accesso ai dati del sito.');
    previous=readSlot(id);
    return true;
  }
  function begin(isNew=true){
    if (conflict) return;
    active=true;
    fresh=isNew;
    save();
  }
  function tick(now,running) {
    if (!active||(lastPhase===phase()&&(!running||now<next))) return;
    next=now+3000;
    save();
  }
  function offer(){
    if (active||conflict) return;
    closePrompt?.();
    closePrompt=null;
    previous=readSlot(id);
    const {saved}=previous;
    if (!saved&&!previous.damaged) {
      if (previous.stale) warn('La partita è stata eliminata in un’altra scheda.');
      return;
    }
    let loaded;
    if (saved) {
      try { loaded=create ? restoreEngine(create(),saved) : saved.state; }
      catch { previous.saved=null;previous.damaged=true; }
    }
    closePrompt=promptForSave(id,previous,kind=>{
      closePrompt=null;
      if (!sameSlot(readSlot(id),previous)) { offer(); return; }
      if (kind==='discard') {
        const result=storeSave(id,null,previous);
        if (result==='blocked') warn('Operazione incompleta. Controlla se il browser consente l’accesso ai dati del sito.');
        offer();
      } else if (kind==='new') start();
      else {
        advanceBoundary(loaded);
        resume(loaded,saved.angle,saved.state.phase);
        begin(false);
      }
    });
  }
  function reconcile(){
    if (sameSlot(readSlot(id),previous)) return;
    if (active||(id==='racing'&&phase()==='count')) changed();
    else if (!conflict) offer();
  }
  window.addEventListener('storage',e=>{
    if (e.key===null||e.key===saveKey(id)||e.key===saveKey(id)+'-backup') reconcile();
  });
  window.addEventListener('tascabit-saves-reset',()=>{
    if (active) changed();
    else if (!conflict) offer();
  });
  window.addEventListener('pagehide',()=>save(true));
  window.addEventListener('pageshow',e=>{if(e.persisted)reconcile();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)save(true);else reconcile();});
  document.addEventListener('click',e=>{
    if (e.target?.closest?.('a[href="index.html"]')) save(true);
  },true);
  offer();
  return {begin,save,tick,discard};
}
