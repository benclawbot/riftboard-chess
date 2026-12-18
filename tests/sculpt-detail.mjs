import test from 'node:test';import assert from 'node:assert/strict';
import {selectClose} from '../src/sculpt-budget.mjs';import {buffersFor} from '../src/sculpt-geometry.mjs';
import {POSE_KEYS,PW,PH,renderBoardPose} from '../src/board-pose.mjs';import {miniature} from '../src/roster.mjs';
const c=(i={},n=0)=>({sq:'p'+n,key:'wp',pixels:90,priority:100-n,active:false,inFrame:true,cost:6500,...i});
test('near detail uses hysteresis and spends only on visible subjects within each triangle and piece cap',()=>{
 const line=Array.from({length:10},(_,i)=>c({},i));assert.equal(selectClose(line,true).size,3);assert.equal(selectClose(line,false).size,6);
 assert.equal(selectClose(line.map(x=>({...x,cost:1000})),true).size,4);assert.equal(selectClose(line.map(x=>({...x,cost:1000})),false).size,7);
 assert.equal(selectClose([c({pixels:73})],true).size,0);assert.equal(selectClose([c({pixels:73,active:true})],true).size,1);assert.equal(selectClose([c({pixels:65,active:true})],true).size,0);
 assert.equal(selectClose([c({inFrame:false})],false).size,0);assert.equal(selectClose([c({cost:42001})],false).size,0);
 const selected=c({priority:400},9);assert(selectClose([...line.slice(0,9),selected],true).has(selected.sq))
});
test('all twelve on-board close prototypes have more authored geometry than far meshes and bounded buffers',()=>{
 for(const key of POSE_KEYS){const a=miniature(...key).g.length/30,parts=buffersFor(key,'near');
 const count=parts.reduce((n,p)=>n+p.pos.length/9,0);assert(count>a*1.22&&count<15000,key+' near budget');
 for(const p of parts){assert.equal(p.pos.length,p.nor.length);assert.equal(p.pos.length,p.col.length);assert.equal(p.pos.length*2/3,p.uv.length);assert(p.nor.every(Number.isFinite));assert(p.col.every(x=>x>=0&&x<=1))}
 }});
test('software on-board render uses the complete larger pose, with solid coverage inside transparent bounds',()=>{
 const im=renderBoardPose('bn',.48,.5);assert.deepEqual([im.width,im.height],[260,317]);assert.equal(PW*PH,82420);
 let visible=0;for(let i=3;i<im.data.length;i+=4)if(im.data[i])visible++;assert(visible>3000&&visible<im.width*im.height/2)
});
