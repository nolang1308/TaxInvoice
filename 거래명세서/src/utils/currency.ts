const DIGITS = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const UNITS = ['', '십', '백', '천'];
const GROUPS = ['', '만', '억', '조'];

/** 숫자 금액을 한글 표기로 변환 (예: 1463000 → 백사십육만삼천) */
export function toKoreanAmount(amount: number): string {
  if (!Number.isFinite(amount)) return '';
  const n = Math.floor(Math.abs(amount));
  if (n === 0) return '영';

  const str = String(n);
  const groups: string[] = [];
  for (let i = str.length; i > 0; i -= 4) {
    groups.unshift(str.slice(Math.max(0, i - 4), i));
  }

  let result = '';
  groups.forEach((group, gi) => {
    let part = '';
    group.split('').forEach((ch, i) => {
      const digit = Number(ch);
      if (!digit) return;
      const unit = UNITS[group.length - 1 - i];
      // 십/백/천 앞의 "일"은 관례대로 생략 (일백 → 백)
      part += (digit === 1 && unit ? '' : DIGITS[digit]) + unit;
    });
    if (part) result += part + GROUPS[groups.length - 1 - gi];
  });
  return result;
}
