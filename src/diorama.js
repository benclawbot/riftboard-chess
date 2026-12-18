import {renderBoardPose,POSE_KEYS,PW,PH,openingSeat,quant} from './board-pose.mjs';
import {presentationGate} from './presentation-gate.mjs';
import {paintSquare} from './arena-surfaces.mjs';
import {skyFrame,drawTerrain} from './floating-arena.mjs';
import {createOrbit,optics,bindOrbit,TILE,mapBoardTap} from './board-camera.mjs';
import {chamberSound} from '/clash.js';
import {NAMES,ROLE} from '/roster.mjs';
import {TweenManager,Ease} from '/kg/tween.js';
import {GAITS,strideEasing} from '/kg/gait.js';
const panel=document.querySelector('.tableau'),cv=document.createElement('canvas'),hw=document.createElement('canvas'),lens=document.querySelector('#piece-lens');cv.setAttribute('aria-hidden','true');hw.setAttribute('aria-hidden','true');panel.append(cv);const c=cv.getContext('2d'),tw=new TweenManager(),imgs=new Map();let s,ready,attempted=false,hits=[],sprites=[],lastFen,session,previous=new Map(),anim=null,raf=0,lastT=0,flash=0;const R=Math,rm=matchMedia('(prefers-reduced-motion: reduce)');
const orbit=createOrbit();
const gate=presentationGate({active:()=>!document.hidden&&panel.clientWidth>0,onShow(mode){panel.dataset.scenePhase=mode;panel.setAttribute('aria-busy',String(mode==='loading'))},onSoftware(){const dispose=ready?.dispose;ready=null;try{dispose?.()}catch{}hw.remove();if(!c){gate.accessible();panel.classList.remove('rendered');return}if(!cv.isConnected)panel.append(cv);go()},onWake:()=>{rescuePoses();go()}});
// WebGL-free fallback: cache the 12 original meshes rasterized from the current camera,
 // not permanently front-facing billboards. Orbit/reprojection remains live during baking.
let bakes=new Map(),bakeWorker=null,bakeTimer=0,bakeKey='',bakeId=0,queued=null,completedKey='',rescueId=-1;const sheets=new Map();
function stopBake(){clearTimeout(bakeTimer);bakeKey='';bakeId++;if(bakeWorker)bakeWorker.terminate();bakeWorker=null}
function toCanvas(im){let el=document.createElement('canvas');el.width=PW;el.height=PH;el.getContext('2d').putImageData(new ImageData(im.data,PW,PH),0,0);return el}
function installRoster(set,k,id){if(id!==bakeId||k!==bakeKey||set.size!==12||completedKey===k)return;
 bakes=set;completedKey=k;go()}
function loadSheet(seat){if(!sheets.has(seat)){const job=new Promise((ok,bad)=>{let im=new Image();im.onload=()=>{const set=new Map();
  POSE_KEYS.forEach((key,i)=>{let el=document.createElement('canvas');el.width=PW;el.height=PH;el.getContext('2d').drawImage(im,i%6*PW,Math.floor(i/6)*PH,PW,PH,0,0,PW,PH);set.set(key,el)});ok(set)};
 im.onerror=bad;im.src='/art/opening-'+seat+'.png'});sheets.set(seat,job)}return sheets.get(seat)}
function rescuePoses(){if(gate.route!=='software'||!queued||completedKey===bakeKey||rescueId===bakeId)return;
 const {id,k,y,p,set}=queued;rescueId=id;const tick=()=>{if(id!==bakeId||completedKey===k)return;try{const next=POSE_KEYS.find(key=>!set.has(key));
 if(next)set.set(next,toCanvas(renderBoardPose(next,y,p)));if(set.size===12)installRoster(set,k,id);else setTimeout(tick,8)
 }catch{gate.accessible();panel.classList.remove('rendered');cv.remove()}};setTimeout(tick,0)}
