import type { GameDefinition } from '@/features/dichotomous-game/types';
import { speciesPhotos } from '../lovilot/species-photos';
import martenCutout from './assets/marta-silueta.webp';
import raimatLogo from './assets/raimat-logo.webp';
import { raimatCarnivoreKey, raimatHopKey } from './content/keys';
import { raimatBundle, type RaimatChallenge } from './i18n';
import theme from './theme.module.css';

/**
 * WildKeys × Raimat Natura — el mismo juego que LO VILOT, para otro evento.
 *
 * En móvil es idéntico; en tablet y ordenador estrena la maqueta grande
 * (`layout: 'adaptive'`). Se juega en una tablet compartida del estand, así
 * que ofrece «Nuevo jugador» para que cada persona tenga su intento.
 *
 * Las fotos de las especies son las mismas que las de LO VILOT y se toman de
 * allí: duplicarlas solo haría el precache el doble de pesado.
 */
export const raimatGame: GameDefinition<RaimatChallenge> = {
  slug: 'raimat',
  themeClass: theme.theme ?? '',
  i18n: raimatBundle,
  externalCtaHref: 'https://wildkeys.io',
  splashDurationMs: 8_200,
  layout: 'adaptive',
  sharedDevice: true,

  sponsor: {
    name: 'Raimat Natura',
    logoSrc: raimatLogo,
  },

  speciesPhotos,

  challenges: [
    { id: 'hop', key: raimatHopKey, speciesColumns: 3 },
    {
      id: 'carn',
      key: raimatCarnivoreKey,
      speciesColumns: 4,
      bonus: true,
      cutout: martenCutout,
      photoFit: 'contain',
    },
  ],

  demoScores: [],
};

export default raimatGame;
