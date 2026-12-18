import { useEffect, useState } from 'react';
import {
  canPromptInstall,
  isIOS,
  isStandalone,
  promptInstall,
  subscribeInstall,
} from '@/lib/pwa/install-prompt';

/**
 * Cómo instalar el juego como app en este dispositivo: con botón (Chrome,
 * Android), con instrucciones (Safari en iPad o iPhone) o nada (ya instalado,
 * o un navegador que no deja).
 */
export function useInstallApp(): { mode: 'prompt' | 'ios' | 'none'; install(): void } {
  const [canPrompt, setCanPrompt] = useState(canPromptInstall);
  useEffect(() => subscribeInstall(() => setCanPrompt(canPromptInstall())), []);

  const mode = isStandalone() ? 'none' : canPrompt ? 'prompt' : isIOS() ? 'ios' : 'none';
  return { mode, install: () => void promptInstall() };
}
