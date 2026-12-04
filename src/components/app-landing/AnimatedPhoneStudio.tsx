import React, { useEffect, useMemo, useState } from 'react';
import { Check, Code2, Eye, Pause, Play, Sparkles } from 'lucide-react';
import { PhoneScreenType } from '../../config/appLandingConfigs';

interface AnimatedPhoneStudioProps {
  appName: string;
}

const DEMO_CODE_LINES = [
  '<!doctype html>',
  '<section class="card">',
  '  <h2>Orbit Timer</h2>',
  '  <p id="status">Focus: 25:00</p>',
  '  <button onclick="boost()">',
  '    Start Session',
  '  </button>',
  '</section>',
  '<script>',
  '  function boost() {',
  '    status.innerText = "Running ✓";',
  '  }',
  '</script>',
];

const FULL_DEMO_CODE = DEMO_CODE_LINES.join('\n');

export const AnimatedPhoneStudio: React.FC<AnimatedPhoneStudioProps> = ({ appName }) => {
  const [activeTab, setActiveTab] = useState<PhoneScreenType>('editor');
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [charIndex, setCharIndex] = useState(0);
  const [aiStep, setAiStep] = useState<0 | 1 | 2>(0);
  const [previewBoosted, setPreviewBoosted] = useState(false);

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  // Reduced motion: show finished states immediately while keeping tabs interactive
  useEffect(() => {
    if (prefersReducedMotion) {
      setIsAutoPlaying(false);
      setCharIndex(FULL_DEMO_CODE.length);
      setAiStep(2);
    }
  }, [prefersReducedMotion]);

  // Auto-playing orchestrated sequence: Editor (typing) -> Gemini AI (reply) -> Live Preview
  useEffect(() => {
    if (!isAutoPlaying) return;

    if (activeTab === 'editor') {
      if (charIndex < FULL_DEMO_CODE.length) {
        const timer = window.setTimeout(() => {
          setCharIndex((prev) => Math.min(prev + 4, FULL_DEMO_CODE.length));
        }, 42);
        return () => window.clearTimeout(timer);
      }
      const holdTimer = window.setTimeout(() => {
        setAiStep(0);
        setActiveTab('ai');
      }, 1100);
      return () => window.clearTimeout(holdTimer);
    }

    if (activeTab === 'ai') {
      if (aiStep === 0) {
        const t1 = window.setTimeout(() => setAiStep(1), 650);
        return () => window.clearTimeout(t1);
      }
      if (aiStep === 1) {
        const t2 = window.setTimeout(() => setAiStep(2), 950);
        return () => window.clearTimeout(t2);
      }
      const nextTimer = window.setTimeout(() => {
        setPreviewBoosted(false);
        setActiveTab('preview');
      }, 1900);
      return () => window.clearTimeout(nextTimer);
    }

    if (activeTab === 'preview') {
      const boostTimer = window.setTimeout(() => {
        setPreviewBoosted(true);
      }, 950);
      const loopTimer = window.setTimeout(() => {
        setCharIndex(0);
        setAiStep(0);
        setPreviewBoosted(false);
        setActiveTab('editor');
      }, 3600);
      return () => {
        window.clearTimeout(boostTimer);
        window.clearTimeout(loopTimer);
      };
    }
  }, [isAutoPlaying, activeTab, charIndex, aiStep]);

  const handleManualTab = (tab: PhoneScreenType) => {
    setIsAutoPlaying(false);
    setActiveTab(tab);
    if (tab === 'editor') {
      setCharIndex(FULL_DEMO_CODE.length);
    } else if (tab === 'ai') {
      setAiStep(2);
    }
  };

  const handleToggleAutoPlay = () => {
    if (isAutoPlaying) {
      setIsAutoPlaying(false);
    } else {
      setCharIndex(0);
      setAiStep(0);
      setPreviewBoosted(false);
      setActiveTab('editor');
      setIsAutoPlaying(true);
    }
  };

  const visibleCode = isAutoPlaying ? FULL_DEMO_CODE.slice(0, charIndex) : FULL_DEMO_CODE;
  const visibleLines = visibleCode.split('\n');

  return (
    <div className="relative mx-auto w-full max-w-[348px] select-none">
      {/* Subtle Cosmic Electric Blue & Deep Indigo Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-[44px] bg-gradient-to-tr from-[#4F46E5]/30 via-[#3B82F6]/20 to-transparent blur-2xl opacity-80"
      />

      {/* Android Device Bezel */}
      <div className="relative rounded-[36px] border border-[#2A334D] bg-[#0F131E] p-2.5 shadow-[0_24px_80px_rgba(11,13,18,0.85)]">
        <div className="rounded-[28px] bg-[#0B0D12] border border-[#1E2538] overflow-hidden flex flex-col h-[530px] sm:h-[560px]">
          {/* Phone Top Status & App Bar */}
          <div className="px-4 pt-3 pb-2.5 bg-[#101420] border-b border-[#1E2538] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-xs font-medium text-[#F4F6FB] truncate">
                {appName}
              </span>
              <span className="text-[#4B5675]" aria-hidden="true">
                /
              </span>
              <span className="font-mono text-[11px] text-[#9AA6C0] truncate">
                {activeTab === 'editor'
                  ? 'index.html'
                  : activeTab === 'ai'
                    ? 'Gemini AI'
                    : 'Live Preview'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleToggleAutoPlay}
              aria-label={isAutoPlaying ? 'Pause demo loop' : 'Play animated demo loop'}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-mono text-[#9AA6C0] hover:text-[#F4F6FB] bg-[#161C2D] border border-[#26314D] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {isAutoPlaying ? (
                <>
                  <Pause className="w-3 h-3 text-[#60A5FA]" />
                  Auto
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-[#60A5FA]" />
                  Replay
                </>
              )}
            </button>
          </div>

          {/* Clickable Mode Tabs */}
          <div
            role="tablist"
            aria-label="Phone studio modes"
            className="grid grid-cols-3 gap-1 p-1.5 bg-[#0D1019] border-b border-[#1E2538] shrink-0"
          >
            {(
              [
                { id: 'editor', label: 'Editor', icon: Code2 },
                { id: 'ai', label: 'Gemini AI', icon: Sparkles },
                { id: 'preview', label: 'Preview', icon: Eye },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleManualTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-gradient-to-r from-[#3B82F6] to-[#4F46E5] text-white shadow-sm'
                      : 'text-[#9AA6C0] hover:text-[#F4F6FB] hover:bg-[#161C2D]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Screen Stage */}
          <div className="flex-1 overflow-hidden p-4 flex flex-col justify-between bg-[#0B0D12]">
            {activeTab === 'editor' && (
              <div className="flex flex-col justify-between h-full">
                <div className="font-mono text-[12px] leading-[1.65] overflow-hidden">
                  {visibleLines.map((line, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className="w-5 text-right text-[#4B5675] tabular-nums shrink-0">
                        {i + 1}
                      </span>
                      <span className="text-[#E2E8F8] whitespace-pre-wrap break-all">
                        {line.includes('<') ? (
                          <span className="text-[#93C5FD]">{line}</span>
                        ) : line.includes('function') || line.includes('innerText') ? (
                          <span className="text-[#A5B4FC]">{line}</span>
                        ) : (
                          line
                        )}
                        {i === visibleLines.length - 1 && isAutoPlaying && (
                          <span className="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-[#60A5FA] animate-pulse" />
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Bottom Quick Compiler Bar */}
                <div className="pt-3 mt-3 border-t border-[#1E2538] flex items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="text-[#9AA6C0]">HTML5 · UTF-8</span>
                  <button
                    type="button"
                    onClick={() => handleManualTab('ai')}
                    className="px-2.5 py-1 rounded-md bg-[#161C2D] hover:bg-[#1E2740] border border-[#2C3A5E] text-[#93C5FD] transition-colors whitespace-nowrap"
                  >
                    Ask Gemini AI →
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'ai' && (
              <div className="flex flex-col justify-between h-full gap-3">
                <div className="space-y-3 overflow-y-auto">
                  {/* User Message */}
                  <div className="ml-6 p-3 rounded-xl bg-[#161C2D] border border-[#26314D] text-xs text-[#E2E8F8] leading-relaxed">
                    Why isn&apos;t <span className="font-mono text-[#93C5FD]">status</span> updating
                    reliably on strict browsers?
                  </div>

                  {/* Gemini AI Thinking / Reply */}
                  {aiStep === 0 ? (
                    <div className="mr-4 p-3 rounded-xl bg-[#101627] border border-[#2B3B66] text-xs text-[#9AA6C0] font-mono">
                      Gemini AI analyzing index.html...
                    </div>
                  ) : (
                    <div className="mr-2 p-3.5 rounded-xl bg-[#101627] border border-[#2D3F70] space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#93C5FD]">
                        <span>Gemini AI Mentor</span>
                        <span>0.4s</span>
                      </div>
                      <p className="text-xs text-[#E2E8F8] leading-relaxed">
                        Use <span className="font-mono text-[#A5B4FC]">getElementById</span> instead
                        of relying on global window IDs so your button works cleanly everywhere.
                      </p>

                      {aiStep === 2 && (
                        <div className="p-2.5 rounded-lg bg-[#0B0D12] border border-[#1E2538] font-mono text-[11px] text-[#93C5FD] leading-relaxed">
                          <div>const el = document.getElementById(&apos;status&apos;);</div>
                          <div>el.textContent = &apos;Running ✓&apos;;</div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#1E2538] flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#93C5FD]">
                    <Check className="w-3.5 h-3.5" />
                    Fix ready to apply
                  </span>
                  <button
                    type="button"
                    onClick={() => handleManualTab('preview')}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#3B82F6] to-[#4F46E5] text-white text-xs font-medium transition-opacity hover:opacity-95 whitespace-nowrap"
                  >
                    Run &amp; Preview
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'preview' && (
              <div className="flex flex-col justify-between h-full">
                {/* Mini Rendered Live HTML5 Webpage */}
                <div className="flex-1 rounded-xl border border-[#232C45] bg-gradient-to-b from-[#13192B] to-[#0E121E] p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#9AA6C0]">
                    <span>localhost:preview</span>
                    <span>HTML5 Live</span>
                  </div>

                  <div className="my-auto py-6 text-center space-y-4">
                    <p className="font-mono text-[11px] text-[#93C5FD]">Orbit Timer</p>
                    <p className="text-3xl font-semibold font-mono tabular-nums text-[#F4F6FB]">
                      {previewBoosted ? '24:59' : '25:00'}
                    </p>
                    <p className="text-xs text-[#9AA6C0]">
                      {previewBoosted ? 'Session running smoothly' : 'Tap below to test live JS'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setPreviewBoosted((prev) => !prev)}
                      className="px-4 py-2 text-xs font-medium text-white bg-gradient-to-r from-[#3B82F6] to-[#4F46E5] rounded-lg shadow-[0_0_24px_rgba(59,130,246,0.35)] hover:opacity-95 transition-opacity"
                    >
                      {previewBoosted ? 'Reset Session' : 'Start Session'}
                    </button>
                  </div>

                  <div className="pt-3 border-t border-[#1E2538] flex items-center justify-between text-[11px] font-mono text-[#9AA6C0]">
                    <span>0 console errors</span>
                    <span>Instant reload</span>
                  </div>
                </div>

                <div className="pt-3 mt-3 flex items-center justify-between text-[11px] font-mono text-[#9AA6C0]">
                  <span>Rendered on Android</span>
                  <button
                    type="button"
                    onClick={() => handleManualTab('editor')}
                    className="text-[#93C5FD] hover:text-white transition-colors"
                  >
                    ← Back to Code
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Android Gesture Handle */}
          <div className="h-5 bg-[#0B0D12] flex items-center justify-center shrink-0">
            <div className="w-20 h-1 rounded-full bg-[#26314D]" />
          </div>
        </div>
      </div>
    </div>
  );
};
