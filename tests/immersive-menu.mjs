import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createOrbit,optics,TILE,mapBoardTap} from '../src/board-camera.mjs';
const source=readFileSync(new URL('../src/index.html',import.meta.url),'utf8'),css=readFileSync(new URL('../src/style.css',import.meta.url),'utf8');
test('the game has one permanent menu button and no lobby, rails, or toolbox',()=>{
 const arena=source.slice(source.indexOf('<section id="arena"'),source.indexOf('<dialog'));
 assert.deepEqual([...arena.matchAll(/<button[^>]*?id="([^"]+)"/g)].map(x=>x[1]),['home']);assert(!arena.includes('class="tools"'));
 for(const id of ['resume','share','replay','resign','angle','flip','sfx','history','leave','guide','name','practice','online']) assert(source.slice(0,source.indexOf('<section id="arena"')).includes('id="'+id+'"'));
 assert(css.includes('height:100dvh'));assert(css.includes('env(safe-area-inset-top)'));
});
test('full rank and file corners and all 64 locations fit both viewport orientations at default distance',()=>{
 for(const [w,h] of [[360,640],[390,844],[844,390],[1280,720],[1920,1080]]){
 const o=createOrbit(),lens=optics(o.v,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++)for(let ox of [-.5,.5])for(let oz of [-.5,.5]){let [x,y]=lens.project((i-3.5+ox)*TILE,0,(j-3.5+oz)*TILE);assert(x>0&&x<w&&y>0&&y<h)}
 }
});
test('the two menu variants are actual lightweight local WebP illustrations',()=>{
 for(let a of ['wide','portrait']){const f='riftboard-title-'+a+'.webp';assert(source.includes('/assets/menu/'+f));const b=readFileSync(new URL('../art/menu/'+f,import.meta.url));assert.equal(b.toString('utf8',0,4),'RIFF');assert.equal(b.toString('utf8',8,12),'WEBP');assert(b.length>10000&&b.length<180000)}
});

test('tall figures cannot mask another occupied tile or a legal destination',()=>{
 const occupied=new Set(['e1','e2','e7']),g={get:s=>occupied.has(s),moves:()=>[{to:'e4'},{to:'e3'}]};
 assert.equal(mapBoardTap('e2','e1',g,null),'e2');assert.equal(mapBoardTap('e4','e2',g,'e2'),'e4');assert.equal(mapBoardTap(null,'e1',g,null),'e1');assert.equal(mapBoardTap('e5',undefined,g,null),'e5');
});
