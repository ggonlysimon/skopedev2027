/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const DISCORD_URL = 'https://discord.gg/HhJAPa8nFK';
export const PORTFOLIO_URL = 'https://mohammadibrahim.ai.studio';

export const BANK_TRANSFER = {
  iban: 'PK67UNIL0109000251847861',
  swift: '',
  channelsNote: 'Send via online banking, transfer provider (Wise / Remitly), or international wire transfer.',
  refundWindowDays: 3,
} as const;

export const PAYMENT_METHODS = [
  'Online Bank Transfer',
  'International Wire Transfer',
  'Transfer Provider (Wise / Remitly)',
  'Other Bank Transfer',
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface ServiceItem {
  id: 'websites' | '3d-websites' | 'ai-agents' | 'discord-bots' | 'discord-servers';
  num: string;
  title: string;
  short: string;
  description: string;
  iconPath: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'websites',
    num: '01',
    title: 'Websites',
    short: 'Websites',
    description: 'Phone-friendly sites, from a single page up to 8 pages.',
    iconPath: 'M2 4a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V4zm2 3v9h12V7H4z',
  },
  {
    id: '3d-websites',
    num: '02',
    title: '3D websites',
    short: '3D Websites',
    description: 'Animated headers, moving 3D models and scroll effects.',
    iconPath: 'M10 1.5l7.5 4.25v8.5L10 18.5l-7.5-4.25v-8.5L10 1.5zm0 2.3L4.9 6.7 10 9.6l5.1-2.9L10 3.8zm-6 4.7v4.6l5 2.83v-4.6L4 8.5zm12 0l-5 2.83v4.6l5-2.83V8.5z',
  },
  {
    id: 'ai-agents',
    num: '03',
    title: 'AI agents and chatbots',
    short: 'AI Agents',
    description: 'Assistants that answer customer questions and handle simple tasks.',
    iconPath: 'M10 2a8 8 0 100 16 8 8 0 000-16zm0 3a2.5 2.5 0 110 5 2.5 2.5 0 010-5zm0 10.6a6 6 0 01-4.6-2.15c.95-1.45 2.65-2.25 4.6-2.25s3.65.8 4.6 2.25A6 6 0 0110 15.6z',
  },
  {
    id: 'discord-bots',
    num: '04',
    title: 'Discord bots',
    short: 'Discord Bots',
    description: 'Custom commands, welcome messages, tickets and moderation.',
    iconPath: 'M5 4h10a2 2 0 012 2v6a2 2 0 01-2 2h-4l-4 3v-3H5a2 2 0 01-2-2V6a2 2 0 012-2zm2.5 4a1 1 0 100 2 1 1 0 000-2zm5 0a1 1 0 100 2 1 1 0 000-2z',
  },
  {
    id: 'discord-servers',
    num: '05',
    title: 'Discord servers',
    short: 'Discord Servers',
    description: 'Channels, roles, rules and bots, all set up for you.',
    iconPath: 'M3 4h14v3H3V4zm0 4.5h14v3H3v-3zm0 4.5h14v3H3v-3z',
  },
];

export interface PricingPlan {
  id: 'basic' | 'advanced' | 'pro' | 'premium' | 'supreme';
  name: string;
  price: string;
  numericPrice: number;
  summary: string;
  includesLine: string;
  deliveryNote: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'basic',
    name: 'Basic',
    price: '$9.98',
    numericPrice: 9.98,
    summary: 'Starting point for a clean, focused single build.',
    includesLine: 'Base scope for your selected service',
    deliveryNote: 'Fastest turnaround',
  },
  {
    id: 'advanced',
    name: 'Advanced',
    price: '$19.98',
    numericPrice: 19.98,
    summary: 'Expanded structure and extra polish over Basic.',
    includesLine: 'Everything in Basic, plus added depth',
    deliveryNote: 'Short turnaround',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$30',
    numericPrice: 30,
    summary: 'Balanced tier for growing brands and active communities.',
    includesLine: 'Everything in Advanced, plus wider scope',
    deliveryNote: 'Standard turnaround',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '$40.98',
    numericPrice: 40.98,
    summary: 'Multi-part build with room for richer detail.',
    includesLine: 'Everything in Pro, plus fuller setup',
    deliveryNote: 'Extended build window',
  },
  {
    id: 'supreme',
    name: 'Supreme',
    price: '$98',
    numericPrice: 98,
    summary: 'Largest standard one-time scope across every service.',
    includesLine: 'Everything in Premium, complete standard build',
    deliveryNote: 'Full 1–8 day window',
  },
];

export interface ProcessStep {
  num: string;
  title: string;
  detail: string;
  checklist: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    num: '01',
    title: 'Tell us what you need and pick a plan.',
    detail: 'Share your service, goal, and chosen USD tier on Discord so we can confirm scope before anything starts.',
    checklist: 'Confirm service, tier, and whether a custom quote is needed.',
  },
  {
    num: '02',
    title: 'Pay in full by bank transfer in USD.',
    detail: 'Studio fees are one-time in USD. Separate costs like domains, paid hosting, and AI usage fees are never bundled invisibly.',
    checklist: 'Complete bank transfer in USD once scope is agreed.',
  },
  {
    num: '03',
    title: 'Send us your text, photos and logins.',
    detail: 'Gather your copy, logos, product or portfolio images, and any required account access so building moves smoothly.',
    checklist: 'Provide brand name, text, photos, and needed access.',
  },
  {
    num: '04',
    title: 'We build it, usually in 1 to 8 days depending on the plan.',
    detail: 'We assemble your website, 3D experience, AI agent, Discord bot, or full server setup cleanly and test on mobile.',
    checklist: 'Typical delivery window: 1 to 8 days depending on plan.',
  },
  {
    num: '05',
    title: 'You review it and we make the revisions in your plan.',
    detail: 'Walk through the finished result carefully, send feedback, and we complete the revisions included in your selected plan.',
    checklist: 'Review everything carefully and request your plan revisions.',
  },
];

export interface TemplateNiche {
  id: 'boutiques' | 'restaurants' | 'salons' | 'academies' | 'clinics' | 'student-portfolios';
  title: string;
  subtitle: string;
  previewUrl: string;
}

export const TEMPLATE_NICHES: TemplateNiche[] = [
  {
    id: 'boutiques',
    title: 'Clothing boutique',
    subtitle: 'A fashion shop with product cards.',
    previewUrl: 'https://skope-templates.vercel.app/01-clothing-boutique/',
  },
  {
    id: 'restaurants',
    title: 'Restaurant and cafe',
    subtitle: 'A full-screen photo and a menu.',
    previewUrl: 'https://skope-templates.vercel.app/02-restaurant-cafe/',
  },
  {
    id: 'salons',
    title: 'Beauty salon',
    subtitle: 'Arch-shaped photos and a price list.',
    previewUrl: 'https://skope-templates.vercel.app/03-beauty-salon/',
  },
  {
    id: 'academies',
    title: 'Tutoring and courses',
    subtitle: 'Online classes and fees.',
    previewUrl: 'https://skope-templates.vercel.app/04-tutoring/',
  },
  {
    id: 'clinics',
    title: 'Medical clinic',
    subtitle: 'Services and appointments.',
    previewUrl: 'https://skope-templates.vercel.app/05-medical-clinic/',
  },
  {
    id: 'student-portfolios',
    title: 'Personal portfolio',
    subtitle: 'A dark portfolio and CV for freelancers.',
    previewUrl: 'https://skope-templates.vercel.app/06-personal-portfolio/',
  },
];
