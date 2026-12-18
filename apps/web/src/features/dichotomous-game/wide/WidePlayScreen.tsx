import { resolveText } from '@wkg/game-engine';
import { FALLBACK_LOCALE } from '@/app/i18n/locale';
import type { PlayScreenProps } from '../screens/PlayScreen';
import { Undo, Zoom } from './icons';
import base from './wide.module.css';
import dec from './WidePlayDecision.module.css';
import styles from './WidePlayScreen.module.css';
import side from './WidePlaySide.module.css';

/** Por encima de esta longitud, el paso entero pasa a letra menor. */
const LONG_OPTION = 130;

/**
 * Partida en tablet y ordenador: objetivo, pregunta, especies en juego y
 * recorrido. Recibe exactamente lo mismo que la de móvil.
 *
 * Las dos claves comparten maqueta y tamaño de foto; solo cambia que la
 * marta, con fondo blanco, se ve entera y con borde.
 */
export function WidePlayScreen({
  copy,
  locale,
  target,
  stepLabel,
  progress,
  species,
  speciesColumns,
  nodeTitle,
  options,
  trail,
  onPick,
  onUndo,
  onZoom,
  wholeAnimal = false,
}: PlayScreenProps & { wholeAnimal?: boolean }) {
  const texts = options.map((option) => resolveText(option.text, locale, FALLBACK_LOCALE));
  const long = texts.some((text) => text.length > LONG_OPTION);
  const optsClass = [dec.opts, options.length === 2 ? dec.n2 : dec.n3, long && dec.largo]
    .filter(Boolean)
    .join(' ');

  return (
    <main className={styles.play}>
      <section className={styles.obj}>
        <div
          className={`${base.foto} ${wholeAnimal ? `${base.ent} ${styles.ent}` : ''} ${styles.foto}`}
        >
          {target.photo.src ? <img src={target.photo.src} alt={target.name} /> : null}
          <button type="button" className={styles.amp} onClick={onZoom}>
            <Zoom />
            {copy.zoomLabel}
          </button>
        </div>
        <div className={styles.txt}>
          <span className={base.kick}>{copy.yourTarget}</span>
          <b>{target.name}</b>
          <em>{target.scientificName}</em>
        </div>
      </section>

      <section className={`${dec.dec} wk-anim-rise-fast`} key={nodeTitle}>
        <div className={dec.paso}>
          <span className={base.kick}>
            {copy.stepWord} {stepLabel}
          </span>
          <div
            className={dec.barra}
            role="progressbar"
            aria-label={copy.progressLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
          >
            <i style={{ width: `${Math.max(3, Math.round(progress * 100))}%` }} />
          </div>
        </div>
        <h1>{nodeTitle}</h1>
        <div className={optsClass}>
          {options.map((option, index) => (
            <button
              key={option.tag}
              type="button"
              className={dec.opt}
              onClick={() => onPick(index)}
            >
              <span className={dec.tag}>{option.tag}</span>
              <span className={dec.t}>{texts[index]}</span>
            </button>
          ))}
        </div>
      </section>

      <section className={side.esp}>
        <div className={side.cab}>
          <span className={`${base.kick} ${base.gris}`}>{copy.suspects}</span>
          <b>{copy.remaining}</b>
        </div>
        <ul className={`${side.sps} ${speciesColumns > 3 ? side.s16 : ''}`}>
          {species.map(({ species: item, ruledOut }) => (
            <li key={item.id} className={ruledOut ? side.no : undefined}>
              {resolveText(item.name, locale, FALLBACK_LOCALE)}
            </li>
          ))}
        </ul>
      </section>

      <section className={side.traza}>
        {trail.length > 0 ? (
          <>
            <span className={`${base.kick} ${base.gris}`}>{copy.trailTitle}</span>
            <ol aria-label={copy.trailTitle}>
              {trail.map((step, index) => (
                <li key={`${step.nodeId}-${index}`}>{step.tag}</li>
              ))}
            </ol>
            <button type="button" className={side.des} onClick={onUndo}>
              <Undo />
              {copy.undo}
            </button>
          </>
        ) : null}
      </section>
    </main>
  );
}
