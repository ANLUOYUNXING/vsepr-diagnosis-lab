import { useEffect, useState } from 'react';
import { MOLECULE_BY_ID, type MoleculeId, type ViewMode } from './data/molecules';
import { ORGANIC_SPECIES_BY_ID } from './data/organicSpecies';
import { moleculeIdFromHash, moleculePageHash } from './lib/moleculeRoutes';
import { LEGACY_SKELETAL_IDS } from './lib/skeletalSupport';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LabSection } from './components/LabSection';
import { MethodSection } from './components/MethodSection';
import { OrganicSpeciesSection } from './components/OrganicSpeciesSection';
import { QuizSection } from './components/QuizSection';

function anchorFromHash(hash: string): string | null {
  if (moleculeIdFromHash(hash)) return null;
  return hash.startsWith('#') && !hash.startsWith('#/') ? hash.slice(1) : '';
}

/** New organic pages read their default from availableViews; legacy organic
 *  models have no availableViews field, so their five reviewed ids live here. */
function preferredViewFor(id: MoleculeId): ViewMode {
  const organic = ORGANIC_SPECIES_BY_ID[id];
  if (organic) return organic.availableViews[0] ?? 'ball-stick';
  return LEGACY_SKELETAL_IDS.has(id) ? 'skeletal' : 'ball-stick';
}

export default function App() {
  const [selectedId, setSelectedId] = useState<MoleculeId>(
    () => moleculeIdFromHash(window.location.hash) ?? 'h2o',
  );
  const [isMoleculePage, setIsMoleculePage] = useState(
    () => moleculeIdFromHash(window.location.hash) !== null,
  );
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    const id = moleculeIdFromHash(window.location.hash);
    return id ? preferredViewFor(id) : 'ball-stick';
  });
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
        setViewMode(preferredViewFor(id));
        setShowAngles(true);
        setShowLonePairs(true);
        setShowDipole(false);
        setPendingAnchor(null);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        return;
      }

      setIsMoleculePage(false);
      setPendingAnchor(anchorFromHash(window.location.hash));
      // Organic species live on their own hash pages; returning home falls back
      // to the legacy home workbench instead of passing an unknown id to it.
      setSelectedId((current) => (ORGANIC_SPECIES_BY_ID[current] ? 'h2o' : current));
    };

    const initialFrame = window.requestAnimationFrame(syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (isMoleculePage) return;
    // Returning from an organic page can leave the shared legacy view state on
    // 'skeletal' while the home workbench is showing a non-organic model.
    if (viewMode === 'skeletal' && !LEGACY_SKELETAL_IDS.has(selectedId)) {
      setViewMode('ball-stick');
    }
  }, [isMoleculePage, selectedId, viewMode]);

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
    const entry = ORGANIC_SPECIES_BY_ID[selectedId] ?? MOLECULE_BY_ID[selectedId];
    document.title =
      isMoleculePage && entry
        ? `${entry.name} ${entry.formula} · 构见 VSEPR 诊断器`
        : '构见 · 分子结构 VSEPR 诊断器';
  }, [isMoleculePage, selectedId]);

  const openMoleculePage = (id: MoleculeId) => {
    setSelectedId(id);
    setViewMode(preferredViewFor(id));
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

  const handleHomeCatalogSelect = (id: MoleculeId) => {
    if (ORGANIC_SPECIES_BY_ID[id]) {
      openMoleculePage(id);
    } else {
      setSelectedId(id);
      setViewMode(preferredViewFor(id));
    }
  };

  const openMoleculeFromQuiz = (id: MoleculeId) => {
    setSelectedId(id);
    setViewMode(preferredViewFor(id));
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

  const organicSpecies = ORGANIC_SPECIES_BY_ID[selectedId];
  const homeSelectedId = organicSpecies ? 'h2o' : selectedId;

  return (
    <div className="app">
      <Header
        onOpenMolecule={openMoleculePage}
        routeKey={`${isMoleculePage ? 'molecule' : 'home'}:${selectedId}`}
      />
      <main>
        {isMoleculePage ? (
          organicSpecies ? (
            <OrganicSpeciesSection species={organicSpecies} />
          ) : (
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
          )
        ) : (
          <>
            <span id="top" aria-hidden="true" />
            <LabSection
              selectedId={homeSelectedId}
              onSelect={handleHomeCatalogSelect}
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
