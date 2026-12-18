// One visible renderer per visit. Rendering a frame is not equivalent to showing one:
// never reveal the illustrated surface while GPU capability and assets are undecided.
export function presentationGate({onShow,onSoftware,onWake,active=()=>true,set=setTimeout,clear=clearTimeout,deadline=6500,softwareDeadline=1900}){
 let route='pending',visible='loading',timer=null,started=false;
 const cancel=()=>{if(timer!=null)clear(timer);timer=null};
 function arm(fn,ms){cancel();timer=set(()=>{timer=null;if(active())fn();else arm(fn,600)},ms)}
 function show(which){if(visible!==which){visible=which;onShow(which)}}
 function software(){if(route==='software')return;route='software';cancel();show('loading');onSoftware();
  arm(onWake,softwareDeadline)}
 return {get route(){return route},get visible(){return visible},
  begin(){if(started)return;started=true;arm(software,deadline)},
  software, accessible(){cancel();route='accessible';show('accessible')}, hardwareFrame(resourcesReady=true){if((route!=='pending'&&route!=='webgl')||!resourcesReady)return;cancel();route='webgl';show('webgl')},
  softwareFrame(baked){if(route==='software'&&baked){cancel();show('software')}}
 }
}
