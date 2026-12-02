import { PracticeHub, type PracticeSection } from '../techy/PracticeHub';
import { LetterPairs, WordChoices, BuildWords, ReadStory } from './LanguageActivities';
import { LetterArt, BookArt, WordPicture, StoryCardArt } from './LanguageArt';
import StoryMaker from './StoryMaker';
import { SHORT_READINGS } from './model';
import { READING_LEVEL_NAMES } from './readingLevels';

const SECTIONS:PracticeSection[]=[{title:'Descubro letras y palabras',games:[
 {id:'parejas-letras',title:'Mayúsculas y minúsculas',icon:'input-latin-uppercase',Art:LetterArt,description:'Encuentra la pareja de cada letra, también Ñ y ñ.',Game:LetterPairs},
 {id:'primera-letra',title:'La primera letra',icon:'input-latin-uppercase',Art:p=><WordPicture {...p} id="cat"/>,description:'Mira el dibujo, escucha su nombre y encuentra la letra indicada.',Game:p=><WordChoices {...p} kind="initial"/>},
 {id:'identifica-palabras',title:'¿Qué palabra es?',icon:'memo',Art:BookArt,description:'Elige la palabra que nombra el dibujo.',Game:p=><WordChoices {...p} kind="word"/>},
 {id:'construye-palabras',title:'Palabras de piezas',icon:'books',Art:LetterArt,description:'Arrastra letras: comienza con palabras cortas y avanza a palabras con tildes y más letras.',Game:BuildWords},
 {id:'cuento-semilla',title:'Un cuento con Luna',icon:'open-book',Art:BookArt,description:'Lee o escucha un pequeño cuento y recuerda lo que pasó.',Game:ReadStory,levelDescriptions:READING_LEVEL_NAMES},
]},{title:'Más lecturas cortas',games:SHORT_READINGS.slice(1).map(story=>({
 id:story.id,title:story.title,icon:'open-book',Art:BookArt,
 description:`${story.level}. Tres páginas breves y dos preguntas para recordar la historia.`,
 Game:props=><ReadStory {...props} storyId={story.id}/>,levelDescriptions:READING_LEVEL_NAMES,
}))},{title:'Creo y cuento',games:[
 {id:'crea-historia',title:'Crea una historia',icon:'memo',Art:p=><StoryCardArt {...p} id="draw"/>,description:'Elige personajes y lugares. Arrastra tarjetas a las viñetas y guarda tu cuento.',Game:StoryMaker,free:true},
]}];
export default function LenguajeApp(){return <PracticeHub appId="lenguaje" title="Español: letras e historias" sections={SECTIONS}/>;}
