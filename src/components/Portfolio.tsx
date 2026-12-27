import { useState, useEffect } from 'react';
import { ArrowUpRight, Maximize2, X } from 'lucide-react';
import {
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_CATEGORY_FALLBACK_IMAGES,
  PORTFOLIO_SHOWCASE_FILTERS,
  SAMPLE_PORTFOLIO,
  type PortfolioCategoryFilter,
  type PortfolioShowcaseFilter,
} from '../data/content';
import { fetchPortfolioItems, type PortfolioItemRecord } from '../lib/firebase';
import { useReveal } from '../hooks/useReveal';

interface PortfolioProps {
  onSelectConsultation: (service?: string) => void;
  portfolioRefreshKey: number;
}

interface DisplayProject {
  id: string;
  title: string;
  category: Exclude<PortfolioCategoryFilter, 'All'>;
  displayTag: string;
  filterGroup?: 'E-Commerce Stores' | 'Advertising Campaigns';
  inquiryService: string;
  description: string;
  deliverables: string;
  image: string;
  isSample: boolean;
}

function categoryToInquiryService(category: Exclude<PortfolioCategoryFilter, 'All'>): string {
  switch (category) {
    case 'Shopify Development':
    case 'Amazon Projects':
      return 'E-Commerce Solutions (Shopify / Amazon / eBay / Etsy)';
    case 'Website Development':
      return 'IT & Development (Website / Mobile App / Custom Software)';
    case 'Social Media Marketing':
      return 'Social Media Management (30 Days Plan — Rs. 30,000)';
    case 'Branding & Graphics':
      return 'Creative & Branding Solutions';
    case 'Advertising Campaigns':
      return 'Digital Marketing & Advertising (Meta / TikTok / Google / YouTube)';
  }
}

