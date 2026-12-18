import { compileKey } from '@wkg/game-engine';
import { localesOf } from '@wkg/i18n';
import { ADAPTIVE_CHALLENGE_KEYS, ADAPTIVE_COMMON_KEYS, SHARED_DEVICE_KEYS } from './copy';
import type { GameDefinition } from './types';

/**
 * Comprobaciones de integridad de un juego, más allá de lo que puede el tipo:
 * claves válidas, ids únicos y textos del reto extra presentes en todos los
 * idiomas.
 *
 * Se ejecuta solo en desarrollo (ver `GameRoute`): en producción el coste no
 * se justifica, porque un fallo aquí no llega a publicarse si se ha abierto el
 * juego una sola vez.
 */
export function validateGameDefinition(definition: GameDefinition<string>): string[] {
  const issues: string[] = [];
  const seen = new Set<string>();

  if (definition.challenges.length === 0) issues.push('El juego no declara ningún reto.');

  for (const challenge of definition.challenges) {
    if (seen.has(challenge.id)) issues.push(`Reto duplicado: "${challenge.id}".`);
    seen.add(challenge.id);

    try {
      compileKey(challenge.key);
    } catch (error) {
      issues.push(error instanceof Error ? error.message : String(error));
    }

    if (challenge.speciesColumns < 1)
      issues.push(`"${challenge.id}" declara ${challenge.speciesColumns} columnas.`);
    if (challenge.bonus)
      issues.push(...missingCopy(definition, prefixed(challenge.id, BONUS_KEYS)));
    if (definition.layout === 'adaptive')
      issues.push(...missingCopy(definition, prefixed(challenge.id, ADAPTIVE_CHALLENGE_KEYS)));
  }

  if (definition.layout === 'adaptive')
    issues.push(...missingCopy(definition, ADAPTIVE_COMMON_KEYS));
  if (definition.sharedDevice) issues.push(...missingCopy(definition, SHARED_DEVICE_KEYS));

  return issues;
}

const BONUS_KEYS = ['bonusKicker', 'bonusTitle', 'bonusSub', 'bonusCta'] as const;

function prefixed(challengeId: string, keys: readonly string[]): string[] {
  return keys.map((key) => `${challengeId}.${key}`);
}

function missingCopy(definition: GameDefinition<string>, keys: readonly string[]): string[] {
  const issues: string[] = [];

  for (const locale of localesOf(definition.i18n)) {
    // Por contrato los diccionarios son planos `clave -> texto`; el tipo
    // generado con plantillas no lo expresa como índice, de ahí la lectura.
    const dictionary = definition.i18n.dictionaries[locale] as unknown as
      Readonly<Record<string, string>> | undefined;
    for (const key of keys) {
      if (!dictionary?.[key]) {
        issues.push(`Falta el texto "${key}" en el idioma "${locale}".`);
      }
    }
  }
  return issues;
}
