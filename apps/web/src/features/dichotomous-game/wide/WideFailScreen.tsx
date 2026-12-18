import type { FailScreenProps } from '../screens/FailScreen';
import type { PhotoRef } from '../types';
import { Miss, Retry } from './icons';
import base from './wide.module.css';
import styles from './WideFailScreen.module.css';

interface Specimen {
  name: string;
  scientificName: string;
  photo: PhotoRef;
  onView(): void;
}

export interface WideFailScreenProps extends Pick<FailScreenProps, 'copy' | 'onRetry'> {
  wrong: Specimen;
  target: Specimen & { kicker: string };
  /** Fotos de ejemplar sobre blanco: marco 8:5 y animal entero. */
  wholeAnimal: boolean;
  /** Paso al que se vuelve, para el rótulo «Vuelves al paso 2». */
  stepLabel: string;
}

/**
 * Rama equivocada en tablet y ordenador: a dónde has llegado frente a lo que
 * buscabas, una foto junto a la otra, y a qué paso se vuelve.
 */
export function WideFailScreen({
  copy,
  wrong,
  target,
  wholeAnimal,
  stepLabel,
  onRetry,
}: WideFailScreenProps) {
  return (
    <main className={`${styles.fail} wk-anim-shake`}>
      <section className={styles.mal}>
        <span className={styles.bola}>
          <Miss />
        </span>
        <h1>{copy.title}</h1>
        <p>{copy.body}</p>
        <div className={`${base.card} ${styles.vuelta}`}>
          <span className={`${base.kick} ${base.gris}`}>{`${copy.backToStep} ${stepLabel}`}</span>
          {copy.resumeNote}
        </div>
        <button type="button" className={base.btn} onClick={onRetry}>
          <Retry />
          {copy.retry}
        </button>
      </section>

      <section className={`${styles.comp} ${wholeAnimal ? styles.animal : ''}`}>
        <Card specimen={wrong} kicker={copy.youGot} error />
        <Card specimen={target} kicker={target.kicker} />
      </section>
    </main>
  );
}

function Card({
  specimen,
  kicker,
  error = false,
}: {
  specimen: Specimen;
  kicker: string;
  error?: boolean;
}) {
  return (
    <article className={error ? styles.err : undefined}>
      <button type="button" onClick={specimen.onView} aria-label={specimen.name}>
        <div className={`${base.foto} ${styles.foto}`}>
          {specimen.photo.src ? <img src={specimen.photo.src} alt="" /> : null}
        </div>
      </button>
      <div className={styles.txt}>
        <span className={base.kick}>{kicker}</span>
        <b>{specimen.name}</b>
        <em>{specimen.scientificName}</em>
      </div>
    </article>
  );
}
