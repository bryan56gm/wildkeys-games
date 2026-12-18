import { Navigate, useParams } from 'react-router';
import { compileKey, resolvedTrail, resolveText, targetSpecies } from '@wkg/game-engine';
import { FALLBACK_LOCALE, useLocale } from '@/app/i18n/locale';
import { formatClock } from '@/lib/format/time';
import { BonusOffer } from '../components/BonusOffer';
import { optionalText, useBonusCopy, useChallengeCopy } from '../hooks/use-game-copy';
import { usePhotoViewer } from '../hooks/use-photo-viewer';
import { useResultActions } from '../hooks/use-result-actions';
import { useSpeciesPhoto } from '../hooks/use-species-photo';
import { WinScreen } from '../screens/WinScreen';
import { useGameSession } from '../session-context';
import { useWideLayout } from '../wide/use-wide-layout';
import { WideWinScreen } from '../wide/WideWinScreen';
import { gamePaths } from './paths';

/**
 * El resultado de un reto ganado, en su propia URL.
 *
 * Tiene ruta propia —y no es la última pantalla de la partida— porque es lo
 * que permite recargar sin perderlo: antes el resultado vivía en memoria, y
 * recargar ahí devolvía al jugador a una partida nueva con el cronómetro en
 * marcha. Aquí se lee de lo guardado, así que aguanta la recarga, el botón
 * «atrás» y volver horas después.
 */
export function ResultRoute() {
  const { challengeId = '' } = useParams();
  const { definition, t, player, results, challengeById } = useGameSession();
  const { locale } = useLocale();
  const wide = useWideLayout();
  const photoOf = useSpeciesPhoto();
  const viewer = usePhotoViewer();
  const slug = definition.slug;

  const challenge = challengeById(challengeId);
  const result = results.resultOf(challengeId);
  const copy = useChallengeCopy(t, challengeId || definition.challenges[0]!.id);
  const actions = useResultActions(challengeId);
  const bonus = actions.bonus;
  const bonusCopy = useBonusCopy(t, bonus?.id ?? challengeId);

  if (!challenge || !result) return <Navigate to={gamePaths.home(slug)} replace />;

  const compiled = compileKey(challenge.key);
  const target = targetSpecies(compiled);

  if (wide) {
    const rank = actions.rank(result.scored);
    const nickname = player.player?.nickname;
    const [before = '', after = ''] = t('winPositionFmt', {
      n: rank?.n ?? 0,
      total: rank?.total ?? 0,
    }).split('{name}');
    const fails =
      result.fails === 0
        ? t('noFailsShort')
        : result.fails === 1
          ? t('failsOneShort')
          : t('failsShortFmt', { n: result.fails });

    return (
      <WideWinScreen
        copy={{
          headline: t('winHeadline'),
          subtitle: optionalText(t, `${challengeId}.winShort`, `${challengeId}.winTitle`),
          position: rank && nickname ? { before, name: nickname, after } : null,
          summary: `${t('stepsFmt', { n: result.trail.length })}, ${fails}`,
          continueLabel: t('continueLabel'),
          boardLabel: t('boardLabel'),
        }}
        time={formatClock(result.elapsedMs)}
        photo={photoOf(compiled.key.targetSpeciesId)}
        photoLabel={t('zoomLabel')}
        wholeAnimal={challenge.photoFit === 'contain'}
        onViewPhoto={() => viewer.open(compiled.key.targetSpeciesId)}
        onContinue={actions.after}
        onBoard={() => actions.board(true)}
      />
    );
  }

  return (
    <WinScreen
      copy={{
        title: copy.winTitle,
        body: copy.winBody,
        fact: copy.fact,
        timeLabel: t('timeLabel'),
        stepsLabel: t('stepsLabel'),
        failsLabel: t('failsLabelShort'),
        savedTitle: t('savedTitle'),
        seeBoard: t('seeBoard'),
        rank: actions.rankText(result.scored),
        newBestTitle: t('newBestTitle'),
        newBestBody: t('newBestBody'),
        pathTitle: t('pathTitle'),
        pathNote: t('stepsFmt', { n: result.trail.length }),
        nextTitle: t('nextTitle'),
        boardLabel: t('boardLabel'),
        againLabel: t('againLabel'),
        homeLabel: t('backLabel'),
        outroTitle: t('wkTitle'),
        outroBody: t('wkBody'),
        outroCta: t('wkCta'),
        source: t('source'),
      }}
      locale={locale}
      target={{
        photo: photoOf(compiled.key.targetSpeciesId),
        photoLabel: copy.photoPlaceholder,
        name: resolveText(target.name, locale, FALLBACK_LOCALE),
        scientificName: target.scientificName,
      }}
      stats={{
        time: formatClock(result.elapsedMs),
        steps: result.trail.length,
        fails: result.fails,
      }}
      savedAs={result.scored ? (player.player?.nickname ?? null) : null}
      beatenBest={result.beatenBest}
      path={resolvedTrail(compiled, result.trail)}
      outroHref={definition.externalCtaHref}
      bonus={
        bonus ? (
          <BonusOffer
            copy={bonusCopy}
            photo={photoOf(bonus.key.targetSpeciesId)}
            scientificName={bonus.key.species[bonus.key.targetSpeciesId]?.scientificName ?? ''}
            onAccept={actions.startBonus}
          />
        ) : undefined
      }
      onViewPhoto={() => viewer.open(compiled.key.targetSpeciesId)}
      onBoard={() => actions.board()}
      onHome={actions.home}
      onPlayAgain={actions.playAgain}
    />
  );
}