function queueSculpts(){if(ready||gate.route!=='software')return;
 const y=quant(orbit.v.yaw),p=quant(orbit.v.elevation),k=y+':'+p;if(k===bakeKey)return;
 bakeKey=k;const id=++bakeId,set=new Map(),seat=openingSeat(y,p);queued={id,k,y,p,set};clearTimeout(bakeTimer);
 if(seat)loadSheet(seat).then(poses=>installRoster(poses,k,id)).catch(()=>{if(id===bakeId)rescuePoses()});
 bakeTimer=setTimeout(()=>{if(ready||completedKey===k)return;if(typeof Worker==='undefined'){rescuePoses();return}try{if(!bakeWorker){bakeWorker=new Worker('/board-impostors.mjs',{type:'module'});bakeWorker.onerror=rescuePoses}
 const queue=POSE_KEYS.slice(),next=()=>{if(id!==bakeId||completedKey===k||!queue.length)return;bakeWorker.postMessage({id,key:queue.shift(),yaw:y,pitch:p})};
 bakeWorker.onmessage=({data:d})=>{if(!d||d.id!==id||id!==bakeId||completedKey===k)return;if(d.error){rescuePoses();return}
 set.set(d.key,toCanvas(d));if(set.size===12)installRoster(set,k,id);else next()};next();}catch{rescuePoses()}},90)}
