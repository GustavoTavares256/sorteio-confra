import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Background from './components/Background.jsx';
import Spinner from './components/Spinner.jsx';
import Footer from './components/Footer.jsx';

// Cada página é carregada sob demanda (o participante não baixa o painel do organizador).
const HomePage = lazy(() => import('./pages/HomePage.jsx'));
const OrganizerPage = lazy(() => import('./pages/OrganizerPage.jsx'));
const RevealPage = lazy(() => import('./pages/RevealPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

export default function App() {
  return (
    <>
      <Background />
      <div className="relative z-10 flex min-h-dvh flex-col">
        <div className="flex flex-1 flex-col">
          <Suspense fallback={<div className="grid flex-1 place-items-center text-gold-300"><Spinner className="size-8" /></div>}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/organizar/:id" element={<OrganizerPage />} />
              <Route path="/sorteio/:token" element={<RevealPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </div>
        <Footer />
      </div>
    </>
  );
}
