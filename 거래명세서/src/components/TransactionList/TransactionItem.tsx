import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import type { Transaction } from '../../types/transaction';
import { formatDateLabel } from '../../utils/date';
import './TransactionItem.scss';

/** 스와이프로 열리는 삭제 영역 너비(px) */
const DELETE_WIDTH = 88;
/** 이 거리(px) 이상 움직여야 스와이프로 인식 */
const SWIPE_THRESHOLD = 8;

interface TransactionItemProps {
  transaction: Transaction;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: () => void;
  onDelete: () => void;
}

function TransactionItem({
  transaction,
  isOpen,
  onOpenChange,
  onEdit,
  onDelete,
}: TransactionItemProps) {
  const [dragOffset, setDragOffset] = useState<number | null>(null);
  const startX = useRef(0);
  const startY = useRef(0);
  const swiping = useRef(false);
  const pressed = useRef(false);

  const restOffset = isOpen ? -DELETE_WIDTH : 0;
  const offset = dragOffset ?? restOffset;

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    startX.current = e.clientX;
    startY.current = e.clientY;
    swiping.current = false;
    pressed.current = true;
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    // 누르지 않고 마우스를 올려놓기만 해도 pointermove가 발생하므로 걸러냄
    if (!pressed.current) return;

    const dx = e.clientX - startX.current;
    const dy = e.clientY - startY.current;

    if (!swiping.current) {
      // 세로 스크롤 중이면 스와이프로 처리하지 않음
      if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;
      swiping.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    setDragOffset(Math.min(0, Math.max(-DELETE_WIDTH, restOffset + dx)));
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!pressed.current) return;
    pressed.current = false;

    const moved = Math.hypot(e.clientX - startX.current, e.clientY - startY.current);

    if (swiping.current && dragOffset !== null) {
      onOpenChange(dragOffset < -DELETE_WIDTH / 2);
    } else if (isOpen) {
      // 열린 상태에서 그냥 탭하면 닫기
      onOpenChange(false);
    } else if (moved < SWIPE_THRESHOLD) {
      // 닫힌 상태에서 탭하면 수정
      onEdit();
    }
    setDragOffset(null);
    swiping.current = false;
  };

  const handlePointerCancel = () => {
    setDragOffset(null);
    swiping.current = false;
    pressed.current = false;
  };

  return (
    <li className="transaction-item">
      <button
        type="button"
        className="transaction-item__delete"
        aria-label="삭제"
        tabIndex={isOpen ? 0 : -1}
        onClick={onDelete}
      >
        ✕
      </button>

      <div
        className="transaction-item__content"
        style={{
          transform: `translateX(${offset}px)`,
          transition: dragOffset === null ? 'transform 0.2s ease' : 'none',
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      >
        <div className="transaction-item__row">
          <span className="transaction-item__company">{transaction.company}</span>
          {transaction.route && transaction.route.length >= 2 && (
            <span className="transaction-item__badges">
              <span
                className={`transaction-item__badge${
                  transaction.roundTrip ? ' transaction-item__badge--round' : ''
                }`}
              >
                {transaction.roundTrip ? '왕복' : '편도'}
              </span>
              {transaction.route.length >= 3 && (
                <span className="transaction-item__badge transaction-item__badge--via">
                  경유
                </span>
              )}
            </span>
          )}
          <span className="transaction-item__amount">
            {transaction.amount.toLocaleString('ko-KR')}원
          </span>
        </div>
        <div className="transaction-item__row">
          {transaction.route && transaction.route.length > 0 && (
            <span className="transaction-item__route">
              {transaction.route.join(transaction.roundTrip ? ' ↔ ' : ' → ')}
            </span>
          )}
          <span className="transaction-item__date">
            {formatDateLabel(transaction.date)}
            {transaction.time && ` ${transaction.time}`}
          </span>
        </div>
      </div>
    </li>
  );
}

export default TransactionItem;
