export const PROFILE = {
  name: 'Anas Ahamed',
  title: 'AI & Machine Learning Engineer',
  headline: 'Building retrieval-augmented generation (RAG) pipelines, multimodal LLM workflows, and full-stack AI applications.',
  about:
    'B.E. Computer Science & Engineering (Artificial Intelligence and Machine Learning) undergraduate at Anjuman Institute of Technology and Management, Bhatkal. Focused on building practical, documentation-grounded AI systems, semantic retrieval pipelines, and reliable full-stack applications.',
  education: {
    degree: 'B.E. Computer Science Engineering (Artificial Intelligence and Machine Learning)',
    institution: 'Anjuman Institute of Technology and Management, Bhatkal',
    period: '2024 – 2028 (Expected)',
    details:
      'Third-year (fifth semester) undergraduate studying Data Structures, DBMS, Operating Systems, Computer Networks, and AI/ML.',
  },
  links: {
    github: 'https://github.com/anasahamed97',
    linkedin: 'https://www.linkedin.com/in/anas-ahamed-465ab5270/',
    email: 'anasahamed438@gmail.com',
    portfolio: 'https://anasahamedportfolio.vercel.app',
    resume: '/Anas_Ahamed_AI_Engineer_Resume.pdf',
  },
}

export const PROJECTS = [
  {
    id: 'autoassist',
    name: 'AutoAssist AI',
    category: 'AI & GenAI',
    isFlagship: true,
    shortDescription:
      'AI-assisted automotive diagnostic and service assistance platform with local ONNX RAG retrieval, specialized vehicle analyzers, and cost estimation.',
    problem:
      'Vehicle owners often struggle to translate dashboard symptoms, DTC codes, and dense OEM service manuals into actionable, documentation-grounded repair decisions.',
    whatIBuilt:
      'Built a FastAPI backend with a local ONNX Runtime CPU embedder (sentence-transformers/all-MiniLM-L6-v2, 384d), Supabase PostgreSQL + pgvector HNSW retrieval (match_document_chunks RPC), seven specialized diagnostic analyzers, repair-cost/quotation services, and an interactive web frontend.',
    role: 'End-to-end AI & Full-Stack Engineer',
    technologies: [
      'Python',
      'FastAPI',
      'ONNX Runtime',
      'RAG',
      'Sentence Transformers (all-MiniLM-L6-v2)',
      'Supabase',
      'PostgreSQL',
      'pgvector (HNSW)',
      'pytest',
    ],
    implementedFeatures: [
      'Semantic RAG retrieval over automotive service manuals using local ONNX all-MiniLM-L6-v2 (384d) embeddings and Supabase pgvector HNSW indexing',
      'Specialized diagnostic analyzers for brake, electrical, thermal, drivetrain, emissions, DTC trouble codes, and guided wizard troubleshooting',
      'Repair-cost benchmark estimator, mechanic quotation workflows, maintenance record tracking, and safety-critical severity escalation',
      'Automated backend test suite (pytest) covering RAG, API routes, analyzers, and v2 features',
    ],
    experimentalFeatures: [
      'YAMNet ONNX engine-sound analyzer (prototype; not production-grade audio diagnosis)',
      'Multilingual voice input/output via gTTS, SpeechRecognition, and frontend i18n (partially implemented)',
    ],
    plannedFeatures: [],
    status: 'Live on Vercel',
    githubUrl: 'https://github.com/anasahamed97/Autoassist-AI',
    demoUrl: 'https://autoassistai.vercel.app/',
    assets: [],
    visual: {
      palette: {
        primary: '#38bdf8',
        secondary: '#93c5fd',
        accent: '#1d4ed8',
        glow: 'rgba(56, 189, 248, 0.45)',
      },
      label: 'Metallic Blue · Flagship Pulsar',
      orbitRadius: 7.2,
      orbitSpeed: 0.085,
      orbitInclination: 0.08,
      orbitPhase: 0.3,
      size: 0.68,
      geometryType: 'autoassist',
    },
    architectureDiagram: {
      summary:
        'Verified architecture from anasahamed97/Autoassist-AI: FastAPI REST API orchestrating local ONNX CPU embeddings, Supabase pgvector retrieval, specialized diagnostic analyzers, and experimental audio/voice prototypes.',
      nodes: [
        {
          id: 'frontend',
          label: 'Web Frontend',
          subtitle: 'Static HTML / CSS / JS',
          layer: 'Client',
          status: 'implemented',
          details:
            'Served from backend/app/static/ (index.html, app.js, i18n.js, sound_analyzer.js, voice.js). Communicates with FastAPI REST endpoints.',
        },
        {
          id: 'fastapi',
          label: 'FastAPI Gateway',
          subtitle: '9 Modular API Routers',
          layer: 'API',
          status: 'implemented',
          details:
            'backend/app/main.py registers routers: rag, analyzers, vehicles, pricing, quotations, maintenance, severity, voice, and sound_analyzer.',
        },
        {
          id: 'embedder',
          label: 'Local ONNX Embedder',
          subtitle: 'all-MiniLM-L6-v2 (384d)',
          layer: 'RAG',
          status: 'implemented',
          details:
            'backend/app/rag/embeddings.py runs sentence-transformers/all-MiniLM-L6-v2 via ONNX Runtime + HuggingFace Tokenizers on CPU without PyTorch.',
        },
        {
          id: 'pgvector',
          label: 'Supabase + pgvector',
          subtitle: 'HNSW & Relational Tables',
          layer: 'Database',
          status: 'implemented',
          details:
            'sql/schema.sql & schema_v2.sql: documents, document_chunks, match_document_chunks RPC, plus vehicles, repair_pricing, mechanic_quotations, and maintenance_records.',
        },
        {
          id: 'analyzers',
          label: 'Diagnostic Analyzers',
          subtitle: '7 Domain Modules + Wizard',
          layer: 'Core Logic',
          status: 'implemented',
          details:
            'backend/app/analyzers/: brake, electrical, thermal, drivetrain, emissions, dtc, acoustic, and wizard_engine.',
        },
        {
          id: 'services',
          label: 'Domain Services',
          subtitle: 'Pricing, Severity & Maintenance',
          layer: 'Services',
          status: 'implemented',
          details:
            'backend/app/services/: explanation_service, pricing_service, quotation_service, maintenance_service, severity_service, vehicle_service.',
        },
        {
          id: 'yamnet',
          label: 'YAMNet Audio Analyzer',
          subtitle: 'Engine Sound Prototype',
          layer: 'Experimental',
          status: 'experimental',
          details:
            'backend/app/api/sound_analyzer.py + yamnet_class_map.csv. Prototype acoustic classification; not production-grade audio diagnosis.',
        },
        {
          id: 'voice',
          label: 'Multilingual Voice',
          subtitle: 'gTTS & SpeechRecognition',
          layer: 'Experimental',
          status: 'experimental',
          details:
            'backend/app/api/voice.py + translation_service.py. Partially implemented multilingual voice I/O.',
        },
      ],
      edges: [
        ['frontend', 'fastapi'],
        ['fastapi', 'embedder'],
        ['embedder', 'pgvector'],
        ['fastapi', 'analyzers'],
        ['fastapi', 'services'],
        ['services', 'pgvector'],
        ['fastapi', 'yamnet'],
        ['fastapi', 'voice'],
      ],
    },
  },
  {
    id: 'agriconnect',
    name: 'AgriConnect AI',
    category: 'AI & GenAI',
    isFlagship: false,
    shortDescription:
      'AI-powered agriculture application focused on crop leaf diagnosis, computer vision, and an Agronomy Expert Engine.',
    problem:
      'Early identification of crop leaf issues and accessible agronomy guidance are critical for small-scale farmers.',
    whatIBuilt:
      'Exploring a computer vision classification pipeline for leaf health paired with structured Agronomy Expert Engine guidance.',
    role: 'AI & Application Developer',
    technologies: ['Python', 'Computer Vision', 'Agronomy Intelligence'],
    implementedFeatures: [],
    experimentalFeatures: [
      'Crop leaf diagnosis computer vision pipeline and Agronomy Expert Engine (repository link pending verification)',
    ],
    plannedFeatures: [
      'Public repository verification and production deployment',
    ],
    status: 'In Development',
    githubUrl: null,
    demoUrl: null,
    assets: [],
    pendingNote: 'Repository URL pending verification',
    visual: {
      palette: {
        primary: '#22c55e',
        secondary: '#eab308',
        accent: '#15803d',
        glow: 'rgba(34, 197, 94, 0.42)',
      },
      label: 'Green & Gold · Botanical Core',
      orbitRadius: 9.6,
      orbitSpeed: 0.068,
      orbitInclination: -0.1,
      orbitPhase: 1.2,
      size: 0.5,
      geometryType: 'agriconnect',
    },
  },
  {
    id: 'truthguard',
    name: 'TruthGuard AI',
    category: 'AI & GenAI',
    isFlagship: false,
    shortDescription:
      'AI-based misinformation and deepfake detection project using Next.js, Supabase, Tailwind CSS, and Edge Functions.',
    problem:
      'Rapidly spreading synthetic media and unverified claims require structured content-verification workflows.',
    whatIBuilt:
      'Combining a Next.js and Tailwind CSS interface with Supabase authentication and Edge Functions for content-verification workflows.',
    role: 'Full-Stack & AI Developer',
    technologies: ['Next.js', 'Supabase', 'Tailwind CSS', 'Edge Functions'],
    implementedFeatures: [],
    experimentalFeatures: [
      'Content verification, fake-news, and deepfake detection workflows (repository link pending verification)',
    ],
    plannedFeatures: [
      'Public repository verification and end-to-end verification pipeline release',
    ],
    status: 'In Development',
    githubUrl: null,
    demoUrl: null,
    assets: [],
    pendingNote: 'Repository URL pending verification',
    visual: {
      palette: {
        primary: '#fbbf24',
        secondary: '#f8fafc',
        accent: '#b45309',
        glow: 'rgba(251, 191, 36, 0.42)',
      },
      label: 'Gold & White · Verification Prism',
      orbitRadius: 11.4,
      orbitSpeed: 0.056,
      orbitInclination: 0.14,
      orbitPhase: 2.2,
      size: 0.48,
      geometryType: 'truthguard',
    },
  },
  {
    id: 'rural-health',
    name: 'AI Rural Healthcare Navigator',
    category: 'AI & GenAI',
    isFlagship: false,
    shortDescription:
      'Individual Smart India Hackathon 2026 prototype helping rural citizens and ASHA workers locate appropriate public health facilities without medical diagnosis.',
    problem:
      'Rural patients frequently visit primary health centres lacking required tests or specialist care, causing avoidable delays and travel costs.',
    whatIBuilt:
      'Built a Next.js 14 App Router application pairing a multilingual (English, Kannada, Hindi) rule-based NLP service extractor and 108 emergency red-flag detector with a transparent 0–100 facility ranking engine and OpenStreetMap/Leaflet routing.',
    role: 'Sole Developer (SIH26133)',
    technologies: [
      'Next.js 14',
      'TypeScript',
      'React',
      'Tailwind CSS',
      'Leaflet.js',
      'Web Speech API',
      'Supabase',
    ],
    implementedFeatures: [
      'Multilingual (English, Kannada, Hindi) rule-based NLP service extraction & 108 emergency trigger with non-diagnosis safety audit',
      'Transparent 0–100 facility ranking (Haversine distance, service match, tier suitability, freshness)',
      'Interactive OpenStreetMap/Leaflet routing & role-based Patient / ASHA Worker / Admin workflows with Supabase RLS',
    ],
    experimentalFeatures: [],
    plannedFeatures: [],
    status: 'Prototype Complete',
    githubUrl: 'https://github.com/anasahamed97/AI-Rural-Healthcare-Navigator',
    demoUrl: null,
    assets: [],
    visual: {
      palette: {
        primary: '#14b8a6',
        secondary: '#5eead4',
        accent: '#0f766e',
        glow: 'rgba(20, 184, 166, 0.44)',
      },
      label: 'Teal · Geodesic Beacon',
      orbitRadius: 13.1,
      orbitSpeed: 0.048,
      orbitInclination: -0.07,
      orbitPhase: 3.1,
      size: 0.54,
      geometryType: 'rural-health',
    },
  },
  {
    id: 'fithub',
    name: 'FitHub — Gym Management System',
    category: 'Full-Stack',
    isFlagship: false,
    shortDescription:
      'Full-stack gym management application handling member subscriptions, trainer assignments, attendance tracking, billing, and equipment records.',
    problem:
      'Fitness centres need a unified system to coordinate memberships, daily check-ins, trainer schedules, and billing without manual spreadsheets.',
    whatIBuilt:
      'Built an Express.js REST backend backed by a normalized MySQL relational schema (plans, trainers, members, attendance, payments, equipment), role-based HTML/JS dashboards, and Resend email integration.',
    role: 'Full-Stack Developer',
    technologies: ['Node.js', 'Express', 'MySQL', 'HTML / CSS / JS', 'Resend'],
    implementedFeatures: [
      'Normalized MySQL schema for members, trainers, plans, attendance, payments, and equipment',
      'Role-specific member and trainer dashboards with Express REST API endpoints',
    ],
    experimentalFeatures: [],
    plannedFeatures: [],
    status: 'Implemented',
    githubUrl: 'https://github.com/anasahamed97/fithub',
    demoUrl: null,
    assets: [],
    visual: {
      palette: {
        primary: '#ef4444',
        secondary: '#f97316',
        accent: '#b91c1c',
        glow: 'rgba(239, 68, 68, 0.42)',
      },
      label: 'Red & Orange · Kinetic Torus',
      orbitRadius: 14.8,
      orbitSpeed: 0.042,
      orbitInclination: 0.11,
      orbitPhase: 4.1,
      size: 0.49,
      geometryType: 'fithub',
    },
  },
  {
    id: 'noticeflow',
    name: 'NoticeFlow AI',
    category: 'AI & GenAI',
    isFlagship: false,
    shortDescription:
      'Converts college circulars, exam schedules, and scanned PDFs or images into structured calendar events, RFC 5545 .ics files, and Google Calendar links.',
    problem:
      'Academic circulars often mix issue dates, multiple fee deadlines, and exam schedules inside dense PDFs or scanned images, leading to missed cutoffs.',
    whatIBuilt:
      'Built a React 19 + Vite application with client-side PDF.js extraction and a Vercel Serverless /api/extract endpoint using Google Gemini API (gemini-2.5-flash with fallback) and strict JSON schema prompting, plus dual Supabase & localStorage sync.',
    role: 'Full-Stack & AI Developer',
    technologies: [
      'React 19',
      'Vite',
      'Tailwind CSS',
      'Google Gemini API',
      'pdfjs-dist',
      'Supabase',
      'Vercel',
    ],
    implementedFeatures: [
      'Multimodal PDF/image & text extraction via Gemini API with strict JSON schema output',
      'Client-side PDF parsing (pdfjs-dist), conflict/duplicate detection, and RFC 5545 .ics export',
      'Regional summaries in English, Kannada, and Hindi with dual Supabase + localStorage sync',
    ],
    experimentalFeatures: [],
    plannedFeatures: [],
    status: 'Live on Vercel',
    githubUrl: 'https://github.com/anasahamed97/NOTICEFLOW-AI',
    demoUrl: 'https://noticeflow-ai.vercel.app',
    assets: [],
    visual: {
      palette: {
        primary: '#8b5cf6',
        secondary: '#f5f3ff',
        accent: '#5b21b6',
        glow: 'rgba(139, 92, 246, 0.44)',
      },
      label: 'Violet & White · Crystalline Node',
      orbitRadius: 8.4,
      orbitSpeed: 0.074,
      orbitInclination: -0.13,
      orbitPhase: 5.1,
      size: 0.56,
      geometryType: 'noticeflow',
    },
  },
  {
    id: 'cyber-quiz',
    name: 'CYBER-QUIZ',
    category: 'Full-Stack',
    isFlagship: false,
    shortDescription:
      'Full-stack online quiz and cybersecurity learning platform with JWT authentication, quiz management, and automated result tracking.',
    problem:
      'Interactive technical learning requires secure user authentication, structured question banks, and instant scoring.',
    whatIBuilt:
      'Implemented a Node.js + Express REST API with bcrypt password hashing, JWT middleware, and MySQL persistence (quiz_platform database) paired with a Vite/JavaScript frontend.',
    role: 'Full-Stack Developer',
    technologies: ['JavaScript', 'Node.js', 'Express', 'MySQL', 'JWT', 'bcrypt', 'Vite'],
    implementedFeatures: [
      'JWT-authenticated registration/login with bcrypt password hashing',
      'Quiz CRUD routes and automated score submission backed by MySQL',
    ],
    experimentalFeatures: [],
    plannedFeatures: [],
    status: 'Implemented',
    githubUrl: 'https://github.com/anasahamed97/CYBER-QUIZ',
    demoUrl: null,
    assets: [],
    visual: {
      palette: {
        primary: '#3b82f6',
        secondary: '#60a5fa',
        accent: '#1e3a8a',
        glow: 'rgba(59, 130, 246, 0.42)',
      },
      label: 'Electric Blue · Lattice Core',
      orbitRadius: 16.4,
      orbitSpeed: 0.036,
      orbitInclination: 0.06,
      orbitPhase: 5.9,
      size: 0.47,
      geometryType: 'cyber-quiz',
    },
  },
  {
    id: 'billlive',
    name: 'BillLive',
    subtitle: 'Real-Time Hospital Billing Transparency',
    tagline: 'No surprise at discharge.',
    category: 'Healthcare Technology · Full-Stack Web Application',
    shortDescription:
      'A healthcare platform providing live, itemized hospital billing, patient queries, and procedure approvals through dedicated dashboards.',
    problem:
      'Hospitalized patients often face unexpected expenses at discharge due to limited billing visibility and fragmented communication between patients, hospital staff, and billing teams.',
    whatIBuilt:
      'A real-time hospital billing transparency and patient dispute resolution platform with dedicated Patient, Staff, Billing Desk, and Admin dashboards, integer-paise financial ledger, QR access, and Supabase Realtime synchronization.',
    role: 'Full-Stack Developer',
    technologies: [
      'Next.js 15',
      'React 19',
      'TypeScript',
      'Tailwind CSS 4',
      'Supabase',
      'PostgreSQL',
      'Supabase Realtime',
      'Supabase Auth',
      'Framer Motion',
      'Recharts',
      'Lucide React',
      'Zod',
      'React Hook Form',
      'Vercel',
    ],
    cardTags: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Healthcare'],
    implementedFeatures: [
      'Live Billing Dashboard — Real-time itemized charges and bill summaries',
      'Patient Portal — Personal bills, billing history, queries, and procedure approvals',
      'Staff Dashboard — Assigned patients and departmental charge recording',
      'Billing Desk — Bill review, deposits, refunds, corrections, and query resolution',
      'Admin Dashboard — Department management, service pricing, staff accounts, and audit history',
      'Procedure Estimates — Patient acknowledgment of costly procedures before billing',
      'QR Access — Patient access through QR links and email verification',
      'Financial Ledger — Integer-paise calculations and linked billing corrections',
      'Realtime Synchronization — Live updates across dashboards using Supabase Realtime',
    ],
    experimentalFeatures: [],
    plannedFeatures: [],
    engineeringHighlights: [
      'Real-time synchronization across hospital workflows',
      'Accurate monetary calculations using integer paise',
      'Append-only financial event history with linked corrections',
      'Duplicate transaction prevention',
      'Dedicated workflows for patients, staff, billing teams, and administrators',
      'Automated tests for billing calculations and database behavior',
    ],
    status: 'Live on Vercel',
    githubUrl: 'https://github.com/anasahamed97/BILLLIVE',
    demoUrl: 'https://billlive.vercel.app/',
    hasCaseStudyPage: true,
    assets: [],
    visual: {
      palette: {
        primary: '#0ea5e9',
        secondary: '#14b8a6',
        accent: '#0369a1',
        glow: 'rgba(20, 184, 166, 0.45)',
      },
      label: 'Healthcare Blue & Teal · Live System',
      orbitRadius: 17.8,
      orbitSpeed: 0.032,
      orbitInclination: -0.07,
      orbitPhase: 2.35,
      size: 0.56,
      geometryType: 'billlive',
    },
  },
]

