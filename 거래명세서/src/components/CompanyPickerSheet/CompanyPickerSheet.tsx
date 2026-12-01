import { useEffect, useMemo, useRef, useState } from 'react';
import { useBackClose } from '../../utils/backButton';
import './CompanyPickerSheet.scss';

interface CompanyPickerSheetProps {
  value: string;
  /** 선택 후보 (최근 거래 순) */
  companies: string[];
  /** true면 "모든 거래처"(빈 값) 선택지 표시 */
  allowEmpty?: boolean;
  onSelect: (company: string) => void;
  onClose: () => void;
}

function CompanyPickerSheet({
  value,
  companies,
  allowEmpty = false,
  onSelect,
  onClose,
}: CompanyPickerSheetProps) {
  useBackClose(onClose);
  const [text, setText] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  // 열리면 바로 입력할 수 있게 키보드 포커스
  useEffect(() => {
    const timer = window.setTimeout(() => inputRef.current?.focus(), 150);
    return () => window.clearTimeout(timer);
  }, []);

  const filtered = useMemo(() => {
    const query = text.trim().toLowerCase();
    return query ? companies.filter((c) => c.toLowerCase().includes(query)) : companies;
  }, [companies, text]);

  const confirm = () => {
    const trimmed = text.trim();
    if (trimmed) onSelect(trimmed);
  };

  return (
    <div
      className="company-picker"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* 부모 시트가 <form>이라 중첩 form 대신 Enter 키로 확정 처리 */}
      <div className="company-picker__sheet">
        <span className="company-picker__title">거래처</span>

        <div className="company-picker__row">
          <input
            ref={inputRef}
            type="text"
            className="company-picker__input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                confirm();
              }
            }}
            placeholder="회사 이름 입력"
            autoComplete="off"
            enterKeyHint="done"
          />
          <button
            type="button"
            className="company-picker__confirm"
            disabled={!text.trim()}
            onClick={confirm}
          >
            확인
          </button>
        </div>

        <ul className="company-picker__list">
          {allowEmpty && (
            <li>
              <button
                type="button"
                className="company-picker__item company-picker__item--all"
                onClick={() => onSelect('')}
              >
                모든 거래처
              </button>
            </li>
          )}
          {filtered.map((c) => (
            <li key={c}>
              <button
                type="button"
                className={`company-picker__item${
                  c === value ? ' company-picker__item--selected' : ''
                }`}
                onClick={() => onSelect(c)}
              >
                {c}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default CompanyPickerSheet;
