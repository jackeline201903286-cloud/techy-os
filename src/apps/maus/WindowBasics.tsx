import { useState } from 'react';
import { Icon } from '../../os/Icon';
import { FoxSays } from '../../os/FoxSays';
import { FensterProfi } from './FensterProfi';
import { stopSpeaking } from '../../core/speech';
import './windowBasics.css';
export function WindowBasics({onDone}:{onDone:()=>void}) {
 const [practice,setPractice]=useState(false);
 if(practice)return <div className="window-first-play"><div className="techy-gamebar"><strong>Mi primera ventana</strong><span>Practica con los botones de colores</span></div><div className="window-first-stage"><FensterProfi tier={6} onDone={()=>{stopSpeaking();onDone();}}/></div></div>;
 return <div className="app-scroll window-first"><FoxSays title="Primero, conozcamos una ventana" text="Cada actividad vive en una ventana. Sus botones te ayudan a hacerla grande, guardarla un momento o cerrarla. Vamos a probarlos antes de la lección de mouse." foxSize={110}/>
  <div className="window-first-cards"><section><span className="window-first-symbol is-max"><Icon name="maximize" size={28}/></span><h3>Maximizar y restaurar</h3><p>Hazla grande. El mismo botón la devuelve a su tamaño anterior.</p></section>
  <section><span className="window-first-symbol is-min"><Icon name="minimize" size={28}/></span><h3>Minimizar</h3><p>La ventana se guarda en la barra de abajo. Haz clic allí para volver.</p></section>
  <section><span className="window-first-symbol is-close"><Icon name="close" size={28}/></span><h3>Cerrar</h3><p>Termina de usar esa ventana. Su icono permite abrirla otra vez.</p></section></div>
  <button className="btn btn-leaf btn-big" onClick={()=>{stopSpeaking();setPractice(true);}}>Practicar con mi ventana <Icon name="play" size={24}/></button><p>Esta primera práctica te guía. Después empezará la lección de mouse.</p>
 </div>;
}