export const SKILL_CATEGORIES = [
  {
    id: 'languages',
    name: 'Programming Languages',
    items: ['Python', 'JavaScript', 'TypeScript', 'SQL', 'HTML / CSS'],
  },
  {
    id: 'ai-ml',
    name: 'Artificial Intelligence & Machine Learning',
    items: ['Machine Learning', 'NLP (Rule-based & Semantic)', 'ONNX Runtime', 'Sentence Transformers (all-MiniLM-L6-v2)'],
  },
  {
    id: 'genai',
    name: 'Generative AI & LLMs',
    items: ['Retrieval-Augmented Generation (RAG)', 'Google Gemini API', 'Multimodal Extraction', 'Prompt & JSON Schema Design'],
  },
  {
    id: 'backend',
    name: 'Backend Development',
    items: ['FastAPI', 'Pydantic', 'REST APIs', 'Node.js', 'Express.js', 'JWT & bcrypt', 'Vercel Serverless'],
  },
  {
    id: 'databases',
    name: 'Databases',
    items: ['PostgreSQL', 'Supabase', 'Supabase Realtime', 'pgvector (HNSW)', 'Row Level Security (RLS)', 'MySQL'],
  },
  {
    id: 'cv',
    name: 'Computer Vision',
    items: ['Computer Vision (Crop Leaf Diagnosis — in development)'],
  },
  {
    id: 'tools',
    name: 'Development Tools',
    items: ['Git', 'GitHub', 'Vite', 'React', 'Next.js 15', 'Tailwind CSS', 'Recharts', 'Zod', 'Leaflet.js', 'pytest', 'Docker'],
  },
]

