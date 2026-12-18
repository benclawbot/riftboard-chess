import {miniature} from './roster.mjs';
import {rasterMini} from './portrait.mjs';
const meshes=new Map(),w=156,h=190;
self.onmessage=({data:{id,key,yaw,pitch}})=>{try{
 if(!meshes.has(key))meshes.set(key,Float32Array.from(miniature(key[0],key[1]).g));
 const facing=key[0]==='w'?Math.PI-.30:.27;
 const im=rasterMini(meshes.get(key),{width:w,height:h,yaw:facing-yaw,pitch,ground:.26,tall:1.79,perspective:.015,modelKey:key});
 self.postMessage({id,key,w,h,data:im.data},[im.data.buffer]);
}catch{self.postMessage({id,key,error:true})}};