export function Portfolio({ onSelectConsultation, portfolioRefreshKey }: PortfolioProps) {
  const [selectedShowcaseFilter, setSelectedShowcaseFilter] =
    useState<PortfolioShowcaseFilter>('All');
  const [selectedCategory, setSelectedCategory] = useState<PortfolioCategoryFilter>('All');
  const [remoteItems, setRemoteItems] = useState<PortfolioItemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxProject, setLightboxProject] = useState<DisplayProject | null>(null);
  const { ref, visible } = useReveal<HTMLElement>();

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const items = await fetchPortfolioItems();
        if (active) setRemoteItems(items);
      } catch {
        // Keep uploaded portfolio showcase gracefully if collection cannot be read
        if (active) setRemoteItems([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [portfolioRefreshKey]);

  useEffect(() => {
    if (!lightboxProject) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxProject(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxProject]);

  const usingRemote = remoteItems.length > 0;

  const combinedProjects: DisplayProject[] = usingRemote
    ? remoteItems.map((item) => ({
        id: item.id,
        title: item.title,
        category: item.category,
        displayTag: item.category,
        inquiryService: categoryToInquiryService(item.category),
        description: item.description,
        deliverables: item.deliverables || item.category,
        image: PORTFOLIO_CATEGORY_FALLBACK_IMAGES[item.category],
        isSample: item.isSample,
      }))
    : SAMPLE_PORTFOLIO.map((item) => ({
        id: item.id,
        title: item.title,
        category: item.category,
        displayTag: item.displayTag,
        filterGroup: item.filterGroup,
        inquiryService: item.inquiryService,
        description: item.description,
        deliverables: item.deliverables,
        image: item.image,
        isSample: false,
      }));

  const filtered = usingRemote
    ? selectedCategory === 'All'
      ? combinedProjects
      : combinedProjects.filter((item) => item.category === selectedCategory)
    : selectedShowcaseFilter === 'All'
      ? combinedProjects
      : combinedProjects.filter((item) => item.filterGroup === selectedShowcaseFilter);

  return (
    <section
      id="portfolio"
      ref={ref}
      className={`py-20 md:py-28 bg-white reveal-section ${visible ? 'is-visible' : ''}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#2052B5] mb-3">Our Work &amp; Portfolio</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#10234F] tracking-tight mb-3">
              E-Commerce &amp; Ads Portfolio
            </h2>
            <p className="text-sm sm:text-base text-[#14213D]/75 leading-relaxed">
              {usingRemote
                ? 'Explore projects published by Hower Commerce across e-commerce, web development, advertising, and branding.'
                : 'Dashboard snapshots across Shopify, Amazon, eBay, Etsy, Meta Ads, TikTok Ads, and Google Ads. Click any image to view it full size.'}
            </p>
          </div>
        </div>

        {/* Interactive Filter Tabs */}
        <div
          role="tablist"
          aria-label="Portfolio categories"
          className="flex flex-wrap gap-2 mb-10 pb-2"
        >
          {usingRemote
            ? PORTFOLIO_CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#10234F] text-white'
                        : 'bg-[#F2F6FD] text-[#14213D]/80 hover:bg-[#E4ECFB] hover:text-[#10234F]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })
            : PORTFOLIO_SHOWCASE_FILTERS.map((filter) => {
                const active = selectedShowcaseFilter === filter;
                return (
                  <button
                    key={filter}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setSelectedShowcaseFilter(filter)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#10234F] text-white'
                        : 'bg-[#F2F6FD] text-[#14213D]/80 hover:bg-[#E4ECFB] hover:text-[#10234F]'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="rounded-2xl border border-[#10234F]/10 p-4 animate-pulse bg-[#F2F6FD]/50 h-80"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#10234F]/10 bg-[#F2F6FD] p-12 text-center">
            <p className="font-display text-lg font-semibold text-[#10234F] mb-2">
              No projects in this category yet
            </p>
            <p className="text-sm text-[#14213D]/70 mb-5">
              Select another category or request a tailored walkthrough during your free
              consultation.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSelectedShowcaseFilter('All');
              }}
              className="px-4 py-2 rounded-lg bg-[#2052B5] text-white text-sm font-semibold cursor-pointer"
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              usingRemote ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
            } gap-6`}
          >
            {filtered.map((project) => (
              <article
                key={project.id}
                className="group bg-white rounded-2xl border border-[#10234F]/10 p-3.5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#10234F]/8 hover:border-[#2052B5]/30"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setLightboxProject(project)}
                    aria-label={`View ${project.title} full size`}
                    className="relative w-full aspect-[4/3] rounded-xl bg-[#F8FAFD] border border-[#10234F]/8 p-2 flex items-center justify-center overflow-hidden cursor-zoom-in"
                  >
                    <img
                      src={project.image}
                      alt={project.title}
                      loading="lazy"
                      className="w-full h-full object-contain rounded-lg transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-2.5 bottom-2.5 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#10234F]/80 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-4 h-4" />
                    </span>
                  </button>

                  <div className="px-1 pt-4 pb-3">
                    <p className="text-xs font-medium text-[#2052B5] mb-1.5">
                      {project.displayTag}
                      {project.isSample ? ' · Sample Placeholder' : ''}
                    </p>
                    <h3 className="font-display text-base font-bold text-[#10234F] mb-2 leading-snug">
                      {project.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#14213D]/75 leading-relaxed mb-3.5">
                      {project.description}
                    </p>
                    <p className="text-[11px] sm:text-xs text-[#14213D]/55 border-t border-[#10234F]/8 pt-3">
                      {project.deliverables}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectConsultation(project.inquiryService)}
                  className="mx-1 mb-1 inline-flex items-center gap-1.5 text-sm font-semibold text-[#10234F] hover:text-[#2052B5] transition-colors cursor-pointer"
                >
                  <span>Discuss a similar project</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Full-size Image Lightbox Modal */}
      {lightboxProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxProject.title}
          className="fixed inset-0 z-50 bg-[#0B1938]/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxProject(null)}
        >
          <div
            className="relative bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-auto shadow-2xl border border-white/20"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#10234F]/10 sticky top-0 bg-white z-10">
              <div>
                <p className="text-xs font-semibold text-[#2052B5]">{lightboxProject.displayTag}</p>
                <h3 className="font-display text-lg font-bold text-[#10234F]">
                  {lightboxProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxProject(null)}
                aria-label="Close preview"
                className="w-9 h-9 rounded-lg bg-[#F2F6FD] text-[#10234F] hover:bg-[#E4ECFB] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 bg-[#F8FAFD] flex items-center justify-center">
              <img
                src={lightboxProject.image}
                alt={lightboxProject.title}
                className="w-full max-h-[65vh] object-contain rounded-xl bg-white border border-[#10234F]/10 shadow-sm"
              />
            </div>

            <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#10234F]/10 bg-white">
              <p className="text-sm text-[#14213D]/75">{lightboxProject.description}</p>
              <button
                type="button"
                onClick={() => {
                  const svc = lightboxProject.inquiryService;
                  setLightboxProject(null);
                  onSelectConsultation(svc);
                }}
                className="px-4 py-2.5 rounded-lg bg-[#10234F] hover:bg-[#2052B5] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer shrink-0"
              >
                Inquire About This Service
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
