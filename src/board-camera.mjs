// Board-centred orbit. Azimuth zero looks along the files from White's home rank.
export const DEG=Math.PI/180, FOV=32, TARGET_Y=.20, TILE=1.02;
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v)),tau=2*Math.PI;
export function createOrbit(){
 const v={yaw:0,elevation:54*DEG,zoom:1}; let session,reset,flipped;
 return {v,sync(s){if(session!==s.session||reset!==s.angle){v.yaw=s.flipped?Math.PI:0;v.elevation=54*DEG;v.zoom=1}
 else if(flipped!==s.flipped)v.yaw=(v.yaw+Math.PI)%tau;
 session=s.session;reset=s.angle;flipped=s.flipped},
 change(dx,dy,scale,w,h){v.yaw=(v.yaw-dx*tau/Math.max(w,120))%tau;
 v.elevation=clamp(v.elevation+dy*Math.PI/Math.max(h,120),9*DEG,89.6*DEG);
 v.zoom=clamp(v.zoom*scale,.67,2.15)}};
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
 const d=Math.max(7.55,fit/v.zoom),scale=h*fy/2;
 return {d,sy,cy,se,ce,eye:[d*sy*ce,TARGET_Y+d*se,d*cy*ce],
 project(x,y,z){const f=x*sy+z*cy,q=y-TARGET_Y,depth=d-(f*ce+q*se),k=scale/depth;
 return [w/2+(x*cy-z*sy)*k,h/2+(f*se-q*ce)*k,k,depth]}};
}
// A gesture owns its contacts until every finger lifts. Never depend on the browser's synthetic click.
export function bindOrbit(el,orbit,onChange,onTap){
 let pts=new Map(),owned=false;const rect=()=>el.getBoundingClientRect();
 const metric=()=>{const [a,b]=[...pts.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}};
 function change(dx,dy,k){const r=rect();orbit.change(dx,dy,k,r.width,r.height);onChange()}
 const capture=id=>{try{el.setPointerCapture(id)}catch{}};
 el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;
 if(!pts.size)owned=false;pts.set(e.pointerId,{x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,mouse:e.pointerType==='mouse'});
 if(pts.size>=2)owned=true;capture(e.pointerId);e.preventDefault()});
 el.addEventListener('pointermove',e=>{const a=pts.get(e.pointerId);if(!a)return;
 let before=pts.size===2?metric():null,dx=e.clientX-a.x,dy=e.clientY-a.y;
 a.x=e.clientX;a.y=e.clientY;
 if(before){const m=metric();change(m.x-before.x,m.y-before.y,before.d>=5&&m.d>=5?m.d/before.d:1)}
 else if(pts.size===1){const moved=Math.hypot(a.x-a.ox,a.y-a.oy)>6;
 if(a.mouse&&(moved||owned)){owned=true;change(dx,dy,1)}else if(moved)owned=true}
 e.preventDefault()});
 el.addEventListener('pointerup',e=>{let a=pts.get(e.pointerId);if(!a)return;
 let tap=pts.size===1&&!owned&&Math.hypot(e.clientX-a.ox,e.clientY-a.oy)<=6;pts.delete(e.pointerId);
 if(tap)onTap(e);e.preventDefault()});
 const cancel=e=>{if(pts.has(e.pointerId)){pts.delete(e.pointerId);owned=true}};
 el.addEventListener('pointercancel',cancel);el.addEventListener('lostpointercapture',cancel);
 el.addEventListener('wheel',e=>{const unit=e.deltaMode===1?16:e.deltaMode===2?rect().height:1;
 change(0,0,Math.exp(-clamp(e.deltaY*unit,-300,300)*.0016));e.preventDefault()},{passive:false});
}

// A tall foreground silhouette must never swallow an occupied square in the next rank.
// Empty destinations still take priority during a move; outside the grid, use the figure.
export function mapBoardTap(tile, figure, game, selected) {
 if(tile && selected && game.moves({square:selected,verbose:true}).some(m=>m.to===tile))return tile;
 if(tile && game.get(tile))return tile;
 return figure||tile;
}
