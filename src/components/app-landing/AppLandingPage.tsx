import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Menu,
  X,
} from 'lucide-react';
import { AppLandingConfig } from '../../config/appLandingConfigs';
import { AnimatedPhoneStudio } from './AnimatedPhoneStudio';
import { SwappablePhoneScreen } from './SwappablePhoneScreen';

interface AppLandingPageProps {
  config: AppLandingConfig;
  hubBrandName: string;
  onBackToHub: () => void;
}

export const AppLandingPage: React.FC<AppLandingPageProps> = ({
  config,
  hubBrandName,
  onBackToHub,
}) => {
  const [selectedLangIndex, setSelectedLangIndex] = useState(0);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const selectedLanguage = config.languages[selectedLangIndex] || config.languages[0];

  useEffect(() => {
    document.title = `${config.appName} — ${config.tagline}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [config.appName, config.tagline]);

  return (
    <div
      className="min-h-screen bg-[#0B0D12] text-[#F4F6FB] font-sans selection:bg-[#3B82F6]/30 selection:text-white pb-20 md:pb-0 relative overflow-x-clip"
      style={{
        backgroundImage:
          'radial-gradient(rgba(147, 197, 253, 0.12) 1px, transparent 1px), radial-gradient(circle at 75% 12%, rgba(79, 70, 229, 0.22), transparent 42%), radial-gradient(circle at 18% 24%, rgba(59, 130, 246, 0.14), transparent 38%)',
        backgroundSize: '36px 36px, 100% 100%, 100% 100%',
      }}
    >
      {/* Strict 3-Zone Dark IDE Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#0B0D12]/88 backdrop-blur-md border-b border-[#1D2436]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element Brand Wordmark */}
          <a
            href="#hero"
            className="text-lg font-bold tracking-tight text-[#F4F6FB] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] rounded"
          >
            {config.appName}
          </a>

          {/* Zone 2: 4 concise single-line text links */}
          <nav
            aria-label="App sections"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A6B3CC]"
          >
            <a
              href="#how-it-works"
              className="hover:text-[#F4F6FB] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#60A5FA]"
            >
              How It Works
            </a>
            <a
              href="#languages"
              className="hover:text-[#F4F6FB] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#60A5FA]"
            >
              Languages
            </a>
            <a
              href="#faq"
              className="hover:text-[#F4F6FB] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#60A5FA]"
            >
              FAQ
            </a>
            <button
              type="button"
              onClick={onBackToHub}
              className="hover:text-[#F4F6FB] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#60A5FA]"
            >
              {hubBrandName}
            </button>
          </nav>

          {/* Zone 3: 1 primary glowing action */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={config.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#3B82F6] to-[#4F46E5] hover:brightness-110 rounded-lg shadow-[0_0_24px_rgba(59,130,246,0.35)] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D12]"
            >
              {config.navCtaLabel}
            </a>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden p-2 text-[#F4F6FB] hover:bg-[#161C2D] rounded-lg transition-colors"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#1D2436] bg-[#0F131E] px-5 py-4">
            <nav className="flex flex-col gap-3 text-sm font-medium text-[#A6B3CC]">
              <a
                href="#how-it-works"
                onClick={() => setMobileNavOpen(false)}
                className="py-1.5 text-[#F4F6FB] hover:text-[#60A5FA]"
              >
                How It Works
              </a>
              <a
                href="#languages"
                onClick={() => setMobileNavOpen(false)}
                className="py-1.5 text-[#F4F6FB] hover:text-[#60A5FA]"
              >
                Languages
              </a>
              <a
                href="#faq"
                onClick={() => setMobileNavOpen(false)}
                className="py-1.5 text-[#F4F6FB] hover:text-[#60A5FA]"
              >
                FAQ
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  onBackToHub();
                }}
                className="py-1.5 text-left text-[#93C5FD] hover:text-white inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to {hubBrandName}
              </button>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* 1. HERO SECTION — Strong hierarchy: (1) Headline, (2) Animated Phone, (3) Download CTA */}
        <section id="hero" className="pt-12 sm:pt-20 pb-20 sm:pb-28">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              {/* Left Column: Headline, Promise & Primary Benefit CTA */}
              <div className="lg:col-span-7 space-y-7 text-center lg:text-left">
                <div className="space-y-4">
                  <p className="font-mono text-xs sm:text-sm text-[#93C5FD] tracking-wide">
                    {config.tagline}
                  </p>

                  <h1 className="text-[clamp(2.25rem,4.5vw,3.85rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[#F4F6FB] max-w-[18ch] mx-auto lg:mx-0">
                    {config.hero.headline}
                  </h1>

                  <p className="text-base sm:text-lg text-[#A6B3CC] leading-relaxed max-w-[54ch] mx-auto lg:mx-0">
                    {config.hero.subline}
                  </p>
                </div>

                {/* Primary Download Button */}
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                  <a
                    href={config.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-[#3B82F6] to-[#4F46E5] hover:brightness-110 rounded-xl shadow-[0_0_38px_rgba(59,130,246,0.42)] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D12]"
                  >
                    {config.primaryCtaLabel}
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>

                {/* Quiet Unboxed Platform & Audience Context */}
                <div className="space-y-1.5 pt-2 text-xs sm:text-sm text-[#8F9CB8]">
                  <p className="font-mono text-xs text-[#A6B3CC]">{config.platformNote}</p>
                  <p>{config.audience}</p>
                </div>
              </div>

              {/* Right Column: Signature Animated Interactive Phone Studio */}
              <div className="lg:col-span-5 flex justify-center">
                <AnimatedPhoneStudio appName={config.appName} />
              </div>
            </div>
          </div>
        </section>

        {/* 2. THE PROBLEM */}
        <section id="problem" className="py-20 sm:py-24 border-t border-[#1D2436]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="max-w-2xl space-y-4 mb-12 sm:mb-16">
              <p className="font-mono text-xs text-[#93C5FD]">01. The Real Friction</p>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#F4F6FB]">
                {config.problem.heading}
              </h2>
              <p className="text-base text-[#A6B3CC] leading-relaxed">{config.problem.intro}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {config.problem.painPoints.map((item) => (
                <div
                  key={item.number}
                  className="bg-[#121622] border border-[#222B42] rounded-2xl p-6 sm:p-7 space-y-3"
                >
                  <p className="font-mono text-xs text-[#93C5FD] tabular-nums">{item.number}</p>
                  <h3 className="text-lg font-semibold text-[#F4F6FB] tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#A6B3CC] leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. THE TRANSFORMATION (Before vs After) */}
        <section id="transformation" className="py-20 sm:py-24 border-t border-[#1D2436]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="max-w-3xl space-y-3 mb-12">
              <p className="font-mono text-xs text-[#93C5FD]">02. The Shift</p>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#F4F6FB]">
                {config.transformation.heading}
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              {/* Before Column */}
              <div className="bg-[#10131D] border border-[#1E2538] rounded-2xl p-7 sm:p-9 space-y-6">
                <div className="space-y-1.5">
                  <p className="font-mono text-xs text-[#8F9CB8]">
                    {config.transformation.beforeLabel}
                  </p>
                  <h3 className="text-xl font-semibold text-[#CBD5E8]">
                    {config.transformation.beforeTitle}
                  </h3>
                </div>

                <ul className="space-y-3.5 text-sm text-[#9AA6C0]">
                  {config.transformation.beforePoints.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="font-mono text-xs text-[#64748B] mt-0.5 shrink-0"
                      >
                        —
                      </span>
                      <span className="leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* After Column */}
              <div className="bg-gradient-to-b from-[#141C32] to-[#111626] border border-[#2F4278] rounded-2xl p-7 sm:p-9 space-y-6 shadow-[0_0_48px_rgba(59,130,246,0.12)]">
                <div className="space-y-1.5">
                  <p className="font-mono text-xs text-[#93C5FD]">
                    {config.transformation.afterLabel}
                  </p>
                  <h3 className="text-xl font-semibold text-[#F4F6FB]">
                    {config.transformation.afterTitle}
                  </h3>
                </div>

                <ul className="space-y-3.5 text-sm text-[#E2E8F8]">
                  {config.transformation.afterPoints.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <Check className="w-4 h-4 text-[#60A5FA] mt-0.5 shrink-0" />
                      <span className="leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 4. HOW IT WORKS (3 Steps + Swappable Phone Mockups) */}
        <section id="how-it-works" className="py-20 sm:py-24 border-t border-[#1D2436]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="max-w-2xl space-y-3 mb-14">
              <p className="font-mono text-xs text-[#93C5FD]">03. How It Works</p>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#F4F6FB]">
                Write, ask Gemini AI, and preview in three fluid steps.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {config.steps.map((step) => (
                <div
                  key={step.number}
                  className="bg-[#121622] border border-[#222B42] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-7"
                >
                  <div className="space-y-2.5">
                    <p className="font-mono text-xs text-[#93C5FD] tabular-nums">{step.number}</p>
                    <h3 className="text-xl font-semibold text-[#F4F6FB] tracking-tight">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#A6B3CC] leading-relaxed">{step.description}</p>
                  </div>

                  <SwappablePhoneScreen
                    screenType={step.screenType}
                    screenLabel={step.screenLabel}
                    screenshotUrl={step.screenshotUrl}
                    appName={config.appName}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. FEATURES AS BENEFITS + 16+ LANGUAGES GLOWING GRID */}
        <section id="languages" className="py-20 sm:py-24 border-t border-[#1D2436]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8 space-y-16">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-xs text-[#93C5FD]">04. Built For Momentum</p>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#F4F6FB]">
                Everything you need to learn faster and ship real code anywhere.
              </h2>
            </div>

            {/* Asymmetric Editorial Benefit Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {config.benefits.map((benefit, idx) => (
                <div
                  key={benefit.number}
                  className={`${
                    idx === 0 ? 'lg:col-span-12' : 'lg:col-span-6'
                  } bg-[#121622] border border-[#222B42] rounded-2xl p-7 sm:p-9 flex flex-col justify-between gap-6`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div className="flex items-center gap-3 text-xs font-mono text-[#93C5FD]">
                      <span className="tabular-nums">{benefit.number}</span>
                      <span aria-hidden="true">·</span>
                      <span>{benefit.accentMetric}</span>
                    </div>
                  </div>

                  <div className={idx === 0 ? 'grid grid-cols-1 lg:grid-cols-12 gap-6' : 'space-y-3'}>
                    <div className={idx === 0 ? 'lg:col-span-6 space-y-2' : 'space-y-2'}>
                      <h3 className="text-xl sm:text-2xl font-semibold text-[#F4F6FB] tracking-tight">
                        {benefit.title}
                      </h3>
                      <p className="text-sm sm:text-base text-[#CBD5E8] leading-relaxed">
                        {benefit.summary}
                      </p>
                    </div>
                    <p
                      className={`${
                        idx === 0 ? 'lg:col-span-6 lg:self-end' : ''
                      } text-sm text-[#9AA6C0] leading-relaxed`}
                    >
                      {benefit.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive 16+ Languages Glowing Grid */}
            <div className="bg-[#101420] border border-[#222B42] rounded-2xl p-6 sm:p-9 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="font-mono text-xs text-[#93C5FD]">
                    {config.languages.length} Supported Languages
                  </p>
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#F4F6FB] tracking-tight">
                    Tap any language to inspect a pocket snippet
                  </h3>
                </div>
                <p className="font-mono text-xs text-[#9AA6C0]">
                  Zero local SDK installation required
                </p>
              </div>

              {/* Interactive Language Chip Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                {config.languages.map((lang, idx) => {
                  const active = idx === selectedLangIndex;
                  return (
                    <button
                      key={lang.name}
                      type="button"
                      onClick={() => setSelectedLangIndex(idx)}
                      className={`px-3.5 py-2.5 rounded-xl font-mono text-xs sm:text-sm text-left transition-all border whitespace-nowrap truncate ${
                        active
                          ? 'bg-gradient-to-r from-[#3B82F6]/25 to-[#4F46E5]/30 border-[#60A5FA] text-white shadow-[0_0_24px_rgba(59,130,246,0.28)]'
                          : 'bg-[#141929] border-[#222B42] text-[#CBD5E8] hover:border-[#3B82F6]/60 hover:text-white'
                      }`}
                    >
                      {lang.name}
                    </button>
                  );
                })}
              </div>

              {/* Live Pocket Snippet Bar */}
              {selectedLanguage && (
                <div className="rounded-xl bg-[#0B0D12] border border-[#222B42] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs sm:text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-[#93C5FD] shrink-0">{selectedLanguage.extension}</span>
                    <span className="text-[#4B5675] shrink-0" aria-hidden="true">
                      |
                    </span>
                    <code className="text-[#E2E8F8] truncate">{selectedLanguage.snippet}</code>
                  </div>
                  <span className="text-[11px] text-[#8F9CB8] shrink-0">Ready to compile</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 6. TRUST — Built by Nexora Lab */}
        <section id="trust" className="py-20 sm:py-24 border-t border-[#1D2436]">
          <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-6 space-y-4">
                <p className="font-mono text-xs text-[#93C5FD]">05. Independent Craft</p>
                <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#F4F6FB]">
                  {config.trust.heading}
                </h2>
                <p className="text-base text-[#A6B3CC] leading-relaxed max-w-[56ch]">
                  {config.trust.makerStatement}
                </p>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {config.trust.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-[#121622] border border-[#222B42] rounded-2xl p-6 space-y-2"
                  >
                    <p className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-[#F4F6FB]">
                      {stat.value}
                    </p>
                    <p className="text-xs text-[#9AA6C0]">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. FAQ ACCORDION */}
        <section id="faq" className="py-20 sm:py-24 border-t border-[#1D2436]">
          <div className="max-w-[900px] mx-auto px-5 sm:px-8">
            <div className="space-y-3 mb-10">
              <p className="font-mono text-xs text-[#93C5FD]">06. Questions</p>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#F4F6FB]">
                Straight answers before you install
              </h2>
            </div>

            <div className="divide-y divide-[#1D2436] border border-[#222B42] rounded-2xl bg-[#121622] overflow-hidden">
              {config.faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-[#161B2B] transition-colors"
                    >
                      <span className="text-sm sm:text-base font-medium text-[#F4F6FB]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#93C5FD] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm text-[#A6B3CC] leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. FINAL CTA — Calm & Confident */}
        <section id="download" className="py-20 sm:py-28 border-t border-[#1D2436]">
          <div className="max-w-[960px] mx-auto px-5 sm:px-8">
            <div className="rounded-3xl border border-[#2C3C6B] bg-gradient-to-b from-[#141C33] to-[#0F1320] p-8 sm:p-14 text-center space-y-6 shadow-[0_0_64px_rgba(79,70,229,0.18)]">
              <p className="font-mono text-xs text-[#93C5FD]">{config.tagline}</p>
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-[#F4F6FB] max-w-xl mx-auto">
                {config.finalCta.heading}
              </h2>
              <p className="text-sm sm:text-base text-[#A6B3CC] max-w-lg mx-auto leading-relaxed">
                {config.finalCta.subline}
              </p>

              <div className="pt-2 flex flex-col items-center gap-3">
                <a
                  href={config.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-[#3B82F6] to-[#4F46E5] hover:brightness-110 rounded-xl shadow-[0_0_38px_rgba(59,130,246,0.42)] transition-all whitespace-nowrap"
                >
                  {config.primaryCtaLabel}
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <span className="font-mono text-xs text-[#8F9CB8]">{config.platformNote}</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#1D2436] bg-[#0B0D12]">
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8F9CB8]">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#F4F6FB]">{config.appName}</span>
            <span aria-hidden="true">·</span>
            <span>Built by {config.maker}</span>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onBackToHub}
              className="text-[#93C5FD] hover:text-white transition-colors inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Builds on {hubBrandName}
            </button>
            <a href="#hero" className="hover:text-[#F4F6FB] transition-colors">
              Back to Top
            </a>
          </div>
        </div>
      </footer>

      {/* Slim Sticky Mobile Conversion Bar (under 15% viewport height cap) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 px-4 py-3 bg-[#0B0D12]/95 backdrop-blur-md border-t border-[#1D2436]">
        <a
          href={config.downloadUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-gradient-to-r from-[#3B82F6] to-[#4F46E5] rounded-xl shadow-[0_0_24px_rgba(59,130,246,0.35)] whitespace-nowrap"
        >
          {config.primaryCtaLabel}
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
};
