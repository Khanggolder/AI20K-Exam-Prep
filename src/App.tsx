import { lazy, Suspense, useState } from 'react';
import './styles/global.css';

const PrepApp = lazy(() => import('./prep/PrepApp'));
const LegacyApp = lazy(() => import('./LegacyApp'));

export default function App() {
  const [legacy, setLegacy] = useState(false);
  return <Suspense fallback={<main className="page-shell" role="status">Đang mở khu ôn tập…</main>}>
    {legacy ? <LegacyApp onPrep={() => setLegacy(false)} /> : <PrepApp onLegacy={() => setLegacy(true)} />}
  </Suspense>;
}
