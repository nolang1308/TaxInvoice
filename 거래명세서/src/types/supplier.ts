export interface Supplier {
  /** 사업자등록번호 */
  registrationNumber: string;
  /** 상호 */
  companyName: string;
  /** 대표자 성명 */
  ownerName: string;
  /** 사업장 주소 */
  address: string;
  /** 업태 */
  businessType: string;
  /** 종목 */
  businessItem: string;
}

export const DEFAULT_SUPPLIER: Supplier = {
  registrationNumber: '240-03-00841',
  companyName: '우리미니추레라',
  ownerName: '황재명',
  address: '경북 칠곡군 왜관읍 강변대로 1310, 302동 301호',
  businessType: '운수업',
  businessItem: '화 물',
};
