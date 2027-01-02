import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {tables, setupTables, readTable} from '../dist/pinball-themes.mjs';
import {blockThemes} from '../dist/blocks-scenes.mjs';
import {brickThemes} from '../dist/brick-themes.mjs';
import {mazeThemes} from '../dist/maze-themes.mjs';
import {patrolThemes} from '../dist/patrol-themes.mjs';
import {themes as liveFuseThemes} from '../dist/livefuse-choice.mjs';
import {racingChoices,city,racingKey,saveRacingChoice} from '../dist/racing-choice.mjs';
import {bubbleThemes} from '../dist/bubble-themes.mjs';

const root = new URL('../dist/',import.meta.url);
const read = file => readFileSync(new URL(file,root),'utf8');
const home = read('index.html');
const icons = [...home.matchAll(/data-icon="([^"]+)"/g)].map(m=>m[1]);

class Element extends EventTarget {
  children=[];
  dataset={};
  classList={toggle:(name,on)=>{this[name]=on}};
  setAttribute(name,value){this[name]=value}
  append(...items){this.children.push(...items)}
  prepend(...items){this.children.unshift(...items)}
  remove(){}
  close(){}
  click(){this.dispatchEvent(new Event('click'))}
}
function page(){
  const nodes = new Map(), values = new Map();
  const get = id=>{
    if(!nodes.has(id)) nodes.set(id,new Element());
    return nodes.get(id);
  };
  const window = Object.assign(new EventTarget(),{scrollTo(){},matchMedia:()=>({matches:false})});
  const document = Object.assign(new EventTarget(),{
    documentElement:get('html'), head:get('head'), getElementById:get,
    querySelector:get, createElement:()=>new Element()
  });
  const localStorage = {getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
  return {get,window,document,localStorage,values,location:{search:''},navigator:{},URLSearchParams};
}

test('home selects all four layouts and remembers records and the most recent game',()=>{
  const context=page(), {get,document,values,window}=context;
  const cards=[...home.matchAll(/data-game="([^"]+)"/g)].map(([,game],i)=>{
    const card=new Element();
    card.dataset.game=game;
    card.querySelector=()=>get('score-'+game);
    values.set('tascabit-'+game+'-best',String(i+1));
    return card;
  });
  const choices=[...home.matchAll(/data-choice="([^"]+)"/g)].map(([,choice])=>{
    const button=new Element();
    button.dataset.choice=choice;
    button.querySelector=()=>({textContent:choice});
    return button;
  });
  assert.equal(cards.length,9);
  assert.deepEqual(choices.map(b=>b.dataset.choice).sort(),['classic','mini','recent','records']);
  get('nav').querySelectorAll=()=>cards;
  get('nav').querySelector=()=>cards.find(c=>c.featured)??null;
  get('picker').querySelectorAll=()=>choices;
  runInNewContext(read('arcade.js'),context);
  document.dispatchEvent(new Event('DOMContentLoaded'));
  for(const button of choices){
    button.click();
    assert.equal(get('html').dataset.theme,button.dataset.choice);
    assert.equal(values.get('tascabit-home-theme'),button.dataset.choice);
    assert.equal(button['aria-pressed'],'true');
  }
  choices.find(b=>b.dataset.choice==='recent').click();
  assert.equal(get('nav').querySelector().dataset.game,'blocks');
  for(const [i,card] of cards.entries()){
    assert.equal(card.querySelector().textContent,String(i+1));
    card.click();
    assert.equal(values.get('tascabit-last-game'),card.dataset.game);
    window.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}));
    assert.equal(get('nav').querySelector(),card);
  }
  values.clear();
  window.dispatchEvent(new Event('tascabit-preferences-reset'));
  assert.equal(get('html').dataset.theme,'mini');
  assert.ok(cards.every(c=>c.querySelector().textContent==='—'));
});

