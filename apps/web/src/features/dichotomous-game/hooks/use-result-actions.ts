import { useNavigate } from 'react-router';
import { useLeaderboard } from '@wkg/leaderboard';
import { rankedRows } from '../board-rows';
import { gamePaths } from '../routes/paths';
import { useGameSession } from '../session-context';

/**
 * Lo que se puede hacer al terminar un reto ganado: el puesto conseguido, el
 * reto extra que toca después y las salidas. Lo comparten la victoria y la
 * pantalla «después» de la maqueta grande, para que digan lo mismo.
 */
export function useResultActions(challengeId: string) {
  const { definition, t, player } = useGameSession();
  const navigate = useNavigate();
  const slug = definition.slug;
  const { entries } = useLeaderboard({ gameSlug: slug, challenge: challengeId, limit: 100 });

  const index = definition.challenges.findIndex((item) => item.id === challengeId);
  const bonus =
    index < 0 ? undefined : definition.challenges.slice(index + 1).find((item) => item.bonus);

  function play(id: string, scored: boolean, startedAt: number) {
    void navigate(gamePaths.play(slug, id), { state: { scored, startedAt } });
  }

  /** Puesto propio en la clasificación, si la marca llegó a ella. */
  function rank(scored: boolean): { n: number; total: number } | null {
    if (!scored) return null;
    const rows = rankedRows(entries, definition.demoScores ?? [], challengeId);
    const mine = rows.find((row) => row.mine);
    return mine ? { n: mine.rank, total: rows.length } : null;
  }

  return {
    bonus,
    rank,
    rankText(scored: boolean): string | null {
      const found = rank(scored);
      return found ? t('rankFmt', found) : null;
    },
    /** Acepta el reto extra. Puntúa si el jugador está registrado y no lo ha
     *  jugado aún; si no, es partida libre. */
    startBonus() {
      if (!bonus) return;
      const scored = !!player.player && !player.player.runs[bonus.id];
      const started = scored ? player.startRun(bonus.id) : null;
      play(bonus.id, scored, started?.runs[bonus.id]?.startedAt ?? Date.now());
    },
    playAgain: () => play(challengeId, false, Date.now()),
    board: (fromWin = false) =>
      void navigate(
        gamePaths.board(slug, challengeId),
        fromWin ? { state: { fromWin: challengeId } } : {}
      ),
    home: () => void navigate(gamePaths.home(slug)),
    after: () => void navigate(gamePaths.after(slug, challengeId)),
  };
}
