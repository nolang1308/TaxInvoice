import { useState } from 'react';
import DatePickerSheet from '../DatePickerSheet/DatePickerSheet';
import { formatDateLabel, formatShortDateLabel } from '../../utils/date';
import './DateFilter.scss';

export type FilterMode = 'all' | 'day' | 'range';

export interface DateFilterValue {
  mode: FilterMode;
  day: string;
  start: string;
  end: string;
}

interface DateFilterProps {
  value: DateFilterValue;
  onChange: (value: DateFilterValue) => void;
}

const MODES: { key: FilterMode; label: string }[] = [
  { key: 'day', label: '하루' },
  { key: 'range', label: '기간' },
  { key: 'all', label: '전체' },
];

const PICKER_TITLES = { day: '날짜 선택', start: '시작일 선택', end: '종료일 선택' };

function DateFilter({ value, onChange }: DateFilterProps) {
  const [picker, setPicker] = useState<'day' | 'start' | 'end' | null>(null);

  return (
    <div className="date-filter">
      <div className="date-filter__modes">
        {MODES.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            className={`date-filter__mode${value.mode === key ? ' date-filter__mode--active' : ''}`}
            onClick={() => onChange({ ...value, mode: key })}
          >
            {label}
          </button>
        ))}
      </div>

      {value.mode === 'day' && (
        <div className="date-filter__inputs">
          <button
            type="button"
            className="date-filter__input"
            onClick={() => setPicker('day')}
          >
            {formatDateLabel(value.day)}
          </button>
        </div>
      )}

      {value.mode === 'range' && (
        <div className="date-filter__inputs">
          <button
            type="button"
            className="date-filter__input"
            onClick={() => setPicker('start')}
          >
            {formatShortDateLabel(value.start)}
          </button>
          <span className="date-filter__tilde">~</span>
          <button
            type="button"
            className="date-filter__input"
            onClick={() => setPicker('end')}
          >
            {formatShortDateLabel(value.end)}
          </button>
        </div>
      )}

      {picker && (
        <DatePickerSheet
          value={value[picker]}
          title={PICKER_TITLES[picker]}
          onSelect={(date) => {
            onChange({ ...value, [picker]: date });
            setPicker(null);
          }}
          onClose={() => setPicker(null)}
        />
      )}
    </div>
  );
}

export default DateFilter;
