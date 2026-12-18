import { test } from 'node:test';
import assert from 'node:assert/strict';
import {bindOrbit,createOrbit,DEG,ZOOM_MAX,ZOOM_MIN,optics} from '../src/board-camera.mjs';
import {Chess} from '../vendor/chess.js';

function fixture(w=1440,h=900){
 const fns={}, options={},listeners={},hits=[],o=createOrbit(),game=new Chess();
 const rect={left:14,top:24,width:w,height:h};let ts=1000,repaints=0,selected;
 const el={getBoundingClientRect:()=>rect,setPointerCapture(){},ownerDocument:{defaultView:{addEventListener:(t,f)=>listeners[t]=f}},
  addEventListener:(t,f,x)=>{fns[t]=f;options[t]=x}};
 bindOrbit(el,o,()=>repaints++,ev=>{
  const [x,z]=optics(o.v,w,h).groundAt(ev.clientX-rect.left,ev.clientY-rect.top);
  const sq='abcdefgh'[Math.floor(x/1.02+4)]+(8-Math.floor(z/1.02+4));
  hits.push(sq);
  if(!selected)selected=sq;else {game.move({from:selected,to:sq});selected=null}
 });
 const emit=(t,data={})=>{let prevented=false;fns[t]({timeStamp:ts+=8,clientX:734,clientY:474,cancelable:true,
  preventDefault(){prevented=true},...data});return prevented};
 const wheel=(x,y,other={})=>emit('wheel',{deltaMode:0,deltaX:x,deltaY:y,...other});
 function tap(s){const [dx,dy]=optics(o.v,w,h).project(('abcdefgh'.indexOf(s[0])-3.5)*1.02,0,(4.5-Number(s[1]))*1.02);
  const p={pointerType:'mouse',pointerId:1,button:0,clientX:dx+14,clientY:dy+24};emit('pointerdown',p);emit('pointerup',p)}
 return {o,hits,game,options,fns,listeners,emit,wheel,tap,get renders(){return repaints},gap(){ts+=240}};
}

test('desktop trackpad orbit and tilt share the phone projection, including a diagonal; gestures never become moves',()=>{
 const f=fixture(),v=f.o.v;const start={...v};
 assert(f.wheel(-20,0));assert(v.yaw<0);assert.equal(v.elevation,start.elevation);
 const yaw=v.yaw;f.wheel(0,-16);assert.equal(v.yaw,yaw);assert(v.elevation>start.elevation);
 const before={...v};f.wheel(7.75,12);assert(v.yaw>before.yaw && v.elevation<before.elevation);assert.equal(v.zoom,1);
 f.wheel(0,100);assert.equal(v.zoom,1,'same smooth stream does not flip to wheel on a coincidental round delta');
 f.wheel(0,-7,{ctrlKey:true,clientX:890,clientY:530});assert(v.zoom>1);const zoom=v.zoom;
 f.wheel(0,1,{ctrlKey:true});assert(v.zoom<zoom);assert.equal(f.hits.length,0);
 f.tap('e2');f.tap('e4');assert.deepEqual(f.hits,['e2','e4']);assert.deepEqual(f.game.history(),['e4']);
 assert.equal(f.options.wheel.passive,false);assert.deepEqual(Object.keys(f.listeners),['blur']);
});

test('ordinary wheels keep zoom, overrides handle ambiguous devices, and zoom limits never overflow',()=>{
 const f=fixture(),v=f.o.v;
 for(const args of [[0,-100],[0,-3,{deltaMode:1}],[0,-1,{deltaMode:2}],[0,-120],[0,-300]]){
  f.gap();const z=v.zoom;f.wheel(...args);assert(v.zoom>z||v.zoom===ZOOM_MAX);assert.equal(v.elevation,54*DEG);
 }
 for(let i=0;i<6;i++)f.wheel(0,1,{deltaMode:2});assert.equal(v.zoom,ZOOM_MIN);
 f.gap();f.wheel(0,-100,{shiftKey:true});assert(v.elevation>54*DEG);assert.equal(v.zoom,ZOOM_MIN);
 f.gap();f.wheel(0,-4,{ctrlKey:true});assert(v.zoom>ZOOM_MIN);assert.equal(f.hits.length,0);
});

test('Safari incremental scale, duplicate pinch streams and raw screen contacts do not double-zoom',()=>{
 const f=fixture(),v=f.o.v;
 f.emit('gesturestart',{scale:1});f.emit('gesturechange',{scale:1.2});f.wheel(0,-8,{ctrlKey:true});
 f.emit('gesturechange',{scale:1.5});f.emit('gestureend',{scale:1.5});f.wheel(0,-10,{ctrlKey:true});
 assert(Math.abs(v.zoom-1.5)<1e-10);f.gap();
 f.wheel(0,-3,{ctrlKey:true});const base=v.zoom;f.emit('gesturestart',{scale:1});f.emit('gesturechange',{scale:1.3});
 assert.equal(v.zoom,base);f.wheel(0,-3,{ctrlKey:true});assert(v.zoom>base);f.emit('gestureend');f.gap();
 const touch=(t,id,x,y)=>f.emit(t,{pointerId:id,button:0,pointerType:'touch',clientX:x,clientY:y});
 const start=v.zoom;touch('pointerdown',21,100,200);touch('pointerdown',22,200,200);f.emit('gesturestart',{scale:1});
 touch('pointermove',22,225,200);f.emit('gesturechange',{scale:1.25});f.wheel(0,-15,{ctrlKey:true});f.emit('gestureend');
 touch('pointerup',22,225,200);touch('pointerup',21,100,200);assert(Math.abs(v.zoom/start-1.25)<1e-9);
 assert.equal(f.hits.length,0);for(const t of ['gesturestart','gesturechange','gestureend'])assert.equal(f.options[t].passive,false);
});

test('no inertia: updates stop with the gesture; mouse held while scrolling does not inadvertently click, next click works',()=>{
 const f=fixture(),p={pointerType:'mouse',button:0,pointerId:1,clientX:600,clientY:400};
 f.emit('pointerdown',p);f.wheel(0,10);f.emit('pointerup',p);assert.deepEqual(f.hits,[]);
 f.emit('pointerdown',p);f.emit('pointermove',{...p,clientX:650});f.emit('pointerup',{...p,clientX:650});assert.deepEqual(f.hits,[]);
 f.emit('pointerdown',p);f.listeners.blur();f.emit('pointerup',p);
 const last=f.renders;f.gap();assert.equal(f.renders,last);
 f.tap('d2');f.tap('d4');assert.deepEqual(f.game.history(),['d4']);
});
