import { useEffect, useRef, useState } from 'react';
import { nowTimeString } from '../../utils/date';
import { useBackClose } from '../../utils/backButton';
import './TimePickerSheet.scss';

/** 휠 항목 하나의 높이(px) — SCSS의 $item-height와 동일해야 함 */
const ITEM_HEIGHT = 44;

const pad = (n: number) => String(n).padStart(2, '0');

const AMPM = ['오전', '오후'];
const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES = Array.from({ length: 60 }, (_, i) => pad(i));

interface WheelProps {
  items: string[];
  value: number;
  onChange: (index: number) => void;
}

function Wheel({ items, value, onChange }: WheelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const settleTimer = useRef(0);

  // 처음 열릴 때 현재 값 위치로 스크롤
  useEffect(() => {
    ref.current?.scrollTo({ top: value * ITEM_HEIGHT });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScroll = () => {
    window.clearTimeout(settleTimer.current);
    settleTimer.current = window.setTimeout(() => {
      const el = ref.current;
      if (!el) return;
      const index = Math.min(
        items.length - 1,
        Math.max(0, Math.round(el.scrollTop / ITEM_HEIGHT)),
      );
      onChange(index);
    }, 80);
  };

  return (
    <div className="time-picker__wheel" ref={ref} onScroll={handleScroll}>
      <div className="time-picker__spacer" />
      {items.map((item, i) => (
        <button
          key={item}
          type="button"
          className={`time-picker__item${i === value ? ' time-picker__item--selected' : ''}`}
          onClick={() => {
            onChange(i);
            ref.current?.scrollTo({ top: i * ITEM_HEIGHT, behavior: 'smooth' });
          }}
        >
          {item}
        </button>
      ))}
      <div className="time-picker__spacer" />
    </div>
  );
}

interface TimePickerSheetProps {
  /** HH:mm — 비어 있으면 현재 시각부터 시작 */
  value: string;
  onSelect: (time: string) => void;
  onClose: () => void;
}

function TimePickerSheet({ value, onSelect, onClose }: TimePickerSheetProps) {
  useBackClose(onClose);
  const initial = value || nowTimeString();
  const initialHour24 = Number(initial.slice(0, 2));

  // 24시간제 ↔ 오전/오후 12시간제 변환 (0시 = 오전 12시, 12시 = 오후 12시)
  const [ampm, setAmpm] = useState(() => (initialHour24 < 12 ? 0 : 1));
  const [hourIndex, setHourIndex] = useState(() => {
    const hour12 = initialHour24 % 12;
    return (hour12 === 0 ? 12 : hour12) - 1;
  });
  const [minute, setMinute] = useState(() => Number(initial.slice(3, 5)));

  const handleConfirm = () => {
    const hour12 = hourIndex + 1;
    const hour24 = (hour12 % 12) + (ampm === 1 ? 12 : 0);
    onSelect(`${pad(hour24)}:${pad(minute)}`);
  };

  return (
    <div
      className="time-picker"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="time-picker__sheet">
        <div className="time-picker__header">
          <span className="time-picker__title">시간 선택</span>
          <button
            type="button"
            className="time-picker__now"
            onClick={() => onSelect(nowTimeString())}
          >
            지금
          </button>
        </div>

        <div className="time-picker__wheels">
          <div className="time-picker__indicator" />
          <Wheel items={AMPM} value={ampm} onChange={setAmpm} />
          <Wheel items={HOURS} value={hourIndex} onChange={setHourIndex} />
          <span className="time-picker__colon">:</span>
          <Wheel items={MINUTES} value={minute} onChange={setMinute} />
        </div>

        <div className="time-picker__actions">
          <button type="button" className="time-picker__cancel" onClick={onClose}>
            취소
          </button>
          <button type="button" className="time-picker__confirm" onClick={handleConfirm}>
            확인
          </button>
        </div>
      </div>
    </div>
  );
}

export default TimePickerSheet;
