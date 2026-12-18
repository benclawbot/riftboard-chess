// Build-time lat-long sky for the Confluence. Original, deterministic and seamless at +/-pi.
const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x)),s=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t;
function hash(x,z){let p=Math.imul(x^191,374761393)^Math.imul(z^871,668265263);p=Math.imul(p^(p>>>13),1274126177);return((p^(p>>>16))>>>0)/4294967295}
function noise(x,z){let a=Math.floor(x),b=Math.floor(z),u=s(x-a),v=s(z-b);return mix(mix(hash(a,b),hash(a+1,b),u),mix(hash(a,b+1),hash(a+1,b+1),u),v)}
function fb(x,z){return noise(x,z)*.49+noise(x*2.18+6,z*2.18-4)*.27+noise(x*4.54-8,z*4.54+12)*.15+noise(x*9.3,z*9.3)*.065+noise(x*19,z*19)*.025}
const RGB=(a,b,n)=>a.map((c,k)=>mix(c,b[k],clamp(n)));
export function arenaSky(width=1024,height=512){
 let data=new Uint8ClampedArray(width*height*4);
 for(let y=0;y<height;y++){let elev=(.5-(y+.5)/height)*Math.PI,sy=Math.sin(elev),hc=Math.cos(elev);
 for(let x=0;x<width;x++){let a=((x+.5)/width-.5)*Math.PI*2,dx=Math.cos(a)*hc,dz=Math.sin(a)*hc,sun=Math.max(0,dx*.75+dz*.63+sy*.20),glow=sun**12;
 let mist=RGB([209,202,183],[255,224,172],glow),upper=RGB([150,179,188],[85,133,159],clamp(sy)),rgb=RGB(mist,upper,clamp(sy*2.7));if(sy>=-.075){let hazy=fb(dx*8.6+4,dz*8-3+sy*6);rgb=RGB(rgb,[241,230,210],clamp((hazy-.37)*1.55)*(1-clamp(sy*.6)));rgb=RGB(rgb,[255,242,202],clamp((sun-.968)*16))}
 if(sy<.042){let d=1/(.12+Math.max(.001,-sy)),px=dx*d*3.6+5.47,pz=dz*d*3.6+10.91,base=fb(px,pz),detail=fb(px*1.79+base,pz*1.79+base);
 let vol=.78*base+.22*detail,neighbor=fb(px-.10,pz-.04),light=clamp((vol-.36)*2.85+(base-neighbor)*1.72),
 shade=RGB([99,136,151],[147,167,172],glow*.36);
 let cloud=RGB(shade,RGB([244,238,219],[255,238,200],.25+glow*.7),s(light));
 let wisps=clamp((detail-.49)*4)*.13;cloud=RGB(cloud,[253,244,225],wisps);rgb=RGB(rgb,cloud,clamp((.042-sy)*4.65));}
 // Stylized, very distant ridgelines and the opposing cities at the horizon are part of the world map.
 let h1=-.040+.048*noise(dx*8.2+23,dz*8.2-20)+.014*Math.sin(13*a),
 h2=-.078+.027*Math.sin(9*a+.3)+.043*noise(dx*13,dz*13);
 for(let [top,bottom,tint,amt] of [[h1,-.075,[150,154,147],.40],[h2,-.125,[123,148,150],.44]])if(sy<top&&sy>bottom){let band=clamp((sy-bottom)/Math.max(.008,top-bottom));rgb=RGB(rgb,tint,amt*band)}
 let zz=dz/hc, xx=dx/hc,city=Math.max(0,zz),grove=Math.max(0,-zz);
 let bay=Math.floor(a*51),v=hash(bay,201),cell=((a*51)%1+1)%1,baseLine=-.024+.012*Math.cos(a*17);
 let h=city>.23&&cell>.26&&cell<.67&&v>.41?(v-.4)*.075*city:0;
 if(grove>.24){let canopy=Math.floor(a*27),t=((a*27)%1+1)%1;h=Math.max(h,(hash(canopy,81)*.045+.008)*grove*(1-Math.abs(t-.5)*1.4))}
 if(h>0&&sy<baseLine+h&&sy>baseLine-.008)rgb=RGB(rgb,city>grove?[93,108,119]:[97,126,111],.43);
 let i=(y*width+x)*4;data[i]=rgb[0];data[i+1]=rgb[1];data[i+2]=rgb[2];data[i+3]=255;
 }}
 // No one-pixel discontinuity at the texture wrap.
 for(let j=0;j<height;j++)for(let k=0;k<4;k++)data[(j*width+width-1)*4+k]=data[j*width*4+k];
 return {width,height,data}
}
