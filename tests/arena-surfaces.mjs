import test from 'node:test';import assert from 'node:assert/strict';
import {SKINS,surfacePixels} from '../src/arena-surfaces.mjs';
import {createOrbit,optics,DEG,TILE,ZOOM_MAX,ZOOM_MIN} from '../src/board-camera.mjs';
import {ARENA} from '../src/floating-arena.mjs';
import * as T from '../vendor/three/three.module.min.js';
const mean=a=>a.reduce((n,v)=>n+v,0)/a.length;
test('grass and matte black metal remain distinct in thumbnail and close up',()=>{
 let green=surfacePixels('grass'),black=surfacePixels('metal');assert.equal(green.width,256);
 function stats(d){let rr=[],gg=[],bb=[];for(let i=0;i<d.data.length;i+=4){rr.push(d.data[i]);gg.push(d.data[i+1]);bb.push(d.data[i+2]);}return [mean(rr),mean(gg),mean(bb),Math.max(...gg)-Math.min(...gg)];}
 const [r,g,b,range]=stats(green),[R,G,B,metalRange]=stats(black);assert(g>r*1.15&&g>b*1.65&&range>55);assert(Math.max(R,G,B)<48);assert(metalRange>=20);assert(g/G>3);
 assert.notDeepEqual(surfacePixels('grass',1).data,green.data);assert.equal(surfacePixels('grass'),green);
 for(let kind of SKINS.slice(2)){let {data,width}=surfacePixels(kind);assert.equal(width,128);assert(data.some((v,i)=>i%4===3&&v>18))}
 assert(ARENA.some(t=>t.skin==='plate'));assert(ARENA.some(t=>t.skin==='rock'));assert(ARENA.some(t=>t.skin==='timber'));assert(ARENA.some(t=>t.skin==='leaf'));
});
test('4.5× detail zoom, 360° ray parity, pointer anchor, wide view and reset on phone or desktop',()=>{
 for(let [w,h] of [[390,844],[1363,936]]){const o=createOrbit();o.sync({session:1,angle:0,flipped:false});
  let first=optics(o.v,w,h),spot=first.project(.5,.0,-1.5),a=spot.slice(0,2);
  for(let i=0;i<5;i++)o.change(0,0,1.5,w,h,a);assert.equal(o.v.zoom,ZOOM_MAX);
  let detail=optics(o.v,w,h),out=detail.project(.5,0,-1.5);assert(Math.hypot(a[0]-out[0],a[1]-out[1])<2.5);
  let old=optics({...o.v,zoom:2.15,focusX:0,focusZ:0},w,h);assert(detail.project(0,0,0)[2]/old.project(0,0,0)[2]>1.8);
  for(const yaw of [0,-.84,2.1,3.49])for(const elevation of [9*DEG,54*DEG,89*DEG]){let l=optics({...o.v,yaw,elevation},w,h),cam=new T.PerspectiveCamera(l.fov,w/h,.1,100);cam.position.set(...l.eye);cam.lookAt(...l.target);cam.updateMatrixWorld();
   for(let x of [-3.5,.5,3.5])for(let z of [-3.5,-1.5,3.5]){let a=l.project(x*TILE,0,z*TILE),n=new T.Vector3(x*TILE,0,z*TILE).project(cam);assert(a[3]>.3);assert(Math.abs(a[0]-(1+n.x)*w/2)<1e-6);let at=l.groundAt(a[0],a[1]);if(at)assert(Math.hypot(at[0]-x*TILE,at[1]-z*TILE)<1e-8)}
  }o.change(0,0,.04,w,h,a);assert.deepEqual([o.v.zoom,o.v.focusX,o.v.focusZ],[ZOOM_MIN,0,0]);
  o.sync({session:1,angle:1,flipped:false});assert.deepEqual(o.v,{yaw:0,elevation:54*DEG,zoom:1,focusX:0,focusZ:0});
 }
});
