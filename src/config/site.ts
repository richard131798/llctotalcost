export type MonetizationModel = 'paid' | 'affiliate' | 'ads' | 'leadgen' | 'hybrid';

export type KnitSiteType = 'tool' | 'xinyuan' | 'b2b' | 'game';

export interface SiteAuthor {
  slug: string;
  name: string;
  role: string;
  location: string;
  yearsExperience: string;
  bio: string;
  expertise: string[];
  sameAs: string[];
  isReviewer: boolean;
}

export interface ChangelogEntry {
  date: string;
  version: string;
  summary: string;
  items: string[];
}

export const SITE = {
  slug: 'llctotalcost',
  name: 'LLCTotalCost',
  initials: 'LC',
  domain: 'llctotalcost.com',
  url: 'https://llctotalcost.com',
  email: 'filings@llctotalcost.com',
  archetype: 'calculator' as string,
  siteType: 'tool' as KnitSiteType,
  monetization: 'affiliate' as MonetizationModel,
  lang: 'en',
  productName: 'LLCTotalCost 51-Jurisdiction Configurator',
  tagline: 'US LLC Formation, Annual Fee & 5-Year Cost Calculator',
  description:
    'Compare 2026 US LLC formation fees, annual reports, franchise taxes, foreign qualification traps, and Non-Resident Form 5472 costs across all 50 states and DC.',
  priceUsd: 0,
  priceDisplay: 'Free',
  cookieName: 'llctotalcost_admin',
  primaryCtaHref: '/',
  primaryCtaLabel: '5-Yr Cost Calculator',
  blogBasePath: '/resources',
  blogLabel: 'Resources',
  layoutVariant: 'topbar-minimal' as 'topbar-minimal' | 'centered-editorial' | 'compact-utility' | 'dark-command',
  chrome: 'default' as 'default' | 'immersive' | 'dock' | 'rail' | 'editorial',
  googleFontsUrl:
    'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap',
  payhipProductMatch: '',
  indexNowKey: '9b46b9cc8725d5f0caa7a1c1ddcbad95',
  d1Id: '06edf552-3298-4b5b-ac96-f37e3fe3d876',
  d1Name: 'llctotalcost-db',
  accountId: 'YOUR_CLOUDFLARE_ACCOUNT_ID',
  year: 2026,
  foundedYear: 2026,
  lastUpdated: '2026-12-24',
  authors: [
    {
      slug: 'daniel-morales',
      name: 'Daniel Morales',
      role: 'State Filing & Entity Fee Researcher',
      location: 'Austin, TX',
      yearsExperience: '8+ years tracking state business registries',
      bio: 'Compiles and updates Secretary of State LLC fee schedules, biennial report cadences, foreign qualification surcharges, and county publication rules across all 50 US states and DC. Daniel is an independent business-operations researcher, not an attorney or licensed CPA.',
      expertise: [
        '50-state Secretary of State statutory fee schedules',
        'Foreign LLC qualification double-fee modeling',
        'Wyoming, Delaware, and New Mexico 5-year TCO analysis',
        'Registered agent & operating cost benchmarking',
      ],
      sameAs: [],
      isReviewer: false,
    },
    {
      slug: 'miriam-cho',
      name: 'Miriam Cho',
      role: 'Compliance & Statutory Schedule Reviewer',
      location: 'Chicago, IL',
      yearsExperience: '7+ years auditing public filing schedules',
      bio: 'Independently cross-checks LLCTotalCost formulas, 5-year cumulative trajectories, state franchise tax thresholds, and IRS Form 5472 penalty citations against primary state statutes and IRS publications prior to publication. Miriam reviews data accuracy only and does not provide legal or tax advice.',
      expertise: [
        'Deterministic calculator & 51-state table verification',
        'California FTB & Delaware franchise tax schedules',
        'Non-resident Form 5472 / IRC § 6038A documentation checks',
        'Browser-local privacy & zero-upload verification',
      ],
      sameAs: [],
      isReviewer: true,
    },
  ] as SiteAuthor[],
  aboutMetrics: [
    { label: 'Jurisdictions Modeled', value: '51 (50 US States + DC)', asOf: '2026-12' },
    { label: 'Core Statutory Engines', value: '4 Deterministic Calculators', asOf: '2026-12' },
    { label: 'Execution Model', value: '100% Browser-Local (Zero Upload)', asOf: '2026-12' },
    { label: 'Account or Signup', value: 'None Required', asOf: '2026-12' },
  ] as { label: string; value: string; asOf: string }[],
  dataHandling: {
    mode: 'browser-local' as 'browser-local' | 'server-ephemeral' | 'cloud-ai',
    oneLineSummary:
      'Every LLC fee calculation, state comparison, and PNG/CSV/Markdown export runs locally inside your browser. Inputs are never uploaded to our servers and never used to train AI models.',
    processing: 'Client-side inside your browser (TypeScript / Web APIs)',
    thirdParties: 'None for calculator inputs. Privacy-respecting aggregate page telemetry and explicit outbound /api/go partner clicks only.',
    retention: 'Zero server retention for calculator inputs. Optional theme preferences stay in localStorage until cleared.',
    encryption: 'HTTPS/TLS 1.3 in transit for static assets; calculator configurations stay on your device.',
    aiTraining: 'No. We never collect, store, or use your calculator configurations or exports to train AI models.',
    accountRequired: 'No signup, email address, EIN, SSN, or payment card required.',
    recommendation:
      'LLCTotalCost never asks for your legal entity name, EIN, SSN, ITIN, or banking details—never enter sensitive personal identifiers into any public cost estimator.',
    lastReviewed: '2026-12-24',
  },
  editorial: {
    aiDisclosure:
      'We may use AI editing tools to tighten copy structure and check readability. Every Secretary of State fee, annual/biennial cadence, statutory citation, and calculator output is verified by a named reviewer against primary state agency schedules before publication.',
    reviewCadence:
      'All 51 state/DC statutory fee schedules and IRS compliance references are audited quarterly and updated promptly when state legislatures enact fee changes (such as PA Act 122 or CA FTB rules).',
    responseTime: 'Within 2 business days',
    commercialFirewall:
      'Statutory fee calculations, 5-year rankings, and foreign-qualification warnings are strictly mathematical and never altered for partner placement. Partner links are routed through /api/go with rel="sponsored nofollow noopener" and disclosed clearly.',
    lastUpdated: '2026-12-24',
  },
  changelog: [
    {
      date: '2026-12-24',
      version: '1.0.0',
      summary: 'Initial 51-Jurisdiction US LLC 5-Year Cost Release',
      items: [
        'Launched Sidebar-Anchored LLC Cost Configurator covering all 50 US states + District of Columbia with 2026 Secretary of State statutory fees.',
        'Added Live Inline SVG 5-Year Cumulative Cost Trajectory comparing Selected State vs. Wyoming ($400 statutory), Delaware ($1,610 statutory), and New Mexico ($50 statutory).',
        'Released dedicated sub-tools for Wyoming vs. Delaware vs. New Mexico, Non-Resident LLC Cost, and IRS Form 5472 Compliance ($25,000 IRC § 6038A penalty modeling).',
        'Published 51-jurisdiction sortable/exportable fee matrix (/chart/), 51 state deep-dive pages (/state/[slug]/), and 4 statutory research guides (/resources/).',
      ],
    },
  ] as ChangelogEntry[],
  bannedCrossSiteTerms: [
    'Lorem ipsum',
    'Wedding Seating',
    'Contractor Estimate',
    'Placeholder Brand',
  ],
  guideTheme: {
    bg: '#F4F7FA',
    cardBg: '#FFFFFF',
    border: '#D5E0EC',
    ink: '#0F2942',
    muted: '#4B6075',
    accent: '#0F2942',
    accentSoft: '#EAF0F6',
    serif: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    ctaPitch:
      'Model your exact 5-year US LLC formation, annual report, registered agent, and Form 5472 budget locally in your browser.',
    navLinks: [
      ['5-Yr Cost', '/'],
      ['50-State Fees', '/chart/'],
      ['WY vs DE vs NM', '/wyoming-vs-delaware-vs-new-mexico/'],
      ['Resources', '/resources/'],
    ] as [string, string][],
  },
  feedbackChips: [
    'Report a 2026 state fee change',
    'Add a non-resident tax scenario',
    'Export or chart formatting issue',
    'Foreign qualification question',
  ] as string[],
  brandKit: {
    siteId: 'llctotalcost',
    recommendedBlogs: 'Telegraph (DR 89) + Substack (DR 93) + Indie founder roundups',
    recommendedSocial: 'Official MCP Registry + Raindrop + 1,519 Knit Backlink Library',
    tags: 'llc-cost, wyoming-llc, delaware-llc, form-5472, non-resident-llc, startup-compliance',
  },
  radarProfile: {
    subreddits: ['smallbusiness', 'Entrepreneur', 'sweatystartup'],
    seedKeywords: ['wyoming vs delaware llc 5 year cost', 'non resident llc form 5472 cost', 'california 800 llc franchise tax'],
    photoFallbackQuery: 'corporate registry desk documents',
  },
  defaultAffiliates: [
    {
      slug: 'doola-formation',
      name: 'doola LLC Formation & Compliance',
      desc: 'Turnkey US LLC formation, EIN without SSN, Registered Agent, and IRS Form 5472 / 1120 compliance built for global and US founders.',
      badge: 'Top Non-Res Pick',
      bestFor: 'Non-US & Remote Founders',
      priceHint: 'From $297/yr + state fee',
      ctaLabel: 'Compare doola Formation →',
      url: 'https://www.linkhaitao.com/index.php?mod=lhdeal&track=80e7UPEkvSiSuE3cL_bDOwB8CSALaapzA1MTiD0V4icmCRsT1MeLVwE86lY6slEKhUHm_baP0OnHzTowJ3PpvSDMmcRxDoyrQbKLlYhQ_c_c&new=https%3A%2F%2Fwww.doola.com%2Fformation%2F&tag=llctotalcost',
      enabled: true,
    },
    {
      slug: 'doola-pricing',
      name: 'doola Total Compliance Plans',
      desc: 'Side-by-side plan breakdown for Starter vs. Total Compliance (bookkeeping + CPA Form 5472 / 1120 filing).',
      badge: 'Full Compliance',
      bestFor: 'Hands-Off CPA + 5472',
      priceHint: 'Bundled annual plans',
      ctaLabel: 'View doola Plans →',
      url: 'https://www.linkhaitao.com/index.php?mod=lhdeal&track=4876nnYCVU6Dx4YFIfbXy_bnp1h7TUGXPYsxnv7RJKryn9gpNX8tPSLp6C_aa5cmPzLg3K2xhxEG4sPQ4v5uR3spmPXda_aG_b2A0nvSDA_c_c&new=https%3A%2F%2Fwww.doola.com',
      enabled: true,
    },
    {
      slug: 'uslegalforms-llc',
      name: 'US Legal Forms LLC Packages',
      desc: 'State-specific LLC Operating Agreements, member resolutions, and DIY statutory filing templates across all 50 states.',
      badge: 'DIY Templates',
      bestFor: 'DIY US Residents',
      priceHint: 'Low-cost subscription',
      ctaLabel: 'Browse LLC Forms →',
      url: 'https://uslegalforms.sjv.io/c/3637076/1308528/15965',
      enabled: true,
    },
    {
      slug: 'namecheap-llc-domains',
      name: 'Namecheap Business Domain & Email',
      desc: 'Register your LLC domain (.com) and matching professional business email required by US fintech banks and Stripe.',
      badge: 'Bank-Ready Email',
      bestFor: 'Custom LLC Domain',
      priceHint: '~$15/yr domain + email',
      ctaLabel: 'Check LLC Domains →',
      url: 'https://namecheap.pxf.io/c/3637076/386170/5618',
      enabled: true,
    },
    {
      slug: 'airslate-operating-agreements',
      name: 'airSlate SignNow & Operating Agreements',
      desc: 'Collect legally binding e-signatures on multi-member Operating Agreements, banking resolutions, and contractor W-9/W-8BENs.',
      badge: 'e-Signature',
      bestFor: 'Multi-Member LLC Docs',
      priceHint: 'Starts ~$8/mo',
      ctaLabel: 'Explore airSlate →',
      url: 'https://airslate.sjv.io/c/3637076/1762482/20678',
      enabled: true,
    },
    {
      slug: 'xendoo-llc-bookkeeping',
      name: 'Xendoo Small-Business Bookkeeping',
      desc: 'Editorial benchmark for dedicated monthly cloud bookkeeping and US business tax preparation for growing LLCs.',
      badge: 'Bookkeeping Benchmark',
      bestFor: 'Monthly P&L + Tax',
      priceHint: 'Monthly bookkeeping tiers',
      ctaLabel: 'Check Xendoo Pricing →',
      url: 'https://www.xendoo.com/pricing/',
      enabled: true,
    },
  ],
  defaultBacklinks: [
    { id: 'gravatar', name: 'Gravatar (DR 95)', url: 'https://gravatar.com/', dr: 95, note: 'Pure domain-email OTP profile link (?r=b1)' },
    { id: 'saashub', name: 'SaaSHub (DR 76)', url: 'https://www.saashub.com/submit', dr: 76, note: 'Submit via Free + 3 competitors (leave honeypot blank)' },
    { id: 'producthunt', name: 'Product Hunt (DR 91)', url: 'https://www.producthunt.com/posts/new', dr: 91, note: '1 isolated per-site Maker account via SITE_EMAIL inside <slug> Profile' },
    { id: 'alternativeto', name: 'AlternativeTo (DR 79)', url: 'https://alternativeto.net/', dr: 79, note: 'List as lightweight browser alternative' },
    { id: 'uneed', name: 'Uneed.best (DR 68)', url: 'https://www.uneed.best/', dr: 68, note: 'Free directory launch submission (async backlog)' },
  ],
} as const;
