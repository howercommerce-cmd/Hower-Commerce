import { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Megaphone,
  Code2,
  Share2,
  TrendingUp,
  Palette,
  ArrowRight,
  Bookmark,
  Check,
  X,
} from 'lucide-react';
import { SERVICES, PLATFORM_LOGOS, type ServiceItem } from '../data/content';
import { useAuth } from '../context/AuthContext';
import { useReveal } from '../hooks/useReveal';

interface ServicesProps {
  onSelectService: (serviceLabel: string) => void;
}

function renderServiceIcon(iconKey: ServiceItem['iconKey']) {
  const cls = 'w-6 h-6';
  switch (iconKey) {
    case 'shopping':
      return <ShoppingBag className={cls} />;
    case 'megaphone':
      return <Megaphone className={cls} />;
    case 'code':
      return <Code2 className={cls} />;
    case 'share':
      return <Share2 className={cls} />;
    case 'trending':
      return <TrendingUp className={cls} />;
    case 'palette':
      return <Palette className={cls} />;
  }
}

export function Services({ onSelectService }: ServicesProps) {
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const { isPackageSaved, toggleSavedPackage } = useAuth();
  const { ref, visible } = useReveal<HTMLElement>();

  useEffect(() => {
    if (!activeService) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveService(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeService]);

  const handleToggleSave = async (service: ServiceItem) => {
    setSavingId(service.id);
    try {
      await toggleSavedPackage({
        itemId: service.id,
        title: service.title,
        category: 'service',
      });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section
      id="services"
      ref={ref}
      className={`py-20 md:py-28 bg-[#F2F6FD] reveal-section ${visible ? 'is-visible' : ''}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-sm font-semibold text-[#2052B5] mb-3">Our Professional Services</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#10234F] tracking-tight mb-4">
            Complete Digital Solutions Built for Sustainable Growth
          </h2>
          <p className="text-base text-[#14213D]/75 leading-relaxed">
            Six integrated service disciplines designed to launch, promote, and scale modern
            businesses across online marketplaces, social platforms, and custom software.
          </p>
        </div>

        {/* Platforms & Services Logo Showcase */}
        <div className="mb-12">
          <p className="text-xs font-semibold text-[#14213D]/60 mb-4">
            Platforms, Services &amp; Solutions We Work With
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
            {PLATFORM_LOGOS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectService(item.inquiryService)}
                title={`Inquire about ${item.label}`}
                className="group bg-white rounded-xl border border-[#10234F]/8 px-3 py-3.5 h-28 flex flex-col items-center justify-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#10234F]/8 hover:border-[#2052B5]/35 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2052B5]"
              >
                {item.hasBuiltInLabel ? (
                  <img
                    src={item.src}
                    alt={item.label}
                    referrerPolicy="no-referrer"
                    className="h-20 w-auto max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
                  />
                ) : (
                  <>
                    <img
                      src={item.src}
                      alt={item.label}
                      referrerPolicy="no-referrer"
                      className="h-12 w-auto max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                    <span className="mt-1.5 text-[12px] font-semibold text-[#10234F] leading-tight whitespace-nowrap">
                      {item.label}
                    </span>
                  </>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((service) => {
            const saved = isPackageSaved(service.id);
            return (
              <article
                key={service.id}
                className="group bg-white rounded-2xl border border-[#10234F]/8 p-6 sm:p-7 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#10234F]/8 hover:border-[#2052B5]/30"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="w-12 h-12 rounded-xl bg-[#F2F6FD] text-[#2052B5] group-hover:bg-[#2052B5] group-hover:text-white flex items-center justify-center transition-colors duration-200">
                      {renderServiceIcon(service.iconKey)}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#14213D]/45 tabular-nums">
                        {service.index}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleSave(service)}
                        disabled={savingId === service.id}
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${
                          saved
                            ? 'bg-[#2052B5]/10 text-[#2052B5]'
                            : 'text-[#14213D]/40 hover:bg-[#F2F6FD] hover:text-[#2052B5]'
                        }`}
                        aria-label={
                          saved ? `Remove ${service.title} from saved` : `Save ${service.title}`
                        }
                        title={saved ? 'Saved in your portal' : 'Save service'}
                      >
                        <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#10234F] mb-2.5">
                    {service.title}
                  </h3>
                  <p className="text-sm text-[#14213D]/75 leading-relaxed mb-5">
                    {service.shortDesc}
                  </p>

                  <ul className="space-y-2 mb-6 border-t border-[#10234F]/8 pt-4">
                    {service.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-[#14213D]/85 leading-snug"
                      >
                        <Check className="w-4 h-4 text-[#2052B5] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveService(service)}
                  className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-lg bg-[#F2F6FD] hover:bg-[#10234F] text-[#10234F] hover:text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>Learn More</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </article>
            );
          })}
        </div>
      </div>

      {/* Service Detail Modal */}
      {activeService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10234F]/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          onClick={() => setActiveService(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#10234F]/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-[#2052B5] text-white flex items-center justify-center shrink-0">
                  {renderServiceIcon(activeService.iconKey)}
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#2052B5]">
                    Service {activeService.index}
                  </p>
                  <h3
                    id="service-modal-title"
                    className="font-display text-2xl font-bold text-[#10234F]"
                  >
                    {activeService.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveService(null)}
                className="p-2 rounded-lg text-[#14213D]/60 hover:bg-[#F2F6FD] hover:text-[#10234F] transition-colors cursor-pointer"
                aria-label="Close service details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm sm:text-base text-[#14213D]/80 leading-relaxed mb-6">
              {activeService.fullDesc}
            </p>

            <div className="bg-[#F2F6FD] rounded-xl p-5 mb-6">
              <p className="text-xs font-semibold text-[#10234F] mb-3">What We Deliver</p>
              <ul className="space-y-2">
                {activeService.deliverables.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-[#14213D]">
                    <Check className="w-4 h-4 text-[#2052B5] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  const chosen = activeService.title;
                  setActiveService(null);
                  onSelectService(chosen);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#2052B5] hover:bg-[#184296] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Request Free Consultation
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveService(null)}
                className="px-5 py-3 rounded-lg border border-[#10234F]/15 text-[#10234F] text-sm font-semibold hover:bg-[#F2F6FD] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
