import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Code2,
  Monitor,
  Pencil,
  Pin,
  Smartphone,
  X,
} from 'lucide-react';
import { findAppLandingSlugForBuild } from '../config/appLandingConfigs';
import { useCatalog } from '../context/CatalogContext';
import { BuildItem, CATEGORY_LABELS } from '../types/build';
import { BuildFrameVisual } from './BuildFrameVisual';

interface BuildStageModalProps {
  build: BuildItem | null;
  onClose: () => void;
  onEdit: (build: BuildItem) => void;
  onOpenAppPage: (slug: string) => void;
}

export const BuildStageModal: React.FC<BuildStageModalProps> = ({
  build,
  onClose,
  onEdit,
  onOpenAppPage,
}) => {
  const { isOwner, pinToHero } = useCatalog();
  const [previewMode, setPreviewMode] = useState<'cover' | 'live'>('cover');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [pinning, setPinning] = useState(false);

  useEffect(() => {
    if (!build) return;
    setPreviewMode(build.liveUrl ? 'live' : 'cover');
    setViewport(build.frameStyle === 'mobile' ? 'mobile' : 'desktop');
  }, [build]);

  useEffect(() => {
    if (!build) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [build, onClose]);

  if (!build) return null;

  const appSlug = findAppLandingSlugForBuild(build);

  const handlePin = async () => {
    setPinning(true);
    try {
      await pinToHero(build.id);
    } finally {
      setPinning(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${build.title} showcase`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#111111]/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] bg-white border border-[#E5E5E5] rounded-none overflow-hidden flex flex-col shadow-2xl"
      >
        {/* Modal Header Bar */}
        <div className="px-5 sm:px-8 py-4 border-b border-[#E5E5E5] flex flex-wrap items-center justify-between gap-4 bg-white shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#666666]">
              <span>{CATEGORY_LABELS[build.category]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{build.year}</span>
              {build.pinnedHero && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#55557A] font-medium">Pinned in Hero</span>
                </>
              )}
              {!build.published && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#111111] font-medium">Draft</span>
                </>
              )}
            </div>
            <h2 className="font-condensed uppercase text-2xl sm:text-[26px] font-semibold tracking-tight text-[#111111] truncate mt-0.5 leading-none">
              {build.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {build.liveUrl && (
              <div className="inline-flex items-center p-0.5 bg-[#F6F6F6] border border-[#E5E5E5] rounded-none">
                <button
                  type="button"
                  onClick={() => setPreviewMode('cover')}
                  className={`px-3 py-1 text-[11px] uppercase tracking-[0.14em] font-medium rounded-none transition-colors whitespace-nowrap ${
                    previewMode === 'cover'
                      ? 'bg-[#111111] text-white'
                      : 'text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  Cover
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('live')}
                  className={`px-3 py-1 text-[11px] uppercase tracking-[0.14em] font-medium rounded-none transition-colors whitespace-nowrap ${
                    previewMode === 'live'
                      ? 'bg-[#55557A] text-white'
                      : 'text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  Live Preview
                </button>
              </div>
            )}

            <div className="inline-flex items-center p-0.5 bg-[#F6F6F6] border border-[#E5E5E5] rounded-none">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                aria-label="Desktop viewport"
                className={`p-1.5 rounded-none transition-colors ${
                  viewport === 'desktop'
                    ? 'bg-white text-[#111111]'
                    : 'text-[#666666] hover:text-[#111111]'
                }`}
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                aria-label="Mobile viewport"
                className={`p-1.5 rounded-none transition-colors ${
                  viewport === 'mobile'
                    ? 'bg-white text-[#111111]'
                    : 'text-[#666666] hover:text-[#111111]'
                }`}
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>

            {isOwner && (
              <>
                {!build.pinnedHero && (
                  <button
                    type="button"
                    disabled={pinning}
                    onClick={handlePin}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] font-medium text-[#111111] border border-[#E5E5E5] hover:border-[#111111] rounded-none transition-colors whitespace-nowrap"
                  >
                    <Pin className="w-3.5 h-3.5" />
                    Pin to Hero
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(build);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] font-medium text-[#111111] border border-[#E5E5E5] hover:border-[#111111] rounded-none transition-colors whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close showcase modal"
              className="p-2 text-[#111111] hover:bg-[#F6F6F6] rounded-none transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Stage Body */}
        <div className="overflow-y-auto flex-1">
          {/* Interactive Preview Stage */}
          <div className="bg-[#F6F6F6] border-b border-[#E5E5E5] p-4 sm:p-6">
            <div className="border border-[#E5E5E5] rounded-none overflow-hidden bg-white">
              <BuildFrameVisual
                build={build}
                mode={previewMode}
                viewport={viewport}
                aspectClassName="aspect-[16/10] min-h-[300px] sm:min-h-[420px]"
                interactive
                onSwitchToCover={() => setPreviewMode('cover')}
              />
            </div>
          </div>

          {/* Editorial Monograph Details */}
          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-8 space-y-6">
              <div>
                <p className="font-editorial italic text-2xl sm:text-[26px] text-[#111111] leading-snug">
                  {build.tagline}
                </p>
                {build.description && (
                  <p className="mt-4 text-sm text-[#666666] leading-relaxed whitespace-pre-line">
                    {build.description}
                  </p>
                )}
              </div>

              {build.highlights.length > 0 && (
                <div className="pt-6 border-t border-[#E5E5E5] space-y-3">
                  <h3 className="font-condensed uppercase text-sm tracking-[0.14em] text-[#111111]">
                    Key Highlights
                  </h3>
                  <ul className="space-y-2.5 text-sm text-[#111111]">
                    {build.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-baseline gap-3">
                        <span className="font-mono text-xs text-[#666666] tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 space-y-6 lg:border-l lg:border-[#E5E5E5] lg:pl-8">
              {/* Primary External Links */}
              <div className="space-y-2.5">
                {appSlug && (
                  <button
                    type="button"
                    onClick={() => onOpenAppPage(appSlug)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-[11px] uppercase tracking-[0.16em] font-medium text-white bg-[#111111] hover:bg-[#55557A] rounded-none transition-colors whitespace-nowrap"
                  >
                    Open Full App Page
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                )}

                {build.liveUrl && (
                  <a
                    href={build.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-[11px] uppercase tracking-[0.16em] font-medium rounded-none transition-colors whitespace-nowrap ${
                      appSlug
                        ? 'text-[#111111] bg-white hover:bg-[#F6F6F6] border border-[#111111]'
                        : 'text-white bg-[#111111] hover:bg-[#55557A]'
                    }`}
                  >
                    Visit Live Build
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}

                {build.repoUrl && (
                  <a
                    href={build.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-[11px] uppercase tracking-[0.16em] font-medium text-[#111111] bg-white hover:bg-[#F6F6F6] border border-[#E5E5E5] hover:border-[#111111] rounded-none transition-colors whitespace-nowrap"
                  >
                    <Code2 className="w-4 h-4" />
                    View Source Code
                  </a>
                )}
              </div>

              {/* Technical Specifications (Clean unboxed text) */}
              <div className="space-y-4 pt-2 text-sm">
                <div className="flex items-center justify-between py-2 border-b border-[#E5E5E5]">
                  <span className="text-[#666666]">Category</span>
                  <span className="font-medium text-[#111111]">
                    {CATEGORY_LABELS[build.category]}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[#E5E5E5]">
                  <span className="text-[#666666]">Release Year</span>
                  <span className="font-mono tabular-nums text-[#111111]">{build.year}</span>
                </div>
                {build.techStack.length > 0 && (
                  <div className="py-2 space-y-1.5">
                    <span className="text-[#666666] block">Technology Stack</span>
                    <p className="text-[#111111] leading-relaxed">
                      {build.techStack.join(' · ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
