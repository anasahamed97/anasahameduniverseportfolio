# Anas Ahamed — The Universe

An interactive 3D portfolio that turns my engineering work, projects, skills, and learning journey into an explorable universe.

**Built by:** Anas Ahamed · B.E. Computer Science & Engineering (AI & ML)  
**Institution:** Anjuman Institute of Technology and Management, Bhatkal  
**Focus:** AI/ML engineering, RAG systems, GenAI, and backend development

---

## Explore

The portfolio has two ways to explore the same verified portfolio content:

- **3D Universe** — navigate a WebGL scene, inspect project stars, and open contextual information panels.
- **Recruiter Mode** — a fast, conventional portfolio view with projects, skills, education, and contact information. It is also used as a fallback when WebGL is unavailable.

> The project is an evolving personal portfolio. Project statuses and implementation notes are labelled in the interface so that work in progress and experimental features are not presented as production-ready.

## Features

### Interactive 3D experience
- A central black-hole-inspired identity hub with a custom GLSL shader, animated accretion disk, and photon-ring effect.
- Project stars positioned in an explorable 3D scene, with hover states, selection, and camera focus transitions.
- Orbit controls, overview reset, project navigation, and a minimap on larger screens.
- Intro sequence and optional ambient audio / interface sound effects, with mute and volume controls.
- Automatic graphics-quality selection with manual High, Medium, and Low options.

### Portfolio content
- Project case studies with problem statements, implementation summaries, technology stacks, and project status.
- Interactive skill categories that highlight related projects.
- Education and engineering journey timeline.
- Contact links, GitHub, LinkedIn, and resume access.
- Dedicated Recruiter Mode for a simpler, quicker-to-scan experience.

### Ask the Universe
A portfolio Q&A interface that retrieves answers from the site's curated portfolio knowledge base.

- Uses **Xenova/all-MiniLM-L6-v2** through Hugging Face Transformers.js for optional in-browser semantic retrieval.
- Loads the quantized Q8 ONNX model on demand (approximately 23 MB); embeddings are generated and cached in the current browser session.
- Uses keyword and tag retrieval as a lightweight fallback if the model is not loaded or cannot run.
- Returns a no-answer response when relevant verified portfolio information is not found.

This is retrieval-based portfolio search, not a hosted generative-AI chatbot. It does not require a paid inference API.

### Accessibility and resilience
- Recruiter Mode fallback when WebGL is unavailable or fails to initialize.
- Reduced-motion preference support for motion-sensitive visitors.
- Compact viewport handling and mobile navigation.
- Graphics-quality controls for different devices.

## Featured Projects

The portfolio currently includes these projects:

| Project | Focus | Status shown in portfolio |
|---|---|---|
| [AutoAssist AI](https://github.com/anasahamed97/Autoassist-AI) | Automotive diagnostics, FastAPI, ONNX embeddings, RAG, Supabase pgvector | Live demo |
| AgriConnect AI | Crop-leaf diagnosis and agronomy guidance | In development |
| TruthGuard AI | Misinformation and deepfake verification workflows | In development |
| [AI Rural Healthcare Navigator](https://github.com/anasahamed97/AI-Rural-Healthcare-Navigator) | Multilingual service extraction and healthcare-facility navigation | Prototype complete |
| [FitHub](https://github.com/anasahamed97/fithub) | Gym management and full-stack application development | Implemented |
| [NoticeFlow AI](https://github.com/anasahamed97/NOTICEFLOW-AI) | Circular/PDF extraction and calendar-event generation | Live demo |
| [CYBER-QUIZ](https://github.com/anasahamed97/CYBER-QUIZ) | Quiz platform, authentication, and MySQL | Implemented |

Project descriptions, links, and statuses are maintained in `src/data/portfolioData.js`. Some projects are intentionally marked as in development or experimental; those labels should be treated as the source of truth.

## Tech Stack

| Area | Technologies |
|---|---|
| UI | React 18, JavaScript, custom CSS |
| Build tooling | Vite 6 |
| 3D rendering | Three.js, React Three Fiber |
| Animation | Framer Motion |
| Icons | Lucide React |
| 3D shaders | GLSL / Three.js ShaderMaterial |
| In-browser semantic retrieval | Hugging Face Transformers.js, Xenova/all-MiniLM-L6-v2, ONNX Runtime Web |
| Deployment configuration | Vercel |

## Getting Started

### Requirements
- Node.js (current LTS recommended)
- npm
- A modern browser with WebGL support for the 3D experience

### Run locally

```bash
git clone https://github.com/anasahamed97/anasahameduniverseportfolio.git
cd anasahameduniverseportfolio
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

### Production build

```bash
npm run build
npm run preview
```

The production output is generated in `dist/`.

## Useful Routes and Controls

- `/` — opens the 3D Universe when WebGL is available.
- `/recruiter` — opens Recruiter Mode.
- `/?mode=recruiter` — alternate Recruiter Mode URL.
- `?debug` — displays the FPS readout in the 3D experience.

In the 3D view:
- Drag to orbit the scene.
- Scroll or pinch to zoom.
- Select a project star to inspect its case study.
- Select the central black hole to open the identity / about panel.
- Press `R` to reset the camera and `Escape` to close the active panel.
- Use the quality selector to switch between Auto, High, Medium, and Low.

## Project Structure

```text
src/
├── components/
│   ├── universe/       # 3D scene, camera, black hole, project stars, intro and minimap
│   ├── panels/         # Project, skills, journey, contact and Ask the Universe panels
│   └── recruiter/      # Accessible, conventional portfolio view
├── data/
│   ├── portfolioData.js
│   └── knowledgeCorpus.js
├── utils/              # Environment checks, audio and Ask the Universe retrieval
├── App.jsx
└── universe.css
```

## Deployment

The repository includes a `vercel.json` configuration with:
- Build command: `npm run build`
- Output directory: `dist`
- SPA rewrite to `index.html` for client-side routes such as `/recruiter`

To deploy, import this repository into Vercel and use the default Vite build settings.

## Notes

- The first semantic Ask the Universe query may need to download the model. If model loading fails, keyword/tag retrieval remains available.
- The 3D scene is more demanding than Recruiter Mode. Visitors on low-powered devices can choose a lower graphics quality or use Recruiter Mode.
- No backend server or paid AI API is required for the portfolio's core experience.
- Do not commit API keys, credentials, or local environment files.

## Connect

- **GitHub:** [anasahamed97](https://github.com/anasahamed97)
- **LinkedIn:** [Anas Ahamed](https://www.linkedin.com/in/anas-ahamed-465ab5270/)
- **Email:** [anasahamed438@gmail.com](mailto:anasahamed438@gmail.com)

---

*Designed and developed by Anas Ahamed.*
