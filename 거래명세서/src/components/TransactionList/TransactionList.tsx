import { useState } from 'react';
import type { Transaction } from '../../types/transaction';
import TransactionItem from './TransactionItem';
import './TransactionList.scss';

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
}

function TransactionList({ transactions, onEdit, onDelete }: TransactionListProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (transactions.length === 0) {
    return <p className="transaction-list__empty">거래 기록이 없습니다.</p>;
  }

  const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="transaction-list">
      <div className="transaction-list__summary">
        <span>{transactions.length}건</span>
        <span className="transaction-list__total">
          합계 {totalAmount.toLocaleString('ko-KR')}원
        </span>
      </div>

      <ul className="transaction-list__items">
        {transactions.map((t) => (
          <TransactionItem
            key={t.id}
            transaction={t}
            isOpen={openId === t.id}
            onOpenChange={(open) =>
              setOpenId((prev) => (open ? t.id : prev === t.id ? null : prev))
            }
            onEdit={() => onEdit(t)}
            onDelete={() => {
              onDelete(t.id);
              setOpenId(null);
            }}
          />
        ))}
      </ul>
    </div>
  );
}

export default TransactionList;
