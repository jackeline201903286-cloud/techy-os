import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { formatBytes } from '../../core/bytes';
import { fakeSize } from '../../core/files';
import { useLatest, useTimeouts } from '../../core/hooks';
import { buy, SHOP, SHOP_CATEGORIES, type ShopItem, type ShopKind } from '../../core/shop';
import { noteFrequency, SONGS } from '../../core/songs';
import { playMelody, sfx } from '../../core/sound';
import { speak } from '../../core/speech';
import { newId } from '../../core/storage';
import { FEATURED_PETS, ROOM_COLOR_ITEMS, petArtKind } from '../../core/pets';
import { foodCount, MAX_FOOD_PORTIONS } from '../../core/food';
import { PetArt, AccessoryArt } from '../techy/PetArt';
import { FoodArt, RoomColorArt } from '../techy/FoodArt';
import { RunnerArt } from '../techy/RunnerArt';
import { canUseRunnerSkin } from '../../core/runner';
import { LearningIcon } from '../../os/TechyArt';
import { cursorPreview } from '../../os/cursors';
import { Emoji } from '../../os/Emoji';
import { Fox } from '../../os/Fox';
import { ByteIcon, Icon } from '../../os/Icon';
import { useOs, useWindow } from '../../os/osContext';
import { Wallpaper } from '../../os/Wallpaper';
import './shop040.css';

type Phase =
  | { name: 'shop' }
  | { name: 'confirm'; item: ShopItem }
  | { name: 'loading'; item: ShopItem; fileId: string; again: boolean }
  | { name: 'done'; item: ShopItem; fileId: string; again: boolean };

const DOWNLOAD_MS = 1800;
const isRoomItem = (item:ShopItem) => item.kind==='mascota'||item.kind==='accesorio'||item.kind==='color'||item.kind==='comida';
const isImmediateItem = (item:ShopItem) => isRoomItem(item)||item.kind==='jugable';

