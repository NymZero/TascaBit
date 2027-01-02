import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = file => readFileSync(new URL('../dist/'+file,import.meta.url), 'utf8');
const html = read('index.html');
const seen = 'tascabit-install-guide-seen';
const announced = 'tascabit-new-game-seen';
const updateSeen = 'tascabit-game-update-seen';
const [announcement] = html.matchAll(/<a [^>]*data-game="([^"]+)"[^>]*data-announce="([^"]+)"/g);
const version = announcement[0].match(/data-update="([^"]+)"/)?.[1];
function load({local=new Map(),session=new Map(),android=false,iosApp=false,androidApp=false,
               framed=false,hidden=false,game=announcement[1],release=version,language}={}) {
  const events = [];
  let update;
  class MutationObserver {
    constructor(render){this.render=render}
    observe(target){assert.equal(target,card);update=this.render}
    disconnect(){update=null}
  }
  class Element extends EventTarget {
    open=false;
    setAttribute(k,v){this[k]=v}
    showModal(){assert.equal(this.open,false);this.open=true}
    close(){this.open=false;this.dispatchEvent(new Event('close'))}
    focus(){events.push('focus '+this.id)}
    click(){this.dispatchEvent(new Event('click'))}
    getBoundingClientRect(){return {top:10,left:10,bottom:400,right:340}}
  }
  const el=Object.fromEntries([...html.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g)]
    .map(([tag,id])=>[id,Object.assign(new Element(),{id,hidden:/\bhidden\b/.test(tag)})]));
  const touch={href:'assets/icons/gamepad-180.png'};
  const markup=html.split('data-game="'+game+'"')[1]?.split('</a>')[0];
  const label=key=>{
    const value=markup?.split('class="'+key+'">')[1]?.split('<')[0]??game;
    return language?.t(value)??value;
  };
  const theme={textContent:label('description')};
  const card=Object.assign(new Element(),{
    dataset:{game,update:release,announce:announcement[2]},
    querySelector:key=>key==='.name'?{textContent:label('name')}:theme
  });
  card.addEventListener('click',()=>events.push([game,el['new-game'].open]));
  const document=Object.assign(new EventTarget(),{
    hidden,
    getElementById:id=>el[id],
    querySelector(selector){
      if(selector==='nav a[data-game][data-announce]')return game?card:null;
      assert.equal(selector,'link[rel="apple-touch-icon"]');return touch
    }
  });
  const navigator={standalone:iosApp,userAgent:android?'Android':'iPhone'};
  const storage=map=>({
    getItem:k=>map.get(k)??null,
    setItem:(k,v)=>map.set(k,v)
  });
  const window=Object.assign(new EventTarget(),{matchMedia:()=>({matches:androidApp}),TascaBitLanguage:language});
  for(const [key,map] of [['localStorage',local],['sessionStorage',session]]){
    Object.defineProperty(window,key,{get(){
      if(!map)throw Error('Storage disabled');
      return storage(map);
    }});
  }
  window.self=window;
  window.top=framed?{}:window;
  const dialog=el['settings-menu'];
  for(const id of ['theme','icon-section','privacy-section']){
    el[id].addEventListener('click',()=>events.push([id,dialog.open]));
  }
  runInNewContext(read('settings.mjs'),{window,document,navigator,MutationObserver});
  return {el,dialog,events,touch,document,window,notice:el['new-game'],
    changeTheme(name){theme.textContent=name;update?.()}};
}

test('first opening shows iOS steps once, preserves data, and supports Android too',()=>{
  const existing=[['tascabit-caterpillar-best','230'],['tascabit-app-icon','gamepad'],['tascabit-home-theme','recent']];
  const local=new Map(existing);
  const {el,dialog}=load({local});
  assert.equal(dialog.open,true);
  assert.equal(el['install-guide'].hidden,false);
  assert.equal(el['settings-list'].hidden,true);
  assert.equal(el['guide-icon'].src,'assets/icons/gamepad-180.png');
  assert.equal(el['steps-ios'].hidden,false);
  assert.equal(el['steps-android'].hidden,true);
  el['guide-android'].click();
  assert.equal(el['steps-android'].hidden,false);
  assert.equal(el['steps-ios'].hidden,true);
  assert.equal(el['guide-android']['aria-pressed'],'true');
  assert.equal(el['guide-ios']['aria-pressed'],'false');
  assert.deepEqual([...local],[...existing,[seen,'1']]);
  el['guide-done'].click();
  assert.equal(dialog.open,false);
  assert.equal(load({local}).dialog.open,false);
});

