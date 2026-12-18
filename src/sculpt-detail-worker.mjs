import {buffersFor} from './sculpt-geometry.mjs';
self.onmessage=e=>{const key=e.data;if(!/^[wb][prnbqk]$/.test(key))return;try{const parts=buffersFor(key,'near');self.postMessage({key,parts},parts.flatMap(p=>[p.pos.buffer,p.nor.buffer,p.col.buffer,p.uv.buffer]))}catch{self.postMessage({key,parts:null})}};
