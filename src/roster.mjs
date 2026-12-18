import {orderHD} from './order-hd.mjs';import {voxelHD} from './voxel-hd.mjs';
export const NAMES={w:{p:'Ivory Vanguard',r:'Nightwatch Bastion',n:'Scout Walker',b:'Exiled Sage',q:'Dawn Envoy',k:'Eclipse Lord'},b:{p:'Moss Stalker',r:'Azure Keep',n:'Saddled Pig',b:'Village Scribe',q:'Copper Explorer',k:'Diamond Builder'}};
export const ROLE={p:'Pawn',r:'Rook',n:'Knight',b:'Bishop',q:'Queen',k:'King'};
export function miniature(side,type,quality='board'){return side==='w'?orderHD(type,quality):voxelHD(type,quality)}

