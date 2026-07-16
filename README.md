# Portfolio/Resume Editor — Project Memory Bank

## Project Identity
- **Repo**: `anuragarwalkar.github.io` (GitHub Pages site)
- **Path**: `/Users/anurag.arwalkar/Documents/personal-projects/anuragarwalkar.github.io`
- **Purpose**: Full-featured software engineer portfolio + resume editor with live preview, PDF export, and deployable web portfolio view.

## Tech Stack
| Layer | Choice |
|---|---|
| Framework | React 18 + TypeScript (Vite) |
| Styling | Tailwind CSS v4 via `@tailwindcss/vite` plugin |
| Routing | react-router-dom |
| Animations | framer-motion |
| Drag & Drop | @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities |
| Icons | lucide-react |
| PDF Export | html2pdf.js (dynamic import, FE-only, no backend) |
| State | React Context + useReducer (ResumeContext) |

## Key Architecture Decisions
- **No backend** — all data is in-memory (React state), importable/exportable as JSON
- **PDF is rendered from the DOM** — `#resume-preview` element is the source; html2pdf.js clones it
- **Two output modes**: (1) PDF download, (2) deployable static web portfolio page
- **Three app views**: `editor` (split: sidebar + preview), `preview` (full resume), `portfolio` (web portfolio)
- **State shape** lives in `src/types/resume.ts` — `ResumeData` is the root type
- **Tailwind v4** uses `@import "tailwindcss"` in CSS, NOT `@tailwind base/components/utilities` directives

## Directory Structure
```
src/
  types/resume.ts              # All TypeScript interfaces
  data/defaultResume.ts        # Sample resume (Alex Johnson)
  context/ResumeContext.tsx    # Context + useReducer + all Action types
  hooks/usePdfExport.ts        # PDF export hook (dynamic import of html2pdf.js)
  components/
    shared/FormControls.tsx    # Input, Textarea, Button, Divider
    editor/
      EditorSidebar.tsx        # Left sidebar with nav rail + section panels
      PersonalEditor.tsx
      ExperienceEditor.tsx
      EducationEditor.tsx
      SkillsEditor.tsx
      ProjectsEditor.tsx
      CertificationsEditor.tsx
      DesignEditor.tsx         # Theme color + font family pickers
    preview/
      ResumePreview.tsx        # A4 white resume (id="resume-preview" for PDF)
    portfolio/
      PortfolioView.tsx        # Full-page web portfolio (hero, timeline, projects)
  App.tsx                      # Mode switcher + top toolbar + routing
  main.tsx
  index.css                    # @import "tailwindcss" + CSS variables + scrollbar
```

## ResumeData Shape
```ts
{
  personal: { name, title, email, phone, location, website, linkedin, github, summary, avatar }
  experience: WorkExperience[]  // { id, company, role, startDate, endDate, current, location, description, highlights[], technologies[] }
  education: Education[]        // { id, institution, degree, field, startDate, endDate, gpa, achievements[] }
  skills: Skill[]               // { id, name, level(1-5), category }
  projects: Project[]           // { id, name, description, technologies[], liveUrl, githubUrl, highlights[], featured }
  certifications: Certification[] // { id, name, issuer, date, credentialUrl, expiryDate }
  themeColor: string            // hex color
  fontFamily: string
}
```

## Context Actions (ResumeContext)
- `SET_PERSONAL`, `ADD/UPDATE/DELETE_EXPERIENCE`, `REORDER_EXPERIENCE`
- `ADD/UPDATE/DELETE_EDUCATION`, `ADD/UPDATE/DELETE_SKILL`
- `ADD/UPDATE/DELETE_PROJECT`, `ADD/UPDATE/DELETE_CERTIFICATION`
- `SET_THEME_COLOR`, `SET_FONT_FAMILY`, `LOAD_RESUME`, `RESET`

## PDF Export
- Hook: `usePdfExport()` → `exportPdf(elementId, options)`
- Target element: `id="resume-preview"` in `ResumePreview.tsx`
- html2pdf.js is dynamically imported to avoid SSR issues
- Settings: A4, portrait, 2x scale, jpeg quality 0.98

## Design System
- Dark editor UI: `#0f0f14` bg, `#16161d` sidebar, `#2d2d3d` borders
- CSS vars: `--editor-bg`, `--sidebar-bg`, `--panel-bg`, `--accent`, `--text-primary`, etc.
- Resume preview: white bg, clean typography, accent color applied dynamically via inline style
- Theme colors: Indigo (#6366f1), Violet, Blue, Cyan, Emerald, Rose, Amber, Slate
- Fonts: Inter, Georgia, Merriweather, Roboto, Lato, Playfair Display

## App Modes (AppMode)
- `editor`: 3-column layout — EditorSidebar (left) + ResumePreview (center/right)
- `preview`: Full-screen ResumePreview with download button
- `portfolio`: Full-page PortfolioView (web-deployable version)

## Import/Export
- Export: JSON download of full `ResumeData` from EditorSidebar
- Import: JSON file upload → `LOAD_RESUME` action

## Build & Dev
```bash
npm run dev      # Vite dev server on localhost:5173
npm run build    # Production build to dist/
npm run preview  # Preview production build
```

## Deployment
- Target: GitHub Pages (`anuragarwalkar.github.io`)
- Build output: `dist/` folder
- For subfolder deploys, set `base` in `vite.config.ts`

## Linter
- Oxlint (selected during scaffold, config in `.oxlintrc.json`)

## Common Patterns
- All editor sub-components call `useResume()` directly — no prop drilling
- Accordion expand/collapse with local `useState` in each editor
- `id` generation: `\`${type}-${Date.now()}\`` (e.g. `exp-1720000000000`)
- Skill levels 1-5 map to: Beginner, Elementary, Intermediate, Advanced, Expert
