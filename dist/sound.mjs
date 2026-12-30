// One sound preference shared by all games.
const key = 'tascabit-sound';
function readSound() {
  try {
    const tab = sessionStorage.getItem(key);
    if (tab === 'on' || tab === 'off') return tab === 'on';
  } catch {}
  try {
    return localStorage.getItem(key) !== 'off';
  } catch { return true; }
}

export function createCabinet(button, effect, feedback, setting = false) {
  let enabled = readSound(), ctx, bus, noise, background = document.hidden;
  let localOnly = false, layer;
  const active = new Set();

  function paint() {
    button.setAttribute(setting ? 'aria-checked' : 'aria-pressed', String(enabled));
  }

  // Safari needs a gesture in the page where the sound will play.
  function unlock() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!enabled || background || document.hidden || !Context) return;
    try {
      if (!ctx || ctx.state === 'closed') {
        if (ctx) stop();
        ctx = new Context();
        bus = ctx.createGain();
        bus.gain.value = .45;
        bus.connect(ctx.destination);
        noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * .15), ctx.sampleRate);
        const data = noise.getChannelData(0);
        // Keep the noise buffer independent of game randomness.
        let seed = 1987;
        for (let i=0; i<data.length; i++) {
          seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
          data[i] = seed / 2147483648 - 1;
        }
      }
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(()=>{});
    } catch { /* Audio availability never gates the game. */ }
  }

  function hit(freq,end,duration,volume,type='sine',delay=0) {
    const t=ctx.currentTime+delay;
    const gain=ctx.createGain();
    const src=type==='noise'?ctx.createBufferSource():ctx.createOscillator();
    if(type==='noise')src.buffer=noise;
    else{
      src.type=type;
      src.frequency.setValueAtTime(freq,t);
      src.frequency.exponentialRampToValueAtTime(end,t+duration);
    }
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.linearRampToValueAtTime(volume,t+.002);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    src.connect(gain);gain.connect(bus);
    src.onended=()=>{active.delete(src);src.disconnect();gain.disconnect()};
    src.start(t);src.stop(t+duration+.01);
    active.add(src);
  }

  function audible() {
    return ctx && enabled && !background && !document.hidden && ctx.state !== 'closed';
  }

  function play(type, detail) {
    if (!audible()) return;
    try { effect(hit, type, detail, ctx.currentTime); } catch { /* Optional feedback. */ }
  }

  // A continuous sound shares the gesture unlock, master volume and all
  // stop paths with short cues. Only its owner updates it while playing.
  function sustain(create, state) {
    if (!audible() || ctx.state !== 'running' || layer === false) return;
    try {
      layer ??= create(ctx, bus, hit);
      layer.update(state);
    } catch {
      // Keep short effects available if a browser lacks a required node.
      try { layer?.stop(); } catch {}
      layer = false;
    }
  }

  function stop() {
    if (layer) {
      try { layer.stop(); } catch {}
    }
    layer = undefined;
    for (const src of active) {
      try { src.stop(); src.disconnect(); } catch {}
    }
    active.clear();
  }

  function sleep() {
    background = true;
    stop();
    try { if (ctx?.state === 'running') ctx.suspend().catch(()=>{}); } catch {}
  }
  function wake() { background = document.hidden; }
  function sync() {
    if (localOnly) return;
    enabled = readSound();
    if (!enabled) stop();
    paint();
  }
  function toggle() {
    enabled = !enabled;
    const value = enabled ? 'on' : 'off';
    try {
      localStorage.setItem(key, value);
      try { sessionStorage.removeItem(key); } catch {}
      localOnly = false;
    } catch {
      try { sessionStorage.setItem(key, value); localOnly = false; }
      catch { localOnly = true; }
    }
    paint();
    if (enabled) { unlock(); play(feedback); }
    else stop();
  }

  paint();
  button.addEventListener('click', toggle);
  if (!setting) {
    for (const name of ['pointerdown','touchend','keydown','click']) {
      document.addEventListener(name, e => {
        if (!e.composedPath().includes(button) && ctx?.state !== 'running') unlock();
      }, {capture:true, passive:true});
    }
  }
  document.addEventListener('visibilitychange', () => document.hidden ? sleep() : wake());
  window.addEventListener('blur',sleep);
  window.addEventListener('pagehide',sleep);
  window.addEventListener('focus',wake);
  window.addEventListener('pageshow',() => { wake(); sync(); });
  window.addEventListener('storage',e=>{
    if (e.key === key || e.key === null) { localOnly=false;sync(); }
  });
  window.addEventListener('tascabit-preferences-reset',()=>{
    try { sessionStorage.removeItem(key); } catch {}
    localOnly=false;
    sync();
  });
  return {get enabled(){return enabled},unlock,play,sustain,stop};
}

const control = globalThis.document?.getElementById?.('sound-setting');
if (control?.id === 'sound-setting') createCabinet(control, hit=>hit(420,820,.135,.21,'triangle'), 'test', true);
