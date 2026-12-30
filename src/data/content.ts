export interface Job {
  num: string
  role: string
  company: string
  // Name on the timeline, where the full company line would not fit.
  short: string
  dates: string
  points: string[]
  // Anchor id of the matching case study, when the job has one.
  caseStudy?: string
}

export interface ProjectImage {
  // Base name in public/assets/shots/, generated from source-assets/screenshots/ by `npm run images`.
  name: string
  alt: string
}

export interface Project {
  id: string
  name: string
  sub: string
  badge: string
  featured?: boolean
  // Live production site. Projects with one count as "live in production".
  link?: string
  // Source code on GitHub.
  repo?: string
  problem: string
  solution: string
  result: string
  stack: string[]
  images: ProjectImage[]
}

// One halftone word in the toolkit section, with what it stands for.
export interface SkillGroup {
  word: string
  label: string
  items: string[]
}

export interface Award {
  year: string
  title: string
  tag: string
}

export const contact = {
  email: 'alex11amr110506@gmail.com',
  phone: '+40742273700',
  phoneDisplay: '+40 742 273 700',
  github: 'https://github.com/Alex110506',
  linkedin: 'https://www.linkedin.com/in/alexandru-r%C4%83dulescu-12b115264/',
  cv: '/uploads/cv-alex-radulescu.pdf',
  availability: 'Open to freelance projects · Timișoara or remote',
}

export const jobs: Job[] = [
  {
    num: '01',
    role: 'DevOps Engineer Intern',
    company: 'Porsche Engineering',
    short: 'Porsche Engineering',
    dates: '11/2026 – NOW',
    points: ['Working on cloud infrastructure with Azure and Terraform.'],
  },
  {
    num: '02',
    role: 'Software Engineer Intern (part-time)',
    company: 'Nokia Networks SRL',
    short: 'Nokia',
    dates: '03/2026 – 10/2026',
    points: [
      'Built Python ETL pipelines handling up to 13M rows, keeping data intact and processing fast.',
      'Wrote Selenium automations that took repetitive manual work off the team.',
      'Improved on-premise infrastructure: added VM monitoring and scripts that bring services back up after a reboot.',
      'Built Power BI dashboards reporting system metrics to stakeholders; configured Jenkins pipelines to automate deployments.',
    ],
  },
  {
    num: '03',
    role: 'Full-Stack Developer',
    company: 'Parohia Ortodoxă Română Sântana I (freelance)',
    short: 'Parohia Sântana I',
    dates: '07/2026',
    points: [
      'Parish website with a custom CMS, so the parish updates content and the photo gallery without a developer.',
      'React (Vite, Tailwind CSS) frontend, FastAPI content API and a Python calendar scraper.',
      'Dockerized services on Railway with MongoDB and Redis caching; admin secured with httpOnly-cookie JWT auth (bcrypt) and per-IP rate limiting.',
    ],
    caseStudy: 'parohia',
  },
  {
    num: '04',
    role: 'AI & ML Trainee',
    company: 'Bitdefender × LigaAC Labs',
    short: 'Bitdefender',
    dates: '04/2026 – 06/2026',
    points: [
      'Intensive AI/ML training program: data science, classical ML and deep learning (TensorFlow).',
      'Capstone InterroAI: hybrid desktop–cloud coding agent (Electron, React, FastAPI) with a privacy-preserving indexing pipeline on Azure and pgvector.',
      'Built a self-correcting Plan → Code → Verify agent loop that auto-fixes errors with pytest and ruff.',
    ],
    caseStudy: 'interroai',
  },
  {
    num: '05',
    role: 'Full-Stack Developer & DevOps',
    company: 'Jade Intimo — Rus S Anca PFA (freelance)',
    short: 'Jade Intimo',
    dates: '12/2025 – 02/2026',
    points: [
      'Full-stack e-commerce: React storefront + admin, Node.js backend, Drizzle ORM, Neon PostgreSQL, Cloudflare R2 media.',
      'RBAC, JWT auth, Zod validation; solved order-service race conditions for accurate inventory under load.',
      'Stripe + pay-on-delivery; Docker + Railway behind Cloudflare CDN.',
    ],
    caseStudy: 'jade-intimo',
  },
  {
    num: '06',
    role: 'Full-Stack Developer',
    company: 'Masco-Baits S.R.L. (freelance)',
    short: 'Masco Baits',
    dates: '05/2025 – 08/2025',
    points: [
      'SEO-optimized e-commerce on React, Express and MySQL that has registered 500+ orders, built on a normalized relational schema.',
      'Server-side RBAC admin: live stock tracking, content management, multi-state order fulfillment.',
      'Transactional email pipelines, GDPR-compliant data handling, multi-channel checkout (COD + IBAN).',
    ],
    caseStudy: 'masco-baits',
  },
]

