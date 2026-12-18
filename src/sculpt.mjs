// Original mesh primitives and figurines, rendered to SVG by a tiny orthographic renderer.
export const army={w:{p:'Patrol trooper',r:'Relay citadel',n:'Twin-fin rider',b:'Temple sentinel',q:'Solar regent',k:'Eclipse lord'},b:{p:'Moss crawler',r:'Stone keep',n:'Cinder steed',b:'Quartz keeper',q:'Crystal witch',k:'Crowned builder'}};
const palette={ink:'#192236',iron:'#465774',pearl:'#d9e5ef',blue:'#6fa7ff',ice:'#68ffff',gold:'#fcb46b',wine:'#78395a',red:'#ff5959',moss:'#51a771',leaf:'#97de83',bark:'#704d45',basalt:'#45546a',rock:'#939aaa',purple:'#7351af',amethyst:'#cc9eff',skin:'#ce9d77'};
const C=k=>palette[k]||k;
function shade(c,l){return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(C(c).slice(i,i+2),16)*l))).toString(16).padStart(2,'0')).join('')}
const add=(a,b)=>a.map((x,i)=>x+b[i]);
function form(){const polys=[];
function face(v,c){polys.push({v,c:C(c)})}
function ring(x,y,z,levels,n,c,rot=0){const rims=levels.map(([h,rx,rz])=>Array.from({length:n},(_,i)=>[x+rx*Math.cos(i*2*Math.PI/n+rot),y+h,z+rz*Math.sin(i*2*Math.PI/n+rot)]));for(let j=1;j<rims.length;j++)for(let i=0;i<n;i++)face([rims[j-1][i],rims[j][i],rims[j][(i+1)%n],rims[j-1][(i+1)%n]],c);face([...rims.at(-1)].reverse(),c)}
function box(x,y,z,w,h,d,c){ring(x,y,z,[[0,w*.707107,d*.707107],[h,w*.707107,d*.707107]],4,c,Math.PI/4)}
function cyl(x,y,z,r,h,c,n=12,r2=r){ring(x,y,z,[[0,r,r],[h,r2,r2]],n,c)}
return {polys,face,ring,box,cyl}}
export function figure(side,t){const m=form(),{ring:R,box:B,cyl:Y}=m;
const metal=side==='w'?'iron':'bark',accent=side==='w'?'ice':'amethyst';
if(side==='w'){R(0,0,0,[[0,.50,.4],[.08,.54,.43],[.15,.48,.39]],12,'ink');Y(0,.14,0,.47,.035,accent,12,.49);Y(0,.17,0,.46,.07,metal,12,.40)}
else{B(0,0,0,.88,.08,.77,'ink');B(0,.075,0,.9,.09,.79,'bark');B(0,.16,0,.87,.065,.76,'moss');B(.31,.18,-.2,.14,.08,.18,'leaf')}
if(side==='w'){
 if(t==='r'){Y(0,.21,0,.4,.23,'iron',8,.36);R(0,.4,0,[[0,.36,.36],[.47,.29,.29],[.52,.33,.33]],8,'pearl');Y(0,.92,0,.32,.11,'ink',8);Y(0,1.03,0,.28,.09,'ice',8);Y(0,1.12,0,.32,.12,'iron',8,.18);Y(0,1.24,0,.05,.23,'gold');for(const x of [-.29,.29])B(x,.3,0,.08,.55,.28,'iron')}
 else if(t==='n'){R(0,.23,0,[[0,.16,.21],[.35,.13,.13]],8,'iron');R(0,.51,0,[[0,.21,.46],[.18,.26,.48],[.28,.15,.34]],8,'pearl');B(0,.72,0,.20,.1,.22,'blue');for(const x of [-.36,.36]){R(x,.38,0,[[0,.03,.20],[.36,.06,.49],[.67,.035,.24]],6,'ink');B(x,.66,0,.10,.09,.53,'iron');B(x*.62,.62,0,.28,.07,.10,'gold')}}
 else{
 const king=t==='k',queen=t==='q',bishop=t==='b',hero=king||queen;
 const h=king?1.03:queen?.97:bishop?.89:.68;const cloth=king?'ink':queen?'pearl':bishop?'wine':'pearl';
 for(const x of [-.125,.125]){B(x,.23,0,.19,.28,.25,'ink');B(x,.23,.06,.21,.12,.3,hero?'iron':'pearl')}
 if(hero||bishop)R(0,.29,-.11,[[0,.38,.29],[.5,.27,.21],[h-.12,.23,.17]],8,king?'ink':bishop?'wine':'pearl');
 R(0,.47,0,[[0,.23,.16],[h-.41,.29,.18],[h-.34,.21,.15]],8,cloth);B(0,.54,.10,.40,.085,.17,metal);B(0,.55,.195,.10,.045,.04,'gold');
 for(const x of [-.28,.28]){R(x,.54,.02,[[0,.08,.08],[.21,.105,.12],[.27,.12,.13]],8,cloth);Y(x,.49,.04,.078,.10,'iron',8)}
 R(0,h+.12,0,[[0,.15,.14],[.06,.22,.19],[.24,.225,.20],[.31,.14,.15]],10,king?'iron':queen?'gold':bishop?'wine':'pearl');
 B(0,h+.21,.177,.36,.065,.046,'ink');B(.06,h+.23,.204,.13,.026,.024,king?'red':'ice');
 if(king){R(0,h+.08,-.067,[[0,.32,.23],[.25,.24,.20],[.37,.12,.12]],9,'ink');B(0,h+.15,.19,.09,.085,.07,'iron');B(-.27,.62,.10,.09,.12,.12,'iron');Y(-.27,.73,.10,.030,.68,'red',7)}
 if(queen){for(const x of [-.19,0,.19])R(x,h+.39,0,[[0,.09,.09],[x===0?.22:.14,.02,.02]],5,'gold');Y(.31,.61,0,.035,.56,'gold');Y(.31,1.16,0,.06,.12,'ice',6,.015)}
 if(bishop){R(0,h+.35,-.03,[[0,.18,.17],[.22,.035,.05]],7,'wine');Y(-.30,.27,.01,.03,1.11,'gold');Y(-.30,1.35,.01,.07,.12,'ice',6,.015)}
 }}
else{
 if(t==='r'){B(0,.23,0,.65,.20,.57,'rock');B(0,.42,0,.5,.52,.46,'basalt');for(let i=0;i<3;i++)B(i%2?.085:-.10,.49+i*.13,.235,.16,.055,.015,'rock');B(0,.94,0,.61,.16,.56,'rock');for(const x of [-.24,.24])for(const z of [-.20,.20])B(x,1.07,z,.13,.14,.13,'basalt');B(0,.24,.298,.17,.34,.025,'ink');B(.26,.70,.23,.18,.12,.1,'moss')}
 else if(t==='p'){for(const x of [-.14,.14])for(const z of [-.11,.11])B(x,.23,z,.18,.18,.18,'moss');B(0,.4,0,.34,.36,.31,'moss');B(0,.75,0,.55,.44,.46,'leaf');for(const x of [-.13,.13])B(x,.94,.24,.10,.10,.02,'ink');B(0,.79,.24,.12,.10,.02,'moss');for(const [x,y] of [[-.23,.8],[.16,1.09],[.07,.90]])B(x,y,.239,.075,.048,.015,'moss')}
 else if(t==='n'){for(const x of [-.17,.17])for(const z of [-.18,.18])B(x,.23,z,.14,.32,.14,'bark');B(0,.49,0,.42,.31,.6,'bark');B(0,.69,.13,.24,.32,.23,'bark');B(0,.93,.19,.32,.24,.34,'bark');B(0,.92,.39,.29,.12,.13,'skin');for(const x of [-.1,.1]){B(x,1.17,.12,.07,.13,.065,'bark');B(x*1.52,1.02,.26,.026,.056,.06,'ink')}for(let i=0;i<4;i++)B(0,.76+i*.10,.015,.14,.13,.12,'gold')}
 else{const king=t==='k',queen=t==='q',robe=king?'blue':queen?'purple':'basalt',h=king?1.13:queen?1.07:1.0;
 for(const x of [-.115,.115]){B(x,.22,0,.19,.32,.22,'basalt');B(x,.23,.047,.19,.13,.27,'bark')}
 B(0,.53,0,.46,h-.51,.29,robe);B(0,.52,.01,.48,.09,.31,king?'gold':'bark');for(const x of [-.30,.30]){B(x,.64,0,.15,.29,.22,robe);B(x,.56,.015,.14,.12,.2,'skin')}
 B(0,h,0,.46,.36,.38,'skin');B(0,h+.29,-.03,.49,.1,.38,king?'bark':queen?'purple':'rock');for(const x of [-.105,.105])B(x,h+.17,.20,.075,.052,.025,'ink');
 if(king){B(0,h+.37,0,.51,.09,.41,'gold');for(const x of [-.18,0,.18])B(x,h+.45,.14,.08,x===0?.14:.09,.08,'gold');B(0,h+.38,.214,.085,.07,.025,'ice');B(0,h+.03,.202,.19,.07,.025,'bark')}
 if(queen){B(0,h+.35,0,.57,.07,.47,'ink');B(0,h+.41,-.01,.38,.15,.32,'purple');B(.04,h+.54,-.04,.23,.12,.21,'amethyst');B(.085,h+.65,-.04,.11,.09,.11,'purple')}
 if(t==='b'){B(0,h+.33,0,.4,.11,.34,'rock');B(0,h+.43,0,.27,.15,.25,'ice');B(0,h+.56,0,.13,.08,.12,'pearl');B(-.32,.33,.04,.06,.78,.06,'bark');B(-.32,1.08,.04,.14,.16,.14,'ice')}
 }}
return m.polys}
export function project(mesh,az=.40,el=.29){let ca=Math.cos(az),sa=Math.sin(az),ce=Math.cos(el),se=Math.sin(el);
const pts=mesh.map(({v,c})=>{const q=v.map(([x,y,z])=>{let X=x*ca-z*sa,Z=x*sa+z*ca;return [X,-y*ce+Z*se,Z*ce+y*se]});
const e=(a,b)=>a.map((v,i)=>v-b[i]),u=e(v[1],v[0]),w=e(v[2],v[0]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;
const visible=n[0]*sa*ce+n[1]*se+n[2]*ca*ce>0;
return {q,c:shade(c,.70+.37*Math.max(0,(-.55*n[0]+.74*n[1]+.35*n[2])/l)),depth:q.reduce((a,b)=>a+b[2],0)/q.length,visible}}).filter(p=>p.visible).sort((a,b)=>a.depth-b.depth);
return pts.map(({q,c})=>'<path fill="'+c+'" stroke="'+c+'" stroke-width=".004" stroke-linejoin="round" d="M'+q.map(p=>p[0].toFixed(3)+' '+p[1].toFixed(3)).join('L')+'Z"/>').join('')}
export function icon(s,t,angle=.4){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-.72 -1.78 1.44 2.04">'+project(figure(s,t),angle)+'</svg>'}

