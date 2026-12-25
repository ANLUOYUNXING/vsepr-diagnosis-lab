import { useState } from 'react';
import type { MoleculeId, ViewMode } from './data/molecules';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { LabSection } from './components/LabSection';
import { MethodSection } from './components/MethodSection';
import { QuizSection } from './components/QuizSection';

export default function App() {
  const [selectedId, setSelectedId] = useState<MoleculeId>('h2o');
  const [viewMode, setViewMode] = useState<ViewMode>('ball-stick');
  const [showAngles, setShowAngles] = useState(true);
  const [showLonePairs, setShowLonePairs] = useState(true);
  const [showDipole, setShowDipole] = useState(false);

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
      <Header />
      <main>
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
      </main>
      <Footer />
    </div>
  );
}
