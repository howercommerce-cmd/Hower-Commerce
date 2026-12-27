import { PROCESS_STEPS } from '../data/content';
import { useReveal } from '../hooks/useReveal';

export function Process() {
  const { ref, visible } = useReveal<HTMLElement>();

  return (
    <section
      id="process"
      ref={ref}
      className={`py-20 md:py-28 bg-[#10234F] text-white reveal-section ${visible ? 'is-visible' : ''}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-sm font-semibold text-[#8CB4FF] mb-3">Our Business Process</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
            A Clear Four-Step Path from Audit to Growth
          </h2>
          <p className="text-base text-white/75 leading-relaxed">
            Whether you are launching an online store or scaling multi-channel campaigns, every
            project follows the same structured workflow.
          </p>
        </div>

        {/* Desktop horizontal timeline / Mobile vertical timeline */}
        <div className="relative">
          {/* Desktop horizontal connector */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-8 left-8 right-8 h-px bg-white/18"
          />
          {/* Mobile vertical connector */}
          <div
            aria-hidden="true"
            className="lg:hidden absolute top-6 bottom-6 left-7 w-px bg-white/18"
          />

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-6">
            {PROCESS_STEPS.map((item) => (
              <div key={item.step} className="relative flex lg:flex-col items-start gap-5 lg:gap-6">
                <div className="relative z-10 w-14 h-14 lg:w-16 lg:h-16 rounded-2xl bg-[#2052B5] text-white font-display font-bold text-lg lg:text-xl flex items-center justify-center shrink-0 shadow-lg shadow-[#0B1938]/40 tabular-nums">
                  {item.step}
                </div>

                <div className="pt-1 lg:pt-0">
                  <h3 className="font-display text-xl font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-sm text-white/75 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
