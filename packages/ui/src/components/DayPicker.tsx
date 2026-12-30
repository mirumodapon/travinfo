import { addDays } from '@travinfo/core';
import { formatShortDate } from '../format.js';

export interface DayPickerProps {
  readonly total: number;
  readonly selected: number;
  readonly startDate?: string | undefined;
  readonly today?: number | undefined;
  onSelect(day: number): void;
}

export function DayPicker({ total, selected, startDate, today, onSelect }: DayPickerProps) {
  const numbers = Array.from({ length: total }, (_, index) => index + 1);
  return (
    <div className="day-picker" role="tablist" aria-label="選擇第幾天">
      {numbers.map((number) => (
        <button
          key={number}
          type="button"
          role="tab"
          aria-selected={number === selected}
          className={number === today ? 'day-picker__day day-picker__day--today' : 'day-picker__day'}
          onClick={() => onSelect(number)}
        >
          <span className="day-picker__number">第 {number} 天</span>
          {startDate && <span className="day-picker__date">{formatShortDate(addDays(startDate, number - 1))}</span>}
        </button>
      ))}
    </div>
  );
}
