# Agent Memory Bank — Portfolio / Resume Editor

> This file is the single source of truth for any AI agent (GitHub Copilot, Cursor, Claude, Codex, etc.)
> working in this repository. Read it fully before making any changes.

---

## 1. Project Overview

A **fully client-side** software-engineer portfolio and resume editor built with React + TypeScript.
It has three modes:

| Mode | What it renders |
|---|---|
| `editor` | Split pane — dark sidebar form editor + live A4 resume preview |
| `preview` | Full-page A4 resume (source for PDF download) |
| `portfolio` | Deployable dark-themed web portfolio (hero, timeline, projects, contact) |

**There is no backend.** All data lives in React state, can be exported/imported as JSON.

---

## 2. Tech Stack

| Concern | Library / Tool |
|---|---|
| UI framework | React 18 + TypeScript |
| Build tool | Vite 8 |
| Styling | **Tailwind CSS v4** via `@tailwindcss/vite` plugin |
| Icons | lucide-react (`Github` / `Linkedin` icons do NOT exist — use `src/components/shared/SocialIcons.tsx`) |
| PDF export | html2pdf.js — **dynamically imported** in `usePdfExport.ts` |
| State | React Context + `useReducer` — `ResumeContext.tsx` |
| Animations | framer-motion (installed, available) |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable (installed, not yet wired) |
| Linter | Oxlint (`.oxlintrc.json` at root) |

---

## 3. Repo Structure

```
anuragarwalkar.github.io/
├── AGENTS.md                        ← YOU ARE HERE
├── index.html
├── vite.config.ts                   ← Tailwind v4 plugin registered here
├── src/
│   ├── main.tsx                     ← Entry point, renders <App /> wrapped in StrictMode
│   ├── App.tsx                      ← Top toolbar + mode switcher + root layout
│   ├── index.css                    ← @import "tailwindcss" + CSS variables + scrollbar
│   ├── App.css                      ← Empty (kept for Vite scaffold compat)
│   │
│   ├── types/
│   │   └── resume.ts                ← ALL TypeScript interfaces (ResumeData, WorkExperience, etc.)
│   │
│   ├── data/
│   │   └── defaultResume.ts         ← Pre-filled sample data (Alex Johnson)
│   │
│   ├── context/
│   │   └── ResumeContext.tsx        ← Context + useReducer + Action union type
│   │
│   ├── hooks/
│   │   └── usePdfExport.ts          ← exportPdf(elementId, options) — dynamic html2pdf.js import
│   │
│   └── components/
│       ├── shared/
│       │   ├── FormControls.tsx     ← <Input>, <Textarea>, <Button>, <Divider>
│       │   └── SocialIcons.tsx      ← <GithubIcon>, <LinkedinIcon> (inline SVG — lucide has no these)
│       │
│       ├── editor/
│       │   ├── EditorSidebar.tsx    ← Icon nav rail (14px wide) + section panel (288px)
│       │   ├── PersonalEditor.tsx   ← name/title/email/phone/location/website/linkedin/github/summary
│       │   ├── ExperienceEditor.tsx ← accordion list, highlights[], technologies[]
│       │   ├── EducationEditor.tsx  ← accordion list, achievements[]
│       │   ├── SkillsEditor.tsx     ← grouped by category, level 1-5 slider + dots
│       │   ├── ProjectsEditor.tsx   ← accordion list, featured flag (⭐)
│       │   ├── CertificationsEditor.tsx
│       │   └── DesignEditor.tsx     ← 8 theme colors + 6 font families
│       │
│       ├── preview/
│       │   └── ResumePreview.tsx    ← White A4 resume. id="resume-preview" is the PDF target.
│       │
│       └── portfolio/
│           └── PortfolioView.tsx    ← Dark web portfolio. Hero / Experience timeline / Skills / Projects / Education / Certs / Contact
```

---

## 4. Data Model (`src/types/resume.ts`)

```ts
// Root type — the entire application state
interface ResumeData {
  personal:       PersonalInfo;
  experience:     WorkExperience[];
  education:      Education[];
  skills:         Skill[];
  projects:       Project[];
  certifications: Certification[];
  themeColor:     string;   // hex, e.g. "#6366f1"
  fontFamily:     string;   // e.g. "Inter"
}

interface PersonalInfo {
  name; title; email; phone; location; website; linkedin; github; summary; avatar;
}

interface WorkExperience {
  id; company; role; startDate; endDate; current: boolean;
  location; description; highlights: string[]; technologies: string[];
}

interface Education {
  id; institution; degree; field; startDate; endDate; gpa; achievements: string[];
}

interface Skill {
  id; name; level: 1|2|3|4|5; category: string;
}

interface Project {
  id; name; description; technologies: string[];
  liveUrl; githubUrl; highlights: string[]; featured: boolean;
}

interface Certification {
  id; name; issuer; date; credentialUrl; expiryDate;
}

// View modes
type AppMode = 'editor' | 'preview' | 'portfolio';

// Editor nav sections
type EditorSection =
  | 'personal' | 'summary' | 'experience' | 'education'
  | 'skills' | 'projects' | 'certifications' | 'design';
```

---

## 5. State Management (`src/context/ResumeContext.tsx`)

