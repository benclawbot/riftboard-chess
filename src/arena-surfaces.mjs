// The Confluence's original material palette. Authored at multiple scales so it reads
// as two materials at arm's length, and not as a loud repeating grid from across the board.
export const SKINS=['grass','metal','rock','plate','timber','leaf','stone','water'];
const N=128,S=2*N,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),s=t=>t*t*(3-2*t);
function hash(x,y,seed){let h=Math.imul(x+seed*17,374761393)+Math.imul(y-seed*19,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296}
function field(x,y,k,seed){let a=Math.floor(x/k),b=Math.floor(y/k),f=s(x/k-a),g=s(y/k-b);return (hash(a,b,seed)*(1-f)+hash(a+1,b,seed)*f)*(1-g)+(hash(a,b+1,seed)*(1-f)+hash(a+1,b+1,seed)*f)*g}
const cache=new Map();
export function surfacePixels(kind,variant=0){
 const key=kind+'/'+variant;if(cache.has(key))return cache.get(key);
 const board=kind==='grass'||kind==='metal',w=board?S:N,sz=w/N,data=new Uint8ClampedArray(w*w*4),seed=variant+92;
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){
  let x=i/sz,y=j/sz,k=(j*w+i)*4,a=field(x,y,29,seed),b=field(x,y,6,seed+3),n=hash(i,j,seed),chunk=hash(x>>2,y>>2,seed+5),edge=Math.min(x,y,N-x,N-y),v=0,r,g,bl,alpha=255;
  if(kind==='grass'){
    // Mossy sod, broad irregular hummocks, catches on short blades and a shaded lip.
    const turf=25*(a-.5)+16*(b-.5)+6*(chunk-.5)+7*(n-.5);
    r=116+turf*1.33;g=147+turf;bl=66+turf*.77;
    if(edge<2){let sh=(2-edge)*6;r-=sh;g-=sh;bl-=sh*.65}
  }else if(kind==='metal'){
    const brush=hash(Math.floor(x/29),j,19)-.5,grit=4.5*(n-.5)+4*(b-.5)+3*brush;
    v=3*(a-.5)+grit;r=29+v;g=33+v;bl=38+v;
    // A recessed double bevel and four flush fasteners. No fake mirror highlight.
    if(edge<1.1){r=15;g=18;bl=20}else if(edge<2.1){r=55;g=61;bl=64}else if(edge<3.1){r=28;g=30;bl=32}
    const rx=Math.min(x,N-x)-7,ry=Math.min(y,N-y)-7,rad=rx*rx+ry*ry;
    if(rad<6){v=rad>3?7:rx+ry<-1?16:-8;r+=v;g+=v;bl+=v}
  }else{
    // Signed overlay for the baked triangle colour; positive = sunlit, negative = patina.
    const l=a-.5,m=b-.5,f=n-.5;
    if(kind==='rock'){
      const bend=7*Math.sin(x*.052)+5*Math.sin(x*.095+1.4)+5*l,yy=y+bend,band=yy/16-Math.floor(yy/16);
      v=22*l+23*m+9*f+(band<.12?-42:band<.19?19:band>.77?7:0);
      if(Math.abs((x+14*Math.sin(y*.035)+y*.22+7*l)%64-29)<1.05 && b>.32)v-=36;
    }else if(kind==='plate'){
      let xx=x%64,yy=y%32;v=6*l+9*f+(xx<1.7||yy<1.4?-48:xx<2.8||yy<2.4?18:0);
      if((xx>7&&xx<26&&yy>8&&yy<16)&&Math.floor((yy-8)/2)%2===0)v-=35;
      if((xx-56)**2+(yy-25)**2<3.6)v+=34;
    }else if(kind==='timber'){
      const grain=Math.sin(x*.8+5*Math.sin(y*.05)+2*b);v=22*l+13*grain+8*f+(x%21<1.3?-54:x%21<2.6?19:0);
    }else if(kind==='leaf'){
      const box=hash(Math.floor(x/6),Math.floor(y/6),seed+8);v=43*(box-.5)+22*m+15*l+(x%6<1&&box>.56?16:0);
    }else if(kind==='stone'){
      let row=Math.floor(y/13),xx=(x+(row%2)*14)%29,yy=y%13;v=17*l+19*m+13*f+(xx<1.1||yy<1.1?-43:yy<2.3?17:0);
    }else v=35*m+23*Math.sin(x*.49+5*a)+12*f;
    r=g=bl=v<0?0:255;alpha=Math.min(130,Math.abs(v)*(v<0?2.25:1.15));
  }
  data[k]=r;data[k+1]=g;data[k+2]=bl;data[k+3]=alpha;
 }
 if(kind==='grass'){
  // Individually drawn clusters, across a continuous meadow (no tall mesh blades over pieces).
  const mark=(x,y,c)=>{let i=(Math.round(y)*w+Math.round(x))*4;if(x<2||x>=w-2||y<2||y>=w-2)return;
   data[i]=c[0];data[i+1]=c[1];data[i+2]=c[2]};
  for(let h=0;h<780;h++){let x=hash(h,21,seed)*w,y=hash(h,45,seed)*w,t=hash(h,81,seed),len=(1.3+3*t)*sz,lt=hash(h,67,seed),col=lt>.62?[151+12*t,167+9*t,82]:lt>.26?[94,124+9*t,58]:[77,108,53];
   for(let strand=0;strand<(t>.5?3:2);strand++)for(let u=0;u<=1;u+=.15){let px=x+(strand-1)*2.1*sz*u+1.2*sz*u*u,py=y-len*u*(strand===1?1:.75);mark(px,py,col);if(!strand&&u<.55)mark(px+1,py,col)}
  }
 }
 let out={width:w,height:w,data};cache.set(key,out);return out
}
const canvases=new Map();
export function surfaceCanvas(kind,variant=0){let key=kind+'/'+variant;if(canvases.has(key))return canvases.get(key);
 let d=surfacePixels(kind,variant),c=document.createElement('canvas');c.width=c.height=d.width;
 let ctx=c.getContext('2d'),img=ctx.createImageData(d.width,d.height);img.data.set(d.data);ctx.putImageData(img,0,0);canvases.set(key,c);return c}