export const JOURNEY_MILESTONES = [
  {
    date: '2024 – 2028 (Expected)',
    event: 'B.E. in Computer Science & Engineering (AI & ML)',
    explanation:
      'Third-year (fifth semester) undergraduate at Anjuman Institute of Technology and Management, Bhatkal, studying Data Structures, DBMS, Operating Systems, Computer Networks, and AI/ML.',
    relatedProject: null,
  },
  {
    date: 'Applied AI & Full-Stack Builds',
    event: 'RAG Pipelines, Multimodal LLMs & Backend Systems',
    explanation:
      'Built AutoAssist AI (ONNX CPU embeddings + pgvector RAG + FastAPI), NoticeFlow AI (Gemini API circular-to-calendar extraction), FitHub, and CYBER-QUIZ.',
    relatedProject: 'autoassist',
  },
  {
    date: 'Smart India Hackathon 2026',
    event: 'AI Rural Healthcare Navigator (SIH26133)',
    explanation:
      'Built an individual non-diagnostic healthcare navigation and facility-matching prototype for rural citizens and ASHA workers.',
    relatedProject: 'rural-health',
  },
  {
    date: 'Current Focus',
    event: 'Seeking AI Engineer, ML & GenAI Internships',
    explanation:
      'Looking to contribute to production AI systems, RAG architectures, and Python/FastAPI backend engineering teams.',
    relatedProject: null,
  },
]

