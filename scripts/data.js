/**
 * ============================================================================
 * DKV PORTFOLIO DATA — [CUSTOMIZE]
 * ============================================================================
 * Profile details, blog-style case studies, Bento mood swatches, and skills
 * are managed centrally here. You can also customize everything via `/admin`.
 * ============================================================================
 */

export const STUDIO_CONFIG = {
  // Public pages never show editor controls; editing lives on `/admin`.
  showStudioButton: false,
};

export const PORTFOLIO_PROFILE = {
  brandMark: 'KC',
  name: 'Kevin Cahya Aryaputra',
  role: 'Visual Communication Design (DKV)',
  location: 'Depok, Indonesia',
  birthDate: '2005-07-29', // YYYY-MM-DD — powers the live age counter
  availability: 'Open for creative projects & collabs',
  heroHeadlinePrefix: 'Crafting',
  heroHeadlineHighlight: 'playful',
  heroHeadlineSuffix: ', bold & expressive visuals.',
  heroDescription:
    "Hi, I'm Kevin. A Visual Communication Design (DKV) student at Unindra, class of 2023. I spend most of my time crafting visuals across graphic design, photography, video editing, and motion graphics. Feel free to scroll down and explore my selected works.",
  aboutBio:
    "I'm Kevin Cahya Aryaputra, a Visual Communication Design student at Universitas Indraprasta PGRI (Unindra), class of 2023, based in Depok. I love blending graphic design, photography, video editing, and motion graphics into visual stories that feel energetic, tactile, and memorable.",
  email: 'hello@kevincahya.id',
  whatsappNumber: '6281234567890',
  portrait: {
    src: './assets/profile/designer-portrait.svg', // [CUSTOMIZE] 3:4 Ratio (900x1200 px)
    alt: 'Portrait of Kevin Cahya Aryaputra — 3:4 Ratio',
  },
  stats: [
    { number: '2023', label: 'Unindra DKV Batch' },
    { number: '4', label: 'Core Disciplines' },
  ],
  socials: [
    { label: 'Instagram', url: 'https://instagram.com/' },
    { label: 'Behance', url: 'https://behance.net/' },
    { label: 'YouTube', url: 'https://youtube.com/' },
    { label: 'LinkedIn', url: 'https://linkedin.com/' },
  ],
};

/**
 * [CUSTOMIZE] Works & Blog Case Studies
 * - `featured: true` -> appears in the Homepage Highlight Carousel (`index.html`)
 * - All works (`true` & `false`) -> appear in the All Works Archive (`works.html`)
 */
