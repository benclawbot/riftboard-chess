/* Star Order: six original analytic maquettes for Riftboard. Authored shapes and hard/smooth edges,
 * not subdivision of the first generation. Coordinates: y up, +z the front of each figure. */
const T=Math.PI*2, A=(a,b)=>a.map((x,i)=>x+b[i]), D=(a,b)=>a.map((x,i)=>x-b[i]), S=(a,k)=>a.map(x=>x*k), U=a=>S(a,1/(Math.hypot(...a)||1)), X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const P={bas:'#4e3935',br:'#bf9356',ice:'#c8d9df',ti:'#708698',steel:'#435466',ink:'#17212d',le:'#262a38',night:'#252b43',blk:'#10141d',jet:'#30394d',sl:'#586079',vine:'#583952',light:'#e8e1ce',shade:'#c0c2ba',cream:'#f7eed9',bone:'#d9caa9',skin:'#cb957b',lip:'#8d5050',h:'#4a302c',hl:'#795344',leaf:'#92ac78',leafD:'#667e56',sage:'#b5ba8e',eye:'#181f27',cyan:'#5cebe4',red:'#ee5650',gold:'#e7c77c',amber:'#f69848',vel:'#653d49',clay:'#af7867'};
export function orderHD(type,quality='board'){
 const hi=quality==='high', near=quality==='near', n=hi?36:near?19:10, nv=hi?18:near?9:5, g=[],faces=[],cache={};
 const face=(p,c,m=0,ns)=>{c=P[c]||c;const rgb=cache[c]??= [1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),norm=ns?null:U(X(D(p[1],p[0]),D(p[2],p[0])));faces.push({v:p,c});for(let k=1;k<p.length-1;k++)for(const i of [0,k,k+1])g.push(...p[i],...(ns?ns[i]:norm),...rgb,m)};
 // Parametric fabric and revolved surfaces: accumulate smooth face normals at welded seams.
 function skin(grid,c,m,wrap=true){const rows=grid.length,cols=grid[0].length,nn=grid.map(row=>row.map(()=>[0,0,0])),last=wrap?cols:cols-1;
 for(let j=0;j<rows-1;j++)for(let i=0;i<last;i++){let k=(i+1)%cols,a=grid[j][i],b=grid[j+1][i],d=grid[j][k],f=U(X(D(b,a),D(d,a)));for(const [y,x] of [[j,i],[j+1,i],[j+1,k],[j,k]])nn[y][x]=A(nn[y][x],f)}
 for(let j=0;j<rows;j++)nn[j]=nn[j].map(U);
 for(let j=0;j<rows-1;j++)for(let i=0;i<last;i++){let k=(i+1)%cols;face([grid[j][i],grid[j+1][i],grid[j+1][k],grid[j][k]],typeof c==='function'?c(i,j):c,m,[nn[j][i],nn[j+1][i],nn[j+1][k],nn[j][k]])}}
 const ring=(x,y,z,prof,c,m=0,k=n,xf=null)=>{const rows=prof.map(([h,w,d=w,dx=0,dz=0],j)=>Array.from({length:k},(_,i)=>{let a=T*i/k;let v=[x+dx+w*Math.cos(a),y+h,z+dz+d*Math.sin(a)];return xf?xf(v,a,j):v}));skin(rows,c,m); for(const [r,flip] of [[rows[0],false],[rows.at(-1),true]])face(flip?r.slice().reverse():r,typeof c==='function'?c(0,0):c,m)};
 const ell=(x,y,z,w,h,d,c,m=0,seg=n,V=nv)=>{let pr=[];for(let j=0;j<=V;j++){let a=-Math.PI/2+.012+j*(Math.PI-.024)/V;pr.push([h*Math.sin(a),w*Math.cos(a),d*Math.cos(a)])}ring(x,y,z,pr,c,m,seg)};
 const tube=(a,b,pr,c,m=0,k=hi?18:near?10:6)=>{const axis=D(b,a),dir=U(axis),u=U(X(dir,Math.abs(dir[1])>.85?[0,0,1]:[0,1,0])),v=X(u,dir);let R=pr.map(([t,r,rz=r])=>Array.from({length:k},(_,i)=>A(mix(a,b,t),A(S(u,r*Math.cos(i*T/k)),S(v,rz*Math.sin(i*T/k))))));skin(R,c,m);face(R[0],c,m);face(R.at(-1).slice().reverse(),c,m)};
 const pipe=(a,b,r,s,c,m=0,k)=>(tube(a,b,[[0,r],[1,s]],c,m,k));
 const limb=(a,b,r,s,c,m=0,k)=>tube(a,b,[[0,r*.83],[.09,r],[.30,r*1.025],[.65,(r+s)*.5],[.91,s],[1,s*.84]],c,m,k);
 const stroke=(pts,r,c,m=0,k=hi?12:6)=>{for(let i=1;i<pts.length;i++)pipe(pts[i-1],pts[i],r,r*.95,c,m,k)};
 function plate(poly,dep,c,m=1,ed='steel'){let back=poly.map(p=>A(p,[0,0,-dep]));const front=poly.slice();if(X(D(front[1],front[0]),D(front[2],front[0]))[2]<0)front.reverse();face(front,c,m);for(let i=0;i<poly.length;i++){let j=(i+1)%poly.length;face([back[i],back[j],poly[j],poly[i]],ed,m)}}
 function tile(x,y,z,w,h,col,dep=.012,bevel=.003,m=1){let l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5,k=Math.min(bevel,w*.19,h*.19);plate([[l+k,b,z],[r-k,b,z],[r,b+k,z],[r,t-k,z],[r-k,t,z],[l+k,t,z],[l,t-k,z],[l,b+k,z]],dep,col,m)}
 const stud=(x,y,z,r,c)=>ell(x,y,z,r,r,r*.57,c,1,hi?14:7,hi?7:3);
 function fluted(rows,c,fold,amp,edge=false){const K=hi?84:near?44:20,J=hi?18:near?9:5,grid=[];for(let j=0;j<=J;j++){let v=j/J;let q=v*(rows.length-1),ix=Math.min(rows.length-2,Math.floor(q)),[h,rx,rz,dx,dz]=mix(rows[ix],rows[ix+1],q-ix);let row=[];for(let i=0;i<(edge?K+1:K);i++){let a=edge?(.94+(T-1.88)*i/K):T*i/K;let w=amp*(.43+.57*(1-v))*(Math.cos(a*fold+.75*v)+.26*Math.sin(2*fold*a-1.1*v));row.push([dx+(rx+w)*Math.sin(a),h+.009*(1-v)*Math.cos(5*a),dz+(rz+w)*Math.cos(a)])}grid.push(row.reverse())}skin(grid,c,0,!edge);if(edge){for(let i of [0,K])stroke(grid.filter((_,j)=>j%(hi?3:2)===0||j===J).map(r=>r[i]),.007,'sl',0)}}
 function boots(a,b,armor){for(let i=0;i<2;i++){let [x,z]=i?a:b;let y=.102;ring(x,y,z,[[0,.072,.13,0,.031],[.014,.075,.133,0,.032],[.047,.074,.125,0,.03],[.086,.066,.099]],'blk',0,hi?32:12);ell(x,.182,z+.021,.072,.074,.114,armor?'ink':'le');let knee=[x*.83,.435,z+.008],hip=[x*.58,.675,-.008];limb([x,.205,z-.019],knee,.054,.073,'blk');limb(knee,hip,.065,.09,'le');if(armor){limb([x,.222,z-.006],mix([x,.21,z],knee,.87),.06,.075,'light',1);ell(...A(knee,[0,.006,.052]),.062,.054,.04,'cream',1);limb(A(knee,[0,.045,-.006]),hip,.073,.083,'shade',1)}}}
 function hand(p,s,c){ell(...p,.041,.046,.037,c);for(let i=0;i<4;i++)limb(A(p,[(i-1.5)*.014,-.009,.019]),A(p,[(i-1.5)*.014+s*.003,-.047+Math.abs(i-1.5)*.006,.022]),.010,.008,c,0,hi?14:5);limb(A(p,[-s*.026,.008,.017]),A(p,[-s*.038,-.02,.026]),.013,.01,c)}
 function arm(s,top,el,wrist,c,plateArm=false){limb(top,el,.071,.052,c);limb(el,wrist,.062,.046,c);if(plateArm){ell(...A(top,[s*.007,-.009,0]),.093,.088,.099,c,1);limb(mix(el,wrist,.19),mix(el,wrist,.88),.068,.054,c,1)}hand(wrist,s,plateArm?'ink':c==='ink'?'le':'skin')}
 function softface(x,y,z,w,h,d,c){ring(x,y,z,[[0,.20*w,.38*d,0,.18*d],[.05*h,.46*w,.65*d,0,.16*d],[.21*h,.76*w,.9*d,0,.10*d],[.38*h,.94*w,.99*d],[.62*h,w,d],[.8*h,.97*w,.90*d],[.93*h,.72*w,.75*d],[h,.34*w,.37*d]],c,0,hi?48:near?28:16);
 for(let s of [-1,1]){ell(x+s*w*.91,y+h*.48,z,.18*w,h*.14,.25*d,c);ell(x+s*.40*w,y+.54*h,z+.875*d,.20*w,.031*h,.095*d,'cream');stud(x+s*.39*w,y+.54*h,z+.943*d,.011,'h');stroke([[x+s*.21*w,y+.62*h,z+.967*d],[x+s*.49*w,y+.645*h,z+.867*d],[x+s*.64*w,y+.605*h,z+.76*d]],.006,'h')}ell(x,y+.424*h,z+.965*d,w*.11,h*.117,d*.18,c);ell(x,y+.329*h,z+1.065*d,w*.136,h*.041,d*.12,c);stroke([[x-.20*w,y+.236*h,z+.935*d],[x,y+.225*h,z+1.013*d],[x+.20*w,y+.236*h,z+.936*d]],.005,'lip')}
 // Turned brass-and-basalt plinth: common anchor, role distinction above it.
 ring(0,0,0,[[0,.323],[.011,.343],[.024,.346],[.029,.347],[.044,.342],[.052,.327],[.068,.319],[.081,.305],[.089,.294]],'bas',1,hi?80:20);
 ring(0,.025,0,[[0,.347],[.005,.349],[.011,.347]],'br',1,hi?80:20);
 if(type==='k'){
 boots([-.134,.074],[.127,-.068],false);
 fluted([[.125,.357,.217,-.032,-.080],[.34,.328,.194,-.030,-.069],[.66,.287,.190,-.022,-.056],[.97,.244,.155,-.008,-.025],[1.015,.187,.126,0,-.014]],'night',11,.022,true);
 ring(0,.614,0,[[0,.157,.095],[.065,.171,.113],[.16,.174,.122],[.262,.228,.135],[.366,.22,.122],[.413,.137,.092]],'blk');
 for(let s of [-1,1]){let x=s*.11;plate([[s*.021,.981,.13],[s*.149,1.011,.099],[s*.223,.945,.06],[s*.147,.895,.125],[s*.062,.887,.146]],.022,'jet');stroke([[s*.027,.97,.136],[s*.146,.99,.105],[s*.212,.94,.07]],.009,'sl',1);ell(s*.216,.958,.003,.095,.076,.13,'jet',1)}
 arm(-1,[-.208,.941,0],[-.267,.782,.057],[-.304,.703,.149],'ink');arm(1,[.207,.935,-.008],[.262,.784,.032],[.252,.858,.15],'ink');
 ring(0,.669,0,[[0,.169,.12],[.011,.178,.125],[.053,.177,.122],[.061,.17,.117]],'le');tile(0,.696,.127,.078,.047,'br');tile(0,.83,.147,.114,.088,'steel');for(let i=0;i<3;i++)tile(-.035+i*.033,.847,.156,.020,.012,['red','cyan','cream'][i],.007,.002,2);
 // Dark layered helm: distinctive flared cowl, narrow brow, swept cheekbone guards, fan grille.
 ring(0,1.006,-.015,[[0,.223,.16],[.017,.226,.162],[.055,.206,.152],[.117,.176,.155],[.198,.163,.152],[.275,.148,.139],[.327,.105,.106],[.353,.048,.065],[.359,.018,.032]],'jet',1,hi?64:near?40:20);
 ring(0,1.074,.026,[[0,.085,.107],[.042,.112,.128],[.099,.144,.132],[.173,.140,.120],[.216,.107,.09]],'ink',1,hi?36:14);
 for(let s of [-1,1]){ell(s*.072,1.239,.149,.062,.034,.027,'blk',1);stroke([[s*.14,1.256,.097],[s*.111,1.26,.151],[s*.072,1.254,.172],[s*.019,1.233,.182]],.012,'sl',1);plate([[s*.138,1.214,.127],[s*.089,1.206,.166],[s*.039,1.164,.189],[s*.088,1.12,.169],[s*.142,1.143,.13]],.011,'steel',1,'jet');}
 plate([[-.077,1.105,.181],[.077,1.105,.181],[.022,1.193,.185],[-.022,1.193,.185]],.025,'blk');
 for(let i=-3;i<=3;i++)pipe([i*.018,1.109,.188],[i*.008,1.163,.191],.0037,.003,'sl',1,hi?10:4);
 stroke([[0,1.366,.02],[0,1.348,.094],[0,1.309,.14],[0,1.261,.172]],.010,'steel',1);
 let a=[.238,.802,.133],h=[.263,.913,.163],e=[.387,1.508,.232];limb(a,h,.028,.030,'steel',1);pipe(h,e,.019,.013,'red',2,hi?30:12);pipe(A(h,[0,0,.012]),A(e,[0,0,.009]),.007,.006,'cream',2);

 // Lamellar greaves, asymmetric pauldrons and mantle clasps catch the key light.
 for(const [x,z,s] of [[-.134,.074,-1],[.127,-.068,1]]){let p=[x,.216,z+.042],e=[x*.86,.399,z+.041];limb(p,e,.047,.055,'jet',1);for(let j=0;j<3;j++){let mid=mix(p,e,.3+j*.22);stroke([A(mid,[-.036,-.006,.027]),A(mid,[0,.005,.04]),A(mid,[.036,-.006,.026])],.004,'sl',1,hi?9:4)}
 let pts=[[s*.112,1.018,.117],[s*.175,1.027,.055],[s*.249,.991,.032],[s*.284,.942,.019],[s*.212,.963,.11],[s*.152,.979,.129]];
 plate(pts,.026,'sl',1,'jet');stud(s*.15,.974,.137,.014,'br');for(let j=0;j<2;j++)tile(s*(.078+.042*j),.686,.114-j*.011,.032,.055,'jet');}
 }else if(type==='q'){
 // A turned head, staggered shoulders, a raised lecturing hand and drifting asymmetrical half-train.
 fluted([[.101,.265,.210,-.027,-.035],[.204,.242,.184,-.020,-.022],[.46,.169,.138,-.016,0],[.70,.133,.097,-.004,.012],[.769,.137,.097,0,0]],'light',12,.016);
 ring(0,.704,0,[[0,.122,.103],[.089,.151,.105],[.151,.182,.126],[.212,.175,.110],[.253,.113,.084]],'cream');
 fluted([[.144,.257,.224,.021,-.086],[.383,.234,.176,.026,-.084],[.636,.170,.142,.013,-.043],[.887,.169,.121,0,-.04]],'bone',9,.014,true);
 ring(0,.70,.001,[[0,.137,.109],[.046,.139,.109]],'br',1);tile(0,.725,.118,.073,.039,'gold');
 for(let i=0;i<5;i++)stud((i-2)*.027,.73,.109-Math.abs(i-2)*.005,.006,'gold');
 limb([-.15,.902,-.004],[-.227,.735,.053],.080,.074,'light');limb([-.227,.735,.053],[-.147,.705,.167],.081,.049,'cream');hand([-.147,.701,.173],-1,'skin');
 limb([.146,.90,0],[.218,.801,.06],.071,.064,'light');limb([.218,.801,.062],[.266,.929,.149],.066,.044,'cream');hand([.268,.956,.151],1,'skin');
 ring(0,.916,0,[[0,.071,.065],[.087,.057,.06]],'skin');softface(0,.98,.008,.129,.260,.109,'skin');
 ring(0,1.124,-.016,[[0,.129,.108],[.034,.143,.117],[.093,.132,.108],[.134,.087,.079],[.147,.037,.042]],'h',0,hi?42:12);
 for(let s of [-1,1]){ell(s*.126,1.122,-.018,.052,.090,.088,'h');let pp=[];for(let j=0;j<=(hi?64:24);j++){let t=j/(hi?64:24),a=t*T*2.55;pp.push([s*(.17+.008*(1-t)),1.122+(.071*(1-t)+.008)*Math.sin(a),-.012+(.068*(1-t)+.006)*Math.cos(a)])}stroke(pp,.006,'hl',0,hi?8:4);stud(s*.136,1.045,.038,.011,'gold')}
 stroke([[-.134,.944,.05],[-.10,.923,.103],[0,.891,.134],[.115,.938,.095]],.007,'gold',1);
 // Sunburst brooch and folded mantle over one shoulder. 
 plate([[-.167,.941,.059],[-.109,.959,.094],[-.021,.941,.119],[.044,.912,.12],[-.09,.867,.120],[-.184,.902,.072]],.02,'bone',0);
 for(let j=0;j<4;j++)stroke([[-.154+j*.015,.933,.087],[-.103+j*.014,.920,.119],[-.07+j*.013,.895,.13]],.0033,'cream',0,hi?8:4);stud(-.128,.932,.117,.019,'br');
 }else if(type==='b'){
 fluted([[.097,.233,.181,-.014,0],[.196,.221,.181,-.019,-.012],[.394,.178,.145,0,0],[.562,.207,.145,0,0],[.674,.106,.096,.009,0]],'bone',9,.014);
 fluted([[.141,.276,.202,-.017,-.048],[.301,.247,.178,-.009,-.04],[.541,.231,.155,.003,-.018],[.642,.138,.109,.005,-.011]],'h',8,.015,true);
 ring(0,.405,0,[[0,.196,.155],[.032,.197,.154]],'vel');softface(.004,.641,.014,.160,.251,.13,'leaf');
 // Leaf-shaped ears have volume, recessed pinnae and brow creases instead of single triangles.
 for(let s of [-1,1]){const a=[s*.107,.778,.014],b=[s*.393,.892,-.041];tube(a,b,[[0,.066,.031],[.28,.067,.038],[.55,.052,.020],[.81,.024,.008],[1,.003,.002]],'leaf',0,hi?32:12);
 plate([[s*.147,.774,.048],[s*.19,.786,.047],[s*.336,.864,-.007],[s*.229,.841,.026],[s*.16,.823,.041]],.008,'sage',0);
 stroke([[s*.029,.791,.14],[s*.068,.812,.149],[s*.12,.813,.121],[s*.158,.806,.078]],.012,'leafD');stroke([[s*.031,.837,.123],[s*.083,.85,.122],[s*.124,.842,.105]],.005,'sage');
 ell(s*.071,.785,.134,.042,.023,.014,'cream');stud(s*.073,.787,.149,.013,'eye');ell(s*.105,.740,.103,.047,.027,.023,'leafD')}
 ell(.005,.747,.145,.033,.029,.031,'leaf');stroke([[-.054,.699,.127],[-.019,.705,.143],[.012,.704,.151],[.051,.711,.136]],.005,'h');
 limb([-.167,.591,0],[-.238,.467,.060],.089,.096,'bone');limb([-.238,.467,.060],[-.240,.544,.122],.082,.049,'bone');hand([-.239,.547,.135],-1,'leaf');
 limb([.16,.592,0],[.233,.485,.037],.081,.088,'bone');limb([.231,.485,.036],[.244,.553,.121],.080,.047,'bone');hand([.253,.568,.126],1,'leaf');
 stroke([[-.283,.098,.146],[-.256,.295,.136],[-.266,.429,.137],[-.228,.583,.126],[-.247,.690,.128],[-.202,.758,.14]],.021,'hl');
 }else if(type==='p'){
 // Convex segmented porcelain plates over a visible flexible underlayer.
 boots([-.116,.069],[.134,-.055],true);
 ring(0,.615,0,[[0,.151,.105],[.081,.17,.116],[.163,.177,.109],[.260,.205,.131],[.302,.157,.104]],'ink');
 for(let s of [-1,1]){plate([[s*.011,.899,.128],[s*.101,.911,.117],[s*.184,.867,.073],[s*.171,.807,.092],[s*.102,.786,.138],[s*.017,.802,.148]],.039,'cream',1,'shade');}
 ring(0,.686,.004,[[0,.154,.109],[.046,.163,.114],[.088,.171,.113]],'shade',1);for(let i=0;i<3;i++)tile(0,.708+i*.021,.123,.12-i*.011,.011,'light');
 ring(0,.645,0,[[0,.161,.115],[.046,.163,.117]],'shade');for(let i=-2;i<=2;i++)tile(i*.054,.665,.131-Math.abs(i)*.007,.046,.046,'cream');
 arm(-1,[-.175,.86,-.02],[-.232,.673,.045],[-.174,.713,.150],'light',true);arm(1,[.17,.871,-.007],[.242,.745,-.003],[.102,.738,.148],'light',true);
 ring(0,.911,-.004,[[0,.094,.089],[.029,.119,.099],[.053,.127,.113],[.108,.151,.127],[.167,.158,.139],[.204,.143,.141],[.24,.121,.12],[.265,.067,.093],[.276,.024,.038]],'cream',1,hi?56:near?32:16);
 for(let s of [-1,1]){plate([[s*.003,1.067,.151],[s*.081,1.078,.132],[s*.142,1.081,.089],[s*.122,1.046,.109],[s*.059,1.034,.145],[s*.018,1.045,.155]],.009,'ink',1);
 stroke([[s*.005,1.076,.154],[s*.085,1.087,.14],[s*.147,1.086,.083]],.006,'shade',1);
 ell(s*.097,.988,.093,.040,.044,.055,'shade',1);pipe([s*.087,1.010,.129],[s*.105,.967,.131],.015,.023,'steel',1);stud(s*.106,.967,.15,.012,'blk');for(let i=0;i<3;i++)tile(s*(.106+i*.009),1.014,.105-i*.011,.004,.013,'steel');
 }
 plate([[-.048,.965,.129],[.048,.965,.129],[.036,1.012,.154],[0,1.038,.156],[-.034,1.011,.154]],.02,'light',1);tile(0,.987,.158,.043,.015,'ink');
 // Field transceiver carried across chest (display prop).
 limb([-.211,.734,.174],[.169,.705,.185],.026,.036,'ink',1);tile(.055,.736,.194,.095,.049,'steel',.04);tile(.051,.737,.2,.058,.019,'cyan',.006,.001,2); 
 }else if(type==='n'){
 const steel='steel';
 for(let s of [-1,1]){let foot=[s*.183,.151,s*.111+.027],ankle=A(foot,[0,.076,-.023]),knee=[s*.190,.479,-.122+s*.044],hip=[s*.14,.711,.008];ring(foot[0],.091,foot[2],[[0,.084,.112],[.014,.098,.13],[.049,.097,.135],[.077,.073,.097]],'jet',1,hi?24:9);
 for(let a of [-1,0,1]){let start=A(foot,[a*.041,.013,.062]),end=A(foot,[a*.082,-.028,.152-Math.abs(a)*.017]);limb(start,end,.024,.010,'ice',1)}
 for(let [p,q,wt] of [[ankle,knee,.047],[knee,hip,.061]]){limb(p,q,wt,wt*1.15,'jet',1);pipe(A(p,[0,0,.047]),A(q,[0,0,.035]),.014,.016,'ice',1);
 let mid=mix(p,q,.19),e=mix(p,q,.91);limb(A(mid,[-.018,0,.001]),A(e,[-.017,0,0]),wt*.80,wt*.82,'ti',1)}
 for(let p of [knee,hip,ankle]){const a=A(p,[-.048,0,0]),b=A(p,[.048,0,0]);tube(a,b,[[0,.060],[.1,.065],[.88,.065],[1,.06]],'steel',1,hi?32:12);const pin=A(p,[s*.051,0,0]);pipe(A(pin,[-.004,0,0]),A(pin,[.004,0,0]),.026,.026,'br',1)} }
 ring(0,.666,-.024,[[0,.159,.126],[.047,.19,.149],[.094,.17,.132]],'jet',1);ring(0,.74,-.015,[[0,.118,.111],[.041,.137,.110],[.092,.133,.106]],'br',1);
 ring(0,.817,-.018,[[0,.164,.137],[.023,.198,.17],[.105,.249,.192],[.241,.245,.207,0,.018],[.326,.188,.176],[.353,.163,.14]],'ti',1,8);
 plate([[-.178,1.08,.176],[.178,1.08,.176],[.161,.964,.197],[0,.925,.211],[-.159,.964,.197]],.034,'ink',1);for(let s of [-1,1]){tile(s*.085,1.012,.208,.122,.047,'steel');tile(s*.085,1.017,.217,.090,.022,'red',.01,.005,2);for(let j=0;j<4;j++)tile(s*.157,.947+j*.017,.177,.042,.006,'jet');for(const y of [.94,1.084])stud(s*.143,y,.184,.009,'br');
 let pa=[s*.230,.894,-.035],pb=[s*.235,.914,.169];limb(pa,pb,.045,.038,'steel',1);for(let i=0;i<4;i++){let p=mix(pa,pb,.12+i*.2);pipe(p,A(p,[0,.002,.012]),.047,.047,'ink',1,hi?22:8)}}
 for(let i=-2;i<=2;i++)pipe([i*.040,1.161,-.089],[i*.040,1.165,.057],.009,.009,'steel',1);stroke([[-.159,1.117,-.11],[-.189,1.216,-.126],[-.195,1.336,-.126]],.009,'ice',1);

 // Pilot hatch, offset periscope, cowled side sensors and recurrent hydraulic cable loops.
 ell(0,1.162,-.017,.152,.037,.124,'steel',1);pipe([-.089,1.181,-.048],[.076,1.181,-.048],.014,.014,'br',1);
 for(let s of [-1,1]){
 const pivot=[s*.235,1.003,-.023],outer=[s*.275,1.003,-.023];tube(pivot,outer,[[0,.064],[.1,.073],[.8,.069],[1,.058]],'ink',1,hi?42:10);
 for(let k=0;k<(hi?9:5);k++){let a=T*k/(hi?9:5);let p=[s*.275,1.003+.052*Math.sin(a),-.023+.052*Math.cos(a)];pipe(p,A(p,[s*.007,0,0]),.006,.006,'ice',1,hi?12:4)}
 let z=s*.11,p=[s*.163,.737,.009],q=[s*.218,.526,-.082+s*.033],r=[s*.191,.315,-.016+z*.63];
 for(let j=0;j<2;j++){let curve=[];let a=A(p,[s*(.008+j*.017),0,-.026]),b=A(q,[s*(.017+j*.012),-.031,-.038]),c=A(r,[s*(.016+j*.009),0,-.026]);for(let i=0;i<=(hi?14:5);i++){let t=i/(hi?14:5);curve.push(A(A(S(a,(1-t)**2),S(b,2*t*(1-t))),S(c,t*t)))}stroke(curve,.009,'le',0,hi?12:5);}
 // Heel equipment and stepped toe guard.
 let toe=[s*.182,.162,z+.104];ell(...toe,.07,.027,.043,'ti',1,hi?24:9,hi?10:4);
 }
 ring(-.12,1.169,-.045,[[0,.035,.031],[.029,.033,.029],[.034,.027,.025]],'ti',1,hi?26:8);
 tile(-.116,1.197,-.014,.036,.012,'amber',.007,.002,2);
 }else if(type==='r'){
 // Nightwatch Bastion. Fictional paired, sealed energy beacons and a tiled tapered fortress.
 const to=(s,u,y,r)=>{let f=[[0,1],[1,0],[0,-1],[-1,0]][s];return [u*f[1]+r*f[0],y,-u*f[0]+r*f[1]]};
 const width=y=>.284-.094*Math.min(1,Math.max(0,(y-.115)/.93));
 const rim=(h,span,c)=>{let R=width(h)+span;for(let s=0;s<4;s++)face([to(s,-R,h,R),to(s,R,h,R),to(s,R,h+.021,R-.002),to(s,-R,h+.021,R-.002)],c,1)};
 for(let s=0;s<4;s++){
  let a=width(.105),b=width(1.08);face([to(s,-a,.105,a),to(s,a,.105,a),to(s,b,1.08,b),to(s,-b,1.08,b)],'ink',1);
  // Extruded façade tiles with clipped corners, offset alternating courses and engraved reveal gaps.
  const armor=(u0,u1,y0,y1,c,extr=.007,ch=.012)=>{
   let points=[[u0+ch,y0],[u1-ch,y0],[u1,y0+ch],[u1,y1-ch*.3],[u1-ch*.3,y1],[u0+ch*.7,y1],[u0,y1-ch*.7],[u0,y0+ch]];
   let front=points.map(([u,y])=>to(s,u,y,width(y)+extr)),back=points.map(([u,y])=>to(s,u,y,width(y)-.001));
   face(front,c,1);for(let t=0;t<8;t++)face([front[t],front[(t+1)%8],back[(t+1)%8],back[t]],t===4?'ti':'jet',1);};
  for(let row=0;row<6;row++){
    let y=.146+row*.126,mt=y+.117,W=width(mt)-.005;
    let divisions=row%2?[-1,-.42,.40,1]:[-1,-.12,1];
    for(let d=0;d<divisions.length-1;d++)armor(W*divisions[d]+.003,W*divisions[d+1]-.003,y,mt,['#536174','#4a5668','#465365','#4e5b6c'][(row+2*s+d)%4],.009,(row+d)%2?.014:.007);
  }
  let w=width(.965)-.008;armor(-w,-.036,.925,1.035,'steel');armor(.036,w,.925,1.035,'ti');armor(-.032,.032,.925,1.035,'jet');
  // Raised dark inspection hatch and two illuminated indicators.
  armor(-.062,.061,.62,.714,'jet',.015,.009);for(let v=0;v<4;v++)armor(-.048,.047,.635+v*.017,.639+v*.017,'ti',.019,.001);
  for(let v=0;v<2;v++){let pt=to(s,-.111+v*.020,.864,width(.864)+.014);ell(...pt,.007,.007,.007,v?'br':'cyan',v?1:2,hi?20:6,hi?10:3)}
  // Floor-level buttress frames; edges catch the overhead light.
  for(let sign of [-1,1]){
   let p=to(s,sign*.248,.13,width(.13)+.006),q=to(s,sign*.188,.927,width(.927)+.009);
   pipe(p,q,.008,.009,'ti',1,hi?20:5);
  }
 }
 for(let h of [.121,.852,1.038])rim(h,.014,'jet');
 let rr=width(1.066);face([[-rr,1.066,rr],[rr,1.066,rr],[rr,1.066,-rr],[-rr,1.066,-rr]],'ti',1);
 for(let x of [-.127,.127]){
 // A protected, twin-lit sensor bank beneath each crystal. No opening or mechanical internals.
 let root=[x,.908,.14],should=[x,1.058,.181],tip=[x,1.382,.358];tube(root,should,[[0,.074],[.11,.091],[.36,.091],[.84,.096],[1,.081]],'steel',1,hi?54:13);
 tube(should,tip,[[0,.08],[.08,.083],[.125,.073],[.28,.066],[.38,.057],[.86,.045],[.96,.049],[1,.043]],'ti',1,hi?54:14);
 for(let z=0;z<6;z++){let t=.22+z*.103,p=mix(should,tip,t),q=mix(should,tip,t+.022),rd=.072-.034*t;tube(p,q,[[0,rd],[.2,rd+.004],[.8,rd+.004],[1,rd]],'steel',1,hi?40:9)}
 let cap=[x,1.407,.371];tube(tip,cap,[[0,.041],[.52,.038],[1,.012]],'br',1,hi?42:8);ell(...cap,.016,.015,.015,'amber',2,hi?24:8,hi?10:4);
 // Side radiators on each mounting plinth.
 for(let l=0;l<4;l++){let x0=x+(l-1.5)*.023;pipe([x0,1.07,-.087],[x0,1.093,.098],.008,.009,'steel',1,hi?16:6)}
 }
 ring(0,1.066,-.082,[[0,.043],[.017,.046],[.025,.036]],'jet',1);ell(0,1.094,-.082,.025,.012,.025,'cyan',2,hi?36:8,hi?10:4);
 }else throw new Error('Unknown Star Order role '+type);
 // Board-facing signatures: dimensional details readable both from the front and the home rank.
 if(type==='p'){
  // Recessed ceramic field pack, stepped rear helmet gasket and paired vent banks.
  ring(0,.731,-.118,[[0,.110,.054],[.023,.127,.063],[.111,.124,.063],[.144,.092,.048]],'shade',1,12);
  for(let a of [-1,1]){ell(a*.071,.823,-.161,.037,.064,.028,'cream',1,near||hi?14:8,5);
    for(let j=0;j<3;j++)pipe([a*.025,.745+j*.019,-.177],[a*.080,.745+j*.019,-.174],.0048,.0048,'steel',1,5)}
  stroke([[-.115,1.070,-.097],[-.062,1.049,-.129],[0,1.046,-.140],[.062,1.049,-.129],[.115,1.070,-.097]],.009,'ti',1);
 }else if(type==='k'){
  // Two folded hems on the rear mantle catch grazing light; not a painted outline.
  for(let a of [-1,1]){stroke([[a*.095,1.012,-.113],[a*.150,.921,-.157],[a*.173,.699,-.196],[a*.205,.446,-.226],[a*.254,.170,-.241]],.009,'sl',0);
   pipe([a*.070,1.306,-.121],[a*.144,1.066,-.145],.006,.010,'sl',1)}
  stroke([[-.152,.965,-.141],[-.093,.927,-.175],[0,.912,-.185],[.093,.927,-.175],[.152,.965,-.141]],.008,'br',1);
 }else if(type==='q'){
  for(let a of [-1,1])stroke([[a*.095,.89,-.117],[a*.103,.76,-.147],[a*.127,.53,-.200],[a*.148,.27,-.236]],.007,'bone',0);
  for(let j=-2;j<=2;j++)ell(j*.019,1.185-.007*Math.abs(j),-.114,.010,.012,.009,'br',1,9,4);
 }else if(type==='b'){
  stroke([[-.118,.617,-.102],[-.069,.556,-.165],[.027,.450,-.189],[.133,.323,-.183]],.013,'hl',0);
  for(let j=0;j<3;j++)ell(.088+j*.015,.355-j*.014,-.194,.013,.015,.012,'br',1,9,4);
 }else if(type==='n'){
  for(let a of [-1,1]){for(let j=0;j<4;j++)pipe([a*.04,.92+j*.037,-.195],[a*.142,.924+j*.037,-.180],.009,.009,'jet',1,6);
    stud(a*.144,1.095,-.151,.015,'br')}
 }else if(type==='r'){
  for(let a of [-1,1]){for(let j=0;j<3;j++)pipe([a*.157,.867+j*.035,-.221],[a*.069,.867+j*.035,-.225],.006,.006,'ti',1,6)}
 }
 if(hi||near){
 // Curator-distance jewelry: oval links are swept round wire with actual holes,
 // independently oriented. Front-on embroidery follows the surface, not a flat decal.
 const loop=(x,y,z,a,b,r,c,tilt=0,rot=0)=>{
   let rows=[],K=near?12:20,J=near?5:8,ct=Math.cos(tilt),st=Math.sin(tilt),cr=Math.cos(rot),sr=Math.sin(rot);
   for(let i=0;i<=K;i++){let u=i*T/K,cu=Math.cos(u),su=Math.sin(u),row=[];
     let h=Math.hypot(b*cu,a*su),nx=b*cu/h,ny=a*su/h;
     for(let j=0;j<J;j++){let v=-j*T/J,X=a*cu+r*Math.cos(v)*nx,Y=b*su+r*Math.cos(v)*ny,Z=r*Math.sin(v);
       row.push([x+X*ct*cr-Y*sr,y+X*ct*sr+Y*cr,z+X*st+Z*ct])}rows.push(row)
   }skin(rows,c,1)
 };
 if(type==='k'){
   for(let j=0;j<(near?9:17);j++){let t=j/(near?8:16),x=(t-.5)*.290;
     loop(x,.972-.048*4*t*(1-t),.142+.028*4*t*(1-t),.0122,.0068,.0025,j%2?'ti':'ice',j%2?.83:0,.55*(2*t-1))}
   for(let s of [-1,1]){loop(s*.150,.974,.144,.015,.015,.0028,'br');stud(s*.15,.974,.148,.006,'ice')}
 }else if(type==='q'){
   // A drop pearl with two strands from the sunburst; thread is visible in silhouette.
   for(let i=0;i<8;i++){let a=i*T/8;ell(-.128+Math.cos(a)*.020,.932+Math.sin(a)*.02,.129,.005,.006,.003,'gold',1,12,6)}
   ell(-.128,.932,.133,.011,.012,.005,'red',1,24,12);
   for(let j=0;j<9;j++){let t=j/8;ell(-.127+.041*t,.923-.063*t,.128+.012*t,.004,.004,.003,'gold',1,12,6)}
   loop(-.085,.851,.142,.010,.015,.0025,'br');ell(-.085,.851,.141,.005,.009,.004,'ice',1,16,8);
   for(let s of [-1,1])for(let j=0;j<3;j++){let x=s*(.046+.013*j);stroke([[x,.137,.196-Math.abs(x)*.10],[x+s*.008,.164,.191-Math.abs(x)*.11],[x,.177,.185-Math.abs(x)*.1]],.0028,'gold',1,8)}
 }else if(type==='b'){
   // Hand-knotted travel cord and amber prayer beads, anchored to the robe belt.
   for(let i=0;i<13;i++){let t=i/12,x=-.092+.112*t,y=.42-.067*Math.sin(Math.PI*t),z=.159+.004*Math.sin(Math.PI*t)-.014*(1-t);ell(x,y,z,.0068,.0079,.0057,i%4?'hl':'br',0,14,8)}
   loop(.023,.407,.166,.008,.012,.0027,'br');for(let j=0;j<5;j++){let v=j-2;stroke([[.024,.397,.166],[.023+v*.001,.374,.160],[.026+v*.003,.356-.002*Math.abs(v),.157]],.0024,'vel',0,7)}
 }else if(type==='p'){
   for(let s of [-1,1]){
     // An engraved panel border nested on each convex chest plate, plus fine collar seams.
     stroke([[s*.027,.878,.140],[s*.054,.884,.139],[s*.099,.892,.132],[s*.146,.874,.108]],.0035,'shade',1,10);
     stroke([[s*.045,.814,.148],[s*.100,.807,.140],[s*.144,.821,.116]],.0031,'shade',1,10);
   }for(let j=0;j<3;j++){let x=-.10+j*.014;tile(x,.852,.145,.008,.015,'steel',.004,.001);tile(x,.862,.147,.008,.003,'ice',.002,.001)}
 }else if(type==='n'){
   // A recessed central crest and convex eye cowls leave the red lenses unobstructed.
   for(let s of [-1,1]){stroke([[s*.026,1.039,.209],[s*.053,1.054,.205],[s*.124,1.057,.198],[s*.145,1.042,.189]],.0045,'ti',1,12);
    for(let i=0;i<3;i++)tile(s*(.036+i*.014),.957,.208,.008,.019,'ti',.006,.002);
   }plate([[0,1.089,.196],[-.021,1.067,.201],[0,1.041,.212],[.021,1.067,.201]],.009,'ti',1,'ink');
   stroke([[-.012,1.066,.210],[0,1.053,.216],[.012,1.066,.210]],.0034,'br',1,10);
 }else if(type==='r'){
   // Nightwatch seal: sunk lozenge, layered split wings and three bright enamel stars.
   for(let a=0;a<4;a++){let q=a*T/4,tx=(u,y,e)=>{let r=.284-.094*Math.max(0,Math.min(1,(y-.115)/.93))+e;return [u*Math.cos(q)+r*Math.sin(q),y,-u*Math.sin(q)+r*Math.cos(q)]};
    const badge=(pts,c,e)=>{let f=pts.map(([u,y])=>tx(u,y,e)),b=pts.map(([u,y])=>tx(u,y,e-.005));face(f,c,1);for(let j=0;j<b.length;j++)face([f[j],f[(j+1)%b.length],b[(j+1)%b.length],b[j]],'ink',1)};
    badge([[0,.389],[.08,.489],[0,.574],[-.08,.489]],'jet',.016);
    for(let v of [-1,1]){badge([[v*.007,.448],[v*.067,.518],[v*.024,.493],[v*.005,.511]],'br',.022);badge([[v*.014,.438],[v*.053,.480],[v*.032,.470]],'ti',.023)}
    for(let j=-1;j<=1;j++){let pos=tx(j*.015,.529,.025);ell(...pos,.004,.004,.004,'ice',1,10,5)}
   }
 }
 }
 return {g,faces};
}

