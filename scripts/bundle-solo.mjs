// Rebuild the browser-only ESM wrapper around the pinned npm release. No eval or runtime imports.
import fs from 'node:fs';import path from 'node:path';
const base=path.resolve(process.argv[2]||''),target='vendor/solo';
if(JSON.parse(fs.readFileSync(path.join(base,'package.json'),'utf8')).version!=='2.4.6')throw Error('Expected js-chess-engine 2.4.6');
const modules=new Map(),dist=path.join(base,'dist');
function collect(key){
 if(modules.has(key))return;modules.set(key,'');
 let js=fs.readFileSync(path.join(dist,key),'utf8').replace(/\/\/# sourceMappingURL=.*$/gm,'');
 js=js.replace(/require\((['"])([^'"]+)\1\)/g,(all,q,req)=>{
 if(!req.startsWith('.'))throw Error('Unexpected external module: '+req);
 let sub=path.posix.normalize(path.posix.join(path.posix.dirname(key),req));sub=fs.existsSync(path.join(dist,sub+'.js'))?sub+'.js':sub+'/index.js';
 collect(sub);return 'require('+JSON.stringify(sub)+')';
 });modules.set(key,js);
}collect('index.js');
const license=fs.readFileSync(path.join(base,'LICENSE'),'utf8');fs.mkdirSync(target,{recursive:true});fs.writeFileSync(target+'/LICENSE',license);
fs.writeFileSync(target+'/engine.mjs','/* js-chess-engine 2.4.6\n'+license+'*/\nconst modules = {\n'+[...modules].sort(([a],[b])=>a.localeCompare(b,'en')).map(([k,s])=>JSON.stringify(k)+': (exports,require)=>{\n'+s+'\n}').join(',\n')+'\n};const cache=Object.create(null);function load(id){if(!cache[id]){const out={};cache[id]=out;modules[id](out,load)}return cache[id]}\nexport const ai=load("index.js").ai;\n');
