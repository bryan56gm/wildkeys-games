import { RichText, plainText } from '@wkg/ui';
import { Install, Lock, Play, UserPlus } from './icons';
import base from './wide.module.css';
import foot from './WideHomeFoot.module.css';
import styles from './WideHomeScreen.module.css';

export interface WideHomeScreenProps {
  copy: {
    title: string;
    subtitle: string;
    /** Botón principal: «Empezar el reto», «Continuar mi intento»… */
    action: string;
    note: string;
    sponsorName: string;
    sponsorDescription: string;
    /** Pie de créditos; la última mención de WildKeys se enlaza. */
    foot: string;
  };
  heroSrc?: string | undefined;
  heroAlt: string;
  sponsorLogoSrc?: string | undefined;
  /** El reto extra, en una línea bajo el principal. */
  bonus?:
    | {
        kicker: string;
        name: string;
        imageSrc?: string | undefined;
        note: string;
        locked: boolean;
        action: string;
        onAction(): void;
      }
    | undefined;
  /** Tablet compartida: quién juega ahora y el paso a la siguiente persona. */
  player?: { label: string; newPlayer: string; onNewPlayer(): void } | undefined;
  /** Instalar como app: botón (Chrome, Android) o pasos de Safari (iPad). */
  install?:
    | { title: string; action: string; hint: string; mode: 'prompt' | 'ios'; onInstall(): void }
    | undefined;
  wildkeysHref: string;
  onStart(): void;
}

/**
 * Portada de tablet y ordenador: una sola acción principal, la foto del
 * objetivo en su disco con la ficha del anfitrión y, debajo, el reto extra.
 */
export function WideHomeScreen({
  copy,
  heroSrc,
  heroAlt,
  sponsorLogoSrc,
  bonus,
  player,
  install,
  wildkeysHref,
  onStart,
}: WideHomeScreenProps) {
  return (
    <main className={styles.home}>
      <div className={styles.hfoto}>
        <div className={`${base.sang} ${styles.disco}`}>
          {heroSrc ? <img src={heroSrc} alt={heroAlt} /> : null}
        </div>
        <div className={styles.firma}>
          {sponsorLogoSrc ? <img src={sponsorLogoSrc} alt={copy.sponsorName} /> : null}
          <span>
            <b>{copy.sponsorName}</b>
            {copy.sponsorDescription}
          </span>
        </div>
      </div>

      <section className={`${styles.intro} wk-anim-rise`}>
        <h1>
          <RichText text={copy.title} />
        </h1>
        <p>
          <RichText text={copy.subtitle} />
        </p>
        <div className={styles.ya}>
          <button type="button" className={base.btn} onClick={onStart}>
            <Play />
            {copy.action}
          </button>
        </div>
        <p className={styles.nota}>
          <RichText text={copy.note} />
        </p>
        {player ? (
          <div className={foot.jugador}>
            <b>{player.label}</b>
            <button type="button" className={base.enl} onClick={player.onNewPlayer}>
              <UserPlus />
              {player.newPlayer}
            </button>
          </div>
        ) : null}
      </section>

      {bonus ? (
        <section className={foot.luego}>
          <div className={foot.mini}>
            {bonus.imageSrc ? <img src={bonus.imageSrc} alt={plainText(bonus.name)} /> : null}
          </div>
          <div>
            <span className={base.kick}>{bonus.kicker}</span>
            <b>
              <RichText text={bonus.name} />
            </b>
            <small>
              {bonus.locked ? <Lock /> : null}
              <span>
                <RichText text={bonus.note} />
              </span>
            </small>
          </div>
          {bonus.locked ? null : (
            <button type="button" className={base.btn} onClick={bonus.onAction}>
              <Play />
              {bonus.action}
            </button>
          )}
        </section>
      ) : null}

      <div className={foot.pieh}>
        {install ? (
          <div className={foot.instalar}>
            {install.mode === 'prompt' ? (
              <button type="button" className={base.enl} onClick={install.onInstall}>
                <Install />
                {install.action}
              </button>
            ) : (
              <>
                <b>{install.title}</b>
                <span>
                  <RichText text={install.hint} />
                </span>
              </>
            )}
          </div>
        ) : null}
        <p className={foot.foot}>
          <Credits text={copy.foot} href={wildkeysHref} />
        </p>
      </div>
    </main>
  );
}

/** Créditos con la última mención de WildKeys enlazada a la plataforma. */
function Credits({ text, href }: { text: string; href: string }) {
  const at = text.lastIndexOf('WildKeys');
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <a href={href}>WildKeys</a>
      {text.slice(at + 'WildKeys'.length)}
    </>
  );
}
