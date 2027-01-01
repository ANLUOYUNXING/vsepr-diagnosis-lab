import { useEffect, useState } from 'react';
import { MOLECULE_BY_ID, type MoleculeId, type ViewMode } from './data/molecules';
import { ORGANIC_SPECIES_BY_ID } from './data/organicSpecies';
import { moleculePageHash } from './lib/moleculeRoutes';
import { parseAppHash, routeToHash, type AppRoute } from './lib/appRoutes';
import { LEGACY_SKELETAL_IDS } from './lib/skeletalSupport';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LabSection } from './components/LabSection';
import { MethodSection } from './components/MethodSection';
import { OrganicSpeciesSection } from './components/OrganicSpeciesSection';
import { PortalPage } from './components/PortalPage';
import { QuizSection, createQuizProgress, type QuizProgress } from './components/QuizSection';

/** New organic pages read their default from availableViews; legacy organic
 *  models have no availableViews field, so their five reviewed ids live here. */
function preferredViewFor(id: MoleculeId): ViewMode {
  const organic = ORGANIC_SPECIES_BY_ID[id];
  if (organic) return organic.availableViews[0] ?? 'ball-stick';
  return LEGACY_SKELETAL_IDS.has(id) ? 'skeletal' : 'ball-stick';
}

function pageTitle(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '构见 · 分子结构 VSEPR 诊断器';
    case 'lab':
      return '3D 诊断台 · 构见';
    case 'method':
      return '三步诊断法 · 构见';
    case 'quiz':
      return '即时诊断 · 构见';
    case 'molecule': {
      const entry = ORGANIC_SPECIES_BY_ID[route.moleculeId] ?? MOLECULE_BY_ID[route.moleculeId];
      return entry
        ? `${entry.name} ${entry.formula} · 构见 VSEPR 诊断器`
        : '构见 · 分子结构 VSEPR 诊断器';
    }
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseAppHash(window.location.hash));
  const [selectedId, setSelectedId] = useState<MoleculeId>(() =>
    route.page === 'molecule' ? route.moleculeId : 'h2o',
  );
  const [viewMode, setViewMode] = useState<ViewMode>(() =>
    route.page === 'molecule' ? preferredViewFor(route.moleculeId) : 'ball-stick',
  );
  const [showAngles, setShowAngles] = useState(true);
  const [showLonePairs, setShowLonePairs] = useState(true);
  const [showDipole, setShowDipole] = useState(false);
  const [quizProgress, setQuizProgress] = useState<QuizProgress>(createQuizProgress);

  useEffect(() => {
    const syncRoute = () => {
      const next = parseAppHash(window.location.hash);
      const canonicalHash = routeToHash(next);

      // Normalise old inline anchors (#lab, #method, #quiz) and unknown hashes
      // without adding an extra history entry during the redirect.
      if (window.location.hash !== canonicalHash) {
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${window.location.search}${canonicalHash}`,
        );
      }

      setRoute(next);
      if (next.page === 'molecule') {
        setSelectedId(next.moleculeId);
        setViewMode(preferredViewFor(next.moleculeId));
        setShowAngles(true);
        setShowLonePairs(true);
        setShowDipole(false);
      } else {
        // Leaving a dedicated organic page should not leave its skeletal view
        // attached to the legacy lab workbench or the learning overview.
        setSelectedId((current) => (ORGANIC_SPECIES_BY_ID[current] ? 'h2o' : current));
      }

      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    };

    const initialFrame = window.requestAnimationFrame(syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (route.page === 'molecule') return;
    // Returning from an organic page can leave the shared view state on
    // 'skeletal' while the lab is showing a non-organic model.
    if (viewMode === 'skeletal' && !LEGACY_SKELETAL_IDS.has(selectedId)) {
      setViewMode('ball-stick');
    }
  }, [route.page, selectedId, viewMode]);

  useEffect(() => {
    document.title = pageTitle(route);
  }, [route]);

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

  const handleLabCatalogSelect = (id: MoleculeId) => {
    if (ORGANIC_SPECIES_BY_ID[id]) {
      openMoleculePage(id);
    } else {
      setSelectedId(id);
      setViewMode(preferredViewFor(id));
    }
  };

  const labSelectedId = ORGANIC_SPECIES_BY_ID[selectedId] ? 'h2o' : selectedId;
  const activeMoleculeId = route.page === 'molecule' ? route.moleculeId : null;
  const organicSpecies = activeMoleculeId ? ORGANIC_SPECIES_BY_ID[activeMoleculeId] : undefined;
  const routeKey =
    route.page === 'molecule'
      ? `molecule:${route.moleculeId}`
      : route.page === 'lab'
        ? `lab:${labSelectedId}`
        : route.page;

  return (
    <div className={`app app--${route.page}`}>
      <Header page={route.page} onOpenMolecule={openMoleculePage} routeKey={routeKey} />
      <main>
        {route.page === 'home' && <PortalPage />}

        {route.page === 'lab' && (
          <LabSection
            selectedId={labSelectedId}
            onSelect={handleLabCatalogSelect}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            showAngles={showAngles}
            onShowAnglesChange={setShowAngles}
            showLonePairs={showLonePairs}
            onShowLonePairsChange={setShowLonePairs}
            showDipole={showDipole}
            onShowDipoleChange={setShowDipole}
          />
        )}

        {route.page === 'method' && <MethodSection />}

        {route.page === 'quiz' && (
          <QuizSection
            onOpenMolecule={openMoleculePage}
            progress={quizProgress}
            onProgressChange={setQuizProgress}
          />
        )}

        {activeMoleculeId &&
          (organicSpecies ? (
            <OrganicSpeciesSection species={organicSpecies} />
          ) : (
            <LabSection
              selectedId={activeMoleculeId}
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
          ))}
      </main>
      <Footer />
    </div>
  );
}
