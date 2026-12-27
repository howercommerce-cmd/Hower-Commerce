import { Compass, Eye, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { BRAND, LEADERSHIP } from '../data/content';
import { useReveal } from '../hooks/useReveal';

export function About() {
  const { ref, visible } = useReveal<HTMLElement>();

  return (
    <section
      id="about"
      ref={ref}
      className={`py-20 md:py-28 bg-white reveal-section ${visible ? 'is-visible' : ''}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left authentic office & founder photography */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <figure className="overflow-hidden rounded-2xl border border-[#10234F]/10 bg-white shadow-sm">
              <div className="w-full bg-[#F2F6FD]">
                <img
                  src={BRAND.assets.officeFounder}
                  alt="Full view of the Hower Commerce office, team, and Founder Raffy Haider with the complete HOWER COMMERCE wall branding"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block object-contain"
                />
              </div>
              <figcaption className="px-5 py-4 bg-white border-t border-[#10234F]/8">
                <p className="font-display text-base sm:text-lg font-semibold text-[#10234F]">
                  Built for Local &amp; International Growth
                </p>
                <p className="text-xs sm:text-sm text-[#14213D]/70 mt-1">
                  Hower Commerce workspace · Digital marketing, e-commerce, and IT specialists
                </p>
              </figcaption>
            </figure>

            {/* Leadership portraits */}
            <div className="mt-2">
              <p className="text-xs font-semibold text-[#2052B5] mb-4">Our Leadership</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-stretch">
                {LEADERSHIP.map((leader) => (
                  <article
                    key={leader.name}
                    className="group rounded-[26px] overflow-hidden bg-white shadow-[0_18px_48px_rgba(16,35,79,0.09)] hover:shadow-[0_24px_56px_rgba(32,82,181,0.14)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
                  >
                    <div className="aspect-[4/5] w-full overflow-hidden bg-[#14213D]/5">
                      <img
                        src={leader.image}
                        alt={`${leader.name} — ${leader.role}, ${leader.credential}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top block transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="px-5 py-6 bg-white text-center flex-1 flex flex-col items-center justify-center">
                      <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F172A] tracking-tight leading-snug">
                        {leader.name}
                      </h3>
                      <p className="text-xs sm:text-sm font-semibold text-[#2563EB] mt-1.5">
                        {leader.role} • Hower Commerce
                      </p>
                      <p className="text-xs text-[#64748B] mt-1">{leader.credential}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>

          {/* Right editorial narrative */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#2052B5] mb-3">About Hower Commerce</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#10234F] tracking-tight mb-6">
              Who We Are
            </h2>

            <div className="space-y-4 text-base text-[#14213D]/80 leading-relaxed mb-8">
              <p>
                Hower Commerce is a digital growth agency providing complete business solutions
                under one roof.
              </p>
              <p>
                We help startups, entrepreneurs, retailers, educational institutions, real estate
                businesses, and established companies grow through modern technology, digital
                marketing, e-commerce development, and creative branding.
              </p>
              <p className="font-medium text-[#10234F]">
                Our mission is to make digital growth simple, effective, and accessible for every
                business.
              </p>
            </div>

            <div className="space-y-5 border-t border-[#10234F]/10 pt-8">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#F2F6FD] text-[#2052B5] flex items-center justify-center shrink-0 mt-0.5">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#10234F]">
                    Our Mission
                  </h3>
                  <p className="text-sm text-[#14213D]/75 mt-1 leading-relaxed">
                    Deliver practical e-commerce, advertising, software, and branding services that
                    help businesses build a credible online presence and reach real customers.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#F2F6FD] text-[#2052B5] flex items-center justify-center shrink-0 mt-0.5">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#10234F]">Our Vision</h3>
                  <p className="text-sm text-[#14213D]/75 mt-1 leading-relaxed">
                    To become the trusted long-term digital partner for ambitious businesses across
                    Pakistan and international markets.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#F2F6FD] text-[#2052B5] flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#10234F]">
                    Why Choose Hower Commerce?
                  </h3>
                  <p className="text-sm text-[#14213D]/75 mt-1 leading-relaxed">
                    One coordinated team spanning strategy, creative production, paid campaigns,
                    and modern engineering—backed by transparent progress reporting.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <a
                href="#why-choose-us"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2052B5] hover:text-[#10234F] transition-colors"
              >
                See our core strengths
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
