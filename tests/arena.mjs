import test from 'node:test';import assert from 'node:assert/strict';
import {ARENA,buildArena,drawTerrain,skyFrame} from '../src/floating-arena.mjs';
import {arenaSky} from '../scripts/arena-sky.mjs';import {optics,DEG} from '../src/board-camera.mjs';
test('Confluence fits the mobile art budget and keeps landmarks clear of all 64 squares',()=>{
 assert.deepEqual(ARENA,buildArena());assert(ARENA.length<4500);assert.equal(new Set(ARENA.map(o=>o.tag)).size,4);
 for(const {a,b,c,color} of ARENA){assert.match(color,/^#[0-9a-f]{6}$/);for(const [x,y,z] of [a,b,c]){assert([x,y,z].every(Number.isFinite));if(y>=-.38)assert(Math.max(Math.abs(x),Math.abs(z))>4.08)}}
});
test('seamless cloud map and no invalid terrain projections through 360 degrees at both zoom limits',()=>{
 const {data,width:w,height:h}=arenaSky(112,64);for(let y=0;y<h;y++)for(let ch=0;ch<4;ch++)assert.equal(data[y*w*4+ch],data[(y*w+w-1)*4+ch]);
 let faces=0, draws=0;const check=(...n)=>assert(n.every(Number.isFinite));
 const ctx={fillRect:check,createLinearGradient:()=>({addColorStop(){}}),drawImage:(im,...n)=>{check(...n);draws++},beginPath(){},moveTo:check,lineTo:check,closePath(){},fill(){faces++}};
 for(const [W,H] of [[390,417],[880,739]])for(const yaw of [0,.47,1.57,2.49,3.14,4.72,6.28])for(const el of [9,54,89.6])for(const zoom of [.67,1,2.15,4.5]){
 let l=optics({yaw,elevation:el*DEG,zoom},W,H);drawTerrain(ctx,l,W,H);skyFrame(ctx,{naturalWidth:w,naturalHeight:h},l,W,H)}
 assert(faces>10000);assert(draws>=126);
});
