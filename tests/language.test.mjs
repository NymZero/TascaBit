import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {resolveLanguage} from '../dist/language.mjs';

const root = new URL('../dist/',import.meta.url);
const en = JSON.parse(readFileSync(new URL('languages/en.json', root)));
const key = 'tascabit-language';

test('device locale is used only in automatic mode', () => {
  for (const locale of ['it','it-IT','it-CH','IT','it_IT']) assert.equal(resolveLanguage('auto',locale),'it');
  for (const locale of ['en-US','fr','de-CH','itx',undefined]) assert.equal(resolveLanguage('auto',locale),'en');
  assert.equal(resolveLanguage('it','en'),'it');
  assert.equal(resolveLanguage('en','it'),'en');
});

test('translation placeholders and page entry points', () => {
  const fields = s => (s.match(/\{\d+\}/g)||[]).sort();
  for (const [source,translation] of Object.entries(en)) {
    assert.ok(translation.trim(),source);
    assert.deepEqual(fields(source),fields(translation),source);
  }
  for(const name of readdirSync(root).filter(name=>name.endsWith('.html'))){
    const html = readFileSync(new URL(name,root),'utf8');
    assert.match(html,/type="module" src="language.mjs"/,name);
    assert.match(html,/connect-src 'self'/,name);
  }
});

let serial=0;
async function page(ctx, {locale='it-IT',saved,blocked=false,fail=false,game=false}={}) {
  const window = new EventTarget();
  window.top = window.self = window;
  const store = entries => {
    const data = new Map(entries);
    return {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  };
  const localStorage = store([[key,saved],['tascabit-caterpillar-best','210'],['tascabit-home-theme','classic']]);
  if(blocked) localStorage.setItem=()=>{throw Error('Storage blocked')};
  const sessionStorage=store();
  Object.assign(window,{localStorage,sessionStorage});
  const navigator = {language:locale};
  const control = new EventTarget(), status={};
  const label={data:'  Impostazioni ',parentElement:{closest:()=>false},isConnected:true};
  const attribute={value:'Metti in pausa',getAttribute(){return this.value},setAttribute(_,v){this.value=v}};
  const document = {
    documentElement:{lang:'it'},
    getElementById:id=>game?null:({'language':control,'language-status':status})[id],
    createTreeWalker(){const nodes=[label];return {nextNode:()=>nodes.shift()}},
    querySelectorAll:selector=>selector==='[aria-label]'?[attribute]:[]
  };
  let requests=0;
  async function fetch(url) {
    requests++;
    assert.equal(url.href,new URL('languages/en.json',root).href);
    return {ok:!fail,json:async()=>en};
  }
  for (const [name,value] of Object.entries({window,document,NodeFilter:{SHOW_TEXT:4},localStorage,sessionStorage,navigator,fetch})){
    const original=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{value,configurable:true});
    ctx.after(()=>{ if(original)Object.defineProperty(globalThis,name,original);else delete globalThis[name] });
  }
  const {t}=await import('../dist/language.mjs?test='+ ++serial);
  const tick=()=>new Promise(resolve=>setImmediate(resolve));
  async function change(choice){control.value=choice;control.dispatchEvent(new Event('change'));await tick()}
  return {t,window,navigator,label,control,status,localStorage,sessionStorage,attribute,document,change,tick,requests:()=>requests};
}

test('switches in place, keeps original whitespace and accessible labels, reuses English', async ctx=>{
  const p=await page(ctx);
  assert.equal(p.control.value,'auto');
  assert.equal(p.requests(),0);
  await p.change('en');
  assert.equal(p.label.data,'  Settings ');
  assert.equal(p.document.documentElement.lang,'en');
  assert.equal(p.attribute.value,'Pause');
  assert.equal(p.t('Livello {0}',3),'Level 3');
  assert.equal(p.localStorage.getItem(key),'en');
  assert.equal(p.status.textContent,'Language updated.');
  await p.change('it');
  assert.equal(p.label.data,'  Impostazioni ');
  assert.equal(p.attribute.value,'Metti in pausa');
  assert.equal(p.t('Livello {0}',3),'Livello 3');
  p.navigator.language='fr-FR';
  p.window.dispatchEvent(new Event('languagechange'));
  await p.tick();
  assert.equal(p.document.documentElement.lang,'it');
  await p.change('auto');
  assert.equal(p.document.documentElement.lang,'en');
  assert.equal(p.requests(),1);
  assert.equal(p.localStorage.getItem(key),'auto');
  assert.equal(p.localStorage.getItem('tascabit-caterpillar-best'),'210');
  assert.equal(p.localStorage.getItem('tascabit-home-theme'),'classic');
});
test('game pages apply saved English before rendering',async ctx=>{
  const p=await page(ctx,{saved:'en',game:true});
  assert.equal(p.document.documentElement.lang,'en');
  assert.equal(p.t('Livello {0} · {1} punti',4,580),'Level 4 · 580 points');
  for (const title of ['Bruco','Mattoni','Flipper','Pattuglia','Blocchi','Bolle','Labirinto'])
    assert.notEqual(p.t(title),title);
});
test('reset follows the device, invalid overrides are ignored',async ctx=>{
  const p=await page(ctx,{locale:'fr',saved:'invalid'});
  assert.equal(p.control.value,'auto');
  assert.equal(p.document.documentElement.lang,'en');
  await p.change('it');
  p.localStorage.removeItem(key);
  p.window.dispatchEvent(new Event('tascabit-preferences-reset'));
  await p.tick();
  assert.equal(p.control.value,'auto');
  assert.equal(p.document.documentElement.lang,'en');
});
test('blocked storage uses the current tab',async ctx=>{
  const p=await page(ctx,{blocked:true});
  await p.change('en');
  assert.equal(p.sessionStorage.getItem(key),'en');
  assert.match(p.status.textContent,/tab only/);
});
test('unavailable English keeps Italian usable without changing preferences',async ctx=>{
  const p=await page(ctx,{saved:'it',fail:true});
  await p.change('en');
  assert.equal(p.control.value,'it');
  assert.equal(p.localStorage.getItem(key),'it');
  assert.equal(p.document.documentElement.lang,'it');
  assert.match(p.status.textContent,/Riprova/);
});
