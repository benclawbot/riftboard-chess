import {texturedFace} from './arena-surfaces.mjs';
// The Confluence: one fixed miniature set shared by WebGL and the illustrated renderer.
// World units, not screen space. Rank one (+z) is Star Order, rank eight (-z) Overworld.
const tau=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rng(x){return()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)}
function tint(hex,n){let a=parseInt(hex.slice(1),16);return '#'+[16,8,0].map(k=>Math.round(clamp((a>>k&255)*n,0,255)).toString(16).padStart(2,'0')).join('')}
export function buildArena(){
 const random=rng(3250981),tris=[],r=(a,b)=>a+(b-a)*random(),pick=a=>a[Math.floor(random()*a.length)];
 let tag='basalt',anchor=null,skin='rock';
 function triangle(a,b,c,color,unlit=false){
  const u=b.map((n,i)=>n-a[i]),v=c.map((n,i)=>n-a[i]),nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0],len=Math.hypot(nx,ny,nz)||1;
  let light=unlit?1:.79+.20*(nx*-.53+ny*.80+nz*.28)/len+.06*ny/len;
  const X=Math.abs(nx),Y=Math.abs(ny),Z=Math.abs(nz);
  // On a grassy upper shelf use mottled vegetation, not the vertical fault-line pattern.
  const finish=skin==='rock'&&ny>0&&Y>=X&&Y>=Z&&['#859060','#989875','#7b8657'].includes(color)?'leaf':skin;
  const fac=finish==='rock'?72:skin==='leaf'?112:skin==='plate'?122:148;
  const uv=[a,b,c].map(([x,y,z])=>Y>X&&Y>Z?[x*fac,z*fac]:X>Z?[z*fac,-y*fac]:[x*fac,-y*fac]);
  tris.push({a,b,c,color:tint(color,light),tag,anchor,uv,skin:unlit?null:finish});
 }
 const quad=(a,b,c,d,k,e)=>{triangle(a,b,c,k,e);triangle(a,c,d,k,e)};
 function box(x,y,z,w,h,d,c,lit=false){
  const saved=skin;skin=tag==='star-order'?'plate':tag==='overworld'?(['#72924d','#396a49','#89a54d','#538050','#61894f','#91a95c','#859957'].includes(c)?'leaf':['#806047','#ae9777','#716948','#5b4939','#a5825d'].includes(c)?'timber':['#93cdc5','#b5ddd0'].includes(c)?'water':'stone'):'rock';
  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y1=y+h;
  let a=[x0,y,z0],b=[x1,y,z0],f=[x1,y,z1],g=[x0,y,z1],A=[x0,y1,z0],B=[x1,y1,z0],F=[x1,y1,z1],G=[x0,y1,z1];
  quad(A,G,F,B,c,lit);quad(g,f,F,G,c,lit);quad(b,a,A,B,c,lit);
  quad(a,g,G,A,c,lit);quad(f,b,B,F,c,lit);quad(a,b,f,g,c,lit);skin=saved;
 }
 function rock(x,z,rx,rz,top,depth,n,main=false){
  const rot=r(0,.2),rings=[],cs=main?['#928475','#8b827b','#ad977c','#6e7778','#a79c89','#766d68']:['#8b8781','#747d79','#a99a80','#8c8881'];
  const shape=Array.from({length:n},(_,i)=>{let a=tau*i/n+rot;return [Math.cos(a),Math.sin(a),r(.94,1.04),r(-.15,.15)]});
  for(let j=0;j<5;j++){let scale=[1,.99,.84,.65,.19][j];rings.push(shape.map(([cx,cz,fac,tilt],i)=>{let m=j===0?1:fac*r(.86,1.12),squash=main?Math.max(Math.abs(cx),Math.abs(cz)):1;return [x+rx*cx*scale*m/squash+(j===4?r(-.3,.3):0),top-[0,.12,.36,.71,1][j]*depth+(j===0?tilt*.15:tilt+r(-.10,.10)*depth),z+rz*cz*scale*m/squash]}))}
  for(let j=0;j<4;j++)for(let i=0;i<n;i++){let k=(i+1)%n,a=rings[j][i],b=rings[j][k],c=rings[j+1][k],d=rings[j+1][i];let cols=j===0?['#758b4c','#898b62','#72804c','#9b9f68']:cs;const face=pick(cols);triangle(a,b,c,face);triangle(a,c,d,tint(face,r(.91,1.07)));
   // Strata follow the contour instead of introducing new free-floating volumes.
   if(j>0 && (main||n>=7)){const blend=(u,v,t)=>u.map((e,k)=>e+(v[k]-e)*t),f=.27+.075*Math.sin(i*1.7+j);
    let a1=blend(a,d,f),b1=blend(b,c,.31),a2=blend(a,d,f+.072),b2=blend(b,c,.38);
    for(let pt of [a1,b1,a2,b2]){pt[0]=x+(pt[0]-x)*1.006;pt[2]=z+(pt[2]-z)*1.006}
    quad(a1,b1,b2,a2,j===1?'#756b59':j===2?'#ae9a77':'#676b6b')}
   }
  for(let i=0;i<n;i++){triangle([x,top+.008,z],rings[0][(i+1)%n],rings[0][i],pick(['#859060','#989875','#7b8657']));triangle([x,top-depth-.13,z],rings[4][i],rings[4][(i+1)%n],cs[1])}
 }
 rock(0,0,4.84,4.85,-.46,3.05,26,true);
 for(let i=0;i<13;i++){let a=tau*i/13,ex=Math.cos(a),ez=Math.sin(a),m=Math.max(Math.abs(ex),Math.abs(ez));rock(4.7*ex/m,4.72*ez/m,r(.36,.65),r(.35,.74),r(-1.02,-.68),r(.58,1.3),5)}
 // A blackened reception pylon and red beacon recurring in the landing docks.
 const dark='#53606a',metal='#859298',edge='#a5b2aa',slit='#f3654f';
 function pylon(x,z,y,k){anchor=[x,z];const B=(dx,dy,dz,w,h,d,c)=>box(x+dx*k,y+dy*k,z+dz*k,w*k,h*k,d*k,c,c===slit);
  B(0,0,0,1.20,.20,1.04,dark);B(0,.20,0,.95,.28,.79,metal);B(0,.48,0,.79,.62,.66,dark);
  B(0,1.10,0,.65,.79,.48,metal);B(0,1.88,0,.80,.14,.56,'#4e5861');B(0,2.02,0,.51,.38,.38,dark);
  B(0,2.40,0,.12,.57,.12,edge);B(0,2.93,0,.15,.075,.15,slit);
  for(let dx of [-.25,.25])B(dx,1.25,.248,.045,.48,.022,slit);
  for(let j=0;j<3;j++)B(0,.59+j*.13,.34,.54,.032,.014,'#a4a5a0');
  // A projecting observation bridge with two decks, not a featureless tower.
  B(-.16,1.74,0,.98,.12,.61,dark);B(-.16,1.86,0,.92,.10,.55,'#303c46');
  for(let dx of [-.49,-.26,.16])B(dx,1.87,.29,.13,.065,.035,slit);
  for(let f of [-1,1]){B(0,1.81,f*.309,.73,.095,.025,'#293943');B(-.12,1.825,f*.33,.31,.034,.024,'#b8d6cf');B(.15,1.825,f*.33,.14,.034,.024,'#badad2');}
  B(.27,2.10,.08,.075,.79,.075,edge);B(-.32,2.22,0,.06,1.0,.06,metal);
  for(let dx of [-.56,.56]){B(dx,.14,-.03,.16,.58,.38,dark);B(dx,.73,-.03,.16,.042,.39,edge)}
  anchor=null;
 }
 tag='star-order';
 for(let [x,z,k] of [[-5.50,4.19,.82],[4.5,6.05,.92],[-1.62,7.15,1.06]]){rock(x,z,1.05,.93,-1.65,1.35,7);pylon(x,z,-1.64,k)}
 // A linked lower gantry and luminous vents on the Star Order half of the shared island.
 box(0,-.89,4.76,6.65,.34,.32,'#59626b');for(let i=-3;i<=3;i++){box(i,-.91,4.96,.70,.070,.04,slit,true);box(i-.42,-1.27,4.83,.16,.74,.35,metal)}
 box(4.74,-.85,2,.33,.28,2.8,dark);box(-4.74,-.85,2,.33,.28,2.8,dark);
 tag='overworld';const grass='#72924d',leaf='#396a49',tip='#89a54d',wood='#806047',stone='#969783',lamp='#ffc771';
 function cedar(x,y,z,k){anchor=[x,z];let B=(dy,w,h,d,c,dx=0,dz=0)=>box(x+dx*k,y+dy*k,z+dz*k,w*k,h*k,d*k,c);
  B(0,.23,1.00,.28,wood);B(.55,1.06,.42,.80,leaf);B(.84,.73,.43,.75,'#538050',.07);
  B(1.21,.48,.37,.46,tip,.03,-.05);B(.65,.35,.30,.47,'#61894f',-.46,.07);B(.78,.28,.18,.32,'#91a95c',.42,.12);anchor=null;
 }
 function cottage(x,z,k){anchor=[x,z];const y=-1.15,B=(dx,dy,dz,w,h,d,c)=>box(x+dx*k,y+dy*k,z+dz*k,w*k,h*k,d*k,c,c===lamp);
  B(0,0,0,1.52,.31,1.12,stone);B(0,.31,0,1.19,.97,.93,'#ae9777');for(let dx of [-.55,.55])B(dx,.31,.46,.14,.99,.14,wood);
  B(0,.37,.48,.31,.66,.04,wood);B(.37,.64,.49,.18,.25,.04,lamp);
  for(let j=0;j<4;j++)B(0,1.22+j*.16,0,1.60-j*.32,.18,1.22,'#716948');B(0,1.87,0,.29,.14,1.03,grass);
  B(-.72,.32,.62,.11,.77,.13,wood);B(-.72,1.03,.63,.24,.28,.24,lamp);B(-.72,1.31,.63,.31,.08,.31,wood);
  B(.36,1.64,-.22,.22,.53,.22,stone);B(.36,2.15,-.22,.31,.10,.30,stone);
  B(.31,.37,-.473,.31,.37,.032,lamp);B(-.26,.43,-.475,.38,.48,.04,lamp);
  for(let dx of [-.54,.54])B(dx,.32,-.47,.095,.87,.077,wood);
  for(let j=0;j<3;j++)B(0,1.24+j*.16,-.623,1.6-j*.32,.037,.045,'#a5825d');
  B(0,1.13,-.49,1.28,.095,.06,wood);
  B(-.26,.63,-.50,.41,.05,.025,wood);B(-.26,.42,-.50,.045,.51,.025,wood);anchor=null;
 }
 for(const [x,z,rx,rz] of [[-.6,-6.95,2.35,1.3],[4.58,-4.75,1.33,.99],[-5.65,-4.25,1.13,1.21]]){
  rock(x,z,rx,rz,-1.29,1.85,8);box(x,-1.33,z,1.62*rx,.19,1.53*rz,grass);
 }
 cottage(-.67,-6.98,1.05);cedar(.77,-1.15,-7.05,1.05);cedar(-5.74,-1.15,-4.31,1.2);cedar(4.81,-1.15,-4.92,.88);
 for(const [x,z] of [[-4.65,-2.17],[4.54,-2.6],[-2.7,-4.59],[2.25,-4.62]]){box(x,-.62,z,.62,.20,.56,stone);box(x-.04,-.42,z,.63,.06,.55,grass);box(x+.12,-.36,z-.03,.27,.13,.23,tip)}
 // Crumbling voxel arch and a thread of falling water above the cloud deck.
 for(const dx of [-.45,.45])box(4.15+dx,-1.14,-4.67,.30,.79,.32,stone);
 box(4.15,-.36,-4.67,1.26,.23,.36,grass);
 for(const [x,z] of [[-4.82,-1.4],[2.48,-4.78]]){box(x,-1.42,z,.29,.99,.22,'#93cdc5');box(x-.05,-2.51,z,.12,1.12,.105,'#b5ddd0')}
 tag='distant';for(let [x,z,k] of [[-10,-13,1.22],[8,15,1.45],[-14,2,.94],[11,-8,.68]]){rock(x,z,2.22*k,1.67*k,-1.91,2.75*k,8)}
 return tris;
}
export const ARENA=buildArena();
export function drawTerrain(ctx,lens,w,h){
 const polys=[];
 for(const {a,b,c,color,anchor,skin,uv} of ARENA){if(anchor&&Math.hypot(anchor[0]-lens.eye[0],anchor[1]-lens.eye[2])<2.7&&lens.eye[1]<3.5)continue;const pa=lens.project(...a),pb=lens.project(...b),pc=lens.project(...c);
 if(pa[3]<.3||pb[3]<.3||pc[3]<.3)continue;
 if((pb[0]-pa[0])*(pc[1]-pa[1])-(pb[1]-pa[1])*(pc[0]-pa[0])>=0)continue;
 if(Math.min(pa[0],pb[0],pc[0])>w||Math.max(pa[0],pb[0],pc[0])<0||Math.min(pa[1],pb[1],pc[1])>h||Math.max(pa[1],pb[1],pc[1])<0)continue;
 polys.push([(pa[3]+pb[3]+pc[3])/3,pa,pb,pc,color,skin,uv]);}
 polys.sort((a,b)=>b[0]-a[0]);for(const [,a,b,c,color,skin,uv] of polys){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.closePath();ctx.fill();if(skin&&Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))>28)texturedFace(ctx,a,b,c,uv,skin)}
}
export function skyFrame(ctx,image,lens,w,h){
 let grd=ctx.createLinearGradient(0,0,0,h);grd.addColorStop(0,'#9bb2bb');grd.addColorStop(1,'#d3c3a9');ctx.fillStyle=grd;ctx.fillRect(0,0,w,h);
 if(!image?.naturalWidth)return;const iw=image.naturalWidth,ih=image.naturalHeight,el=Math.asin(lens.se),yaw=Math.atan2(lens.sy,lens.cy);
 let fov=lens.fov||32,sh=ih*fov/180,sw=Math.min(iw*.85,iw*fov/360*w/h/Math.max(.30,lens.ce)),x=(iw*(.25-yaw/(Math.PI*2))-sw/2+iw)%iw,y=clamp(ih*(.5+el/Math.PI)-sh/2,0,ih-sh);
 const a=Math.min(sw,iw-x);ctx.drawImage(image,x,y,a,sh,0,0,w*a/sw,h);if(a<sw)ctx.drawImage(image,0,y,sw-a,sh,w*a/sw,0,w*(sw-a)/sw,h)
}
