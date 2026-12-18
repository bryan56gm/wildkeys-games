import { RichText } from '@wkg/ui';
import type { PhotoRef } from '../types';
import { Chevron, Trophy } from './icons';
import base from './wide.module.css';
import styles from './WideWinScreen.module.css';

export interface WideWinScreenProps {
  copy: {
    headline: string;
    subtitle: string;
    /** «{name}, vas 3.º de 8…»; `null` si la partida no puntuaba. */
    position: { before: string; name: string; after: string } | null;
    summary: string;
    continueLabel: string;
    boardLabel: string;
  };
  time: string;
  photo: PhotoRef;
  photoLabel: string;
  /** Fotos de ejemplar sobre blanco: el animal entero, sin recortar. */
  wholeAnimal: boolean;
  onViewPhoto(): void;
  onContinue(): void;
  onBoard(): void;
}

/** Victoria en tablet y ordenador: la foto como medalla y el tiempo en grande. */
export function WideWinScreen({
  copy,
  time,
  photo,
  photoLabel,
  wholeAnimal,
  onViewPhoto,
  onContinue,
  onBoard,
}: WideWinScreenProps) {
  return (
    <main className={styles.gana}>
      <div className={styles.medal}>
        <button
          type="button"
          className={`${base.sang} ${styles.disc} ${wholeAnimal ? styles.ent : ''}`}
          aria-label={photoLabel}
          onClick={onViewPhoto}
        >
          {photo.src ? <img src={photo.src} alt="" /> : null}
        </button>
        <span className={styles.sello} aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 12l6 6L20 6" />
          </svg>
        </span>
      </div>

      <div>
        <h1>{copy.headline}</h1>
        <h2>
          <RichText text={copy.subtitle} />
        </h2>
      </div>

      <div>
        <div className={styles.tiempo}>{time}</div>
        <p className={styles.det}>
          {copy.position ? (
            <>
              {copy.position.before}
              <b>{copy.position.name}</b>
              {copy.position.after}
              <br />
            </>
          ) : null}
          {copy.summary}
        </p>
      </div>

      <div className={styles.sigue}>
        <button
          type="button"
          className={`${base.btn} ${base.oro} ${styles.cta}`}
          onClick={onContinue}
        >
          {copy.continueLabel}
          <Chevron />
        </button>
        <button type="button" className={`${base.enl} ${styles.enl}`} onClick={onBoard}>
          <Trophy />
          {copy.boardLabel}
        </button>
      </div>
    </main>
  );
}