test('Android defaults to Chrome, dismissal never repeats, settings can reopen and go back',()=>{
  const local=new Map();
  const {el,dialog,events}=load({android:true,local});
  assert.equal(el['steps-android'].hidden,false);
  el['settings-close'].click();
  assert.equal(load({android:true,local}).dialog.open,false);
  el.settings.click();
  assert.equal(el['settings-list'].hidden,false);
  el['open-guide'].click();
  assert.equal(el['settings-back'].hidden,false);
  assert.equal(el['guide-hint'].hidden,true);
  el['settings-back'].click();
  assert.equal(el['install-guide'].hidden,true);
  assert.equal(events.at(-1),'focus open-guide');
  dialog.dispatchEvent(Object.assign(new Event('click'),{clientX:0,clientY:20}));
  assert.equal(dialog.open,false);
});

test('installed apps skip the notice and keep manual access with their current icon',()=>{
  for(const params of [{iosApp:true},{androidApp:true,android:true}]){
    const {el,dialog,touch}=load(params);
    assert.equal(dialog.open,false);
    touch.href='assets/icons/heart-180.png';
    el.settings.click();
    assert.equal(el['settings-preview'].src,touch.href);
    el['open-guide'].click();
    assert.equal(dialog.open,true);
    assert.equal(el['guide-icon'].src,touch.href);
    assert.equal(el['steps-android'].hidden,!params.android);
  }
});

test('shortcuts close settings before opening the existing personalization dialog',()=>{
  const {el,events}=load({iosApp:true});
  for(const panel of ['icon','privacy']){
    el.settings.click();
    el['settings-'+panel].click();
    assert.deepEqual(events.slice(-3),[['theme',false],[panel+'-section',false],'focus '+panel+'-section']);
  }
});

test('blocked storage uses the tab or a manual guide, never a repeated prompt',()=>{
  const session=new Map();
  assert.equal(load({local:null,session}).dialog.open,true);
  assert.equal(load({local:null,session}).dialog.open,false);
  const {el,dialog}=load({local:null,session:null});
  assert.equal(dialog.open,false);
  el.settings.click();
  el['open-guide'].click();
  assert.equal(dialog.open,true);
  assert.equal(el['steps-ios'].hidden,false);
});

test('framed home stays inert and writes nothing',()=>{
  const local=new Map();
  const {el,dialog}=load({local,framed:true});
  assert.equal(dialog.open,false);
  assert.equal(el.settings.hidden,true);
  assert.equal(local.size,0);
});

test('new games still use their own announcement history',()=>{
  const local=new Map([[seen,'1'],[updateSeen,'bubble@1.2.0']]);
  const open=game=>load({local,game,release:null});
  const first=open('racing');
  assert.equal(first.notice.open,true);
  assert.equal(first.el['new-game-kind'].textContent,'Nuovo gioco');
  assert.equal(first.el['new-game-title'].textContent,'Corse');
  first.el['new-game-play'].click();
  assert.deepEqual(first.events,[['racing',false]]);
  assert.equal(open('racing').notice.open,false);
  assert.equal(open('next').notice.open,true);
  assert.equal(open('next').notice.open,false);
  assert.equal(local.get(announced),'next');
  assert.equal(local.get(updateSeen),'bubble@1.2.0');
});

test('a returning player sees Live Fuse once without losing the Bubbles update or saved game',()=>{
  const local=new Map([[seen,'1'],[announced,'racing'],[updateSeen,'bubble@1.2.0'],['tascabit-save-bubble','saved']]);
  const ui=load({local});
  assert.equal(ui.notice.open,true);
  assert.equal(ui.el['new-game-title'].textContent,'Dinamite');
  assert.equal(ui.el['new-game-theme'].textContent,'Miniera');
  assert.equal(ui.el['new-game-info'].textContent,announcement[2]);
  ui.el['new-game-close'].click();
  assert.equal(load({local}).notice.open,false);
  assert.equal(local.get(announced),'livefuse');
  assert.equal(local.get(updateSeen),'bubble@1.2.0');
  assert.equal(local.get('tascabit-save-bubble'),'saved');
});

