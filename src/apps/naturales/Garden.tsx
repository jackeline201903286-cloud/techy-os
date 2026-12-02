import { useState } from 'react';
import { useOs } from '../../os/osContext';
import { defaultGarden, plantSeed, SEEDS, STAGES, tendGarden } from './model';
import type { GardenAction, SeedId } from './model';
import { GardenPlantArt, NatureArt } from './NatureArt';

export default function Garden() {
  const os = useOs();
  const garden = os.profile.garden ?? defaultGarden();
  const [selected, setSelected] = useState(0);
  const [message, setMessage] = useState('Elige una maceta, planta una semilla y observa sus cambios.');
  const [confirmClear, setConfirmClear] = useState(false);
  const plant = garden.pots[selected];
  function sow(seed: SeedId) {
    os.update(p=>({...p,garden:plantSeed(p.garden??defaultGarden(),selected,seed)}));
    setMessage(`Sembraste ${SEEDS.find(s=>s.id===seed)!.name.toLowerCase()}. Humedece la tierra para comenzar.`);
  }
  function care(action: GardenAction) {
    setMessage(tendGarden(garden,selected,action).message);
    os.update(p=>({...p,garden:tendGarden(p.garden??defaultGarden(),selected,action).garden}));
    setConfirmClear(false);
  }
  return <section className="nature-garden" aria-label="Mi jardín">
    <div className="nature-garden-intro"><NatureArt kind="garden" size={72} /><div><h2>Mi pequeño jardín</h2><p>Planta, cuida y compara. Tu jardín se guarda en tu perfil.</p></div></div>
    <p className="nature-note">Cada observación representa varios días. Aquí puedes explorar a tu ritmo: tus plantas no se marchitan al cerrar la aplicación.</p>
    <div className="nature-pots">{garden.pots.map((item,index)=><button type="button" key={index} className={`nature-pot ${selected===index?'selected':''}`} aria-pressed={selected===index} onClick={()=>{setSelected(index);setConfirmClear(false);}} aria-label={`Maceta ${index+1}: ${item?`${SEEDS.find(s=>s.id===item.seed)!.name}, ${STAGES[item.stage]}`:'vacía'}`}>
      <span>Maceta {index+1}</span><GardenPlantArt plant={item} /><strong>{item?SEEDS.find(s=>s.id===item.seed)!.name:'Plantar aquí'}</strong><small>{item?STAGES[item.stage]:'Una nueva oportunidad'}</small>
    </button>)}</div>
    <div className="nature-garden-controls">
      {!plant ? <><h3>¿Qué quieres sembrar en la maceta {selected+1}?</h3><div className="nature-actions">{SEEDS.map(seed=><button type="button" className="nature-choice" key={seed.id} onClick={()=>sow(seed.id)}><span className="nature-seed-dot" style={{background:seed.color}} />{seed.name}</button>)}</div></> : <>
        <h3>{SEEDS.find(s=>s.id===plant.seed)!.name} · {STAGES[plant.stage]}</h3>
        <p>Tierra {plant.moist?'húmeda':'seca'} · {plant.light?'Con luz':'Sin luz directa'} · Aire y temperatura adecuados</p>
        <div className="nature-actions"><button className="nature-choice" onClick={()=>care('water')}><NatureArt kind="water" size={38} />Regar un poco</button><button className="nature-choice" onClick={()=>care('light')}><NatureArt kind="sun" size={38} />Dar luz</button><button className="nature-choice primary" onClick={()=>care('observe')}><NatureArt kind="sprout" size={38} />Observar crecimiento</button></div>
        <button className="nature-link" onClick={()=>setConfirmClear(true)}>Volver a sembrar en esta maceta</button>
      </>}
      {confirmClear && <div className="nature-confirm" role="group" aria-label="Volver a sembrar"><p>¿Quieres dejar esta maceta vacía para plantar otra semilla?</p><button className="nature-choice" onClick={()=>setConfirmClear(false)}>Conservar mi planta</button><button className="nature-choice" onClick={()=>care('clear')}>Vaciar esta maceta</button></div>}
      <p className="nature-feedback" role="status">{message}</p>
    </div>
    <details className="nature-lesson"><summary>¿Qué estoy observando?</summary><p>La germinación comienza cuando la semilla desarrolla su primera raíz. Después aparece el brote. Las raíces toman agua del suelo y las hojas aprovechan la luz.</p><p>La necesidad de luz para germinar cambia según la especie. Nuestras semillas pueden iniciar el crecimiento sin luz directa; sus hojas sí necesitan luz para desarrollarse.</p><p>Este jardín es un modelo sencillo. No representa tiempos reales ni reemplaza los cuidados específicos de una planta real. Para ganar estrellas y Bytes, completa los retos de Ciencias naturales.</p></details>
  </section>;
}
