import type { ReactNode } from 'react';
import { WkLogo } from '@/app/brand/WkLogo';
import { SUPPORTED_LOCALES, useLocale } from '@/app/i18n/locale';
import { formatClock } from '@/lib/format/time';
import { useElapsed } from '../hooks/use-elapsed';
import { Exit, Trophy } from './icons';
import styles from './WideFrame.module.css';

/** Qué fondo lleva cada pantalla de la maqueta grande. */
export type WideBackdrop = 'plain' | 'win' | 'after' | 'board';

export interface WideFrameProps {
  backdrop: WideBackdrop;
  /** Rótulo bajo la marca: colaboración o reto activo. */
  subtitle: string;
  homeLabel: string;
  onHome(): void;
  /** Mientras se juega: cronómetro y salida en lugar del idioma. */
  clock?: { startedAt: number | null; frozenMs: number } | undefined;
  onExit?: (() => void) | undefined;
  exitLabel: string;
  /** Acceso a la clasificación desde la cabecera (solo en la portada). */
  board?: { label: string; onClick(): void } | undefined;
  showLanguages: boolean;
  languageLabel: string;
  children: ReactNode;
}

/**
 * Marco de la maqueta de tablet y ordenador: el fondo de cada pantalla, la
 * cabecera y el lienzo donde el router pinta la pantalla.
 */
export function WideFrame({
  backdrop,
  subtitle,
  homeLabel,
  onHome,
  clock,
  onExit,
  exitLabel,
  board,
  showLanguages,
  languageLabel,
  children,
}: WideFrameProps) {
  const light = backdrop === 'win' || backdrop === 'board';

  return (
    <div className={`${styles.wk} ${backdrop === 'win' ? styles.fiesta : ''}`}>
      {backdrop === 'win' ? <WinBackdrop /> : null}
      {backdrop === 'after' ? <div className={styles.prado} /> : null}
      {backdrop === 'board' ? <div className={styles.cancha} /> : null}

      <div
        className={[styles.app, light ? styles.light : '', backdrop === 'board' ? styles.fixed : '']
          .filter(Boolean)
          .join(' ')}
      >
        <header className={styles.top}>
          <button type="button" className={styles.marca} aria-label={homeLabel} onClick={onHome}>
            <WkLogo height={40} />
            <span>
              <b>WildKeys</b>
              <small>{subtitle}</small>
            </span>
          </button>

          <div className={styles.acc}>
            {clock ? <Clock {...clock} /> : null}
            {onExit ? (
              <button
                type="button"
                className={styles.ronda}
                aria-label={exitLabel}
                onClick={onExit}
              >
                <Exit />
              </button>
            ) : null}
            {board ? (
              <button type="button" className={styles.pil} onClick={board.onClick}>
                <Trophy />
                {board.label}
              </button>
            ) : null}
            {showLanguages ? <Languages label={languageLabel} /> : null}
          </div>
        </header>

        {children}
      </div>
    </div>
  );
}

function Clock({ startedAt, frozenMs }: { startedAt: number | null; frozenMs: number }) {
  const elapsed = useElapsed(startedAt, frozenMs);
  return (
    <div className={styles.reloj}>
      <i aria-hidden="true" />
      <time>{formatClock(elapsed)}</time>
    </div>
  );
}

function Languages({ label }: { label: string }) {
  const { locale, setLocale } = useLocale();
  return (
    <div className={styles.lang} role="group" aria-label={label}>
      {SUPPORTED_LOCALES.map((item) => (
        <button
          key={item}
          type="button"
          aria-pressed={item === locale}
          onClick={() => setLocale(item)}
        >
          {item.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

/**
 * Confeti fijo de la victoria: 46 papelitos repartidos por los bordes con una
 * secuencia determinista, para que caigan siempre igual y no tapen el centro.
 */
const CONFETTI = Array.from({ length: 46 }, (_, i) => {
  const a = (i * 0.618034) % 1;
  const b = (i * 0.414214) % 1;
  const side = i % 3;
  const x = side === 0 ? 1 + a * 8 : side === 1 ? 92 + a * 7 : 30 + a * 68;
  const y = side === 2 ? 1 + b * 9 : 13 + b * 64;
  return {
    left: `${x.toFixed(1)}%`,
    top: `${y.toFixed(1)}%`,
    width: 8 + (i % 4) * 3,
    height: 14 + (i % 3) * 5,
    background: ['#fbbf24', '#94e0b3', '#ffffff', '#5cc791', '#fde68a'][i % 5],
    rotate: `${(i * 47) % 180}deg`,
    animationDelay: `${(i % 9) * 0.06}s`,
  };
});

function WinBackdrop() {
  return (
    <>
      <svg
        className={styles.lomas}
        aria-hidden="true"
        viewBox="0 0 1200 160"
        preserveAspectRatio="none"
      >
        <path d="M0 70C150 10 260 100 420 60S700 10 860 60 1080 90 1200 40V160H0Z" fill="#1d5740" />
        <path d="M0 120C180 70 320 140 520 105S900 80 1200 115V160H0Z" fill="#0d2f27" />
      </svg>
      {CONFETTI.map((piece, index) => (
        <i key={index} className={styles.papel} style={piece} aria-hidden="true" />
      ))}
    </>
  );
}
