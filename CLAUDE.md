# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

NeuralLearn is an AI-powered adaptive learning platform built with the MERN stack and local LLM inference. It provides personalized study experiences through interactive video lectures, intelligent PDF study tools, university-specific content, and an individual student context engine.

## Tech Stack

- **Frontend:** React (Vite + TypeScript) with shadcn/ui + Tailwind CSS
- **Backend:** Node.js + Express.js (REST API, WebSocket for live AI chat, JWT auth, file upload)
- **Database:** MongoDB (Docker), Redis (Docker) for caching
- **AI:** Local LLM via LM Studio (OpenAI-compatible API)
- **File Storage:** Local filesystem (uploads directory)
- **Infrastructure:** Docker Compose (MongoDB + Redis + app services)

## Repo Structure (Monorepo)

```
/client   — React frontend (Vite + TypeScript + shadcn/ui)
/server   — Node.js + Express backend
docker-compose.yml
```

## Architecture (5 Layers)

1. **Client Layer** — React SPA with video player, PDF viewer, and dashboard
2. **API Layer** — Express REST API + WebSocket + JWT authentication
3. **AI Processing Layer** — LM Studio local LLM, prompt templates, context management, vector search
4. **Data Layer** — MongoDB, local filesystem, Redis cache, student sessions
5. **Infra/DevOps** — Docker Compose

## Core Features

1. **Interactive Video Lectures** — AI-assisted video playback with timestamped explanations, auto-generated quizzes, searchable transcripts, chapter bookmarks
2. **Intelligent PDF Study** — Upload textbooks/notes/papers; AI indexes content for Q&A, flashcard generation, cross-referencing, formula extraction
3. **University-Specific Study** — Syllabus mapping from PDFs, previous year paper analysis, faculty style alignment, semester/batch tracking
4. **Student Context Engine** — Learning DNA tracking (time-on-topic, quiz scores, struggle areas), adaptive pacing, cross-session memory via MongoDB, goal-aware study planning

## Development Commands

```bash
# Start all services (MongoDB, Redis, app)
docker compose up

# Frontend dev
cd client && npm run dev

# Backend dev
cd server && npm run dev

# Python virtual environment (for scripts/tools)
python3 -m venv .venv && source .venv/bin/activate
```

## Git Conventions

- Commit frequently with small, focused commits
- Single-line commit messages, no co-author tags
- No `--no-verify` or `--amend` unless explicitly requested

## Conventions

- Always use `.venv` for Python packages — never install globally
- This is a local-only project — no cloud services (no AWS, no Atlas)
- AI integration uses LM Studio's OpenAI-compatible API (localhost)
- JWT for authentication (email/password)
- WebSocket for real-time AI chat
- Local filesystem for file storage (PDFs, videos)
