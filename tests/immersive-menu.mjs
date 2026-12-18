import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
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
test('only the main title has the exact supplied artwork and a non-duplicated accessible title',()=>{
 const src='/assets/menu/riftboard-key-art.jpg',front=source.slice(source.indexOf('<div id="front"'),source.indexOf('<section id="session-menu"'));
 assert.equal(source.split(src).length,2);assert(front.includes(src));assert(front.includes('<h1 class="sr-only">Riftboard Chess</h1>'));
 assert(!source.slice(source.indexOf('<section id="session-menu"')).includes(src));
 assert.equal(createHash('sha256').update(readFileSync(new URL('../art/menu/riftboard-key-art.jpg',import.meta.url))).digest('hex'),'a08dfcec639d350532e4921b093d32484da3c6198b260c0ab2329ea9837e7d05');
 const workerSource=readFileSync(new URL('../scripts/assemble.mjs',import.meta.url),'utf8');assert(workerSource.includes("'image/jpeg'"));assert(workerSource.includes('a[0]==="image/jpeg"'));assert.match(css,/#front \.title-poster\{[^}]*width:100%;height:100%;[^}]*object-fit:cover/);
 assert.match(css,/#front \.poster-frame\{position:absolute;inset:0;z-index:-2/);
 assert.match(css,/#front \.choices\{[^}]*margin:0;padding:0/);
});
test('secondary session backgrounds remain actual lightweight local WebP illustrations',()=>{
 for(let a of ['wide','portrait']){const f='riftboard-title-'+a+'.webp';assert(css.includes('/assets/menu/'+f));const b=readFileSync(new URL('../art/menu/'+f,import.meta.url));assert.equal(b.toString('utf8',0,4),'RIFF');assert.equal(b.toString('utf8',8,12),'WEBP');assert(b.length>10000&&b.length<180000)}
});

test('tall figures cannot mask another occupied tile or a legal destination',()=>{
 const occupied=new Set(['e1','e2','e7']),g={get:s=>occupied.has(s),moves:()=>[{to:'e4'},{to:'e3'}]};
 assert.equal(mapBoardTap('e2','e1',g,null),'e2');assert.equal(mapBoardTap('e4','e2',g,'e2'),'e4');assert.equal(mapBoardTap(null,'e1',g,null),'e1');assert.equal(mapBoardTap('e5',undefined,g,null),'e5');
});
