# NeuralLearn 🧠

NeuralLearn is an AI-powered adaptive learning platform designed to provide personalized study experiences. Built with the MERN stack and leveraging local LLM inference, it transforms traditional study materials into interactive, intelligent learning assets.

## 🚀 Overview

NeuralLearn addresses the challenges of modern education by providing a personalized "Learning DNA" for every student. It integrates video lectures, PDF study tools, and university-specific content into a unified, AI-driven ecosystem.

## 🏗️ Architecture

### System Architecture
```mermaid
graph TD
    User((Student)) <--> Client[React SPA]
    Client <--> API[Express.js API]
    API <--> DB[(MongoDB)]
    API <--> Cache[(Redis)]
    API <--> Storage[(Local Filesystem)]
    API <--> LLM[LM Studio - Local LLM]
    
    subgraph "Local AI Processing"
    LLM
    end
    
    subgraph "Data Layer"
    DB
    Cache
    Storage
    end
```

### Learning Engine Flow
```mermaid
sequenceDiagram
    participant S as Student
    participant C as Client
    participant A as API
    participant L as LLM
    participant D as Data Layer

    S->>C: Upload PDF/Watch Video
    C->>A: Send Data
    A->>D: Store Material
    A->>L: Context Extraction / Indexing
    L-->>A: Structured Insights
    A->>D: Save Learning Context
    A-->>C: Ready for Interaction
    S->>C: Ask Question / Take Quiz
    C->>A: Query + Student Context
    A->>L: Personalized Prompting
    L-->>A: AI Response
    A-->>C: Final Answer
```

## ✨ Key Features

- **Interactive Video Lectures**: AI-assisted playback with timestamped explanations, searchable transcripts, and auto-generated quizzes.
- **Intelligent PDF Study**: Upload textbooks and notes; AI indexes content for Q&A, flashcard generation, and formula extraction.
- **University-Specific Study**: Syllabus mapping, previous year paper analysis, and faculty style alignment.
- **Student Context Engine**: Tracks learning progress (Learning DNA), adapts pacing, and maintains cross-session memory.

## 🛠️ Tech Stack

- **Frontend**: React (Vite, TypeScript, shadcn/ui, Tailwind CSS)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Primary), Redis (Caching)
- **AI**: Local LLM via LM Studio (OpenAI-compatible API)
- **Infrastructure**: Docker Compose

## 🚦 Getting Started

### Prerequisites
- Node.js (v18+)
- Docker & Docker Compose
- [LM Studio](https://lmstudio.ai/) (Running with a model loaded on port 1234)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yshail/neural-learn.git
   cd neural-learn
   ```

2. **Install Dependencies**:
   ```bash
   npm run install:all
   ```

3. **Environment Setup**:
   Create a `.env` file in the `server` directory (refer to `.env.example`):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/neurallearn
   REDIS_URL=redis://localhost:6379
   JWT_SECRET=your_secret_key
   LMSTUDIO_URL=http://localhost:1234/v1
   ```

### Running the Application

1. **Start Databases**:
   ```bash
   npm run docker:up
   ```

2. **Start Dev Servers**:
   ```bash
   npm run dev
   ```
   The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:5000`.

## 📂 Project Structure

```
.
├── client/           # React frontend
├── server/           # Node.js backend
├── docker-compose.yml # MongoDB & Redis config
└── package.json      # Workspace scripts
```

## 📜 License
MIT
