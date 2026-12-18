import {renderBoardPose,PW,PH} from './board-pose.mjs';
self.onmessage=({data:{id,key,yaw,pitch}})=>{try{const im=renderBoardPose(key,yaw,pitch);
self.postMessage({id,key,w:PW,h:PH,data:im.data},[im.data.buffer])}catch{self.postMessage({id,key,error:true})}};
