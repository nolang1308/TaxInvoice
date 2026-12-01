import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Media } from '@capacitor-community/media';
import { toPng } from 'html-to-image';
import type { Transaction } from '../../types/transaction';
import type { Supplier } from '../../types/supplier';
import { toKoreanAmount } from '../../utils/currency';
import sealImage from '../../assets/dojan.png';
import { useBackClose } from '../../utils/backButton';
import './InvoiceView.scss';

/** 종이 양식처럼 최소한 이만큼의 빈 행을 유지 */
const MIN_ROWS = 12;
/** 양식의 기준 가로폭(px) — 화면이 좁으면 이 비율대로 축소 */
const PAPER_WIDTH = 460;
/** 갤러리에 저장할 때 사용할 앨범 이름 */
const ALBUM_NAME = '거래명세서';

/** 갤러리 앨범을 찾거나 만들어서 사진 저장 */
async function saveToGallery(dataUrl: string) {
  let { albums } = await Media.getAlbums();
  let album = albums.find((a) => a.name === ALBUM_NAME);
  if (!album) {
    await Media.createAlbum({ name: ALBUM_NAME });
    ({ albums } = await Media.getAlbums());
    album = albums.find((a) => a.name === ALBUM_NAME);
  }
  await Media.savePhoto({
    path: dataUrl,
    albumIdentifier: album?.identifier,
    fileName: `거래명세서_${Date.now()}`,
  });
}

interface InvoiceViewProps {
  transactions: Transaction[];
  /** 귀하 칸에 적을 거래처 — 비어 있으면 거래 내역에서 유추 */
  recipient?: string;
  supplier: Supplier;
  onEditSupplier: () => void;
  onClose: () => void;
}