test('every game keeps Play disabled until its click handler and save slot are ready',()=>{
  const games=[...home.matchAll(/data-game="([^"]+)"/g)].map(([,game])=>game);
  assert.equal(games.length,9);
  for(const game of games){
    const html=read(game+'.html');
    const play=html.match(/<button\b[^>]*\bid="play"[^>]*>/)?.[0];
    assert.match(play,/\sdisabled\b/,game);
    const js=read(game+(game==='racing'?'.mjs':'.js'));
    const click=js.indexOf(game==='racing'?"play.addEventListener('click'":"$('play').addEventListener('click'");
    const slot=js.indexOf('const slot=checkpoint(');
    const enable=game==='racing'?js.indexOf('play.disabled=false;',slot):js.search(/\$\('play'\)\.disabled\s*=\s*false/);
    assert.ok(click>=0 && slot>=0 && enable>Math.max(click,slot),game);
  }
});

test('all eighteen game themes resolve to their own local artwork',()=>{
  const themes=[...tables,...blockThemes,...brickThemes,...mazeThemes,...patrolThemes,...bubbleThemes,...racingChoices,...liveFuseThemes];
  assert.equal(new Set(themes.map(t=>t.id)).size,18);
  for(const theme of themes){
    assert.equal(theme.id,liveFuseThemes.includes(theme)?(theme.name==='Miniera'?'mine':'factory'):theme===city?'metropolis':theme.name.toLowerCase().replaceAll(' ','-'));
    const path='assets/home/'+theme.id+(tables.includes(theme)?'':'-preview')+'.webp';
    assert.equal(readFileSync(new URL(path,root)).toString('ascii',8,12),'WEBP',path);
  }
});

test('Racing uses the same theme at home and in game, including after returning or resetting',async t=>{
  const {get,window,document,localStorage,values}=page();
  Object.assign(globalThis,{window,document,localStorage});
  t.after(()=>{delete globalThis.window;delete globalThis.document;delete globalThis.localStorage});
  const card=get('a.game.racing'),label=get('racing-name'),html=document.documentElement;
  card.querySelector=()=>label;
  html.lang='it';
  values.set(racingKey,'invalid');
  values.set('tascabit-racing-best','3021');
  values.set('tascabit-save-racing','saved');
  await import('../dist/racing-home.mjs');
  const [day,night]=get('racing-grid').children;
  assert.equal(html.dataset.racing,'riviera');
  assert.equal(day['aria-pressed'],'true');
  assert.equal(label.textContent,'Riviera');
  assert.equal(saveRacingChoice('invalid'),false);
  night.click();
  assert.equal(card.href,'racing.html');
  assert.equal(values.get(racingKey),'metropolis');
  assert.equal(label.textContent,'Metropoli');
  assert.equal(night['aria-pressed'],'true');
  assert.equal(day['aria-pressed'],'false');
  html.lang='en';
  window.dispatchEvent(new Event('tascabit-language-change'));
  assert.equal(night.children[0].src,'assets/home/metropolis-preview-en.webp');
  assert.equal(readFileSync(new URL(night.children[0].src,root)).toString('ascii',8,12),'WEBP');
  saveRacingChoice('riviera');
  window.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}));
  assert.equal(html.dataset.racing,'riviera');
  saveRacingChoice('metropolis');
  window.dispatchEvent(Object.assign(new Event('storage'),{key:racingKey}));
  assert.equal(html.dataset.racing,'metropolis');
  values.delete(racingKey);
  window.dispatchEvent(new Event('tascabit-preferences-reset'));
  assert.equal(html.dataset.racing,'riviera');
  localStorage.setItem=()=>{throw Error('Storage unavailable')};
  night.click();
  assert.equal(card.href,'racing.html?theme=metropolis');
  assert.match(get('racing-status').textContent,/solo qui/);
  day.click();
  assert.equal(card.href,'racing.html?theme=riviera');
  assert.equal(values.get('tascabit-racing-best'),'3021');
  assert.equal(values.get('tascabit-save-racing'),'saved');
});

