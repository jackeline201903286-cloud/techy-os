import type { EmojiName } from "../../core/emoji";
export interface PictureWord { word: string; emoji: EmojiName; }
export const ANLAUT: PictureWord[] = [
  { word: "mono", emoji: "monkey-face" },
  { word: "manzana", emoji: "red-apple" },
  { word: "abeja", emoji: "honeybee" },
  { word: "banana", emoji: "banana" },
  { word: "balón", emoji: "soccer-ball" },
  { word: "dinosaurio", emoji: "t-rex" },
  { word: "delfín", emoji: "dolphin" },
  { word: "pato", emoji: "duck" },
  { word: "búho", emoji: "owl" },
  { word: "unicornio", emoji: "unicorn" },
  { word: "zorro", emoji: "fox" },
  { word: "rana", emoji: "frog" },
  { word: "pez", emoji: "fish" },
  { word: "regalo", emoji: "wrapped-gift" },
  { word: "guitarra", emoji: "guitar" },
  { word: "fantasma", emoji: "ghost" },
  { word: "perro", emoji: "dog-face" },
  { word: "conejo", emoji: "rabbit-face" },
  { word: "corazón", emoji: "red-heart" },
  { word: "erizo", emoji: "hedgehog" },
  { word: "yoyo", emoji: "yo-yo" },
  { word: "gato", emoji: "cat-face" },
  { word: "corona", emoji: "crown" },
  { word: "galleta", emoji: "cookie" },
  { word: "león", emoji: "lion" },
  { word: "paleta", emoji: "lollipop" },
  { word: "ratón", emoji: "mouse-face" },
  { word: "luna", emoji: "crescent-moon" },
  { word: "concha", emoji: "spiral-shell" },
  { word: "pulpo", emoji: "octopus" },
  { word: "panda", emoji: "panda" },
  { word: "pingüino", emoji: "penguin" },
  { word: "medusa", emoji: "jellyfish" },
  { word: "cohete", emoji: "rocket" },
  { word: "robot", emoji: "robot" },
  { word: "arcoíris", emoji: "rainbow" },
  { word: "girasol", emoji: "sunflower" },
  { word: "foca", emoji: "seal" },
  { word: "tigre", emoji: "tiger-face" },
  { word: "oso", emoji: "teddy-bear" },
  { word: "tulipán", emoji: "tulip" },
  { word: "reloj", emoji: "mantelpiece-clock" },
  { word: "ballena", emoji: "spouting-whale" },
  { word: "mapache", emoji: "raccoon" },
  { word: "números", emoji: "input-numbers" },
  { word: "helado", emoji: "soft-ice-cream" },
  { word: "oso", emoji: "bear" },
  { word: "queso", emoji: "cheese-wedge" },
  { word: "bolsa", emoji: "shopping-bags" },
  { word: "tortuga", emoji: "turtle" },
  { word: "fresa", emoji: "strawberry" },
  { word: "mariposa", emoji: "butterfly" },
  { word: "mariquita", emoji: "lady-beetle" },
  { word: "uvas", emoji: "grapes" },
  { word: "sandía", emoji: "watermelon" },
  { word: "ardilla", emoji: "chipmunk" },
];
export const EASY_LETTERS = ['a','e','o','m','l','p','f','b','d','g','t','r'];
export const WORDS_SHORT: PictureWord[] = [
  { word: "GATO", emoji: "cat-face" },
  { word: "PATO", emoji: "duck" },
  { word: "OSO", emoji: "bear" },
  { word: "LUNA", emoji: "crescent-moon" },
  { word: "PEZ", emoji: "fish" },
  { word: "MONO", emoji: "monkey-face" },
  { word: "RANA", emoji: "frog" },
  { word: "UVA", emoji: "grapes" },
  { word: "PANDA", emoji: "panda" },
  { word: "ROBOT", emoji: "robot" },
];
export const WORDS_LONG: PictureWord[] = [
  { word: "PERRO", emoji: "dog-face" },
  { word: "CONEJO", emoji: "rabbit-face" },
  { word: "ABEJA", emoji: "honeybee" },
  { word: "COHETE", emoji: "rocket" },
  { word: "TIGRE", emoji: "tiger-face" },
  { word: "TORTUGA", emoji: "turtle" },
  { word: "MANZANA", emoji: "red-apple" },
  { word: "GALLETAS", emoji: "cookie" },
  { word: "BALLENA", emoji: "spouting-whale" },
  { word: "QUESO", emoji: "cheese-wedge" },
];
export const WORDS_CASED: PictureWord[] = [
  { word: "Perro", emoji: "dog-face" },
  { word: "Conejo", emoji: "rabbit-face" },
  { word: "Abeja", emoji: "honeybee" },
  { word: "Cohete", emoji: "rocket" },
  { word: "Tigre", emoji: "tiger-face" },
  { word: "Tortuga", emoji: "turtle" },
  { word: "Manzana", emoji: "red-apple" },
  { word: "Galletas", emoji: "cookie" },
  { word: "Ballena", emoji: "spouting-whale" },
  { word: "Queso", emoji: "cheese-wedge" },
];
export const DRILLS: Record<1 | 2 | 3 | 4 | 5 | 6, string[]> = {1:['fff jjj','fjf jfj','ff jj fj'],2:['asdf jklñ','fdsa ñlkj','aa ss dd ff'],3:['ala','sal','falda','sala'],4:['qwer uiop','erre torre','te quiero','pato quieto','una pera'],5:['zxcv bnm','niño y niña','casa nueva','mi vecino','una cometa'],6:['La niña lee.','Mi año empieza.','¡Hola, Techy!','¿Dónde está?','El pingüino salta.']};
export const SHIFT_PHRASES = ['Hola Techy','Mi nombre','Un gato'];
export const SPECIAL_PHRASES = ['Hola!','Mi gato.','techy@ejemplo.com','1 + 2 = 3'];
export const RACE_TEXTS = ['Mi gato juega.','Hola Techy.','La luna brilla.'];
export const FLINN_SPEED = 60;

