import { useState } from 'react';
import { Check, Bookmark, ArrowRight, Info } from 'lucide-react';
import { PRICING_PACKAGES, PRICING_TERMS, type PricingPackage } from '../data/content';
import { useAuth } from '../context/AuthContext';
import { useReveal } from '../hooks/useReveal';

interface PricingProps {
  onSelectPackage: (pkg: PricingPackage) => void;
}

export function Pricing({ onSelectPackage }: PricingProps) {
  const { isPackageSaved, toggleSavedPackage } = useAuth();
  const [savingId, setSavingId] = useState<string | null>(null);
  const { ref, visible } = useReveal<HTMLElement>();

  const handleSave = async (pkg: PricingPackage) => {
    setSavingId(pkg.id);
    try {
      await toggleSavedPackage({
        itemId: pkg.id,
        title: `${pkg.name} (${pkg.price})`,
        category: 'pricing',
        priceLabel: pkg.price,
      });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section
      id="pricing"
      ref={ref}
      className={`py-20 md:py-28 bg-[#F2F6FD] reveal-section ${visible ? 'is-visible' : ''}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-sm font-semibold text-[#2052B5] mb-3">
            Social Media Marketing Pricing
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#10234F] tracking-tight mb-4">
            Transparent Packages for Consistent Online Growth
          </h2>
          <p className="text-base text-[#14213D]/75 leading-relaxed">
            Every plan includes Facebook, Instagram &amp; TikTok management, Design + Caption +
            Hashtags, and Profile / Page Optimization.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
          {PRICING_PACKAGES.map((pkg) => {
            const saved = isPackageSaved(pkg.id);
            const isRecommended = Boolean(pkg.recommended);
            const isPremium = Boolean(pkg.isPremium);

            return (
              <article
                key={pkg.id}
                className={`relative rounded-2xl p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 ${
                  isPremium
                    ? 'bg-gradient-to-br from-[#2052B5] to-[#10234F] text-white shadow-xl shadow-[#10234F]/15 border border-[#2052B5]'
                    : isRecommended
                      ? 'bg-white text-[#14213D] border-2 border-[#2052B5] shadow-xl shadow-[#2052B5]/10'
                      : 'bg-white text-[#14213D] border border-[#10234F]/10 shadow-sm hover:shadow-md hover:border-[#2052B5]/35'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span
                      className={`text-xs font-semibold ${
                        isPremium
                          ? 'text-white/80'
                          : isRecommended
                            ? 'text-[#2052B5]'
                            : 'text-[#14213D]/55'
                      }`}
                    >
                      {pkg.tierLabel}
                      {isRecommended ? ' · Recommended' : ''}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleSave(pkg)}
                      disabled={savingId === pkg.id}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isPremium
                          ? saved
                            ? 'bg-white/20 text-white'
                            : 'text-white/70 hover:bg-white/15 hover:text-white'
                          : saved
                            ? 'bg-[#2052B5]/10 text-[#2052B5]'
                            : 'text-[#14213D]/40 hover:bg-[#F2F6FD] hover:text-[#2052B5]'
                      }`}
                      aria-label={saved ? `Remove ${pkg.name} from saved` : `Save ${pkg.name}`}
                      title={saved ? 'Saved in your portal' : 'Save package'}
                    >
                      <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <h3
                    className={`font-display text-2xl font-bold mb-1 ${
                      isPremium ? 'text-white' : 'text-[#10234F]'
                    }`}
                  >
                    {pkg.name}
                  </h3>
                  <p
                    className={`text-xs font-medium mb-4 ${
                      isPremium ? 'text-white/75' : 'text-[#2052B5]'
                    }`}
                  >
                    {pkg.billingNote}
                  </p>

                  <div className="pb-5 mb-5 border-b border-current/12">
                    <p
                      className={`font-display text-3xl font-bold tracking-tight tabular-nums ${
                        isPremium ? 'text-white' : 'text-[#10234F]'
                      }`}
                    >
                      {pkg.price}
                    </p>
                    <p
                      className={`text-sm mt-2 leading-relaxed ${
                        isPremium ? 'text-white/80' : 'text-[#14213D]/70'
                      }`}
                    >
                      {pkg.description}
                    </p>
                  </div>

                  <ul className="space-y-3 mb-7">
                    {pkg.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm leading-snug">
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPremium ? 'text-[#9CC0FF]' : 'text-[#2052B5]'
                          }`}
                        />
                        <span className={isPremium ? 'text-white/95' : 'text-[#14213D]/85'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPackage(pkg)}
                  className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isPremium
                      ? 'bg-white text-[#10234F] hover:bg-[#F2F6FD]'
                      : isRecommended
                        ? 'bg-[#2052B5] text-white hover:bg-[#184296]'
                        : 'bg-[#10234F] text-white hover:bg-[#2052B5]'
                  }`}
                >
                  <span>{pkg.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </article>
            );
          })}
        </div>

        {/* Pricing Terms */}
        <div className="mt-10 bg-white rounded-2xl border border-[#10234F]/10 p-6 sm:p-7">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#10234F] mb-4">
            <Info className="w-4 h-4 text-[#2052B5] shrink-0" />
            <span>Pricing Terms &amp; Notes</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {PRICING_TERMS.map((term) => (
              <p
                key={term}
                className="text-sm text-[#14213D]/80 leading-relaxed flex items-start gap-2.5"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 w-1.5 h-1.5 rounded-full bg-[#2052B5] shrink-0"
                />
                <span>{term}</span>
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
