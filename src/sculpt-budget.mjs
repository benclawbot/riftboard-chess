// Unlike a simple distance gate, projected CSS size respects orthographic-like optical zoom,
// portrait crop and the current camera. Hysteresis keeps figures from popping near a threshold.
export function selectClose(candidates,small){
 const cap=small?4:7,budget=small?24000:42000;
 let left=budget;
 return new Set(candidates.filter(c=>c.inFrame&&c.pixels>=(c.active?66:82)).sort((a,b)=>b.priority-a.priority||a.sq.localeCompare(b.sq)).reduce((got,c)=>{if(got.length<cap&&c.cost<=left){got.push(c.sq);left-=c.cost}return got},[]))
}