export const WORDS_ACCENTED:PictureWord[]=[{word:'niño',emoji:'boy'},{word:'león',emoji:'lion'},{word:'ratón',emoji:'mouse-face'},{word:'balón',emoji:'soccer-ball'},{word:'delfín',emoji:'dolphin'},{word:'búho',emoji:'owl'}];
export const WORDS_ADVANCED:PictureWord[]=[{word:'Pingüino',emoji:'penguin'},{word:'Arcoíris',emoji:'rainbow'},{word:'Mariposa',emoji:'butterfly'},{word:'Dinosaurio',emoji:'t-rex'},{word:'Corazón',emoji:'red-heart'},{word:'Tortuga',emoji:'turtle'}];
export const PICTURE_PHRASES:PictureWord[]=[{word:'El niño lee.',emoji:'boy'},{word:'¡Hola, conejo!',emoji:'rabbit-face'},{word:'¿Dónde está el gato?',emoji:'cat-face'},{word:'El pingüino camina.',emoji:'penguin'},{word:'Mi balón es azul.',emoji:'soccer-ball'},{word:'La luna brilla.',emoji:'crescent-moon'}];
export const ACCENT_PHRASES=['La niña juega.','El árbol crece.','El pingüino nada.','Iñaki escucha música.'];
export const QUESTION_PHRASES=['¿Cómo estás, Techy?','¡Qué bonito jardín!','¿Quién trae el balón?','¡Vamos a programar!'];
export const ADVANCED_RACE_TEXTS=['La niña creó un jardín y dibujó un árbol.','¿Dónde está el pingüino? ¡Está junto al mar!','Iñaki guardó su dibujo y compartió una canción.'];
