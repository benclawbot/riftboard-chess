// One camera convention for the GPU figures, pre-rendered entry sheet and software worker.
import {rasterMini} from './portrait.mjs';
import {miniature} from './roster.mjs';
export const POSE_KEYS=Array.from('wb').flatMap(s=>Array.from('prnbqk',t=>s+t)),PW=260,PH=317;
export const quant=a=>Math.round(a/(Math.PI/24))*(Math.PI/24);
export const heading=side=>side==='w'?Math.PI-.30:.27;
export function renderBoardPose(key,yaw,pitch){return rasterMini(miniature(key[0],key[1],'near'),{modelKey:key,boardStudio:true,width:PW,height:PH,yaw:heading(key[0])-yaw,pitch,ground:.26,tall:1.79,perspective:.015})}
export function openingSeat(y,p){if(Math.abs(p-quant(54*Math.PI/180))>.001)return '';if(Math.cos(y)>.99999)return 'white';if(Math.cos(y)<-.99999)return 'black';return ''}