test('each major game update still appears once and leaves the new game history intact',()=>{
  const local=new Map([[seen,'1'],[announced,'livefuse'],['tascabit-save-bubble','saved']]);
  const open=release=>load({local,game:'bubble',release});
  const ui=open('1.2.0');
  assert.equal(ui.notice.open,true);
  assert.equal(ui.el['new-game-kind'].textContent,'Aggiornamento');
  assert.equal(ui.el['new-game-title'].textContent,'Bolle');
  assert.equal(ui.el['new-game-cover'].className,'bubble');
  ui.changeTheme('Moon Fair');
  assert.equal(ui.el['new-game-theme'].textContent,'Moon Fair');
  assert.equal(local.get(updateSeen),'bubble@1.2.0');
  ui.el['new-game-play'].click();
  assert.deepEqual(ui.events,[['bubble',false]]);
  assert.equal(open('1.2.0').notice.open,false);
  assert.equal(open('1.3.0').notice.open,true);
  assert.equal(open('1.3.0').notice.open,false);
  assert.equal(local.get(announced),'livefuse');
  assert.equal(local.get('tascabit-save-bubble'),'saved');
});

test('one Live Fuse announcement after the install guide, independent of theme',()=>{
  assert.equal(announcement[1],'livefuse');
  assert.equal(version,undefined);
  assert.equal([...html.matchAll(/data-announce=/g)].length,1);
  const local=new Map();
  const first=load({local});
  assert.equal(first.dialog.open,true);
  first.el['guide-done'].click();
  assert.equal(first.notice.open,false);
  assert.equal(local.has(announced),false);
  const next=load({local});
  assert.equal(next.dialog.open,false);
  assert.equal(next.notice.open,true);
  assert.equal(local.get(announced),'livefuse');
  assert.equal(next.el['new-game-kind'].textContent,'Nuovo gioco');
  assert.equal(next.el['new-game-title'].textContent,'Dinamite');
  assert.equal(next.el['new-game-cover'].className,'livefuse');
  next.changeTheme('Fabbrica');
  assert.equal(next.el['new-game-theme'].textContent,'Fabbrica');
  next.el['new-game-close'].click();
  assert.equal(next.notice.open,false);
  assert.deepEqual(next.events,[]);
  local.set('tascabit-home-theme','recent');
  assert.equal(load({local}).notice.open,false);
  assert.equal(load({local,game:'next'}).notice.open,true);
  assert.equal(load({local,game:'next'}).notice.open,false);
});

test('standalone offers the game once and delegates play to its existing card',()=>{
  for(const mode of [{iosApp:true},{androidApp:true}]){
    const local=new Map([['tascabit-save-bubble','saved']]);
    const ui=load({...mode,local});
    assert.equal(ui.notice.open,true);
    assert.equal(ui.dialog.open,false);
    assert.equal(local.has(seen),false);
    ui.el['new-game-play'].click();
    assert.deepEqual(ui.events,[['livefuse',false]]);
    assert.equal(local.get('tascabit-save-bubble'),'saved');
    assert.equal(load({...mode,local}).notice.open,false);
  }
});

test('waits for the selected language and a visible page, without covering an open menu',async()=>{
  const en=JSON.parse(read('languages/en.json'));
  const language={ready:Promise.resolve(),t:s=>en[s]};
  for(const label of ['Nuovo gioco','Aggiornamento',announcement[2],'Chiudi','Prova ora'])assert.ok(en[label]);
  const local=new Map([[seen,'1']]);
  const ui=load({local,hidden:true,language});
  await language.ready;
  assert.equal(local.has(announced),false);
  ui.document.hidden=false;
  ui.document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(ui.el['new-game-kind'].textContent,'New game');
  assert.equal(ui.el['new-game-title'].textContent,'Live Fuse');
  assert.equal(ui.el['new-game-theme'].textContent,'Mine');
  assert.equal(ui.el['new-game-info'].textContent,en[announcement[2]]);
  ui.window.dispatchEvent(new Event('pagehide'));
  assert.equal(ui.notice.open,false);
  for(const id of ['picker','settings-menu']){
    const data=new Map([[seen,'1']]);
    const other=load({local:data,language});
    other.el[id].open=true;
    await language.ready;
    assert.equal(data.has(announced),false);
    assert.equal(other.notice.open,false);
  }
});

test('backdrop dismissal, session fallback and unavailable storage never cause a nag loop',()=>{
  const session=new Map([[seen,'1']]);
  const ui=load({local:null,session});
  assert.equal(ui.notice.open,true);
  ui.notice.dispatchEvent(Object.assign(new Event('click'),{clientX:0,clientY:20}));
  assert.equal(ui.notice.open,false);
  assert.equal(load({local:null,session}).notice.open,false);
  assert.equal(load({local:null,session:null}).notice.open,false);
  assert.equal(load({game:null,iosApp:true}).notice.open,false);
});
