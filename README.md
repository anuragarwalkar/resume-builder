# zapCV — AI-Powered Resume & Portfolio Builder

zapCV is a completely free, highly customizable, and powerful professional AI-driven CV and resume builder. It allows you to instantly generate and improve your resume using your preferred AI models (OpenAI, Anthropic, Gemini, or local Ollama). You can seamlessly edit your resume offline, export pixel-perfect PDFs, or share it as a live professional web portfolio.

## ✨ Features

- **AI Resume Generation & Enhancement**: 
  - Generate a perfectly formatted resume from scratch just by describing your experience.
  - Smart content generation and improvement for summaries, work experience bullet points, and more (powered by LangChain and Zod).
- **Bring Your Own AI**: Connect directly to OpenAI, Anthropic, Google Gemini, or run entirely locally with Ollama. API keys never leave your browser.
- **Offline-First Architecture**: Work on your resume seamlessly without an internet connection. Your data is saved locally via IndexedDB and syncs to the cloud automatically when you're back online.
- **Three Distinct Views**:
  - `Editor`: Split-pane dark mode editor with a live A4 preview.
  - `Preview`: Full-page A4 resume view (what you see is what you get for PDF).
  - `Portfolio`: A deployable, dark-themed web portfolio showcasing your work, timeline, and projects.
- **PDF Export**: Generate high-quality, pixel-perfect PDFs directly from the browser (no backend required).
- **Cloud Sync**: Log in with Google to automatically save your resume to the cloud. Your progress is synced securely and available across devices.
- **Shareable Live Portfolio**: Generate a public, custom URL to instantly share your live portfolio web page with recruiters or clients.

## 🛠️ Tech Stack

This project is built using modern frontend technologies:

- **Framework**: React 18 + TypeScript (Vite)
- **Styling**: Tailwind CSS v4
- **State Management**: Redux Toolkit (RTK) & RTK Query
- **Authentication & DB**: Firebase Auth + Cloud Firestore
- **AI Integration**: LangChain.js + Zod for strict structured JSON outputs
- **PDF Generation**: `html2pdf.js` (client-side)
- **Icons**: `lucide-react`

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- A Firebase project (for Auth and Firestore)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/anuragarwalkar/resume-builder.git
   cd resume-builder
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy `.env.example` to `.env` and fill in your Firebase configuration:
   ```bash
   cp .env.example .env
   ```
   Add your Firebase details:
   ```env
   VITE_FIREBASE_API_KEY="..."
   VITE_FIREBASE_AUTH_DOMAIN="..."
   VITE_FIREBASE_PROJECT_ID="..."
   VITE_FIREBASE_STORAGE_BUCKET="..."
   VITE_FIREBASE_MESSAGING_SENDER_ID="..."
   VITE_FIREBASE_APP_ID="..."
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

## 🏗️ Architecture Highlights

- **Client-Side Processing**: The PDF is rendered directly from the DOM, avoiding complex server-side headless browsers.
- **Zod + LangChain**: Ensures the AI outputs conform strictly to the application's internal data model (`ResumeData`) via `.withStructuredOutput()`.
- **Debounced Cloud Saves**: The app utilizes debounced auto-saving to Firestore to prevent write-flooding while maintaining a seamless user experience.

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
