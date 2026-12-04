/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { AboutAndFooter } from './components/AboutAndFooter';
import { AppLandingPage } from './components/app-landing/AppLandingPage';
import { BuildGallery } from './components/BuildGallery';
import { BuildStageModal } from './components/BuildStageModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeroSpotlight } from './components/HeroSpotlight';
import { Navbar } from './components/Navbar';
import { StudioManagerDrawer, StudioTab } from './components/StudioManagerDrawer';
import { getAppLandingConfig } from './config/appLandingConfigs';
import { CatalogProvider, useCatalog } from './context/CatalogContext';
import { BuildItem } from './types/build';

function parseAppSlugFromHash(hash: string): string | null {
  const match = hash.match(/^#\/apps\/([a-zA-Z0-9_-]+)/);
  return match ? match[1].toLowerCase() : null;
}

const ShowcaseAppContent: React.FC = () => {
  const { toastMessage, builds, profile } = useCatalog();
  const [activeAppSlug, setActiveAppSlug] = useState<string | null>(() =>
    typeof window !== 'undefined' ? parseAppSlugFromHash(window.location.hash) : null
  );
  const [inspectingId, setInspectingId] = useState<string | null>(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<StudioTab>('catalog');
  const [editingBuild, setEditingBuild] = useState<BuildItem | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setActiveAppSlug(parseAppSlugFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openAppPage = useCallback((slug: string) => {
    setInspectingId(null);
    setStudioOpen(false);
    setActiveAppSlug(slug);
    window.location.hash = `/apps/${slug}`;
  }, []);

  const navigateHome = useCallback(() => {
    setActiveAppSlug(null);
    if (window.location.hash.startsWith('#/apps/')) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    document.title = `${profile.brandName || 'NexoraFly'} — Editorial Build Showcase`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [profile.brandName]);

  const activeAppConfig = activeAppSlug ? getAppLandingConfig(activeAppSlug) : null;

  if (activeAppConfig) {
    return (
      <AppLandingPage
        config={activeAppConfig}
        hubBrandName={profile.brandName || 'NexoraFly'}
        onBackToHub={navigateHome}
      />
    );
  }

  const inspectedBuild = inspectingId ? builds.find((b) => b.id === inspectingId) || null : null;

  const openStudioCatalog = () => {
    setEditingBuild(null);
    setStudioTab('catalog');
    setStudioOpen(true);
  };

  const openNewBuild = () => {
    setEditingBuild(null);
    setStudioTab('editor');
    setStudioOpen(true);
  };

  const openEditBuild = (build: BuildItem) => {
    setEditingBuild(build);
    setStudioTab('editor');
    setStudioOpen(true);
  };

  return (
    <div id="top" className="min-h-screen bg-white text-[#111111] flex flex-col">
      <Navbar onOpenStudio={openStudioCatalog} />

      <main className="flex-1">
        <HeroSpotlight
          onInspectBuild={(build) => setInspectingId(build.id)}
          onOpenAppPage={openAppPage}
          onOpenNewBuild={openNewBuild}
        />
        <BuildGallery
          onInspectBuild={(build) => setInspectingId(build.id)}
          onOpenAppPage={openAppPage}
          onOpenNewBuild={openNewBuild}
          onEditBuild={openEditBuild}
          onOpenStudio={openStudioCatalog}
        />
        <AboutAndFooter onOpenStudio={openStudioCatalog} onOpenAppPage={openAppPage} />
      </main>

      <BuildStageModal
        build={inspectedBuild}
        onClose={() => setInspectingId(null)}
        onEdit={openEditBuild}
        onOpenAppPage={openAppPage}
      />

      <StudioManagerDrawer
        open={studioOpen}
        initialTab={studioTab}
        editingBuild={editingBuild}
        onClose={() => setStudioOpen(false)}
        onSelectEditBuild={setEditingBuild}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-3 text-xs tracking-wide font-medium text-white bg-[#111111] border border-white/15 rounded-none shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <CatalogProvider>
        <ShowcaseAppContent />
      </CatalogProvider>
    </ErrorBoundary>
  );
}