export const FEATURED_PROJECTS = [
  {
    id: 'kopi-riso',
    featured: true,
    title: 'Kopi Riso Nusantara',
    category: 'Graphic Design & Packaging',
    year: '2026',
    client: 'Riso Roastery',
    role: 'Lead Graphic Designer & Packaging Illustrator',
    tools: ['Illustrator', 'Photoshop', 'Risograph Print'],
    cover: './assets/projects/project-01-cover.svg',
    summary:
      'A specialty coffee visual identity and packaging system inspired by two-tone risograph print textures and bold local pop-folk forms.',
    blocks: [
      {
        type: 'heading',
        content: 'Background & Visual Challenge',
      },
      {
        type: 'text',
        content:
          'Kopi Riso wanted to step away from rigid monochrome coffee branding. They needed a packaging system that pops immediately on specialty shelves while celebrating the warmth of independent print culture.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-01.svg',
        caption: 'Typography grid exploration, risograph ink palette, and roast-profile color coding.',
      },
      {
        type: 'quote',
        content:
          'Instead of hiding print imperfections, we celebrated overprint grain and misaligned ink layers as the signature visual language.',
      },
      {
        type: 'heading',
        content: 'Packaging System & Rollout',
      },
      {
        type: 'text',
        content:
          'Each roast origin received a distinct geometric badge and color pairing, helping baristas and customers spot fruity, nutty, or floral profiles at a single glance.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-02.svg',
        caption: '250g pouch mockup and detachable flavor profile cards.',
      },
    ],
  },
  {
    id: 'festival-aksara',
    featured: true,
    title: 'Aksara Festival 2026',
    category: 'Graphic Design & Editorial',
    year: '2026',
    client: 'Typography Collective',
    role: 'Art Director & Editorial Designer',
    tools: ['InDesign', 'Illustrator', 'Figma'],
    cover: './assets/projects/project-02-cover.svg',
    summary:
      'Visual identity system for an annual typography exhibition spanning street posters, curatorial catalogs, and exhibition wayfinding.',
    blocks: [
      {
        type: 'heading',
        content: 'Concept: "Letters in Motion"',
      },
      {
        type: 'text',
        content:
          'Aksara Festival brings together type designers, muralists, and zine publishers. The identity was built on an elastic modular grid so letterforms can stretch and adapt seamlessly across vertical banners, entry passes, and stage loops.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-02.svg',
        caption: 'Curatorial catalog spread layout and venue wayfinding system.',
      },
      {
        type: 'text',
        content:
          'For outdoor spaces, electric cobalt and acid lime were paired to guarantee high-contrast legibility from 15 meters away.',
      },
    ],
  },
  {
    id: 'kinetic-labs',
    featured: true,
    title: 'Kinetic Labs Showreel',
    category: 'Motion Graphics & Video',
    year: '2025',
    client: 'Kinetic Creative Studio',
    role: 'Motion Designer & Video Editor',
    tools: ['After Effects', 'Premiere Pro', 'Blender'],
    cover: './assets/projects/project-03-cover.svg',
    summary:
      'A high-energy motion identity refresh featuring modular 3D shapes, kinetic typography transitions, and rhythmic sound-synced cuts.',
    blocks: [
      {
        type: 'heading',
        content: 'An Identity That Never Sits Still',
      },
      {
        type: 'text',
        content:
          'A motion studio deserves more than a static mark. We created a kit of modular 3D primitives—spheres, capsules, and prisms—animated to bounce on beat for showreel bumpers, social reels, and title cards.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-01.svg',
        caption: 'Modular 3D icon kit and spring timing curve principles.',
      },
      {
        type: 'quote',
        content:
          'Every transition was timed directly to percussion stems so the visuals feel physical and musical.',
      },
    ],
  },
  {
    id: 'nusa-botanika',
    featured: true,
    title: 'Nusa Botanika Campaign',
    category: 'Photography & Art Direction',
    year: '2025',
    client: 'Nusa Botanika Lab',
    role: 'Photographer & Retoucher',
    tools: ['Lightroom', 'Photoshop', 'Illustrator'],
    cover: './assets/projects/project-04-cover.svg',
    summary:
      'Editorial product photography and botanical visual direction highlighting natural tropical ingredients with crisp studio lighting.',
    blocks: [
      {
        type: 'heading',
        content: 'Natural Ingredients in Sharp Focus',
      },
      {
        type: 'text',
        content:
          'Nusa Botanika wanted their skincare line photographed alongside raw tropical botanicals without looking overly rustic. Using hard sunlit shadows and tactile paper backdrops kept the mood fresh and contemporary.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-02.svg',
        caption: 'Studio lighting setup and color-graded product still-life frames.',
      },
    ],
  },
  {
    id: 'suara-kota',
    featured: true,
    title: 'Suara Kota Docuseries',
    category: 'Video Editing & Motion',
    year: '2025',
    client: 'Urban Culture Platform',
    role: 'Video Editor & Title Motion Designer',
    tools: ['Premiere Pro', 'After Effects', 'DaVinci Resolve'],
    cover: './assets/projects/project-05-cover.svg',
    summary:
      'Short-form documentary editing and animated lower-thirds capturing street sounds and everyday stories across five Indonesian cities.',
    blocks: [
      {
        type: 'heading',
        content: 'Editing Rhythm Like a Digital Zine',
      },
      {
        type: 'text',
        content:
          'Suara Kota records the textures of traditional markets, commuter stations, and neighborhood parks. The edit pairs rapid J-cut sound bridges with playful paper-cut motion titles.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-01.svg',
        caption: 'Animated title card templates and DaVinci color grading lookbook.',
      },
    ],
  },
  {
    id: 'zine-kota-depok',
    featured: false,
    title: 'Street Type Zine #04',
    category: 'Graphic Design & Editorial',
    year: '2025',
    client: 'Independent Publication',
    role: 'Photographer, Editor & Layout Designer',
    tools: ['InDesign', 'Lightroom', 'Photoshop'],
    cover: './assets/projects/project-06-cover.svg',
    summary:
      'A limited-run photography and street typography zine documenting hand-painted banners and storefront signs.',
    blocks: [
      {
        type: 'heading',
        content: 'Archiving Hand-Lettered Street Signs',
      },
      {
        type: 'text',
        content:
          'This issue gathers over 40 photographs of hand-painted food stall banners, repair shop signs, and vintage decals captured on weekend photo walks.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-02.svg',
        caption: 'Two-color spread layout featuring bold fluorescent ink accents.',
      },
    ],
  },
  {
    id: 'pasar-seni-aftermovie',
    featured: false,
    title: 'Campus Art Fair Aftermovie',
    category: 'Video Editing & Motion',
    year: '2024',
    client: 'DKV Student Showcase',
    role: 'Videographer, Editor & Colorist',
    tools: ['Premiere Pro', 'After Effects', 'DaVinci Resolve'],
    cover: './assets/projects/project-07-cover.svg',
    summary:
      'Fast-paced event aftermovie combining handheld B-roll, match-cut transitions, and custom animated frame overlays.',
    blocks: [
      {
        type: 'heading',
        content: 'Capturing Weekend Exhibition Energy',
      },
      {
        type: 'text',
        content:
          'Filmed over two days with a lightweight mirrorless setup, the edit weaves exhibitor interviews, live screen-printing demos, and crowd reactions into a 90-second recap.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-01.svg',
        caption: 'Frame overlay graphics and timeline pacing breakdown.',
      },
    ],
  },
];

/**
 * [CUSTOMIZE] Expanded 12-Color Mood Palette (click any swatch to apply & copy HEX)
 */
export const BENTO_SWATCHES = [
  { name: 'Vermilion Pop', color: '#ff5a36' },
  { name: 'Electric Cobalt', color: '#2a4dff' },
  { name: 'Bubblegum Ink', color: '#ff6b9d' },
  { name: 'Botanical Mint', color: '#0f9d58' },
  { name: 'Cyber Violet', color: '#7c3aed' },
  { name: 'Solar Tangerine', color: '#f97316' },
  { name: 'Crimson Punch', color: '#e11d48' },
  { name: 'Oceanic Teal', color: '#0d9488' },
  { name: 'Indigo Spark', color: '#4f46e5' },
  { name: 'Magenta Rush', color: '#d946ef' },
  { name: 'Cyan Flash', color: '#0284c7' },
  { name: 'Emerald Pop', color: '#10b981' },
];

export const CORE_SKILLS = [
  'Motion Graphics',
  'Graphic Design',
  'Photography',
  'Video Editing',
  'Brand Identity',
  'Color Grading',
  'Visual Storytelling',
  'Kinetic Typography',
];
