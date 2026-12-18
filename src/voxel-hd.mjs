// Riftboard Chess - original Overworld miniatures. No imported game models or textures.
// Through-carved masonry, forged metalwork and pixels set as relief, not image decals.
import {shop} from './miniatures.mjs';
const M=Math,TAU=M.PI*2;
const PAL={ink:'#272330',brass:'#bf8245',gold:'#f4b95e',light:'#ffe29a',darkgold:'#885834',
 jade:'#268f8a',aqua:'#4bd3d0',frost:'#aff5e9',turq:'#1d666e',teal:'#1c5060',
 slate:'#495467',slateL:'#738295',blue:'#436791',denim:'#263f62',shoe:'#403333',
 russet:'#9b4728',umber:'#532e25',hair:'#553727',chest:'#794a32',beard:'#754932',
 face:'#c88a62',cheek:'#b57350',nose:'#d89768',eye:'#edf0cf',plum:'#80415f',
 berry:'#ae5563',vellum:'#e8c99a',paper:'#ffdda5',leather:'#78513d',
 pink:'#db8c86',blush:'#f0afa3',rose:'#b76769',snout:'#ef9a94',pinklit:'#ffd0b3',
 moss:'#6ca05e',mossD:'#42694b',fern:'#8dbc66',leaf:'#557f51',lime:'#bbd875',
 patina:'#66a684',darkstone:'#435060',stone:'#79868a',stoneL:'#a2a89e',
 coal:'#272c3a',hot:'#ff774a',amber:'#ffbb69'};
