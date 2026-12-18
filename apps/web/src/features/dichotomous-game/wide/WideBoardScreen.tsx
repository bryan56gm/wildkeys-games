import { formatClock } from '@/lib/format/time';
import type { BoardScreenProps } from '../screens/BoardScreen';
import type { ScoreRowData } from '../components/ScoreRow';
import { Chevron, House } from './icons';
import base from './wide.module.css';
import podium from './WideBoardPodium.module.css';
import styles from './WideBoardScreen.module.css';

export interface WideBoardScreenProps extends Pick<
  BoardScreenProps,
  | 'tabs'
  | 'activeTab'
  | 'onTabChange'
  | 'rows'
  | 'onRetry'
  | 'retrying'
  | 'mineIsFarBelow'
  | 'failsLabel'
  | 'onBack'
> {
  copy: Pick<
    BoardScreenProps['copy'],
    'title' | 'empty' | 'back' | 'youTag' | 'demoTag' | 'tabsLabel' | 'notice' | 'retry'
  > & { continueLabel: string };
  /** Solo cuando se llega desde la victoria: sigue hacia «después». */
  onContinue?: (() => void) | undefined;
}

const PODIUM = [1, 2, 3] as const;

/** Clasificación en tablet y ordenador: podio con los tres primeros y lista. */
export function WideBoardScreen({
  copy,
  tabs,
  activeTab,
  onTabChange,
  rows,
  onRetry,
  retrying = false,
  mineIsFarBelow = false,
  failsLabel,
  onBack,
  onContinue,
}: WideBoardScreenProps) {
  const rest = rows.filter((row) => row.rank > 3);

  return (
    <main className={styles.board}>
      <section className={podium.podio}>
        <h1>{copy.title}</h1>
        {tabs.length > 1 ? (
          <div className={podium.tabs} role="group" aria-label={copy.tabsLabel}>
            {tabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                aria-pressed={tab.value === activeTab}
                onClick={() => onTabChange(tab.value)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : null}
        <div className={podium.esc}>
          {PODIUM.map((rank) => (
            <Step key={rank} rank={rank} row={rows.find((row) => row.rank === rank)} copy={copy} />
          ))}
        </div>
      </section>

      <section className={styles.der}>
        {copy.notice ? (
          <div className={base.notice} role="status">
            <span>{copy.notice}</span>
            {onRetry ? (
              <button type="button" onClick={onRetry} disabled={retrying}>
                {copy.retry}
              </button>
            ) : null}
          </div>
        ) : null}

        {rows.length === 0 ? (
          <p className={styles.empty}>{copy.empty}</p>
        ) : (
          <ol className={styles.filas}>
            {rest.map((row, index) => (
              <li
                key={`${row.name}-${row.elapsedMs}-${row.rank}`}
                className={[
                  row.mine ? styles.yo : '',
                  mineIsFarBelow && row.mine && index > 0 ? styles.salto : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span className={styles.r}>{row.rank}</span>
                <span className={styles.q}>{row.name}</span>
                {row.mine ? <span className={styles.tu}>{copy.youTag}</span> : null}
                {row.demo ? <span className={styles.f}>{copy.demoTag}</span> : null}
                <span className={styles.f}>{row.fails > 0 ? failsLabel(row.fails) : null}</span>
                <span className={styles.s}>{formatClock(row.elapsedMs)}</span>
              </li>
            ))}
          </ol>
        )}

        <div className={styles.bpie}>
          <button type="button" className={`${base.btn} ${base.sec}`} onClick={onBack}>
            <House />
            {copy.back}
          </button>
          {onContinue ? (
            <button type="button" className={base.btn} onClick={onContinue}>
              {copy.continueLabel}
              <Chevron />
            </button>
          ) : null}
        </div>
      </section>
    </main>
  );
}

function Step({
  rank,
  row,
  copy,
}: {
  rank: 1 | 2 | 3;
  row: ScoreRowData | undefined;
  copy: WideBoardScreenProps['copy'];
}) {
  return (
    <div className={`${podium.pu} ${podium[`p${rank}`]}`}>
      {row?.mine ? <span className={podium.tuPodio}>{copy.youTag}</span> : null}
      {row ? (
        <>
          <span className={podium.n}>{row.name}</span>
          <span className={podium.s}>{formatClock(row.elapsedMs)}</span>
        </>
      ) : null}
      <div className={podium.blo}>{rank}</div>
    </div>
  );
}
