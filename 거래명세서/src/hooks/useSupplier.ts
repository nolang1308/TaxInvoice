import { useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import type { Supplier } from '../types/supplier';
import { DEFAULT_SUPPLIER } from '../types/supplier';

const SUPPLIER_DOC = () => doc(db, 'settings', 'supplier');

export function useSupplier() {
  const [supplier, setSupplier] = useState<Supplier>(DEFAULT_SUPPLIER);

  useEffect(() => {
    return onSnapshot(SUPPLIER_DOC(), (snapshot) => {
      const stored = snapshot.data() as Partial<Supplier> | undefined;
      // 비워둔 항목은 기본값으로 채움
      const merged = { ...DEFAULT_SUPPLIER };
      if (stored) {
        (Object.keys(merged) as (keyof Supplier)[]).forEach((key) => {
          const value = stored[key];
          if (value?.trim()) merged[key] = value;
        });
      }
      setSupplier(merged);
    });
  }, []);

  const saveSupplier = (next: Supplier) => {
    setSupplier(next);
    void setDoc(SUPPLIER_DOC(), next);
  };

  return { supplier, saveSupplier };
}
