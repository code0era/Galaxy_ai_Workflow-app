# NextFlow: Multi-Modal AI Workflow Builder 🌌

**NextFlow** is a powerful, Krea.ai-inspired node-based workflow builder designed for the next generation of AI agents. It seamlessly bridges the gap between text-based reasoning and complex multimedia analysis using a high-performance, hybrid-cloud architecture.

![Hero Screenshot](https://raw.githubusercontent.com/code0era/FOG-GRID-GAME/main/screenshot.png) *(Placeholder - Update after push)*

## 🚀 Key Features

- **Multi-Modal AI Master:** Intelligent routing between **Gemini 3 Flash** (Vision/Video) and **Groq LLaMA 3.1** (Instant Text).
- **Universal Media Pipeline:** Professional-grade handling of images and videos via a single, robust Transloadit integration.
- **Node-Based Canvas:** Intuitive React Flow interface with 6+ specialized nodes (Text, Image, Video, Crop, LLM, Extract).
- **Agentic Logic:** Custom system instructions and real-time execution reporting.
- **State Persistence:** Local Undo/Redo (via Zundo) and cloud-ready database persistence (via Neon & Prisma).
- **Focus Mode:** Collapsible sidebars for an immersive, distraction-free creative experience.

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router)
- **AI Engines:** Google Gemini 3 Flash, Meta LLaMA 3.1 (via Groq)
- **Database:** Prisma ORM, Neon (PostgreSQL)
- **Auth:** Clerk
- **Media:** Uppy, Transloadit
- **State:** Zustand, Zundo
- **Canvas:** @xyflow/react

## 🏁 Getting Started

### Prerequisites

- Node.js 22.x or later
- A Google AI Studio API Key (for Gemini)
- A Groq API Key
- A Clerk Account (for Auth)
- A Transloadit Account (for Media Uploads)

### Installation

1. Clone the repository:
   ```bash
   git clone [your-repo-url]
   cd nextflow
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables in `.env`:
   ```env
   DATABASE_URL=
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
   CLERK_SECRET_KEY=
   GOOGLE_API_KEY=
   GROQ_API_KEY=
   NEXT_PUBLIC_TRANSLOADIT_KEY=
   NEXT_PUBLIC_TRANSLOADIT_TEMPLATE_ID=
   TRANSLOADIT_SECRET=
   ```

4. Push the Prisma schema:
   ```bash
   npx prisma db push
   ```

5. Run the development server:
   ```bash
   npm run dev
   ```

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---
Built with ❤️ by [Your Name/Username]
