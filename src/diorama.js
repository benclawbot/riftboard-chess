import {figure} from '/sculpt.js';
const meshes={};for(const s of ['w','b'])for(const t of 'prnbqk')meshes[s+t]=figure(s,t);
const cv=document.createElement('canvas'), panel=document.querySelector('.tableau'), grid=document.querySelector('#board');cv.setAttribute('aria-hidden','true');panel.append(cv);
const ctx=cv.getContext('2d');let last=null,hits=[];
export function renderScene(o){last=o;if(!ctx||!panel.clientWidth)return;panel.classList.add('rendered');const W=panel.clientWidth-8,H=Math.round(W*1.03),d=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}cv.style.height=H+'px';ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H);hits=[];
 let an=o.angle?-.13:.066,ca=Math.cos(an),sa=Math.sin(an),el=.94,ce=Math.cos(el),se=Math.sin(el),scale=W/9.36,cy=H*.52,ox=W*.5;
 function p(x,y,z){const X=x*ca-z*sa,Z=x*sa+z*ca;return [ox+X*scale,cy+(-y*ce+Z*se)*scale]}
 function poly(pts,color,line=null,width=1){ctx.beginPath();for(let i=0;i<pts.length;i++)i?ctx.lineTo(...pts[i]):ctx.moveTo(...pts[i]);ctx.closePath();ctx.fillStyle=color;ctx.fill();if(line){ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke()}}
 function quad(x,z,y=0){return [p(x,y,z),p(x+1,y,z),p(x+1,y,z+1),p(x,y,z+1)]}
 function band(x,z,size,y,c){poly([p(x,y,z),p(x+size,y,z),p(x+size,y,z+size),p(x,y,z+size)],c)}
 const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#252b40');bg.addColorStop(.6,'#343044');bg.addColorStop(1,'#1d2434');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 for(let i=0;i<45;i++){const x=(Math.sin(i*127.1)*45178%1+1)%1*W,y=(Math.sin(i*15.72)*15178%1+1)%1*H;ctx.fillStyle='#b6adb355';ctx.fillRect(x,y,1,1)}
 band(-4.18,-4.18,8.36,-.26,'#141a26');band(-4.18,-4.18,8.36,-.16,'#796a74');band(-4.18,-4.18,8.36,-.1,'#454658');band(-4.18,-4.18,8.36,-.04,'#c3a795');band(-4.13,-4.13,8.26,-.01,'#323643');
 const items=[], dots=[];const mv=o.game.history({verbose:true}).at(-1),legal=o.selected?o.game.moves({square:o.selected,verbose:true}):[];const file='abcdefgh';
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){const square=file[o.flipped?7-c:c]+(o.flipped?r+1:8-r),x=c-4,z=r-4,tile=quad(x,z);const piece=o.game.get(square),ch=piece?.type==='k'&&piece.color===o.game.turn()&&o.game.inCheck();
 const base=(r+c)%2?'#647480':'#bdbaad';poly(tile,ch?'#c77973':square===o.selected?'#e7c29a':base,base,.45);if(mv&&(mv.from===square||mv.to===square)){ctx.save();ctx.globalAlpha=.65;poly(quad(x,z,.007),'#e0b581');ctx.restore()}
 if(square===o.selected){ctx.beginPath();tile.forEach((q,i)=>i?ctx.lineTo(...q):ctx.moveTo(...q));ctx.closePath();ctx.strokeStyle='#fff6ba';ctx.lineWidth=2;ctx.stroke()}
 if(legal.some(m=>m.to===square)){const [X,Y]=p(x+.5,.01,z+.5);dots.push({X,Y,occupied:!!piece})}
 hits.push({tile,square});if(piece)items.push({x:x+.5,z:z+.5,piece});}
 ctx.fillStyle='#d6ceca';ctx.textAlign='center';ctx.font='bold '+Math.max(7,scale*.17)+'px system-ui';for(let i=0;i<8;i++){let a=p(i-3.5,-.03,4.12),b=p(-4.10,-.03,i-3.5);ctx.fillText(file[o.flipped?7-i:i],a[0],a[1]+2);ctx.fillText(String(o.flipped?i+1:8-i),b[0],b[1]+2)}
 const sh=(hex,f)=>'rgb('+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*f))).join(',')+')';
 items.sort((a,b)=>(a.x-b.x)*sa+(a.z-b.z)*ca);for(const {x,z,piece} of items){
 const [X,Y]=p(x,.01,z);ctx.beginPath();ctx.ellipse(X+scale*.04,Y+scale*.04,scale*.32,scale*.19,0,0,2*Math.PI);ctx.fillStyle='#18202e55';ctx.fill();
 let spin=(o.angle?-.58:.31)*(piece.color==='w'?1:-1),cc=Math.cos(spin),ss=Math.sin(spin),mesh=meshes[piece.color+piece.type],faces=[];
 for(const f of mesh){const vv=f.v.map(([a,b,c])=>[x+(a*cc+c*ss)*.72,b*.75,z+(c*cc-a*ss)*.72]),P=vv[0],Q=vv[1],T=vv[2],u=Q.map((v,i)=>v-P[i]),v=T.map((t,i)=>t-P[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
 if(n[0]*sa*ce+n[1]*se+n[2]*ca*ce<=0)continue;faces.push({pts:vv.map(a=>p(...a)),d:vv.reduce((a,[x,y,z])=>a+(x*sa+z*ca)*ce+y*se,0)/vv.length,col:sh(f.c,.72+.36*Math.max(0,(-.47*n[0]+.82*n[1]+.33*n[2])/l))})}
 faces.sort((a,b)=>a.d-b.d);for(const f of faces)poly(f.pts,f.col,f.col,Math.max(.25,scale*.005));
 // at small scale, type pip is always visible (no dependence on shape/color alone)
 const [bx,by]=p(x,.02,z+.35);ctx.fillStyle=piece.color==='w'?'#243341':'#35283c';ctx.beginPath();ctx.arc(bx,by,scale*.116,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff0d7';ctx.font='bold '+Math.max(7,scale*.175)+'px system-ui';ctx.fillText(piece.type.toUpperCase(),bx,by+scale*.06)}
 for(const {X,Y,occupied} of dots){ctx.beginPath();ctx.ellipse(X,Y,scale*(occupied?.43:.13),scale*(occupied?.32:.10),0,0,Math.PI*2);if(!occupied){ctx.fillStyle='#123c41';ctx.fill()}ctx.strokeStyle='#adffdf';ctx.lineWidth=2;ctx.stroke()}}
function inside(pt,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>pt[1])!==(b[1]>pt[1])&&pt[0]<(b[0]-a[0])*(pt[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect();const h=hits.find(h=>inside([e.clientX-r.left,e.clientY-r.top],h.tile));if(h)last?.tap(h.square)});
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(last&&!document.querySelector('#arena').hidden)renderScene(last)}).observe(panel);

