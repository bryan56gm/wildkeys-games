import type { ReactNode } from 'react';
import { Outlet, useLoaderData, useMatch, useNavigate } from 'react-router';
import { useOfflineQueue } from '@wkg/leaderboard';
import { ConfirmDialog } from '@wkg/ui';
import { GameHeader } from './components/GameHeader';
import { SpeciesPhotoViewer } from './components/SpeciesPhotoViewer';
import { WelcomeDialog } from './components/WelcomeDialog';
import { useChallengeCopy } from './hooks/use-game-copy';
import { useExitRun } from './hooks/use-exit-run';
import { useOnceFlag } from './hooks/use-once-flags';
import { SplashScreen } from './screens/SplashScreen';
import { gamePaths, gameRoutePatterns } from './routes/paths';
import { GameSessionProvider, useGameSession } from './session-context';
import type { AnyGameDefinition } from './types';
import { useWideLayout } from './wide/use-wide-layout';
import { WideFrame, type WideBackdrop } from './wide/WideFrame';
import dialogs from './wide/WideDialogs.module.css';
import styles from './GameApp.module.css';

const DEFAULT_SPLASH_MS = 8_200;

/**
 * Marco de un juego: carga, cabecera, bienvenida y estado compartido. Las
 * pantallas concretas las pone el router en el `<Outlet>`.
 */
export function GameLayout() {
  const definition = useLoaderData<AnyGameDefinition>();

  return (
    <GameSessionProvider definition={definition}>
      <GameFrame />
    </GameSessionProvider>
  );
}

function GameFrame() {
  const { definition, t, activeRun } = useGameSession();
  const splash = useOnceFlag(definition.slug, 'splash', 'session');
  const welcome = useOnceFlag(definition.slug, 'welcome', 'local');
  const exitRun = useExitRun();
  /**
   * Estar jugando es estar en la URL de la partida, no que quede un objeto en
   * memoria. Derivarlo del objeto dejaba el reloj corriendo en la portada
   * después de salir, porque la partida abandonada sigue ahí hasta que otra la
   * reemplaza — y es la URL, no la memoria, lo que el jugador ve.
   */
  const playing = !!useMatch(`/:gameSlug/${gameRoutePatterns.play}`);
  const runInPlay = playing ? activeRun : null;
  const wide = useWideLayout();
  const screen = useScreen();
  const navigate = useNavigate();
  useOfflineQueue(); // vacía la cola de marcas en cuanto vuelve la conexión

  const activeCopy = useChallengeCopy(t, activeRun?.challenge.id ?? definition.challenges[0]!.id);

  if (!splash.done) {
    return (
      <SplashScreen
        durationMs={definition.splashDurationMs ?? DEFAULT_SPLASH_MS}
        onDone={splash.markDone}
        sponsorName={definition.sponsor?.name ?? 'WildKeys'}
        sponsorLogoSrc={definition.sponsor?.logoSrc}
        subtitle={t('splashSub')}
        loadingLabel={t('splashLoading')}
      />
    );
  }

  const clock = runInPlay
    ? {
        startedAt: runInPlay.finishedMs === null ? runInPlay.startedAt : null,
        frozenMs: runInPlay.finishedMs ?? 0,
      }
    : undefined;

  const frame: ReactNode = wide ? (
    <WideFrame
      backdrop={screen.backdrop}
      subtitle={screen.challengeSub && activeRun ? activeCopy.headerSub : t('collab')}
      homeLabel={t('homeLabel')}
      onHome={exitRun.requestExit}
      clock={clock}
      onExit={runInPlay ? exitRun.requestExit : undefined}
      exitLabel={t('exitLabel')}
      board={
        screen.home
          ? {
              label: t('boardLabel'),
              onClick: () =>
                void navigate(gamePaths.board(definition.slug, definition.challenges[0]!.id)),
            }
          : undefined
      }
      showLanguages={!runInPlay && screen.backdrop !== 'win'}
      languageLabel={t('boardTitle')}
    >
      <Outlet />
    </WideFrame>
  ) : (
    <div className={styles.canvas}>
      <GameHeader
        subtitle={runInPlay ? activeCopy.headerSub : t('collab')}
        languageLabel={t('boardTitle')}
        showLanguages={!runInPlay}
        onHome={exitRun.requestExit}
        homeLabel={t('homeLabel')}
        onExit={runInPlay ? exitRun.requestExit : undefined}
        exitLabel={t('exitLabel')}
        clock={clock}
      />
      <Outlet />
    </div>
  );

  return (
    <div className={wide ? definition.themeClass : `${styles.root} ${definition.themeClass}`}>
      {frame}

      <SpeciesPhotoViewer className={wide ? dialogs.viewer : undefined} />

      <ConfirmDialog
        open={exitRun.confirming}
        onConfirm={exitRun.exit}
        onCancel={exitRun.stay}
        tone={exitRun.scored ? 'warning' : 'plain'}
        className={wide ? dialogs.confirm : undefined}
        copy={{
          title: t('exitTitle'),
          body: exitRun.scored ? t('exitBodyScored') : t('exitBodyFree'),
          confirm: t('exitConfirm'),
          cancel: t('exitStay'),
        }}
      />

      <WelcomeDialog
        open={!welcome.done && !playing}
        onDismiss={welcome.markDone}
        copy={{
          title: t('welcomeTitle'),
          body: t('welcomeBody'),
          note: t('welcomeNote'),
          button: t('welcomeBtn'),
        }}
      />
    </div>
  );
}

/**
 * En qué pantalla está el juego, para que la maqueta grande ponga el fondo y
 * la cabecera que toca. La pantalla es la URL, igual que la partida.
 */
function useScreen(): { backdrop: WideBackdrop; home: boolean; challengeSub: boolean } {
  const index = useMatch('/:gameSlug');
  const register = useMatch(`/:gameSlug/${gameRoutePatterns.register}`);
  const play = useMatch(`/:gameSlug/${gameRoutePatterns.play}`);
  const result = useMatch(`/:gameSlug/${gameRoutePatterns.result}`);
  const after = useMatch(`/:gameSlug/${gameRoutePatterns.after}`);
  const board = useMatch(`/:gameSlug/${gameRoutePatterns.board}`);
  const boardChallenge = useMatch(`/:gameSlug/${gameRoutePatterns.boardChallenge}`);

  const backdrop: WideBackdrop = result
    ? 'win'
    : after
      ? 'after'
      : board || boardChallenge
        ? 'board'
        : 'plain';

  return { backdrop, home: !!(index || register), challengeSub: !!(play || result) };
}
