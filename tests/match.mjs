import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import {api,gameOf} from '../src/api.js';import {Chess} from '../vendor/chess.js';
function fixture(){const db=new DatabaseSync(':memory:');db.exec(readFileSync('drizzle/0000_rooms.sql','utf8'));return {DB:{prepare(sql){return {bind(...args){const s=db.prepare(sql);return{first:async()=>s.get(...args),run:async()=>({meta:s.run(...args)})}}}}}}}
function client(env){return async(path,body=null,token=null)=>{
 const res=await api(new Request('https://test.example/api/room'+path,{
  method:body?'POST':'GET',headers:{'content-type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
  ...(body?{body:JSON.stringify(body)}:{})}),env);return [res.status,await res.json()]
}}
for(const [byte,hostSide] of [[0,'w'],[127,'w'],[128,'b'],[255,'b']]){
 test('random Online seats for byte '+byte+'; host plays '+hostSide+', white moves first, resumes and finishes',async t=>{
  const random=t.mock.method(crypto,'getRandomValues',buffer=>{assert.equal(buffer.byteLength,1);buffer[0]=byte;return buffer});
  const call=client(fixture()),other=hostSide==='w'?'b':'w';
  const [created,host]=await call('',{name:'Host',side:other});assert.equal(created,201);assert.deepEqual(Object.keys(host).sort(),['id','token']);
  const path='/'+host.id,get=(tk)=>call(path,null,tk);
  const [,waiting]=await get(host.token);assert.equal(waiting.seat,hostSide);assert.equal(waiting[hostSide==='w'?'white':'black'],'Host');
  assert.equal(waiting[hostSide==='w'?'black':'white'],null);assert.deepEqual((await get())[1],{id:host.id,open:true});
  assert.equal((await call(path+'/move',{from:'e2',to:'e4',rev:waiting.rev},host.token))[0],409);
  assert.equal((await call(path+'/resign',{rev:waiting.rev},host.token))[0],409);
  const contenders=await Promise.all([call(path+'/join',{name:'Guest 1'}),call(path+'/join',{name:'Guest 2'})]);
  assert.deepEqual(contenders.map(x=>x[0]).sort(),[200,409]);const winner=contenders.findIndex(x=>x[0]===200),guest=contenders[winner][1];
  assert.notEqual(guest.token,host.token);assert.deepEqual(Object.keys(guest).sort(),['id','token']);
  assert.equal((await call(path+'/join',{name:'Third'}))[0],409);assert.deepEqual((await get())[1],{id:host.id,open:false});
  const [,a]=await get(host.token),[,b]=await get(guest.token);assert.equal(a.seat,hostSide);assert.equal(b.seat,other);
  assert.equal(a.white,hostSide==='w'?'Host':'Guest '+(winner+1));assert.equal(a.black,hostSide==='b'?'Host':'Guest '+(winner+1));
  assert.equal(a.white,b.white);assert.equal(a.black,b.black);assert.equal(a.fen,b.fen);
  const [white,black]=hostSide==='w'?[host.token,guest.token]:[guest.token,host.token];let rev=a.rev;assert.equal(rev,1);
  assert.equal((await call(path+'/move',{from:'e7',to:'e5',rev},black))[0],409);
  for(const [tok,from,to] of [[white,'f2','f3'],[black,'e7','e5'],[white,'g2','g4'],[black,'d8','h4']]){
   const [c,g]=await call(path+'/move',{from,to,rev},tok);assert.equal(c,200);rev=g.rev;
   assert.equal((await call(path+'/move',{from,to,rev:rev-1},tok))[0],409);assert.equal(g.fen,(await get(host.token))[1].fen);
  }
  assert.match((await get(black))[1].ending,/Checkmate/);assert.equal((await call(path+'/move',{from:'e2',to:'e4',rev},white))[0],409);
  assert.equal(random.mock.callCount(),1,'draw side only once; reconnecting cannot reroll');
 });
}
test('legacy open room keeps creator white and original token; join and both reconnect',async()=>{
 const env=fixture(),id='a'.repeat(32),token='legacy-host-token',hash=createHash('sha256').update(token).digest('hex');
 await env.DB.prepare('INSERT INTO rooms(id,wname,whash,updated) VALUES(?,?,?,?)').bind(id,'Existing host',hash,Date.now()).run();
 const call=client(env),path='/'+id;
 assert.deepEqual((await call(path))[1],{id,open:true});assert.equal((await call(path,null,token))[1].seat,'w');
 const [status,guest]=await call(path+'/join',{name:'New guest'});assert.equal(status,200);assert.equal((await call(path,null,guest.token))[1].seat,'b');
 const [c,m]=await call(path+'/move',{from:'e2',to:'e4',rev:1},token);assert.equal(c,200);assert.equal(m.san[0],'e4');
 assert.equal((await call(path,null,guest.token))[1].fen,m.fen);
});
test('castling, en passant, promotions, repetition, stalemate, 50 moves and material',()=>{let g=gameOf(['e4','e5','Nf3','Nc6','Bc4','Nf6','O-O']);assert.equal(g.get('f1').type,'r');g=gameOf(['e4','a6','e5','d5','exd6']);assert.equal(g.get('d5'),undefined);for(let p of 'qrbn'){g=new Chess('7k/P7/8/8/8/8/8/7K w - - 0 1');g.move({from:'a7',to:'a8',promotion:p});assert.equal(g.get('a8').type,p)}assert(gameOf(['Nf3','Nf6','Ng1','Ng8','Nf3','Nf6','Ng1','Ng8']).isThreefoldRepetition());assert(new Chess('7k/5K2/6Q1/8/8/8/8/8 b - - 0 1').isStalemate());assert(new Chess('7k/8/8/8/8/8/8/K7 w - - 0 1').isInsufficientMaterial());assert(new Chess('7k/8/8/8/8/8/8/KR6 w - - 100 53').isDrawByFiftyMoves())});
