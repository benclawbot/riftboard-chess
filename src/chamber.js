import {heading} from './board-pose.mjs';
import {SKINS,surfaceCanvas,reliefCanvas} from './arena-surfaces.mjs';
import {createOrbit,optics,bindOrbit,FOV,TARGET_Y,mapBoardTap} from './board-camera.mjs';
import {materialId,faceAxis,projectUV} from './material-atlas.mjs';
import * as T from '/three.module.min.js';
import {ARENA} from './floating-arena.mjs';
import {BoardView,squareToWorld,worldToSquare} from '/kg/board.js';
import {EffectsSystem} from '/kg/effects.js';
import {Ease,TweenManager} from '/kg/tween.js';
import {GAITS,strideEasing} from '/kg/gait.js';
import {miniature} from '/roster.mjs';
// King's Gambit scene/view choreography is driven only by authoritative Riftboard snapshots.
const cache=new Map(), artMat=[new T.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.025}),new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.34}),new T.MeshBasicMaterial({vertexColors:true})];
function prototype(side,t){let key=side+t;if(cache.has(key))return cache.get(key);const arr=miniature(side,t).g, parts=new Map(),col=new T.Color();for(let i=0;i<arr.length;i+=30){let x=(arr[i]+arr[i+10]+arr[i+20])/3,y=(arr[i+1]+arr[i+11]+arr[i+21])/3,h=(side==='w'?(t==='p'||t==='n'):(t!=='r')),leg=h&&y>.108&&y<(t==='n'?.42:.405)&&Math.abs(x)>.04?(x<0?'L':'R'):'body',k=leg+':'+arr[i+9];let id=materialId(side,t,arr[i+6],arr[i+7],arr[i+8],arr[i+9],y),axis=faceAxis(arr,i),uv=new Float32Array(2);let p=parts.get(k);if(!p)parts.set(k,p={pos:[],nor:[],col:[],uv:[],leg,mat:arr[i+9]});for(let j=i;j<i+30;j+=10){projectUV(uv,0,arr[j],arr[j+1],arr[j+2],axis,id);p.uv.push(uv[0],1-uv[1]);p.pos.push(arr[j],arr[j+1]-(leg==='body'?0:.407),arr[j+2]);p.nor.push(...arr.slice(j+3,j+6));col.setRGB(...arr.slice(j+6,j+9),T.SRGBColorSpace);p.col.push(col.r,col.g,col.b)}}let result=[];for(let p of parts.values()){let geo=new T.BufferGeometry();geo.setAttribute('uv',new T.Float32BufferAttribute(p.uv,2));geo.setAttribute('position',new T.Float32BufferAttribute(p.pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(p.nor,3));geo.setAttribute('color',new T.Float32BufferAttribute(p.col,3));result.push([geo,p.leg,p.mat])}cache.set(key,result);return result}
let contact;function sculpture(side,t){let group=new T.Group(),figure=new T.Group();group.add(figure);group.userData.figure=figure;let legs={};for(let [geo,part,mat] of prototype(side,t)){let m=new T.Mesh(geo,artMat[mat]);m.castShadow=mat!==2;m.receiveShadow=mat!==2;if(part==='body')figure.add(m);else{if(!legs[part]){let g=new T.Group();g.position.y=.407;figure.add(g);legs[part]=g}legs[part].add(m)}}group.userData.legs=legs;if(!contact){let canvas=document.createElement('canvas');canvas.width=canvas.height=64;let c=canvas.getContext('2d'),gr=c.createRadialGradient(32,32,3,32,32,31);gr.addColorStop(0,'rgba(23,13,11,.76)');gr.addColorStop(.47,'rgba(28,19,16,.47)');gr.addColorStop(1,'rgba(34,23,19,0)');c.fillStyle=gr;c.fillRect(0,0,64,64);contact=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false})}let sh=new T.Mesh(shadowGeo,contact);sh.rotation.x=-Math.PI/2;sh.position.set(.043,.013,.046);group.add(sh);return group}const shadowGeo=new T.PlaneGeometry(.96,.94);
function boardFinish(board,renderer){
 const kits=new Map(),anisotropy=Math.min(6,renderer.capabilities?.getMaxAnisotropy?.()||1);
 for(const tile of board.tiles){const sq=tile.userData.square,k=sq.charCodeAt(0)-97,r=Number(sq[1]),light=(k+r)%2===0,variant=light?(k*3+r*7)%3:0;
  const kind=light?'grass':'metal',id=kind+variant;
  if(!kits.has(id)){let m=light?board.lightTileMaterial:board.darkTileMaterial;
   if(light&&variant!==0)m=board.track(m.clone());else if(variant===0){/* borrowed board-owned base */}
   const map=board.track(new T.CanvasTexture(surfaceCanvas(kind,variant))),bump=board.track(new T.CanvasTexture(reliefCanvas(kind,variant)));map.colorSpace=T.SRGBColorSpace;map.anisotropy=bump.anisotropy=anisotropy;
   m.name=kind==='grass'?'meadow turf':'matte blackened steel';m.map=map;m.color.setHex(0xffffff);m.normalMap=null;m.roughnessMap=null;m.bumpMap=bump;m.bumpScale=light?.016:.002;m.roughness=light?.99:.93;m.metalness=light?0:.31;m.clearcoat=0;m.envMapIntensity=light?.11:.16;m.needsUpdate=true;kits.set(id,m)
  }tile.material=kits.get(id)
 }
 if(board.baseMaterial){board.baseMaterial.color.setHex(0x404449);board.baseMaterial.roughness=.9}
 if(board.borderMaterial){board.borderMaterial.color.setHex(0x85817b);board.borderMaterial.roughness=.84;board.borderMaterial.metalness=.49;board.borderMaterial.envMapIntensity=.34}
 if(board.trimMaterial){board.trimMaterial.color.setHex(0xa99465);board.trimMaterial.roughness=.64}
}
function terrainAtlas(){const c=document.createElement('canvas');c.width=512;c.height=256;const a=c.getContext('2d');
 for(let i=2;i<SKINS.length;i++)a.drawImage(surfaceCanvas(SKINS[i]),(i%4)*128,(i>>2)*128);const tex=new T.CanvasTexture(c);tex.flipY=false;tex.colorSpace=T.NoColorSpace;return tex}
