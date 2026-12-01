/** 로컬 기준 오늘 날짜를 YYYY-MM-DD 형식으로 반환 */
export function todayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** 로컬 기준 이번 달 1일을 YYYY-MM-DD 형식으로 반환 */
export function firstDayOfMonthString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}-01`;
}

/** 로컬 기준 현재 시각을 HH:mm 형식으로 반환 */
export function nowTimeString(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** YYYY-MM-DD → "8월 5일 (수)" */
export function formatDateLabel(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(year, month - 1, day).getDay()];
  return `${month}월 ${day}일 (${weekday})`;
}

/** YYYY-MM-DD → "2026년 8월 5일 (수)" */
export function formatFullDateLabel(date: string): string {
  const [year] = date.split('-').map(Number);
  return `${year}년 ${formatDateLabel(date)}`;
}

/** YYYY-MM-DD → "8월 5일" */
export function formatShortDateLabel(date: string): string {
  const [, month, day] = date.split('-').map(Number);
  return `${month}월 ${day}일`;
}

/** HH:mm → "오후 2:30" */
export function formatTimeLabel(time: string): string {
  const [hour, minute] = time.split(':').map(Number);
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour < 12 ? '오전' : '오후'} ${hour12}:${String(minute).padStart(2, '0')}`;
}
