/**
 * Contrato de textos de un juego de clave dicotómica.
 *
 * Todo juego de la plataforma debe aportar un diccionario que satisfaga
 * `GameCopy<C>`, donde `C` es la unión de sus retos. TypeScript avisa de
 * cualquier texto que falte antes de que llegue a pantalla.
 */

/** Textos comunes a cualquier juego, independientes de sus retos. */
export interface CommonCopy {
  /** Cabecera y portada del juego. */
  collab: string;
  homeTitle: string;
  homeSub: string;
  homeFoot: string;
  keyLabel: string;
  keyName: string;
  keySpecies: string;
  yourTarget: string;
  /** Etiqueta accesible de la marca, que vuelve a la portada. */
  homeLabel: string;
  /** Carrusel de retos de la portada, cuando hay más de uno. */
  challengesLabel: string;
  slideFmt: string;

  /** Patrocinador o colaborador (opcional en la definición, obligatorio aquí
   *  para que el copy exista si el juego lo activa). */
  sponsorTitle: string;
  sponsorSubtitle: string;
  sponsorDescription: string;

  /** Bienvenida. */
  welcomeTitle: string;
  welcomeBody: string;
  welcomeNote: string;
  welcomeBtn: string;

  /** Registro. */
  regKicker: string;
  regTitle: string;
  regBody: string;
  regWarn: string;
  regGo: string;
  nickPh: string;
  cancelLabel: string;
  errShort: string;
  errTaken: string;

  /** Acciones de portada, una por reto según en qué punto esté. */
  startLabel: string;
  /** Repetir un reto ya competido: se juega igual, pero ya no puntúa. */
  improveLabel: string;
  /** Repetir desde el final de reto, sin marca que mejorar todavía. */
  replayLabel: string;
  boardLabel: string;
  /** Enlace a wildkeys.io desde la portada. */
  wildkeysLabel: string;
  againLabel: string;
  resumeRun: string;
  savedTitle: string;
  seeBoard: string;
  rankFmt: string;
  usedPending: string;
  /** Estado de cada reto en la portada. */
  scoredNote: string;
  replayNote: string;
  markFmt: string;
  bestFmt: string;
  newBestTitle: string;
  newBestBody: string;
  lockedFmt: string;
  progressFmt: string;

  /** Salida de la partida. */
  exitLabel: string;
  exitTitle: string;
  exitBodyFree: string;
  exitBodyScored: string;
  exitConfirm: string;
  exitStay: string;

  /** Partida. */
  stepWord: string;
  trailTitle: string;
  backStep: string;
  zoomLabel: string;
  zoomHint: string;
  /** Controles del visor de fotos. */
  zoomInLabel: string;
  zoomOutLabel: string;
  closeLabel: string;
  failsFmt: string;

  /** Fallo. */
  failTitle: string;
  failBody: string;
  youGot: string;
  backToStep: string;
  retryLabel: string;
  resumeFmt: string;

  /** Victoria. */
  timeLabel: string;
  stepsLabel: string;
  failsLabelShort: string;
  failsOneShort: string;
  failsShortFmt: string;
  pathTitle: string;
  /** «6 pasos», junto al recorrido plegado del final. */
  stepsFmt: string;
  /** Encabeza las salidas del final de reto. */
  nextTitle: string;

  /** Cierre de marca. */
  /** Cierre de marca en la portada: invita, no explica. */
  wkHomeTitle: string;
  wkHomeBody: string;

  wkTitle: string;
  wkBody: string;
  wkCta: string;
  source: string;

  /** Clasificación. */
  boardTitle: string;
  boardBody: string;
  boardEmpty: string;
  backLabel: string;
  demoTag: string;
  youTag: string;
  /** Resumen de la marca propia en el marcador. */
  youAreLabel: string;
  positionFmt: string;
  findMeLabel: string;
  boardOffline: string;
  boardPending: string;
  retryUploadLabel: string;

  /** Carga inicial. */
  splashSub: string;
  splashLoading: string;
}

