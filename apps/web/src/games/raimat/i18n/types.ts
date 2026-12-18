import type { GameCopy } from '@/features/dichotomous-game/copy';

/** Retos de Raimat: el lúpulo y, como extra, los carnívoros. */
export type RaimatChallenge = 'hop' | 'carn';

/** Diccionario completo del juego, con todas las claves que exige la plantilla. */
export type RaimatCopy = GameCopy<RaimatChallenge>;