test('pinball can switch among all four tables without changing the shared record',t=>{
  const {get,window,document,localStorage,values}=page();
  Object.assign(globalThis,{window,document,localStorage});
  t.after(()=>{delete globalThis.window;delete globalThis.document;delete globalThis.localStorage});
  values.set('tascabit-pinball-best','1400');
  let selected;
  setupTables(table=>{selected=table});
  assert.equal(selected.id,'plunder-tilt');
  assert.equal(tables[1].id,'rex-rebound');
  assert.equal(get('table-grid').children[1].children[1].textContent,'Rex Rebound');
  for(const [i,button] of get('table-grid').children.entries()){
    button.click();
    assert.equal(selected,tables[i]);
    assert.equal(readTable(),selected);
    assert.equal(document.documentElement.dataset.pinball,selected.id);
    assert.equal(button.children[0].src,'assets/home/'+selected.id+'.webp');
    assert.equal(values.get('tascabit-pinball-best'),'1400');
  }
});

function iconPage(context=page()){
  const {get,document}=context;
  const buttons=icons.map(icon=>Object.assign(new Element(),{dataset:{icon},textContent:icon}));
  get('icons').querySelectorAll=()=>buttons;
  const sections=[...home.matchAll(/<button id="([\w-]+-section)"[^>]*aria-controls="([\w-]+)"/g)]
    .map(([,id,panel])=>Object.assign(get(id),{getAttribute:name=>name==='aria-controls'?panel:null}));
  get('picker').querySelectorAll=selector=>selector==='.sections button[aria-controls]'?sections:[];
  runInNewContext(read('app-icon.js'),context);
  document.dispatchEvent(new Event('DOMContentLoaded'));
  return {...context,buttons};
}

test('the icon picker uses the sections present in the loaded home page',()=>{
  const {get}=iconPage();
  get('racing-section').click();
  assert.equal(get('racing-themes').hidden,false);
  assert.equal(get('themes').hidden,true);
  get('picker').dispatchEvent(new Event('close'));
  assert.equal(get('themes').hidden,false);
  assert.equal(get('racing-themes').hidden,true);
});

function assertIcon({get,document,buttons},id){
  assert.equal(document.head.children[0].href,id+'.webmanifest');
  assert.equal(get('link[rel="icon"]').href,'assets/icons/'+id+'-48.png');
  assert.equal(get('link[rel="apple-touch-icon"]').href,'assets/icons/'+id+'-180.png');
  assert.equal(get('icon-preview').src,'assets/icons/'+id+'-48.png');
  assert.equal(get('install').href,'installa-'+id+'.html');
  assert.equal(get('install-url').value,get('install').href);
  assert.deepEqual(buttons.filter(b=>b['aria-pressed']==='true').map(b=>b.dataset.icon),[id]);
}

test('Joystick is the default across the home, games and Apple fallback without saving a preference',()=>{
  const context=iconPage();
  assertIcon(context,'joystick');
  assert.equal(context.values.has('tascabit-app-icon'),false);
  for(const file of readdirSync(root).filter(name=>name.endsWith('.html')&&!name.startsWith('installa-'))){
    const html=read(file);
    assert.match(html,/<link rel="icon"[^>]+href="assets\/icons\/joystick-48\.png"/,file);
    assert.match(html,/<link rel="apple-touch-icon"[^>]+href="assets\/icons\/joystick-180\.png"/,file);
  }
  assert.deepEqual(readFileSync(new URL('apple-touch-icon.png',root)),
    readFileSync(new URL('assets/icons/joystick-180.png',root)));
});

