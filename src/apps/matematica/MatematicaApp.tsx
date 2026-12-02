import { PracticeHub, type PracticeSection } from '../techy/PracticeHub';
import { AddArt, CompareArt, CountArt, SequenceArt, SortArt, TakeArt } from './MathArt';
import { CompareActivity, NumberActivity, SortActivity } from './MathActivities';

const MATH_SECTIONS: readonly PracticeSection[] = [{
  title: 'Descubro números y cantidades',
  games: [
    { id: 'contar', title: 'Cuenta conmigo', icon: 'input-numbers', Art: CountArt, description: 'Toca los dibujos, cuenta y descubre cantidades cada vez mayores.', levelDescriptions:['Cantidades hasta 10','Cantidades hasta 12','Cantidades hasta 15','Cantidades hasta 20','Cantidades hasta 25','Cantidades hasta 30'], Game: p => <NumberActivity {...p} kind="count"/> },
    { id: 'secuencia', title: 'El número escondido', icon: 'input-numbers', Art: SequenceArt, description: 'Mira la fila y encuentra el número que falta.', levelDescriptions:['De uno en uno','Números más grandes','Saltos de dos','Saltos de cinco','Cuenta hacia atrás','Saltos que suben y bajan'], Game: p => <NumberActivity {...p} kind="sequence"/> },
    { id: 'comparar', title: '¿Más, menos o igual?', icon: 'input-numbers', Art: CompareArt, description: 'Compara dos grupos de dibujos y descubre cuántos tienen.', levelDescriptions:['Grupos hasta 8','Grupos hasta 10','Grupos hasta 12','Grupos hasta 15','Grupos hasta 20','Grupos hasta 24'], Game: CompareActivity },
    { id: 'clasificar', title: 'Figuras a su caja', icon: 'puzzle-piece', Art: SortArt, description: 'Arrastra figuras y ordénalas por su forma, color o tamaño.', levelDescriptions:['Una característica','Más figuras','Cambia de criterio','Dos características','Combinaciones de colores y formas','Forma, color y tamaño'], Game: SortActivity },
    { id: 'juntar', title: 'Vamos a juntar', icon: 'input-numbers', Art: AddArt, description: 'Une dos grupos de dibujos y cuenta cuántos hay en total.', levelDescriptions:['Sumas hasta 10','Sumas hasta 12','Sumas hasta 15','Sumas hasta 20','Sumas hasta 25','Sumas hasta 30'], Game: p => <NumberActivity {...p} kind="add"/> },
    { id: 'quitar', title: '¿Cuántos quedan?', icon: 'input-numbers', Art: TakeArt, description: 'Guardamos algunos dibujos. Cuenta los que quedan.', levelDescriptions:['Restas hasta 10','Restas hasta 12','Restas hasta 15','Restas hasta 20','Restas hasta 25','Restas hasta 30'], Game: p => <NumberActivity {...p} kind="take"/> },
  ],
}];

export default function MatematicaApp() {
  return <PracticeHub appId="matematica" title="Matemática con Techy" sections={MATH_SECTIONS}/>;
}
