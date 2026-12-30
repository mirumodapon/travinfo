import type { NowState, StopRef } from '@travel/core';
import { useSite } from '../site.js';

export function NowHeadline({ state }: { state: NowState }) {
  const { placeIndex } = useSite();
  const name = (ref: StopRef) => placeIndex.get(ref.stop.place)?.name ?? ref.stop.place;

  if (state.kind === 'after') {
    return (
      <header className="now now--after">
        <p className="now__headline">旅程已結束</p>
      </header>
    );
  }

  if (state.kind === 'before') {
    return (
      <header className="now">
        <p className="now__headline">{state.daysUntilStart === 1 ? '明天出發' : `還有 ${state.daysUntilStart} 天出發`}</p>
        {state.next && (
          <p className="now__detail">
            第一站 {name(state.next)}，第 {state.next.dayNumber} 天 {state.next.stop.time}
          </p>
        )}
      </header>
    );
  }

  const { current, next, dayNumber } = state;
  const when = (ref: StopRef) =>
    ref.dayNumber === dayNumber ? ref.stop.time : ref.dayNumber === dayNumber + 1 ? `明天 ${ref.stop.time}` : `第 ${ref.dayNumber} 天 ${ref.stop.time}`;

  return (
    <header className="now now--during" aria-live="polite">
      {next ? (
        <p className="now__headline">
          下一站 {name(next)} <time className="now__time">{when(next)}</time>
        </p>
      ) : (
        <p className="now__headline">今天的行程都走完了</p>
      )}
      {current && <p className="now__detail">現在在 {name(current)}</p>}
    </header>
  );
}