export function mount(panel,cv,onLost,makeRenderer=(cfg)=>new T.WebGLRenderer(cfg),orbit=createOrbit(),onPresented=()=>{}){
 const renderer=makeRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'low-power'}),scene=new T.Scene(),camera=new T.PerspectiveCamera(FOV,1,.1,100),board=new BoardView(),fx=new EffectsSystem(),tweens=new TweenManager(),army=new T.Group(),ray=new T.Raycaster(),low=matchMedia('(prefers-reduced-motion: reduce)'),memo=new Map();let width=0,height=0,o,session,lastFen,lastMoveCount=-1,prev=new Map(),active=false,when=0,animUntil=0,serial=0,disposed=false;
 let pendingTextures=typeof document.createElementNS==='function'?3:0,presented=false;
 const textureDone=()=>{if(disposed)return;pendingTextures=Math.max(0,pendingTextures-1);wake()};
 if(typeof document.createElementNS==='function'){let loader=new T.TextureLoader(),colorMap=loader.load('/art/finish-color.png',textureDone,undefined,onLost),relief=loader.load('/art/finish-relief.png',textureDone,undefined,onLost);colorMap.colorSpace=T.SRGBColorSpace;for(let m of artMat.slice(0,2)){m.map=colorMap;m.bumpMap=relief;m.bumpScale=.009;m.roughnessMap=relief;m.needsUpdate=true}}
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.24;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.setClearColor(0xa7b9bd);scene.background=new T.Color(0xa7b9bd);
 // Single batched landscape, rendered before the board. Clear ONLY its depth, so no
 // possible camera angle can place even a near silhouette in front of any chessman.
 const aperture={value:new T.Vector3(0,12,0)},pos=[],colors=[],anchors=[],landUvs=[],landSkins=[],linear=new T.Color();
 for(const {a,b,c,color,anchor,uv,skin} of ARENA){linear.set(color);for(const [idx,v] of [a,b,c].entries()){landUvs.push(uv[idx][0]/128,uv[idx][1]/128);landSkins.push(skin?SKINS.indexOf(skin):-1);pos.push(...v);anchors.push(...(anchor||[1000,1000]));colors.push(linear.r,linear.g,linear.b)}}
 const landGeo=new T.BufferGeometry();landGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));landGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 landGeo.setAttribute('landmarkAnchor',new T.Float32BufferAttribute(anchors,2));
 landGeo.setAttribute('surfaceUv',new T.Float32BufferAttribute(landUvs,2));landGeo.setAttribute('surfaceId',new T.Float32BufferAttribute(landSkins,1));const terrainInk=terrainAtlas();
 const landMat=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.FrontSide});
 landMat.onBeforeCompile=shader=>{
  shader.uniforms.arenaEye=aperture;shader.uniforms.finishSheet={value:terrainInk};
  shader.vertexShader='attribute vec2 landmarkAnchor; attribute vec2 surfaceUv; attribute float surfaceId; varying vec2 landAnchor; varying vec2 grainUV; varying float grainId;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlandAnchor=landmarkAnchor; grainUV=surfaceUv; grainId=surfaceId;');
  shader.fragmentShader='uniform vec3 arenaEye; uniform sampler2D finishSheet; varying vec2 landAnchor; varying vec2 grainUV; varying float grainId;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    if(arenaEye.y<3.5 && distance(landAnchor,arenaEye.xz)<2.7) discard;
    if(grainId>=0.0){vec2 cell=vec2(mod(grainId,4.),floor(grainId/4.));vec2 sheetUV=(cell+(vec2(1.)+fract(grainUV)*126.)/128.)/vec2(4.,2.);
      vec4 ink=texture2D(finishSheet,sheetUV);
      diffuseColor.rgb=ink.r<0.5?diffuseColor.rgb*(1.-ink.a*.85):mix(diffuseColor.rgb,vec3(1.),ink.a*.30);}`);
 };
 const land=new T.Mesh(landGeo,landMat);land.name='confluence-floating-arena';land.renderOrder=-1000;land.onAfterRender=(rr)=>rr.clearDepth?.();scene.add(land);
 if(typeof document.createElementNS==='function'){const sky=new T.TextureLoader().load('/art/confluence-sky.png',tex=>{tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;scene.background=tex;textureDone()},undefined,onLost)}
 scene.add(board.group,army,fx.group);scene.add(new T.HemisphereLight(0xffe8d6,0x897165,1.5));
 let rim=new T.DirectionalLight(0xb6dbed,1.5);rim.position.set(4,5,-5);scene.add(rim);const keyLight=new T.DirectionalLight(0xffdbab,3.2);keyLight.position.set(-4.5,8,3.5);keyLight.castShadow=true;
 keyLight.shadow.camera.near=1;keyLight.shadow.camera.far=45;keyLight.shadow.bias=-.00065;keyLight.shadow.normalBias=.015;keyLight.shadow.camera.left=keyLight.shadow.camera.bottom=-6.8;keyLight.shadow.camera.right=keyLight.shadow.camera.top=6.8;keyLight.shadow.camera.updateProjectionMatrix();scene.add(keyLight,keyLight.target);
 boardFinish(board,renderer);
 function size(){let W=Math.round(panel.clientWidth);if(!W)return;let H=Math.max(1,Math.round(panel.clientHeight));if(W===width&&H===height)return;width=W;height=H;renderer.setPixelRatio(Math.min(1.75,window.devicePixelRatio||1));renderer.setSize(W,H,false);cv.style.height=H+'px';camera.aspect=W/H;camera.updateProjectionMatrix();cameraNow()}
 function cameraNow(){if(!width)return;const {eye,target,fov}=optics(orbit.v,width,height);if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}aperture.value.set(...eye);camera.position.set(...eye);camera.lookAt(...target);camera.updateMatrixWorld()}
 function snapshot(game){let map=new Map();for(let row of game.board())for(let p of row)if(p)map.set(p.square,p.color+p.type);return map}
 function face(g,key,flip){g.userData.figure.rotation.y=heading(key[0]);g.userData.figure.rotation.x=0;g.userData.figure.rotation.z=0;for(let l of Object.values(g.userData.legs))l.rotation.x=0}
 function mk(key,sq,flip){let g=sculpture(key[0],key[1]);g.position.copy(squareToWorld(sq));g.userData.square=sq;g.userData.key=key;face(g,key,flip);army.add(g);return g}
 function rebuild(map,flip){army.clear();memo.clear();for(let [sq,key] of map)memo.set(sq,mk(key,sq,flip));renderer.shadowMap.needsUpdate=true}
 function wake(ms=1600){if(disposed)return;animUntil=Math.max(animUntil,performance.now()+ms);if(!active){active=true;when=performance.now();requestAnimationFrame(frame)}}
 function frame(now){if(disposed)return;if(document.hidden||!panel.clientWidth){active=false;return}let dt=Math.min(.065,Math.max(.001,(now-when)/1000));when=now;tweens.update(dt);board.update(dt);if(!low.matches){fx.update(dt)}try{renderer.render(scene,camera)}catch(e){console.warn('Unable to present the 3D board:',e.message);onLost();return}
 if(!presented&&!pendingTextures&&o&&memo.size===o.game.board().flat().filter(Boolean).length){presented=true;onPresented()}if(now<animUntil)requestAnimationFrame(frame);else active=false}
 function travel(g,from,to,type,capture,ghost,v){let a=squareToWorld(from),b=squareToWorld(to),d=a.distanceTo(b),ga=GAITS[type],knight=type==='n',steps=Math.max(2,Math.round(d/1.02*ga.stepsPerTile*(knight?.8:1))),duration=Math.min(1.2,Math.max(.38,steps/(ga.cadence*(knight?2.75:2.15)))),arc=knight?.85+d*.08:type==='r'?.03:.06;
 const legs=g.userData.legs,f=g.userData.figure,base=f.rotation.y;let landed=false;const hitTime=capture?.74:.975;
 g.position.copy(a);let finish=()=>{if(serial!==v)return;g.position.copy(b);face(g,g.userData.key,o.flipped);if(ghost)army.remove(ghost);renderer.shadowMap.needsUpdate=true};
 let onUpdate=t=>{if(v!==serial)return;g.position.lerpVectors(a,b,t);g.position.y=Math.sin(Math.PI*t)*arc;let stride=Math.sin(t*steps*Math.PI)*Math.sin(Math.PI*t);for(let [s,l] of Object.entries(legs))l.rotation.x=stride*(s==='L'?1:-1)*.28;f.rotation.z=type==='r'?0:stride*.029;f.rotation.y=base+Math.sin(Math.PI*t)*.08;if(capture)f.rotation.x=-Math.sin(Math.PI*Math.max(0,(t-.48)/.52))*.16;if(!landed&&t>hitTime){landed=true;let point=b.clone().setY(capture?.43:.075);if(capture){board.impact(to,0xffa93d,.80);fx.spawnFlash(point,.75,.24);fx.spawnBurst(point,0xffd178,13,{speed:1.2,life:.39})}board.land(to,0xffc873,knight?1:.63)}if(ghost&&t>.63){let q=Math.min(1,(t-.63)/.32);ghost.scale.setScalar(Math.max(.001,1-q));ghost.rotation.z=-q*.62}renderer.shadowMap.needsUpdate=true};
 tweens.to({duration,easing:knight?Ease.inOutCubic:type==='r'?Ease.inOutQuart:strideEasing(Math.min(.3,1.1/steps)),onUpdate}).then(finish);wake(duration*1000+1100)}
 function sync(next){o=next;size();if(!width)return;let map=snapshot(o.game),hist=o.game.history({verbose:true}),ply=hist.length,fen=o.game.fen(),newSession=session!==next.session;orbit.sync(next);cameraNow();if(fen!==lastFen||newSession){serial++;tweens.cancelAll();rebuild(map,o.flipped);const m=hist.at(-1);if(!newSession&&m&&m.before===lastFen&&ply===lastMoveCount+1&&!low.matches){let cap=m.flags.includes('e')?m.to[0]+m.from[1]:m.to,dead=prev.get(cap),ghost=m.captured&&dead?mk(dead,cap,o.flipped):null;travel(memo.get(m.to),m.from,m.to,m.piece,!!ghost,ghost,serial);if(m.flags.includes('k')||m.flags.includes('q')){let q=m.flags.includes('q'),r=m.to[1];travel(memo.get((q?'d':'f')+r),(q?'a':'h')+r,(q?'d':'f')+r,'r',false,null,serial)}}prev=map;session=next.session;lastFen=fen;lastMoveCount=ply}else for(let [s,g] of memo){if(!tweens.tweens.length)face(g,map.get(s),o.flipped)}
 board.clearHighlights();let last=hist.at(-1);if(last){board.setHighlight(last.from,'last');board.setHighlight(last.to,'last')}if(o.selected){board.setHighlight(o.selected,'select');for(let m of o.game.moves({square:o.selected,verbose:true}))board.setHighlight(m.to,m.captured?'capture':m.promotion?'promote':/[kq]/.test(m.flags)?'castle':'move')}
 if(o.game.inCheck()){for(let[s,key]of map)if(key===o.game.turn()+'k')board.setHighlight(s,'check')}panel.classList.add('rendered');cv.dataset.renderer='kings-gambit-webgl';wake(low.matches?50:1300)}
 bindOrbit(cv,orbit,()=>{cameraNow();wake(65)},e=>{if(!o)return;let r=cv.getBoundingClientRect(),p=new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(p,camera);let tile=ray.intersectObjects(board.tiles,false)[0],figure=ray.intersectObjects(army.children,true).find(h=>h.object.castShadow);let sq=tile?.object.userData.square,f=figure?.object;while(f&&!f.userData.square)f=f.parent;const subject=f&&(!tile||figure.distance<tile.distance)?f.userData.square:null;const sqHit=mapBoardTap(sq,subject,o.game,o.selected);if(sqHit)o.tap(sqHit)});
 cv.addEventListener('rift-photo',()=>renderer.render(scene,camera));cv.addEventListener('webglcontextlost',e=>{e.preventDefault();onLost()});
 const resize=new ResizeObserver(()=>{if(!disposed&&panel.clientWidth){size();wake(100)}});resize.observe(panel);
 const visible=()=>{if(!disposed&&!document.hidden&&panel.clientWidth)wake(200)};document.addEventListener('visibilitychange',visible);
 sync.dispose=()=>{if(disposed)return;disposed=true;resize.disconnect?.();document.removeEventListener?.('visibilitychange',visible);tweens.cancelAll();board.dispose();landGeo.dispose();landMat.dispose();terrainInk.dispose();renderer.dispose?.()};return sync
}
