import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, X } from 'lucide-react';
import { findAppLandingSlugForBuild } from '../config/appLandingConfigs';
import { useCatalog } from '../context/CatalogContext';
import { BuildCategory, BuildItem, CATEGORY_LABELS } from '../types/build';

interface BuildGalleryProps {
  onInspectBuild: (build: BuildItem) => void;
  onOpenAppPage: (slug: string) => void;
  onOpenNewBuild: () => void;
  onEditBuild: (build: BuildItem) => void;
  onOpenStudio: () => void;
}

const FILTER_OPTIONS: { value: 'all' | BuildCategory; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'website', label: 'Websites' },
  { value: 'web-app', label: 'Web Apps' },
  { value: 'mobile-app', label: 'Mobile Apps' },
  { value: 'tool', label: 'Tools' },
];

export const BuildGallery: React.FC<BuildGalleryProps> = ({
  onInspectBuild,
  onOpenAppPage,
  onOpenNewBuild,
  onEditBuild,
  onOpenStudio,
}) => {
  const { builds, profile, isOwner, loading } = useCatalog();
  const [selectedCategory, setSelectedCategory] = useState<'all' | BuildCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [pageIndex, setPageIndex] = useState(0);
  const [showAllBuilds, setShowAllBuilds] = useState(false);
  const [spotlightOffset, setSpotlightOffset] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleBuilds = useMemo(() => {
    const queryLower = searchQuery.trim().toLowerCase();
    return builds.filter((b) => {
      if (!b.published && !isOwner) return false;
      if (selectedCategory !== 'all' && b.category !== selectedCategory) return false;
      if (!queryLower) return true;
      return (
        b.title.toLowerCase().includes(queryLower) ||
        b.tagline.toLowerCase().includes(queryLower) ||
        b.techStack.some((t) => t.toLowerCase().includes(queryLower))
      );
    });
  }, [builds, isOwner, selectedCategory, searchQuery]);

  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(visibleBuilds.length / pageSize));
  const safePageIndex = Math.min(pageIndex, totalPages - 1);

  const displayedBuilds = showAllBuilds
    ? visibleBuilds
    : visibleBuilds.slice(safePageIndex * pageSize, safePageIndex * pageSize + pageSize);

  const spotlightPool = useMemo(() => {
    const publicOrOwner = builds.filter((b) => b.published || isOwner);
    const featuredFirst = [
      ...publicOrOwner.filter((b) => b.featured || b.pinnedHero),
      ...publicOrOwner.filter((b) => !b.featured && !b.pinnedHero),
    ];
    return featuredFirst;
  }, [builds, isOwner]);

  const visibleSpotlights = useMemo(() => {
    if (spotlightPool.length <= 3) return spotlightPool;
    const result: BuildItem[] = [];
    for (let i = 0; i < 3; i++) {
      result.push(spotlightPool[(spotlightOffset + i) % spotlightPool.length]);
    }
    return result;
  }, [spotlightPool, spotlightOffset]);

  const handleCardAction = (build: BuildItem) => {
    const appSlug = findAppLandingSlugForBuild(build);
    if (appSlug) {
      onOpenAppPage(appSlug);
    } else {
      onInspectBuild(build);
    }
  };

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="bg-white">
      {/* 3. 4-COLUMN SHARP PORTRAIT GALLERY ROW (Reference Screen 3) */}
      <section id="work" className="pb-20 sm:pb-28">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
          {/* Top Bar: Condensed Section Title + Subtle Filters + Carousel Arrows */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 mb-5 border-b border-[#EFEFEF]">
            <div className="flex flex-wrap items-baseline gap-6">
              <h2 className="font-condensed text-xl sm:text-2xl font-semibold uppercase tracking-[0.04em] text-[#111111]">
                Latest Builds
              </h2>

              {/* Quiet Editorial Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter builds by category"
                className="flex items-center flex-wrap gap-5 text-xs"
              >
                {FILTER_OPTIONS.map((opt) => {
                  const active = selectedCategory === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setSelectedCategory(opt.value);
                        setPageIndex(0);
                      }}
                      className={`pb-0.5 border-b transition-colors whitespace-nowrap ${
                        active
                          ? 'text-[#111111] border-[#111111] font-medium'
                          : 'text-[#737373] border-transparent hover:text-[#111111]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between lg:justify-end gap-4">
              {/* Minimal Hairline Search */}
              <div className="relative w-48 sm:w-56">
                <Search className="w-3.5 h-3.5 text-[#737373] absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPageIndex(0);
                  }}
                  placeholder="Search builds..."
                  aria-label="Search builds"
                  className="w-full pl-5 pr-5 py-1 text-xs bg-transparent border-b border-[#DCDCDC] focus:border-[#111111] text-[#111111] placeholder:text-[#8E8E8E] focus:outline-none rounded-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#111111]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {visibleBuilds.length > pageSize && (
                <button
                  type="button"
                  onClick={() => setShowAllBuilds((prev) => !prev)}
                  className="text-[11px] uppercase tracking-[0.14em] text-[#666666] hover:text-[#111111] whitespace-nowrap"
                >
                  {showAllBuilds ? 'Row View' : `View All (${visibleBuilds.length})`}
                </button>
              )}

              {isOwner && (
                <button
                  type="button"
                  onClick={onOpenNewBuild}
                  className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#111111] hover:text-[#55557A] whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              )}

              {/* Minimal < > Arrows matching Reference Screen 3 */}
              {!showAllBuilds && totalPages > 1 && (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setPageIndex((prev) => (prev - 1 + totalPages) % totalPages)
                    }
                    aria-label="Previous builds"
                    className="p-1.5 text-[#737373] hover:text-[#111111] transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPageIndex((prev) => (prev + 1) % totalPages)}
                    aria-label="Next builds"
                    className="p-1.5 text-[#737373] hover:text-[#111111] transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 4-Column Sharp-Corner Portrait Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="space-y-3">
                  <div className="aspect-[3/4] bg-[#F4F4F4] animate-pulse" />
                  <div className="h-4 w-2/3 bg-[#F4F4F4] animate-pulse" />
                </div>
              ))}
            </div>
          ) : displayedBuilds.length === 0 ? (
            <div className="py-20 text-center border border-[#EFEFEF] bg-[#FAFAFA] space-y-4">
              <p className="font-editorial italic text-3xl text-[#111111]">No matching builds</p>
              <p className="text-xs text-[#666666] max-w-md mx-auto">
                {searchQuery || selectedCategory !== 'all'
                  ? 'Clear your filter or search query to view the full catalog.'
                  : 'Add your first website or app in the Studio Manager to display it here.'}
              </p>
              <div className="flex items-center justify-center gap-5 pt-2">
                {(searchQuery || selectedCategory !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                    className="text-[11px] uppercase tracking-[0.16em] text-[#111111] pb-1 border-b border-[#111111]"
                  >
                    Reset Filters
                  </button>
                )}
                {isOwner && (
                  <button
                    type="button"
                    onClick={onOpenNewBuild}
                    className="text-[11px] uppercase tracking-[0.16em] text-[#55557A] pb-1 border-b border-[#55557A]"
                  >
                    Add Build
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-2 gap-y-10">
              {displayedBuilds.map((build) => {
                const appSlug = findAppLandingSlugForBuild(build);
                const imgBroken = !build.coverImage || failedImages[build.id];

                return (
                  <article
                    key={build.id}
                    onClick={() => handleCardAction(build)}
                    className="group cursor-pointer flex flex-col"
                  >
                    {/* Sharp Portrait Gallery Plinth */}
                    <div className="aspect-[3/4] w-full bg-[#F5F5F5] overflow-hidden relative rounded-none">
                      {!imgBroken ? (
                        <img
                          src={build.coverImage}
                          alt={`${build.title} — ${CATEGORY_LABELS[build.category]}`}
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(build.id)}
                          className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#F3F3F5] flex flex-col justify-between p-6">
                          <span className="text-[11px] uppercase tracking-[0.16em] text-[#666666]">
                            {CATEGORY_LABELS[build.category]}
                          </span>
                          <p className="font-editorial italic text-3xl text-[#111111] leading-tight">
                            {build.title}
                          </p>
                          <span className="font-mono text-xs text-[#666666] tabular-nums">
                            {build.year}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Borderless Luxury Editorial Caption Beneath Plate (Reference Screen 3) */}
                    <div className="pt-3.5 flex items-start justify-between gap-4">
                      <div className="min-w-0 space-y-0.5">
                        <h3 className="text-[13px] font-semibold text-[#111111] group-hover:text-[#55557A] transition-colors truncate">
                          {build.title}
                        </h3>
                        <p className="text-[12px] text-[#555555] truncate">
                          {CATEGORY_LABELS[build.category]}
                          {appSlug ? ' · Full Showcase' : ''}
                          {!build.published ? ' · Draft' : ''}
                        </p>
                        <p className="text-[11px] text-[#7A7A7A] line-clamp-1 pt-0.5">
                          {build.tagline}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0 text-right">
                        <span className="text-[12px] font-mono tabular-nums text-[#111111]">
                          {build.year}
                        </span>
                        {isOwner && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditBuild(build);
                            }}
                            aria-label={`Edit ${build.title}`}
                            className="inline-flex items-center gap-1 text-[11px] text-[#737373] hover:text-[#111111] transition-colors"
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. HOUSE OF NEXORA — ASYMMETRIC ARCHITECTURAL MANIFESTO SPLIT (Reference Screen 4) */}
      <section id="about" className="py-20 sm:py-28 lg:py-32 bg-white border-t border-[#F0F0F0]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left: Bespoke Fine-Ink Architectural Studio Crest on Pure White */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="w-full max-w-[440px] aspect-square bg-white flex items-center justify-center overflow-hidden">
              <img
                src="/src/assets/images/house_of_nexora_emblem_1796337377945.jpg"
                alt={`Architectural crest of House of ${profile.brandName || 'NexoraFly'}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </div>
          </div>

          {/* Right: Editorial Serif Heading, Two Calm Paragraphs & Underlined Link */}
          <div className="lg:col-span-6 max-w-[46ch] space-y-6">
            <h2 className="font-editorial text-4xl sm:text-5xl font-normal tracking-[-0.01em] text-[#111111]">
              House of {profile.brandName || 'NexoraFly'}
            </h2>

            <div className="space-y-4 text-sm sm:text-[15px] text-[#3A3A3A] leading-[1.8]">
              <p>{profile.aboutTitle || 'Designed for clarity, engineered to ship.'}</p>
              <p className="whitespace-pre-line">{profile.aboutBio}</p>
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-7">
              <button
                type="button"
                onClick={onOpenStudio}
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#111111] pb-1 border-b border-[#111111] hover:text-[#55557A] hover:border-[#55557A] transition-colors whitespace-nowrap"
              >
                {isOwner ? 'Open Studio Manager' : 'Manage Catalog'}
              </button>
              {profile.contactUrl && (
                <a
                  href={profile.contactUrl}
                  target={profile.contactUrl.startsWith('mailto:') ? undefined : '_blank'}
                  rel={profile.contactUrl.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                  className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#666666] hover:text-[#111111] pb-1 border-b border-transparent hover:border-[#111111] transition-colors whitespace-nowrap"
                >
                  Inquiries
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5. 3-COLUMN FULL-BLEED PORTRAIT EDITORIAL SPOTLIGHTS (Reference Screen 5) */}
      {visibleSpotlights.length > 0 && (
        <section id="spotlights" className="pb-20 sm:pb-28 bg-white">
          <div className="max-w-[1440px] mx-auto px-5 sm:px-10">
            <div className="flex items-center justify-between gap-4 pb-5">
              <h2 className="font-condensed text-xl sm:text-2xl font-semibold uppercase tracking-[0.04em] text-[#111111]">
                Featured Spotlights
              </h2>

              {spotlightPool.length > 3 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setSpotlightOffset(
                        (prev) => (prev - 1 + spotlightPool.length) % spotlightPool.length
                      )
                    }
                    aria-label="Previous featured spotlights"
                    className="p-1.5 text-[#737373] hover:text-[#111111] transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSpotlightOffset((prev) => (prev + 1) % spotlightPool.length)
                    }
                    aria-label="Next featured spotlights"
                    className="p-1.5 text-[#737373] hover:text-[#111111] transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {visibleSpotlights.map((build) => {
                const appSlug = findAppLandingSlugForBuild(build);
                const imgBroken = !build.coverImage || failedImages[build.id];

                return (
                  <article
                    key={build.id}
                    onClick={() => handleCardAction(build)}
                    className="group relative aspect-[3/4] sm:aspect-[4/5] w-full overflow-hidden bg-[#181922] cursor-pointer rounded-none"
                  >
                    {!imgBroken ? (
                      <img
                        src={build.coverImage}
                        alt={`${build.title} spotlight`}
                        referrerPolicy="no-referrer"
                        onError={() => markImageFailed(build.id)}
                        className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-[#232538] to-[#111219]" />
                    )}

                    {/* Measured Bottom Contrast Scrim */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                    />

                    {/* Crisp Bottom-Left Editorial Overlay (Reference Screen 5) */}
                    <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 space-y-1.5 text-white">
                      <p className="text-[11px] text-white/80 tracking-[0.04em]">
                        {CATEGORY_LABELS[build.category]} · {build.year}
                      </p>
                      <h3 className="font-condensed text-2xl sm:text-3xl font-semibold uppercase tracking-[0.02em] leading-none text-white">
                        {build.title}
                      </h3>
                      <div className="pt-2">
                        <span className="inline-block text-[10px] font-medium uppercase tracking-[0.2em] text-white pb-0.5 border-b border-white/75 group-hover:border-white transition-colors">
                          {appSlug ? 'Open App Page' : 'Read More'}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
