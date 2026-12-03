export const demoItems = [
  {
    id: 'demo-prompt-1', type: 'prompts', title: 'Deep research brief', category: 'Research',
    description: 'A structured prompt for turning a broad topic into a sourced research report.',
    tags: ['research', 'analysis', 'writing'], updatedAt: '2026-11-26T10:00:00.000Z',
    content: 'Act as a rigorous research analyst. Research the topic: [TOPIC]. Start by defining the scope, then identify the most important questions, compare credible sources, separate verified facts from interpretation, and finish with an executive summary, key findings, limitations and source links. Do not invent citations. Flag anything that cannot be verified.'
  },
  {
    id: 'demo-prompt-2', type: 'prompts', title: 'Landing page teardown', category: 'Web design',
    description: 'Review a website for clarity, hierarchy, conversion friction and visual consistency.',
    tags: ['website', 'UX', 'conversion'], updatedAt: '2026-11-23T10:00:00.000Z',
    content: 'Review this landing page as a senior product designer and conversion strategist. Evaluate the first-screen message, information hierarchy, trust signals, CTA placement, accessibility, mobile layout and friction. Give findings ranked by impact, explain why each matters, and propose specific copy or layout fixes.'
  },
  {
    id: 'demo-skill-1', type: 'skills', title: 'Website QA checklist', category: 'Development',
    description: 'A reusable workflow for checking responsive layouts, forms, navigation and accessibility.',
    tags: ['QA', 'frontend', 'checklist'], updatedAt: '2026-11-21T10:00:00.000Z',
    content: '# Website QA checklist\n\n1. Check mobile, tablet and desktop breakpoints.\n2. Test every navigation item and call to action.\n3. Validate forms, success states and error states.\n4. Check keyboard navigation and visible focus.\n5. Inspect console and network errors.\n6. Verify headings, labels, contrast and image alt text.\n7. Capture screenshots of defects and list reproduction steps.'
  },
  {
    id: 'demo-style-1', type: 'styles', title: 'Kinetic editorial', category: 'Motion graphics',
    description: 'Oversized typography, confident transitions and restrained accent colour for punchy explainers.',
    tags: ['kinetic type', 'editorial', 'shorts'], updatedAt: '2026-11-18T10:00:00.000Z',
    content: 'Build a kinetic editorial motion-graphics sequence. Use a near-black or warm off-white canvas, oversized condensed sans-serif headlines, one contrasting serif accent word, fast but legible word-by-word reveals, precise wipes, subtle grain and a single accent colour. Use deliberate negative space and strong typographic hierarchy. Every transition should clarify the idea rather than decorate it.'
  },
  {
    id: 'demo-style-2', type: 'styles', title: 'Clay diorama', category: '3D',
    description: 'A miniature 3D world with soft studio lighting, tactile materials and a slow orbiting camera.',
    tags: ['3D', 'clay', 'diorama'], updatedAt: '2026-11-16T10:00:00.000Z',
    content: 'Create a charming miniature clay diorama on a circular display base. Use rounded hand-shaped geometry, subtle fingerprints, soft warm studio lighting, ambient occlusion, a gentle orthographic camera orbit and shallow depth of field. Keep the palette cohesive and use small supporting objects to explain the topic. Avoid photorealism; the result should feel tactile and crafted.'
  },
  {
    id: 'demo-project-1', type: 'projects', title: 'Personal AI workspace', category: 'Personal tools',
    description: 'A home for saved prompts, reusable skills, style references and small experiments.',
    tags: ['workspace', 'productivity'], updatedAt: '2026-11-12T10:00:00.000Z',
    content: 'Project notes, links, milestones and useful files can live here.'
  }
];

export const typeMeta = {
  prompts: { label: 'Prompts', singular: 'Prompt', icon: 'sparkles', tint: 'violet' },
  skills: { label: 'Skills', singular: 'Skill', icon: 'brain', tint: 'blue' },
  styles: { label: 'Styles', singular: 'Style', icon: 'palette', tint: 'orange' },
  projects: { label: 'Projects', singular: 'Project', icon: 'layers', tint: 'green' },
  files: { label: 'Files', singular: 'File', icon: 'file', tint: 'slate' }
};

export const navItems = [
  { id: 'dashboard', label: 'Overview', icon: 'grid', group: 'WORKSPACE' },
  { id: 'prompts', label: 'Prompt library', icon: 'sparkles', group: 'LIBRARY' },
  { id: 'skills', label: 'Skill library', icon: 'brain', group: 'LIBRARY' },
  { id: 'styles', label: 'Style library', icon: 'palette', group: 'LIBRARY' },
  { id: 'clone', label: 'Clone studio', icon: 'scan', group: 'CREATE' },
  { id: 'projects', label: 'Projects', icon: 'layers', group: 'CREATE' },
  { id: 'files', label: 'All files', icon: 'folder', group: 'MANAGE' }
];
