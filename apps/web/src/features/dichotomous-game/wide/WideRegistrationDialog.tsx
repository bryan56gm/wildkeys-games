import { useId } from 'react';
import { Dialog } from '@wkg/ui';
import type { RegistrationCopy } from '../components/RegistrationDialog';
import { useNicknameForm } from '../hooks/use-nickname-form';
import { Warn } from './icons';
import base from './wide.module.css';
import styles from './WideDialogs.module.css';

export interface WideRegistrationDialogProps {
  open: boolean;
  onCancel(): void;
  onConfirm(nickname: string): void;
  isTaken(nickname: string): boolean;
  copy: RegistrationCopy & { label: string };
}

/**
 * Registro en tablet y ordenador: centrado, en dos columnas desde 1000 px.
 * Intro envía; el diálogo se ajusta al hueco que deja el teclado, así que el
 * botón nunca queda tapado.
 */
export function WideRegistrationDialog({
  open,
  onCancel,
  onConfirm,
  isTaken,
  copy,
}: WideRegistrationDialogProps) {
  const form = useNicknameForm({
    isTaken,
    onConfirm,
    errorShort: copy.errorShort,
    errorTaken: copy.errorTaken,
  });
  const inputId = useId();
  const errorId = `${inputId}-error`;

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      label={copy.title}
      placement="center"
      className={`${styles.dialog} ${styles.wideReg}`}
    >
      <form className={`${styles.dlg} ${styles.reg}`} onSubmit={form.submit} noValidate>
        <div>
          <span className={base.kick}>{copy.kicker}</span>
          <h2>{copy.title}</h2>
          <p>{copy.body}</p>
        </div>

        <div>
          <label htmlFor={inputId}>{copy.label}</label>
          <input
            id={inputId}
            type="text"
            value={form.nickname}
            onChange={(event) => form.change(event.target.value)}
            placeholder={copy.placeholder}
            maxLength={form.maxLength}
            autoComplete="off"
            enterKeyHint="go"
            aria-invalid={form.error ? true : undefined}
            aria-describedby={form.error ? errorId : undefined}
          />
          <p id={errorId} className={styles.error} role="alert">
            {form.error}
          </p>
        </div>

        <div className={styles.aviso}>
          <Warn />
          <p>{copy.warning}</p>
        </div>

        <div className={styles.dos}>
          <button type="button" className={`${base.btn} ${base.sec}`} onClick={onCancel}>
            {copy.cancel}
          </button>
          <button type="submit" className={base.btn}>
            {copy.confirm}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