function go(){if(gate.route!=='software')return;if(!raf&&!ready)raf=requestAnimationFrame(tick)}
function tick(t){raf=0;if(ready||!s||!panel.clientWidth)return;tw.update(R.min(.08,(t-lastT)/1000||.016));lastT=t;paint();if(anim||performance.now()<flash)go()}
const pointIn=(x,y,poly)=>{let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside};
function paint(){if(!s||!panel.clientWidth||!c)return;let W=panel.clientWidth,H=R.max(1,panel.clientHeight),d=R.min(1.65,devicePixelRatio||1);if(cv.width!==R.round(W*d)||cv.height!==R.round(H*d)){cv.width=R.round(W*d);cv.height=R.round(H*d);cv.style.height=H+'px'}c.setTransform(d,0,0,d,0,0);const lens=optics(orbit.v,W,H),p=(x,y,z)=>lens.project(x*TILE,y,z*TILE),K=p(0,0,0)[2],ang=orbit.v.elevation;queueSculpts();function poly(pts,col,stroke){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.65;c.stroke()}}let rect=(x,z,w,h,y,col,line)=>poly([p(x,y,z),p(x+w,y,z),p(x+w,y,z+h),p(x,y,z+h)],col,line);const envkey=[W,H,orbit.v.yaw,orbit.v.elevation,orbit.v.zoom,orbit.v.focusX,orbit.v.focusZ,sky.complete].join('/');if(envkey!==terrainKey){terrainKey=envkey;const scale=Math.min(d,1.25);terrain.width=Math.round(W*scale);terrain.height=Math.round(H*scale);const env=terrain.getContext('2d');env.setTransform(scale,0,0,scale,0,0);skyFrame(env,sky,lens,W,H);drawTerrain(env,lens,W,H)}
 c.drawImage(terrain,0,0,W,H);
 if(envkey!==boardKey){boardKey=envkey;boardSkin.width=cv.width;boardSkin.height=cv.height;
 const b=boardSkin.getContext('2d');b.setTransform(d,0,0,d,0,0);
 const slab=(size,y,col)=>{let t=size/2;b.beginPath();[p(-t,y,-t),p(t,y,-t),p(t,y,t),p(-t,y,t)].forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y));b.closePath();b.fillStyle=col;b.fill()};
 for(let [size,y,col] of [[8.84,-.36,'#182027'],[8.82,-.27,'#48535a'],[8.75,-.22,'#b79d68'],[8.73,-.17,'#394047'],[8.64,-.075,'#545b59'],[8.53,-.025,'#b5a173'],[8.44,-.014,'#333b3e'],[8.17,0,'#353c3d']])slab(size,y,col);
 for(let r=0;r<8;r++)for(let k=0;k<8;k++){let x=k-4,z=r-4,light=(r+k)%2===0,quad=[p(x,0,z),p(x+1,0,z),p(x+1,0,z+1),p(x,0,z+1)];
 if(quad.every(a=>a[0]<0)||quad.every(a=>a[0]>W)||quad.every(a=>a[1]<0)||quad.every(a=>a[1]>H))continue;
 b.beginPath();quad.forEach(([u,v],i)=>i?b.lineTo(u,v):b.moveTo(u,v));b.closePath();b.fillStyle=light?'#789347':'#1d2226';b.fill();
 paintSquare(b,p,x,z,light,light?(k*3+(8-r)*7)%3:0);
 b.beginPath();quad.forEach(([u,v],i)=>i?b.lineTo(u,v):b.moveTo(u,v));b.closePath();b.strokeStyle='#26312bd0';b.lineWidth=.8;b.stroke()
 }}c.drawImage(boardSkin,0,0,W,H);
 let all=[],leg=new Set(s.selected?s.game.moves({square:s.selected,verbose:true}).map(x=>x.to):[]),last=s.game.history({verbose:true}).at(-1);hits=[];sprites=[];let coord=sq=>{let x='abcdefgh'.indexOf(sq[0])-3.5,z=4.5-Number(sq[1]);return [x,z]};
 for(let r=0;r<8;r++)for(let k=0;k<8;k++){let sq='abcdefgh'[k]+(8-r),x=k-4,z=r-4,light=(r+k)%2===0;let tile=[p(x,0,z),p(x+1,0,z),p(x+1,0,z+1),p(x,0,z+1)];if(last&&(sq===last.from||sq===last.to))poly(tile,'#efbb493c');if(sq===s.selected){poly(tile,'#f1b53a62','#fff0a4');c.lineWidth=1}hits.push({sq,tile});let a=s.game.get(sq);if(a?.type==='k'&&a.color===s.game.turn()&&s.game.inCheck())poly(tile,'#dc494b55','#ffbfb1');if(a){let dest=[x+.5,z+.5],y=0;if(anim?.to===sq){let f=coord(anim.from);dest=dest.map((n,i)=>f[i]+(n-f[i])*anim.t);y=R.sin(anim.t*Math.PI)*(a.type==='n'?.91:.065)}all.push({sq,key:a.color+a.type,x:dest[0],z:dest[1],y})}if(leg.has(sq)){let [X,Y,B]=p(x+.5,.017,z+.50);c.beginPath();c.ellipse(X,Y,B*(a?.43:.12),B*(a?.31:.082),0,0,Math.PI*2);c.fillStyle=a?'#e44b413c':'#24343d';c.fill();c.strokeStyle=a?'#ffad86':'#fff4bd';c.lineWidth=R.max(1,W*.003);c.stroke()}}
 for(let i=0;i<8;i++){let [x,y]=p(i-3.5,.002,4.14);c.fillStyle='#f3d8a5';c.textAlign='center';c.font='600 '+R.max(7,K*.147)+'px system-ui';c.fillText('abcdefgh'[i],x,y+2)}
 if(anim?.victim&&anim.t<.86){let [x,z]=coord(anim.cap);all.push({sq:anim.cap,key:anim.victim,x,z,y:0,alpha:R.min(1,(.86-anim.t)*6)})}
 all.sort((a,b)=>(a.x-b.x)*lens.sy+(a.z-b.z)*lens.cy);
 for(let a of all){let [X,Y,B]=p(a.x,.008,a.z);c.save();c.translate(X+B*.083,Y+B*.046);c.scale(1,.49);let g=c.createRadialGradient(0,0,1,0,0,B*.54);g.addColorStop(0,'rgba(12,16,23,.74)');g.addColorStop(.46,'rgba(21,22,28,.46)');g.addColorStop(.76,'rgba(25,24,25,.14)');g.addColorStop(1,'rgba(38,22,16,0)');c.fillStyle=g;c.fillRect(-B*.55,-B*.55,B*1.1,B*1.1);c.restore();let im=bakes.get(a.key);if(im){let h=B*2.49,w=h*PW/PH,bottom=Y+.26*h-a.y*B*lens.ce,top=bottom-h;c.globalAlpha=a.alpha??1;c.drawImage(im,X-w*.5,top,w,h);c.globalAlpha=1;sprites.push({x:X,y:Y,top:top+h*.22,w:w*.53,b:B,sq:a.sq})}}
 if(last&&performance.now()<flash&&!rm.matches){let [x,z]=coord(last.to),[X,Y,B]=p(x,.25,z),t=(flash-performance.now())/430,g=c.createRadialGradient(X,Y,0,X,Y,B*.61);g.addColorStop(0,'rgba(255,228,143,'+t*.64+')');g.addColorStop(1,'#ffd57300');c.fillStyle=g;c.fillRect(X-B,Y-B,B*2,B*2)}
 cv.dataset.renderer='illustrated-perspective';panel.classList.add('rendered');gate.softwareFrame(bakes.size===12&&completedKey===bakeKey)}
