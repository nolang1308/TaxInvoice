import { useEffect, useMemo, useRef, useState } from 'react';
import type { TouchEvent, WheelEvent } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import Header from './components/Header/Header';
import SplashOverlay from './components/SplashOverlay/SplashOverlay';
import DateFilter from './components/DateFilter/DateFilter';
import type { DateFilterValue } from './components/DateFilter/DateFilter';
import SearchBar from './components/SearchBar/SearchBar';
import TransactionList from './components/TransactionList/TransactionList';
import TransactionModal from './components/TransactionModal/TransactionModal';
import InvoiceView from './components/InvoiceView/InvoiceView';
import InvoiceSetupModal from './components/InvoiceSetupModal/InvoiceSetupModal';
import type { InvoiceQuery } from './components/InvoiceSetupModal/InvoiceSetupModal';
import SupplierModal from './components/SupplierModal/SupplierModal';
import { useTransactions } from './hooks/useTransactions';
import { useSupplier } from './hooks/useSupplier';
import type { Transaction } from './types/transaction';
import { todayString } from './utils/date';
import { handleBack } from './utils/backButton';
import './App.scss';

function App() {
  const { transactions, addTransaction, updateTransaction, deleteTransaction } =
    useTransactions();
  const [filter, setFilter] = useState<DateFilterValue>({
    mode: 'day',
    day: todayString(),
    start: todayString(),
    end: todayString(),
  });
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [search, setSearch] = useState('');
  const [showInvoiceSetup, setShowInvoiceSetup] = useState(false);
  // 명세서 조건(거래처·기간) — null이면 명세서 닫힘
  const [invoiceQuery, setInvoiceQuery] = useState<InvoiceQuery | null>(null);
  const [showSupplier, setShowSupplier] = useState(false);
  const { supplier, saveSupplier } = useSupplier();

  // 아래로 스크롤(위로 스와이프)하면 날짜 필터·검색창을 접고, 반대면 다시 펼침.
  // 주의: scroll 이벤트로 감지하면 안 됨 — 필터가 접히는 순간 목록 높이가 바뀌며
  // scrollTop이 저절로 변해 다시 펼치는 무한 루프가 생김. 그래서 레이아웃 변화와
  // 무관한 순수 사용자 입력(터치 이동 방향, 휠 방향)만 사용한다.
  const [filtersHidden, setFiltersHidden] = useState(false);
  const contentRef = useRef<HTMLElement>(null);
  const touchStartY = useRef(0);

  const handleTouchStart = (e: TouchEvent<HTMLElement>) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: TouchEvent<HTMLElement>) => {
    const dy = e.touches[0].clientY - touchStartY.current;
    if (Math.abs(dy) < 24) return;
    setFiltersHidden(dy < 0); // 위로 문지름 = 아래로 스크롤 = 접기
    touchStartY.current = e.touches[0].clientY;
  };

  // 데스크톱 마우스 휠 대응
  const handleWheel = (e: WheelEvent<HTMLElement>) => {
    if (Math.abs(e.deltaY) < 4) return;
    setFiltersHidden(e.deltaY > 0);
  };

  // 앱 준비가 끝나면 스플래시 화면 닫기
  useEffect(() => {
    void SplashScreen.hide();
  }, []);

  // 기기 뒤로가기: 열려 있는 오버레이를 닫고, 없으면 앱 종료
  useEffect(() => {
    const listener = CapacitorApp.addListener('backButton', () => {
      if (!handleBack()) CapacitorApp.exitApp();
    });
    return () => {
      void listener.then((l) => l.remove());
    };
  }, []);

  // 자동완성 후보: 거래한 적 있는 거래처 이름 (최근 거래 순, 중복 제거)
  const companies = useMemo(() => {
    const sorted = [...transactions].sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        (b.time ?? '').localeCompare(a.time ?? '') ||
        (b.createdAt ?? 0) - (a.createdAt ?? 0),
    );
    return [...new Set(sorted.map((t) => t.company))];
  }, [transactions]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    let result = [...transactions].sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        (b.time ?? '').localeCompare(a.time ?? '') ||
        (b.createdAt ?? 0) - (a.createdAt ?? 0),
    );

    if (filter.mode === 'day') {
      result = result.filter((t) => t.date === filter.day);
    } else if (filter.mode === 'range') {
      result = result.filter(
        (t) =>
          (!filter.start || t.date >= filter.start) &&
          (!filter.end || t.date <= filter.end),
      );
    }

    if (query) {
      result = result.filter((t) => t.company.toLowerCase().includes(query));
    }

    return result;
  }, [transactions, filter, search]);

  // 명세서에 들어갈 거래: 설정 시트에서 고른 거래처·기간 기준
  const invoiceTransactions = useMemo(() => {
    if (!invoiceQuery) return [];
    return transactions.filter(
      (t) =>
        (!invoiceQuery.company || t.company === invoiceQuery.company) &&
        (!invoiceQuery.start || t.date >= invoiceQuery.start) &&
        (!invoiceQuery.end || t.date <= invoiceQuery.end),
    );
  }, [transactions, invoiceQuery]);

  // 목록이 바뀌어 스크롤이 사라졌으면 접힌 필터를 다시 펼침
  useEffect(() => {
    const content = contentRef.current;
    if (content && content.scrollTop < 40) setFiltersHidden(false);
  }, [filtered]);

  return (
    <div className="app">
      <SplashOverlay />
      <Header title="거래명세서" onInvoiceClick={() => setShowInvoiceSetup(true)} />

      <div className={`app__filters${filtersHidden ? ' app__filters--hidden' : ''}`}>
        <div className="app__filters-inner">
          <DateFilter value={filter} onChange={setFilter} />
          <SearchBar value={search} onChange={setSearch} />
        </div>
      </div>

      <main
        className="app__content"
        ref={contentRef}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
      >
        <TransactionList
          transactions={filtered}
          onEdit={setEditing}
          onDelete={deleteTransaction}
        />
      </main>

      <button
        type="button"
        className="app__add-button"
        aria-label="거래 추가"
        onClick={() => setIsAddOpen(true)}
      >
        +
      </button>

      {showInvoiceSetup && (
        <InvoiceSetupModal
          companies={companies}
          onSubmit={(query) => {
            setInvoiceQuery(query);
            setShowInvoiceSetup(false);
          }}
          onClose={() => setShowInvoiceSetup(false)}
        />
      )}

      {invoiceQuery && (
        <InvoiceView
          transactions={invoiceTransactions}
          recipient={invoiceQuery.company}
          supplier={supplier}
          onEditSupplier={() => setShowSupplier(true)}
          onClose={() => setInvoiceQuery(null)}
        />
      )}

      {showSupplier && (
        <SupplierModal
          initial={supplier}
          onSave={saveSupplier}
          onClose={() => setShowSupplier(false)}
        />
      )}

      {(isAddOpen || editing) && (
        <TransactionModal
          initial={editing ?? undefined}
          companies={companies}
          onSubmit={(input) =>
            editing
              ? // 수정 시 등록 시각은 유지 (정렬 순서가 바뀌지 않도록)
                updateTransaction(editing.id, { ...input, createdAt: editing.createdAt })
              : addTransaction(input)
          }
          onClose={() => {
            setIsAddOpen(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

export default App;
