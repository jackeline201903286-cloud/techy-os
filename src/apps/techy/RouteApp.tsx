import { appById } from '../registry';
import { useOs } from '../../os/osContext';
import { AppIcon } from '../../os/AppIcon';
import { Icon } from '../../os/Icon';
import { TechyMascot } from '../../os/TechyArt';
import { SUBJECTS, MOUSE_STEPS, completed, subjectAccess, subjectStats, nextMouseStep } from '../../core/learningPath';
import '../learning/learning.css';

export default function RouteApp() {
  const os = useOs();
  const next = nextMouseStep(os.profile);
  return <div className="learning-folder app-scroll">
    <header className="learning-head"><TechyMascot size={104} mood="wink"/><div><span className="learning-eyebrow">PASO A PASO</span><h1>Mi ruta de descubrimiento</h1><p>Completa, desbloquea y vuelve a practicar.</p></div></header>
    {next ? <section className="learning-next"><div><strong>Continúa con {next.title}</strong><p>{next.skill}. Una estrella es suficiente para avanzar.</p></div><button className="btn btn-leaf" onClick={() => os.openApp('maus', { tab: next.id === 'taschenlampe' ? 'primer-paso' : undefined })}>Ir al mouse <Icon name="next" size={22}/></button></section> : <section className="learning-next"><strong>¡Completaste las bases de mouse! Explora tus carpetas o repite un reto.</strong></section>}
    <div className="learning-cards">{SUBJECTS.map((subject) => {
      const app = appById(subject.id)!;
      const access = subjectAccess(os.profile, subject);
      const stats = subjectStats(os.profile, subject);
      return <button key={subject.id} className={`learning-card${access.open ? '' : ' is-locked'}`} onClick={() => os.openApp(subject.id)} aria-label={`${subject.name}${access.open ? '' : '. Por desbloquear. ' + access.reason}`}>
        <span className="learning-card-art"><AppIcon app={app} size={76}/>{!access.open && <span className="learning-lock"><Icon name="lock" size={22}/></span>}</span>
        <strong>{subject.name}</strong><p>{subject.description}</p>
        <span className={`learning-card-status${access.open ? ' is-ready' : ''}`}>{access.open ? `${stats.completed} retos · ${stats.stars} estrellas · abrir` : access.reason}</span>
      </button>;
    })}</div>
    <h2>Mis habilidades de mouse</h2>
    <ol className="learning-route-steps">{MOUSE_STEPS.map((step, i) => <li key={step.id} className={completed(os.profile, 'maus', step.id) ? 'is-done' : ''}><strong>{i + 1}. {step.title}</strong><small>{step.skill}</small><small>{completed(os.profile, 'maus', step.id) ? 'Completado' : 'Por descubrir'}</small></li>)}</ol>
    <p className="learning-footnote">Las estrellas y los Bytes se ganan jugando. Repetir también da Bytes. Las lecciones de apoyo son opcionales.</p>
  </div>;
}