export function reliefCanvas(kind,variant=0){let k=kind+'-relief/'+variant;if(canvases.has(k))return canvases.get(k);
 let d=surfacePixels(kind,variant),c=document.createElement('canvas');c.width=c.height=d.width;let ctx=c.getContext('2d'),im=ctx.createImageData(c.width,c.height);
 for(let i=0;i<d.data.length;i+=4){let v=kind==='grass'?128+(d.data[i+1]-145)*1.7:128+(d.data[i]-29)*.7;im.data.set([v,v,v,255],i)}
 ctx.putImageData(im,0,0);canvases.set(k,c);return c}
// Fill a perspective polygon using its screen-space triangle and the same three material UVs.
// Clipping is inherited from the path, so landmarks keep their silhouettes at low camera angles.
function basis(a,b,c,u,v,t){let ux=v[0]-u[0],uy=v[1]-u[1],vx=t[0]-u[0],vy=t[1]-u[1],det=ux*vy-vx*uy;if(Math.abs(det)<1e-5)return null;
 let dx=b[0]-a[0],ex=c[0]-a[0],dy=b[1]-a[1],ey=c[1]-a[1],A=(dx*vy-ex*uy)/det,C=(ex*ux-dx*vx)/det,B=(dy*vy-ey*uy)/det,D=(ey*ux-dy*vx)/det;
 return [A,B,C,D,a[0]-u[0]*A-u[1]*C,a[1]-u[0]*B-u[1]*D]}
const patterns=new WeakMap();
export function texturedFace(c,a,b,d,uv,kind,variant=0){if(!c.createPattern||typeof DOMMatrix==='undefined')return;
 let by=patterns.get(c);if(!by){by=new Map();patterns.set(c,by)}const key=kind+variant;let pat=by.get(key);if(!pat){pat=c.createPattern(surfaceCanvas(kind,variant),'repeat');by.set(key,pat)}
 let m=basis(a,b,d,...uv);if(!m||!pat)return;pat.setTransform(new DOMMatrix(m));c.fillStyle=pat;c.fill()}
export function paintSquare(c,p,x,z,light,variant){let kind=light?'grass':'metal',sz=S;
 const path=(a,b,d)=>{c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.closePath()};
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){let a=i/2,b=j/2,q=[[a,b],[a+.5,b],[a+.5,b+.5],[a,b+.5]],v=q.map(([u,t])=>p(x+u,0,z+t)),uv=q.map(([u,t])=>[u*sz,t*sz]);for(let [k,l,m] of [[0,1,2],[0,2,3]]){path(v[k],v[l],v[m]);texturedFace(c,v[k],v[l],v[m],[uv[k],uv[l],uv[m]],kind,variant)}}
}
