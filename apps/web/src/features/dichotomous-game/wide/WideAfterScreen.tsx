import { RichText } from '@wkg/ui';
import { WkLogo } from '@/app/brand/WkLogo';
import type { PhotoRef } from '../types';
import { Chevron, Play } from './icons';
import base from './wide.module.css';
import styles from './WideAfterScreen.module.css';

/** Lo que se ofrece a continuación: el reto extra o, al final, WildKeys. */
export type WideNext =
  | {
      kind: 'bonus';
      cutout: string | undefined;
      cutoutLabel: string;
      kicker: string;
      title: string;
      body: string;
      cta: string;
      onAccept(): void;
    }
  | { kind: 'outro'; title: string; body: string; cta: string; href: string };

export interface WideAfterScreenProps {
  copy: { pathTitle: string; again: string; board: string; home: string };
  /** El camino correcto: etiqueta de cada paso y su texto. */
  steps: readonly { tag: string; text: string }[];
  /** Avisos que la app ya daba: récord personal en modo libre, envío pendiente. */
  notices: readonly string[];
  target: { name: string; note: string; photo: PhotoRef };
  wholeAnimal: boolean;
  next: WideNext;
  onAgain(): void;
  onBoard(): void;
  onHome(): void;
}

/** Tras la victoria, en tablet y ordenador: el camino correcto y qué sigue. */
export function WideAfterScreen({
  copy,
  steps,
  notices,
  target,
  wholeAnimal,
  next,
  onAgain,
  onBoard,
  onHome,
}: WideAfterScreenProps) {
  return (
    <main className={styles.desp}>
      <section>
        {notices.map((notice) => (
          <div key={notice} className={`${base.notice} ${styles.notice}`} role="status">
            {notice}
          </div>
        ))}
        <h1>{copy.pathTitle}</h1>
        <ol className={`${styles.ruta} ${steps.length > 5 ? styles.larga : ''}`}>
          {steps.map((step, index) => (
            <li key={`${step.tag}-${index}`}>
              <span className={styles.tg}>{step.tag}</span>
              <div>
                <RichText text={step.text} />
              </div>
            </li>
          ))}
          <li className={styles.fin}>
            <div className={`${base.sang} ${styles.disc} ${wholeAnimal ? styles.ent : ''}`}>
              {target.photo.src ? <img src={target.photo.src} alt="" /> : null}
            </div>
            <div>
              <b>
                <RichText text={target.name} />
              </b>
              <p>
                <RichText text={target.note} />
              </p>
            </div>
          </li>
        </ol>
      </section>

      <section className={styles.prox}>
        {next.kind === 'bonus' ? (
          <>
            <div className={styles.gr}>
              {next.cutout ? <img src={next.cutout} alt={next.cutoutLabel} /> : null}
            </div>
            <div>
              <span className={base.kick}>{next.kicker}</span>
              <h2>
                <RichText text={next.title} />
              </h2>
              <p>
                <RichText text={next.body} />
              </p>
              <button type="button" className={`${base.btn} ${styles.btn}`} onClick={next.onAccept}>
                <Play />
                {next.cta}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className={`${styles.gr} ${styles.logo}`}>
              <WkLogo height={150} />
            </div>
            <div>
              <h2>
                <RichText text={next.title} />
              </h2>
              <p>
                <RichText text={next.body} />
              </p>
              <a className={`${base.btn} ${styles.btn}`} href={next.href}>
                {next.cta}
                <Chevron />
              </a>
            </div>
          </>
        )}
        <div className={styles.links}>
          <button type="button" className={base.enl} onClick={onAgain}>
            {copy.again}
          </button>
          <button type="button" className={base.enl} onClick={onBoard}>
            {copy.board}
          </button>
          <button type="button" className={base.enl} onClick={onHome}>
            {copy.home}
          </button>
        </div>
      </section>
    </main>
  );
}
