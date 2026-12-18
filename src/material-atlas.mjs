// Original material library for the display miniatures. Deterministic, object-space UVs.
// Each finish owns 512x512 of a shared 2048x1024 atlas, independent of screen size.
const SIZE=512,W=SIZE*4,H=SIZE*2,M=Math,clip=(x,a=0,b=255)=>M.max(a,M.min(b,x));
export const ATLAS={width:W,height:H,cell:SIZE,names:['brushed alloy','lacquered plate','woven cloth','quarried stone','carved oak','tooled leather','painted skin','enamel and crystal']};
let made;
export function materialId(side,t,r,g,b,mode,y){if(y<.09)return 0;if(mode===2)return 7;let max=M.max(r,g,b),min=M.min(r,g,b);if(side==='b'){if(t==='r'){if(max-min<.22)return 3;if(b>r*1.12)return 2;if(r>g*1.48&&r>b*1.8)return 4;return g>r*1.1?6:0}if(t==='n'){if(r>g*1.23&&b>g*.80)return 6;if(g>r*1.13)return 2;return mode===1?0:5}if(g>r*1.06&&b>r*1.08)return 7;if(r>b*1.5&&r>g*1.2)return t==='b'?4:5;if(t==='p'&&g>r)return 6;if(t==='b'&&r>g*.94&&r>b*1.2&&y>.78)return 6;return mode===1?0:2}
if(t==='r'||t==='n')return mode===1?0:1;if(t==='p')return max>.44&&max-min<.23?1:(mode===1?0:5);if((t==='b'||t==='q')&&y>.75&&g>=b*1.18&&r>.25)return 6;if((t==='k'||t==='q')&&mode===1)return 0;if(t==='k'&&y>.97)return 1;return mode===1?0:2}
export function projectUV(out,index,x,y,z,axis,id){let u,v;if(axis===1){u=x+.5;v=z+.5}else{u=(axis===0?z:x)+.5;v=y/1.67}out[index]=(id%4*SIZE+3+clip(u,0,1)*(SIZE-7))/W;out[index+1]=(M.floor(id/4)*SIZE+3+(1-clip(v,0,1))*(SIZE-7))/H}
export function faceAxis(g,i){let x=M.abs(g[i+3]+g[i+13]+g[i+23]),y=M.abs(g[i+4]+g[i+14]+g[i+24]),z=M.abs(g[i+5]+g[i+15]+g[i+25]);return y>x&&y>z?1:x>z?0:2}
const noiseGrid=new Uint8Array(65536);{let r=0x6de84a0d;for(let i=0;i<noiseGrid.length;i++){r=(M.imul(r,1664525)+1013904223)>>>0;noiseGrid[i]=r>>>24}}
const N=(x,y)=>noiseGrid[((x&255)<<8)|(y&255)]/255, smooth=t=>t*t*(3-2*t);
function field(x,y,s){let u=x/s,v=y/s,a=M.floor(u),b=M.floor(v),j=smooth(u-a),k=smooth(v-b);return (N(a,b)*(1-j)+N(a+1,b)*j)*(1-k)+(N(a,b+1)*(1-j)+N(a+1,b+1)*j)*k}
export function getAtlas(){if(made)return made;let val=new Uint8Array(W*H),peak=new Uint8Array(W*H),rough=new Uint8Array(W*H);for(let id=0;id<8;id++){let ox=(id%4)*SIZE,oy=(id>>2)*SIZE;
for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){let i=(y+oy)*W+x+ox,xx=x+67*id,yy=y+31*id,f=N(xx,yy)-.5,l=field(xx,yy,36)-.5,m=field(xx,yy,8)-.5,track=0,v=0,h=0,r=0;
switch(id){
case 0:{let brush=N((xx/29)|0,yy)-.5,sc=((yy+((x*.10)|0)+9)%94<1&&field(xx,yy,42)>.47)?1:0;v=240+15*brush+17*l+9*f+sc*12;h=128+21*brush+sc*38;r=108+49*l+24*f;break}
case 1:{let chips=m>.29&&f>.20?1:0;v=243+9*l+7*m+chips*10;h=128+8*l-chips*52;r=110+24*l+chips*85;break}
case 2:{let a=x%4<2,b=y%4<2,weave=(a!==b?1:-1)*.55+(a?.18:-.18)+(b?.16:-.16);v=227+13*weave+14*l+4*f;h=130+23*weave+8*l;r=220+35*l+9*f;break}
case 3:{let pit=m>.23&&f>.08?1:0;v=226+27*l+21*m+13*f-pit*20;h=128+34*m+19*f-pit*24;r=209+35*m+17*f;break}
case 4:{let w=M.sin(y*.24+7*field(xx*.41,yy,28)+M.sin(x*.019+y*.008)*1.9),ring=w>.77?1:0;v=228+22*l+10*w-11*ring+7*f;h=128+22*w-15*ring+7*f;r=174+28*l+13*ring;break}
case 5:{let pore=f>.37&&m>.02?1:0;v=232+19*l+18*m-12*pore;h=130+17*m-27*pore;r=176+31*l+23*m;break}
case 6:{let px=field((xx>>2)<<2,(yy>>2)<<2,23);v=242+23*(px-.5)+4*m;h=128+9*m+5*f;r=205+24*m+14*l;break}
default:{let facet=field((xx>>3)<<3,(yy>>3)<<3,28);v=246+17*(facet-.5)+3*f;h=128+5*m;r=85+34*(facet-.5);break}}
val[i]=clip(v);peak[i]=clip(h);rough[i]=clip(r)}}return made={width:W,height:H,val,peak,rough}}
export function textureRGBA(atlas,micro){let a=new Uint8ClampedArray(W*H*4);for(let i=0;i<W*H;i++){let j=i*4;if(micro){a[j]=atlas.peak[i];a[j+1]=atlas.rough[i];a[j+2]=0}else{a[j]=a[j+1]=a[j+2]=atlas.val[i]}a[j+3]=255}return {width:W,height:H,data:a}}

