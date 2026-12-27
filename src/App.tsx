import { useEffect, useState } from 'react';
import { MOLECULE_BY_ID, type MoleculeId, type ViewMode } from './data/molecules';
import { moleculeIdFromHash, moleculePageHash } from './lib/moleculeRoutes';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { LabSection } from './components/LabSection';
import { MethodSection } from './components/MethodSection';
import { QuizSection } from './components/QuizSection';

function anchorFromHash(hash: string): string | null {
  if (moleculeIdFromHash(hash)) return null;
  return hash.startsWith('#') && !hash.startsWith('#/') ? hash.slice(1) : '';
}

export default function App() {
  const [selectedId, setSelectedId] = useState<MoleculeId>(
    () => moleculeIdFromHash(window.location.hash) ?? 'h2o',
  );
  const [isMoleculePage, setIsMoleculePage] = useState(
    () => moleculeIdFromHash(window.location.hash) !== null,
  );
  const [viewMode, setViewMode] = useState<ViewMode>('ball-stick');
  const [showAngles, setShowAngles] = useState(true);
  const [showLonePairs, setShowLonePairs] = useState(true);
  const [showDipole, setShowDipole] = useState(false);
  const [pendingAnchor, setPendingAnchor] = useState<string | null>(() =>
    anchorFromHash(window.location.hash),
  );

  useEffect(() => {
    const syncRoute = () => {
      const id = moleculeIdFromHash(window.location.hash);
      if (id) {
        setSelectedId(id);
        setIsMoleculePage(true);
        setViewMode('ball-stick');
        setShowAngles(true);
        setShowLonePairs(true);
        setShowDipole(false);
        setPendingAnchor(null);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        return;
      }

      setIsMoleculePage(false);
      setPendingAnchor(anchorFromHash(window.location.hash));
    };

    const initialFrame = window.requestAnimationFrame(syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (isMoleculePage || pendingAnchor === null) return;
    const frame = window.requestAnimationFrame(() => {
      if (pendingAnchor) {
        document.getElementById(pendingAnchor)?.scrollIntoView({ block: 'start', behavior: 'instant' });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isMoleculePage, pendingAnchor]);

  useEffect(() => {
    document.title = isMoleculePage
      ? `${MOLECULE_BY_ID[selectedId].name} ${MOLECULE_BY_ID[selectedId].formula} · 构见 VSEPR 诊断器`
      : '构见 · 分子结构 VSEPR 诊断器';
  }, [isMoleculePage, selectedId]);

  const openMoleculePage = (id: MoleculeId) => {
    setSelectedId(id);
    setViewMode('ball-stick');
    setShowAngles(true);
    setShowLonePairs(true);
    setShowDipole(false);

    const hash = moleculePageHash(id);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  };

  const openMoleculeFromQuiz = (id: MoleculeId) => {
    setSelectedId(id);
    setViewMode('ball-stick');
    setShowAngles(true);
    setShowLonePairs(true);
    setShowDipole(false);
    window.setTimeout(() => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('workbench')?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 80);
  };

  return (
    <div className="app">
      <Header
        onOpenMolecule={openMoleculePage}
        routeKey={`${isMoleculePage ? 'molecule' : 'home'}:${selectedId}`}
      />
      <main>
        {isMoleculePage ? (
          <LabSection
            selectedId={selectedId}
            onSelect={openMoleculePage}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            showAngles={showAngles}
            onShowAnglesChange={setShowAngles}
            showLonePairs={showLonePairs}
            onShowLonePairsChange={setShowLonePairs}
            showDipole={showDipole}
            onShowDipoleChange={setShowDipole}
            standalone
          />
        ) : (
          <>
            <Hero />
            <LabSection
              selectedId={selectedId}
              onSelect={setSelectedId}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              showAngles={showAngles}
              onShowAnglesChange={setShowAngles}
              showLonePairs={showLonePairs}
              onShowLonePairsChange={setShowLonePairs}
              showDipole={showDipole}
              onShowDipoleChange={setShowDipole}
            />
            <MethodSection />
            <QuizSection onOpenMolecule={openMoleculeFromQuiz} />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
