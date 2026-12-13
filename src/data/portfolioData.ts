export type ProjectCategory =
  | 'all'
  | 'fullstack'
  | 'web'
  | 'ecommerce'
  | 'ai-ml'
  | 'cybersecurity'
  | 'python-django'
  | 'academic';

export interface CategoryMeta {
  id: ProjectCategory;
  label: string;
}

export const PROJECT_CATEGORY_TABS: CategoryMeta[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'fullstack', label: 'Full-Stack Development' },
  { id: 'web', label: 'Web Development' },
  { id: 'ecommerce', label: 'E-Commerce' },
  { id: 'ai-ml', label: 'AI / Machine Learning' },
  { id: 'cybersecurity', label: 'Cybersecurity' },
  { id: 'python-django', label: 'Python / Django' },
  { id: 'academic', label: 'Academic / Management Systems' },
];

export const REQUIRED_REPOSITORIES: string[] = [
  'my-portfolio',
  'clothing-ecommerce-website',
  'python-mastery-15',
  'click-craft-studio',
  'studio',
  'Clothing-Web',
  'FACETRACK-AI',
  'SecureScope',
  'EduSphere-Management-System',
  'student-management-system',
  'Dreamer-AI',
  'truthlens-ai',
  'Modern-Scientific-Calculator',
  'royal-plumbing-services',
  'kc-plumbing-works',
  'PYCONNECT',
  'triyo-menswear',
];

/**
 * Immutable Major Projects priority table keyed by canonical project IDs
 * and normalized repository slugs (not fragile display titles).
 */
export const MAJOR_PROJECT_ORDER: readonly {
  readonly id: string;
  readonly repoSlug: string;
}[] = [
  { id: 'student-management', repoSlug: 'student-management-system' },
  { id: 'edusphere-management-system', repoSlug: 'EduSphere-Management-System' },
  { id: 'triyo-menswear', repoSlug: 'triyo-menswear' },
  { id: 'facetrack-ai', repoSlug: 'FACETRACK-AI' },
  { id: 'securescope', repoSlug: 'SecureScope' },
] as const;

const MAJOR_ID_RANK = new Map<string, number>();
const MAJOR_SLUG_RANK = new Map<string, number>();

MAJOR_PROJECT_ORDER.forEach((entry, idx) => {
  MAJOR_ID_RANK.set(entry.id.toLowerCase(), idx);
  MAJOR_ID_RANK.set(`gh-${entry.repoSlug.toLowerCase()}`, idx);
  MAJOR_SLUG_RANK.set(entry.repoSlug.toLowerCase(), idx);
});


export interface ProjectItem {
  id: string;
  repoSlug?: string;
  title: string;
  kicker: string;
  category: Exclude<ProjectCategory, 'all'>;
  categories?: Exclude<ProjectCategory, 'all'>[];
  categoryLabel: string;
  statusLabel?: string;
  featured?: boolean;
  visibility?: 'public' | 'private' | 'portfolio';
  discoverySource?: 'github-api' | 'verified-portfolio';
  updatedAt?: string;
  shortDescription: string;
  overview: string;
  problemAddressed?: string;
  mainFeatures: string[];
  howItWorks?: string;
  implementation?: string;
  technologies: string[];
  cardImage?: string;
  cardImageAlt?: string;
  modalImage?: string;
  modalImageAlt?: string;
  modalCaption?: string;
  isBrandArtwork?: boolean;
  githubUrl?: string;
  githubPrivateNote?: string;
  liveUrl?: string;
}

export interface DiscoverySummary {
  owner: string;
  hasGithubToken: boolean;
  requiredTotal: number;
  totalDiscovered: number;
  publicDiscovered: number;
  privateDiscovered: number;
  displayedPublicly: number;
  pendingApproval: number;
  missingOrInaccessibleCount: number;
  discoveredSlugs: string[];
  missingSlugs: string[];
  lastSyncedAt: string;
}

export interface EducationItem {
  qualification: string;
  boardOrUniversity: string;
  institute: string;
  year: string;
  resultOrStatus: string;
  isPursuing?: boolean;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  year: string;
  duration: string;
  highlights: string[];
}

export type TechIconKey =
  | 'java'
  | 'python'
  | 'javascript'
  | 'typescript'
  | 'html5'
  | 'css3'
  | 'react'
  | 'vite'
  | 'tailwind'
  | 'nodejs'
  | 'express'
  | 'flask'
  | 'django'
  | 'fastapi'
  | 'mongodb'
  | 'mysql'
  | 'postgresql'
  | 'sqlite'
  | 'supabase'
  | 'git'
  | 'github'
  | 'netlify'
  | 'ffmpeg'
  | 'pyodide'
  | 'nlp'
  | 'llm'
  | 'speech'
  | 'ai-app';

export interface SkillTechItem {
  name: string;
  icon: TechIconKey;
  filterKey?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  subtitle: string;
  items: SkillTechItem[];
}

export interface CertificationItem {
  title: string;
  issuer: string;
  date: string;
  focus: string;
}

