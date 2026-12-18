import { useNavigate } from 'react-router';
import { ChallengeCard } from '../components/ChallengeCard';
import { RegistrationDialog } from '../components/RegistrationDialog';
import type { ChallengeStatus } from '../hooks/use-challenge-board';
import { useHomeActions } from '../hooks/use-home-actions';
import { useNicknameTaken } from '../hooks/use-taken-nicknames';
import { usePhotoViewer } from '../hooks/use-photo-viewer';
import { useSpeciesPhoto } from '../hooks/use-species-photo';
import { HomeScreen } from '../screens/HomeScreen';
import { useGameSession } from '../session-context';
import { gamePaths } from './paths';
import styles from '../GameApp.module.css';

/**
 * Portada del juego. El registro es una URL propia (`/registro`), así que el
 * botón «atrás» cierra el diálogo en vez de salirse del juego.
 */
export function HomeRoute({
  registering = false,
  onNewPlayer,
}: {
  registering?: boolean;
  /** Tablet compartida: pasa el dispositivo a la siguiente persona. */
  onNewPlayer?: (() => void) | undefined;
}) {
  const { definition, t, mainChallenge } = useGameSession();
  const navigate = useNavigate();
  const home = useHomeActions();
  const isNicknameTaken = useNicknameTaken(definition);
  const photoOf = useSpeciesPhoto();
  const viewer = usePhotoViewer();
  const slug = definition.slug;
  const record = home.record;

  return (
    <>
      <HomeScreen
        copy={{
          collab: t('collab'),
          title: t('homeTitle'),
          subtitle: t('homeSub'),
          foot: t('homeFoot'),
          keyLabel: t('keyLabel'),
          keyName: t('keyName'),
          keySpecies: t('keySpecies'),
          board: t('boardLabel'),
          wildkeysTitle: t('wkHomeTitle'),
          wildkeysBody: t('wkHomeBody'),
          wildkeysCta: t('wildkeysLabel'),
          sponsorTitle: t('sponsorTitle'),
          sponsorSubtitle: t('sponsorSubtitle'),
          sponsorDescription: t('sponsorDescription'),
          challengesLabel: t('challengesLabel'),
          slideLabel: (position, total) => t('slideFmt', { n: position, total }),
        }}
        sponsor={definition.sponsor}
        challenges={home.byUrgency(home.board).map(renderChallenge)}
        player={record ? { nickname: record.nickname, note: home.playerNote() } : null}
        newPlayer={
          record && onNewPlayer ? { label: t('newPlayerLabel'), onClick: onNewPlayer } : undefined
        }
        wildkeysHref={definition.externalCtaHref}
        onBoard={() => void navigate(gamePaths.board(slug, mainChallenge.id))}
      />
      <p className={styles.source}>{t('source')}</p>

      <RegistrationDialog
        open={registering}
        onCancel={() => void navigate(gamePaths.home(slug), { replace: true })}
        onConfirm={home.register}
        isTaken={isNicknameTaken}
        copy={{
          kicker: t('regKicker'),
          title: t('regTitle'),
          body: t('regBody'),
          placeholder: t('nickPh'),
          warning: t('regWarn'),
          confirm: t('regGo'),
          cancel: t('cancelLabel'),
          errorShort: t('errShort'),
          errorTaken: t('errTaken'),
        }}
      />
    </>
  );

  function renderChallenge(status: ChallengeStatus) {
    const { challenge, stage } = status;
    const targetId = challenge.key.targetSpeciesId;

    return (
      <ChallengeCard
        key={challenge.id}
        copy={{
          kicker: challenge.bonus ? t(`${challenge.id}.bonusKicker`) : t('yourTarget'),
          name: t(`${challenge.id}.name`),
          caption: t(`${challenge.id}.caption`),
          photoLabel: t(`${challenge.id}.photoPlaceholder`),
          zoomLabel: t('zoomLabel'),
          action: home.actionLabel(status),
          note: home.noteFor(status),
          best: home.bestNote(challenge.id),
        }}
        photo={photoOf(targetId)}
        stage={stage}
        photoFit={home.board.length > 1 ? 'fixed' : 'adaptive'}
        onViewPhoto={() => viewer.open(targetId)}
        onAction={() => home.start(status)}
      />
    );
  }
}
