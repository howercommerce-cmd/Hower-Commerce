export const BRAND = {
  name: 'HOWER COMMERCE',
  shortName: 'Hower Commerce',
  tagline: 'Your Complete Business Growth Partner',
  slogan: 'Grow Your Business. Transform Your Future.',
  email: 'Howercommerce@gmail.com',
  whatsappDisplay: '03468440477',
  whatsappUrl: 'https://wa.me/923468440477',
  phoneDisplay: '0301-7514281',
  phoneUrl: 'tel:+923017514281',
  websiteUrl: 'https://howercommerce.com',
  websiteDisplay: 'howercommerce.com',
  location: {
    lat: 28.4140835,
    lng: 70.3040027,
    googleMapsUrl:
      'https://www.google.com/maps/place/Hower+Commerce/@28.4140773,70.2628029,13z/data=!3m1!4b1!4m6!3m5!1s0x2369dabc12db4093:0xa1c9597f68e8314a!8m2!3d28.4140835!4d70.3040027!16s%2Fg%2F11_2f5vw84?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D',
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=28.4140835,70.3040027',
  },
  socials: {
    facebook: { label: '@howercommerce', url: 'https://facebook.com/howercommerce' },
    instagram: { label: '@howercommerce', url: 'https://instagram.com/howercommerce' },
    tiktok: { label: '@hower.commerce', url: 'https://tiktok.com/@hower.commerce' },
  },
  assets: {
    logo: '/assets/aistudio/936173372_122098939677592825_2167684826929901205_n_89e86e3b.jpg',
    officeFounder: '/assets/aistudio/938435029_122097249069592825_3687509785906193278_n_4b6931cd.jpg',
    packagesPoster: '/assets/aistudio/937029508_122097980961592825_7940640371637917308_n_3819dfd2.jpg',
    analyticsShowcase: '/assets/aistudio/962064493_122096479791592825_4908686129455807281_n_d2792036.jpg',
    leadershipPoster: '/assets/aistudio/981361479_122102096121592825_2137509948993562082_n_aadea0b4.jpg',
  },
} as const;

export const LEADERSHIP = [
  {
    name: 'Jahangeer Ahmed Qureshi',
    credential: 'M.Phil Artificial Intelligence',
    role: 'CEO',
    image: '/assets/aistudio/jahangeer_Ahmed_clean_edeaa4bc.jpg',
  },
  {
    name: 'Raffy Haider',
    credential: 'PhD Scholar, Artificial Intelligence',
    role: 'Founder',
    image: '/assets/aistudio/Raffy_Haider_1080x1080_c2d11120.jpg',
  },
] as const;

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  iconKey: 'shopping' | 'megaphone' | 'code' | 'share' | 'trending' | 'palette';
  deliverables: string[];
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'ecommerce-solutions',
    index: '01',
    title: 'E-Commerce Solutions',
    shortDesc: 'End-to-end marketplace setup, storefront development, and conversion optimization.',
    fullDesc:
      'From launching your first Shopify storefront to managing multi-channel Amazon, eBay, and Etsy operations, we build structured online stores designed for steady sales.',
    iconKey: 'shopping',
    deliverables: [
      'Shopify Store Development',
      'Amazon Business Solutions',
      'eBay Store Management',
      'Etsy Store Management',
      'E-Commerce Store Optimization',
    ],
  },
  {
    id: 'digital-marketing',
    index: '02',
    title: 'Digital Marketing & Advertising',
    shortDesc: 'Structured paid advertising across Meta, TikTok, Google, and YouTube platforms.',
    fullDesc:
      'We plan, launch, and optimize targeted ad campaigns focused on measurable inquiries, website traffic, and customer acquisition across major ad networks.',
    iconKey: 'megaphone',
    deliverables: [
      'Facebook Advertising',
      'Instagram Advertising',
      'Meta Ads Management',
      'TikTok Ads Management',
      'Google Ads',
      'YouTube Marketing',
    ],
  },
  {
    id: 'it-development',
    index: '03',
    title: 'IT & Development',
    shortDesc: 'Responsive websites, mobile applications, and custom business software engineering.',
    fullDesc:
      'Modern, fast, SEO-friendly digital products engineered for reliability, responsive usability across devices, and straightforward ongoing maintenance.',
    iconKey: 'code',
    deliverables: [
      'Professional Website Development',
      'Android Application Development',
      'iOS Application Development',
      'Software Development',
      'Custom Web Solutions',
    ],
  },
  {
    id: 'social-media-management',
    index: '04',
    title: 'Social Media Management',
    shortDesc: 'Consistent publishing, visual design, short-form reels, and brand promotion.',
    fullDesc:
      'Complete day-to-day management of Facebook, Instagram, and TikTok profiles with cohesive graphics, thoughtful captions, hashtag strategy, and progress reporting.',
    iconKey: 'share',
    deliverables: [
      'Facebook Account Management',
      'Instagram Account Management',
      'TikTok Account Management',
      'Professional Graphic Designing',
      'Reels and Video Content Creation',
      'Content Writing and Brand Promotion',
    ],
  },
  {
    id: 'business-growth',
    index: '05',
    title: 'Business Growth Solutions',
    shortDesc: 'Strategic positioning, lead generation funnels, and online market expansion.',
    fullDesc:
      'We align your digital presence with clear commercial objectives—helping startups, retailers, institutions, and established firms convert attention into inquiries.',
    iconKey: 'trending',
    deliverables: [
      'Digital Branding',
      'Lead Generation',
      'Customer Engagement',
      'Business Development',
      'Marketing Strategy',
      'Online Business Development',
    ],
  },
  {
    id: 'creative-branding',
    index: '06',
    title: 'Creative & Branding Solutions',
    shortDesc: 'Distinctive visual identities, advertising graphics, and cohesive brand assets.',
    fullDesc:
      'Sharp, consistent creative direction across logos, social media templates, and promotional campaigns so your business looks credible at every customer touchpoint.',
    iconKey: 'palette',
    deliverables: [
      'Logo Design',
      'Brand Identity',
      'Social Media Graphics',
      'Creative Advertising Designs',
      'Professional Content Creation',
    ],
  },
];