const color=k=>PAL[k]||k;
export function voxelHD(type,quality='board'){
 if(!'prnbqk'.includes(type)||type.length!==1)throw new Error('Unknown Overworld miniature');
 const hi=quality==='high', near=quality==='near', dressed=hi||near, m=shop(),F=(v,c,k=0)=>m.face(v,color(c),k),L=(x,y,z,l,c,n,k=0)=>m.lat(x,y,z,l,color(c),n,k);
 // Non-indexed, outward wound layers. Profiles change macro silhouettes; close LOD
 // restores radiused edge bands and hardware rather than subdividing flat faces.
 function hull(rings,c,k=0){let n=rings[0].length;for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){let a=(i+1)%n;F([rings[j-1][i],rings[j][i],rings[j][a],rings[j-1][a]],c,k)}F(rings[0],c,k);F(rings.at(-1).slice().reverse(),c,k)}
 function B(x,y,z,w,h,d,c,k=0,bev=.011){let r=M.min(bev,w*.22,d*.22,h*.23),segs=hi?3:near?2:1;
   if(bev<=0||(!hi&&(M.min(w,h,d)<.065||bev<=.006))||(hi&&type==='r'&&M.min(w,h,d)<.019&&bev<=.005)){m.box(x,y,z,w,h,d,color(c),k);return}
   const ring=(dy,s)=>{let a=[],rx=w/2-r,rz=d/2-r;for(let j=0;j<4;j++){let cx=x+(j===0||j===3?rx:-rx),cz=z+(j<=1?rz:-rz);for(let i=0;i<=segs;i++){let t=(j+i/segs)*M.PI/2;a.push([cx+s*M.cos(t),y+dy,cz+s*M.sin(t)])}}return a};
   let rr=r*.14,t=r*M.SQRT1_2;hull(hi?[ring(0,rr),ring(r-t,t),ring(r,r),ring(h-r,r),ring(h-r+t,t),ring(h,rr)]:[ring(0,rr),ring(r,r),ring(h-r,r),ring(h,rr)],c,k)}
 const pix=(x,y,z,w,h,c,dep=.006,k=0)=>B(x,y,z,w,h,dep,c,k,0);
 function jewel(x,y,z,w,h,c,frame='darkgold'){B(x,y,z,w,h,.026,frame,1,.008);let a=[x,y+h*.48,z+.038],t=y+h,b=y,Z=z+.018;
 const bits=[[x-w*.46,y+h*.50,Z],[x,y+h*.93,Z],[x+w*.46,y+h*.50,Z],[x,y+h*.07,Z]];
 for(let i=0;i<4;i++)F([bits[(i+1)%4],bits[i],a],i===0?'frost':i===1?c:i===2?'turq':'aqua',1)}
 function stitch(x1,x2,y,z,c,n){for(let i=0;i<n;i++)pix(x1+(x2-x1)*(i+.5)/n,y,z,.012,.006,c)}
 function base(){const n=hi?64:near?44:28;L(0,0,0,[[0,.331],[.007,.35],[.019,.374],[.039,.379],[.05,.369],[.064,.351],[.076,.342],[.084,.32]],'darkstone',n,1);L(0,.031,0,[[0,.38],[.008,.38],[.012,.375]],'brass',n,1);L(0,.075,0,[[0,.334],[.009,.329],[.016,.315]],'leather',n);
 if(dressed)for(let i=0;i<32;i++){let t=i*TAU/32;B(.349*M.cos(t),.063,.349*M.sin(t),.011,.006,.011,'gold',1,.002)}}
 function limb(x,y,z,w,h,c,boot){B(x,y,z,w,h,.145,c);if(boot){B(x,.092,z+.024,w+.026,.124,.214,'shoe');B(x,.098,z+.033,w+.033,.027,.206,'leather');B(x,.181,z+.055,w+.022,.030,.15,'chest');if(dressed){pix(x,.185,z+.132,.05,.016,'brass');stitch(x-w/2,x+w/2,.151,z+.127,'russet',5)}}}
 function face(x,y,z,style='king'){// raw head with distinct low-relief nose, eyelids, ears and brow shapes
 const s=style==='scribe';B(x,y,z,.343,.307,.285,'face',0,.012);
 for(const sign of [-1,1]){B(x+sign*.175,y+.112,z-.004,.041,.093,.075,'cheek',0,.007);
 pix(x+sign*.084,y+.147,z+.144,.071,.032,'eye');pix(x+sign*.077,y+.146,z+.15,.031,.034,s?'jade':style==='queen'?'mossD':'denim');
 pix(x+sign*.078,y+.171,z+.153,.076,.014,'hair');
 if(dressed){pix(x+sign*.075,y+.160,z+.157,.009,.009,'frost');pix(x+sign*.098,y+.096,z+.148,.044,.012,'cheek');pix(x+sign*.125,y+.100,z+.149,.016,.012,'nose')}}
 B(x,y+(s?.079:.099),z+.151,s?.089:.05,s?.092:.048,s?.084:.037,'nose');
 pix(x,y+.053,z+.145,.059,.011,'beard');if(style==='king'){for(const sign of [-1,1]){pix(x+sign*.115,y+.020,z+.146,.093,.062,'beard');pix(x+sign*.142,y+.074,z+.145,.041,.068,'beard')}pix(x,y+.009,z+.146,.245,.029,'beard')}
 }
 function strap(x0,y0,x1,y1,z,w,c){let dx=x1-x0,dy=y1-y0,d=M.hypot(dx,dy)||1,nx=-dy*w/(d*2),ny=dx*w/(d*2);
 let a=[[x0+nx,y0+ny,z],[x0-nx,y0-ny,z],[x1-nx,y1-ny,z],[x1+nx,y1+ny,z]];if(dx*ny-dy*nx>0)F(a,c);else F(a.slice().reverse(),c)}
 function trimCape(y0,y1,w,z,c){for(let i=0;i<7;i++){let x=(i-3)*w/7;let bottom=y0+.014*M.abs(i-3)+.009*(i%2);let top=y1;B(x,bottom,z-.008*(i%2),w/7+.001,top-bottom,.048,i%2?c:'teal',0,.004);
 pix(x,bottom+.015,z+.019,w/7,.019,'brass')}}
 function king(){limb(-.090,.178,.04,.139,.37,'denim',true);limb(.096,.178,-.04,.139,.37,'denim',true);trimCape(.22,.93,.345,-.10,'jade');
 B(0,.482,0,.336,.407,.204,'jade',0,.026);B(0,.794,0,.367,.105,.217,'turq');B(0,.509,.007,.35,.047,.225,'leather');jewel(.016,.512,.121,.070,.043,'aqua');
 for(let i=0;i<3;i++)B(-.076,.561+i*.08,.111,.056,.060,.012,i%2?'turq':'aqua',1,.006);
 for(let s of [-1,1]){let ax=s*.211;B(ax,.65,-.014,.115,.220,.160,'jade');B(ax,.79,-.014,.152,.104,.183,'brass',1,.017);B(ax,.842,-.006,.146,.067,.179,'aqua',1);B(ax,.728,.069,.082,.034,.027,'turq');B(ax,.607,.02,.115,.085,.132,'face');B(ax,.593,.021,.121,.046,.136,'darkgold',1)}
 B(-.227,.578,.079,.103,.078,.121,'face');B(.229,.61,.104,.102,.084,.118,'face');B(.231,.660,.137,.063,.203,.057,'leather');B(.23,.761,.14,.188,.036,.064,'gold',1);
 // Overworld diamond sceptre-blade: broad gemstone field and stepped bright edges.
 for(let i=0;i<8;i++){let x=.228+.013*i,y=.791+.05*i;B(x,y,.140,.076-(i===7?.026:0),.065,.041,'turq',1,.004);pix(x-.005,y+.007,.163,.048,.046,'aqua');pix(x+.022,y+.022,.165,.013,.033,'frost')}
 face(0,.89,0);B(0,1.14,-.006,.352,.093,.296,'hair');B(0,1.195,0,.371,.084,.316,'darkgold',1);B(0,1.206,0,.384,.051,.329,'gold',1);
 for(let i=-1;i<=1;i++){let x=i*.128,h=i===0?.139:.088;B(x,1.247,.111,.069,h,.083,'brass',1);B(x,1.256,.123,.051,h*.78,.072,'gold',1);jewel(x,1.250,.156,.042,.041,'aqua')}
 for(let s of [-1,1]){B(s*.147,1.25,-.099,.057,.086,.066,'gold',1)}
 jewel(0,1.251,.163,.068,.075,'aqua');if(dressed){stitch(-.149,.149,.533,.123,'gold',7);for(let i=0;i<7;i++)pix(-.108+i*.036,1.223,.168,.012,.012,'light')}}
 function queen(){limb(-.086,.174,-.035,.137,.365,'slate',true);limb(.090,.174,.05,.137,.365,'slate',true);B(0,.469,0,.324,.409,.207,'mossD');B(0,.482,.009,.343,.062,.221,'leather');B(-.099,.445,.093,.132,.105,.085,'chest');B(-.112,.48,.143,.108,.043,.02,'russet');jewel(-.102,.48,.157,.033,.028,'aqua');
 B(0,.815,-.004,.336,.078,.223,'leaf');strap(-.151,.789,.108,.537,.115,.055,'umber');strap(-.145,.795,.116,.545,.122,.031,'russet');
 for(let s of [-1,1]){let x=.203*s;B(x,.641,.016,.112,.177,.144,'mossD');B(x,.762,.002,.135,.083,.159,'leaf');B(x,.643,.023,.124,.035,.15,'vellum');B(x,.546,.049,.107,.1,.131,'face')}
 B(.211,.507,.088,.099,.077,.102,'face');B(-.213,.57,.09,.106,.089,.107,'face');face(0,.87,0,'queen');B(0,1.105,-.012,.36,.114,.309,'russet');
 B(-.126,.922,.138,.08,.193,.068,'russet');B(.13,1.071,.105,.059,.095,.090,'umber');
 // Braid: overlapping wedges held by tiny copper cuffs.
 for(let i=0;i<5;i++){let x=.157+.014*M.sin(i*1.4);B(x,.757+i*.064,-.097,.087,.091,.086,i%2?'russet':'chest',0,.014)}
 B(.157,.766,-.097,.071,.021,.085,'gold',1);B(0,1.139,0,.365,.046,.303,'leather');
 for(let s of [-1,1]){let x=s*.072;B(x,1.118,.159,.128,.093,.035,'brass',1);B(x,1.13,.179,.093,.060,.022,'turq',1);pix(x-.015,1.16,.194,.047,.012,'frost')}
 B(0,1.157,.15,.045,.020,.047,'gold',1);
 // Tool and lantern turn queen into field surveyor at board distance.
 for(let i=0;i<7;i++)B(-.209-.013*i,.544+i*.052,.132,.045,.068,.047,i%2?'leather':'chest',0,.004);
 for(let i=-2;i<=2;i++){let x=-.287+i*.045;B(x,.880-.026*M.abs(i),.13,.06,.055,.063,'turq',1,.006);pix(x,.898-.026*M.abs(i),.166,.047,.022,'aqua')}
 B(.224,.413,.085,.102,.104,.103,'brass',1);B(.224,.429,.092,.108,.069,.104,'amber',2);B(.224,.40,.083,.121,.018,.117,'darkgold',1);
 for(let s of [-1,1])B(.224+s*.048,.429,.141,.014,.070,.012,'darkgold',1);if(dressed)stitch(-.14,.14,.5,.123,'vellum',8)}
 function scribe(){limb(-.078,.175,.014,.128,.30,'denim',true);limb(.085,.175,-.019,.128,.30,'denim',true);
 for(let i=0;i<7;i++){let x=(i-3)*.051,z=i%2?.006:-.006;B(x,.247+M.abs(3-i)*.009,z,.060,.53,.244,i%3?'plum':'berry');pix(x,.273+M.abs(3-i)*.009,.13+z,.040,.029,'brass')}
 B(0,.61,-.002,.344,.231,.226,'plum');B(0,.581,.001,.358,.045,.253,'darkgold',1);B(0,.807,.002,.325,.045,.213,'vellum');
 for(let s of [-1,1]){B(s*.195,.623,.018,.112,.188,.145,'berry');B(s*.155,.603,.116,.142,.095,.12,'plum');B(s*.118,.623,.179,.069,.061,.078,'face')}
 face(0,.848,0,'scribe');B(0,1.111,0,.362,.095,.303,'plum');B(0,1.19,-.018,.317,.048,.268,'berry');B(-.036,1.223,-.015,.25,.036,.21,'plum');
 for(let s of [-1,1]){let x=.087*s;B(x,1.008,.15,.105,.055,.012,'darkgold',1);pix(x,1.020,.159,.080,.029,'eye');pix(x-s*.006,1.018,.164,.034,.031,'mossD')}
 pix(0,1.04,.159,.064,.012,'gold',.008,1);pix(-.13,.905,.154,.033,.077,'vellum');pix(.131,.905,.154,.033,.077,'vellum');
 // Open brass-bound folio: V-shaped spread with relief lines and bookmarks.
 for(let s of [-1,1]){for(let i=0;i<4;i++)B(s*(i*.031+.019),.675+i*.007,.192,.032,.109,.035,'vellum',0,.003);
 B(s*.069,.66,.19,.141,.026,.061,'leather');for(let j=0;j<3;j++)pix(s*.067,.706+j*.02,.215,.086-j*.009,.005,'leather')}
 pix(.046,.652,.22,.019,.077,'berry');B(.236,.669,.102,.014,.239,.018,'chest');for(let i=0;i<4;i++)B(.235+i*.012,.849+i*.026,.102,.028,.043,.023,i%2?'frost':'paper');
 if(dressed){for(let j=0;j<5;j++)pix(-.13+j*.061,1.15,.154,.012,.012,'light');stitch(-.155,.155,.582,.130,'brass',6)}}