export const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'journey', label: 'Journey' },
  { id: 'contact', label: 'Contact' },
]


const SKILL_MATCH_ALIASES = {
  'html / css': ['html', 'css'],
  'nlp (rule-based & semantic)': ['nlp', 'rule-based', 'semantic', 'all-minilm'],
  'sentence transformers (all-minilm-l6-v2)': ['all-minilm', 'sentence transformer', 'onnx'],
  'retrieval-augmented generation (rag)': ['rag', 'retrieval-augmented'],
  'google gemini api': ['gemini'],
  'multimodal extraction': ['multimodal', 'ocr', 'image'],
  'prompt & json schema design': ['json', 'prompt', 'schema'],
  'rest apis': ['fastapi', 'express', 'rest', 'api'],
  'jwt & bcrypt': ['jwt', 'bcrypt', 'auth'],
  'pgvector (hnsw)': ['pgvector', 'hnsw'],
  'row level security (rls)': ['rls', 'row level security'],
  'computer vision (crop leaf diagnosis — in development)': ['computer vision', 'leaf', 'cnn'],
  'next.js 14': ['next.js'],
  'next.js 15': ['next.js 15', 'next.js'],
  'supabase realtime': ['supabase realtime'],
  'tailwind css': ['tailwind'],
  'leaflet.js': ['leaflet'],
}

export function getProjectsForSkill(skillName) {
  if (!skillName) return []
  const key = skillName.toLowerCase().trim()
  const terms = SKILL_MATCH_ALIASES[key] || [key]

  return PROJECTS.filter((project) => {
    const haystack = [
      ...(project.technologies || []),
      ...(project.implementedFeatures || []),
      ...(project.experimentalFeatures || []),
      project.whatIBuilt || '',
      project.shortDescription || '',
    ]
      .join(' ')
      .toLowerCase()

    return terms.some((term) => haystack.includes(term))
  })
}
