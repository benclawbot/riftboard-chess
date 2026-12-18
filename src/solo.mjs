// Distinct, device-bounded casual difficulty presets. They are not Elo ratings.
// Columns: target depth (plies), capture extension, variation (centipawns), search budget (ms).
export const LEVELS=Object.freeze([
 [1,0,250,280],[1,1,150,360],[2,0,100,460],[2,1,65,560],[2,2,38,680],
 [3,1,22,820],[3,2,12,1000],[4,2,6,1250],[4,3,2,1550],[5,4,0,1900],
].map(([depth,q,variety,ms],i)=>Object.freeze({level:i+1,depth,q,variety,ms})));
export function profile(level){return LEVELS[Math.max(1,Math.min(10,Number.isInteger(+level)?+level:4))-1]}
export function normalMove(move,legal){
 if(!move)return null;const [rawFrom,rawTo]=Object.entries(move)[0]||[];if(typeof rawFrom!=='string'||typeof rawTo!=='string')return null;
 const from=rawFrom.toLowerCase(),to=rawTo.toLowerCase();
 // The upstream engine promotes to a queen; human promotion choices remain unrestricted.
 const selected=legal.find(m=>m.from===from&&m.to===to&&(!m.promotion||m.promotion==='q'));
 return selected?{from,to,...(selected.promotion?{promotion:selected.promotion}:{})}:null;
}
export function computerTurn({makeWorker,timer=setTimeout,clear=clearTimeout},fen,level,{choose,error}){
 const p=profile(level);let worker,latest=null,id,done=false;
 function cancel(){done=true;clear(id);if(worker){worker.onmessage=null;worker.onerror=null;worker.terminate()}}
 function finish(){if(done)return;cancel();if(latest)choose(latest);else error()}
 function count(ms){clear(id);id=timer(finish,ms)}
 try{
  worker=makeWorker();worker.onmessage=({data})=>{if(done)return;
   if(data?.kind==='ready')count(p.ms+100);else if(data?.kind==='candidate'){latest=data.move;if(data.final)finish()}
   else if(data?.kind==='failed')finish()};
  worker.onerror=finish;count(8000);worker.postMessage({fen,level:p.level});
 }catch{queueMicrotask(finish)}
 return cancel;
}
