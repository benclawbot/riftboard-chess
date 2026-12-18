import test from 'node:test';
import assert from 'node:assert/strict';
import {createOrbit,bindOrbit,optics,TILE,DEG} from '../src/board-camera.mjs';
import * as T from '../vendor/three/three.module.min.js';
function input(o){const events={},taps=[],c={getBoundingClientRect:()=>({width:390,height:417}),setPointerCapture(){},addEventListener:(k,f)=>events[k]=f};
bindOrbit(c,o,()=>{},e=>taps.push(e.pointerId));return {taps,fire:(k,id,x,y,type='touch')=>events[k]({pointerId:id,button:0,clientX:x,clientY:y,pointerType:type,preventDefault(){}}),wheel:y=>events.wheel({deltaMode:0,deltaY:y,preventDefault(){}})}}
test('centered reference view, seat orientation, reset and no snap on game redraw',()=>{const o=createOrbit(),s={session:1,flipped:false,angle:0};o.sync(s);
for(const [w,h] of [[382,409],[776,652]]){let {project}=optics(o.v,w,h),bl=project(-4*TILE,0,4*TILE),br=project(4*TILE,0,4*TILE),tl=project(-4*TILE,0,-4*TILE),tr=project(4*TILE,0,-4*TILE);
assert(Math.abs(bl[1]-br[1])<.001&&Math.abs(tl[1]-tr[1])<.001);assert((tr[0]-tl[0])/(br[0]-bl[0])<.90);assert(Math.min(bl[0],tl[0])>0&&br[0]<w&&bl[1]<h);assert(bl[1]>tl[1]);assert((br[0]-bl[0])>.82*w)}
o.change(85,-13,1.4,390,417);let old={...o.v};o.sync(s);assert.deepEqual(o.v,old);o.sync({...s,flipped:true});assert(Math.abs(Math.cos(o.v.yaw-old.yaw)+1)<1e-8);o.sync({...s,flipped:true,angle:1});assert.equal(o.v.zoom,1);assert.equal(o.v.elevation,54*DEG);assert.equal(o.v.yaw,Math.PI)});
test('arbitrary yaw, portrait/desktop fit and projected fallback points match actual Three.js NDC',()=>{let o=createOrbit();for (let [w,h] of [[350,375],[700,588]])for(let yaw of [-6,-3,-1.4,0,.8,2.9,11])for(let e of [9,41,54,89.6])for(let zoom of [.67,1,2.15]){
let lens=optics({yaw,elevation:e*DEG,zoom},w,h),cam=new T.PerspectiveCamera(lens.fov,w/h,.1,100);cam.position.set(...lens.eye);cam.lookAt(0,.20,0);cam.updateMatrixWorld();
for(let x of [-3.5,0,3.5])for(let z of [-3.5,0,3.5]){let wx=x*TILE,wz=z*TILE,p=lens.project(wx,0,wz),n=new T.Vector3(wx,0,wz).project(cam);assert(Math.abs(p[0]-(1+n.x)*w/2)<1e-7);assert(Math.abs(p[1]-(1-n.y)*h/2)<1e-7);assert(p[3]>0);if(zoom===1){assert(Math.abs(n.x)<1&&Math.abs(n.y)<1)}}}});
test('combined two-touch drag, tilt and pinch; release order, cancellation and native tap suppression',()=>{
for(const first of [1,2]){let o=createOrbit(),a=input(o),f=a.fire;f('pointerdown',1,100,100);f('pointerdown',2,200,100);f('pointermove',1,110,125);f('pointermove',2,245,135);
assert(o.v.zoom>1.3);assert(o.v.yaw<0);assert(o.v.elevation>54*DEG);f('pointerup',first,120,120);f('pointermove',3-first,150,150);f('pointerup',3-first,150,150);assert.deepEqual(a.taps,[]);
f('pointerdown',1,140,140);f('pointerdown',2,160,140);f('pointercancel',1,140,140);f('pointerup',2,160,140);assert.deepEqual(a.taps,[]);
f('pointerdown',3,26,68);f('pointerup',3,26,68);assert.deepEqual(a.taps,[3]);}
});
test('mouse drag, wheel limits, tilt limits and taps are distinct',()=>{let o=createOrbit(),a=input(o),f=a.fire;f('pointerdown',1,0,0,'mouse');f('pointermove',1,70,80,'mouse');f('pointerup',1,70,80,'mouse');assert.deepEqual(a.taps,[]);for(let i=0;i<30;i++)a.wheel(-300);assert.equal(o.v.zoom,4.5);for(let i=0;i<30;i++)a.wheel(300);assert.equal(o.v.zoom,.67);o.change(13000,13000,1,300,400);assert.equal(o.v.elevation,89.6*DEG);o.change(-22000,-13000,1,300,400);assert.equal(o.v.elevation,9*DEG)});
