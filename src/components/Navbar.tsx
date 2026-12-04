import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { NexoraLogo } from './NexoraLogo';

interface NavbarProps {
  onOpenStudio: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenStudio }) => {
  const { profile, isOwner } = useCatalog();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 56);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Latest', href: '#work' },
    { label: 'House', href: '#about' },
    { label: 'Spotlights', href: '#spotlights' },
    { label: 'Contact', href: '#contact' },
  ];

  const solidBar = scrolled || mobileMenuOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        solidBar
          ? 'bg-white/95 backdrop-blur-md border-b border-[#E5E5E5] text-[#111111]'
          : 'bg-gradient-to-b from-black/45 to-transparent text-white border-b border-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Bespoke NexoraFly Brand Lockup (reveals smoothly on scroll so monumental hero wordmark breathes unopposed) */}
        <a
          href="#top"
          aria-label={profile.brandName || 'NexoraFly'}
          className={`whitespace-nowrap shrink-0 transition-opacity duration-200 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#55557A] ${
            solidBar
              ? 'opacity-100 text-[#111111]'
              : 'opacity-0 pointer-events-none text-white'
          }`}
        >
          <NexoraLogo brandName={profile.brandName} variant="navbar" />
        </a>

        {/* Zone 2: 4 concise single-line text links */}
        <nav
          aria-label="Primary navigation"
          className={`hidden md:flex items-center gap-8 text-[13px] font-medium tracking-[0.02em] ${
            solidBar ? 'text-[#3A3A3A]' : 'text-white/90'
          }`}
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`py-1 border-b border-transparent transition-colors whitespace-nowrap shrink-0 ${
                solidBar
                  ? 'hover:text-[#111111] hover:border-[#111111]'
                  : 'hover:text-white hover:border-white'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary sharp-corner action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenStudio}
            className={`px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-150 whitespace-nowrap shrink-0 rounded-none border ${
              solidBar
                ? 'border-[#111111] bg-[#111111] text-white hover:bg-[#55557A] hover:border-[#55557A]'
                : 'border-white/75 bg-transparent text-white hover:bg-white hover:text-[#111111]'
            }`}
          >
            {isOwner ? 'Studio' : 'Manage'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`md:hidden p-2 transition-colors ${
              solidBar ? 'text-[#111111] hover:bg-[#F6F6F6]' : 'text-white hover:bg-white/10'
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E5E5E5] bg-white px-6 py-5">
          <nav className="flex flex-col gap-3.5 text-sm font-medium text-[#111111]">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 border-b border-[#F2F2F2] hover:text-[#55557A] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};
