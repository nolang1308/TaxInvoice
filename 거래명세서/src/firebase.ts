import { initializeApp } from 'firebase/app';
import { initializeFirestore, persistentLocalCache } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBhXBufvNx0S3SnBnNyJfrrLP4maX59J4A',
  authDomain: 'urimini-invoice.firebaseapp.com',
  projectId: 'urimini-invoice',
  storageBucket: 'urimini-invoice.firebasestorage.app',
  messagingSenderId: '337410300730',
  appId: '1:337410300730:web:c2428a919a04afd7b68e03',
};

const app = initializeApp(firebaseConfig);

// 오프라인 캐시: 네트워크가 없어도 기록·조회 가능, 연결되면 자동 동기화
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache(),
  // time·route처럼 값이 없을 수 있는 필드를 그대로 저장할 수 있게 함
  ignoreUndefinedProperties: true,
});
