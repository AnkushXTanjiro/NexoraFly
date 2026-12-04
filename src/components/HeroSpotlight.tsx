import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { findAppLandingSlugForBuild } from '../config/appLandingConfigs';
import { useCatalog } from '../context/CatalogContext';
import { BuildItem, CATEGORY_LABELS } from '../types/build';
import { NexoraLogo } from './NexoraLogo';

interface HeroSpotlightProps {
  onInspectBuild: (build: BuildItem) => void;
  onOpenAppPage: (slug: string) => void;
  onOpenNewBuild: () => void;
}

export const HeroSpotlight: React.FC<HeroSpotlightProps> = ({
  onInspectBuild,
  onOpenAppPage,
  onOpenNewBuild,
}) => {
  const { builds, profile, isOwner, loading } = useCatalog();

  const spotlightCandidates = useMemo(() => {
    const visible = builds.filter((b) => b.published || isOwner);
    if (visible.length === 0) return [];
    const pinned = visible.find((b) => b.pinnedHero);
    if (!pinned) return visible;
    return [pinned, ...visible.filter((b) => b.id !== pinned.id)];
  }, [builds, isOwner]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (activeIndex >= spotlightCandidates.length) {
      setActiveIndex(0);
    }
  }, [spotlightCandidates.length, activeIndex]);

  const activeBuild = spotlightCandidates[activeIndex] || null;
  const activeAppSlug = activeBuild ? findAppLandingSlugForBuild(activeBuild) : null;

  useEffect(() => {
    setImgFailed(false);
  }, [activeBuild?.coverImage]);

  const handleCycle = (delta: number) => {
    if (spotlightCandidates.length <= 1) return;
    setActiveIndex(
      (prev) => (prev + delta + spotlightCandidates.length) % spotlightCandidates.length
    );
  };

  const handleExploreActive = () => {
    if (!activeBuild) return;
    if (activeAppSlug) {
      onOpenAppPage(activeAppSlug);
    } else {
      onInspectBuild(activeBuild);
    }
  };

  const brandName = (profile.brandName || 'NexoraFly').trim();

  return (
    <>
      {/* 1. FULL-BLEED CINEMATIC EDITORIAL HERO (Reference Screen 1) */}
      <section
        id="featured"
        className="relative w-full min-h-[86vh] lg:min-h-[92vh] bg-[#141418] overflow-hidden flex flex-col justify-between"
      >
        {/* Full-Bleed Background Visual */}
        {!loading && activeBuild?.coverImage && !imgFailed ? (
          <img
            src={activeBuild.coverImage}
            alt={`${activeBuild.title} — ${brandName} featured build`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#1B1D29] via-[#12131A] to-[#27273D]" />
        )}

        {/* Measured Editorial Contrast Scrims */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-black/75"
        />

        {/* Monumental Bespoke Brand Lockup (Echoing Reference Screen 1) */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-10 pt-16 sm:pt-18">
          <a
            href="#top"
            aria-label={brandName}
            className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <NexoraLogo brandName={brandName} variant="hero" />
          </a>
        </div>

        {/* Bottom-Left Spotlight Caption & Bottom-Right Stepper */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-5 sm:px-10 pb-10 sm:pb-14 pt-24 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          {activeBuild ? (
            <div className="space-y-2.5 max-w-xl">
              <p className="text-xs sm:text-sm text-white/85 tracking-[0.04em]">
                {CATEGORY_LABELS[activeBuild.category]} · {activeBuild.year}
                {!activeBuild.published ? ' · Draft' : ''}
              </p>

              <h1 className="font-condensed text-4xl sm:text-6xl font-semibold uppercase tracking-[0.01em] leading-[0.95] text-white">
                {activeBuild.title}
              </h1>

              <div className="pt-2 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={handleExploreActive}
                  className="text-xs font-medium uppercase tracking-[0.18em] text-white pb-1 border-b border-white/80 hover:border-white transition-colors whitespace-nowrap"
                >
                  {activeAppSlug ? 'Explore App Page' : 'Explore Build'}
                </button>

                {activeBuild.liveUrl && (
                  <a
                    href={activeBuild.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium uppercase tracking-[0.18em] text-white/80 hover:text-white pb-1 border-b border-transparent hover:border-white/70 transition-colors whitespace-nowrap"
                  >
                    Live Launch
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <h1 className="font-condensed text-4xl sm:text-6xl font-semibold uppercase text-white">
                {brandName}
              </h1>
              {isOwner && (
                <button
                  type="button"
                  onClick={onOpenNewBuild}
                  className="text-xs font-medium uppercase tracking-[0.18em] text-white pb-1 border-b border-white"
                >
                  Add Your First Build
                </button>
              )}
            </div>
          )}

          {/* Discreet Spotlight Index & Arrows */}
          {spotlightCandidates.length > 1 && (
            <div className="flex items-center gap-4 text-white/90 shrink-0">
              <span className="text-xs font-mono tabular-nums tracking-wider">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(spotlightCandidates.length).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleCycle(-1)}
                  aria-label="Previous spotlight build"
                  className="p-2 text-white/85 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleCycle(1)}
                  aria-label="Next spotlight build"
                  className="p-2 text-white/85 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. PURE WHITE ASYMMETRIC WELCOME BAND (Reference Screen 2) */}
      <section className="bg-white py-20 sm:py-28 lg:py-32">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Oversized Airy Italic Serif Greeting */}
          <div className="lg:col-span-6">
            <h2 className="font-editorial italic font-light text-[clamp(2.85rem,5.4vw,4.75rem)] leading-[1.03] tracking-[-0.015em] text-[#111111]">
              Welcome to {brandName}
            </h2>
          </div>

          {/* Right: Calm Narrow-Measure Editorial Statement */}
          <div className="lg:col-span-6 lg:pl-8 space-y-5 max-w-[46ch]">
            <p className="text-sm sm:text-[15px] text-[#111111] leading-[1.75]">
              {profile.heroHeadline}
            </p>
            {profile.heroSubheadline && (
              <p className="text-sm sm:text-[15px] text-[#4A4A4A] leading-[1.75]">
                {profile.heroSubheadline}
              </p>
            )}
            <div className="pt-3 flex flex-wrap items-center gap-7">
              <a
                href="#work"
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#111111] pb-1 border-b border-[#111111] hover:text-[#55557A] hover:border-[#55557A] transition-colors whitespace-nowrap"
              >
                Explore All Builds
              </a>
              {isOwner && (
                <button
                  type="button"
                  onClick={onOpenNewBuild}
                  className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#666666] hover:text-[#111111] pb-1 border-b border-transparent hover:border-[#111111] transition-colors whitespace-nowrap"
                >
                  + Add New Build
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