bindOrbit(cv,orbit,go,e=>{let r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,tile=hits.find(h=>pointIn(x,y,h.tile)),fig=sprites.slice().reverse().find(h=>R.abs(h.x-x)<h.w*.48&&y>=h.top&&y<h.y);let sq=mapBoardTap(tile?.sq,fig?.sq,s.game,s.selected);if(sq)s.tap(sq)});
const terrain=document.createElement('canvas'),boardSkin=document.createElement('canvas'),sky=new Image();let terrainKey='',boardKey='';sky.onload=()=>{terrainKey='';go()};sky.src='/art/confluence-sky.png';let pendingHW;export function renderScene(state){s=state;orbit.sync(s);chamberSound(s);let p=s.selected&&s.game.get(s.selected);lens.dataset.piece=p?p.color+p.type:'';lens.hidden=!p;if(p){lens.querySelector('img').src='/art/'+p.color+p.type+'0.png';lens.querySelector('strong').textContent=NAMES[p.color][p.type];lens.querySelector('small').textContent=(p.color==='w'?'Star Order':'Overworld')+' · '+ROLE[p.type]+' · '+s.selected.toUpperCase()}if(ready){ready(s);return}let m=s.game.history({verbose:true}).at(-1),fen=s.game.fen();if(lastFen!==fen||session!==s.session){tw.cancelAll();anim=null;if(m&&m.before===lastFen&&session===s.session&&!rm.matches){let cap=m.flags.includes('e')?m.to[0]+m.from[1]:m.to;let a={from:m.from,to:m.to,t:0,cap,victim:m.captured?previous.get(cap):null};anim=a;tw.to({duration:m.piece==='n'?.62:.47,easing:m.piece==='n'?Ease.inOutCubic:strideEasing(.24),onUpdate:t=>a.t=t}).then(()=>{if(anim===a){anim=null;flash=performance.now()+430;go()}})}lastFen=fen;session=s.session;previous=new Map(s.game.board().flat().filter(Boolean).map(p=>[p.square,p.color+p.type]))}go();if(!attempted&&panel.clientWidth){attempted=true;gate.begin();pendingHW=import('/chamber.js').then(({mount})=>{if(gate.route==='software')return;
 panel.append(hw);try{const run=mount(panel,hw,()=>gate.software(),undefined,orbit,()=>{if(gate.route==='software')return;gate.hardwareFrame(true);stopBake();cv.remove()});ready=run;run(s)}
 catch(e){console.warn('3D chamber unavailable:',e.message);gate.software()}}).catch(e=>{console.warn('Chamber fallback:',e.message);gate.software()})}}

new ResizeObserver(go).observe(panel);

document.querySelector('#saveboard').onclick=()=>{let source=ready?hw:cv;source.dispatchEvent(new Event('rift-photo'));source.toBlob(blob=>{if(!blob)return;let href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download='Riftboard-Chamber.png';a.click();setTimeout(()=>URL.revokeObjectURL(href),15000)},'image/png')};
