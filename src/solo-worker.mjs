import {ai} from './solo-engine.mjs';import {profile} from './solo.mjs';
self.onmessage=({data:{fen,level}})=>{
 const p=profile(level);self.postMessage({kind:'ready'});const start=performance.now();
 try{for(let depth=1;depth<=p.depth;depth++){
  // Always establish a shallow legal candidate before expanding.
  const q=depth===p.depth?p.q:Math.min(p.q,1);
  const {move}=ai(fen,{play:false,level:1,ttSizeMB:level>=8?2:.5,randomness:p.variety,depth:{base:depth,extended:0,check:false,quiescence:q}});
  const final=depth===p.depth||performance.now()-start>=p.ms;
  self.postMessage({kind:'candidate',move,final});if(final)break;
 }}catch{self.postMessage({kind:'failed'})}
};