export const projects: Project[] = [
  {
    id: 'itecify',
    name: 'iTECify',
    sub: 'Real-time collaborative cloud IDE',
    badge: 'iTEC 2026 · 1ST PLACE · LEAD DEV',
    featured: true,
    repo: 'https://github.com/Alex110506/vibecodium',
    problem:
      'Teams at hackathons lose hours wiring up shared dev environments — no common editor, no safe code execution, no deploys.',
    solution:
      'Bun/Turborepo monorepo with a React 19 frontend and a Hono backend (Drizzle, MongoDB, Auth0). Yjs CRDT sync over WebSockets gives live cursors and a shared PTY terminal (xterm.js, node-pty). Every run gets a fresh Docker container (network off, 2 GB RAM, 3 s timeout), gated by a security scanner that blocks dangerous code before it executes. An AI agent with a streamed (SSE) tool loop reads files, writes code and runs commands, surfacing its edits as Accept/Reject diffs in the editor.',
    result:
      '1st place, iTEC 2026 Web Track. Sandboxed execution for 6 languages and one-click Vercel deploys straight from the editor.',
    stack: [
      'React 19',
      'Hono',
      'Yjs CRDT',
      'WebSockets',
      'Docker',
      'Bun',
      'Turborepo',
      'Drizzle',
      'MongoDB',
      'Auth0',
      'xterm.js',
      'SSE',
      'Vercel API',
    ],
    images: [
      {
        name: 'itecify-1',
        alt: 'iTECify landing page: "The Future of Collaborative Coding" headline above a live code-editor preview',
      },
      {
        name: 'itecify-2',
        alt: 'iTECify editor with file explorer, Monaco code editor, terminal and AI agent chat panel',
      },
    ],
  },
  {
    id: 'interroai',
    name: 'InterroAI',
    sub: 'Hybrid desktop–cloud coding agent',
    badge: 'BITDEFENDER CAPSTONE',
    repo: 'https://github.com/Alex110506/InterroAI',
    problem: 'Cloud AI coding assistants typically require uploading entire codebases off-device, while local setups risk exposing platform API keys and lack scalable indexing.',
    solution:
      'A strictly decoupled runtime: the Electron/React app and a local FastAPI runtime own every disk operation (sandboxed editing, testing, git), while cloud-hosted services on Azure run the LLM gateway, authentication and indexing. An asynchronous indexing pipeline (Azure Blob Storage, Service Bus, PostgreSQL/pgvector with row-level security) indexes code without ever storing raw source files. A self-correcting Plan → Code → Verify agent loop auto-fixes its own errors with pytest and ruff.',
    result: 'Private, local-first code modification — autonomous agent workflows running directly on disk without exposing source code to cloud indexes or leaking model keys.',
    stack: ['Electron', 'React', 'FastAPI', 'Azure', 'pgvector', 'Service Bus', 'Blob Storage', 'RAG', 'pytest · ruff'],
    images: [
      {
        name: 'interro',
        alt: "InterroAI desktop app: an agent explaining a codebase's auth flow, with its file-search reasoning steps listed alongside",
      },
    ],
  },
  {
    id: 'parohia',
    name: 'Parohia Sântana I',
    sub: 'Parish website & lightweight CMS',
    badge: 'FREELANCE · LIVE IN PRODUCTION',
    link: 'https://parohia-santana-1.ro/',
    problem:
      'A local church from my city needed one platform to unify its calendar and events so the community can see them, share the parish’s history and information, offer contact details, and welcome newcomers.',
    solution:
      'Three decoupled Dockerized services on Railway: a React (Vite, Tailwind CSS) one-page site with a hidden admin dashboard, a FastAPI CMS API with httpOnly-cookie JWT auth (bcrypt) and per-IP rate limiting, and a monthly Python scraper that keeps the Orthodox feast calendar fresh. Redis-first reads with MongoDB fallback, write-through saves, gallery uploads to Cloudflare R2.',
    result:
      'Live at parohia-santana-1.ro — the parish edits every section itself and the feast calendar updates automatically every month.',
    stack: ['React 19', 'FastAPI', 'MongoDB', 'Redis', 'Docker', 'Vite', 'Tailwind CSS', 'Cloudflare R2', 'BeautifulSoup', 'Railway'],
    images: [
      {
        name: 'church-1',
        alt: 'Parohia Sântana I homepage: the church towers behind the parish name and service-schedule buttons',
      },
      {
        name: 'church-2',
        alt: 'Parish admin dashboard with the weekly service schedule editor and photo gallery manager',
      },
    ],
  },
  {
    id: 'jade-intimo',
    name: 'Jade Intimo',
    sub: 'Full-stack lingerie e-commerce',
    badge: 'FREELANCE · LIVE IN PRODUCTION',
    link: 'https://jadeintimo.ro/',
    problem:
      'A lingerie brand needed a real online store — elegant storefront, live inventory, and payments that hold up under concurrent orders.',
    solution:
      'React storefront + admin dashboard, Node.js backend with Drizzle ORM on Neon PostgreSQL, Cloudflare R2 media delivery, RBAC + JWT auth, Zod validation, and race-condition-safe order handling. Stripe + pay-on-delivery, deployed with Docker + Railway behind Cloudflare CDN.',
    result: 'Live at jadeintimo.ro — accurate inventory under load, fast media, real orders every day.',
    stack: ['React', 'Node.js', 'Neon PostgreSQL', 'Stripe', 'Docker', 'Drizzle', 'Cloudflare R2', 'Railway'],
    images: [
      {
        name: 'jade-1',
        alt: 'Jade Intimo storefront homepage with hero banner and shop-by-category grid',
      },
      {
        name: 'jade-2',
        alt: 'Jade Intimo checkout: payment step offering card or pay-on-delivery, beside the order total',
      },
    ],
  },
  {
    id: 'masco-baits',
    name: 'Masco Baits',
    sub: 'SEO-optimized fishing bait e-commerce',
    badge: 'FREELANCE · LIVE IN PRODUCTION',
    link: 'https://www.masco-baits.ro/home',
    problem:
      'A bait manufacturer selling through Facebook needed a proper storefront: deep product hierarchies, reviews, multi-state orders, and admin workflows.',
    solution:
      'Production e-commerce on React, Express and MySQL with a normalized relational schema; server-side RBAC admin with live stock tracking and order fulfillment; transactional email pipelines, GDPR-compliant data handling, COD + IBAN checkout.',
    result: 'Live at masco-baits.ro — 500+ orders registered, with the brand’s full catalog online and automated fulfillment.',
    stack: ['React', 'Node.js', 'Express', 'MySQL', 'SEO', 'RBAC', 'Transactional email'],
    images: [
      {
        name: 'masco-1',
        alt: 'Masco Baits homepage: brand banner, product category buttons and featured products',
      },
      {
        name: 'masco-2',
        alt: 'Masco Baits boilies category page with diameter and quantity filters above product cards',
      },
    ],
  },
]

