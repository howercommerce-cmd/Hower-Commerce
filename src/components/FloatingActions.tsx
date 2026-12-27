import { useEffect, useState } from 'react';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { BRAND } from '../data/content';

export function FloatingActions() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-2.5">
      {showTop && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          className="w-11 h-11 rounded-full bg-[#10234F] hover:bg-[#2052B5] text-white shadow-lg shadow-[#10234F]/25 flex items-center justify-center transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2052B5]"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      <a
        href={BRAND.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Hower Commerce on WhatsApp"
        title={`WhatsApp: ${BRAND.whatsappDisplay}`}
        className="w-12 h-12 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white shadow-lg shadow-[#16A34A]/30 flex items-center justify-center transition-all duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#16A34A]"
      >
        <MessageCircle className="w-5 h-5" />
      </a>
    </div>
  );
}
