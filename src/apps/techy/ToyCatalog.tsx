import type { PracticeSection } from './PracticeHub';
import { FaceMaker, VendingMachine } from './ToyGames';
import { FacePicture, ProductArt } from './ToyArt';
import { FACE_TARGETS } from './toys';

export const TOY_GAMES:PracticeSection[]=[{title:'Armo, cuento y descubro',games:[
 {id:'caritas-divertidas',title:'Caritas divertidas',icon:'puzzle-piece',Art:p=><FacePicture {...p} parts={FACE_TARGETS[3]}/>,description:'Arrastra ojos, narices y accesorios para armar una carita como el modelo.',Game:FaceMaker,levelDescriptions:['Tres piezas grandes.','Una expresión diferente.','Gafas y sombrero.','Una carita con zapatos.','Añade brazos y botas.','Combina seis piezas nuevas.']},
 {id:'maquina-pedidos',title:'La máquina de pedidos',icon:'shopping-bags',Art:p=><ProductArt {...p} id="juice"/>,description:'Elige el producto, arrastra fichas y completa pedidos en una máquina de práctica.',Game:VendingMachine,levelDescriptions:['Fichas de uno y tres productos.','Pedidos hasta seis fichas.','Combina fichas de uno, dos y cinco.','Cuenta cantidades hasta diez.','Usa también fichas de diez.','Escribe el código y paga el pedido.']},
]}];
