import { useCallback } from 'react';
import { useLeaderboardService } from '@wkg/leaderboard';
import { createSafeStorage, namespaced } from '@/lib/storage/safe-storage';
import { gamePaths } from '../routes/paths';

/**
 * Lo que este dispositivo recuerda de quien está jugando. Se olvida al pasar
 * la tablet a la siguiente persona; la bienvenida y el idioma se quedan,
 * porque son del dispositivo y no del jugador.
 */
const PLAYER_KEYS = ['player', 'results', 'paths', 'bests'] as const;

/**
 * «Nuevo jugador» en una tablet compartida.
 *
 * Para la clasificación, la persona siguiente es otro dispositivo: se renueva
 * la identidad, así tiene su propio intento puntuable y su fila marcada como
 * «tú». Las marcas de antes no se tocan, ni siquiera las que esperan conexión:
 * cada una sube con la identidad de quien la jugó.
 *
 * Termina recargando la portada a propósito: deja a cero todo lo que vive en
 * memoria —partida, resultado, cronómetro— sin tener que ir avisando pieza a
 * pieza. El juego está precacheado, así que recarga también sin red.
 */
export function useNewPlayer(gameSlug: string): () => void {
  const leaderboard = useLeaderboardService();

  return useCallback(() => {
    const store = namespaced(createSafeStorage('local'), `wk.${gameSlug}`);
    for (const key of PLAYER_KEYS) store.remove(key);
    leaderboard.renewDeviceId();
    window.location.assign(gamePaths.home(gameSlug));
  }, [gameSlug, leaderboard]);
}
