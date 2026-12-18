// Board-centred orbit. Azimuth zero looks along the files from White's home rank.
export const DEG=Math.PI/180, FOV=32, TARGET_Y=.20, TILE=1.02;
export const ZOOM_MIN=.67, ZOOM_MAX=4.5;
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v)),tau=2*Math.PI;
export function createOrbit(){
 const v={yaw:0,elevation:54*DEG,zoom:1,focusX:0,focusZ:0}; let session,reset,flipped;
 return {v,sync(s){if(session!==s.session||reset!==s.angle){v.yaw=s.flipped?Math.PI:0;v.elevation=54*DEG;v.zoom=1;v.focusX=v.focusZ=0}
 else if(flipped!==s.flipped)v.yaw=(v.yaw+Math.PI)%tau;
 session=s.session;reset=s.angle;flipped=s.flipped},
 change(dx,dy,scale,w,h,anchor){v.yaw=(v.yaw-dx*tau/Math.max(w,120))%tau;
 v.elevation=clamp(v.elevation+dy*Math.PI/Math.max(h,120),9*DEG,89.6*DEG);
 const next=clamp(v.zoom*scale,ZOOM_MIN,ZOOM_MAX);if(next===v.zoom)return;
 const previous=anchor&&optics(v,w,h).groundAt(...anchor);v.zoom=next;
 if(previous){const after=optics(v,w,h).groundAt(...anchor);if(after){
 v.focusX+=clamp(previous[0]-after[0],-4,4);v.focusZ+=clamp(previous[1]-after[1],-4,4)}}
 const lim=4.08*Math.max(0,1-1/v.zoom);v.focusX=lim?clamp(v.focusX,-lim,lim):0;v.focusZ=lim?clamp(v.focusZ,-lim,lim):0}};
}
// The eight corners of the board and its tallest pieces must fit at default zoom.
// Solve all frustum inequalities directly, independent of window aspect or orbit.
export function optics(v,w,h){
 const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),se=Math.sin(v.elevation),ce=Math.cos(v.elevation);
 const fy=1/Math.tan(FOV*DEG/2),fx=fy*h/w;let fit=0;
 for(let [edge,y] of [[4.46,-.4],[4.46,.02],[3.93,1.55]])for(let x of [-edge,edge])for(let z of [-edge,edge]){
   const f=x*sy+z*cy,dy=y-TARGET_Y,depth=f*ce+dy*se,up=dy*ce-f*se;
   fit=Math.max(fit,depth+Math.abs((x*cy-z*sy)*fx)/.975,depth+Math.abs(up*fy)/.95);
 }
 const tx=v.focusX||0,tz=v.focusZ||0,ideal=fit/v.zoom,d=Math.max(7.55+Math.max(0,-tx*sy-tz*cy)*ce,ideal),mag=d/ideal,scale=h*fy*mag/2;
 const fov=2*Math.atan(1/(fy*mag))/DEG;
 return {d,sy,cy,se,ce,fov,target:[tx,TARGET_Y,tz],eye:[tx+d*sy*ce,TARGET_Y+d*se,tz+d*cy*ce],
 groundAt(X,Y){const ny=(Y-h*.5)/scale,q=-TARGET_Y,den=se+ny*ce;if(den<.075)return null;
 const f=(ny*(d-q*se)+q*ce)/den,dep=d-f*ce-q*se;if(dep<.1)return null;
 const right=(X-w*.5)*dep/scale;return [tx+right*cy+f*sy,tz-right*sy+f*cy]},
 project(x,y,z){x-=tx;z-=tz;const f=x*sy+z*cy,q=y-TARGET_Y,depth=d-(f*ce+q*se),k=scale/depth;
 return [w/2+(x*cy-z*sy)*k,h/2+(f*se-q*ce)*k,k,depth]}};
}
// A gesture owns its contacts until every finger lifts. Never depend on the browser's synthetic click.
export function bindOrbit(el,orbit,onChange,onTap){
 let pts=new Map(),owned=false;const rect=()=>el.getBoundingClientRect();
 const metric=()=>{const [a,b]=[...pts.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}};
 function change(dx,dy,k,x,y){const r=rect();if(!r.width||!r.height)return;orbit.change(dx,dy,k,r.width,r.height,Number.isFinite(x)&&Number.isFinite(y)?[x-(r.left||0),y-(r.top||0)]:null);onChange()}
 const capture=id=>{try{el.setPointerCapture(id)}catch{}};
 el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;
 if(!pts.size)owned=false;pts.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,mouse:e.pointerType==='mouse'});
 if(pts.size>=2)owned=true;capture(e.pointerId);e.preventDefault()});
 el.addEventListener('pointermove',e=>{const a=pts.get(e.pointerId);if(!a)return;
 let before=pts.size===2?metric():null,dx=e.clientX-a.x,dy=e.clientY-a.y;
 a.x=e.clientX;a.y=e.clientY;
 if(before){const m=metric();change(m.x-before.x,m.y-before.y,before.d>=5&&m.d>=5?m.d/before.d:1,m.x,m.y)}
 else if(pts.size===1){const moved=Math.hypot(a.x-a.ox,a.y-a.oy)>6;
 if(a.mouse&&(moved||owned)){owned=true;change(dx,dy,1)}else if(moved)owned=true}
 e.preventDefault()});
 el.addEventListener('pointerup',e=>{let a=pts.get(e.pointerId);if(!a)return;
 let tap=pts.size===1&&!owned&&Math.hypot(e.clientX-a.ox,e.clientY-a.oy)<=6;pts.delete(e.pointerId);
 if(tap)onTap(e);e.preventDefault()});
 const cancel=e=>{if(pts.has(e.pointerId)){pts.delete(e.pointerId);owned=true}};
 el.addEventListener('pointercancel',cancel);el.addEventListener('lostpointercapture',cancel);
 // Browsers report trackpad slides and a mouse wheel through the same API. Keep a
 // burst on one axis mapping to avoid camera jumps when a smooth delta hits a notch.
 // Ctrl+wheel is also the browser-facing pinch signal in Chromium/Firefox.
 let lastWheel=-Infinity,burst='',lastPinch=-Infinity,native='',nativeAt=-Infinity,lastScale=1;
 const clock=e=>Number.isFinite(e.timeStamp)?e.timeStamp:performance.now();
 const block=e=>{if(e.cancelable!==false)e.preventDefault()};
 const opts={passive:false};
 el.addEventListener('wheel',e=>{
   const mode=e.deltaMode,dx=e.deltaX||0,dy=e.deltaY||0;
   if(!dx&&!dy)return;
   const now=clock(e),unit=mode===1?16:mode===2?rect().height:1;
   block(e);if(pts.size){owned=true;return}
   if(native==='scale'&&now-nativeAt<900 || e.ctrlKey&&native==='ended'&&now-nativeAt<120)return;
   if(e.ctrlKey){lastPinch=now;burst='';
     change(0,0,Math.exp(-.55*Math.tanh(dy*unit/65)),e.clientX,e.clientY);return}
   const notch=mode!==0||(!dx&&Number.isInteger(dy)&&Math.abs(dy)>=40&&[40,50,53,100,120].some(n=>dy%n===0));
   if(e.shiftKey||dx&&mode===0)burst='orbit';
   else if(!burst||now-lastWheel>150||now<lastWheel)burst=notch?'zoom':'orbit';
   lastWheel=now;
   if(burst==='orbit')change(-clamp(dx*unit,-100,100),-clamp(dy*unit,-100,100),1);
   else change(0,0,Math.exp(-clamp(dy*unit,-300,300)*.0016),e.clientX,e.clientY);
 },opts);
 // Safari can send cumulative GestureEvent scale instead of Ctrl+wheel. Only
 // one source owns a physical pinch, with raw contacts taking precedence on touchscreens.
 el.addEventListener('gesturestart',e=>{block(e);nativeAt=clock(e);native=pts.size?'touch':nativeAt-lastPinch<120?'wheel':'scale';
   if(pts.size)owned=true;lastScale=Number.isFinite(e.scale)&&e.scale>0?e.scale:1},opts);
 el.addEventListener('gesturechange',e=>{block(e);nativeAt=clock(e);if(pts.size){native='touch';owned=true;return}
   if(native!=='scale'||!Number.isFinite(e.scale)||e.scale<=0)return;
   const k=e.scale/lastScale;lastScale=e.scale;if(k!==1)change(0,0,k,e.clientX,e.clientY)},opts);
 el.addEventListener('gestureend',e=>{block(e);nativeAt=clock(e);native=native==='scale'?'ended':''},opts);
 el.ownerDocument?.defaultView?.addEventListener('blur',()=>{pts.clear();owned=false;burst=native='';lastPinch=lastWheel=nativeAt=-Infinity});
}

// A tall foreground silhouette must never swallow an occupied square in the next rank.
// Empty destinations still take priority during a move; outside the grid, use the figure.
export function mapBoardTap(tile, figure, game, selected) {
 if(tile && selected && game.moves({square:selected,verbose:true}).some(m=>m.to===tile))return tile;
 if(tile && game.get(tile))return tile;
 return figure||tile;
}
