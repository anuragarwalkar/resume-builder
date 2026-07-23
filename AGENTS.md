# Agent Memory Bank — Portfolio / Resume Editor

> This file is the single source of truth for any AI agent (GitHub Copilot, Cursor, Claude, Codex, etc.)
> working in this repository. Read it fully before making any changes.

---

## 1. Project Overview

A software-engineer portfolio and resume editor built with React + TypeScript.
It has three modes:

| Mode | What it renders |
|---|---|
| `editor` | Split pane — dark sidebar form editor + live A4 resume preview |
| `preview` | Full-page A4 resume (source for PDF download) |
| `portfolio` | Deployable dark-themed web portfolio (hero, timeline, projects, contact) |

**Backend**: Google Firebase — OAuth login (Google) via Firebase Auth, resume data stored in Cloud Firestore as JSON. Authentication is **required** — unauthenticated users see a login page. Session persists across browser restarts via `browserLocalPersistence`.

---

## 2. Tech Stack

| Concern | Library / Tool |
|---|---|
| UI framework | React 18 + TypeScript |
| Build tool | Vite 8 |
| Styling | **Tailwind CSS v4** via `@tailwindcss/vite` plugin |
| Icons | lucide-react (`Github` / `Linkedin` icons do NOT exist — use `src/components/shared/SocialIcons.tsx`) |
| PDF export | html2pdf.js — **dynamically imported** in `usePdfExport.ts` |
| State | Redux Toolkit (RTK) — `resumeSlice.ts` + `aiSlice.ts`, RTK Query for async |
| Auth | **Firebase Auth** — Google OAuth popup via `AuthContext.tsx` |
| Database | **Cloud Firestore** — resume JSON at `users/{uid}/data/resume` |
| AI integration | **LangChain.js** — `@langchain/openai`, `@langchain/anthropic`, `@langchain/google-genai`, `@langchain/ollama` |
| AI state | RTK slice (`aiSlice.ts`) — provider configs persisted to `localStorage` |
| Animations | framer-motion (installed, available) |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable (installed, not yet wired) |
| Linter | Oxlint (`.oxlintrc.json` at root) |

---

## 3. Repo Structure