```ts
// Hook — use anywhere inside <ResumeProvider>
const { resume, dispatch } = useResume();

// All dispatched action types:
{ type: 'SET_PERSONAL',          payload: Partial<PersonalInfo> }
{ type: 'ADD_EXPERIENCE',        payload: WorkExperience }
{ type: 'UPDATE_EXPERIENCE',     payload: WorkExperience }
{ type: 'DELETE_EXPERIENCE',     payload: string }       // id
{ type: 'REORDER_EXPERIENCE',    payload: WorkExperience[] }
{ type: 'ADD_EDUCATION',         payload: Education }
{ type: 'UPDATE_EDUCATION',      payload: Education }
{ type: 'DELETE_EDUCATION',      payload: string }
{ type: 'ADD_SKILL',             payload: Skill }
{ type: 'UPDATE_SKILL',          payload: Skill }
{ type: 'DELETE_SKILL',          payload: string }
{ type: 'ADD_PROJECT',           payload: Project }
{ type: 'UPDATE_PROJECT',        payload: Project }
{ type: 'DELETE_PROJECT',        payload: string }
{ type: 'ADD_CERTIFICATION',     payload: Certification }
{ type: 'UPDATE_CERTIFICATION',  payload: Certification }
{ type: 'DELETE_CERTIFICATION',  payload: string }
{ type: 'SET_THEME_COLOR',       payload: string }
{ type: 'SET_FONT_FAMILY',       payload: string }
{ type: 'LOAD_RESUME',           payload: ResumeData }   // full replace (JSON import)
{ type: 'RESET' }                                        // back to defaultResume
```

---

## 6. PDF Export (`src/hooks/usePdfExport.ts`)

```ts
const { exportPdf } = usePdfExport();

// Captures the DOM element with that id and saves as PDF
await exportPdf('resume-preview', { filename: 'my-resume.pdf' });
```

- html2pdf.js is **dynamically imported** (`await import('html2pdf.js')`) — never statically imported.
- The target element **must be in the DOM** when `exportPdf` is called.
- Settings: A4, portrait, jpeg quality 0.98, html2canvas scale 2.
- The `margin`, `image.type`, and `jsPDF.orientation` options use `as const` to satisfy TypeScript types.

---

## 7. Design System

### Editor UI (dark chrome)
| Token | Value |
|---|---|
| App background | `#0f0f14` |
| Sidebar background | `#16161d` |
| Panel background | `#1e1e28` |
| Border | `#2d2d3d` |
| Text primary | `#f1f5f9` (slate-100) |
| Text secondary | `#94a3b8` (slate-400) |
| Accent (default) | `#6366f1` (indigo-600) |

### Tailwind v4 rules
- Use `@import "tailwindcss"` in CSS — **NOT** `@tailwind base/components/utilities`.
- Plugin registered in `vite.config.ts`: `import tailwindcss from '@tailwindcss/vite'`.
- No `tailwind.config.js` file exists or is needed.

### Theme colors (selectable in DesignEditor)
`#6366f1` (Indigo) · `#8b5cf6` (Violet) · `#3b82f6` (Blue) · `#06b6d4` (Cyan)
`#10b981` (Emerald) · `#f43f5e` (Rose) · `#f59e0b` (Amber) · `#475569` (Slate)

### Resume preview (white A4)
- The accent color is applied **via inline styles** using `resume.themeColor`.
- The `id="resume-preview"` div is the PDF capture target — **never rename this id**.
- Font is applied as `style={{ fontFamily: resume.fontFamily }}` on the root element.

### Portfolio view (dark web page)
- Background: `#080810`
- Accent glow via `radial-gradient` using `themeColor` with opacity.
- Sections: Hero → Experience timeline → Skills bars → Featured projects → Other projects → Education → Certifications → Contact footer.

---

## 8. Common Coding Patterns

```tsx
// Every editor component — no prop drilling, direct context access
const { resume, dispatch } = useResume();

// Updating a nested list item (immutable)
dispatch({ type: 'UPDATE_EXPERIENCE', payload: { ...exp, role: newValue } });

// Accordion pattern in editor lists
const [expanded, setExpanded] = useState<string | null>(items[0]?.id ?? null);
const toggle = (id: string) => setExpanded(prev => prev === id ? null : id);

// ID generation for new items
const newItem = { id: `exp-${Date.now()}`, ... };

// Inline SVG social icons (NOT lucide-react)
import { GithubIcon, LinkedinIcon } from '../shared/SocialIcons';
<GithubIcon style={{ width: 15, height: 15 }} />

// Date display helper (used in both preview + portfolio)
function formatDate(dateStr: string) {
  const [year, month] = dateStr.split('-');
  return new Date(+year, +month - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}
```

---

## 9. Commands

```bash
npm run dev       # Vite dev server → http://localhost:5173
npm run build     # TypeScript check + production build → dist/
npm run preview   # Serve dist/ locally
```

---

## 10. Known Gotchas & Decisions

| Issue | Decision |
|---|---|
| `lucide-react` has no `Github` or `Linkedin` icon | Use `<GithubIcon>` / `<LinkedinIcon>` from `src/components/shared/SocialIcons.tsx` |
| html2pdf.js types are strict | Use `as const` on `margin`, `image.type`, `jsPDF.orientation` |
| Tailwind v4 has no config file | All customization is in `index.css` via CSS variables |
| `App.css` exists but is empty | Required by Vite scaffold, safe to leave empty |
| `react-router-dom` is installed | Not yet used — mode switching is done with local `useState` in `App.tsx` |
| `framer-motion` is installed | Not yet applied — available for future animation enhancement |
| `@dnd-kit/*` is installed | Not yet wired — available for drag-to-reorder experience/projects lists |
| Build warning: chunk > 500 kB | html2pdf.js chunk — already lazy-loaded, expected and acceptable |

---

## 11. Deployment (GitHub Pages)

- **Owner**: `anuragarwalkar.github.io` — this IS the root GitHub Pages site (no `/base` path needed).
- Build output: `dist/`
- Push `dist/` contents to the `master` branch root, or configure GitHub Actions to deploy on push.
- If ever deploying to a sub-path, set `base: '/repo-name/'` in `vite.config.ts`.
