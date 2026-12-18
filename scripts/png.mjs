import {deflateSync} from 'node:zlib';
const crcTable=Array.from({length:256},(_,c)=>{for(let k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function u32(n){let b=Buffer.allocUnsafe(4);b.writeUInt32BE(n>>>0);return b}function chunk(t,b){let n=Buffer.from(t),c=0xffffffff;for(let v of Buffer.concat([n,b]))c=crcTable[(c^v)&255]^(c>>>8);return Buffer.concat([u32(b.length),n,b,u32(c^0xffffffff)])}
export function encodePng({width:w,height:h,data}){let row=w*4,raw=Buffer.alloc((row+1)*h);for(let y=0;y<h;y++){let offset=y*(row+1);raw[offset]=1;for(let x=0;x<row;x++)raw[offset+1+x]=(data[y*row+x]-(x>3?data[y*row+x-4]:0))&255}return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',Buffer.concat([u32(w),u32(h),Buffer.from([8,6,0,0,0])])),chunk('IDAT',deflateSync(raw,{level:8})),chunk('IEND',Buffer.alloc(0))])}

