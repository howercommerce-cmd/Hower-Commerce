import { useState, useCallback, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Services } from './components/Services';
import { WhyChooseUs } from './components/WhyChooseUs';
import { Pricing } from './components/Pricing';
import { Portfolio } from './components/Portfolio';
import { Process } from './components/Process';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { PortalDrawer } from './components/PortalDrawer';
import { FloatingActions } from './components/FloatingActions';
import { BRAND, type PricingPackage } from './data/content';
import { flushPendingSupabaseInquiries } from './lib/supabase';

function HowerApp() {
  const [portalOpen, setPortalOpen] = useState(false);
  const [portalMode, setPortalMode] = useState<'client' | 'admin'>('client');
  const [selectedService, setSelectedService] = useState<string | undefined>(undefined);
  const [selectedPackage, setSelectedPackage] = useState<string | undefined>(undefined);
  const [inquiryRefreshKey, setInquiryRefreshKey] = useState(0);
  const [portfolioRefreshKey, setPortfolioRefreshKey] = useState(0);
  const [showSplash, setShowSplash] = useState(true);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 380);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    void flushPendingSupabaseInquiries();
    const handleOnline = () => {
      void flushPendingSupabaseInquiries();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  useEffect(() => {
    const handleQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  const scrollToContact = useCallback((service?: string, packageName?: string) => {
    setSelectedService(service);
    setSelectedPackage(packageName);
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectPackage = useCallback(
    (pkg: PricingPackage) => {
      scrollToContact(`Social Media Management (${pkg.name} — ${pkg.price})`, pkg.name);
    },
    [scrollToContact]
  );

  return (
    <div className="min-h-screen bg-white text-[#14213D] flex flex-col">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Brief non-blocking branded entrance overlay */}
      {showSplash && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center transition-opacity duration-300 pointer-events-none"
        >
          <img
            src={BRAND.assets.logo}
            alt=""
            className="w-20 h-20 rounded-xl object-cover shadow-sm mb-3"
          />
          <p className="font-display font-bold text-lg tracking-tight text-[#10234F]">
            HOWER <span className="text-[#2052B5]">COMMERCE</span>
          </p>
        </div>
      )}

      <Navbar onSelectConsultation={(svc) => scrollToContact(svc)} />

      <main className="flex-1">
        <Hero onSelectConsultation={(svc) => scrollToContact(svc)} />
        <About />
        <Services onSelectService={(svc) => scrollToContact(svc)} />
        <WhyChooseUs />
        <Pricing onSelectPackage={handleSelectPackage} />
        <Portfolio
          onSelectConsultation={(svc) => scrollToContact(svc)}
          portfolioRefreshKey={portfolioRefreshKey}
        />
        <Process />
        <Contact
          preselectedService={selectedService}
          preselectedPackage={selectedPackage}
          onInquiryCreated={() => setInquiryRefreshKey((k) => k + 1)}
          onOpenPortal={() => {
            setPortalMode('client');
            setPortalOpen(true);
          }}
        />
      </main>

      <Footer
        onOpenAdminPortal={() => {
          setPortalMode('admin');
          setPortalOpen(true);
        }}
      />

      <FloatingActions />

      <PortalDrawer
        open={portalOpen}
        onClose={() => setPortalOpen(false)}
        mode={portalMode}
        inquiryRefreshKey={inquiryRefreshKey}
        onRequestConsultation={(svc) => scrollToContact(svc)}
        onPortfolioUpdated={() => setPortfolioRefreshKey((k) => k + 1)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <HowerApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
