import type { Storefront } from './schema'

// Static example storefront strictly for the desktop non-interactive preview card on Screen 1.
// Never used as AI fallback.
export const EXAMPLE_STOREFRONT: Storefront = {
  inputQuality: 'ok',
  clarifyingQuestion: null,
  displayName: 'Ankita Nair',
  tagline: 'UPSC prep, simplified',
  bio: 'Maine 2 attempts mein Prelims clear kiya. Ab wahi planners aur notes aapke liye — simple, honest, aur exam-focused.',
  niche: 'Education',
  products: [
    {
      id: 'ex-1',
      title: '90-Day Prelims Planner',
      format: 'pdf_guide',
      formatLabel: 'PDF',
      priceINR: 199,
      priceRationale: 'Affordable entry tracker for daily study consistency.',
      description:
        'Daily targets, revision slots aur weekly mock tracker — print karo ya tablet pe use karo.',
      ctaLabel: 'Buy now',
    },
    {
      id: 'ex-2',
      title: 'Notion Revision Dashboard',
      format: 'template',
      formatLabel: 'Notion template',
      priceINR: 349,
      priceRationale: 'Mid-tier productivity system covering full syllabus and PYQs.',
      description:
        'Syllabus tracker, PYQ log aur spaced-revision reminders — ek hi jagah. Duplicate karke shuru karo.',
      ctaLabel: 'Get template',
    },
    {
      id: 'ex-3',
      title: 'Answer-Writing Masterclass',
      format: 'video_course',
      formatLabel: 'Video course',
      priceINR: 999,
      priceRationale: 'Structured video lessons for Mains answer presentation.',
      description:
        '6 lessons on structure, intro-body-conclusion aur time management. Lifetime access.',
      ctaLabel: 'Enroll now',
    },
    {
      id: 'ex-4',
      title: 'Strategy Call with Ankita',
      format: 'one_on_one_call',
      formatLabel: '1:1 call · 30 min',
      priceINR: 499,
      priceRationale: 'Focused 30-minute personal roadmap session.',
      description:
        'Apna current plan share karo — milke next 3 months ka realistic roadmap banayenge.',
      ctaLabel: 'Book a slot',
    },
  ],
}
