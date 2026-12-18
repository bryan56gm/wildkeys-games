import type { DichotomousKey } from '@wkg/game-engine';
import type { Locale } from '@/app/i18n/locale';
import { carnivoreKey } from '../../lovilot/content/carnivore-key';
import { hopKey } from '../../lovilot/content/hop-key';

/**
 * Las claves de Raimat son las mismas que las de LO VILOT —el lúpulo de LO
 * VILOT y los carnívoros terrestres—: el evento cambia de anfitrión, no de
 * contenido. Se reutilizan en lugar de copiarse para que una corrección de la
 * clave llegue a los dos juegos a la vez.
 *
 * Solo cambia el `id`, que identifica la clave dentro de su juego.
 */
export const raimatHopKey: DichotomousKey<Locale> = { ...hopKey, id: 'raimat.hop' };
export const raimatCarnivoreKey: DichotomousKey<Locale> = { ...carnivoreKey, id: 'raimat.carn' };