/** Der App-Laden: Bytes ausgeben, Dateien herunterladen – wie in einem echten Store, nur ohne echtes Geld. */
export default function LadenApp() {
  const os = useOs();
  const win = useWindow();
  const later = useTimeouts();
  const liveProfile = useLatest(os.profile);
  const confirming = useRef(false);
  const category = (tab: string | undefined): ShopKind => SHOP_CATEGORIES.find(c => c.id === tab)?.id ?? 'hintergrund';
  const [kind, setKind] = useState<ShopKind>(() => category(win.params.tab));
  const [nonce, setNonce] = useState(win.params.nonce);
  const [phase, setPhase] = useState<Phase>({ name: 'shop' });
  const owned = new Set(os.profile.owned);
  const bytes = os.profile.bytes;
  const [feedback, setFeedback] = useState('');
  if (nonce !== win.params.nonce) { setNonce(win.params.nonce); if (win.params.tab) { setKind(category(win.params.tab)); setPhase({ name: 'shop' }); setFeedback(''); } }
  const items = SHOP.filter((i) => i.kind === kind && (kind !== 'mascota' || FEATURED_PETS.some(p => p.id === i.id)));

  const ask = (item: ShopItem) => {
    sfx.tap();
    const again = item.kind !== 'comida' && owned.has(item.id);
    if(again&&isRoomItem(item)){os.openApp('rincon');return;}
    if(again&&item.kind==='jugable'){
      os.update(profile=>canUseRunnerSkin(item.id,profile.owned)?{...profile,runnerSkin:item.id}:profile);
      os.openApp('extras');return;
    }
    if(item.kind === 'comida' && foodCount(os.profile.petPantry,item.id) >= MAX_FOOD_PORTIONS){setFeedback('Tu despensa ya tiene 99 raciones de esta comida. Puedes usar alguna en Mi rincón.');return;}
    if (!again && bytes < item.price) {
      sfx.boing();
      setFeedback(`Te faltan ${formatBytes(item.price - bytes)}. ¡Juega para ganar más!`);
      speak(`Te faltan ${formatBytes(item.price - bytes)}. ¡Juega para ganar más!`);
      return;
    }
    setFeedback('');
    confirming.current = false;
    setPhase({ name: 'confirm', item });
    if (!isImmediateItem(item)) speak(again ? `¿Descargar ${item.name} otra vez?` : `¿Comprar ${item.name} por ${formatBytes(item.price)}?`);
  };

  const confirmBuy = (item: ShopItem) => {
    if (confirming.current) return;
    confirming.current = true;
    const fileId = newId();
    const now = new Date().toISOString();
    const result = buy(liveProfile.current, item, fileId, now);
    if (!result.ok) {
      sfx.boing();
      setFeedback(result.reason === 'pantry-full' ? 'Tu despensa ya tiene 99 raciones de esta comida.' : result.missing > 0 ? `Te faltan ${formatBytes(result.missing)}.` : 'No se pudo guardar. Revisa tus archivos y vuelve a intentar.');
      setPhase({ name: 'shop' });
      return;
    }
    // Erst das Profil, dann die Anzeige – falls jemand das Fenster mitten im Laden schließt.
    os.update((p) => {
      const again = buy(p, item, fileId, now);
      return again.ok ? again.profile : p;
    });
    if (!result.again) sfx.coin();
    if(isImmediateItem(item)){setPhase({name:'done',item,fileId,again:result.again});return;}
    setPhase({ name: 'loading', item, fileId, again: result.again });
    later(() => {
      sfx.success();
      setPhase((ph) => (ph.name === 'loading' && ph.fileId === fileId ? { ...ph, name: 'done' } : ph));
      speak('¡Listo! El archivo está en Descargas.');
    }, DOWNLOAD_MS);
  };

  return (
    <div className="shop">
      <header className="shop-head">
        <div className="shop-title">
          <LearningIcon kind="shop" size={44} />
          <div>
            <h2>Tienda de Bytes</h2>
            <p>Cuida a tus mascotas y personaliza tu computadora con Bytes.</p>
          </div>
        </div>
        <div className="shop-wallet" title="Tus Bytes">
          <ByteIcon size={38} />
          <span>{formatBytes(bytes)}</span>
        </div>
      </header>

      <nav className="shop-tabs" aria-label="Categorías">
        {SHOP_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className={c.id === kind ? 'shop-tab is-active' : 'shop-tab'}
            aria-pressed={c.id === kind}
            onClick={() => {
              sfx.tap();
              setKind(c.id);
            }}
          >
            {c.id === 'jugable' ? <RunnerArt size={30} /> : c.id === 'comida' ? <FoodArt id="food-croquetas" size={30} /> : c.id === 'color' ? <RoomColorArt color="#e2f1ff" size={30} /> : <Emoji name={c.icon} size={30} />}
            <span>{c.name}</span>
          </button>
        ))}
      </nav>

      {feedback && <p role="status" style={{padding:"4px 20px", fontWeight:700}}>{feedback}</p>}
      {kind === 'mascota' && <p style={{padding:'8px 20px',margin:0}}>Michi ya vive en Mi rincón. Ahorra Bytes para elegir también un perrito, una capibara, una serpiente o un gallo. Cada compañero guarda su nombre y sus cuidados.</p>}
      {kind === 'comida' && <p className="shop-category-note">Cada compra añade una ración a tu despensa. Dale de comer a tu mascota en Mi rincón; puedes comprar más cuando quieras.</p>}
      {kind === 'color' && <p className="shop-category-note">Rosa suave ya es tuyo. Los demás colores se compran una vez y quedan guardados para tu rincón y tu pizarrón.</p>}
      {kind === 'jugable' && <p className="shop-category-note">Dino Menta es gratis. Compra otros dibujos con Bytes para usarlos en «Dino a la carrera», dentro de Extras. Todos saltan igual.</p>}
      <div className="shop-grid">
        {items.map((item) => {
          const has = item.kind !== 'comida' && owned.has(item.id);
          const short = !has && bytes < item.price;
          const portions = foodCount(os.profile.petPantry,item.id);
          const pantryFull = item.kind === 'comida' && portions >= MAX_FOOD_PORTIONS;
          return (
            <article key={item.id} className={has ? 'shop-card is-owned' : 'shop-card'}>
              <ItemPreview item={item} />
              <div className="shop-card-body">
                <h3>{item.name}</h3>
                <p>{item.text}</p>
                {item.kind === 'comida' && <p className="shop-pantry-count">En tu despensa: <strong>{portions}</strong> {portions === 1 ? 'ración' : 'raciones'}</p>}
              </div>
              <div className="shop-card-foot">
                {has ? (
                  <span className="shop-owned">
                    <Icon name="check" size={18} stroke={3.4} /> Comprado
                  </span>
                ) : (
                  <span className="shop-price">
                    <ByteIcon size={26} /> {formatBytes(item.price)}
                  </span>
                )}
                <button
                  type="button"
                  className={has ? 'btn btn-ghost btn-small' : short ? 'btn btn-small is-short' : 'btn btn-leaf btn-small'}
                  onClick={() => ask(item)}
                  aria-disabled={short || pantryFull}
                >
                  {pantryFull ? 'Despensa llena' : has ? (
                    <>
                      <Icon name="download" size={18} /> {item.kind==='jugable'?'Usar y jugar':isRoomItem(item)?'Ir a mi rincón':'Volver a descargar'}
                    </>
                  ) : short ? (
                    `Faltan ${formatBytes(item.price - bytes)}`
                  ) : (
                    <>
                      <Icon name="download" size={18} /> {item.kind === 'comida' ? 'Comprar 1 ración' : 'Comprar'}
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <footer className="shop-foot">
        <Icon name="info" size={20} />
        <span>
          No hay dinero real. Gana Bytes jugando. Tu rango no baja cuando los gastas.
        </span>
      </footer>

      {phase.name !== 'shop' && (
        <div className="shop-overlay">
          <div className="shop-dialog" role="dialog" aria-label={phase.item.name}>
            <ItemPreview item={phase.item} big />
            {phase.name === 'confirm' && (
              <ConfirmBody
                item={phase.item}
                again={phase.item.kind !== 'comida' && owned.has(phase.item.id)}
                bytes={bytes}
                onYes={() => confirmBuy(phase.item)}
                onNo={() => setPhase({ name: 'shop' })}
              />
            )}
            {phase.name === 'loading' && (
              <div className="shop-loading">
                <p>
                  <strong>{phase.item.fileName}</strong> se está descargando…
                </p>
                <div className="shop-progress">
                  <span style={{ '--dl-ms': `${DOWNLOAD_MS}ms` } as CSSProperties} />
                </div>
                <p className="shop-size">{formatBytes(fakeSize({ id: '', name: '', parent: '', created: '', content: phase.item.content }))}</p>
              </div>
            )}
            {phase.name === 'done' && isRoomItem(phase.item) && <div className="shop-done">
              <h3>¡Listo!</h3>
              <p>{phase.item.kind === 'comida' ? <>Añadiste <strong>1 ración</strong> de {phase.item.name.toLowerCase()}. Tienes {foodCount(os.profile.petPantry, phase.item.id)} en tu despensa.</> : <><strong>{phase.item.name}</strong> ya es tuyo. Elígelo en Mi rincón para usarlo.</>}</p>
              <div className="shop-dialog-actions">
                <button type="button" className="btn btn-leaf" autoFocus onClick={() => {setPhase({name:'shop'});os.openApp('rincon');}}>{phase.item.kind === 'comida' ? 'Ir a dar comida' : 'Ir a mi rincón'}</button>
                <button type="button" className="btn btn-ghost" onClick={() => setPhase({name:'shop'})}>Seguir comprando</button>
              </div>
            </div>}
            {phase.name === 'done' && phase.item.kind==='jugable' && <div className="shop-done">
              <h3>¡Nuevo dibujito!</h3><p><strong>{phase.item.name}</strong> ya es tuyo. Puedes elegirlo en Dino a la carrera, dentro de Extras.</p>
              <div className="shop-dialog-actions"><button type="button" className="btn btn-leaf" autoFocus onClick={()=>{
                const id=phase.item.id;
                os.update(profile=>canUseRunnerSkin(id,profile.owned)?{...profile,runnerSkin:id}:profile);
                setPhase({name:'shop'});os.openApp('extras');
              }}>Usar y jugar</button><button type="button" className="btn btn-ghost" onClick={()=>setPhase({name:'shop'})}>Seguir comprando</button></div>
            </div>}
            {phase.name === 'done' && !isImmediateItem(phase.item) && (
              <div className="shop-done">
                <Fox size={70} mood="cheer" />
                <p>
                  ¡Listo! <strong>{phase.item.fileName}</strong> está en tu carpeta Descargas.
                </p>
                <div className="shop-dialog-actions">
                  {(phase.item.content.type === 'hintergrund' || phase.item.content.type === 'zeiger') && <button type="button" className="btn btn-leaf" onClick={() => {
                    const content = phase.item.content;
                    os.update(p => content.type === 'hintergrund' ? { ...p, settings: { ...p.settings, wallpaper: content.wallpaper, wallpaperFile: undefined } } : content.type === 'zeiger' ? { ...p, settings: { ...p.settings, cursorSkin: content.cursor } } : p);
                    os.toast({title: '¡Personalizado!', text: phase.item.name, icon: phase.item.icon});
                    sfx.success(); speak('¡Ya puedes usarlo!'); setPhase({name:'shop'});
                  }}>Usar ahora</button>}
                  <button
                    type="button"
                    className="btn btn-sky"
                    autoFocus
                    onClick={() => {
                      setPhase({ name: 'shop' });
                      os.openApp('dateien', { folder: 'downloads' });
                    }}
                  >
                    <Emoji name="file-folder" size={26} /> Abrir Descargas
                  </button>
                  <button
                    type="button"
                    className="btn btn-leaf"
                    onClick={() => {
                      setPhase({ name: 'shop' });
                      os.openApp('anzeige', { file: phase.fileId });
                    }}
                  >
                    Ver ahora
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => setPhase({ name: 'shop' })}>
                    Seguir explorando
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ConfirmBody({
  item,
  again,
  bytes,
  onYes,
  onNo,
}: {
  item: ShopItem;
  again: boolean;
  bytes: number;
  onYes: () => void;
  onNo: () => void;
}) {
  return (
    <div className="shop-confirm">
      <h3>{item.name}</h3>
      {again ? (
        <p>Ya lo tienes. Puedes descargarlo otra vez sin pagar.</p>
      ) : (
        <p>
          ¿Comprar por <strong>{formatBytes(item.price)}</strong>? Te quedarán {formatBytes(bytes - item.price)}.
        </p>
      )}
      {item.kind === 'comida' && <p className="shop-portion-explainer">Recibirás 1 ración. Al alimentar a tu mascota, se usará una ración de tu despensa.</p>}
      <div className="shop-dialog-actions">
        <button type="button" className="btn btn-leaf" onClick={onYes} autoFocus>
          <Icon name="download" size={22} /> {again ? 'Descargar' : 'Sí, comprar'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={onNo}>
          Cancelar
        </button>
      </div>
    </div>
  );
}

/** Vorschau je nach Art – Lieder kann man kurz anhören. */
function ItemPreview({ item, big }: { item: ShopItem; big?: boolean }) {
  const c = item.content;
  const className = big ? 'shop-preview is-big' : 'shop-preview';
  const animalKind = item.kind === 'mascota' ? petArtKind(item.id) : undefined;
  if (animalKind) return <div className={className}><PetArt kind={animalKind} size={big ? 120 : 84} animated={false} /></div>;
  if (item.kind === 'accesorio') return <div className={className}><AccessoryArt id={item.id} size={big ? 105 : 74} /></div>;
  if (item.kind === 'comida') return <div className={className}><FoodArt id={item.id} size={big ? 120 : 84} /></div>;
  if (item.kind === 'color') return <div className={className}><RoomColorArt color={ROOM_COLOR_ITEMS.find(color => color.id === item.id)?.color ?? '#ffe3f0'} size={big ? 120 : 84} /></div>;
  if (item.kind === 'jugable') return <div className={className}><RunnerArt skinId={item.id} size={big ? 120 : 84} /></div>;
  switch (c.type) {
    case 'hintergrund':
      return (
        <div className={`${className} is-wallpaper`}>
          <Wallpaper id={c.wallpaper} />
        </div>
      );
    case 'zeiger':
      return (
        <div className={`${className} is-cursor`}>
          <img src={cursorPreview(c.cursor, big ? 120 : 84)} width={big ? 120 : 84} height={big ? 120 : 84} alt="" />
        </div>
      );
    case 'musik':
      return <SongPreview className={className} song={c.song} />;
    default:
      return (
        <div className={className}>
          <Emoji name={item.icon} size={big ? 120 : 84} />
        </div>
      );
  }
}

function SongPreview({ className, song }: { className: string; song: keyof typeof SONGS }) {
  const stop = useRef<(() => void) | null>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => stop.current?.(), []);
  const data = SONGS[song];
  return (
    <div className={`${className} is-song`}>
      <Emoji name="musical-notes" size={70} />
      <button
        type="button"
        className="shop-listen"
        onClick={() => {
          if (playing) {
            stop.current?.();
            stop.current = null;
            setPlaying(false);
            return;
          }
          const first = data.notes.slice(0, 9).map(([t, b]): [number, number] => [noteFrequency(t), b]);
          stop.current = playMelody(first, data.bpm, () => setPlaying(false));
          setPlaying(true);
        }}
        aria-label={playing ? 'Detener' : 'Escuchar'}
      >
        <Icon name={playing ? 'stop' : 'play'} size={18} /> {playing ? 'Parar' : 'Escuchar'}
      </button>
    </div>
  );
}
