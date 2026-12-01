import { useEffect, useState } from 'react';
import { collection, deleteDoc, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import type { Transaction } from '../types/transaction';

const COLLECTION = 'transactions';
const LEGACY_TRANSACTIONS_KEY = 'invoice-app.transactions';
const LEGACY_SUPPLIER_KEY = 'invoice-app.supplier';
const MIGRATED_KEY = 'invoice-app.firestore-migrated';

/** route 배열 도입 전에 저장된 기록의 출발지/도착지 필드 */
type StoredTransaction = Transaction & { origin?: string; destination?: string };

/** Firebase 도입 전 localStorage에 쌓인 기록을 Firestore로 1회 이전 */
function migrateLegacyData() {
  if (localStorage.getItem(MIGRATED_KEY)) return;
  try {
    const raw = localStorage.getItem(LEGACY_TRANSACTIONS_KEY);
    const stored = raw ? (JSON.parse(raw) as StoredTransaction[]) : [];
    stored.forEach(({ origin, destination, ...t }) => {
      if (!t.route && (origin || destination)) {
        t.route = [origin, destination].filter((s): s is string => Boolean(s));
      }
      void setDoc(doc(db, COLLECTION, t.id), t);
    });

    const supplierRaw = localStorage.getItem(LEGACY_SUPPLIER_KEY);
    if (supplierRaw) {
      void setDoc(doc(db, 'settings', 'supplier'), JSON.parse(supplierRaw));
    }
  } catch {
    // 기존 데이터가 없거나 손상된 경우 — 이전 없이 진행
  }
  localStorage.setItem(MIGRATED_KEY, 'true');
}

export function useTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    migrateLegacyData();
    return onSnapshot(collection(db, COLLECTION), (snapshot) => {
      setTransactions(snapshot.docs.map((d) => d.data() as Transaction));
    });
  }, []);

  const addTransaction = (input: Omit<Transaction, 'id'>) => {
    const id = crypto.randomUUID();
    void setDoc(doc(db, COLLECTION, id), { ...input, id, createdAt: Date.now() });
  };

  const updateTransaction = (id: string, input: Omit<Transaction, 'id'>) => {
    void setDoc(doc(db, COLLECTION, id), { ...input, id });
  };

  const deleteTransaction = (id: string) => {
    void deleteDoc(doc(db, COLLECTION, id));
  };

  return { transactions, addTransaction, updateTransaction, deleteTransaction };
}
