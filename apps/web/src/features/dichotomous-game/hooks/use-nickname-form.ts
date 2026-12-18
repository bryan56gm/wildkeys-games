import { useState, type FormEvent } from 'react';
import { SCORE_LIMITS } from '@wkg/leaderboard';

/**
 * Estado y validación del nombre de jugador, compartidos por el registro de
 * móvil y el de tablet: mínimo de caracteres, espacios normalizados y nombre
 * no repetido en la clasificación.
 */
export function useNicknameForm(options: {
  isTaken(nickname: string): boolean;
  onConfirm(nickname: string): void;
  errorShort: string;
  errorTaken: string;
}) {
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const value = nickname.trim().replace(/\s+/gu, ' ');

    if (value.length < SCORE_LIMITS.nicknameMinLength) return setError(options.errorShort);
    if (options.isTaken(value)) return setError(options.errorTaken);

    setError(null);
    options.onConfirm(value);
  };

  const change = (value: string) => {
    setNickname(value);
    setError(null);
  };

  return { nickname, error, change, submit, maxLength: SCORE_LIMITS.nicknameMaxLength };
}
