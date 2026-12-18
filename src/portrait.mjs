import {ATLAS,getAtlas,projectUV,materialId,faceAxis} from './material-atlas.mjs';
// Deterministic CPU triangle rasterizer for the curator's close camera, sprites and GL fallback.
// Actual authored triangle surfaces, per-vertex normals, metal highlights and depth-tested self occlusion.
// No painting is substituted for the game models. No external libraries or post-processing assets.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),normalize=v=>{let l=Math.hypot(...v)||1;return v.map(x=>x/l)};
export function rasterMini(mesh,{width=288,height=320,yaw=.36,pitch=.17,ground=.14,tall=1.67,perspective=.025,modelKey=null,boardStudio=false}={}){
 let g=mesh.g||mesh,W=width,H=height,buf=new Uint8ClampedArray(W*H*4),depth=new Float32Array(W*H).fill(-1000),cx=Math.cos(yaw),sx=Math.sin(yaw),ce=Math.cos(pitch),se=Math.sin(pitch),S=(H*(1-ground)-5)/tall,baseY=H*(1-ground),baseX=W*.5,light=normalize([-.56,.72,.60]),half=normalize([light[0],light[1],light[2]+1]);
 // projected triangle attributes are reused: xy,z,normal xyz at each vertex
 let p=new Float64Array(18),uv=new Float64Array(6),tex=modelKey?getAtlas():null;
 for(let i=0;i<g.length;i+=30){let rgbR=g[i+6]*255,rgbG=g[i+7]*255,rgbB=g[i+8]*255,mode=g[i+9];if(tex){let id=materialId(modelKey[0],modelKey[1],g[i+6],g[i+7],g[i+8],mode,(g[i+1]+g[i+11]+g[i+21])/3),axis=faceAxis(g,i);for(let j=0;j<3;j++){let k=i+j*10;projectUV(uv,j*2,g[k],g[k+1],g[k+2],axis,id)}}
 for(let j=0;j<3;j++){let k=i+j*10,n=j*6,x=g[k],y=g[k+1],z=g[k+2],xr=x*cx+z*sx,zr=z*cx-x*sx,d=zr*ce+y*se,pr=1/(1-d*perspective),nx=g[k+3],ny=g[k+4],nz=g[k+5],nnz=nz*cx-nx*sx;p[n]=baseX+xr*S*pr;p[n+1]=baseY+(-y*ce+zr*se)*S*pr;p[n+2]=d;p[n+3]=nx*cx+nz*sx;p[n+4]=ny*ce-nnz*se;p[n+5]=nnz*ce+ny*se}
 let x0=p[0],y0=p[1],x1=p[6],y1=p[7],x2=p[12],y2=p[13],den=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);if(den>-.002)continue;
 let X0=Math.max(0,Math.floor(Math.min(x0,x1,x2))),X1=Math.min(W-1,Math.ceil(Math.max(x0,x1,x2))),Y0=Math.max(0,Math.floor(Math.min(y0,y1,y2))),Y1=Math.min(H-1,Math.ceil(Math.max(y0,y1,y2))),inv=1/den,du=(y1-y2)*inv,dv=(y2-y0)*inv;
 for(let y=Y0;y<=Y1;y++){let u=((y1-y2)*(X0+.5-x2)+(x2-x1)*(y+.5-y2))*inv,v=((y2-y0)*(X0+.5-x2)+(x0-x2)*(y+.5-y2))*inv;for(let x=X0;x<=X1;x++,u+=du,v+=dv){let w=1-u-v;if(u<-.0001||v<-.0001||w<-.0001)continue;let off=y*W+x,d=u*p[2]+v*p[8]+w*p[14];if(d<depth[off])continue;depth[off]=d;let nx=u*p[3]+v*p[9]+w*p[15],ny=u*p[4]+v*p[10]+w*p[16],nz=u*p[5]+v*p[11]+w*p[17],ln=Math.hypot(nx,ny,nz)||1;nx/=ln;ny/=ln;nz/=ln;let L=Math.max(0,nx*light[0]+ny*light[1]+nz*light[2]),wrap=Math.max(0,.4+.27*nx+.46*ny-.25*nz),shine=Math.pow(Math.max(0,nx*half[0]+ny*half[1]+nz*half[2]),mode===1?33:44)*(mode===1?63:16),rim=Math.pow(1-Math.max(0,nz),3)*Math.max(0,nx*.6+ny*.3+.15)*(mode===1?52:25),f=mode===2?1.18:(.53+.43*L+.15*wrap),idx=off*4;if(tex&&mode!==2){let tx=clamp(((u*uv[0]+v*uv[2]+w*uv[4])*tex.width)|0,0,tex.width-1),ty=clamp(((u*uv[1]+v*uv[3]+w*uv[5])*tex.height)|0,0,tex.height-1),ti=ty*tex.width+tx;let relief=(tex.peak[ti]-tex.peak[ty*tex.width+Math.max(0,tx-2)])*.0012;f*=clamp(tex.val[ti]/250+relief,.68,1.1);shine*=1.6-tex.rough[ti]/260}if(boardStudio&&mode!==2){
 // Softbox faces: broad satin highlight, a warm key and cool edge bounce; keep the black point inside crevices.
 const ndv=clamp(nz,0,1),spec=Math.max(0,nx*-.27+ny*.51+nz*.817),
 key=Math.max(0,-.62*nx+.55*ny+.56*nz),edge=Math.max(0,.75*nx+.30*ny-.43*nz),
 metal=mode===1,albedo=(rgbR+rgbG+rgbB)/765,dark=Math.max(0,.47-albedo);
 let broad=spec**(metal?11:7)*(metal?31:8),sky=(.5+.5*ny),fresnel=(1-ndv)**2;
 f*=.86+.18*key+.082*sky;shine=shine*.55+broad;
 rim+=edge*(.27+.73*fresnel)*(metal?43:20)+dark*(11+key*22);
 }
 buf[idx]=rgbR*f+(shine+rim)*(mode===1?1.09:.92);buf[idx+1]=rgbG*f*.996+shine+rim;buf[idx+2]=rgbB*f*(1.04-.052*L)+shine*.95+rim*1.12;buf[idx+3]=255}}
 }
 // Cheap depth AO only at neighboring overlapping surfaces, never the open silhouette.
 let rad=Math.max(1,Math.round(W*.012));for(let y=rad;y<H-rad;y++)for(let x=rad;x<W-rad;x++){let i=y*W+x,d=depth[i];if(d< -999)continue;let occ=0;for(let j of [i-rad,i+rad,i-rad*W,i+rad*W]){let delta=depth[j]-d;if(delta>.024&&delta<.33)occ+=Math.min(1,(delta-.024)*8)}let f=1-occ*.035;let k=i*4;buf[k]*=f;buf[k+1]*=f;buf[k+2]*=f}
 return {width:W,height:H,data:buf}
}

