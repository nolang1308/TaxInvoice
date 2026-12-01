import { useState } from 'react';
import type { FormEvent } from 'react';
import { firstDayOfMonthString, formatShortDateLabel, todayString } from '../../utils/date';
import DatePickerSheet from '../DatePickerSheet/DatePickerSheet';
import CompanyPickerSheet from '../CompanyPickerSheet/CompanyPickerSheet';
import { useBackClose } from '../../utils/backButton';
import './InvoiceSetupModal.scss';

export interface InvoiceQuery {
  /** 빈 문자열이면 모든 거래처 */
  company: string;
  /** 빈 문자열이면 시작일 제한 없음 */
  start: string;
  /** 빈 문자열이면 종료일 제한 없음 */
  end: string;
}

interface InvoiceSetupModalProps {
  /** 거래처 선택 후보 (최근 거래 순) */
  companies: string[];
  onSubmit: (query: InvoiceQuery) => void;
  onClose: () => void;
}

function InvoiceSetupModal({ companies, onSubmit, onClose }: InvoiceSetupModalProps) {
  const [company, setCompany] = useState('');
  const [start, setStart] = useState(firstDayOfMonthString());
  const [end, setEnd] = useState(todayString());
  const [picker, setPicker] = useState<'company' | 'start' | 'end' | null>(null);
  useBackClose(onClose);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({ company: company.trim(), start, end });
  };

  return (
    <div
      className="invoice-setup"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="invoice-setup__sheet" onSubmit={handleSubmit}>
        <h2 className="invoice-setup__title">명세서 만들기</h2>

        <div className="invoice-setup__field">
          <span className="invoice-setup__label">거래처</span>
          <button
            type="button"
            className="invoice-setup__input invoice-setup__input--picker"
            onClick={() => setPicker('company')}
          >
            {company || <span className="invoice-setup__placeholder">모든 거래처</span>}
          </button>
        </div>

        <div className="invoice-setup__field">
          <span className="invoice-setup__label">기간</span>
          <div className="invoice-setup__range">
            <button
              type="button"
              className="invoice-setup__input invoice-setup__input--picker"
              onClick={() => setPicker('start')}
            >
              {formatShortDateLabel(start)}
            </button>
            <span className="invoice-setup__tilde">~</span>
            <button
              type="button"
              className="invoice-setup__input invoice-setup__input--picker"
              onClick={() => setPicker('end')}
            >
              {formatShortDateLabel(end)}
            </button>
          </div>
        </div>

        <div className="invoice-setup__actions">
          <button type="button" className="invoice-setup__cancel" onClick={onClose}>
            취소
          </button>
          <button type="submit" className="invoice-setup__save">
            명세서 보기
          </button>
        </div>

        {picker === 'company' && (
          <CompanyPickerSheet
            value={company}
            companies={companies}
            allowEmpty
            onSelect={(c) => {
              setCompany(c);
              setPicker(null);
            }}
            onClose={() => setPicker(null)}
          />
        )}
        {(picker === 'start' || picker === 'end') && (
          <DatePickerSheet
            value={picker === 'start' ? start : end}
            title={picker === 'start' ? '시작일 선택' : '종료일 선택'}
            onSelect={(date) => {
              if (picker === 'start') setStart(date);
              else setEnd(date);
              setPicker(null);
            }}
            onClose={() => setPicker(null)}
          />
        )}
      </form>
    </div>
  );
}

export default InvoiceSetupModal;