function InvoiceView({
  transactions,
  recipient,
  supplier,
  onEditSupplier,
  onClose,
}: InvoiceViewProps) {
  useBackClose(onClose);

  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
  const tax = Math.floor(total * 0.1);
  const grandTotal = total + tax;
  const companies = [...new Set(transactions.map((t) => t.company))];
  const company = recipient || (companies.length === 1 ? companies[0] : '');

  const rows = [...transactions].sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      (a.time ?? '').localeCompare(b.time ?? '') ||
      (a.createdAt ?? 0) - (b.createdAt ?? 0),
  );
  const emptyRowCount = Math.max(0, MIN_ROWS - rows.length);
  const today = new Date();

  const scrollRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [fitScale, setFitScale] = useState(1);

  // 안내 메시지 자동 숨김
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleDownload = async () => {
    const paper = paperRef.current;
    if (!paper || saving) return;
    setSaving(true);
    try {
      const dataUrl = await toPng(paper, {
        pixelRatio: 3,
        backgroundColor: '#ffffff',
        style: { zoom: '1' }, // 화면용 축소 배율 없이 원본 크기로 캡처
      });
      if (Capacitor.isNativePlatform()) {
        await saveToGallery(dataUrl);
        setToast('갤러리에 저장했습니다');
      } else {
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = '거래명세서.png';
        link.click();
        setToast('이미지를 다운로드했습니다');
      }
    } catch {
      setToast('저장에 실패했습니다');
    } finally {
      setSaving(false);
    }
  };
  // 사용자 확대 배율: 1 = 화면 폭 맞춤, 핀치/버튼으로 1~4배
  const [userScale, setUserScale] = useState(1);
  const userScaleRef = useRef(1);
  userScaleRef.current = userScale;

  useLayoutEffect(() => {
    const update = () => {
      const wrap = scrollRef.current;
      if (!wrap) return;
      const style = getComputedStyle(wrap);
      const available =
        wrap.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      setFitScale(Math.min(1, available / PAPER_WIDTH));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // 두 손가락 핀치 줌
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    let pinch: { dist: number; scale: number } | null = null;
    const dist = (touches: TouchList) =>
      Math.hypot(
        touches[0].clientX - touches[1].clientX,
        touches[0].clientY - touches[1].clientY,
      );

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        pinch = { dist: dist(e.touches), scale: userScaleRef.current };
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinch) {
        e.preventDefault(); // 핀치 중에는 스크롤 대신 확대/축소
        const ratio = dist(e.touches) / pinch.dist;
        setUserScale(Math.min(4, Math.max(1, pinch.scale * ratio)));
      }
    };
    const onTouchEnd = () => {
      pinch = null;
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd);
    el.addEventListener('touchcancel', onTouchEnd);
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  const scale = fitScale * userScale;

  return (
    <div className="invoice-view">
      <div className="invoice-view__toolbar">
        <button type="button" className="invoice-view__toolbar-button" onClick={onClose}>
          ← 닫기
        </button>
        <div className="invoice-view__toolbar-group">
          <button
            type="button"
            className="invoice-view__toolbar-button"
            onClick={onEditSupplier}
          >
            공급자 정보
          </button>
          <button
            type="button"
            className="invoice-view__toolbar-button invoice-view__toolbar-button--primary"
            disabled={saving}
            onClick={handleDownload}
          >
            {saving ? '저장 중…' : '저장'}
          </button>
        </div>
      </div>

      <div className="invoice-view__scroll" ref={scrollRef}>
        <div className="invoice-view__paper" ref={paperRef} style={{ zoom: scale }}>
          <h2 className="invoice-view__title">거 래 명 세 표</h2>

          <div className="invoice-view__written-date">
            작성날짜 : {today.getFullYear()}년 {today.getMonth() + 1}월 {today.getDate()}일
          </div>

          <div className="invoice-view__to">
            <span>{company}</span> 귀하
          </div>

          <table className="invoice-view__supplier">
            <colgroup>
              <col style={{ width: 24 }} />
              <col style={{ width: 78 }} />
              <col />
              <col style={{ width: 40 }} />
              <col style={{ width: 118 }} />
            </colgroup>
            <tbody>
              <tr>
                <th rowSpan={4} className="invoice-view__supplier-side">
                  공<br />급<br />자
                </th>
                <th>
                  사업자
                  <br />
                  등록번호
                </th>
                <td colSpan={3} className="invoice-view__reg-number">
                  {supplier.registrationNumber}
                </td>
              </tr>
              <tr>
                <th>상호명</th>
                <td>{supplier.companyName}</td>
                <th>성명</th>
                <td className="invoice-view__owner">
                  {supplier.ownerName}
                  <img className="invoice-view__seal" src={sealImage} alt="도장" />
                </td>
              </tr>
              <tr>
                <th>
                  사업장
                  <br />
                  소재지
                </th>
                <td colSpan={3}>{supplier.address}</td>
              </tr>
              <tr>
                <th>업태</th>
                <td>{supplier.businessType}</td>
                <th>종목</th>
                <td>{supplier.businessItem}</td>
              </tr>
            </tbody>
          </table>

          <div className="invoice-view__total">
            <span className="invoice-view__total-label">합계금액</span>
            <span className="invoice-view__total-korean">
              {grandTotal > 0 ? toKoreanAmount(grandTotal) : ''} 원정
            </span>
            <span className="invoice-view__total-number">
              (₩ {grandTotal > 0 ? grandTotal.toLocaleString('ko-KR') : ''})
            </span>
          </div>

          <table className="invoice-view__table">
            <colgroup>
              <col style={{ width: 64 }} />
              <col />
              <col style={{ width: 52 }} />
              <col style={{ width: 108 }} />
            </colgroup>
            <thead>
              <tr>
                <th>거래날짜</th>
                <th>품목</th>
                <th>수량</th>
                <th>공급가액</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => {
                const [, month, day] = t.date.split('-');
                // 수량 = 이동 구간 수(지점 수 - 1), 왕복이면 2배
                const quantity =
                  t.route && t.route.length >= 2
                    ? (t.route.length - 1) * (t.roundTrip ? 2 : 1)
                    : null;
                return (
                  <tr key={t.id}>
                    <td className="invoice-view__cell-date">
                      {Number(month)}/{Number(day)}
                    </td>
                    <td className="invoice-view__cell-item">
                      {t.route?.join(t.roundTrip ? ' ↔ ' : ' → ') ?? ''}
                    </td>
                    <td>{quantity ?? ''}</td>
                    <td className="invoice-view__cell-amount">
                      {t.amount.toLocaleString('ko-KR')}
                    </td>
                  </tr>
                );
              })}
              {Array.from({ length: emptyRowCount }, (_, i) => (
                <tr key={`empty-${i}`}>
                  <td />
                  <td />
                  <td />
                  <td />
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th>합계</th>
                <td className="invoice-view__cell-amount">
                  {total > 0 ? total.toLocaleString('ko-KR') : ''}
                </td>
                <th>세액</th>
                <td className="invoice-view__cell-amount">
                  {total > 0 ? tax.toLocaleString('ko-KR') : ''}
                </td>
              </tr>
              <tr>
                <th colSpan={3}>최종 합계금액</th>
                <td className="invoice-view__cell-amount">
                  {grandTotal > 0 ? grandTotal.toLocaleString('ko-KR') : ''}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="invoice-view__zoom">
        <div className="invoice-view__zoom-stack">
          <button
            type="button"
            className="invoice-view__zoom-button"
            aria-label="확대"
            onClick={() => setUserScale((s) => Math.min(4, s + 0.5))}
          >
            +
          </button>
          <button
            type="button"
            className="invoice-view__zoom-button"
            aria-label="축소"
            onClick={() => setUserScale((s) => Math.max(1, s - 0.5))}
          >
            −
          </button>
          {userScale > 1 && (
            <button
              type="button"
              className="invoice-view__zoom-button invoice-view__zoom-button--fit"
              aria-label="화면 맞춤"
              onClick={() => setUserScale(1)}
            >
              맞춤
            </button>
          )}
        </div>
      </div>

      {toast && <div className="invoice-view__toast">{toast}</div>}
    </div>
  );
}

export default InvoiceView;