export const PROFILE = {
  brandWordmark: 'Amresh.',
  greeting: "Hello, I'm",
  fullName: 'Amresh Chaurasiya',
  legalFullName: 'Amresh Vishambhar Chaurasiya',
  location: 'Maharashtra, India',
  university: 'Vedanta College, Mumbai University',
  duration: '2024–2027',
  typingRoles: [
    'Software Developer',
    'Full-Stack Developer',
    'MERN Stack Developer',
    'AI & Cybersecurity Enthusiast',
  ],
  heroBio:
    "I'm Amresh Chaurasiya, an IT student and developer passionate about building modern web applications, intelligent systems and meaningful digital products.",
  aboutGoal:
    'My goal is to become a Full Stack Developer and work in a reputed IT company where I can improve my skills and contribute to real-world software projects.',
  course: 'B.Sc. Information Technology',
  year: 'Third Year (TY)',
  college: 'Vedanta College',
  email: 'amreshchaurasiya300@gmail.com',
  phone: '+91 8446813359',
  heroImage: '/assets/profile1.png',
  aboutImage: '/assets/profile.jpeg',
  resumeUrl: '/assets/resume.pdf',
  footerSummary: 'B.Sc. Information Technology Student · Full-Stack & MERN Developer',
  copyright: '© 2026 Amresh Chaurasiya. All Rights Reserved.',
  socials: {
    github: 'https://github.com/amreshchaurasiyatechedu',
    linkedin: 'https://www.linkedin.com/in/amresh-chaurasiya',
    instagram: 'https://www.instagram.com/amresh_chaurasiya_1234',
    email: 'mailto:amreshchaurasiya300@gmail.com',
  },
};

export const HERO_METRICS = [
  { label: 'Verified Projects', value: '12', context: 'Full-Stack, AI, E-Commerce & Web' },
  { label: 'Certifications', value: '03', context: 'Deloitte · TCS · Hunarho' },
  { label: 'Core Technologies', value: '15+', context: 'MERN, Python, Django & FastAPI' },
  { label: 'Academic Track', value: 'TY B.Sc. IT', context: 'University of Mumbai · 2024–2027' },
];