```
anuragarwalkar.github.io/
├── AGENTS.md                        ← YOU ARE HERE
├── .env.example                     ← Firebase config template (copy to .env)
├── index.html
├── vite.config.ts                   ← Tailwind v4 plugin registered here
├── src/
│   ├── main.tsx                     ← Entry point, wraps <App /> in AuthProvider + StrictMode
│   ├── App.tsx                      ← Top toolbar + mode switcher + root layout
│   ├── index.css                    ← @import "tailwindcss" + CSS variables + scrollbar
│   ├── App.css                      ← Empty (kept for Vite scaffold compat)
│   │
│   ├── types/
│   │   ├── resume.ts                ← ALL TypeScript interfaces (ResumeData, WorkExperience, etc.)
│   │   └── ai.ts                    ← AI provider types (AIProviderConfig, AISettingsState, ProviderMeta)
│   │
│   ├── data/
│   │   ├── defaultResume.ts         ← Pre-filled sample data (Alex Johnson)
│   │   └── aiProviders.ts           ← Static provider metadata (models, URLs, icons)
│   │
│   ├── store/
│   │   ├── index.ts                 ← Redux store — registers resumeSlice, aiSlice, resumeApi
│   │   ├── resumeSlice.ts           ← RTK slice for resume data
│   │   ├── aiSlice.ts               ← RTK slice for AI provider configs (persisted to localStorage)
│   │   └── resumeApi.ts             ← RTK Query API (Firestore CRUD + public links)
│   │
│   ├── firebase/
│   │   ├── firebaseConfig.ts        ← Firebase app init — exports auth, db, googleProvider
│   │   └── firestoreService.ts      ← saveResume() / loadResume() — Firestore CRUD
│   │
│   ├── services/
│   │   ├── langchainService.ts      ← LangChain factory, model fetching, test connection (lazy-loaded)
│   │   ├── aiStorageService.ts      ← localStorage CRUD for AI provider configs
│   │   └── localSyncService.ts      ← IndexedDB sync for offline resume data
│   │
│   ├── context/
│   │   ├── AuthContext.tsx           ← Firebase Auth provider + useAuth() hook
│   │   └── ResumeContext.tsx         ← Context + useReducer + Firestore load/save integration
│   │
│   ├── hooks/
│   │   ├── usePdfExport.ts           ← exportPdf(elementId, options) — dynamic html2pdf.js import
│   │   ├── useAutoSave.ts            ← Debounced auto-save to Firestore (1.5s)
│   │   ├── useTheme.ts              ← Theme mode (system/dark/light) with localStorage
│   │   ├── useAISettings.ts         ← Container hook for AI provider CRUD + connection testing
│   │   ├── useAISettingsModal.ts    ← Modal form state, validation, model fetching
│   │   └── useProviderCard.ts       ← Presentational hook for provider card component
│   │
│   └── components/
│       ├── shared/
│       │   ├── FormControls.tsx      ← <Input>, <Textarea>, <Button>, <Divider>
│       │   ├── SocialIcons.tsx       ← <GithubIcon>, <LinkedinIcon> (inline SVG — lucide has no these)
│       │   ├── LoginButton.tsx       ← Google sign-in button + user avatar dropdown
│       │   ├── AISettingsModal.tsx   ← AI provider config modal (lazy-loaded via React.lazy)
│       │   └── ProviderCard.tsx      ← Provider list item with status + edit/delete actions
│       │
│       ├── editor/
│       │   ├── EditorSidebar.tsx     ← Icon nav rail (14px wide) + section panel (288px)
│       │   ├── PersonalEditor.tsx    ← name/title/email/phone/location/website/linkedin/github/summary
│       │   ├── ExperienceEditor.tsx  ← accordion list, highlights[], technologies[]
│       │   ├── EducationEditor.tsx   ← accordion list, achievements[]
│       │   ├── SkillsEditor.tsx      ← grouped by category, level 1-5 slider + dots
│       │   ├── ProjectsEditor.tsx    ← accordion list, featured flag (⭐)
│       │   ├── CertificationsEditor.tsx
│       │   └── DesignEditor.tsx      ← 8 theme colors + 6 font families
│       │
│       ├── preview/
│       │   └── ResumePreview.tsx     ← White A4 resume. id="resume-preview" is the PDF target.
│       │
│       └── portfolio/
│           └── PortfolioView.tsx     ← Dark web portfolio. Hero / Experience timeline / Skills / Projects / Education / Certs / Contact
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

### AI Data Model (`src/types/ai.ts`)

```ts
type AIProvider = 'openai' | 'anthropic' | 'google' | 'ollama';

interface AIProviderConfig {
  id; provider: AIProvider; label; apiKey; baseUrl; model;
  isDefault: boolean; isConnected: boolean;
}

interface AISettingsState {
  providers: AIProviderConfig[];
  activeProviderId: string | null;
  settingsModalOpen: boolean;
  availableModels: Record<string, string[]>;   // keyed by "provider:baseUrl"
  modelsFetching: Record<string, boolean>;
}
```

---

## 5. State Management (`src/context/ResumeContext.tsx`)

```ts
// Hook — use anywhere inside <ResumeProvider>
const { resume, dispatch, saveStatus, dataLoading } = useResume();
```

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

### AI State (`src/store/aiSlice.ts`)

```ts
import { useAISettings } from '../hooks/useAISettings';
const { providers, activeProvider, addProvider, testConnection, fetchModels } = useAISettings();
```

Actions: `addProvider`, `updateProvider`, `removeProvider`, `setActiveProvider`,
`setConnectionStatus`, `toggleSettingsModal`, `setAvailableModels`, `setModelsFetching`, `loadProviders`.

All provider configs auto-persist to `localStorage` on every mutation via `aiStorageService.ts`.
API keys are **never** sent to Firebase — they stay in `localStorage` only.

---

## 6. PDF Export (`src/hooks/usePdfExport.ts`)

```ts
const { exportPdf } = usePdfExport();