export interface PlatformLogoItem {
  id: string;
  label: string;
  src: string;
  inquiryService: string;
  hasBuiltInLabel: boolean;
}

export const PLATFORM_LOGOS: PlatformLogoItem[] = [
  {
    id: 'shopify',
    label: 'Shopify',
    src: '/assets/aistudio/image_35ad6517.png',
    inquiryService: 'E-Commerce Solutions (Shopify / Amazon / eBay / Etsy)',
    hasBuiltInLabel: false,
  },
  {
    id: 'amazon',
    label: 'Amazon',
    src: '/assets/aistudio/image_df58e726.png',
    inquiryService: 'E-Commerce Solutions (Shopify / Amazon / eBay / Etsy)',
    hasBuiltInLabel: false,
  },
  {
    id: 'ebay',
    label: 'eBay',
    src: '/assets/aistudio/image_5ec15f6d.png',
    inquiryService: 'E-Commerce Solutions (Shopify / Amazon / eBay / Etsy)',
    hasBuiltInLabel: false,
  },
  {
    id: 'digital-marketing',
    label: 'Digital Marketing',
    src: '/assets/aistudio/image_83dae691.png',
    inquiryService: 'Digital Marketing & Advertising (Meta / TikTok / Google / YouTube)',
    hasBuiltInLabel: false,
  },
  {
    id: 'facebook',
    label: 'Facebook',
    src: '/assets/aistudio/image_be7f643d.png',
    inquiryService: 'Digital Marketing & Advertising (Meta / TikTok / Google / YouTube)',
    hasBuiltInLabel: true,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    src: '/assets/aistudio/image_6b19d152.png',
    inquiryService: 'Social Media Management (30 Days Plan — Rs. 30,000)',
    hasBuiltInLabel: true,
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    src: '/assets/aistudio/image_f95f2f89.png',
    inquiryService: 'Social Media Management (30 Days Plan — Rs. 30,000)',
    hasBuiltInLabel: true,
  },
  {
    id: 'google',
    label: 'Google',
    src: '/assets/aistudio/image_c05fd0ba.png',
    inquiryService: 'Digital Marketing & Advertising (Meta / TikTok / Google / YouTube)',
    hasBuiltInLabel: true,
  },
  {
    id: 'snapchat',
    label: 'Snapchat',
    src: '/assets/aistudio/image_13c0db31.png',
    inquiryService: 'Digital Marketing & Advertising (Meta / TikTok / Google / YouTube)',
    hasBuiltInLabel: true,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    src: '/assets/aistudio/image_3aa0887f.png',
    inquiryService: 'Business Growth Solutions',
    hasBuiltInLabel: true,
  },
  {
    id: 'website',
    label: 'Website',
    src: '/assets/aistudio/image_a2d964a6.png',
    inquiryService: 'IT & Development (Website / Mobile App / Custom Software)',
    hasBuiltInLabel: true,
  },
  {
    id: 'mobile-app',
    label: 'Mobile App',
    src: '/assets/aistudio/image_ebfa9a43.png',
    inquiryService: 'IT & Development (Website / Mobile App / Custom Software)',
    hasBuiltInLabel: true,
  },
];

