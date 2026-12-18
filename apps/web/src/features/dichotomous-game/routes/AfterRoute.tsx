import { Navigate, useParams } from 'react-router';
import { compileKey, resolvedTrail, resolveText, targetSpecies } from '@wkg/game-engine';
import { useLeaderboardService, useOfflineQueue } from '@wkg/leaderboard';
import { FALLBACK_LOCALE, useLocale } from '@/app/i18n/locale';
import { optionalText, useBonusCopy } from '../hooks/use-game-copy';
import { useResultActions } from '../hooks/use-result-actions';
import { useSpeciesPhoto } from '../hooks/use-species-photo';
import { useGameSession } from '../session-context';
import { useWideLayout } from '../wide/use-wide-layout';
import { WideAfterScreen, type WideNext } from '../wide/WideAfterScreen';
import { gamePaths } from './paths';

/**
 * «Y ahora qué», tras ganar en tablet y ordenador: el camino correcto y lo
 * que sigue. Es una subruta del resultado para que «atrás» vuelva a la
 * victoria. En el móvil todo eso ya está en el resultado, así que se redirige.
 */
export function AfterRoute() {
  const { challengeId = '' } = useParams();
  const { definition, t, results, challengeById } = useGameSession();
  const { locale } = useLocale();
  const wide = useWideLayout();
  const photoOf = useSpeciesPhoto();
  const queue = useOfflineQueue();
  const service = useLeaderboardService();
  const actions = useResultActions(challengeId);
  const bonusCopy = useBonusCopy(t, actions.bonus?.id ?? challengeId);
  const slug = definition.slug;

  const challenge = challengeById(challengeId);
  const result = results.resultOf(challengeId);

  if (!challenge || !result) return <Navigate to={gamePaths.home(slug)} replace />;
  if (!wide) return <Navigate to={gamePaths.result(slug, challengeId)} replace />;

  const compiled = compileKey(challenge.key);
  const target = targetSpecies(compiled);
  const text = (value: Parameters<typeof resolveText>[0]) =>
    resolveText(value, locale, FALLBACK_LOCALE);

  const notices = [
    result.beatenBest ? `${t('newBestTitle')} ${t('newBestBody')}` : null,
    // Solo con base de datos: en modo local no hay envío que esperar.
    service.enabled && queue.pending.some((item) => item.gameSlug === slug)
      ? t('boardPending')
      : null,
  ].filter((notice): notice is string => !!notice);

  const bonus = actions.bonus;
  const next: WideNext = bonus
    ? {
        kind: 'bonus',
        cutout: bonus.cutout,
        cutoutLabel: bonusCopy.name,
        kicker: bonusCopy.kicker,
        title: bonusCopy.title,
        body: bonusCopy.subtitle,
        cta: bonusCopy.cta,
        onAccept: actions.startBonus,
      }
    : {
        kind: 'outro',
        title: t('wkTitle'),
        body: optionalText(t, 'wkShortBody', 'wkBody'),
        cta: t('wkCta'),
        href: definition.externalCtaHref,
      };

  return (
    <WideAfterScreen
      copy={{
        pathTitle: t('pathTitle'),
        again: t('againLabel'),
        board: t('boardLabel'),
        home: t('backLabel'),
      }}
      steps={resolvedTrail(compiled, result.trail).map(({ option }) => ({
        tag: option.tag,
        text: text(option.text),
      }))}
      notices={notices}
      target={{
        name: text(target.name),
        note: optionalText(t, `${challengeId}.pathNote`, `${challengeId}.fact`),
        photo: photoOf(compiled.key.targetSpeciesId),
      }}
      wholeAnimal={challenge.photoFit === 'contain'}
      next={next}
      onAgain={actions.playAgain}
      onBoard={() => actions.board()}
      onHome={actions.home}
    />
  );
}
