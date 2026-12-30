export function DayStrip({ days, today }: { days: number; today?: number | undefined }) {
  return (
    <ol className="day-strip" aria-label={today ? `第 ${today} 天，共 ${days} 天` : `共 ${days} 天`}>
      {Array.from({ length: days }, (_, index) => {
        const day = index + 1;
        const state = today === undefined ? '' : day < today ? ' day-strip__day--done' : day === today ? ' day-strip__day--today' : '';
        return <li key={day} className={`day-strip__day${state}`} />;
      })}
    </ol>
  );
}