export const WHY_CHOOSE_US = [
  {
    title: 'Complete Business Solutions Under One Roof',
    description:
      'E-commerce, advertising, software development, and creative branding coordinated by a single team.',
    iconKey: 'layers',
  },
  {
    title: 'Professional Digital Marketing Team',
    description:
      'Specialists dedicated to content planning, campaign execution, and transparent progress reporting.',
    iconKey: 'users',
  },
  {
    title: 'Creative and Innovative Strategies',
    description:
      'Fresh visual storytelling and structured campaigns tailored to stand out in competitive markets.',
    iconKey: 'lightbulb',
  },
  {
    title: 'Customized Business Solutions',
    description:
      'Every plan adapts to your industry, goals, and stage—from new startups to established companies.',
    iconKey: 'sliders',
  },
  {
    title: 'Focus on Brand Growth',
    description:
      'Sustained visibility, clear messaging, and audience trust built through disciplined execution.',
    iconKey: 'award',
  },
  {
    title: 'Modern Technology and Tools',
    description:
      'Up-to-date frameworks, analytics dashboards, and platform best practices across web and mobile.',
    iconKey: 'cpu',
  },
  {
    title: 'Client-Focused Approach',
    description:
      'Clear communication, free first consultation and audit, and responsive WhatsApp and portal support.',
    iconKey: 'heartHandshake',
  },
] as const;

export interface PricingPackage {
  id: string;
  tierLabel: string;
  name: string;
  price: string;
  billingNote: string;
  description: string;
  recommended?: boolean;
  isPremium?: boolean;
  ctaLabel: string;
  features: string[];
}

export const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: 'pkg-10-days',
    tierLabel: 'Package 1',
    name: '10 Days Plan',
    price: 'Rs. 15,000',
    billingNote: 'Quick start',
    description: "A quick-start package to establish your brand's online presence.",
    ctaLabel: 'Get Started',
    features: [
      'Facebook, Instagram & TikTok Management.',
      '10 Professionally Designed Posts.',
      'Design + Caption + Hashtags.',
      '4 Stories & Reels.',
      'Profile / Page Optimization.',
      '2 Progress Reports.',
      '2 Days Facebook & Instagram Ads Management.',
    ],
  },
  {
    id: 'pkg-20-days',
    tierLabel: 'Package 2',
    name: '20 Days Plan',
    price: 'Rs. 22,000',
    billingNote: 'Build visibility',
    description: 'Build consistent visibility and start generating inquiries.',
    ctaLabel: 'Get Started',
    features: [
      'Facebook, Instagram & TikTok Management.',
      '20 Professionally Designed Posts.',
      'Design + Caption + Hashtags.',
      '8 Stories & Reels.',
      'Profile / Page Optimization.',
      '3 Progress Reports.',
      '5 Days Facebook & Instagram Ads Management.',
    ],
  },
  {
    id: 'pkg-30-days',
    tierLabel: 'Package 3',
    name: '30 Days Plan',
    price: 'Rs. 30,000',
    billingNote: 'Full month growth',
    description: 'A full month of daily brand presence and lead-focused growth.',
    recommended: true,
    ctaLabel: 'Get Started',
    features: [
      'Facebook, Instagram & TikTok Management.',
      '30 Professionally Designed Posts.',
      'Design + Caption + Hashtags.',
      '15 Stories & Reels.',
      'Profile / Page Optimization.',
      '5 Progress Reports.',
      '8 Days Facebook & Instagram Ads Management.',
    ],
  },
  {
    id: 'pkg-premium',
    tierLabel: 'Package 4',
    name: 'Premium Plan',
    price: 'Salary Based',
    billingNote: 'Maximum reach',
    description: 'Maximum reach across every major advertising platform.',
    isPremium: true,
    ctaLabel: 'Contact for Pricing',
    features: [
      'Facebook, Instagram & TikTok Management.',
      '30 Professionally Designed Posts.',
      'Design + Caption + Hashtags.',
      '15 Stories & Reels.',
      'Profile / Page Optimization.',
      '5 Progress Reports.',
      '15 Days Ads Management.',
      'Facebook, Instagram, TikTok & Google Ads.',
    ],
  },
];

