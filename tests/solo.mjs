import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {Worker as Thread} from 'node:worker_threads';import vm from 'node:vm';
import {Chess} from '../vendor/chess.js';import {profile,LEVELS,normalMove,computerTurn} from '../src/solo.mjs';
import host from '../dist/server/index.js';
const data=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
async function asset(path){const r=await host.fetch(new Request('https://riftboard.test'+path),{});assert.equal(r.status,200);return r.text()}
const engine=data(await asset('/solo-engine.mjs')),config=data(await asset('/solo.mjs'));
const worker=data((await asset('/solo-worker.mjs')).replace('./solo-engine.mjs',engine).replace('./solo.mjs',config));
const bridge=`const {parentPort}=require('node:worker_threads');global.self={postMessage:data=>parentPort.postMessage(data)};import('${worker}').then(()=>parentPort.on('message',data=>self.onmessage({data})))`;
function actual(){const t=new Thread(bridge,{eval:true});const w={postMessage:v=>t.postMessage(v),terminate:()=>void t.terminate()};t.on('message',v=>w.onmessage?.({data:v}));t.on('error',e=>w.onerror?.(e));return w}
function pick(g,level){return new Promise((resolve,reject)=>computerTurn({makeWorker:actual},g.fen(),level,{choose:x=>resolve(normalMove(x,g.moves({verbose:true}))),error:()=>reject(Error('No engine candidate'))}))}
test('ten genuinely distinct, ordered, bounded search profiles',()=>{
 assert.equal(LEVELS.length,10);assert.equal(new Set(LEVELS.map(x=>[x.depth,x.q,x.variety].join(','))).size,10);
 assert.equal(profile(0).level,1);assert.equal(profile(100).level,10);assert(LEVELS.every((p,i)=>p.ms<=2000&&(!i||p.ms>LEVELS[i-1].ms)));
});
test('bundled production worker and real engine return playable replies at all ten levels',async()=>{
 const g=new Chess();g.move('e4');for(let n=1;n<=10;n++){const m=await pick(g,n);assert(m,'level '+n);const test=new Chess(g.fen());assert(test.move(m));}
});
test('real engine sees forced mate; illegal suggestions are never converted; promotion maps to a queen',async()=>{
 const g=new Chess('7k/8/5KQ1/8/8/8/8/8 w - - 0 1');const m=await pick(g,10);g.move(m);assert(g.isCheckmate());
 const p=new Chess('7k/P7/8/8/8/8/8/K7 w - - 0 1');assert.deepEqual(normalMove({A7:'A8'},p.moves({verbose:true})),{from:'a7',to:'a8',promotion:'q'});assert.equal(normalMove({A7:'H8'},p.moves({verbose:true})),null);
});
function harness({saved,online}={}){
 let nodes=new Map(),values=new Map(Object.entries(saved||{})),workers=[],windowEv={},docEv={},scene=null;
 class El{
  constructor(id){this.id=id;this.children=[];this.dataset={};this.classList={add(){}};this.value='';this.textContent='';this.listeners={}}
  set innerHTML(x){this._html=x;this.children=[]}get innerHTML(){return this._html}
  append(...e){this.children.push(...e)}setAttribute(k,v){this[k]=String(v)}focus(){}addEventListener(k,f){this.listeners[k]=f}showModal(){this.open=true}close(){this.open=false}
  querySelector(s){return this.children.find(x=>'[data-s='+x.dataset.s+']'===s)||null}}
 const el=k=>{if(!nodes.has(k))nodes.set(k,new El(k));return nodes.get(k)};
 const doc={hidden:false,body:el('body'),getElementById:el,createElement:t=>new El(t),addEventListener:(k,f)=>docEv[k]=f,querySelector:s=>s.startsWith('#')?el(s.slice(1)):s.includes('name=camp')?(s.includes(':checked')?(el('radio-w').checked?el('radio-w'):el('radio-b')):el(s.includes('=b]')?'radio-b':'radio-w')):null};
 el('radio-w').value='w';el('radio-b').value='b';el('difficulty').value='4';
 class W{constructor(){workers.push(this)}postMessage(g){this.input=g}terminate(){this.closed=true}}
 const code=readFileSync(new URL('../src/app.js',import.meta.url),'utf8').replace(/^import .*?;\n/gm,'');
 const href='https://riftboard.test/'+(online?'?room='+online.id:'');const ctx={document:doc,Chess,profile,normalMove,computerTurn:(env,...a)=>computerTurn({...env,timer:()=>1,clear:()=>{}},...a),renderScene:s=>{scene=s},Worker:W,Image:class{},URL,location:new URL(href),history:{replaceState(){}},localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},setTimeout:()=>1,clearTimeout(){},fetch:async()=>new Response(JSON.stringify(online))};vm.createContext(ctx);vm.runInContext(code,ctx);
 const choose=(side,level)=>{el('practice').onclick();el('radio-w').checked=side==='w';el('radio-b').checked=side==='b';el('difficulty').value=level;el('solo-setup').onsubmit({preventDefault(){}})};
 return {el,workers,values,choose,scene:()=>scene,click:(s)=>scene.tap(s),doc,docEv};
}
test('real client: both armies, automatic opening/reply, no moving computer pieces, pause/resume cancels stale replies, save/restore',()=>{
 let h=harness();h.choose('w',3);assert.equal(h.scene().flipped,false);assert.equal(h.workers.length,0);h.click('e2');h.click('e4');assert.equal(h.scene().game.turn(),'b');assert.equal(h.workers.length,1);h.click('e7');h.click('e5');assert.equal(h.scene().game.history().length,1);
 const stale=h.workers[0].onmessage;h.el('home').onclick();h.el('resume').onclick();stale({data:{kind:'candidate',move:{E7:'E5'},final:true}});assert.equal(h.scene().game.history().length,1);h.workers.at(-1).onmessage({data:{kind:'candidate',move:{C7:'C5'},final:true}});assert.deepEqual(h.scene().game.history(),['e4','c5']);
 const restored=harness({saved:Object.fromEntries(h.values)});restored.el('practice').onclick();restored.el('solo-continue').onclick();assert.deepEqual(restored.scene().game.history(),['e4','c5']);assert.equal(restored.workers.length,0);
 h=harness();h.choose('b',10);assert(h.scene().flipped);assert.equal(h.workers.length,1);h.workers[0].onmessage({data:{kind:'candidate',move:{E2:'E4'},final:true}});h.click('c7');h.click('c5');assert.equal(h.workers.length,2);assert.equal(h.workers[1].input.level,10);
});
test('online stays human-only and a waiting Black host cannot open or resign',async()=>{
 const id='0'.repeat(32);for(const waiting of [true,false]){const row={id,white:waiting?null:'Guest',black:'Host',seat:'b',moves:[],rev:1};const h=harness({saved:{['rb1:'+id]:'key'},online:row});await new Promise(r=>setImmediate(r));assert.equal(h.workers.length,0);assert.equal(h.scene().flipped,true);assert.equal(h.el('resign').disabled,waiting);if(waiting)assert.equal(h.doc.body.dataset.view,'session');h.click('e2');h.click('e4');assert.equal(h.scene().game.history().length,0)}
});
test('deadline chooses last completed depth, offline error is explicit, cancel cannot play stale moves',()=>{
 let callbacks=[],done=[],errors=0,dead=0;const worker={postMessage(){},terminate(){dead++}};const params={makeWorker:()=>worker,timer:f=>(callbacks.push(f),callbacks.length),clear(){}};
 const cb={choose:m=>done.push(m),error:()=>errors++};let cancel=computerTurn(params,'x',10,cb);
 worker.onmessage({data:{kind:'ready'}});worker.onmessage({data:{kind:'candidate',move:{E2:'E4'},final:false}});callbacks.at(-1)();assert.equal(dead,1);assert.deepEqual(done,[{E2:'E4'}]);cancel();
 computerTurn(params,'x',1,cb);worker.onerror();assert.equal(errors,1);
});