function pig(){ // Saddle animal, head raised, one forefoot lifted.
 for(let s of [-1,1])for(let f of [-1,1]){let lift=(s===-1&&f===1)?.075:0,z=f*.162+(lift?.042:0),x=s*.127;
 B(x,.097+lift,z,.125,.226,.127,'rose',0,.019);B(x,.122+lift,z+.005,.129,.192,.129,'pink',0,.015);
 B(x,.093+lift,z+.01,.128,.050,.143,'shoe');pix(x-.018,.101+lift,z+.085,.018,.031,'chest')}
 B(0,.269,-.022,.394,.285,.585,'rose',0,.036);B(0,.30,-.028,.406,.238,.562,'pink',0,.037);B(0,.326,-.24,.369,.169,.154,'blush',0,.028);
 // Raked layered zigzag saddle blanket and edged russet leather seat.
 B(0,.503,-.039,.388,.077,.311,'turq');for(let s of [-1,1]){
 B(s*.199,.344,-.039,.03,.181,.291,'teal');B(s*.212,.339,-.037,.020,.045,.286,'brass',1);
 for(let j=0;j<5;j++)B(s*.224,.364+.011*(j%2),-.149+j*.057,.013,.029,.031,j%2?'aqua':'vellum',0,.002);
 B(s*.208,.320,.008,.037,.183,.051,'leather');B(s*.234,.308,.006,.018,.067,.07,'brass',1);
 B(s*.246,.322,.006,.012,.038,.037,'shoe');B(s*.167,.508,-.026,.054,.074,.229,'russet')}
 B(0,.548,-.045,.301,.073,.245,'chest');B(0,.575,-.147,.303,.092,.059,'russet');B(0,.575,.055,.259,.058,.068,'leather'); 
 // Oversized ears, stepped forehead, blocky swept cheeks, protruding square muzzle.
 B(0,.394,.179,.28,.237,.191,'pink');B(0,.504,.198,.360,.287,.277,'pink',0,.023);
 B(0,.717,.173,.337,.062,.240,'blush',0,.017);
 for(let s of [-1,1]){let x=s*.128;B(x,.752,.14,.106,.092,.079,'rose',0,.009);B(s*.153,.820,.134,.089,.055,.073,'pink',0,.009);pix(s*.144,.78,.181,.060,.055,'snout');
 pix(s*.110,.638,.337,.065,.044,'eye');pix(s*.101,.638,.343,.032,.044,'ink');pix(s*.099,.664,.347,.011,.011,'frost');
 pix(s*.103,.702,.338,.072,.014,'rose');pix(s*.134,.585,.338,.06,.023,'blush');}
 B(0,.527,.343,.229,.129,.096,'rose',0,.018);B(0,.548,.369,.213,.095,.081,'snout',0,.013);
 for(let s of [-1,1])B(s*.06,.574,.409,.038,.038,.008,'umber',0,.003);
 B(.115,.474,-.33,.052,.072,.054,'pink');B(.14,.52,-.335,.074,.041,.05,'blush');B(.169,.478,-.336,.023,.055,.046,'rose');
 if(dressed){for(let s of [-1,1])for(let i=0;i<5;i++){B(s*.198,.369+(i%2)*.015,-.235+i*.025,.008,.012,.023,'snout',0,.002);pix(s*(.12+i*.008),.610,.345,.009,.009,'rose')}
 stitch(-.10,.10,.556,.083,'vellum',6)}}
 function stalker(){for(let s of [-1,1])for(let f of [-1,1]){let z=f*.104+(s*f<0?.020:0),x=s*.11;B(x,.092,z,.154,.194,.151,'mossD');B(x,.097,z+.014,.166,.069,.164,'leaf');B(x,.151,z,.153,.110,.152,'moss');for(let t of [-1,1])pix(x+t*.037,.103,z+.1,.039,.031,'lime')}
 B(0,.255,0,.253,.376,.233,'mossD');B(0,.275,0,.246,.339,.237,'leaf');
 // Inlaid lichen scales, never on top of the carved expression.
 function scaleGrid(x,y,z,w,h,d,nx,ny,seed){let pal=['moss','leaf','fern','grass','mossD','moss','fern'];pal[3]='#80ac61';
 let hash=(i,j,k)=>{let t=M.sin((i+seed)*82.4+j*47.79+k*9.15)*43758;return t-M.floor(t)};
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){let h0=hash(i,j,1),side=hash(j,i,3);if(h0<(hi?.53:near?.57:.70))continue;let xx=x+(i+.5)*w/nx-w/2,yy=y+j*h/ny;let hh=h/ny*.94,ww=w/nx*.90;
 if(!(seed===6&&xx>-.142&&xx<.142&&j>0&&j<ny-1))pix(xx,yy,z+d*.5+.003,ww,hh,pal[(h0*11|0)%7],hi?.011:.004);
 B((i%2?1:-1)*(w/2+.001),yy,z+(side-.5)*d*.89,.006,hh,ww,pal[(h0*19|0)%7],0,0);
 if(dressed)pix(-xx,yy,z-d*.5-.002,ww*.8,hh,pal[(h0*23|0)%7])}}
 scaleGrid(0,.281,0,.249,.325,.241,hi?9:5,hi?12:6,4);
 B(0,.602,.004,.380,.36,.347,'moss',0,.015);B(0,.939,.002,.361,.046,.326,'fern');
 scaleGrid(0,.616,.003,.381,.321,.348,hi?11:7,hi?9:6,6);
 // Bezel around sunken eyes, deep stepped mouth.
 for(let s of [-1,1]){let x=s*.094;pix(x,.788,.183,.097,.079,'mossD',.012);pix(x,.788,.191,.082,.064,'ink',.007);pix(x-.009,.838,.197,.017,.012,'brass');pix(x,.872,.184,.093,.020,'fern');pix(s*.075,.663,.19,.045,.064,'ink')}
 pix(0,.704,.188,.094,.078,'ink');pix(0,.762,.187,.046,.026,'ink');
 // Asymmetric stone-and-moss crown: ruin golem, never a recoloured pawn.
 for(let [x,z,h] of [[-.13,-.08,.056],[-.11,-.113,.087],[-.045,-.10,.043],[.132,.068,.049],[.154,.087,.065]])B(x,.979,z,.043,h,.046,h>.06?'jade':'mossD',0,.004);
 B(-.126,.397,.004,.031,.103,.148,'turq',1);B(.124,.361,.032,.037,.102,.110,'leaf');jewel(0,.431,.122,.075,.086,'jade','mossD');
 if(dressed)for(let i=0;i<11;i++){let xx=-.146+(i%5)*.065,zz=-.096+((i*3)%5)*.043;B(xx,.981,zz,.022,.006,.028,i%2?'lime':'leaf',0,.001)}}
 function keep(){// A squat keep of pale, individually dressed blocks. Front is +Z.
 const stone=['#a6a699','#babbac','#b2b4a6','#c3c2b0','#9aa094','#b6b7ac'];
 const mortar='#7e847c',rim='#c9c8b7',dark='#4e5049',oak='#79634b',shut='#443f35';
 B(0,.09,0,.617,.064,.542,'mossD',0,.016);B(0,.129,.001,.578,.067,.513,mortar);
 B(0,.16,0,.531,.598,.458,mortar,0,.012);
 let panels=[];
 for(let s=0;s<4;s++){// wall-space panel coordinates: x lateral & z radial
  let front=(u,y,z,w,h,d,c,k=0,b=.005)=>{let x=0,q=0;if(s===0){x=u;q=z}else if(s===2){x=-u;q=-z}else if(s===1){x=z;q=-u}else{x=-z;q=u}B(x,y,q,s%2?d:w,h,s%2?w:d,c,k,b)};
  let width=s%2?.461:.541,rad=s%2?.267:.232;
  for(let j=0;j<9;j++){let by=.168+j*.064,step=width/4,shift=(j%2)*.5;
   for(let i=-1;i<4;i++){let a=M.max(-width/2,-width/2+(i+shift)*step),b=M.min(width/2,-width/2+(i+1+shift)*step);if(b-a<.018)continue;
    let u=(a+b)/2,w=b-a-.005,sw=s===0?(M.abs(u)<.069&&by<.375):false;
    if(sw)continue;
    front(u,by,rad,w,.060,.015,stone[(i+12+j*3+s)%6]);
    if(hi&&(i+j+s)%3===0){front(u+w*.15,by+.012,rad+.01,w*.19,.004,.003,stone[(i+9+j+s)%6],0,0);front(u-w*.16,by+.042,rad+.009,.012,.005,.002,stone[(i+j+s+9)%6],0,0)}
   }
  }
  // Each curtained slit sits inside a dressed recess with actual side reveals.
  for(let u of (s===0?[-.092,.092]:s===2?[-.105,.098]:[0])){
    let yy=.58;if(s===1)yy=.535;
    front(u,yy,rad+.01,.075,.086,.019,dark);front(u,yy+.009,rad+.021,.054,.057,.008,shut,0,.002);
    for(let i=-1;i<=1;i++)front(u+i*.017,yy+.012,rad+.025,.009,.044,.007,oak,0,.002);
    front(u,yy-.009,rad+.015,.103,.019,.042,rim);front(u,yy+.081,rad+.012,.092,.021,.031,stone[1]);
  }
  // Crenellation roof footing projects beyond the lower walls on stone corbels.
  for(let i=-2;i<=2;i++)front(i*width*.19,.707,rad+.010,.044,.043,.041,stone[(i+5+s)%6]);
  front(0,.744,rad+.012,width+.042,.045,.056,stone[0]);front(0,.782,rad+.014,width+.068,.032,.063,rim);
 }
 B(0,.799,0,.619,.064,.539,stone[3],0,.008);B(0,.859,0,.571,.022,.493,mortar,0,.006);
 // Crenels alternate wide merlons and deep gaps. No tall flag or fantasy crystal.
 for(let a of [-1,1])for(let x of [-.251,-.082,.089,.253]){
  B(x,.84,a*.231,.108,.126,.087,stone[x<0?3:1],0,.008);B(x,.958,a*.231,.115,.022,.093,rim,0,.004)
 }
 for(let a of [-1,1])for(let z of [-.08,.080]){B(a*.267,.84,z,.085,.122,.088,stone[1],0,.006);B(a*.267,.954,z,.091,.024,.093,rim,0,.004)}
 // Gate: plank door, deep stepped archivolt, discreet iron strap hardware.
 B(0,.165,.23,.163,.235,.023,shut,0,.007);
 for(let j=-2;j<=2;j++)B(j*.027,.168,.248,.024,.171+(2-M.abs(j))*.021,.021,j%2?'#795c43':'#685139',0,.003);
 for(let j=0;j<2;j++)B(0,.202+j*.091,.259,.134,.013,.009,dark,1,.002);
 B(.038,.257,.270,.021,.023,.012,'brass',1,.003);
 for(let a of [-1,1]){
   for(let j=0;j<3;j++)B(a*.096,.168+j*.064,.252,.053,.06,.045,stone[(j+2)%6],0,.006);
   for(let j=0;j<3;j++){B(a*(.091-j*.025),.349+j*.024,.252,.045,.057,.048,stone[(j+1)%6],0,.006)}
 }
 B(0,.408,.255,.053,.049,.057,rim,0,.007);
 // Long twin cobalt pennants mounted at the gate, rolled rods and a notched hem.
 for(let a of [-1,1]){let x=a*.195;B(x,.504,.263,.103,.017,.025,oak,1,.003);let cs=['#284e86','#386ba3','#467eb7'];
 for(let j=0;j<3;j++){let xx=x+(j-1)*.024,tail=.281+.014*M.abs(j-1);B(xx,tail,.262+j%2*.003,.025,.501-tail,.012,cs[j],0,.001);
 pix(xx,tail+.025,.271+j%2*.003,.016,.012,'brass')}
 pix(x,.46,.273,.066,.009,'#94a7bd');}
 // The front lantern hangs off an oak bracket between the shuttered windows.
 B(0,.638,.253,.028,.026,.105,oak);B(0,.579,.293,.015,.065,.015,'darkstone',1,.002);
 B(0,.518,.293,.063,.060,.053,'amber',2,.007);
 for(let a of [-1,1])B(a*.024,.522,.316,.008,.049,.008,'darkstone',1,.001);
 B(0,.514,.293,.068,.016,.060,'darkstone',1);B(0,.572,.293,.063,.016,.060,'brass',1);
 // Side hoist bracket and boarded service hatch.
 B(.276,.325,-.063,.023,.141,.122,oak);for(let j=-1;j<=1;j++)B(.29,.33,-.063+j*.032,.012,.133,.019,'leather',0,.002);
 B(.293,.372,-.063,.013,.02,.138,'umber');B(.292,.456,-.067,.055,.035,.154,oak);
 for(let a of [-1,1])for(let k=0;k<3;k++){let x=a*(.21+.033*k),z=.207-k*.038;B(x,.142,z,.081,.066+.02*(k%2),.083,k%2?'moss':'leaf',0,.006);
  B(x-.014,.196+.010*(k%2),z+.007,.053,.035,.048,'fern',0,.006);
  if(dressed)for(let j=0;j<3;j++)pix(x+(j-1)*.014,.166+(j%2)*.013,z+.044,.011,.008,j%2?'lime':'mossD')}
 }
 base();({p:stalker,r:keep,n:pig,b:scribe,q:queen,k:king})[type]();
 // Distinct back-three-quarter reads from the home rank; larger shapes survive phone downsampling.
 const rear=(x,y,z,w,h,d,c,k=0)=>B(x,y,z,w,h,d,c,k,.003);
 if(type==='n'){
   rear(0,.575,-.181,.255,.053,.013,'leather');for(let a of [-1,1]){
    rear(a*.103,.56,-.190,.019,.070,.014,'brass',1);rear(a*.106,.584,-.196,.03,.013,.009,'vellum');
    for(let j=0;j<3;j++)rear(a*.184,.370+j*.031,-.229,.018,.017,.045,j%2?'turq':'gold',1);}
 }else if(type==='k'){
   // Stepped diamond appliqué over the middle of the coronation cloak.
   for(let j=0;j<5;j++){let y=.55+j*.034,r=(2-M.abs(j-2))*.041;
    for(let x of new Set([-r,r]))rear(x,y,-.143,.042,.036,.016,'brass',1);}
   rear(0,.612,-.155,.048,.047,.013,'aqua',1);
 }else if(type==='b'){
   rear(.043,.64,-.134,.154,.120,.048,'leather');rear(.043,.712,-.155,.159,.031,.022,'vellum');rear(.045,.679,-.169,.025,.042,.014,'brass',1);
 }else if(type==='q'){
   rear(-.078,.583,-.130,.130,.156,.066,'chest');rear(-.078,.691,-.161,.143,.049,.026,'leather');rear(-.081,.655,-.178,.028,.044,.012,'gold',1);
 }else if(type==='r'){
   for(let x of [-.133,.132]){rear(x,.397,-.247,.062,.201,.015,'denim');rear(x,.498,-.258,.042,.060,.009,'brass',1);}
 }else if(type==='p'){
   for(let j=0;j<5;j++){rear(-.095+j*.035,.793+.024*Math.sin(j),-.174,.035,.037,.017,j%2?'leaf':'fern');}
 }
 if(dressed){
 // Blocks of inlay are actual relief. The narrow colored patterns are composed
 // in silhouette instead of increasing tessellation on flat voxel surfaces.
 const sigil=(cx,y,z,pitch,rows,colors)=>rows.forEach((row,j)=>[...row].forEach((ch,i)=>{
   if(colors[ch])pix(cx+(i-(row.length-1)/2)*pitch,y+(rows.length-1-j)*pitch,z,pitch*1.01,pitch*1.01,colors[ch],.005,1)
 }));
 if(type==='n'){
   for(let side of [-1,1]){
    // Double-layer stirrup leather, forged open rectangular iron, stitched cantle.
    let x=side*.225;
    B(x,.229,-.04,.022,.152,.031,'leather',0,.004);B(x+side*.011,.256,-.039,.006,.105,.009,'chest',0,0);
    for(let j of [-1,1])B(x+side*.012,.197,-.038+j*.049,.028,.059,.014,'brass',1,.003);
    B(x+side*.012,.192,-.038,.035,.013,.110,'gold',1,.003);B(x+side*.012,.245,-.038,.025,.010,.097,'darkgold',1,.002);
    for(let j=0;j<7;j++)B(side*.153,.582,-.135+j*.027,.006,.006,.013,'vellum',0,.001);
    for(let j=0;j<5;j++)B(side*.206,.493,-.145+j*.05,.009,.007,.023,'vellum',0,0)
   }
   for(let j=-3;j<=3;j++)pix(j*.034,.638,-.115,.014,.007,'vellum',.005);
 }else if(type==='r'){
   for(let s of [-1,1]){
     sigil(s*.195,.362,.277,.008,['..c..','.ccc.','cc.cc','.ccc.','..c..','..g..'],{c:'#e3d7ac',g:'gold'});
     for(let i=0;i<3;i++)pix(s*(.046+i*.013),.296,.270,.005,.006,'light',.004,1);
   }
   // Raised boss and knocker, open inside and fitted through a square bracket.
   B(.034,.263,.28,.021,.018,.013,'darkgold',1,.002);
   for(let i=0;i<10;i++){let a=i*TAU/10;B(.034+.014*M.cos(a),.253+.016*M.sin(a),.28,.008,.008,.009,'brass',1,.002)}
   for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)B(i*.083,.880+(Math.abs(i+j)%2)*.001,j*.065,.079,.007,.061,['#94998e','#a7ab9e','#b3b3a3'][(i+j+6)%3],0,.002);
 }else if(type==='b'){
   // Page illumination is an initial letter and differentiated ink, not repeated rulings.
   sigil(-.064,.742,.221,.005,['gg.','g.g','gg.','g.g','gg.'],{g:'berry'});
   for(let i=0;i<5;i++)pix(.033+i*.014,.777-(i%2)*.003,.220,.011,.004,'darkgold',.003);
   for(let i=0;i<5;i++)pix(-.13+i*.061,.303,.136,.013,.012,i%2?'gold':'vellum');
 }else if(type==='k'){
   sigil(.067,.662,.111,.010,['a..a','aaaa','.gg.','..g.'],{a:'aqua',g:'gold'});
   for(let s of [-1,1]){for(let j=0;j<4;j++)pix(s*(.157+j*.022),.857,.088,.011,.007,'frost',.004);
   for(let j=0;j<3;j++)pix(s*(.032+j*.043),1.208,.169,.009,.013,'darkgold',.005)}
 }else if(type==='q'){
   for(let i=0;i<12;i++){let t=i/11;pix(-.137+t*.241,.782-.237*t,.127,.005,.010,'vellum',.004)}
   for(let t of [-1,1])for(let j=0;j<2;j++)pix(t*.072+(j-.5)*.099,1.159,.185,.006,.006,'gold',.003);
   sigil(.087,.704,.107,.008,['..l.','.ll.','ll..','.l..'],{l:'fern'});
 }else if(type==='p'){
   for(let s of [-1,1])for(let i=0;i<5;i++){let z=.10-i*.048,x=s*.181;B(x,.948,z,.030,.041-(i%3)*.011,.021,i%2?'fern':'mossD',0,.002)}
   sigil(-.07,.315,.124,.008,['.l.','.l.','ll.','.ll'],{l:'lime'});
   for(let i=0;i<4;i++)pix(.086-i*.011,.492+i*.014,.126,.012,.012,i%2?'mossD':'fern',.006);
 }
 }
 return m;
}

