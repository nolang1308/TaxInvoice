import { useState } from 'react';
import { todayString } from '../../utils/date';
import { useBackClose } from '../../utils/backButton';
import './DatePickerSheet.scss';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

const pad = (n: number) => String(n).padStart(2, '0');

interface DatePickerSheetProps {
  /** YYYY-MM-DD — 비어 있으면 오늘부터 시작 */
  value: string;
  title?: string;
  onSelect: (date: string) => void;
  onClose: () => void;
}

function DatePickerSheet({ value, title = '날짜 선택', onSelect, onClose }: DatePickerSheetProps) {
  useBackClose(onClose);
  const initial = value || todayString();
  const [viewYear, setViewYear] = useState(() => Number(initial.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState(() => Number(initial.slice(5, 7)));

  const moveMonth = (delta: number) => {
    const moved = new Date(viewYear, viewMonth - 1 + delta, 1);
    setViewYear(moved.getFullYear());
    setViewMonth(moved.getMonth() + 1);
  };

  const firstWeekday = new Date(viewYear, viewMonth - 1, 1).getDay();
  const dayCount = new Date(viewYear, viewMonth, 0).getDate();
  const today = todayString();

  return (
    <div
      className="date-picker"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="date-picker__sheet">
        <div className="date-picker__header">
          <span className="date-picker__title">{title}</span>
          <button type="button" className="date-picker__today" onClick={() => onSelect(today)}>
            오늘
          </button>
        </div>

        <div className="date-picker__nav">
          <button
            type="button"
            className="date-picker__nav-button"
            aria-label="이전 달"
            onClick={() => moveMonth(-1)}
          >
            ‹
          </button>
          <span className="date-picker__month">
            {viewYear}년 {viewMonth}월
          </span>
          <button
            type="button"
            className="date-picker__nav-button"
            aria-label="다음 달"
            onClick={() => moveMonth(1)}
          >
            ›
          </button>
        </div>

        <div className="date-picker__grid">
          {WEEKDAYS.map((w) => (
            <span key={w} className="date-picker__weekday">
              {w}
            </span>
          ))}
          {Array.from({ length: firstWeekday }, (_, i) => (
            <span key={`blank-${i}`} />
          ))}
          {Array.from({ length: dayCount }, (_, i) => {
            const date = `${viewYear}-${pad(viewMonth)}-${pad(i + 1)}`;
            const weekday = (firstWeekday + i) % 7;
            const classes = [
              'date-picker__day',
              weekday === 0 && 'date-picker__day--sun',
              weekday === 6 && 'date-picker__day--sat',
              date === today && 'date-picker__day--today',
              date === value && 'date-picker__day--selected',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <button key={date} type="button" className={classes} onClick={() => onSelect(date)}>
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default DatePickerSheet;
