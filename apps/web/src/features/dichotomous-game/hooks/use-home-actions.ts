import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { resolveText } from '@wkg/game-engine';
import { FALLBACK_LOCALE, useLocale } from '@/app/i18n/locale';
import { formatClock } from '@/lib/format/time';
import { gamePaths } from '../routes/paths';
import { useGameSession } from '../session-context';
import { useChallengeBoard, type ChallengeStatus } from './use-challenge-board';

/**
 * Lo que la portada sabe hacer con cada reto, sea cual sea su maqueta.
 *
 * La portada de móvil y la de tablet y ordenador enseñan lo mismo de forma
 * distinta; las reglas —qué ofrece cada botón, qué nota lleva, cuándo puntúa—
 * viven aquí una sola vez para que no puedan decir cosas distintas.
 */
export function useHomeActions() {
  const { definition, t, player, bests, mainChallenge } = useGameSession();
  const navigate = useNavigate();
  const { locale } = useLocale();
  const board = useChallengeBoard();
  const slug = definition.slug;
  const record = player.player;

  /**
   * Navega a la partida diciendo si puntúa. Arrancarla es cosa de `PlayRoute`:
   * con una sola fuente de verdad no hay forma de que la ruta y la partida se
   * contradigan a mitad de camino.
   */
  const play = useCallback(
    (challengeId: string, scored: boolean, startedAt: number) => {
      void navigate(gamePaths.play(slug, challengeId), { state: { scored, startedAt } });
    },
    [navigate, slug]
  );

  const register = useCallback(
    (nickname: string) => {
      const created = player.register(nickname, mainChallenge.id);
      play(mainChallenge.id, true, created.runs[mainChallenge.id]?.startedAt ?? Date.now());
    },
    [mainChallenge.id, play, player]
  );

  return {
    board,
    record,
    register,
    start,
    actionLabel,
    noteFor,
    bestNote,
    playerNote,
    byUrgency,
    statusOf: (challengeId: string) => board.find((item) => item.challenge.id === challengeId),
  };

  /**
   * Qué ofrece el botón de un reto, según en qué punto esté.
   *
   * Un reto bloqueado enseña la misma etiqueta que tendrá cuando se abra, solo
   * que apagada: así se ve qué hay detrás sin prometer nada distinto.
   */
  function actionLabel(status: ChallengeStatus): string {
    switch (status.stage) {
      case 'running':
        return t('resumeRun');
      case 'done':
        return t('improveLabel');
      case 'locked':
      case 'open':
        return t('startLabel');
    }
  }

  /** Qué se cuenta bajo el nombre: la marca, el aviso o qué lo desbloquea. */
  function noteFor(status: ChallengeStatus): string {
    switch (status.stage) {
      case 'locked':
        return t('lockedFmt', { name: nameOf(status.unlockedBy?.id) });
      case 'running':
        return t('usedPending');
      case 'done':
        return status.elapsedMs === null
          ? t('replayNote')
          : t('markFmt', { t: formatClock(status.elapsedMs) });
      case 'open':
        return t('scoredNote');
    }
  }

  /**
   * Empieza —o retoma— un reto. Puntúa solo la primera vez y con jugador
   * registrado: repetir siempre es para practicar, nunca queda bloqueado.
   */
  function start({ challenge, stage, startedAt }: ChallengeStatus) {
    if (stage === 'locked') return;

    if (stage === 'open' && !record) {
      return void navigate(gamePaths.register(slug));
    }

    if (stage === 'running' && startedAt !== null) {
      return play(challenge.id, true, startedAt);
    }

    if (stage === 'open' && record) {
      const started = player.startRun(challenge.id);
      return play(challenge.id, true, started?.runs[challenge.id]?.startedAt ?? Date.now());
    }

    play(challenge.id, false, Date.now());
  }

  /**
   * Los retos se ordenan por lo que el jugador puede hacer ahora, no por cómo
   * están declarados: lo empezado, lo que puede jugar, lo que aún no tiene y,
   * al final, lo ya superado. Recién competido el principal, esto deja el reto
   * extra en cabeza sin que nadie tenga que decirlo.
   */
  function byUrgency(statuses: readonly ChallengeStatus[]): readonly ChallengeStatus[] {
    const priority: Record<ChallengeStatus['stage'], number> = {
      running: 0,
      open: 1,
      locked: 2,
      done: 3,
    };
    return [...statuses].sort((a, b) => priority[a.stage] - priority[b.stage]);
  }

  /**
   * El récord propio, solo cuando existe. Se dice aparte de la marca de la
   * clasificación y con otras palabras a propósito: son dos cosas distintas y
   * mezclarlas haría creer que repetir mejora el puesto, que no es verdad.
   */
  function bestNote(challengeId: string): string | null {
    const best = bests.bestOf(challengeId);
    return best === null ? null : t('bestFmt', { t: formatClock(best) });
  }

  /**
   * Nombre corto de lo que hay que identificar, tomado de la propia clave y no
   * del diccionario: ahí el reto se llama «Variedad Vista», que encaja en una
   * tarjeta pero no dentro de una frase —«se desbloquea al identificar
   * Variedad Vista»—. En cursiva, como el resto de nombres.
   */
  function nameOf(challengeId: string | undefined): string {
    const challenge = definition.challenges.find((item) => item.id === challengeId);
    if (!challenge) return '';

    const target = challenge.key.species[challenge.key.targetSpeciesId];
    return target ? `*${resolveText(target.name, locale, FALLBACK_LOCALE)}*` : '';
  }

  /** Nota de estado bajo el nombre del jugador. */
  function playerNote(): string {
    const pending = board.find((status) => status.stage === 'running');
    if (pending) return t('usedPending');

    const done = board.filter((status) => status.stage === 'done').length;
    return t('progressFmt', { n: done, total: board.length });
  }
}