/** Textos que cada reto declara, por convención `<reto>.<clave>`. */
export type ChallengeCopyKey =
  | 'name'
  /** Pie bajo el nombre del objetivo en la portada ("Variedad de lúpulo de LO VILOT"). */
  | 'caption'
  | 'headerSub'
  | 'winTitle'
  | 'winBody'
  | 'fact'
  | 'suspects'
  | 'remainingFmt'
  | 'photoPlaceholder'
  | 'boardTab'
  | 'boardKicker';

/**
 * Textos con los que se ofrece un reto extra al ganar el anterior. Solo los
 * necesitan los retos marcados `bonus`, de ahí que sean opcionales en el tipo;
 * `validateGameDefinition()` comprueba en desarrollo que no falte ninguno.
 */
export type BonusCopyKey = 'bonusKicker' | 'bonusTitle' | 'bonusSub' | 'bonusCta';

/** Textos de todos los retos de un juego. */
export type ChallengeCopy<C extends string> = {
  [K in `${C}.${ChallengeCopyKey}`]: string;
} & {
  [K in `${C}.${BonusCopyKey}`]?: string;
};

/**
 * Textos de la maqueta de tablet y ordenador (`layout: 'adaptive'`) y de la
 * tablet compartida (`sharedDevice`). Opcionales en el tipo porque un juego
 * solo de móvil no los usa; `validateGameDefinition()` exige los que tocan.
 */
export interface AdaptiveCopy {
  /** Etiqueta visible del campo de nombre en el registro. */
  nickLabel?: string;
  /** Pasa de «¡Felicidades!» a la pantalla de después de ganar. */
  continueLabel?: string;
  /** Rótulo grande de la pantalla de victoria. */
  winHeadline?: string;
  /** «{name}, vas {n}.º de {total} en la clasificación». */
  winPositionFmt?: string;
  /** «sin fallos», en el resumen de la victoria. */
  noFailsShort?: string;
  /** Cierre corto de WildKeys tras el último reto. */
  wkShortBody?: string;
  /** Tablet compartida: cambiar de jugador en el mismo dispositivo. */
  newPlayerLabel?: string;
  newPlayerTitle?: string;
  newPlayerBody?: string;
  newPlayerConfirm?: string;
  /** «Juega: {name}», junto al botón de nuevo jugador. */
  playingAsFmt?: string;
  /** Instalar como app en la tablet: título, botón y pasos de Safari. */
  installTitle?: string;
  installAction?: string;
  installIosHint?: string;
}

/** Textos opcionales por reto: los que pide la maqueta grande. */
export type AdaptiveChallengeCopyKey =
  /** «Has identificado la variedad «Vista»», bajo «¡Felicidades!». */
  | 'winShort'
  /** Descripción breve del objetivo al final del camino correcto. */
  | 'pathNote'
  /** Texto del fallo propio del reto («otra especie» en vez de «otra variedad»). */
  | 'failBody';

export const ADAPTIVE_COMMON_KEYS = [
  'nickLabel',
  'continueLabel',
  'winHeadline',
  'winPositionFmt',
  'noFailsShort',
  'wkShortBody',
] as const satisfies readonly (keyof AdaptiveCopy)[];

export const SHARED_DEVICE_KEYS = [
  'newPlayerLabel',
  'newPlayerTitle',
  'newPlayerBody',
  'newPlayerConfirm',
  'playingAsFmt',
  'installTitle',
  'installAction',
  'installIosHint',
] as const satisfies readonly (keyof AdaptiveCopy)[];

export const ADAPTIVE_CHALLENGE_KEYS = [
  'winShort',
  'pathNote',
] as const satisfies readonly AdaptiveChallengeCopyKey[];

/** Diccionario completo de un juego. */
export type GameCopy<C extends string> = CommonCopy &
  AdaptiveCopy &
  ChallengeCopy<C> & { [K in `${C}.${AdaptiveChallengeCopyKey}`]?: string };
