import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND } from '../data/content';

interface NavbarProps {
  onSelectConsultation: (service?: string) => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About Us', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'Contact Us', href: '#contact' },
];

export function Navbar({ onSelectConsultation }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-[#10234F]/10 shadow-sm'
          : 'bg-white border-b border-[#10234F]/8'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between gap-6">
        {/* Brand Zone — Official uploaded HOWER COMMERCE logo, unaltered */}
        <a
          href="#home"
          className="flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2052B5] rounded-lg"
          aria-label="Hower Commerce Home"
        >
          <img
            src={BRAND.assets.logo}
            alt="Hower Commerce Official Logo"
            referrerPolicy="no-referrer"
            className="h-11 w-11 md:h-12 md:w-12 rounded-md object-cover object-center shrink-0"
          />
          <span className="font-display font-bold tracking-tight text-[#10234F] text-base md:text-lg whitespace-nowrap shrink-0">
            HOWER <span className="text-[#2052B5] font-semibold">COMMERCE</span>
          </span>
        </a>

        {/* Navigation Links Zone */}
        <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#14213D]/80 hover:text-[#2052B5] transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-[#2052B5] after:transition-all after:duration-200 hover:after:w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2052B5] rounded"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Action Zone */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onSelectConsultation('Free Consultation & Profile Audit')}
            className="px-4 py-2.5 rounded-lg bg-[#2052B5] hover:bg-[#184296] text-white text-sm font-semibold transition-colors shadow-sm whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2052B5]"
          >
            Get Free Consultation
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#10234F] hover:bg-[#F2F6FD] transition-colors cursor-pointer"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {menuOpen && (
        <div className="lg:hidden bg-white border-t border-[#10234F]/10 px-4 pt-3 pb-6 shadow-lg">
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleLinkClick}
                className="px-3 py-2.5 rounded-lg text-base font-medium text-[#14213D] hover:bg-[#F2F6FD] hover:text-[#2052B5] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 pt-4 border-t border-[#10234F]/10 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onSelectConsultation('Free Consultation & Profile Audit');
              }}
              className="w-full py-2.5 px-4 rounded-lg bg-[#2052B5] hover:bg-[#184296] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Get Free Consultation
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
