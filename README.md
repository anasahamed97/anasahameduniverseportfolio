# Anas Ahamed — AI & ML Engineering Portfolio

Personal portfolio website for **Anas Ahamed**, B.E. Computer Science Engineering (AI & ML) student at Anjuman Institute of Technology and Management, Bhatkal.

## Tech Stack
- **Frontend:** React 18, Vite 6
- **3D Visualization:** Three.js, React Three Fiber (`@react-three/fiber`) (with WebGL fallback & `prefers-reduced-motion` support)
- **Animations & Icons:** Framer Motion, Lucide React
- **Styling:** Custom dark neural CSS architecture (`src/portfolio.css`)

## Key Sections
- **Hero:** Interactive 3D neural network with mouse-responsive parallax, internship availability, and direct links to projects, contact, GitHub, LinkedIn, and Resume PDF.
- **Projects:** Filterable showcase (`All`, `AI & GenAI`, `Full-Stack`) with detailed modal views and verified repository links.
- **About & Journey:** Academic background, engineering focus, and verified milestones.
- **Skills:** Interactive category filter covering AI/ML, Backend, Frontend, Databases, and Developer Workflow.
- **Contact & Footer:** Direct email (`mailto:` + copy-to-clipboard), LinkedIn, GitHub, Resume download, and smooth back-to-top navigation.

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Vercel Deployment
```bash
npm run build
npm run preview
```
Configured with `vercel.json` (`outputDirectory: "dist"`). Import the repository in Vercel and deploy with default Vite settings.
