import { useNavigate } from 'react-router';
import { resolveText } from '@wkg/game-engine';
import { FALLBACK_LOCALE, useLocale } from '@/app/i18n/locale';
import { useHomeActions } from '../hooks/use-home-actions';
import { useInstallApp } from '../hooks/use-install-app';
import { useNicknameTaken } from '../hooks/use-taken-nicknames';
import { useSpeciesPhoto } from '../hooks/use-species-photo';
import { gamePaths } from '../routes/paths';
import { useGameSession } from '../session-context';
import { WideHomeScreen } from './WideHomeScreen';
import { WideRegistrationDialog } from './WideRegistrationDialog';

/**
 * Portada de tablet y ordenador. Mismas reglas que la de móvil
 * (`useHomeActions`), otra maqueta: un solo botón principal para el reto
 * principal y el extra en una línea debajo.
 */
export function WideHomeRoute({
  registering = false,
  onNewPlayer,
}: {
  registering?: boolean;
  onNewPlayer?: (() => void) | undefined;
}) {
  const { definition, t, mainChallenge } = useGameSession();
  const navigate = useNavigate();
  const { locale } = useLocale();
  const home = useHomeActions();
  const isNicknameTaken = useNicknameTaken(definition);
  const photoOf = useSpeciesPhoto();
  const installApp = useInstallApp();
  const slug = definition.slug;

  const main = home.statusOf(mainChallenge.id);
  const bonusChallenge = definition.challenges.find((challenge) => challenge.bonus);
  const bonus = bonusChallenge ? home.statusOf(bonusChallenge.id) : undefined;
  const target = mainChallenge.key.species[mainChallenge.key.targetSpeciesId];

  return (
    <>
      <WideHomeScreen
        copy={{
          title: t('homeTitle'),
          subtitle: t('homeSub'),
          action: main ? home.actionLabel(main) : t('startLabel'),
          note: main ? home.noteFor(main) : t('scoredNote'),
          sponsorName: definition.sponsor?.name ?? '',
          sponsorDescription: t('sponsorDescription'),
          foot: `${t('source')} ${t('homeFoot')}`,
        }}
        heroSrc={photoOf(mainChallenge.key.targetSpeciesId).src}
        heroAlt={target ? resolveText(target.name, locale, FALLBACK_LOCALE) : ''}
        sponsorLogoSrc={definition.sponsor?.logoSrc}
        bonus={
          bonus && bonusChallenge
            ? {
                kicker: t(`${bonusChallenge.id}.bonusKicker`),
                name: t(`${bonusChallenge.id}.name`),
                imageSrc: bonusChallenge.cutout ?? photoOf(bonusChallenge.key.targetSpeciesId).src,
                note:
                  bonus.stage === 'locked'
                    ? home.noteFor(bonus)
                    : t(`${bonusChallenge.id}.caption`),
                locked: bonus.stage === 'locked',
                action: home.actionLabel(bonus),
                onAction: () => home.start(bonus),
              }
            : undefined
        }
        player={
          home.record && onNewPlayer
            ? {
                label: t('playingAsFmt', { name: home.record.nickname }),
                newPlayer: t('newPlayerLabel'),
                onNewPlayer,
              }
            : undefined
        }
        install={
          definition.sharedDevice && installApp.mode !== 'none'
            ? {
                title: t('installTitle'),
                action: t('installAction'),
                hint: t('installIosHint'),
                mode: installApp.mode,
                onInstall: installApp.install,
              }
            : undefined
        }
        wildkeysHref={definition.externalCtaHref}
        onStart={() => main && home.start(main)}
      />

      <WideRegistrationDialog
        open={registering}
        onCancel={() => void navigate(gamePaths.home(slug), { replace: true })}
        onConfirm={home.register}
        isTaken={isNicknameTaken}
        copy={{
          kicker: t('regKicker'),
          title: t('regTitle'),
          body: t('regBody'),
          label: t('nickLabel'),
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
}
