import { useEffect, useRef } from 'react';

type BackHandler = () => void;

// 기기 뒤로가기로 닫을 수 있는 오버레이 스택 — 나중에 열린 것부터 닫힘
const stack: BackHandler[] = [];

/** 스택 맨 위 오버레이를 닫음. 닫을 것이 없으면 false */
export function handleBack(): boolean {
  const top = stack[stack.length - 1];
  if (!top) return false;
  top();
  return true;
}

/** 오버레이가 떠 있는 동안 기기 뒤로가기 버튼이 onClose를 호출하도록 등록 */
export function useBackClose(onClose: () => void) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const handler = () => closeRef.current();
    stack.push(handler);
    return () => {
      const index = stack.indexOf(handler);
      if (index >= 0) stack.splice(index, 1);
    };
  }, []);
}
