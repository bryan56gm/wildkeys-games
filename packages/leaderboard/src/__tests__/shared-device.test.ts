import { describe, expect, it } from 'vitest';
import { renewDeviceId, resolveDeviceId } from '../device.js';
import { mergeWithPending } from '../ranking.js';
import { createLeaderboardService } from '../service.js';
import type { KeyValueStore } from '../types.js';

/**
 * Tablet compartida: varias personas juegan en el mismo dispositivo, y cada
 * una tiene que verse como «tú» solo en su propia marca.
 */
function memoryStore(): KeyValueStore {
  const data = new Map<string, string>();
  return {
    read: (key) => data.get(key) ?? null,
    write: (key, value) => void data.set(key, value),
    remove: (key) => void data.delete(key),
  };
}

const draft = (nickname: string) => ({
  gameSlug: 'raimat',
  challenge: 'hop',
  nickname,
  elapsedMs: 40_000,
  fails: 0,
});

describe('identidad renovable', () => {
  it('renovar cambia la identidad y la deja guardada', () => {
    const store = memoryStore();
    const first = resolveDeviceId(store);
    const second = renewDeviceId(store);
    expect(second).not.toBe(first);
    expect(resolveDeviceId(store)).toBe(second);
  });

  it('cada marca en cola guarda la identidad de quien la jugó', async () => {
    const store = memoryStore();
    const service = createLeaderboardService({
      connect: null,
      store,
      deviceId: resolveDeviceId(store),
      renewDeviceId: () => renewDeviceId(store),
    });

    await service.submit(draft('Primera'));
    const before = service.deviceId;
    service.renewDeviceId();
    await service.submit(draft('Segunda'));

    const [a, b] = service.pending();
    expect(a?.deviceId).toBe(before);
    expect(b?.deviceId).toBe(service.deviceId);
    expect(service.deviceId).not.toBe(before);
  });

  it('solo la marca de la identidad actual sale como propia', () => {
    const pending = [
      { ...draft('Primera'), localId: '1', queuedAt: 1, attempts: 0, deviceId: 'a' },
      { ...draft('Segunda'), localId: '2', queuedAt: 2, attempts: 0, deviceId: 'b' },
      // Encolada antes de que existiera la identidad: se mantiene como propia.
      { ...draft('Antigua'), localId: '3', queuedAt: 3, attempts: 0 },
    ];
    const mine = mergeWithPending([], pending, 'b')
      .filter((entry) => entry.mine)
      .map((entry) => entry.nickname);
    expect(mine.sort()).toEqual(['Antigua', 'Segunda']);
  });
});
