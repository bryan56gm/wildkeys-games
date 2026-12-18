import { useEffect } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import {
  currentNode,
  currentStepLabel,
  progressRatio,
  reachableSpecies,
  resolveText,
  speciesById,
  speciesInPlay,
  targetSpecies,
} from '@wkg/game-engine';
import { FALLBACK_LOCALE } from '@/app/i18n/locale';
import { useLocale } from '@/app/i18n/locale';
import { optionalText, useChallengeCopy } from '../hooks/use-game-copy';
import { useFinishRun } from '../hooks/use-finish-run';
import { usePhotoViewer } from '../hooks/use-photo-viewer';
import { useSpeciesPhoto } from '../hooks/use-species-photo';
import { FailScreen } from '../screens/FailScreen';
import { PlayScreen, type PlayScreenProps } from '../screens/PlayScreen';
import { useWideLayout } from '../wide/use-wide-layout';
import { WideFailScreen } from '../wide/WideFailScreen';
import { WidePlayScreen } from '../wide/WidePlayScreen';
import { useGameSession } from '../session-context';
import { gamePaths } from './paths';

/**
 * La partida: jugar, fallar y ganar. El estado vive en la sesión, no aquí, así
 * que ir al marcador y volver con «atrás» no la destruye.
 */
export function PlayRoute() {
  const { challengeId = '' } = useParams();
  const { definition, t, activeRun, begin, dispatch, challengeById } = useGameSession();
  const { locale } = useLocale();
  const navigate = useNavigate();
  const location = useLocation();
  const { finish } = useFinishRun();
  const photoOf = useSpeciesPhoto();
  const viewer = usePhotoViewer();
  const wide = useWideLayout();
  const slug = definition.slug;

  /**
   * Cómo arranca la partida.
   *
   * Quien navega hasta aquí adjunta si la partida puntúa y desde cuándo corre
   * el reloj; entrar por la URL a pelo (o recargar) da una partida libre.
   *
   * Va en el estado de la navegación y no en una llamada aparte a propósito:
   * antes se arrancaba la partida y **después** se navegaba, y entre ambas
   * cosas había un render donde la ruta y la partida no coincidían. Este efecto
   * lo interpretaba como «hay que empezar una nueva» y la reemplazaba por una
   * libre — por eso las marcas del reto extra nunca llegaban a la clasificación.
   */
  const intent = location.state as { scored?: boolean; startedAt?: number } | null;
  const challenge = challengeById(challengeId);
  /*
   * Se arranca cuando la partida en memoria no es la de esta URL, y también
   * cuando llega una navegación con un cronómetro distinto: eso es «empezar de
   * nuevo» —modo libre, o el reto extra— frente a «volver aquí», que llega sin
   * estado (atrás desde el marcador) y debe encontrar la partida como estaba.
   */
  const needsStart =
    !!challenge &&
    (activeRun?.challenge.id !== challengeId ||
      (intent?.startedAt !== undefined && activeRun.startedAt !== intent.startedAt));
  useEffect(() => {
    if (!needsStart || !challenge) return;
    begin(challenge, intent?.scored ?? false, intent?.startedAt ?? Date.now());
  }, [begin, challenge, needsStart, intent?.scored, intent?.startedAt]);

  const copy = useChallengeCopy(t, challengeId || definition.challenges[0]!.id);

  /*
   * Ganar cierra la partida y lleva al resultado, que tiene URL propia. Se
   * reemplaza la entrada del historial: «atrás» desde el resultado devuelve a
   * la portada, no a una partida ya terminada.
   */
  const status = activeRun?.state.status;
  useEffect(() => {
    // `needsStart` manda: cuando se vuelve a jugar el mismo reto, la partida
    // ganada sigue un render más en memoria. Sin esta guarda, el efecto la
    // toma por la de esta URL y devuelve al resultado en bucle.
    if (needsStart || !activeRun || activeRun.challenge.id !== challengeId) return;
    if (status !== 'won') return;
    finish(Date.now() - activeRun.startedAt, activeRun.state.fails);
    void navigate(gamePaths.result(slug, activeRun.challenge.id), { replace: true });
  }, [activeRun, challengeId, finish, navigate, needsStart, slug, status]);

  if (!challenge) return <Navigate to={gamePaths.home(slug)} replace />;
  if (!activeRun || activeRun.challenge.id !== challengeId) return null;

  const { compiled, state } = activeRun;
  const target = targetSpecies(compiled);
  const targetName = resolveText(target.name, locale, FALLBACK_LOCALE);
  const photo = {
    photo: photoOf(compiled.key.targetSpeciesId),
    photoLabel: copy.photoPlaceholder,
    name: targetName,
    scientificName: target.scientificName,
  };

  if (state.status === 'failed' && state.wrongSpeciesId) {
    const wrong = speciesById(compiled, state.wrongSpeciesId);
    const failCopy = {
      title: t('failTitle'),
      body: optionalText(t, `${challengeId}.failBody`, 'failBody'),
      youGot: t('youGot'),
      backToStep: t('backToStep'),
      resumeNote: t('resumeFmt', { n: currentStepLabel(compiled, state) }),
      retry: t('retryLabel'),
    };
    const wrongName = resolveText(wrong.name, locale, FALLBACK_LOCALE);
    const retry = () => dispatch({ type: 'DISMISS_FAILURE' });

    if (wide) {
      return (
        <WideFailScreen
          copy={failCopy}
          wholeAnimal={challenge.photoFit === 'contain'}
          stepLabel={currentStepLabel(compiled, state)}
          wrong={{
            name: wrongName,
            scientificName: wrong.scientificName,
            photo: photoOf(wrong.id),
            onView: () => viewer.open(wrong.id),
          }}
          target={{
            ...photo,
            kicker: t('yourTarget'),
            onView: () => viewer.open(compiled.key.targetSpeciesId),
          }}
          onRetry={retry}
        />
      );
    }

    return (
      <FailScreen
        wrongPhoto={photoOf(wrong.id)}
        onViewPhoto={() => viewer.open(wrong.id)}
        copy={failCopy}
        wrong={{ name: wrongName, scientificName: wrong.scientificName }}
        onRetry={retry}
      />
    );
  }

  const playProps: PlayScreenProps = {
    copy: {
      yourTarget: t('yourTarget'),
      stepWord: t('stepWord'),
      zoomLabel: t('zoomLabel'),
      suspects: copy.suspects,
      remaining: copy.remaining(reachableSpecies(compiled, state.nodeId).length),
      trailTitle: t('trailTitle'),
      undo: t('backStep'),
      fails: state.fails > 0 ? t('failsFmt', { n: state.fails }) : null,
      progressLabel: t('keyLabel'),
    },
    locale,
    target: photo,
    stepLabel: currentStepLabel(compiled, state),
    progress: progressRatio(compiled, state),
    species: speciesInPlay(compiled, state),
    speciesColumns: challenge.speciesColumns,
    nodeTitle: resolveText(currentNode(compiled, state).title, locale, FALLBACK_LOCALE),
    options: currentNode(compiled, state).options,
    trail: state.trail,
    onPick: (optionIndex) => dispatch({ type: 'PICK', optionIndex }),
    onUndo: () => dispatch({ type: 'UNDO' }),
    onZoom: () => viewer.open(compiled.key.targetSpeciesId),
  };

  return wide ? (
    <WidePlayScreen {...playProps} wholeAnimal={challenge.photoFit === 'contain'} />
  ) : (
    <PlayScreen {...playProps} />
  );
}
