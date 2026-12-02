import { useContext, useEffect, useRef, useState } from 'react';
import type { EmojiName } from '../../core/emoji';
import {
  PETS, FEATURED_PETS, ACCESSORIES, ROOM_STICKERS, ROOM_COLOR_ITEMS, canUseRoomColor,
  defaultRoom, canUsePet, isFeaturedPet, petArtKind, needsForPet, careForPet, tickRoomCare, choosePet, renamePet,
  type BoardPiece, type PetRoom, type PetKind,
} from '../../core/pets';
import { CARE_ANIMATION_MS, CARE_TICK_MS, careSuggestion, type CareAction } from '../../core/pet-care';
import { PET_FOODS, feedPet, foodCount, type PetFoodId } from '../../core/food';
import { newId } from '../../core/storage';
import { speak } from '../../core/speech';
import { sfx } from '../../core/sound';
import { Emoji } from '../../os/Emoji';
import { WindowContext, useOs } from '../../os/osContext';
import { AccessoryArt, CareIcon, PetArt, RoomIcon } from './PetArt';
import { FoodArt } from './FoodArt';
import { playPetSound, stopPetSound } from './pet-sounds';
import './techy.css';
import './room030.css';

type Choice = { text: string; emoji?: EmojiName };
const CARE_BUTTONS = [
  { action: 'eat', label: 'Dar comida', caption: 'De mi despensa' },
  { action: 'play', label: 'Jugar', caption: 'Un rato de juego' },
  { action: 'bath', label: 'Bañar', caption: 'Burbujas suaves' },
  { action: 'rest', label: 'Descansar', caption: 'Una pequeña siesta' },
] as const;
const METERS = [
  { key: 'food', label: 'Comida', action: 'eat' },
  { key: 'clean', label: 'Limpieza', action: 'bath' },
  { key: 'energy', label: 'Energía', action: 'rest' },
  { key: 'joy', label: 'Alegría', action: 'play' },
] as const;
const STICKER_NAMES: Partial<Record<EmojiName, string>> = {
  star: 'Estrella', 'red-heart': 'Corazón', rainbow: 'Arcoíris', butterfly: 'Mariposa', sunflower: 'Girasol',
  rocket: 'Cohete', 'soccer-ball': 'Balón', 'glowing-star': 'Estrella brillante', 'teddy-bear': 'Osito',
  'gem-stone': 'Gema', 'musical-notes': 'Notas musicales', 't-rex': 'Dinosaurio', 'cat-face': 'Gatito',
  'dog-face': 'Perrito', crown: 'Corona', 'ringed-planet': 'Planeta', strawberry: 'Fresa',
};
const withinBoard = (value: number) => Math.max(.05, Math.min(.95, value));
const COMPANION_LABELS: Record<PetKind, {species:string; sound:string; greeting:string; playing:string}> = {
  cat: {species:'gatito', sound:'Oír un miau', greeting:'¡Miau! Tu gatito saluda.', playing:'salta y mueve la cola'},
  dog: {species:'perrito', sound:'Oír un guau', greeting:'¡Guau! Tu perrito saluda.', playing:'salta y mueve la cola'},
  capybara: {species:'capibara', sound:'Oír a la capibara', greeting:'Tu capibara responde con un sonido suave.', playing:'da un saltito y se acerca a jugar'},
  snake: {species:'serpiente', sound:'Oír un siseo', greeting:'Tu serpiente responde con un suave siseo.', playing:'se balancea y mueve la punta de la cola'},
  rooster: {species:'gallo', sound:'Oír al gallo', greeting:'¡Quiquiriquí! Tu gallo saluda.', playing:'da saltitos y agita sus plumas'},
};