export const PRICING_TERMS = [
  'Advertising spend paid to Facebook, Instagram, TikTok, and Google is charged separately and paid directly by the client.',
  'Get 10% OFF when you subscribe to a 3-month package.',
  'Your first consultation and profile audit are FREE.',
] as const;

export const PORTFOLIO_CATEGORIES = [
  'All',
  'Shopify Development',
  'Amazon Projects',
  'Website Development',
  'Social Media Marketing',
  'Branding & Graphics',
  'Advertising Campaigns',
] as const;

export type PortfolioCategoryFilter = (typeof PORTFOLIO_CATEGORIES)[number];

export interface SamplePortfolioProject {
  id: string;
  title: string;
  category: Exclude<PortfolioCategoryFilter, 'All'>;
  displayTag: string;
  filterGroup: 'E-Commerce Stores' | 'Advertising Campaigns';
  inquiryService: string;
  description: string;
  deliverables: string;
  image: string;
  accentStyle: 'shopify' | 'amazon' | 'website' | 'social' | 'branding' | 'ads';
}

export const PORTFOLIO_SHOWCASE_FILTERS = [
  'All',
  'E-Commerce Stores',
  'Advertising Campaigns',
] as const;

export type PortfolioShowcaseFilter = (typeof PORTFOLIO_SHOWCASE_FILTERS)[number];

export const PORTFOLIO_CATEGORY_FALLBACK_IMAGES: Record<
  Exclude<PortfolioCategoryFilter, 'All'>,
  string
> = {
  'Shopify Development': '/assets/aistudio/1_Shopify_31e2b95b.png',
  'Amazon Projects': '/assets/aistudio/2_Amazon_341b1081.png',
  'Website Development': '/assets/aistudio/3_eBay_bc88015a.png',
  'Social Media Marketing': '/assets/aistudio/5_Meta_Ads_10fcdf22.png',
  'Branding & Graphics': '/assets/aistudio/4_Etsy_f340525b.png',
  'Advertising Campaigns': '/assets/aistudio/8_Top_Campaigns_a635fa3e.png',
};

