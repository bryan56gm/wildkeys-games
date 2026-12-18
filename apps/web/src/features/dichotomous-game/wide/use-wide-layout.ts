import { useSyncExternalStore } from 'react';
import { useGameSession } from '../session-context';

/** Desde aquí empieza la maqueta de tablet: por debajo, el móvil de siempre. */
const WIDE_QUERY = '(min-width: 700px)';

function subscribe(onChange: () => void): () => void {
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

const isWideViewport = () => window.matchMedia(WIDE_QUERY).matches;

/**
 * ¿Toca la maqueta de tablet y ordenador?
 *
 * Solo en los juegos que la piden (`layout: 'adaptive'`) y con 700 px o más:
 * un juego de móvil sigue siendo de móvil en cualquier pantalla, y en un
 * móvil todos los juegos son el de siempre. Dentro de la maqueta grande, los
 * cortes finos (tablet horizontal, ordenador) los resuelve el CSS con
 * `@container`.
 */
export function useWideLayout(): boolean {
  const { definition } = useGameSession();
  const wide = useSyncExternalStore(subscribe, isWideViewport, () => false);
  return definition.layout === 'adaptive' && wide;
}
