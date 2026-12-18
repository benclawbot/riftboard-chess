import {Chess} from "../vendor/chess.js";
export const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}});
const key=()=>crypto.randomUUID().replaceAll('-','');
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,'0')).join('');
export function gameOf(history){const g=new Chess();for(const m of history)g.move(m);return g}
export function state(row,seat){const moves=JSON.parse(row.history), g=gameOf(moves);return {id:row.id,white:row.wname,black:row.bname,seat,rev:row.rev,moves,fen:g.fen(),san:g.history(),ending:row.ending||(g.isCheckmate()?'Checkmate · '+(g.turn()==='w'?'Overworld':'Star Order')+' wins':g.isStalemate()?'Draw · stalemate':g.isThreefoldRepetition()?'Draw · threefold repetition':g.isDrawByFiftyMoves()?'Draw · 50-move rule':g.isInsufficientMaterial()?'Draw · insufficient material':null),check:g.inCheck()}}
export async function api(req,env){
 const url=new URL(req.url), db=env.DB;
 if(req.method==='POST'&&((req.headers.get('origin')&&req.headers.get('origin')!==url.origin)||!/^application\/json\b/.test(req.headers.get('content-type')||'')))return json({error:'Invalid request.'},403);
 if(!db)return json({error:'Room service is unavailable.'},503);
 let data={};if(req.method==='POST'){const txt=await req.text();if(txt.length>1600)return json({error:'Request too large.'},413);try{data=JSON.parse(txt)||{}}catch{return json({error:'Invalid request.'},400)}}
 const name=typeof data.name==='string'?data.name.trim().replace(/[\u0000-\u001f\u007f]/g,'').slice(0,24):'';
 if(url.pathname==='/api/room'&&req.method==='POST'){
 if(!name)return json({error:'Enter your display name.'},400);
 const id=key(),token=key()+key();await db.prepare("INSERT INTO rooms(id,wname,whash,updated) VALUES(?,?,?,?)").bind(id,name,await digest(token),Date.now()).run();return json({id,token},201)}
 const match=/^\/api\/room\/([a-f0-9]{32})(?:\/(join|move|resign))?$/.exec(url.pathname);if(!match)return json({error:'Unknown room.'},404);
 const row=await db.prepare('SELECT * FROM rooms WHERE id=?').bind(match[1]).first();if(!row)return json({error:'Room not found.'},404);
 const auth=req.headers.get('authorization')||'',hash=auth.startsWith('Bearer ')?await digest(auth.slice(7)):'';
 const seat=hash&&hash===row.whash?'w':hash&&hash===row.bhash?'b':null;
 if(match[2]==='join'&&req.method==='POST'){
 if(!name)return json({error:'Enter your display name.'},400);if(row.bname)return json({error:'Both seats are taken.'},409);
 const token=key()+key(),q=await db.prepare('UPDATE rooms SET bname=?,bhash=?,rev=rev+1,updated=? WHERE id=? AND bname IS NULL').bind(name,await digest(token),Date.now(),row.id).run();return q.meta.changes?json({id:row.id,token}):json({error:'Seat taken.'},409)}
 if(!match[2]&&req.method==='GET')return seat?json(state(row,seat)):json({id:row.id,open:!row.bname});
 if(!seat||req.method!=='POST')return json({error:'A player seat is required.'},403);
 if(!row.bname||state(row,seat).ending||data.rev!==row.rev)return json({error:'The board changed. Please refresh.'},409);
 let ending=null, moves=JSON.parse(row.history),g=gameOf(moves);
 if(match[2]==='resign')ending=(seat==='w'?'Overworld':'Star Order')+' wins · resignation';
 else if(match[2]==='move'){if(seat!==g.turn())return json({error:'Not your turn.'},409);
 const {from,to,promotion}=data;if(!/^[a-h][1-8]$/.test(from)||!/^[a-h][1-8]$/.test(to)||promotion&&!/^[qrbn]$/.test(promotion))return json({error:'Invalid move.'},400);
 try{g.move({from,to,promotion});moves.push({from,to,...(promotion?{promotion}:{})})}catch{return json({error:'Illegal move.'},400)}}
 else return json({error:'Unknown action.'},404);
 const q=await db.prepare('UPDATE rooms SET history=?,ending=?,updated=?,rev=rev+1 WHERE id=? AND rev=?').bind(JSON.stringify(moves),ending,Date.now(),row.id,row.rev).run();
 return q.meta.changes?json(state({...row,history:JSON.stringify(moves),ending,rev:row.rev+1},seat)):json({error:'The board changed. Please refresh.'},409)
}
