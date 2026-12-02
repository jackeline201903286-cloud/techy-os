import type { PracticeSection } from './PracticeHub';
import { ClickGame, HoldGame, ScrollGame, SortGame } from './MouseGames';
import { KeyPractice, FallingWords } from './KeyboardGames';
import { PAGE_DRAG_PRACTICE } from './PageDragCatalog';
export const MOUSE_PRACTICE:PracticeSection[]=[{title:'Mis botones del mouse',games:[
 {id:'practica-izquierdo',title:'Regalos de un clic',icon:'wrapped-gift',description:'Haz clic izquierdo en cada regalo.',Game:p=><ClickGame {...p} mode="izquierdo"/>},
 {id:'practica-doble',title:'Doble clic',unlocks:'doubleClick',icon:'star',description:'Haz dos clics rápidos.',Game:p=><ClickGame {...p} mode="doble"/>},
 {id:'practica-derecho',title:'El botón derecho',unlocks:'rightClick',icon:'computer-mouse',description:'Abre regalos con clic derecho.',Game:p=><ClickGame {...p} mode="derecho"/>},
 {id:'practica-mixto',title:'¿Qué clic toca?',icon:'light-bulb',description:'Escucha y usa el clic indicado.',Game:p=><ClickGame {...p} mode="mixto"/>},
]},{title:'Mover, mantener y soltar',games:[
 {id:'practica-mantener',title:'Corazones',icon:'red-heart',description:'Mantén presionado y suelta al llenar.',Game:HoldGame},
 {id:'practica-arrastrar',title:'Cada cosa en su lugar',unlocks:'moveWindows',icon:'red-apple',description:'Arrastra los objetos y suéltalos en su caja.',Game:SortGame},
 {id:'practica-scroll',title:'Busca el tesoro',icon:'magnifying-glass-tilted-left',description:'Usa la rueda para buscar objetos.',Game:ScrollGame},
]}, ...PAGE_DRAG_PRACTICE];
export const KEYBOARD_PRACTICE:PracticeSection[]=[{title:'Mis primeras teclas',games:[
 {id:'practica-letras',title:'Encuentra la tecla',icon:'input-latin-uppercase',description:'Encuentra las letras y números del teclado.',Game:p=><KeyPractice {...p} mode="letras"/>},
 {id:'practica-imagen',title:'¿Con qué letra empieza?',icon:'cat-face',description:'Presiona la primera letra del dibujo.',Game:p=><KeyPractice {...p} mode="imagen"/>},
 {id:'practica-especiales',title:'Teclas especiales',icon:'keyboard',description:'Practica espacio, Enter, borrar y flechas.',Game:p=><KeyPractice {...p} mode="especiales"/>},
 {id:'practica-palabras',title:'Escribe la imagen',icon:'memo',description:'Escribe palabras cortas, letra por letra.',Game:p=><KeyPractice {...p} mode="palabras"/>},
 {id:'practica-lluvia',title:'Palabras que caen',icon:'glowing-star',description:'Escribe las palabras antes de que lleguen abajo.',Game:FallingWords},
]}];
