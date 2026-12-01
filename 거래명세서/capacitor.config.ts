import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.invoice',
  appName: '우리미니추레라',
  webDir: 'dist',
  plugins: {
    SplashScreen: {
      // 앱이 준비되면 App.tsx에서 hide()로 먼저 닫음 — 이 시간은 상한선
      launchShowDuration: 3000,
      launchAutoHide: true,
      backgroundColor: '#ffffff',
      showSpinner: false,
    },
  },
};

export default config;
