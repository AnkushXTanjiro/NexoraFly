import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Globe, Layers, Smartphone, Wrench } from 'lucide-react';
import { BuildItem, CATEGORY_LABELS } from '../types/build';

interface BuildFrameVisualProps {
  build: Pick<
    BuildItem,
    'title' | 'tagline' | 'category' | 'liveUrl' | 'coverImage' | 'frameStyle' | 'year'
  >;
  mode?: 'cover' | 'live';
  viewport?: 'desktop' | 'mobile';
  aspectClassName?: string;
  interactive?: boolean;
  onSwitchToCover?: () => void;
}

function getHostnameLabel(liveUrl: string, title: string): string {
  if (!liveUrl) {
    return `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.app`;
  }
  try {
    return new URL(liveUrl).hostname.replace(/^www\./, '');
  } catch {
    return liveUrl;
  }
}

export const BuildFrameVisual: React.FC<BuildFrameVisualProps> = ({
  build,
  mode = 'cover',
  viewport = 'desktop',
  aspectClassName = 'aspect-[16/10]',
  interactive = false,
  onSwitchToCover,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [build.coverImage]);

  const showLiveIframe = mode === 'live' && Boolean(build.liveUrl);
  const effectiveMobile =
    viewport === 'mobile' || (build.frameStyle === 'mobile' && !interactive && viewport !== 'desktop');

  const CategoryIcon =
    build.category === 'website'
      ? Globe
      : build.category === 'mobile-app'
        ? Smartphone
        : build.category === 'tool'
          ? Wrench
          : Layers;

  const renderFallbackArtwork = () => (
    <div className="w-full h-full bg-gradient-to-br from-[#F4F4F7] via-[#ECECF0] to-[#E4E4EA] flex flex-col justify-between p-6 sm:p-8 select-none">
      <div className="flex items-center justify-between text-xs text-[#5C5C66]">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <CategoryIcon className="w-3.5 h-3.5 text-[#111113]" />
          {CATEGORY_LABELS[build.category]}
        </span>
        <span className="font-mono tabular-nums">{build.year}</span>
      </div>
      <div className="space-y-2 max-w-md">
        <p className="font-serif text-2xl sm:text-3xl text-[#111113] tracking-tight leading-snug">
          {build.title || 'Untitled Build'}
        </p>
        {build.tagline && (
          <p className="text-sm text-[#5C5C66] line-clamp-2 leading-relaxed">{build.tagline}</p>
        )}
      </div>
      <div className="h-px w-12 bg-[#111113]/20" />
    </div>
  );

  const renderInnerMedia = () => {
    if (showLiveIframe) {
      return (
        <div className="relative w-full h-full bg-white">
          <iframe
            src={build.liveUrl}
            title={`Live preview of ${build.title}`}
            className="w-full h-full border-0 bg-white"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          {interactive && (
            <div className="absolute bottom-3 right-3 flex items-center gap-2 bg-white/95 backdrop-blur-sm border border-[#E4E4E7] rounded-lg px-3 py-1.5 text-xs text-[#5C5C66] shadow-sm">
              <span>Preview blocked?</span>
              {onSwitchToCover && (
                <button
                  type="button"
                  onClick={onSwitchToCover}
                  className="font-medium text-[#111113] hover:text-[#2563EB] transition-colors whitespace-nowrap"
                >
                  Show cover
                </button>
              )}
              <span aria-hidden="true">·</span>
              <a
                href={build.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors whitespace-nowrap"
              >
                Open site
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>
      );
    }

    if (build.coverImage && !imgFailed) {
      return (
        <img
          src={build.coverImage}
          alt={`${build.title} — ${CATEGORY_LABELS[build.category]} showcase`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
        />
      );
    }

    return renderFallbackArtwork();
  };

  // Mobile viewport frame
  if (viewport === 'mobile') {
    return (
      <div
        className={`w-full ${aspectClassName} bg-[#F2F2F5] flex items-center justify-center p-5 sm:p-7 overflow-hidden`}
      >
        <div className="h-full aspect-[9/17] max-w-[260px] rounded-[28px] border-[6px] border-[#18181B] bg-white overflow-hidden shadow-sm flex flex-col">
          <div className="h-5 bg-[#18181B] flex items-center justify-center shrink-0">
            <div className="w-12 h-1.5 rounded-full bg-[#3F3F46]" />
          </div>
          <div className="flex-1 overflow-hidden relative">{renderInnerMedia()}</div>
        </div>
      </div>
    );
  }

  // Browser frame mode (when browser style or interactive live desktop)
  if (build.frameStyle === 'browser' || showLiveIframe) {
    return (
      <div className={`w-full ${aspectClassName} bg-white flex flex-col overflow-hidden`}>
        <div className="h-8 px-3.5 bg-[#F8F8FA] border-b border-[#E4E4E7] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2 h-2 rounded-full bg-[#D4D4D8]" />
            <span className="w-2 h-2 rounded-full bg-[#D4D4D8]" />
            <span className="w-2 h-2 rounded-full bg-[#D4D4D8]" />
          </div>
          <span className="text-[11px] font-mono text-[#5C5C66] truncate max-w-[240px]">
            {getHostnameLabel(build.liveUrl, build.title)}
          </span>
          <div className="w-8 shrink-0" aria-hidden="true" />
        </div>
        <div className="flex-1 overflow-hidden relative bg-[#F2F2F5]">{renderInnerMedia()}</div>
      </div>
    );
  }

  // Editorial full-bleed or clean mobile artwork plate
  return (
    <div
      className={`w-full ${aspectClassName} overflow-hidden relative ${
        effectiveMobile ? 'bg-[#F2F2F5]' : 'bg-[#F2F2F5]'
      }`}
    >
      {renderInnerMedia()}
    </div>
  );
};
