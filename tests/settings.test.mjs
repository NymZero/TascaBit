import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = file => readFileSync(new URL('../dist/'+file,import.meta.url), 'utf8');
const html = read('index.html');
const seen = 'tascabit-install-guide-seen';
function load({local=new Map(),session=new Map(),android=false,iosApp=false,androidApp=false,framed=false}={}) {
  const events = [];
  class Element extends EventTarget {
    open=false;
    setAttribute(k,v){this[k]=v}
    showModal(){assert.equal(this.open,false);this.open=true}
    close(){this.open=false}
    focus(){events.push('focus '+this.id)}
    click(){this.dispatchEvent(new Event('click'))}
    getBoundingClientRect(){return {top:10,left:10,bottom:400,right:340}}
  }
  const el=Object.fromEntries([...html.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g)]
    .map(([tag,id])=>[id,Object.assign(new Element(),{id,hidden:/\bhidden\b/.test(tag)})]));
  const touch={href:'assets/icons/gamepad-180.png'};
  const document={
    getElementById:id=>el[id],
    querySelector(selector){assert.equal(selector,'link[rel="apple-touch-icon"]');return touch}
  };
  const navigator={standalone:iosApp,userAgent:android?'Android':'iPhone'};
  const storage=map=>({
    getItem:k=>map.get(k)??null,
    setItem:(k,v)=>map.set(k,v)
  });
  const window={matchMedia:()=>({matches:androidApp})};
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
  runInNewContext(read('settings.mjs'),{window,document,navigator});
  return {el,dialog,events,touch};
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
