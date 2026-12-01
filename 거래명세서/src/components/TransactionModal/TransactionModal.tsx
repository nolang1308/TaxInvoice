import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { Transaction } from '../../types/transaction';
import {
  formatFullDateLabel,
  formatTimeLabel,
  nowTimeString,
  todayString,
} from '../../utils/date';
import DatePickerSheet from '../DatePickerSheet/DatePickerSheet';
import TimePickerSheet from '../TimePickerSheet/TimePickerSheet';
import CompanyPickerSheet from '../CompanyPickerSheet/CompanyPickerSheet';
import { useBackClose } from '../../utils/backButton';
import './TransactionModal.scss';

interface TransactionModalProps {
  /** 수정할 거래 — 없으면 추가 모드 */
  initial?: Transaction;
  /** 거래처 선택 후보 (최근 거래 순) */
  companies: string[];
  onSubmit: (input: Omit<Transaction, 'id'>) => void;
  onClose: () => void;
}

function TransactionModal({ initial, companies, onSubmit, onClose }: TransactionModalProps) {
  const [date, setDate] = useState(initial?.date ?? todayString());
  const [time, setTime] = useState(initial ? (initial.time ?? '') : nowTimeString());
  const [company, setCompany] = useState(initial?.company ?? '');
  // 이동 경로 입력칸: 최소 2칸(출발지·도착지), 사이에 경유지를 몇 개든 추가
  const [stops, setStops] = useState<string[]>(() => {
    const route = initial?.route ?? [];
    return route.length >= 2 ? route : [...route, ...Array(2 - route.length).fill('')];
  });
  const [roundTrip, setRoundTrip] = useState(initial?.roundTrip ?? false);
  const [amount, setAmount] = useState(
    initial ? initial.amount.toLocaleString('ko-KR') : '',
  );
  const [activePicker, setActivePicker] = useState<'date' | 'time' | 'company' | null>(null);
  useBackClose(onClose);

  // 시트를 연 탭의 고스트 클릭이 입력칸에 떨어져 키보드가 바로 뜨는 것 방지:
  // 열린 직후 잠깐은 시트 안 터치를 무시
  const [interactive, setInteractive] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setInteractive(true), 350);
    return () => window.clearTimeout(timer);
  }, []);

  // 숫자만 남기고 1,000 단위 콤마를 붙여 표시
  const handleAmountChange = (value: string) => {
    const digits = value.replace(/\D/g, '');
    setAmount(digits ? Number(digits).toLocaleString('ko-KR') : '');
  };

  const setStop = (index: number, value: string) => {
    setStops((prev) => prev.map((s, i) => (i === index ? value : s)));
  };

  // 도착지 앞에 경유지 칸 추가
  const addStop = () => {
    setStops((prev) => [...prev.slice(0, -1), '', prev[prev.length - 1]]);
  };

  const removeStop = (index: number) => {
    setStops((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(amount.replace(/,/g, ''));
    if (!date || !company.trim() || !Number.isFinite(parsedAmount)) return;

    const route = stops.map((s) => s.trim()).filter(Boolean);
    onSubmit({
      date,
      time: time || undefined,
      company: company.trim(),
      route: route.length > 0 ? route : undefined,
      roundTrip: route.length > 0 && roundTrip ? true : undefined,
      amount: parsedAmount,
    });
    onClose();
  };

  return (
    // click 대신 pointerdown으로 닫기: 시트를 연 탭의 고스트 클릭이 배경에 떨어져
    // 열리자마자 닫히는 문제를 방지 (고스트 클릭에는 새 pointerdown이 없음)
    <div
      className="transaction-modal"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        className="transaction-modal__sheet"
        style={{ pointerEvents: interactive ? undefined : 'none' }}
        onSubmit={handleSubmit}
      >
        <h2 className="transaction-modal__title">
          {initial ? '거래 수정' : '거래 추가'}
        </h2>

        <div className="transaction-modal__body">
          <div className="transaction-modal__field">
            <span className="transaction-modal__label">날짜</span>
            <button
              type="button"
              className="transaction-modal__input transaction-modal__input--picker"
              onClick={() => setActivePicker('date')}
            >
              {formatFullDateLabel(date)}
            </button>
          </div>

          <div className="transaction-modal__field">
            <span className="transaction-modal__label">시간</span>
            <button
              type="button"
              className="transaction-modal__input transaction-modal__input--picker"
              onClick={() => setActivePicker('time')}
            >
              {time ? formatTimeLabel(time) : '시간 없음'}
            </button>
          </div>

          <div className="transaction-modal__field">
            <span className="transaction-modal__label">거래처</span>
            <button
              type="button"
              className="transaction-modal__input transaction-modal__input--picker"
              onClick={() => setActivePicker('company')}
            >
              {company || <span className="transaction-modal__placeholder">회사 이름</span>}
            </button>
          </div>

          <div className="transaction-modal__field">
            <div className="transaction-modal__label-row">
              <span className="transaction-modal__label">이동 구간</span>
              <div className="transaction-modal__route-actions">
                <button
                  type="button"
                  className={`transaction-modal__route-toggle${
                    roundTrip ? ' transaction-modal__route-toggle--on' : ''
                  }`}
                  onClick={() => setRoundTrip((v) => !v)}
                >
                  ↔ 왕복
                </button>
                <button
                  type="button"
                  className="transaction-modal__route-add"
                  onClick={addStop}
                >
                  + 경유지 추가
                </button>
              </div>
            </div>
            <div className="transaction-modal__route">
              {stops.map((stop, i) => {
                const isFirst = i === 0;
                const isLast = i === stops.length - 1;
                const marker = isFirst
                  ? ' transaction-modal__route-marker--start'
                  : isLast
                    ? ' transaction-modal__route-marker--end'
                    : '';
                return (
                  <div className="transaction-modal__route-stop" key={i}>
                    <span className={`transaction-modal__route-marker${marker}`} />
                    <input
                      type="text"
                      className="transaction-modal__input"
                      value={stop}
                      onChange={(e) => setStop(i, e.target.value)}
                      placeholder={isFirst ? '출발지' : isLast ? '도착지' : '경유지'}
                    />
                    {!isFirst && !isLast && (
                      <button
                        type="button"
                        className="transaction-modal__route-remove"
                        aria-label="경유지 삭제"
                        onClick={() => removeStop(i)}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            {roundTrip && (
              <span className="transaction-modal__route-hint">
                도착지에서 출발지로 돌아오는 왕복 이동입니다
              </span>
            )}
          </div>

          <label className="transaction-modal__field">
            <span className="transaction-modal__label">거래금액 (원)</span>
            <input
              type="text"
              inputMode="numeric"
              className="transaction-modal__input"
              value={amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="0"
              required
            />
          </label>
        </div>

        <div className="transaction-modal__actions">
          <button type="button" className="transaction-modal__cancel" onClick={onClose}>
            취소
          </button>
          <button type="submit" className="transaction-modal__save">
            저장
          </button>
        </div>

        {activePicker === 'date' && (
          <DatePickerSheet
            value={date}
            onSelect={(d) => {
              setDate(d);
              setActivePicker(null);
            }}
            onClose={() => setActivePicker(null)}
          />
        )}
        {activePicker === 'time' && (
          <TimePickerSheet
            value={time}
            onSelect={(t) => {
              setTime(t);
              setActivePicker(null);
            }}
            onClose={() => setActivePicker(null)}
          />
        )}
        {activePicker === 'company' && (
          <CompanyPickerSheet
            value={company}
            companies={companies}
            onSelect={(c) => {
              setCompany(c);
              setActivePicker(null);
            }}
            onClose={() => setActivePicker(null)}
          />
        )}
      </form>
    </div>
  );
}

export default TransactionModal;
