import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Supplier } from '../../types/supplier';
import { useBackClose } from '../../utils/backButton';
import './SupplierModal.scss';

interface SupplierModalProps {
  initial: Supplier;
  onSave: (supplier: Supplier) => void;
  onClose: () => void;
}

const FIELDS: { key: keyof Supplier; label: string; placeholder: string }[] = [
  { key: 'registrationNumber', label: '등록번호', placeholder: '000-00-00000' },
  { key: 'companyName', label: '상호', placeholder: '회사 이름' },
  { key: 'ownerName', label: '성명 (대표자)', placeholder: '홍길동' },
  { key: 'address', label: '사업장 주소', placeholder: '주소' },
  { key: 'businessType', label: '업태', placeholder: '도소매' },
  { key: 'businessItem', label: '종목', placeholder: '건축자재' },
];

function SupplierModal({ initial, onSave, onClose }: SupplierModalProps) {
  const [form, setForm] = useState<Supplier>(initial);
  useBackClose(onClose);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  return (
    <div
      className="supplier-modal"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="supplier-modal__sheet" onSubmit={handleSubmit}>
        <h2 className="supplier-modal__title">공급자 정보</h2>

        {FIELDS.map(({ key, label, placeholder }) => (
          <label key={key} className="supplier-modal__field">
            <span className="supplier-modal__label">{label}</span>
            <input
              type="text"
              className="supplier-modal__input"
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              placeholder={placeholder}
            />
          </label>
        ))}

        <div className="supplier-modal__actions">
          <button type="button" className="supplier-modal__cancel" onClick={onClose}>
            취소
          </button>
          <button type="submit" className="supplier-modal__save">
            저장
          </button>
        </div>
      </form>
    </div>
  );
}

export default SupplierModal;
