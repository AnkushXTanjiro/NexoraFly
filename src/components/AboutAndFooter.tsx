import React, { useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import { NexoraLogo } from './NexoraLogo';

interface AboutAndFooterProps {
  onOpenStudio: () => void;
  onOpenAppPage: (slug: string) => void;
}

export const AboutAndFooter: React.FC<AboutAndFooterProps> = ({
  onOpenStudio,
  onOpenAppPage,
}) => {
  const { profile, isOwner } = useCatalog();
  const [email, setEmail] = useState('');
  const [subscribeNote, setSubscribeNote] = useState<string | null>(null);
  const [subscribeError, setSubscribeError] = useState<string | null>(null);

  const brandName = (profile.brandName || 'NexoraFly').trim();
  const currentYear = new Date().getFullYear();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribeError(null);
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setSubscribeError('Please enter a valid email address.');
      return;
    }
    setSubscribeNote('You are on the release list for upcoming builds.');
    setEmail('');
  };

  return (
    /* 6. SIGNATURE DUSTY SLATE-INDIGO LUXURY FOOTER (Reference Screen 6) */
    <footer id="contact" className="bg-[#55557A] text-white">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 pt-14 sm:pt-16 pb-10">
        {/* Top 4-Column Navigation & Subscribe Grid */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-10 lg:gap-12 pb-16 sm:pb-24">
          {/* Column 1: Showcase */}
          <div className="col-span-1 md:col-span-2 space-y-4">
            <h3 className="text-xs font-medium text-white/95 tracking-[0.04em]">Showcase</h3>
            <ul className="space-y-2.5 text-xs text-white/75">
              <li>
                <a href="#work" className="hover:text-white transition-colors">
                  Latest Builds
                </a>
              </li>
              <li>
                <a href="#spotlights" className="hover:text-white transition-colors">
                  Featured Spotlights
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAppPage('codeverse-ai')}
                  className="hover:text-white transition-colors text-left"
                >
                  CodeVerse AI
                </button>
              </li>
              <li>
                <a href="#featured" className="hover:text-white transition-colors">
                  Front Spotlight
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: Information */}
          <div className="col-span-1 md:col-span-2 space-y-4">
            <h3 className="text-xs font-medium text-white/95 tracking-[0.04em]">Studio</h3>
            <ul className="space-y-2.5 text-xs text-white/75">
              <li>
                <a href="#about" className="hover:text-white transition-colors">
                  House of {brandName}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="hover:text-white transition-colors text-left"
                >
                  {isOwner ? 'Studio Manager' : 'Owner Sign In'}
                </button>
              </li>
              {profile.contactUrl && (
                <li>
                  <a
                    href={profile.contactUrl}
                    target={profile.contactUrl.startsWith('mailto:') ? undefined : '_blank'}
                    rel={
                      profile.contactUrl.startsWith('mailto:') ? undefined : 'noopener noreferrer'
                    }
                    className="hover:text-white transition-colors"
                  >
                    Contact Us
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Column 3: Follow Us */}
          <div className="col-span-2 md:col-span-3 space-y-4">
            <h3 className="text-xs font-medium text-white/95 tracking-[0.04em]">Connect</h3>
            <ul className="space-y-2.5 text-xs text-white/75">
              {profile.githubUrl && (
                <li>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    GitHub
                  </a>
                </li>
              )}
              {profile.xUrl && (
                <li>
                  <a
                    href={profile.xUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    X / Twitter
                  </a>
                </li>
              )}
              {profile.linkedinUrl && (
                <li>
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    LinkedIn
                  </a>
                </li>
              )}
              {!profile.githubUrl && !profile.xUrl && !profile.linkedinUrl && (
                <li className="text-white/65">{profile.location || 'Global · Independent Lab'}</li>
              )}
            </ul>
          </div>

          {/* Column 4: Subscribe Release Alerts (Reference Screen 6 Right Block) */}
          <div className="col-span-2 md:col-span-5 space-y-4">
            <h3 className="font-condensed text-2xl font-semibold uppercase tracking-[0.04em] text-white">
              Subscribe
            </h3>
            <p className="text-xs text-white/80 leading-relaxed max-w-sm">
              Be the first to know when new websites, Android apps, and tools launch from{' '}
              {brandName}.
            </p>

            <form onSubmit={handleSubscribe} noValidate className="space-y-3 max-w-md">
              <div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSubscribeError(null);
                  }}
                  placeholder="Email Address"
                  aria-label="Email address for release updates"
                  className="w-full py-2.5 text-xs bg-transparent border-b border-white/65 focus:border-white text-white placeholder:text-white/65 focus:outline-none rounded-none transition-colors"
                />
              </div>

              {subscribeError && <p className="text-xs text-[#FDE68A]">{subscribeError}</p>}
              {subscribeNote && <p className="text-xs text-white/95">{subscribeNote}</p>}

              <button
                type="submit"
                className="w-full py-3 px-5 bg-[#E6E6EE] hover:bg-white text-[#111111] text-[11px] font-semibold uppercase tracking-[0.18em] rounded-none transition-colors"
              >
                Sign Up
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Monumental Bespoke Brand Lockup + Copyright (Reference Screen 6) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-4">
          <a
            href="#top"
            aria-label={brandName}
            className="inline-block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <NexoraLogo brandName={brandName} variant="footer" />
          </a>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-white/75 pb-1">
            <span>
              Copyright © <span className="font-mono tabular-nums">{currentYear}</span> {brandName}
            </span>
            <span aria-hidden="true">·</span>
            <a href="#top" className="hover:text-white transition-colors">
              Back to Top
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
