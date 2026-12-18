// Figure geometry is independent of Three so an optional refinement can be built off-thread.
import {miniature} from './roster.mjs';
import {materialId,faceAxis,projectUV} from './material-atlas.mjs';
const linear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
export function buffersFor(key,tier='board'){
 const [side,t]=key,arr=miniature(side,t,tier).g,parts=new Map(),uv=new Float32Array(2);
 for(let i=0;i<arr.length;i+=30){const x=(arr[i]+arr[i+10]+arr[i+20])/3,y=(arr[i+1]+arr[i+11]+arr[i+21])/3;
  const humanoid=side==='w'?(t==='p'||t==='n'):t!=='r',leg=humanoid&&y>.108&&y<(t==='n'?.42:.405)&&Math.abs(x)>.04?(x<0?'L':'R'):'body',mat=arr[i+9],k=leg+':'+mat;
  let p=parts.get(k);if(!p)parts.set(k,p={leg,mat,pos:[],nor:[],col:[],uv:[]});
  const id=materialId(side,t,arr[i+6],arr[i+7],arr[i+8],mat,y),axis=faceAxis(arr,i),r=linear(arr[i+6]),g=linear(arr[i+7]),b=linear(arr[i+8]);
  for(let j=i;j<i+30;j+=10){projectUV(uv,0,arr[j],arr[j+1],arr[j+2],axis,id);p.uv.push(uv[0],1-uv[1]);p.pos.push(arr[j],arr[j+1]-(leg==='body'?0:.407),arr[j+2]);p.nor.push(arr[j+3],arr[j+4],arr[j+5]);p.col.push(r,g,b)}
 }
 for(const p of parts.values())for(const k of ['pos','nor','col','uv'])p[k]=Float32Array.from(p[k]);return [...parts.values()]
}
