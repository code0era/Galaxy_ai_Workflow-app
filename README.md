
# NextFlow: Multi-Modal AI Workflow Builder 🌌

**NextFlow** is a powerful, Krea.ai-inspired node-based workflow builder designed for the next generation of AI agents. It seamlessly bridges the gap between text-based reasoning and complex multimedia analysis using a high-performance, hybrid-cloud architecture.

## ScreenShots :
<img width="1900" height="875" alt="Screenshot 2026-04-17 125812" src="https://github.com/user-attachments/assets/fb6a3e40-eca3-45da-82af-5403065fe99c" />
<img width="1863" height="872" alt="Screenshot 2026-04-17 130105" src="https://github.com/user-attachments/assets/c1a05639-9107-452b-a44e-a262b36b5cdc" />

<img width="1902" height="939" alt="Screenshot 2026-04-17 131637" src="https://github.com/user-attachments/assets/26084a04-3bd4-41d9-beb0-b49b5f5d2e82" />




## 🏛️ Architecture & Data Flow

NextFlow is built on a **Hybrid-Cloud DAG (Directed Acyclic Graph)** architecture. Every action on the canvas represents a node, and the relationships (edges) define the data flow.

- **The Core Engine:** Built with **Next.js 16**, the application uses a decoupled backend-for-frontend (BFF) pattern to handle complex AI routing.
- **Node Graph Traversal:** When a workflow is executed, the system traverses the nodes from "Sources" (Text/Image/Video) to "Processors" (LLM). It collects the payload from all upstream nodes and bundles them into a single multimodal request.

## 🛠️ How to Build a Workflow

Building an AI agent in NextFlow follows a simple **Input-Logic-Output** pattern:

1.  **Select an Input Stage:** Drag a `Text Node`, `Image Upload`, or `Video Upload` node from the library onto the canvas.
2.  **Define your Logic:** Add a **Gemini 3 Flash** node. This is the brain of your workflow.
3.  **Connect the Dots:** Drag a line from the output (right side) of your input node to the input (left side) of the AI node.
4.  **Instruct the Agent:** Type a "System Prompt" into the AI node (e.g., *"Analyze this image and tell me if its a cat"*).
5.  **Engage:** Click the global **Run Workflow** button to see the magic happen!

### 🗺️ NextFlow System Flowchart
```mermaid
graph TD
    subgraph "Frontend (React Flow Canvas)"
        UI[User Interaction] --> Store[Zustand Store]
        Store --> Graph[Node Graph State]
        Graph --> Trigger[Run Workflow Button]
    end

    subgraph "API Layer (Smart Router)"
        Trigger --> API[Next.js API Route]
        API --> Filter{Multimedia?}
        Filter -- Yes --> Gemini[Gemini 3 Flash]
        Filter -- No --> Groq[Groq LLaMA 3.1]
        Gemini -- Quota 429? --> Fallback[Gemini 1.5 Fallback]
    end

    subgraph "Persistence Layer"
        Gemini --> DB[(Neon PostgreSQL)]
        Groq --> DB
        Fallback --> DB
        DB --> History[Workflow History Panel]
    end

    History --> UI
```

### 🌳 Branch-wise Project Pillars
```mermaid
graph LR
    NextFlow((NextFlow Core)) --> AI[AI Intelligence]
    NextFlow --> SEC[Security & Auth]
    NextFlow --> INF[Infrastructure]
    NextFlow --> UI_SYS[Node System]
    NextFlow --> MEDIA[Media Pipeline]

    AI --> G3[Gemini 3 Flash]
    AI --> L3[LLaMA 3.1 Groq]
    
    SEC --> CLK[Clerk Integration]
    SEC --> PRT[Protected Routes]

    INF --> PRM[Prisma ORM]
    INF --> DB[(Neon PostgreSQL)]

    UI_SYS --> RF[React Flow Canvas]
    UI_SYS --> ZST[Zustand State]

    MEDIA --> TRN[Transloadit Cloud]
    MEDIA --> UPY[Uppy Media UI]
```

## 🧠 Smart AI Routing Logic

The AI execution layer in `/api/execute` implements a **High-Availability Failover Strategy**:
1. **Primary Route:** Attempts execution using **Gemini 3 Flash** for superior vision/video analysis.
2. **Quota Failover:** If a primary model hits a rate limit (429), the system automatically cycles through fallback Gemini models (1.5 Flash, 1.5 Pro).
3. **Emergency Fallback:** In the event of total Google AI exhaustion, the system pivots to **Groq (LLaMA 3.1)** for instant text-based analysis to ensure the workflow doesn't stall.

## 📁 Media Transformation Pipeline

NextFlow uses a professional-grade media pipeline to handle large files:
- **Transloadit Integration:** Images and videos are processed in the cloud before hitting the AI. This allows for future features like automated cropping and frame-by-frame video extraction.
- **Uppy Uploader:** Provides a seamless, resumable upload experience directly from the node.

## 🚀 Key Features

- **Multi-Modal AI Master:** Intelligent routing between Gemini (Vision/Video) and Groq (Instant Text).
- **Universal Media Pipeline:** Professional-grade handling of images and videos via Transloadit.
- **Node-Based Canvas:** Intuitive React Flow interface with specialized nodes (Text, Image, Video, LLM, etc.).
- **State Persistence:** Local Undo/Redo (via Zundo) and cloud-ready database persistence (via Neon & Prisma).
- **History Panel:** Real-time logging of every AI run, including duration, status, and source tracking.

## 🛠️ Tech Stack

- **Framework:** Next.js 16 (App Router)
- **AI Engines:** Google Gemini 1.5/2.0, Meta LLaMA 3.1 (via Groq)
- **Database:** Prisma ORM, Neon (PostgreSQL)
- **Auth:** Clerk (Secures all workflow routes)
- **Media:** Uppy, Transloadit
- **State:** Zustand, Zundo (Time-travel state)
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
   ```bash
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
Built with ❤️||Shubham Yadav||CodeEra Product