export const skills: SkillGroup[] = [
  {
    word: 'build',
    label: 'Languages, backend, frontend',
    items: ['JavaScript / TS', 'Python', 'Java', 'C', 'SQL', 'Node.js', 'Express', 'Hono', 'FastAPI', 'Spring', 'React', 'Tailwind CSS', 'HTML / CSS'],
  },
  {
    word: 'ship',
    label: 'Delivery',
    items: ['Docker', 'Jenkins CI/CD', 'Git', 'Linux', 'Railway', 'Cloudflare'],
  },
  {
    word: 'run',
    label: 'Cloud and data',
    items: ['Azure', 'AWS', 'Terraform', 'PostgreSQL', 'MySQL / MariaDB', 'MongoDB', 'pgvector', 'Drizzle ORM'],
  },
]

export const awards: Award[] = [
  { year: '2026', title: '1st place — iTEC Timișoara Hackathon', tag: 'WEB DEV' },
  {
    year: '2025',
    title: 'Bronze — National Olympiad in Digital Innovation & Creation (10th nationally)',
    tag: 'WEB DEV',
  },
  { year: '2025', title: 'National Informatics Olympiad — 55th / 100', tag: 'ALGO' },
  { year: '2025', title: 'First Prize — County Informatics Olympiad', tag: 'ALGO' },
  { year: '2024', title: 'Second Prize — County Informatics Olympiad', tag: 'ALGO' },
  { year: '2023', title: 'Bronze — National IT Olympiad, TIC Section', tag: 'ICT' },
]

export interface Milestone {
  when: string
  name: string
  title: string
  points: string[]
  caseStudy?: string
}

// "03/2026 – 10/2026" → 202603
const startOf = (job: Job) => Number(job.dates.slice(3, 7) + job.dates.slice(0, 2))

const [firstJob, ...laterJobs] = [...jobs]
  .sort((a, b) => startOf(a) - startOf(b))
  .map(
    (job): Milestone => ({
      when: job.dates.replace('NOW', 'now'),
      name: job.short,
      title: `${job.role}, ${job.company}`,
      points: job.points,
      caseStudy: job.caseStudy,
    }),
  )

// The night-sky timeline, oldest first: school and work on one line.
export const milestones: Milestone[] = [
  {
    when: '2021 – 2025',
    name: 'High school',
    title: 'C.N. "Preparandia – D. Țichindeal", Arad',
    points: ['High school diploma, with four olympiad medals and prizes along the way.'],
  },
  firstJob,
  {
    when: '2025 – 2029',
    name: 'Politehnica',
    title: 'B.Sc. Computer Engineering, Politehnica University Timișoara',
    points: ['Studying now, with a GPA of 9.6 / 10. Expected to graduate in 2029.'],
  },
  ...laterJobs,
]
