import { useEffect, useState } from 'react';
import logo from '../../assets/splash.svg';
import './SplashOverlay.scss';

/** 로고를 보여주는 시간(ms) — 이후 페이드아웃 */
const SHOW_DURATION = 1000;
const FADE_DURATION = 400;

function SplashOverlay() {
  const [hiding, setHiding] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const hideTimer = window.setTimeout(() => setHiding(true), SHOW_DURATION);
    const goneTimer = window.setTimeout(() => setGone(true), SHOW_DURATION + FADE_DURATION);
    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(goneTimer);
    };
  }, []);

  if (gone) return null;

  return (
    <div className={`splash-overlay${hiding ? ' splash-overlay--hiding' : ''}`}>
      <img className="splash-overlay__logo" src={logo} alt="우리미니추레라" />
    </div>
  );
}

export default SplashOverlay;