test('the installation guide explains icon selection before both sets of instructions',()=>{
  const guide=home.slice(home.indexOf('id="install-guide"'),home.indexOf('id="guide-done"'));
  const note=guide.match(/<p class="icon-note">([^<]+) <strong>([^<]+)<\/strong>\.<\/p>/);
  assert.ok(note && note.index<guide.indexOf('id="steps-ios"') && note.index<guide.indexOf('id="steps-android"'));
  const en=JSON.parse(read('languages/en.json'));
  assert.equal(en[note[1]],'Before installing TascaBit, choose your icon in');
  assert.equal(en[note[2]],'Settings → App icon');
});

test('unknown launch and stored icon IDs use Joystick without saving an invalid choice',()=>{
  const key='tascabit-app-icon';
  for(const id of ['','unknown','Heart','heart.webmanifest','icons/heart','constructor']){
    const launch=page();
    launch.location.search='?icona='+encodeURIComponent(id);
    assertIcon(iconPage(launch),'joystick');
    assert.equal(launch.values.has(key),false);
    const stored=page();
    stored.values.set(key,id);
    assertIcon(iconPage(stored),'joystick');
    assert.equal(stored.values.get(key),id);
  }
});

test('a valid saved icon takes precedence and an invalid one can be seeded on launch',()=>{
  const key='tascabit-app-icon';
  for(const [stored,expected] of [['gamepad','gamepad'],['arcade-cabinet-v1','arcade-cabinet-v1'],['unknown','heart']]){
    const context=page();
    context.values.set(key,stored);
    context.location.search='?icona=heart';
    assertIcon(iconPage(context),expected);
    assert.equal(context.values.get(key),expected);
  }
});

test('restoring an invalid icon resets all paths and unknown picker options are ignored',()=>{
  const context=iconPage(), {buttons,values,window}=context;
  const key='tascabit-app-icon';
  buttons.find(b=>b.dataset.icon==='heart').click();
  const option=buttons.find(b=>b.dataset.icon==='gamepad');
  option.dataset.icon='unknown';
  option.click();
  assertIcon(context,'heart');
  assert.equal(values.get(key),'heart');
  values.set(key,'unknown');
  window.dispatchEvent(Object.assign(new Event('storage'),{key}));
  assertIcon(context,'joystick');
  values.set(key,'cabinato');
  window.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}));
  assertIcon(context,'cabinato');
  values.clear();
  window.dispatchEvent(new Event('tascabit-preferences-reset'));
  assertIcon(context,'joystick');
});

test('a launch icon works when storage is blocked and its warning survives language changes',()=>{
  const context=page();
  context.location.search='?icona=arcade-cabinet-v1';
  context.localStorage.getItem=context.localStorage.setItem=()=>{throw new Error('blocked')};
  const picker=iconPage(context);
  assertIcon(picker,'arcade-cabinet-v1');
  assert.match(picker.get('icon-status').textContent,/impedisce/);
  picker.window.dispatchEvent(new Event('tascabit-language-change'));
  assertIcon(picker,'arcade-cabinet-v1');
  assert.match(picker.get('icon-status').textContent,/impedisce/);
});

