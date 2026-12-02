import type { Tier } from '../shared/levelTypes';
export const PUZZLE_GRIDS: Record<Tier,{cols:number;rows:number;scene:number;name:string}> = {
  1:{cols:2,rows:2,scene:0,name:'La casita del jardín'},2:{cols:3,rows:2,scene:1,name:'Viaje a las estrellas'},
  3:{cols:3,rows:3,scene:2,name:'El tren de colores'},4:{cols:4,rows:3,scene:3,name:'Amigos del mar'},
  5:{cols:4,rows:4,scene:4,name:'El bosque del arcoíris'},6:{cols:5,rows:4,scene:5,name:'Techy y sus amigos'},
};
export type FaceSlot='eyes'|'nose'|'mouth'|'hat'|'feet'|'arms';
export const FACE_PARTS: Record<FaceSlot,readonly string[]>={eyes:['ojos-redondos','ojos-felices','gafas'],nose:['nariz-redonda','nariz-triangular'],mouth:['sonrisa','sorpresa'],hat:['sombrero','gorra'],feet:['zapatos','botas'],arms:['brazos','guantes']};
export const FACE_LABELS:Record<FaceSlot,string>={eyes:'ojos',nose:'nariz',mouth:'boca',hat:'sombrero',feet:'zapatos',arms:'brazos'};
export const FACE_POS:Record<FaceSlot,{x:number;y:number;w:number;h:number}>={eyes:{x:94,y:80,w:112,h:64},nose:{x:124,y:126,w:52,h:48},mouth:{x:111,y:171,w:78,h:44},hat:{x:92,y:6,w:116,h:75},feet:{x:80,y:222,w:140,h:72},arms:{x:1,y:143,w:298,h:90}};
export const FACE_TARGETS: Record<Tier,Partial<Record<FaceSlot,string>>>={
  1:{eyes:'ojos-redondos',nose:'nariz-redonda',mouth:'sonrisa'},
  2:{eyes:'ojos-felices',nose:'nariz-triangular',mouth:'sorpresa'},
  3:{eyes:'gafas',nose:'nariz-redonda',mouth:'sonrisa',hat:'sombrero'},
  4:{eyes:'ojos-felices',nose:'nariz-triangular',mouth:'sonrisa',hat:'gorra',feet:'zapatos'},
  5:{eyes:'gafas',nose:'nariz-redonda',mouth:'sorpresa',hat:'sombrero',feet:'botas',arms:'brazos'},
  6:{eyes:'ojos-redondos',nose:'nariz-triangular',mouth:'sonrisa',hat:'gorra',feet:'zapatos',arms:'guantes'},
};
export function faceSlotFor(id:string):FaceSlot|undefined{return(Object.keys(FACE_PARTS)as FaceSlot[]).find(slot=>FACE_PARTS[slot].includes(id));}
export const PRODUCTS=[
 {id:'apple',name:'Manzana',code:'A1'}, {id:'water',name:'Agua',code:'A2'}, {id:'pencil',name:'Lápiz',code:'A3'},
 {id:'ball',name:'Pelota',code:'B1'}, {id:'book',name:'Libro',code:'B2'}, {id:'juice',name:'Jugo',code:'B3'},
]as const;
export type ProductId=typeof PRODUCTS[number]['id'];
export interface VendingOrder { product:ProductId; price:number; code:string }
export function vendingOrders(tier:Tier):VendingOrder[]{
 const prices:Record<Tier,number[]>={1:[1,2,3],2:[3,4,5,6],3:[4,7,5,8],4:[6,9,10,8],5:[11,7,13,9,12],6:[14,11,16,13,17,19]};
 return prices[tier].map((price,i)=>{const p=PRODUCTS[(i+tier-1)%PRODUCTS.length];return{product:p.id,price,code:p.code};});
}
export function vendingCheck(order:VendingOrder,selected:ProductId|null,credit:number,code:string,tier:Tier):'product'|'credit'|'code'|'ok'{
 if(selected!==order.product)return'product';
 if(tier===6&&code.trim().toUpperCase()!==order.code)return'code';
 return credit===order.price?'ok':'credit';
}
