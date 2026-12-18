import { describe, expect, it } from 'vitest';
import { compileKey, targetSpecies } from '@wkg/game-engine';
import { localesOf } from '@wkg/i18n';
import { validateGameDefinition, type AnyGameDefinition } from '@/features/dichotomous-game';
import { SUPPORTED_LOCALES } from '@/app/i18n/locale';
import { raimatGame } from '..';
import { ca } from '../i18n/ca';

/**
 * El contenido del juego es dato, y como tal se verifica: una clave rota o un
 * texto sin traducir tienen que fallar aquí, no en el móvil de un asistente al
 * evento.
 */
describe('definición del juego Raimat Natura', () => {
  it('pasa la validación completa', () => {
    // Igual que en el catálogo, el juego se comprueba con su forma genérica
    // (ver `registerGame` en games/registry.ts).
    expect(validateGameDefinition(raimatGame as unknown as AnyGameDefinition)).toEqual([]);
  });

  it('declara los tres idiomas de la plataforma', () => {
    expect([...localesOf(raimatGame.i18n)].sort()).toEqual([...SUPPORTED_LOCALES].sort());
  });

  it('traduce todas las claves en todos los idiomas', () => {
    const expected = Object.keys(ca);

    for (const locale of localesOf(raimatGame.i18n)) {
      const dictionary = raimatGame.i18n.dictionaries[locale] as unknown as Record<string, string>;
      const missing = expected.filter((key) => !dictionary[key]?.trim());
      expect({ locale, missing }).toEqual({ locale, missing: [] });
    }
  });
});

describe('fotografías', () => {
  /**
   * Ya no falta ninguna. La lista se queda —vacía— porque es el sitio donde
   * apuntar una especie nueva mientras no llega su foto, y el test exige que
   * se vuelva a vaciar cuando llegue.
   */
  const PENDIENTES: readonly string[] = [];

  it('cada especie de cada clave tiene su foto', () => {
    const sinFoto: string[] = [];
    for (const challenge of raimatGame.challenges) {
      for (const id of Object.keys(challenge.key.species)) {
        if (!raimatGame.speciesPhotos?.[id]) sinFoto.push(id);
      }
    }
    expect(sinFoto.sort()).toEqual([...PENDIENTES].sort());
  });

  it('no hay fotos que no correspondan a ninguna especie', () => {
    const conocidas = new Set(
      raimatGame.challenges.flatMap((challenge) => Object.keys(challenge.key.species))
    );
    const huerfanas = Object.keys(raimatGame.speciesPhotos ?? {}).filter(
      (id) => !conocidas.has(id)
    );
    expect(huerfanas).toEqual([]);
  });
});

describe('claves', () => {
  /**
   * Las claves son las de LO VILOT (sus tests fijan la estructura rama a
   * rama); aquí basta con comprobar que se identifican como de este juego y
   * que llevan al mismo objetivo.
   */
  it('reutiliza las claves de LO VILOT con id propio', () => {
    const [hop, carn] = raimatGame.challenges;
    expect(hop?.key.id).toBe('raimat.hop');
    expect(carn?.key.id).toBe('raimat.carn');
    expect(targetSpecies(compileKey(hop!.key)).id).toBe('vista');
    expect(targetSpecies(compileKey(carn!.key)).scientificName).toBe('Martes martes');
  });
});
