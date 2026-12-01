export interface Transaction {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm — 시간 없이 저장된 기존 기록은 undefined */
  time?: string;
  company: string;
  /** 이동 경로: 출발지 → 경유지… → 도착지. 기록하지 않았으면 undefined */
  route?: string[];
  /** 왕복 여부 — 도착지에서 출발지로 되돌아오는 이동 */
  roundTrip?: boolean;
  amount: number;
  /** 등록 시각(ms) — 날짜·시간이 같은 거래의 정렬 기준 */
  createdAt?: number;
}