// Captures the DOM element with that id and saves as PDF
await exportPdf('resume-preview', { filename: 'my-resume.pdf' });
```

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

## 8. Common Coding Patterns & Standards

### Architecture & Logic Rules
- **Functional Programming**: Follow functional programming principles throughout the codebase.
- **Function Length**: Functions must have a **maximum length of 200 lines**.
- **Component Architecture**: Use **container and presentational components** exclusively. Each and every component should have a corresponding custom hook.
- **Data Sharing & State**: Do not do prop drilling. Use **Redux Toolkit (RTK)** only for data sharing.
- **Logic Placement**: All business logic and state management should reside in **Redux Toolkit (RTK)** and **RTK Query**, and then be consumed via **custom hooks**.
- **do not use nested if conditions** use early return make code as flat as possible
- **do not use create duplicate code use DRY** do not use create duplicate code use DRY
### Code Examples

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
| LangChain bundle ~1 MB | Lazy-loaded via `React.lazy` + dynamic `import()` — only fetched when AI settings modal opens |
| AI API keys in localStorage | By design — keys never leave the browser except as direct API calls to providers. Never stored in Firebase. |
| Ollama requires CORS | Users must start Ollama with `OLLAMA_ORIGINS=*` for browser access |
| Anthropic browser access | Requires `anthropic-dangerous-direct-browser-access: true` header |
| AI models auto-fetched | `fetchAvailableModels()` calls each provider's model-list API; falls back to hardcoded list on failure |
| `@anthropic-ai/sdk` node modules | Build warns about externalized `node:fs`, `node:path` etc. — expected, does not affect runtime |
| Firebase config must be in `.env` | Copy `.env.example` → `.env` and fill in your Firebase project credentials |
| Firebase Auth requires a real project | Google OAuth popup won't work without valid Firebase config |
| Firestore data path | Resume stored at `users/{uid}/data/resume` — one doc per user |
| Auto-save debounce | 1.5s after last edit to avoid Firestore write flooding |
| First-time login autofill | Google `displayName`, `email`, `photoURL` → `PersonalInfo` fields (only if empty/default) |
| Sign-out unmounts provider | `ResumeProvider` is only rendered when authenticated — sign-out unmounts it, so no RESET dispatch needed |
| No guest mode | App requires Google OAuth — unauthenticated users see a login page |
| Default resume is empty | `defaultResume` has blank fields — no dummy data (no "Alex Johnson") |
| Auth persistence | `browserLocalPersistence` explicitly set — user stays logged in across browser restarts |

---

## 11. Firebase Auth & Firestore

### Setup
1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Authentication** → **Google** sign-in provider
3. Create a **Cloud Firestore** database (start in test mode or set rules)
4. Copy `.env.example` → `.env` and fill in credentials from Project Settings → General → Your apps

### Architecture
```
main.tsx
  └─ <AuthProvider>          ← listens to onAuthStateChanged
       └─ <App />            ← if !user → <LoginPage />, else ↓
            └─ <ResumeProvider>   ← only mounts when authenticated
                 └─ <AppContent />  ← toolbar + editor/preview/portfolio
```

### Auth patterns
```tsx
// Access auth state anywhere
const { user, signInWithGoogle, signOut } = useAuth();

// user is Firebase User | null
if (user) {
  console.log(user.displayName, user.email, user.photoURL);
}
```

### Firestore patterns
```tsx
// Manual save/load (normally handled by useAutoSave)
import { saveResume, loadResume } from '../firebase/firestoreService';

await saveResume(uid, resumeData);           // writes to users/{uid}/data/resume
const data = await loadResume(uid);          // returns ResumeData | null
```

### Auto-save
- Wired automatically inside `ResumeProvider` via `useAutoSave(resume, user?.uid)`
- Debounces 1.5s after last state change
- User is always authenticated when `ResumeProvider` is mounted
- `saveStatus` exposed via `useResume()`: `'idle' | 'saving' | 'saved' | 'error'`

### Environment variables
All Firebase config is read from `import.meta.env.VITE_FIREBASE_*` — **never hardcode credentials**.

---

## 12. Deployment (GitHub Pages)

- **Owner**: `anuragarwalkar.github.io` — this IS the root GitHub Pages site (no `/base` path needed).
- Build output: `dist/`
- Push `dist/` contents to the `master` branch root, or configure GitHub Actions to deploy on push.
- If ever deploying to a sub-path, set `base: '/repo-name/'` in `vite.config.ts`.
- **Important**: Add Firebase env vars to your CI/CD secrets for production builds.
