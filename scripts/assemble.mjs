import {readFile as read,writeFile as write,mkdir,cp} from 'node:fs/promises';
import {renderBoardPose,POSE_KEYS,PW,PH,quant} from '../src/board-pose.mjs';
import {arenaSky} from './arena-sky.mjs';
import {chamberMatte} from '../src/hall.mjs';import {salonHero} from '../src/salon-hero.mjs';import {miniature} from '../src/roster.mjs';import {getAtlas,textureRGBA} from '../src/material-atlas.mjs';import {rasterMini} from '../src/portrait.mjs';import {encodePng} from './png.mjs';import {readdir} from 'node:fs/promises';
const assets={},put=(url,type,data)=>assets[url]=[type,data];
for(const [u,t,f] of [['/','text/html; charset=utf-8','src/index.html'],['/style.css','text/css','src/style.css'],['/app.js','text/javascript','src/app.js'],['/sculpt.js','text/javascript','src/sculpt.mjs'],['/diorama.js','text/javascript','src/diorama.js'],['/chess.js','text/javascript','vendor/chess.js']])put(u,t,await read(f,'utf8'));
for(const [url,file] of [['/solo.mjs','src/solo.mjs'],['/solo-worker.mjs','src/solo-worker.mjs'],['/solo-engine.mjs','vendor/solo/engine.mjs']])put(url,'text/javascript',await read(file,'utf8'));
put('/licenses/solo-engine.txt','text/plain; charset=utf-8',await read('vendor/solo/LICENSE','utf8'));
for(let layout of ['wide','portrait']){const image='riftboard-title-'+layout+'.webp';put('/assets/menu/'+image,'image/webp',(await read('art/menu/'+image)).toString('base64'));}
assets['/chess.js'][1]=assets['/chess.js'][1].split('//# sourceMappingURL')[0];
assets['/style.css'][1]+='\n.tableau{position:relative}.tableau canvas{display:block;width:100%;border-radius:4px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}.tableau canvas:active{cursor:grabbing}.orbit-hint{font-size:.8rem;line-height:1.4;color:#bfae9a}.tableau:not(.rendered) canvas{display:none}.tableau.rendered #board:not(:focus-within){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.tableau.rendered:has(#board:focus-within) canvas{display:none}';
assets['/app.js'][1]="import {renderScene} from '/diorama.js';\n"+assets['/app.js'][1];
put('/mark.svg','image/svg+xml','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect x="1" y="1" width="38" height="38" rx="9" fill="#333044" stroke="#ae988c"/><path fill="#ffd4ae" d="m7 25 11-16 2 11-10 11z"/><path fill="#b6d5c1" d="m21 21 8-11 3 5-9 16z"/></svg>');
const at=getAtlas();await mkdir('art/materials',{recursive:true});for(let [name,micro] of [['finish-color',false],['finish-relief',true]]){let src=textureRGBA(at,micro),w=512,h=256,d=new Uint8ClampedArray(w*h*4);await write('art/materials/'+name+'.png',encodePng(src));for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<4;c++){let s=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++)s+=src.data[((y*4+j)*src.width+x*4+i)*4+c];d[(y*w+x)*4+c]=s/16}put('/art/'+name+'.png','image/png',encodePng({width:w,height:h,data:d}).toString('base64'))}
// One local request per seat for a complete, already-facing opening army.
for(const [seat,yaw] of [['white',0],['black',Math.PI]]){const width=PW*6,height=PH*2,data=new Uint8ClampedArray(width*height*4);
 for(const [j,key] of POSE_KEYS.entries()){let pixels=renderBoardPose(key,yaw,quant(54*Math.PI/180)).data;
  for(let y=0;y<PH;y++){let to=((j<6?0:PH)*width+y*width+j%6*PW)*4;data.set(pixels.subarray(y*PW*4,(y+1)*PW*4),to)}}
 put('/art/opening-'+seat+'.png','image/png',encodePng({width,height,data}).toString('base64'));
}
put('/art/confluence-sky.png','image/png',encodePng(arenaSky()).toString('base64'));
const artUris={};await mkdir('art/sculpts',{recursive:true});put('/art/hall.svg','image/svg+xml',chamberMatte());for(let s of 'wb')for(let t of 'prnbqk'){const k=s+t,mesh=miniature(s,t,'high'),im=rasterMini(mesh,{modelKey:k,width:230,height:330,yaw:s==='w'?.40:-.36,pitch:.24,ground:.12,tall:1.64}),png=encodePng(im),b=png.toString('base64');artUris[k]='data:image/png;base64,'+b;put('/art/'+k+'0.png','image/png',b);await write('art/sculpts/'+k+'.png',png)}
put('/art/hero.svg','image/svg+xml',salonHero(artUris));assets['/app.js'][1]+="\nimport {installCurator} from '/curator.mjs';installCurator();";
for(let name of ['sculpt-budget.mjs','sculpt-geometry.mjs','sculpt-detail-worker.mjs','board-pose.mjs','presentation-gate.mjs','arena-surfaces.mjs','floating-arena.mjs','board-camera.mjs','board-impostors.mjs','miniatures.mjs','roster.mjs','order-hd.mjs','voxel-hd.mjs','portrait.mjs','material-atlas.mjs','curator.mjs','curator-worker.mjs'])put('/'+name,'text/javascript',await read('src/'+name,'utf8'));
for(let name of ['three.module.min.js','three.core.min.js'])put('/'+name,'text/javascript',await read('vendor/three/'+name,'utf8'));
for(let name of await readdir('vendor/kings'))if(name.endsWith('.js'))put('/kg/'+name,'text/javascript',await read('vendor/kings/'+name,'utf8'));
for(let [name,file] of [['chamber.js','chamber.js'],['clash.js','clash.js'],['miniatures.js','miniatures.mjs']])put('/'+name,'text/javascript',await read('src/'+file,'utf8'));
for(let n of await readdir('vendor/sfx'))if(n.endsWith('.ogg'))put('/sfx/'+n,'audio/ogg',(await read('vendor/sfx/'+n)).toString('base64'));else put('/licenses/'+n,'text/plain',await read('vendor/sfx/'+n,'utf8'));
for(let who of ['kings','three'])put('/licenses/'+who+'.txt','text/plain',await read('vendor/'+who+'/LICENSE','utf8'));
await write('art/banner.svg',salonHero(artUris,true));
let api=(await read('src/api.js','utf8')).replace(/^import .*?;\n/,'').replace(/export (async |function|const)/g,'$1');
const worker=assets['/chess.js'][1].replace(/export \{[^}]*\};/,'')+'\n'+api+'\nconst ASSETS='+JSON.stringify(assets)+';\nexport default {async fetch(req,env){const u=new URL(req.url);if(u.pathname.startsWith("/api/")){try{return await api(req,env)}catch{return json({error:"Room service interrupted. Try again."},503)}}const a=ASSETS[u.pathname];if(!a)return new Response("Not found",{status:404});return new Response((a[0]==="audio/ogg"||a[0]==="image/png"||a[0]==="image/webp")?Uint8Array.from(atob(a[1]),c=>c.charCodeAt(0)):a[1],{headers:{"Content-Type":a[0],"Cache-Control":"no-cache","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Content-Security-Policy":"default-src \'self\'; script-src \'self\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' data:; connect-src \'self\'; base-uri \'none\'; form-action \'self\'"}})}};';
await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});await write('dist/server/index.js',worker);await cp('.openai/hosting.json','dist/.openai/hosting.json');await cp('drizzle','dist/drizzle',{recursive:true});
