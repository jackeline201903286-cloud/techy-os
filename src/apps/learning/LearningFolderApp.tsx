import { useState } from 'react';
import { activityAccess, ACTIVITY_DESCRIPTIONS, subjectById, subjectStats, nextMouseStep } from '../../core/learningPath';
import { speak } from '../../core/speech';
import { AppIcon } from '../../os/AppIcon';
import { Icon, StarIcon } from '../../os/Icon';
import { useOs, useWindow } from '../../os/osContext';
import { SubjectIcon } from '../../os/SubjectIcon';
import { appById } from '../registry';
import './learning.css';

export default function LearningFolderApp() {
  const os = useOs();
  const win = useWindow();
  const subject = subjectById(win.appId)!;
  const [showHelp, setShowHelp] = useState(false);
  const stats = subjectStats(os.profile, subject);
  const next = subject.id === 'area-computacion' ? nextMouseStep(os.profile) : undefined;
  return <div className="learning-folder app-scroll" data-subject={subject.id}>
    <header className="learning-head">
      <SubjectIcon id={subject.id} size={104}/>
      <div><span className="learning-eyebrow">EXPLORA A TU RITMO</span><h1>{subject.name}</h1><p>{subject.description}</p></div>
      <button className="btn btn-ghost btn-small" onClick={() => os.openApp('ruta')}><Icon name="back" size={20}/> Mi ruta</button>
    </header>
    <div className="learning-summary">
      <span><StarIcon size={22} filled/> {stats.stars} estrellas · {stats.completed} retos completados</span>
      <button className="btn btn-ghost btn-small" aria-expanded={showHelp} onClick={() => setShowHelp((value) => !value)}>¿Qué aprenderé?</button>
    </div>
    {showHelp && <section className="learning-concept"><p>{subject.concept}</p><button className="btn btn-sky btn-small" onClick={() => speak(subject.concept, { force: true })}><Icon name="speaker" size={20}/> Escuchar</button></section>}
    {next && <section className="learning-next"><div><strong>Tu siguiente paso: {next.title}</strong><p>{next.skill}. Completa los retos para abrir más carpetas.</p></div><button className="btn btn-leaf" onClick={() => os.openApp('maus', { tab: next.id === 'taschenlampe' ? 'primer-paso' : undefined })}>Ir al mouse <Icon name="next" size={22}/></button></section>}
    <div className="learning-cards">
      {subject.apps.map((id) => {
        const app = appById(id);
        if (!app) return null;
        const access = activityAccess(os.profile, id);
        const records = Object.values(os.profile.progress[id] ?? {});
        const count = records.filter((r) => r.stars > 0).length;
        return <button key={id} type="button" className={`learning-card${access.open ? '' : ' is-locked'}`} data-activity={id} aria-label={`${app.name}${access.open ? '' : '. Por desbloquear. ' + access.reason}`} onClick={() => os.openApp(id)}>
          <span className="learning-card-art"><AppIcon app={app} size={72}/>{!access.open && <span className="learning-lock"><Icon name="lock" size={22}/></span>}</span>
          <strong>{app.name}</strong><p>{ACTIVITY_DESCRIPTIONS[id]}</p>
          <span className={`learning-card-status${access.open ? ' is-ready' : ''}`}>{access.open ? (count > 0 ? `${count} retos completados · continuar` : 'Abrir y explorar') : access.reason}</span>
        </button>;
      })}
    </div>
    <p className="learning-footnote">Puedes repetir los retos para practicar y ganar Bytes. Las lecciones de apoyo son opcionales.</p>
  </div>;
}