export const EDUCATION: EducationItem[] = [
  {
    qualification: 'B.Sc. Information Technology',
    institute: 'Vedanta College',
    boardOrUniversity: 'University of Mumbai',
    year: '2024–2027',
    resultOrStatus: 'Status: Pursuing',
    isPursuing: true,
  },
  {
    qualification: 'HSC — Commerce',
    institute: 'C.H.M. College',
    boardOrUniversity: 'Maharashtra State Board',
    year: '2024',
    resultOrStatus: '64%',
  },
  {
    qualification: 'SSC',
    institute: 'Gyan Mandir Hindi Madhyamik Vidyalaya',
    boardOrUniversity: 'Maharashtra State Board',
    year: '2022',
    resultOrStatus: '86%',
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'Graphics Designer & Video Editor',
    organization: 'Deva Media',
    year: '2026',
    duration: '2 Months',
    highlights: [
      'Designed promotional banners and social media creatives.',
      'Edited promotional videos.',
      'Collaborated with the creative team.',
    ],
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'languages',
    title: 'Programming Languages',
    subtitle: 'Foundational syntax, OOP, and client/server scripting',
    items: [
      { name: 'Java', icon: 'java' },
      { name: 'Python', icon: 'python', filterKey: 'Python' },
      { name: 'JavaScript', icon: 'javascript', filterKey: 'JavaScript' },
      { name: 'TypeScript', icon: 'typescript', filterKey: 'TypeScript' },
    ],
  },
  {
    id: 'frontend',
    title: 'Frontend Development',
    subtitle: 'Component interfaces, styling systems, and build tooling',
    items: [
      { name: 'HTML5', icon: 'html5', filterKey: 'HTML' },
      { name: 'CSS3', icon: 'css3', filterKey: 'CSS' },
      { name: 'React', icon: 'react', filterKey: 'React' },
      { name: 'Vite', icon: 'vite', filterKey: 'Vite' },
      { name: 'Tailwind CSS', icon: 'tailwind', filterKey: 'Tailwind CSS' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend Development',
    subtitle: 'REST APIs, server frameworks, and role-based workflows',
    items: [
      { name: 'Node.js', icon: 'nodejs', filterKey: 'Node.js' },
      { name: 'Express.js', icon: 'express', filterKey: 'Express' },
      { name: 'Flask', icon: 'flask', filterKey: 'Flask' },
      { name: 'Django', icon: 'django', filterKey: 'Django' },
      { name: 'FastAPI', icon: 'fastapi', filterKey: 'FastAPI' },
    ],
  },
  {
    id: 'databases',
    title: 'Databases',
    subtitle: 'Relational schemas, document stores, and managed backends',
    items: [
      { name: 'MongoDB', icon: 'mongodb', filterKey: 'MongoDB' },
      { name: 'MySQL', icon: 'mysql', filterKey: 'MySQL' },
      { name: 'PostgreSQL', icon: 'postgresql', filterKey: 'PostgreSQL' },
      { name: 'SQLite', icon: 'sqlite', filterKey: 'SQLite' },
      { name: 'Supabase', icon: 'supabase', filterKey: 'Supabase' },
    ],
  },
  {
    id: 'tools',
    title: 'Developer Tools',
    subtitle: 'Version control, hosting workflows, and media runtimes',
    items: [
      { name: 'Git', icon: 'git' },
      { name: 'GitHub', icon: 'github' },
      { name: 'Netlify', icon: 'netlify', filterKey: 'Netlify' },
      { name: 'FFmpeg', icon: 'ffmpeg', filterKey: 'FFmpeg' },
      { name: 'Pyodide', icon: 'pyodide', filterKey: 'Pyodide' },
    ],
  },
  {
    id: 'ai',
    title: 'AI & Emerging Technologies',
    subtitle: 'Applied transcription, NLP foundations, and evidence workflows',
    items: [
      { name: 'NLP', icon: 'nlp' },
      { name: 'LLM APIs', icon: 'llm', filterKey: 'LLM' },
      { name: 'Speech Processing', icon: 'speech', filterKey: 'Faster-Whisper' },
      { name: 'AI Application Development', icon: 'ai-app', filterKey: 'AI' },
    ],
  },
];

const BASE_PROJECTS: ProjectItem[] = [
  {
    id: 'clothing',
    repoSlug: 'clothing-ecommerce-website',
    title: "Men's Clothing E-Commerce Website",
    kicker: "Men's fashion commerce",
    category: 'ecommerce',
    categories: ['ecommerce', 'fullstack'],
    categoryLabel: 'E-Commerce',
    statusLabel: 'Verified Repository Build',
    featured: false,
    visibility: 'private',
    discoverySource: 'verified-portfolio',
    shortDescription:
      "A full-stack men's fashion storefront for discovering products, choosing variants, and managing a smooth shopping journey.",
    overview:
      "A full-stack men's clothing platform with a responsive customer storefront, protected administration dashboard, and an Express API backed by MongoDB.",
    mainFeatures: [
      'Product catalogue discovery, product variants, wishlist, and shopping cart.',
      'Customer accounts, address profiles, checkout, order tracking, and payment reconciliation.',
      'Administration for products, categories, customers, and orders.',
    ],
    implementation:
      'The repository separates the React storefront and admin dashboard from a versioned Express REST API. MongoDB stores the application data.',
    technologies: ['React', 'React Router', 'Vite', 'Node.js', 'Express', 'MongoDB', 'CSS'],
    cardImage: '/assets/project-assets/clothing-preview.jpg',
    cardImageAlt: "Men's clothing product from the YAARI FITS catalog",
    modalImage: '/assets/project-assets/clothing-dashboard.png',
    modalImageAlt: 'YAARI FITS administration dashboard screenshot',
    modalCaption: 'Administration dashboard screenshot from the project repository.',
  },
  {
    id: 'triyo-menswear',
    repoSlug: 'triyo-menswear',
    title: 'TRIYO Menswear',
    kicker: "Architectural men's boutique",
    category: 'ecommerce',
    categories: ['ecommerce', 'fullstack', 'web'],
    categoryLabel: 'E-Commerce',
    statusLabel: 'Public GitHub Repo',
    featured: true,
    visibility: 'public',
    discoverySource: 'github-api',
    updatedAt: '2026-11-25T17:23:27Z',
    shortDescription:
      "Modern architectural men's fashion e-commerce boutique offering heavyweight tees, tailored shirts, Japanese selvedge denim, outerwear, and accessories.",
    overview:
      "An architectural men's fashion storefront built with React, TypeScript, Tailwind CSS, Three.js, Firebase, Express, jsPDF invoice generation, and Gemini AI tooling.",
    mainFeatures: [
      'Menswear storefront covering heavyweight tees, tailored shirts, selvedge denim, trousers, outerwear, and leather footwear.',
      'Interactive 3D/motion presentation with Three.js and Motion.',
      'Client receipt PDF generation via jsPDF and QR code support alongside Express and Gemini API integration.',
    ],
    implementation:
      'Built on React 19, TypeScript, and Vite with Tailwind CSS, Three.js, Firebase client integration, and an Express backend.',
    technologies: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Three.js', 'Express', 'Firebase'],
    cardImage: '/src/assets/images/triyo_menswear_boutique_1797132520182.jpg',
    cardImageAlt: 'TRIYO Menswear architectural menswear editorial display',
    modalImage: '/src/assets/images/triyo_menswear_boutique_1797132520182.jpg',
    modalImageAlt: 'TRIYO Menswear architectural boutique preview',
    modalCaption: 'Architectural menswear visual showcase for TRIYO Menswear.',
    githubUrl: 'https://github.com/amreshchaurasiyatechedu/triyo-menswear',
    liveUrl: 'https://triyo-menswear.ai.studio',
  },
  {
    id: 'studio',
    repoSlug: 'studio',
    title: 'VoiceVerse Diary',
    kicker: 'AI voice journaling',
    category: 'ai-ml',
    categories: ['ai-ml', 'fullstack', 'web'],
    categoryLabel: 'AI / Machine Learning',
    statusLabel: 'Public GitHub Repo',
    featured: false,
    visibility: 'public',
    discoverySource: 'github-api',
    updatedAt: '2026-11-13T13:45:22Z',
    shortDescription:
      'A Next.js diary application combining personal journaling with voice recording, AI speech-to-text transcription, and emoji suggestions.',
    overview:
      'VoiceVerse Diary lets users create, edit, and organize personal diary entries with built-in audio recording, Google Genkit transcription, customizable themes, and grid/list views.',
    mainFeatures: [
      'Create, edit, archive, and view diary entries in 2-column, 3-column, or list layouts.',
      'Browser voice recording with AI speech-to-text transcription and automatic emoji suggestions via Google Genkit.',
      'Customizable Lavender, Mint, and Peach themes, font choices, and custom wallpaper upload.',
    ],
    implementation:
      'Built with Next.js 15 App Router, TypeScript, Tailwind CSS, Radix UI primitives, and Google Genkit AI flows.',
    technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Radix UI', 'Google Genkit', 'React'],
    cardImage: '/assets/project-assets/voiceverse-diary-preview.svg',
    cardImageAlt: 'VoiceVerse Diary AI voice journaling interface preview',
    modalImage: '/assets/project-assets/voiceverse-diary-preview.svg',
    modalImageAlt: 'VoiceVerse Diary AI voice journaling interface concept',
    modalCaption: 'Project-specific illustration of VoiceVerse Diary voice recording and transcription workspace.',
    githubUrl: 'https://github.com/amreshchaurasiyatechedu/studio',
  },
  {
    id: 'click-craft',
    repoSlug: 'click-craft-studio',
    title: 'Click Craft Studio',
    kicker: 'Creative digital services',
    category: 'fullstack',
    categories: ['fullstack', 'web'],
    categoryLabel: 'Full-Stack Development',
    statusLabel: 'Live Website',
    featured: false,
    visibility: 'private',
    discoverySource: 'verified-portfolio',
    shortDescription:
      'A creative digital services brand for video editing, Reels and YouTube content, motion graphics, graphic design, and social media management.',
    overview:
      "A responsive creative-services website presenting the studio's services and portfolio and helping prospective clients make enquiries or booking requests.",
    mainFeatures: [
      'Service catalogue, portfolio browsing, category filters, search, and project previews.',
      'Validated project enquiries and bookings, with optional WhatsApp contact.',
      'Authenticated admin tools for enquiries, website content, and media uploads.',
    ],
    implementation:
      'The website uses HTML, CSS, and browser JavaScript modules. Node.js Netlify Functions handle backend requests, with Supabase providing database, authentication, and storage services.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'Netlify Functions', 'Supabase', 'PostgreSQL'],
    cardImage: '/assets/project-assets/click-craft-brand.webp',
    cardImageAlt: 'Click Craft Studio brand identity artwork',
    modalImage: '/assets/project-assets/click-craft-brand.webp',
    modalImageAlt: 'Click Craft Studio brand artwork',
    modalCaption: 'Official brand artwork from the project repository; not a website screenshot.',
    isBrandArtwork: true,
    liveUrl: 'https://click-craft-studio.netlify.app/',
  },
  {
    id: 'dreamer-ai',
    repoSlug: 'Dreamer-AI',
    title: 'Dreamer AI',
    kicker: 'AI-assisted video captioning',
    category: 'ai-ml',
    categories: ['ai-ml', 'fullstack', 'python-django'],
    categoryLabel: 'AI / Machine Learning',
    statusLabel: 'Approved Private Project',
    featured: false,
    visibility: 'private',
    discoverySource: 'verified-portfolio',
    shortDescription:
      'An AI-assisted video-captioning studio for speech transcription, timed caption editing, and subtitle or video export.',
    overview:
      'A video-captioning workspace that transcribes speech, creates editable timed captions, and exports subtitle files or captioned video.',
    problemAddressed:
      'It combines transcription, caption adjustment, styling, and rendering in one workflow instead of requiring a separate tool for each step.',
    mainFeatures: [
      'Create and manage captioning projects and upload media for transcription.',
      'Generate word-timed transcript segments, then edit captions and preview styling.',
      'Export SRT subtitles or render a captioned MP4 with FFmpeg.',
      'Generate transcript-based caption suggestions locally or through the optional OpenAI integration.',
    ],
    howItWorks:
      "The React/TypeScript client uses a FastAPI backend. Local transcription defaults to Faster-Whisper's small model with word timestamps. Optional OpenAI models include whisper-1 for transcription, gpt-4o-transcribe-diarize for diarization, and gpt-4o-mini for caption suggestions. SQLAlchemy stores project data in SQLite by default, with PostgreSQL configurable; FFmpeg handles video rendering.",
    technologies: [
      'React',
      'TypeScript',
      'Vite',
      'Python',
      'FastAPI',
      'SQLAlchemy',
      'SQLite by default',
      'PostgreSQL supported',
      'Faster-Whisper',
      'FFmpeg',
      'OpenAI API (optional)',
    ],
    cardImage: '/assets/project-assets/dreamer-ai-preview.svg',
    cardImageAlt: 'Illustration of the Dreamer AI caption editing workspace',
    modalImage: '/assets/project-assets/dreamer-ai-preview.svg',
    modalImageAlt: 'Illustrative Dreamer AI caption editing workspace',
    modalCaption: 'Project-specific illustration; private repository details withheld for security.',
    githubPrivateNote: 'Private repository; source link withheld publicly.',
  },
  {
    id: 'truthlens-ai',
    repoSlug: 'truthlens-ai',
    title: 'TruthLens AI',
    kicker: 'Evidence-first claim investigation',
    category: 'ai-ml',
    categories: ['ai-ml', 'fullstack'],
    categoryLabel: 'AI / Machine Learning',
    statusLabel: 'Approved Private Project',
    featured: false,
    visibility: 'private',
    discoverySource: 'verified-portfolio',
    shortDescription:
      'An evidence-first claim investigation tool that presents retrieved sources separately from optional AI interpretation.',
    overview:
      'A claim-investigation application designed to keep retrieved evidence distinct from AI-generated interpretation and to show uncertainty when evidence is insufficient.',
    problemAddressed:
      'It helps users examine claims alongside source records rather than treating an unsupported model answer as proof.',
    mainFeatures: [
      'Analyze submitted text or article URLs and retrieve Google Fact Check Tools records and optional web-search results.',
      'Optionally extract checkable claims and compare them with retrieved evidence; source citations and AI output are validated separately.',
      'Save and revisit reports, ask questions about a report, and export report data.',
      'Optional image checks include metadata/integrity inspection, consent-based external providers, and local face-region highlighting; face detection does not identify people or prove authenticity.',
    ],
    howItWorks:
      "The React/TypeScript client communicates with a Node.js/Express API that stores application data in MongoDB through Mongoose. Configured search providers return source records; an optional OpenAI-compatible chat-completions provider extracts claims and reasons over those records. The configurable model defaults to gpt-4o-mini. MediaPipe's bundled BlazeFace model supports local face-region highlighting in the browser.",
    technologies: [
      'React',
      'TypeScript',
      'Vite',
      'Tailwind CSS',
      'Node.js',
      'Express',
      'MongoDB',
      'Mongoose',
      'Google Fact Check Tools API',
      'Tavily-compatible search (optional)',
      'OpenAI-compatible LLM (optional)',
      'MediaPipe Tasks Vision',
    ],
    cardImage: '/assets/project-assets/truthlens-ai-preview.svg',
    cardImageAlt: 'Illustration of the TruthLens AI evidence review workspace',
    modalImage: '/assets/project-assets/truthlens-ai-preview.svg',
    modalImageAlt: 'Illustrative TruthLens AI evidence review workspace',
    modalCaption: 'Project-specific illustration; private repository details withheld for security.',
    githubPrivateNote: 'Private repository; source link withheld publicly.',
  },
  {
    id: 'python-platform',
    repoSlug: 'python-mastery-15',
    title: '30-Day Python Learning Platform',
    kicker: 'Interactive Python education',
    category: 'academic',
    categories: ['academic', 'fullstack', 'python-django'],
    categoryLabel: 'Academic / Management Systems',
    statusLabel: 'Verified Repository Build',
    visibility: 'private',
    discoverySource: 'verified-portfolio',
    shortDescription:
      'A structured 29-day learning path with lessons, hands-on practice, progress tracking, and a 100-mark final exam that unlocks after completion.',
    overview:
      'A Python learning platform with 29 sequential learning days followed by a separate Day 30 final exam worth 100 marks. The exam unlocks after the required learning days are complete.',
    mainFeatures: [
      'Structured lessons, runnable examples, coding challenges, quizzes, tests, and assignments.',
      'Browser-based Python practice, plus server-graded course and exam submissions.',
      'Server-confirmed progress, learning analytics, and a randomized final exam.',
    ],
    implementation:
      'The React and TypeScript client uses Vite. An Express API uses Supabase for authentication and data; Pyodide runs browser practice in a Web Worker, and graded submissions use a configured Judge0-compatible service.',
    technologies: ['React', 'TypeScript', 'Vite', 'Node.js', 'Express', 'Supabase', 'PostgreSQL', 'Pyodide', 'Python'],
    cardImage: '/assets/project-assets/python-learning-preview.svg',
    cardImageAlt: 'Illustrative Python learning roadmap and final exam preview',
    modalImage: '/assets/project-assets/python-learning-preview.svg',
    modalImageAlt: 'Illustrative Python learning roadmap and final exam',
    modalCaption: 'Illustrative roadmap preview; the repository does not include product screenshots.',
  },
  {
    id: 'student-management',
    repoSlug: 'student-management-system',
    title: 'Student Management System',
    kicker: 'Academic management',
    category: 'python-django',
    categories: ['python-django', 'academic'],
    categoryLabel: 'Python / Django',
    statusLabel: 'Verified Repository Build',
    featured: true,
    visibility: 'private',
    discoverySource: 'verified-portfolio',
    shortDescription:
      'A Django academic-management app with role-based dashboards for administrators, teachers, and students.',
    overview:
      'A Django web application that brings student, staff, and academic administration workflows into one role-based system.',
    problemAddressed:
      'It centralizes common academic records and activities so administrators, teachers, and students can work through role-appropriate views.',
    mainFeatures: [
      'HOD/administrator tools for users and academic records, with access to attendance, leave, and feedback workflows.',
      'Staff workflows for attendance and results, with student access limited to assigned teaching work.',
      'Student views for personal profiles, attendance, results, leave requests, and feedback.',
    ],
    howItWorks:
      'A custom Django user model assigns HOD, Staff, and Student roles. Django views and ORM models handle the workflows and records; the project settings configure SQLite.',
    technologies: [
      'Python 3.13',
      'Django 6.1.2',
      'SQLite',
      'HTML',
      'CSS',
      'JavaScript',
      'Bootstrap 4',
      'AdminLTE 3',
      'jQuery',
      'Chart.js',
    ],
    cardImage: '/assets/project-assets/student-management-preview.svg',
    cardImageAlt: 'Illustration of the Student Management System academic dashboard',
    modalImage: '/assets/project-assets/student-management-preview.svg',
    modalImageAlt: 'Illustrative Student Management System dashboard concept',
    modalCaption: 'Project-specific illustration; source repository access verified on GitHub.',
    githubPrivateNote: 'Verified repository build; public source link pending GitHub visibility check.',
  },
  {
    id: 'clothing-web',
    repoSlug: 'Clothing-Web',
    title: 'Clothing Store Web',
    kicker: 'Responsive apparel storefront',
    category: 'ecommerce',
    categories: ['ecommerce', 'web'],
    categoryLabel: 'E-Commerce',
    statusLabel: 'Live Demo & Public Repo',
    visibility: 'public',
    discoverySource: 'github-api',
    updatedAt: '2026-11-13T13:45:21Z',
    shortDescription:
      'A modern clothing store website built with HTML, CSS, and JavaScript featuring login/signup, catalog browsing, cart, order receipts, and admin dashboard.',
    overview:
      'Multi-page clothing e-commerce web application separating catalog browsing, shopping cart management, customer profile order history, printable order receipts, and an admin management page.',
    mainFeatures: [
      'Login and signup workflow with dedicated user profile and order history pages.',
      'Product catalog browsing with pricing, shopping cart item/quantity controls, and order receipt generation.',
      'Dedicated admin dashboard view to manage clothing inventory and view submitted orders.',
    ],
    implementation:
      'Organized as modular multi-page HTML/CSS/JavaScript views deployed via Vercel.',
    technologies: ['HTML', 'CSS', 'JavaScript'],
    cardImage: '/assets/project-assets/clothing-web-preview.svg',
    cardImageAlt: 'Clothing Store Web storefront and order receipt preview',
    modalImage: '/assets/project-assets/clothing-web-preview.svg',
    modalImageAlt: 'Clothing Store Web storefront layout illustration',
    modalCaption: 'Project-specific illustration of the Clothing Store Web storefront and cart workflow.',
    githubUrl: 'https://github.com/amreshchaurasiyatechedu/Clothing-Web',
    liveUrl: 'https://clothing-web-omega.vercel.app',
  },
  {
    id: 'modern-scientific-calculator',
    repoSlug: 'Modern-Scientific-Calculator',
    title: 'Modern Scientific Calculator',
    kicker: 'PWA scientific tool',
    category: 'web',
    categories: ['web'],
    categoryLabel: 'Web Development',
    statusLabel: 'Public GitHub Repo',
    visibility: 'public',
    discoverySource: 'github-api',
    updatedAt: '2026-11-13T13:45:23Z',
    shortDescription:
      'Responsive scientific calculator PWA built with HTML, CSS, and JavaScript featuring scientific functions, calculation history, memory keys, and dark/light mode.',
    overview:
      'An installable Progressive Web App calculator combining standard arithmetic and scientific operations with calculation history tracking, memory registers, keyboard shortcuts, and sound feedback.',
    mainFeatures: [
      'Arithmetic plus trigonometric, logarithmic, power, root, constant, and factorial operations.',
      'Saved calculation history, memory operations (MC, MR, MS, M+, M-), and keyboard shortcut support.',
      'Offline-ready PWA architecture powered by a web app manifest and service worker.',
    ],
    implementation:
      'Modular browser JavaScript architecture (`calculator.js`, `scientific.js`, `history.js`, `memory.js`, `keyboard.js`, `theme.js`, `pwa.js`) paired with a service worker.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'PWA', 'Service Worker'],
    cardImage: '/assets/project-assets/scientific-calculator-preview.svg',
    cardImageAlt: 'Modern Scientific Calculator PWA interface preview',
    modalImage: '/assets/project-assets/scientific-calculator-preview.svg',
    modalImageAlt: 'Modern Scientific Calculator dark-mode PWA illustration',
    modalCaption: 'Project-specific illustration of the Modern Scientific Calculator PWA and history tape.',
    githubUrl: 'https://github.com/amreshchaurasiyatechedu/Modern-Scientific-Calculator',
  },
  {
    id: 'my-portfolio',
    repoSlug: 'my-portfolio',
    title: 'Personal Developer Portfolio',
    kicker: 'Portfolio flagship site',
    category: 'web',
    categories: ['web'],
    categoryLabel: 'Web Development',
    statusLabel: 'Live Demo & Public Repo',
    visibility: 'public',
    discoverySource: 'github-api',
    updatedAt: '2026-11-17T05:11:51Z',
    shortDescription:
      'Personal portfolio website showcasing B.Sc. IT academic background, skills, certifications, downloadable resume, and project case studies.',
    overview:
      'Published portfolio site hosted on GitHub Pages presenting academic credentials, certifications, projects, and contact channels.',
    mainFeatures: [
      'Responsive single-page portfolio layout with dark/light theme support and resume PDF access.',
      'Academic timeline, experience summary, certifications, and project previews.',
      'Deployed live on GitHub Pages with OpenGraph and Twitter meta tags.',
    ],
    technologies: ['HTML', 'CSS', 'JavaScript'],
    cardImage: '/assets/project-assets/my-portfolio-preview.svg',
    cardImageAlt: 'Personal Developer Portfolio website showcase preview',
    modalImage: '/assets/project-assets/my-portfolio-preview.svg',
    modalImageAlt: 'Personal Developer Portfolio GitHub Pages site illustration',
    modalCaption: 'Project-specific illustration of the Personal Developer Portfolio layout.',
    githubUrl: 'https://github.com/amreshchaurasiyatechedu/my-portfolio',
    liveUrl: 'https://amreshchaurasiyatechedu.github.io/my-portfolio/',
  },
  {
    id: 'erp',
    title: 'School ERP System',
    kicker: 'Education management',
    category: 'academic',
    categories: ['academic', 'python-django'],
    categoryLabel: 'Academic / Management Systems',
    statusLabel: 'Verified Portfolio Project',
    visibility: 'portfolio',
    discoverySource: 'verified-portfolio',
    shortDescription:
      'A centralized school and college management system for student records, attendance, academic information, and institutional operations.',
    overview:
      'A school and college management system designed to simplify academic and administrative operations through a centralized platform.',
    mainFeatures: [
      'Student record management.',
      'Attendance tracking.',
      'Academic information and institutional activities.',
    ],
    technologies: ['Python', 'Flask', 'MySQL', 'HTML', 'CSS', 'JavaScript'],
    cardImage: '/assets/project-assets/school-erp-preview.svg',
    cardImageAlt: 'Illustrative School ERP dashboard preview',
    modalImage: '/assets/project-assets/school-erp-preview.svg',
    modalImageAlt: 'Illustrative School ERP dashboard concept',
    modalCaption: 'Illustrative project-specific preview; an implementation screenshot was not available.',
  },
  {
    id: 'edusphere-management-system',
    repoSlug: 'EduSphere-Management-System',
    title: 'EduSphere – Management System',
    kicker: 'Institutional campus platform',
    category: 'academic',
    categories: ['academic', 'fullstack', 'web'],
    categoryLabel: 'Academic / Management Systems',
    statusLabel: 'Verified Repository Build',
    featured: true,
    visibility: 'private',
    discoverySource: 'verified-portfolio',
    shortDescription:
      'A centralized educational management system designed to streamline student enrollment, faculty workflows, attendance, and academic records.',
    overview:
      'EduSphere brings academic administration, student and staff directories, attendance workflows, and institutional reporting into a unified role-aware platform.',
    problemAddressed:
      'Reduces fragmented manual record-keeping across departments by giving administrators, educators, and students structured digital access.',
    mainFeatures: [
      'Student and faculty profile directories with course and department mapping.',
      'Attendance tracking, academic scheduling, and structured status reporting.',
      'Role-separated dashboards for institutional administrators, staff, and learners.',
    ],
    technologies: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
    cardImage: '/src/assets/images/edusphere_campus_platform_1797132520338.jpg',
    cardImageAlt: 'EduSphere Management System campus analytics dashboard preview',
    modalImage: '/src/assets/images/edusphere_campus_platform_1797132520338.jpg',
    modalImageAlt: 'EduSphere institutional campus dashboard showcase',
    modalCaption: 'Project-specific visual preview for EduSphere – Management System.',
    githubPrivateNote: 'Private repository; source link withheld publicly.',
  },
  {
    id: 'kc-plumbing-works',
    repoSlug: 'kc-plumbing-works',
    title: 'KC Plumbing Works',
    kicker: 'Local service business website',
    category: 'web',
    categories: ['web', 'fullstack'],
    categoryLabel: 'Web Development',
    statusLabel: 'Verified Repository Build',
    featured: false,
    visibility: 'private',
    discoverySource: 'verified-portfolio',
    shortDescription:
      'A responsive service website for KC Plumbing Works highlighting residential and commercial plumbing solutions, service coverage, and fast enquiry booking.',
    overview:
      'A modern local-business web presence tailored for KC Plumbing Works, structured to help customers quickly inspect services, pricing transparency, and direct contact options.',
    mainFeatures: [
      'Clear service catalogue covering emergency repairs, pipework, and installations.',
      'Mobile-first layout with direct call and quote request workflows.',
      'Accessible contact section with service area coverage and trust highlights.',
    ],
    technologies: ['HTML', 'CSS', 'JavaScript', 'Responsive UI', 'Tailwind CSS'],
    cardImage: '/src/assets/images/kc_plumbing_works_1797132520659.jpg',
    cardImageAlt: 'KC Plumbing Works copper pipework and tools craftsmanship preview',
    modalImage: '/src/assets/images/kc_plumbing_works_1797132520659.jpg',
    modalImageAlt: 'KC Plumbing Works residential and commercial plumbing visual',
    modalCaption: 'Project-specific visual showcase for KC Plumbing Works.',
    githubPrivateNote: 'Private repository; source link withheld publicly.',
    liveUrl: 'https://kc-plumbing-works.ai.studio/',
  },
  {
    id: 'royal-plumbing-services',
    repoSlug: 'royal-plumbing-services',
    title: 'Royal Plumbing Services',
    kicker: 'Commercial & home plumbing platform',
    category: 'web',
    categories: ['web', 'fullstack'],
    categoryLabel: 'Web Development',
    statusLabel: 'Verified Repository Build',
    featured: false,
    visibility: 'private',
    discoverySource: 'verified-portfolio',
    shortDescription:
      'A professional plumbing services showcase built with clean service sections, emergency dispatch messaging, customer trust cues, and instant quote enquiry forms.',
    overview:
      'Designed for Royal Plumbing Services to convert local service searches into qualified bookings through structured service breakdowns and fast mobile interaction.',
    mainFeatures: [
      'Structured plumbing, maintenance, and drainage service presentation.',
      'Fast customer enquiry capture and service-booking calls to action.',
      'Responsive cross-device layout optimized for quick mobile navigation.',
    ],
    technologies: ['HTML', 'CSS', 'JavaScript', 'Responsive UI', 'Tailwind CSS'],
    cardImage: '/src/assets/images/royal_plumbing_services_1797132520876.jpg',
    cardImageAlt: 'Royal Plumbing Services modern bathroom fixture and copper manifold preview',
    modalImage: '/src/assets/images/royal_plumbing_services_1797132520876.jpg',
    modalImageAlt: 'Royal Plumbing Services commercial and home fixture showcase',
    modalCaption: 'Project-specific visual showcase for Royal Plumbing Services.',
    githubPrivateNote: 'Private repository; source link withheld publicly.',
    liveUrl: 'https://royal-plumbing-services-ambernath.ai.studio',
  },
  {
    id: 'facetrack-ai',
    repoSlug: 'FACETRACK-AI',
    title: 'FACETRACK-AI',
    kicker: 'AI & Computer Vision',
    category: 'ai-ml',
    categories: ['ai-ml', 'python-django'],
    categoryLabel: 'AI / Machine Learning',
    statusLabel: 'Pending GitHub Verification',
    featured: true,
    visibility: 'private',
    discoverySource: 'verified-portfolio',
    shortDescription:
      'FACETRACK-AI repository queued under Major Projects. Public description and stack details are populated strictly from verified GitHub discovery or Repository Studio approval.',
    overview:
      'FACETRACK-AI is tracked in the portfolio discovery list. Public repository metadata syncs automatically once accessible or approved in Repository Studio (/studio).',
    mainFeatures: [
      'Tracked against required GitHub repository slug FACETRACK-AI.',
      'Private source URLs and unverified repository contents remain hidden until Studio approval.',
    ],
    technologies: ['Pending GitHub Verification'],
    cardImage: '/src/assets/images/facetrack_ai_vision_1797132519924.jpg',
    cardImageAlt: 'FACETRACK-AI computer vision facial landmark mesh preview',
    modalImage: '/src/assets/images/facetrack_ai_vision_1797132519924.jpg',
    modalImageAlt: 'FACETRACK-AI computer vision telemetry interface visualization',
    modalCaption: 'Project-specific computer vision visual for FACETRACK-AI.',
    githubPrivateNote: 'Pending GitHub verification or private repository approval in Repository Studio.',
  },
  {
    id: 'securescope',
    repoSlug: 'SecureScope',
    title: 'SecureScope',
    kicker: 'Cybersecurity Engineering',
    category: 'cybersecurity',
    categories: ['cybersecurity', 'fullstack'],
    categoryLabel: 'Cybersecurity',
    statusLabel: 'Pending GitHub Verification',
    featured: true,
    visibility: 'private',
    discoverySource: 'verified-portfolio',
    shortDescription:
      'SecureScope repository queued under Major Projects. Public description and stack details are populated strictly from verified GitHub discovery or Repository Studio approval.',
    overview:
      'SecureScope is tracked in the portfolio discovery list. Public repository metadata syncs automatically once accessible or approved in Repository Studio (/studio).',
    mainFeatures: [
      'Tracked against required GitHub repository slug SecureScope.',
      'Private source URLs and unverified repository contents remain hidden until Studio approval.',
    ],
    technologies: ['Pending GitHub Verification'],
    cardImage: '/src/assets/images/securescope_cybersecurity_1797132520412.jpg',
    cardImageAlt: 'SecureScope cybersecurity monitoring shield and radar preview',
    modalImage: '/src/assets/images/securescope_cybersecurity_1797132520412.jpg',
    modalImageAlt: 'SecureScope vulnerability monitoring network visualization',
    modalCaption: 'Project-specific security telemetry visual for SecureScope.',
    githubPrivateNote: 'Pending GitHub verification or private repository approval in Repository Studio.',
  },
];

export const PROJECT_MEDIA_BY_SLUG: Record<
  string,
  Pick<ProjectItem, 'cardImage' | 'cardImageAlt' | 'modalImage' | 'modalImageAlt' | 'modalCaption'>
> = {
  pyconnect: {
    cardImage: '/assets/project-assets/pyconnect-preview.svg',
    cardImageAlt: 'PYCONNECT Python networking bridge and terminal illustration',
    modalImage: '/assets/project-assets/pyconnect-preview.svg',
    modalImageAlt: 'PYCONNECT Python connectivity module preview',
    modalCaption: 'Project-specific visual preview for PYCONNECT.',
  },
};

export function getMajorProjectRank(project: Pick<ProjectItem, 'id' | 'repoSlug'>): number {
  const idRank = MAJOR_ID_RANK.get(project.id.toLowerCase());
  if (typeof idRank === 'number') return idRank;
  if (project.repoSlug) {
    const slugRank = MAJOR_SLUG_RANK.get(project.repoSlug.toLowerCase());
    if (typeof slugRank === 'number') return slugRank;
  }
  return Number.POSITIVE_INFINITY;
}

export function isMajorProject(project: Pick<ProjectItem, 'id' | 'repoSlug'>): boolean {
  return Number.isFinite(getMajorProjectRank(project));
}

export function sortProjectsWithMajorPriority(items: ProjectItem[]): ProjectItem[] {
  return items
    .map((item, originalIndex) => ({
      item,
      originalIndex,
      majorRank: getMajorProjectRank(item),
    }))
    .sort((a, b) => {
      if (a.majorRank !== b.majorRank) {
        return a.majorRank - b.majorRank;
      }
      return a.originalIndex - b.originalIndex;
    })
    .map(({ item }) => item);
}

export function partitionProjects(items: ProjectItem[]): {
  majorProjects: ProjectItem[];
  otherProjects: ProjectItem[];
} {
  const ordered = sortProjectsWithMajorPriority(items);
  const majorProjects: ProjectItem[] = [];
  const otherProjects: ProjectItem[] = [];
  const seenIds = new Set<string>();

  for (const item of ordered) {
    if (seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    if (isMajorProject(item)) {
      majorProjects.push(item);
    } else {
      otherProjects.push(item);
    }
  }

  return { majorProjects, otherProjects };
}

export const PROJECTS: ProjectItem[] = sortProjectsWithMajorPriority(BASE_PROJECTS);
export const { majorProjects: MAJOR_PROJECTS, otherProjects: OTHER_PROJECTS } =
  partitionProjects(PROJECTS);

export const CERTIFICATIONS: CertificationItem[] = [
  {
    title: 'Data Analytics Job Simulation',
    issuer: 'Deloitte (Forage)',
    date: 'Apr 2026',
    focus: 'Data analysis, client reporting & structured problem-solving',
  },
  {
    title: 'Soft Skills, Communication & Interview Skills',
    issuer: 'TCS',
    date: '2026',
    focus: 'Professional communication, workplace readiness & interviews',
  },
  {
    title: 'NLP, Git & GitHub, DevOps, Data Science Basics',
    issuer: 'Hunarho',
    date: '2026',
    focus: 'Version control workflows, DevOps fundamentals & introductory NLP',
  },
];

export const ACHIEVEMENTS: string[] = [
  'Completed College Mini Projects.',
  'Completed Deloitte Data Analytics Job Simulation.',
  'Completed TCS skill development programs.',
  'Earned certifications in NLP, Git & GitHub, DevOps, and Data Science Basics.',
  'Actively learning Full Stack & MERN Stack Development.',
];

export const STRENGTHS: string[] = [
  'Quick Learner',
  'Problem Solver',
  'Hard Working',
  'Team Player',
  'Self Motivated',
  'Good Communication',
];

export const LANGUAGES_KNOWN: { name: string; proficiency: string }[] = [
  { name: 'English', proficiency: 'Professional & Technical' },
  { name: 'Hindi', proficiency: 'Native / Fluent' },
  { name: 'Marathi', proficiency: 'Conversational & Fluent' },
];
