import { ArrowRight, BarChart3, Globe, ShoppingBag, TrendingUp } from 'lucide-react';
import { BRAND } from '../data/content';

interface HeroProps {
  onSelectConsultation: (service?: string) => void;
}

const CAPABILITY_HIGHLIGHTS = [
  { value: '06', label: 'Core Service Verticals', detail: 'E-Commerce to Branding' },
  { value: '04', label: 'Social Media Plans', detail: '10 Days to Premium' },
  { value: '04', label: 'Growth Process Stages', detail: 'Audit to Scale' },
  { value: 'FREE', label: 'First Consultation', detail: 'Includes Profile Audit' },
];

export function Hero({ onSelectConsultation }: HeroProps) {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#F2F6FD] via-[#F7FAFF] to-white pt-10 pb-16 md:pt-16 md:pb-24"
    >
      {/* Subtle animated atmospheric navy & royal blue gradient shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 w-[520px] h-[520px] rounded-full bg-[#2052B5]/10 blur-3xl animate-subtle-mesh"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-40 -left-32 w-[420px] h-[420px] rounded-full bg-[#10234F]/6 blur-3xl animate-float-slow"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 flex flex-col justify-center animate-fade-slide">
            <p className="text-sm font-semibold text-[#2052B5] tracking-wide mb-4">
              {BRAND.tagline}
            </p>

            <h1 className="font-display font-bold text-[#10234F] text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.08] tracking-tight mb-6">
              Grow Your Business.{' '}
              <span className="bg-gradient-to-r from-[#10234F] to-[#2052B5] bg-clip-text text-transparent">
                Transform Your Future.
              </span>
            </h1>

            <p className="text-base md:text-lg text-[#14213D]/80 leading-relaxed max-w-xl mb-8">
              Hower Commerce provides innovative digital marketing, e-commerce, technology, and
              business growth solutions to help businesses build their online presence, attract
              customers, and achieve sustainable growth.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={() => onSelectConsultation('Free Consultation & Profile Audit')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#2052B5] hover:bg-[#184296] text-white text-sm font-semibold shadow-sm transition-all duration-200 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2052B5]"
              >
                Get Free Consultation
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <a
                href="#services"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white hover:bg-[#F2F6FD] text-[#10234F] border border-[#10234F]/15 text-sm font-semibold transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2052B5]"
              >
                Explore Our Services
              </a>
            </div>

            <div className="mt-8 pt-6 border-t border-[#10234F]/10 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-[#14213D]/70">
              <span>Shopify &amp; Amazon</span>
              <span aria-hidden="true" className="text-[#2052B5]">·</span>
              <span>Meta, TikTok &amp; Google Ads</span>
              <span aria-hidden="true" className="text-[#2052B5]">·</span>
              <span>Web &amp; Mobile Development</span>
            </div>
          </div>

          {/* Right Visual Column */}
          <div className="lg:col-span-6 relative flex items-center animate-fade-slide">
            <div className="relative w-full">
              {/* Primary Analytics Showcase Visual */}
              <div className="rounded-2xl bg-white p-2 sm:p-3 border border-[#10234F]/10 shadow-xl shadow-[#10234F]/8">
                <div className="relative overflow-hidden rounded-xl bg-[#F2F6FD]">
                  <img
                    src={BRAND.assets.analyticsShowcase}
                    alt="Hower Commerce multi-channel e-commerce and digital advertising analytics showcase covering Shopify, Amazon, eBay, Etsy, Meta Ads, TikTok Ads, and Google Ads"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-cover"
                  />
                </div>
                <div className="px-2 pt-2.5 pb-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[#14213D]/65">
                  <span>Sample multi-channel dashboard overview</span>
                  <span className="font-medium text-[#2052B5]">E-Commerce &amp; Ads Architecture</span>
                </div>
              </div>

              {/* Subtle floating technology accent elements (desktop) */}
              <div
                aria-hidden="true"
                className="hidden sm:flex items-center gap-2.5 absolute -top-5 -left-4 bg-white rounded-xl px-3.5 py-2.5 border border-[#10234F]/10 shadow-md shadow-[#10234F]/8 animate-float-slow"
              >
                <div className="w-8 h-8 rounded-lg bg-[#F2F6FD] text-[#2052B5] flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#10234F] leading-tight">E-Commerce</p>
                  <p className="text-[11px] text-[#14213D]/60 leading-tight">Shopify · Amazon · Etsy</p>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="hidden sm:flex items-center gap-2.5 absolute -bottom-5 -right-3 bg-[#10234F] text-white rounded-xl px-3.5 py-2.5 shadow-lg shadow-[#10234F]/20 animate-float-delayed"
              >
                <div className="w-8 h-8 rounded-lg bg-[#2052B5] flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold leading-tight">Paid Growth</p>
                  <p className="text-[11px] text-white/75 leading-tight">Meta · TikTok · Google</p>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="hidden xl:flex items-center gap-2 absolute top-1/2 -left-8 -translate-y-1/2 bg-white rounded-lg p-2 border border-[#10234F]/10 shadow-sm text-[#2052B5]"
              >
                <BarChart3 className="w-4 h-4" />
              </div>
              <div
                aria-hidden="true"
                className="hidden xl:flex items-center gap-2 absolute -top-4 right-10 bg-white rounded-lg p-2 border border-[#10234F]/10 shadow-sm text-[#10234F]"
              >
                <Globe className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>

        {/* Clean 4-column structured strip below the hero split (strictly factual, no invented metrics) */}
        <div className="mt-14 md:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 border-t border-[#10234F]/10 pt-8">
          {CAPABILITY_HIGHLIGHTS.map((item) => (
            <div key={item.label} className="space-y-1">
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#10234F] tabular-nums">
                {item.value}
              </p>
              <p className="text-sm font-semibold text-[#14213D]">{item.label}</p>
              <p className="text-xs text-[#14213D]/65">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