export default function RoomApp() {
  const os = useOs();
  const windowInfo = useContext(WindowContext);
  const updateProfile = os.update;
  const room = os.profile.petRoom ?? defaultRoom();
  const [tab, setTab] = useState<'pet' | 'board'>('pet');
  const [choice, setChoice] = useState<Choice>({ text: 'A' });
  const [selected, setSelected] = useState('');
  const [word, setWord] = useState('');
  const [message, setMessage] = useState('');
  const [action, setAction] = useState<CareAction | null>(null);
  const [look, setLook] = useState({x: 0, y: 0});
  const [scene, setScene] = useState<'garden' | 'kitchen' | 'bath' | 'bedroom'>('garden');
  const [visible, setVisible] = useState(() => !document.hidden);
  const [browserFocused, setBrowserFocused] = useState(() => document.hasFocus());
  const busy = useRef(false);
  const actionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = tab === 'pet' && (windowInfo?.focused ?? true) && visible && browserFocused;
  const pet = PETS.find(p => p.id === room.pet) ?? PETS[0];
  const needs = needsForPet(room);
  const previousPets = PETS.filter(p => !isFeaturedPet(p.id) && canUsePet(p.id, os.profile.owned));
  const accessories = ACCESSORIES.filter(a => os.profile.owned.includes(a.id));
  const equipment = Object.fromEntries((['head','body','toy'] as const).flatMap(slot => {
    const found = accessories.find(a => a.id === room.equipped[slot] && a.slot === slot);
    return found ? [[slot,found.id]] : [];
  }));
  const firstFood = PET_FOODS.find(item => foodCount(os.profile.petPantry, item.id) > 0);
  const petKind = petArtKind(room.pet) ?? 'cat';
  const companion = COMPANION_LABELS[petKind];
  const legacy: EmojiName[] = os.profile.files.flatMap(f => f.content?.type === 'sticker' ? [f.content.emoji] : []);
  const stickers = [...new Set([...ROOM_STICKERS, ...legacy])];
  const update = (fn: (r: PetRoom) => PetRoom) => updateProfile(p => ({ ...p, petRoom: fn(p.petRoom ?? defaultRoom()) }));

  useEffect(() => {
    const syncVisibility = () => setVisible(!document.hidden);
    const focus = () => setBrowserFocused(true);
    const blur = () => setBrowserFocused(false);
    document.addEventListener('visibilitychange', syncVisibility);
    window.addEventListener('focus', focus);
    window.addEventListener('blur', blur);
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility);
      window.removeEventListener('focus', focus);
      window.removeEventListener('blur', blur);
    };
  }, []);

  // Count only full minutes spent caring for the visible, focused companion.
  // There is deliberately no saved clock or deduction when returning to the app.
  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => {
      if (document.hidden || busy.current) return;
      updateProfile(p => ({ ...p, petRoom: tickRoomCare(p.petRoom ?? defaultRoom()) }));
    }, CARE_TICK_MS);
    return () => clearInterval(interval);
  }, [active, room.pet, updateProfile]);

  useEffect(() => () => {
    if (actionTimer.current !== null) clearTimeout(actionTimer.current);
    actionTimer.current = null;
    busy.current = false;
    stopPetSound();
  }, []);

  useEffect(() => {
    if (!active || !os.profile.settings.sound || os.profile.settings.volume <= 0) stopPetSound();
  }, [active, os.profile.settings.sound, os.profile.settings.volume]);

  const stopCare = () => {
    if (actionTimer.current !== null) clearTimeout(actionTimer.current);
    actionTimer.current = null;
    busy.current = false;
    setAction(null);
    setMessage('');
    setLook({x: 0, y: 0});
    stopPetSound();
  };
  const selectTab = (nextTab: 'pet' | 'board') => {
    if (nextTab === tab) return;
    stopCare();
    setTab(nextTab);
  };

  const care = (nextAction: CareAction, foodId?: PetFoodId) => {
    if (busy.current || !active) return;
    let foodName = '';
    if (nextAction === 'eat') {
      const id = foodId ?? firstFood?.id;
      if (!id) {
        setMessage('Tu despensa está vacía. Compra comida con tus Bytes en la tienda.');
        os.openApp('laden', {tab: 'comida'});
        return;
      }
      const preview = feedPet(os.profile, id);
      if (!preview.ok) {
        setMessage(preview.reason === 'full' ? `${room.name || pet.name} ya comió suficiente. Guardemos la comida para después.` : 'No queda esa comida. Puedes comprar otra ración en la tienda.');
        return;
      }
      foodName = preview.food.name;
      updateProfile(profile => {
        const result = feedPet(profile,id);
        return result.ok ? result.profile : profile;
      });
    } else update(r => careForPet(r, nextAction));
    busy.current = true;
    setAction(nextAction);
    setScene(nextAction === 'eat' ? 'kitchen' : nextAction === 'bath' ? 'bath' : nextAction === 'rest' ? 'bedroom' : 'garden');
    setLook({x: 0, y: 0});
    const name = room.name || pet.name;
    const responses: Record<CareAction,string> = {
      eat: `${name} disfruta ${foodName.toLocaleLowerCase('es')}. Usaste una ración de tu despensa.`,
      play: `${name} ${companion.playing}. ¡Hora de jugar!`,
      bath: `${name} se sacude entre burbujas. ¡Qué limpio quedó!`,
      rest: `${name} cierra los ojitos y recupera energía.`,
      pet: `${name} cierra los ojitos de alegría y se acerca a tu mano.`,
    };
    setMessage(responses[nextAction]);
    playPetSound(petKind,nextAction,os.profile.settings);
    actionTimer.current = setTimeout(() => {
      actionTimer.current = null;
      busy.current = false;
      setAction(null);
    }, nextAction === 'pet' ? 1100 : CARE_ANIMATION_MS);
  };

  const selectPet = (id: string) => {
    if (!canUsePet(id, os.profile.owned)) { os.openApp('laden', { tab: 'mascota' }); return; }
    if (id === room.pet) return;
    stopCare();
    update(r => choosePet(r, id, os.profile.owned));
    sfx.tap();
  };
  const place = (x: number, y: number) => {
    if (room.board.length >= 40) { os.toast({ title: 'Tu pizarrón está lleno', text: 'Quita una pieza para colocar otra.' }); return; }
    const piece: BoardPiece = { id: newId(), ...choice, x: withinBoard(x), y: withinBoard(y) };
    update(r => r.board.length >= 40 ? r : { ...r, board: [...r.board, piece] });
    setSelected(piece.id);
    sfx.tap();
  };
  const move = (id: string, dx: number, dy: number) => update(r => ({
    ...r, board: r.board.map(p => p.id === id ? { ...p, x: withinBoard(p.x + dx), y: withinBoard(p.y + dy) } : p),
  }));

  return <div className="techy-page app-scroll room030">
    <div className="techy-gamebar">
      <div><span className="room-eyebrow">UN LUGAR PARA CREAR Y CUIDAR</span><h2>Mi rincón</h2></div>
      <button className="btn btn-sky" onClick={() => os.openApp('laden')}><RoomIcon kind="shop" /> Tienda</button>
    </div>
    <div className="techy-tools room-tabs">
      <button className={`btn ${tab === 'pet' ? 'btn-sky' : 'btn-ghost'}`} aria-pressed={tab === 'pet'} onClick={() => selectTab('pet')}><RoomIcon kind="pet" /> Mi mascota</button>
      <button className={`btn ${tab === 'board' ? 'btn-sky' : 'btn-ghost'}`} aria-pressed={tab === 'board'} onClick={() => selectTab('board')}><RoomIcon kind="board" /> Mi pizarrón</button>
      {tab === 'pet' ? <button className="btn btn-ghost" onClick={() => {
        playPetSound(petKind,'play',os.profile.settings);
        setMessage(os.profile.settings.sound && os.profile.settings.volume > 0 ? companion.greeting : 'El sonido está apagado. Puedes activarlo en la barra de abajo.');
      }}><RoomIcon kind="sound" /> {companion.sound}</button> : <button className="btn btn-ghost" onClick={() => speak('Elige una letra o un dibujo. Haz clic en el pizarrón para colocarlo. Puedes arrastrar las piezas o moverlas con los botones de flechas.', {force:true})}><RoomIcon kind="sound" /> Escuchar</button>}
    </div>
    <div className="room-colors"><strong>Color de mi rincón:</strong>{ROOM_COLOR_ITEMS.map(item => {
      const owned = canUseRoomColor(item.color,os.profile.owned);
      return <button key={item.id} className={`room-color-choice${owned ? '' : ' is-locked'}`} aria-label={owned ? `Usar ${item.name}` : `Comprar ${item.name}: ${item.price} Bytes`} aria-pressed={room.color === item.color} onClick={() => {
        if (!owned) { os.openApp('laden',{tab:'color'}); return; }
        updateProfile(profile => canUseRoomColor(item.color,profile.owned) ? {...profile,petRoom:{...(profile.petRoom ?? defaultRoom()),color:item.color}} : profile);
      }}><span className="room-color-dot" style={{background:item.color}} /><small>{owned ? item.name : `${item.price} Bytes`}</small></button>;
    })}</div>

    {tab === 'pet' ? <>
      <div className="pet-care-layout">
        <section className="pet-care-stage" aria-label="Cuidados de mi mascota" style={{ background: room.color }}>
          <div className="pet-care-heading"><h3>{room.name || pet.name}</h3><span>Tu compañero</span></div>
          <div className="pet-needs">{METERS.map(({ key, label, action: iconAction }) => <div className={`pet-need pet-need-${key}`} key={key}>
            <div><CareIcon action={iconAction} size={22} /><span>{label}</span><small>{needs[key]}%</small></div>
            <div className="pet-need-track" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={needs[key]}><span style={{ width: `${needs[key]}%` }} /></div>
          </div>)}</div>
          <div className={`pet-care-scene pet-scene-${scene}`}>
            <span className="pet-scene-label">{({garden:'Jardín',kitchen:'Comedor',bath:'Baño',bedroom:'Descanso'})[scene]}</span>
            {scene === 'bedroom' && <div className="pet-room-pillow" aria-hidden="true" />}
            {scene === 'bath' && <div className="pet-room-tub" aria-hidden="true" />}
            <div className="pet-room-cloud cloud-one" aria-hidden="true" /><div className="pet-room-cloud cloud-two" aria-hidden="true" />
            <button className={`pet-avatar-wrap${action ? ' is-reacting' : ''}`} onClick={() => care('pet')} aria-disabled={!!action} aria-label={`Acariciar a ${room.name || pet.name}`} onPointerMove={e => {
              if (!active || action) return;
              const rect = e.currentTarget.getBoundingClientRect();
              if (rect.width > 0 && rect.height > 0) setLook({x: ((e.clientX-rect.left)/rect.width-.5)*8,y: ((e.clientY-rect.top)/rect.height-.5)*6});
            }} onPointerLeave={() => setLook({x:0,y:0})}>
              {isFeaturedPet(room.pet) ? <PetArt kind={petKind} action={action} animated={active} size={262} equipped={equipment} look={look} /> : <div className={`pet-legacy-art${action && active ? ' pet-legacy-responding' : ''}`}><Emoji name={pet.emoji} size={190} />{action && <CareIcon action={action} size={48} />}{(['head','body','toy'] as const).map(slot => equipment[slot] ? <span key={slot} className={`pet-care-accessory ${slot}`}><AccessoryArt id={equipment[slot]} size={slot === 'body' ? 46 : 62} /></span> : null)}</div>}
            </button>
            <span className="pet-touch-hint">Haz clic en tu mascota para acariciarla</span>
          </div>
          <div className="pet-care-actions">{CARE_BUTTONS.map(({ action: nextAction, label, caption }) => <button key={nextAction} className={`pet-action pet-action-${nextAction}${action === nextAction ? ' is-caring' : ''}`} onClick={() => care(nextAction)} disabled={!!action} aria-label={label}>
            <CareIcon action={nextAction} size={37} /><strong>{label}</strong><small>{caption}</small>
          </button>)}</div>
          <p className="pet-care-message" role="status" aria-live="polite" aria-atomic="true">{message || careSuggestion(needs)}</p>
          <div className="pet-care-footer"><span>{room.care} cuidados compartidos</span><span>Guardado automáticamente</span></div>
        </section>

        <section className="room-controls pet-care-controls">
          <label><strong>Nombre de mi mascota</strong><input className="techy-input" maxLength={16} value={room.name} onChange={e => update(r => renamePet(r, e.target.value))} onBlur={() => { if (!room.name.trim()) update(r => renamePet(r, pet.name)); }} /></label>
          <h3>Mis compañeros</h3>
          <div className="pet-companions">{FEATURED_PETS.map(item => {
            const owned = canUsePet(item.id, os.profile.owned);
            const kind = petArtKind(item.id)!;
            const species = COMPANION_LABELS[kind].species;
            return <button key={item.id} className={`pet-companion${item.id === room.pet ? ' active' : ''}`} aria-pressed={item.id === room.pet} onClick={() => selectPet(item.id)} aria-label={owned ? `Elegir ${species}` : `Ver ${species} en la tienda: ${item.price} Bytes`}>
              <PetArt kind={kind} size={92} animated={false} />
              <strong>{room.pet === item.id ? room.name || item.name : room.petNames?.[item.id] || item.name}</strong>
              <small>{item.id === room.pet ? 'Mi compañero actual' : owned ? 'Elegir compañero' : `${item.price} Bytes · Ver en tienda`}</small>
            </button>;
          })}</div>
          {previousPets.length > 0 && <details className="pet-previous"><summary>Mis mascotas anteriores ({previousPets.length})</summary><p>Tus compañeros anteriores siguen aquí.</p><div className="room-items">{previousPets.map(item => <button key={item.id} aria-pressed={item.id === room.pet} className={`room-item${item.id === room.pet ? ' active' : ''}`} onClick={() => selectPet(item.id)}><Emoji name={item.emoji} size={52} /><small>{room.petNames?.[item.id] || item.name}</small></button>)}</div></details>}
          <div className="pet-pantry-heading"><h3>Mi despensa</h3><button className="btn btn-ghost" onClick={() => os.openApp('laden',{tab:'comida'})}><RoomIcon kind="shop" size={20} /> Comprar</button></div>
          <p className="pet-pantry-help">Cada merienda usa una ración. La comida se compra con Bytes. Son raciones imaginarias para las mascotas del juego.</p>
          <div className="pet-pantry">{PET_FOODS.map(food => {
            const count = foodCount(os.profile.petPantry,food.id);
            return <button key={food.id} className={`pet-food-choice${count ? '' : ' is-empty'}`} disabled={!!action} aria-label={count ? `Dar ${food.name}, ${count} raciones` : `Comprar ${food.name}: ${food.price} Bytes`} onClick={() => count ? care('eat',food.id) : os.openApp('laden',{tab:'comida'})}>
              <FoodArt id={food.id} size={46} /><strong>{food.name}</strong><span>{count ? `${count} ${count === 1 ? 'ración' : 'raciones'}` : `${food.price} Bytes · Comprar`}</span>
            </button>;
          })}</div>
          <h3>Mis accesorios</h3>
          {accessories.length === 0 ? <div className="pet-accessory-empty"><AccessoryArt id="acc-corona" size={44} /><p>Usa tus Bytes para elegir coronas, collares y juguetes para tus compañeros.</p></div> : <>
            <p className="pet-accessory-help">Elige un accesorio: aparecerá puesto en tu mascota. Vuelve a tocarlo para quitarlo.</p>
            <div className="room-items pet-accessories">{accessories.map(accessory => <button key={accessory.id} className={`room-item${accessory.slot && room.equipped[accessory.slot] === accessory.id ? ' active' : ''}`} aria-pressed={!!accessory.slot && room.equipped[accessory.slot] === accessory.id} onClick={() => {
              const slot = accessory.slot;
              if (!slot) return;
              update(r => {
                const equipped = { ...r.equipped };
                if (equipped[slot] === accessory.id) delete equipped[slot]; else equipped[slot] = accessory.id;
                return { ...r, equipped };
              });
              setMessage(room.equipped[slot] === accessory.id ? `Guardaste ${accessory.name.toLocaleLowerCase('es')}.` : `${room.name || pet.name} luce ${accessory.name.toLocaleLowerCase('es')}.`);
              sfx.tap();
            }}><AccessoryArt id={accessory.id} size={48} /><small>{accessory.name}</small></button>)}</div>
          </>}
          <button className="btn btn-sky" onClick={() => os.openApp('laden', { tab: 'accesorio' })}><RoomIcon kind="shop" /> Ver mascotas y accesorios</button>
          <div className="pet-care-note"><strong>¿Qué significa cuidar?</strong><p>Observa sus barras y elige cómo ayudarlo. Compra comida con Bytes; jugar, acariciar, bañarse y descansar son gratis.</p><small>Sus cuidados cambian despacito mientras están juntos. Al cerrar, se queda como lo dejaste. Cada compañero tiene efectos de sonido sintéticos suaves.</small></div>
        </section>
      </div>
    </> : <>
      <p>Elige una letra, palabra o dibujo. Colócalo con un clic. Puedes arrastrarlo o usar las flechas para moverlo.</p>
      <div className="room-layout board-layout">
        <section>
          <div className="room-board" style={{ background: room.color }} onClick={e => {
            if (e.target !== e.currentTarget) return;
            const rect = e.currentTarget.getBoundingClientRect();
            place((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
          }} onDragOver={e => e.preventDefault()} onDrop={e => {
            e.preventDefault();
            const id = e.dataTransfer.getData('text/plain');
            if (!room.board.some(p => p.id === id)) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = withinBoard((e.clientX - rect.left) / rect.width), y = withinBoard((e.clientY - rect.top) / rect.height);
            update(r => ({ ...r, board: r.board.map(p => p.id === id ? { ...p, x, y } : p) }));
          }} aria-label="Pizarrón personal">{room.board.map(piece => <button draggable key={piece.id} className={`board-piece${selected === piece.id ? ' selected' : ''}`} style={{ left: `${piece.x * 100}%`, top: `${piece.y * 100}%` }} onDragStart={e => { e.dataTransfer.setData('text/plain', piece.id); setSelected(piece.id); }} onClick={() => setSelected(piece.id)} aria-label={piece.emoji ? STICKER_NAMES[piece.emoji] || 'Dibujo del pizarrón' : piece.text}>{piece.emoji ? <Emoji name={piece.emoji} size={55} /> : piece.text}</button>)}</div>
          <div className="techy-tools room-board-tools">
            <span>Elegido: {choice.emoji ? <Emoji name={choice.emoji} size={32} /> : choice.text}</span>
            <button className="btn btn-sky" disabled={room.board.length >= 40} onClick={() => place(.5, .5)}>Colocar en el centro</button>
            {selected && <>{([[-.07, 0, '←', 'izquierda'], [.07, 0, '→', 'derecha'], [0, -.07, '↑', 'arriba'], [0, .07, '↓', 'abajo']] as const).map(([dx, dy, label, direction]) => <button key={label} className="btn btn-ghost" aria-label={`Mover ${direction}`} onClick={() => move(selected, dx, dy)}>{label}</button>)}<button className="btn btn-ghost" onClick={() => { update(r => ({ ...r, board: r.board.filter(p => p.id !== selected) })); setSelected(''); }}>Quitar pieza</button></>}
            <small>{room.board.length}/40 · Guardado automáticamente</small>
          </div>
        </section>
        <section className="room-controls">
          <h3>Letras y números</h3><div className="room-letters">{Array.from('ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789').map(letter => <button key={letter} className={`room-letter${!choice.emoji && choice.text === letter ? ' active' : ''}`} aria-pressed={!choice.emoji && choice.text === letter} onClick={() => { setChoice({ text: letter }); speak(letter); }}>{letter}</button>)}</div>
          <div className="techy-tools"><input className="techy-input" aria-label="Mi palabra para el pizarrón" placeholder="Mi palabra" maxLength={12} value={word} onChange={e => setWord(e.target.value)} /><button className="btn btn-sky" disabled={!word.trim()} onClick={() => setChoice({ text: word.trim() })}>Elegir palabra</button></div>
          <h3>Dibujos del pizarrón</h3><div className="room-items">{stickers.map((emoji, index) => <button key={emoji} className={`room-item${choice.emoji === emoji ? ' active' : ''}`} aria-pressed={choice.emoji === emoji} onClick={() => setChoice({ text: '', emoji })} aria-label={STICKER_NAMES[emoji] || `Dibujo ${index + 1}`}><Emoji name={emoji} size={42} /></button>)}</div>
        </section>
      </div>
    </>}
  </div>;
}