test('icon picker, install pages, standalone launches and manifest sizes agree',()=>{
  assert.equal(icons.length,5);
  assert.deepEqual(icons.map(id=>id+'.webmanifest').sort(),readdirSync(root).filter(f=>f.endsWith('.webmanifest')).sort());
  const context=iconPage(), {get,buttons,values}=context;
  for(const button of buttons){
    const id=button.dataset.icon;
    button.click();
    assert.equal(values.get('tascabit-app-icon'),id);
    assertIcon(context,id);
    const install=read(get('install').href);
    assert.ok(install.includes('href="'+id+'.webmanifest"'));
    const manifest=JSON.parse(read(id+'.webmanifest'));
    assert.equal(manifest.id,'/tascabit');
    assert.equal(manifest.name,'TascaBit');
    assert.equal(manifest.scope,'./');
    assert.equal(manifest.display,'standalone');
    assert.equal(manifest.start_url,'./index.html?icona='+id);
    assert.ok(install.includes('data-start="'+manifest.start_url+'"'));
    const launch=page();
    launch.location.search='?icona='+id;
    runInNewContext(read('app-icon.js'),launch);
    assert.equal(launch.values.get('tascabit-app-icon'),id);
    const paths=[get('link[rel="icon"]').href,get('link[rel="apple-touch-icon"]').href,...manifest.icons.map(icon=>icon.src)];
    for(const [i,size] of [48,180,192,512].entries()){
      assert.equal(paths[i],'assets/icons/'+id+'-'+size+'.png');
      const png=readFileSync(new URL(paths[i],root));
      assert.equal(png.readUInt32BE(16),size);
      assert.equal(png.readUInt32BE(20),size);
      if(i<2)assert.ok(install.includes('href="'+paths[i]+'"'));
      else assert.equal(manifest.icons[i-2].sizes,size+'x'+size);
    }
    assert.equal(redirect(manifest.start_url,true),manifest.start_url);
    assert.equal(redirect(manifest.start_url,false),undefined);
  }
  assert.equal(redirect('./index.html?icona=invalid',true),undefined);
  assert.equal(redirect('./index.html?icona=heart&extra=1',true),undefined);
});

function redirect(start,standalone,framed=false){
  const window={};
  window.self=window;
  window.top=framed?{}:window;
  window.matchMedia=()=>({matches:false});
  const document={documentElement:{},currentScript:{dataset:{start}}};
  let url;
  runInNewContext(read('guard.js'),{window,document,navigator:{standalone},location:{replace:v=>{url=v}}});
  if(framed){
    assert.equal(document.documentElement.hidden,true);
    assert.equal(document.documentElement.inert,true);
  }
  return url;
}

test('all pages keep their frame guard, local content policy and referrer protection',()=>{
  assert.equal(redirect('./index.html?icona=heart',true,true),undefined);
  for(const file of readdirSync(root).filter(name=>name.endsWith('.html'))){
    const html=read(file);
    assert.match(html,/src="guard.js"/);
    assert.match(html,/name="referrer" content="no-referrer"/);
    const policy=html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
    assert.ok(read('_headers').includes(policy+"; frame-ancestors 'none'"));
  }
});

test('Live Fuse covers, translations and theme choice follow the active cabinet',async t=>{
  const {get,window,document,localStorage,values}=page();
  Object.assign(globalThis,{window,document,localStorage});
  t.after(()=>{for(const key of ['window','document','localStorage'])delete globalThis[key]});
  const card=get('a.game.livefuse'),label=get('livefuse-name');
  card.querySelector=()=>label;
  const en=JSON.parse(read('languages/en.json'));
  values.set('tascabit-livefuse-theme','untrusted');
  await import('../dist/livefuse-home.mjs');
  assert.equal(document.documentElement.dataset.livefuse,'mine');
  for(const [i,choice] of liveFuseThemes.entries()){
    const btn=get('livefuse-grid').children[i];
    btn.click();
    assert.equal(values.get('tascabit-livefuse-theme'),choice.id);
    assert.equal(label.textContent,choice.name);
    assert.ok(en[choice.detail]&&en[choice.name]);
    for(const suffix of ['','-preview','-icon']){
      const path='assets/home/'+choice.id+suffix+'.webp';
      assert.equal(readFileSync(new URL(path,root)).toString('ascii',8,12),'WEBP');
    }
  }
  localStorage.setItem=()=>{throw Error('disabled')};
  get('livefuse-grid').children[0].click();
  assert.equal(card.href,'livefuse.html?theme=mine');
  window.dispatchEvent(Object.assign(new Event('pageshow'),{persisted:true}));
  assert.equal(document.documentElement.dataset.livefuse,'factory');
  values.clear();
  window.dispatchEvent(new Event('tascabit-preferences-reset'));
  assert.equal(document.documentElement.dataset.livefuse,'mine');
});
