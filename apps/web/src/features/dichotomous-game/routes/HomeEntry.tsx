import { useState } from 'react';
import { ConfirmDialog } from '@wkg/ui';
import { useNewPlayer } from '../hooks/use-new-player';
import { useGameSession } from '../session-context';
import { useWideLayout } from '../wide/use-wide-layout';
import { WideHomeRoute } from '../wide/WideHomeRoute';
import { HomeRoute } from './HomeRoute';

/**
 * Portada: la de móvil o la de tablet y ordenador, según el juego y el ancho.
 * En una tablet compartida añade «Nuevo jugador», con confirmación: pasar el
 * dispositivo sin querer dejaría a alguien sin su intento a medias.
 */
export function HomeEntry({ registering = false }: { registering?: boolean }) {
  const { definition, t } = useGameSession();
  const wide = useWideLayout();
  const startNewPlayer = useNewPlayer(definition.slug);
  const [confirming, setConfirming] = useState(false);
  const onNewPlayer = definition.sharedDevice ? () => setConfirming(true) : undefined;

  return (
    <>
      {wide ? (
        <WideHomeRoute registering={registering} onNewPlayer={onNewPlayer} />
      ) : (
        <HomeRoute registering={registering} onNewPlayer={onNewPlayer} />
      )}
      {definition.sharedDevice ? (
        <ConfirmDialog
          open={confirming}
          onConfirm={startNewPlayer}
          onCancel={() => setConfirming(false)}
          copy={{
            title: t('newPlayerTitle'),
            body: t('newPlayerBody'),
            confirm: t('newPlayerConfirm'),
            cancel: t('cancelLabel'),
          }}
        />
      ) : null}
    </>
  );
}