export const SAMPLE_PORTFOLIO: SamplePortfolioProject[] = [
  {
    id: 'portfolio-shopify',
    title: 'Shopify Store Sales Dashboard',
    category: 'Shopify Development',
    displayTag: 'Shopify',
    filterGroup: 'E-Commerce Stores',
    inquiryService: 'E-Commerce Solutions (Shopify / Amazon / eBay / Etsy)',
    description:
      'Shopify storefront dashboard snapshot showing $60,275.00 in total sales, 77 orders, and 2,145 visitors.',
    deliverables: 'Store Setup · Collection Flow · Sales Tracking',
    image: '/assets/aistudio/1_Shopify_31e2b95b.png',
    accentStyle: 'shopify',
  },
  {
    id: 'portfolio-amazon',
    title: 'Amazon Sales Dashboard',
    category: 'Amazon Projects',
    displayTag: 'Amazon',
    filterGroup: 'E-Commerce Stores',
    inquiryService: 'E-Commerce Solutions (Shopify / Amazon / eBay / Etsy)',
    description:
      'Amazon seller dashboard snapshot displaying $45,631.24 in total sales, 1,732 units ordered, and 4.21% conversion.',
    deliverables: 'Listing SEO · Catalog Setup · Conversion Tracking',
    image: '/assets/aistudio/2_Amazon_341b1081.png',
    accentStyle: 'amazon',
  },
  {
    id: 'portfolio-ebay',
    title: 'eBay Store Performance',
    category: 'Amazon Projects',
    displayTag: 'eBay',
    filterGroup: 'E-Commerce Stores',
    inquiryService: 'E-Commerce Solutions (Shopify / Amazon / eBay / Etsy)',
    description:
      'eBay 31-day sales snapshot featuring $24,680.98 in total sales, 356 items sold, and 294 orders.',
    deliverables: 'Store Management · Listing Structure · Performance',
    image: '/assets/aistudio/3_eBay_bc88015a.png',
    accentStyle: 'amazon',
  },
  {
    id: 'portfolio-etsy',
    title: 'Etsy Revenue Dashboard',
    category: 'Shopify Development',
    displayTag: 'Etsy',
    filterGroup: 'E-Commerce Stores',
    inquiryService: 'E-Commerce Solutions (Shopify / Amazon / eBay / Etsy)',
    description:
      'Etsy 30-day shop snapshot highlighting $8,975.50 in total revenue, 312 orders, and 5,685 visits.',
    deliverables: 'Shop Setup · Product Optimization · Traffic Growth',
    image: '/assets/aistudio/4_Etsy_f340525b.png',
    accentStyle: 'shopify',
  },
  {
    id: 'portfolio-meta-ads',
    title: 'Meta Ads Manager Overview',
    category: 'Advertising Campaigns',
    displayTag: 'Meta Ads',
    filterGroup: 'Advertising Campaigns',
    inquiryService: 'Digital Marketing & Advertising (Meta / TikTok / Google / YouTube)',
    description:
      'Facebook & Instagram ads snapshot covering $12,650.45 spend, 356 purchases, and 4.21 purchase ROAS.',
    deliverables: 'Audience Targeting · Creative Testing · ROAS Tracking',
    image: '/assets/aistudio/5_Meta_Ads_10fcdf22.png',
    accentStyle: 'ads',
  },
  {
    id: 'portfolio-tiktok-ads',
    title: 'TikTok Ads Performance',
    category: 'Advertising Campaigns',
    displayTag: 'TikTok Ads',
    filterGroup: 'Advertising Campaigns',
    inquiryService: 'Digital Marketing & Advertising (Meta / TikTok / Google / YouTube)',
    description:
      'TikTok Ads 30-day snapshot showing $4,250.50 cost, 235 conversions, $18.09 CPA, and 5.32 ROAS.',
    deliverables: 'Video Ad Strategy · Funnel Setup · CPA Optimization',
    image: '/assets/aistudio/6_TikTok_Ads_e4e92c68.png',
    accentStyle: 'ads',
  },
  {
    id: 'portfolio-google-ads',
    title: 'Google Ads Campaign Results',
    category: 'Advertising Campaigns',
    displayTag: 'Google Ads',
    filterGroup: 'Advertising Campaigns',
    inquiryService: 'Digital Marketing & Advertising (Meta / TikTok / Google / YouTube)',
    description:
      'Google Ads 30-day snapshot reporting 8,254 clicks, 412 conversions, and $9.67 cost per conversion.',
    deliverables: 'Search Campaigns · Keyword Bidding · Lead Tracking',
    image: '/assets/aistudio/7_Google_Ads_59dd8fcd.png',
    accentStyle: 'ads',
  },
  {
    id: 'portfolio-top-campaigns',
    title: 'Top Campaigns Overview',
    category: 'Advertising Campaigns',
    displayTag: 'Campaign Summary',
    filterGroup: 'Advertising Campaigns',
    inquiryService: 'Digital Marketing & Advertising (Meta / TikTok / Google / YouTube)',
    description:
      'Cross-platform comparison across Facebook & Instagram Ads, TikTok Ads, and Google Ads over 30 days.',
    deliverables: 'Multi-Channel Reporting · Spend Allocation · ROAS',
    image: '/assets/aistudio/8_Top_Campaigns_a635fa3e.png',
    accentStyle: 'ads',
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Understand Your Business',
    description:
      'We start with a free consultation and audit to learn about your market, audience, goals, and current digital footprint.',
  },
  {
    step: '02',
    title: 'Develop a Winning Strategy',
    description:
      'We map out the right mix of platforms, messaging, creative direction, technology stack, and campaign priorities.',
  },
  {
    step: '03',
    title: 'Execute & Optimize',
    description:
      'Our team designs, builds, publishes, and launches—monitoring performance through structured progress reports and refinements.',
  },
  {
    step: '04',
    title: 'Grow & Scale Your Business',
    description:
      'As traction builds, we expand winning channels, streamline customer engagement, and support long-term growth.',
  },
] as const;

export const SERVICE_DROPDOWN_OPTIONS = [
  'E-Commerce Solutions (Shopify / Amazon / eBay / Etsy)',
  'Digital Marketing & Advertising (Meta / TikTok / Google / YouTube)',
  'IT & Development (Website / Mobile App / Custom Software)',
  'Social Media Management (10 Days Plan — Rs. 15,000)',
  'Social Media Management (20 Days Plan — Rs. 22,000)',
  'Social Media Management (30 Days Plan — Rs. 30,000)',
  'Social Media Management (Premium Plan — Salary Based)',
  'Business Growth Solutions',
  'Creative & Branding Solutions',
  'Free Consultation & Profile Audit',
] as const;
