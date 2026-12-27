import { Mail, Phone, Globe, MessageCircle, MapPin, ShieldCheck } from 'lucide-react';
import { BRAND, SERVICES } from '../data/content';

interface FooterProps {
  onOpenAdminPortal?: () => void;
}

export function Footer({ onOpenAdminPortal }: FooterProps) {
  return (
    <footer className="bg-[#10234F] text-white pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <a href="#home" className="inline-flex items-center gap-3">
              <div className="bg-white rounded-xl p-1.5 shadow-sm shrink-0">
                <img
                  src={BRAND.assets.logo}
                  alt="Hower Commerce Logo"
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-lg object-cover"
                />
              </div>
              <div>
                <p className="font-display font-bold text-lg tracking-tight text-white">
                  HOWER COMMERCE
                </p>
                <p className="text-xs text-white/70">{BRAND.tagline}</p>
              </div>
            </a>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              Complete digital marketing, e-commerce development, IT solutions, social media
              management, and creative branding under one roof.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={BRAND.socials.facebook.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-white/80 hover:text-white transition-colors"
              >
                Facebook
              </a>
              <span aria-hidden="true" className="text-white/30">·</span>
              <a
                href={BRAND.socials.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-white/80 hover:text-white transition-colors"
              >
                Instagram
              </a>
              <span aria-hidden="true" className="text-white/30">·</span>
              <a
                href={BRAND.socials.tiktok.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-white/80 hover:text-white transition-colors"
              >
                TikTok
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              <li>
                <a href="#home" className="hover:text-white transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-white transition-colors">
                  About Us
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-white transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-white transition-colors">
                  Pricing
                </a>
              </li>
              <li>
                <a href="#portfolio" className="hover:text-white transition-colors">
                  Portfolio
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-white transition-colors">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white mb-4">Our Services</h3>
            <ul className="space-y-2.5 text-sm text-white/75">
              {SERVICES.map((svc) => (
                <li key={svc.id}>
                  <a href="#services" className="hover:text-white transition-colors">
                    {svc.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white mb-4">Contact</h3>
            <ul className="space-y-3 text-sm text-white/75">
              <li>
                <a
                  href={BRAND.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#8CB4FF] shrink-0" />
                  <span className="tabular-nums">WhatsApp: {BRAND.whatsappDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={BRAND.phoneUrl}
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#8CB4FF] shrink-0" />
                  <span className="tabular-nums">Call: {BRAND.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${BRAND.email}`}
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#8CB4FF] shrink-0" />
                  <span className="sm:whitespace-nowrap">{BRAND.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={BRAND.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Globe className="w-4 h-4 text-[#8CB4FF] shrink-0" />
                  <span>{BRAND.websiteDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={BRAND.location.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#8CB4FF] shrink-0" />
                  <span>View on Google Maps</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/65">
          <p>© 2026 Hower Commerce. All Rights Reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <p>{BRAND.tagline}.</p>
            {onOpenAdminPortal && (
              <button
                type="button"
                onClick={onOpenAdminPortal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-[#2052B5] border border-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Admin Portal</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
