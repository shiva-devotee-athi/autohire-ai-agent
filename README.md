# AutoHire — Autonomous Candidate Screening Agent

An AI recruiting agent that reads a resume, reasons over open job postings, scores fit, and either drafts outreach or pauses for human approval — with every decision it makes logged and visible, not hidden behind a single black-box prompt.

Built to explore **Agentic AI** in a production-style setting: real tool-calling loops, a real database, and a real human-in-the-loop approval step, instead of a static "send resume to GPT, get a summary back" wrapper.

---

## Why this exists

Manual resume screening doesn't scale — recruiters spend hours matching resumes against openings, scoring fit by hand, and writing near-identical outreach emails one at a time. That's exactly the kind of repetitive, well-defined decision loop agentic systems are good at automating.

**The goal wasn't just "call an LLM."** It was to build a system that:
- **Reasons in multiple steps**, not one static prompt → response
- **Decides which tool to use and when**, rather than following a hardcoded sequence
- Is **fully auditable** — every tool call and its result is logged, so the agent's reasoning is inspectable, not a black box
- Keeps a **human in control** of the one step that actually matters: whether an email goes out

The result is a system that removes the repetitive first pass entirely and only surfaces borderline cases to a human — the kind of automation that directly cuts screening time without cutting oversight.

---

## How it works

```
Resume submitted
      │
      ▼
┌─────────────────────────────────────────────┐
│              Agent reasoning loop            │
│                                               │
│  searchJobs  →  gradeFit  →  decide:         │
│                                               │
│     strong / weak match   →  draftOutreach   │
│     borderline match      →  flagForReview   │
└─────────────────────────────────────────────┘
      │                              │
      ▼                              ▼
  Drafted email saved          Recruiter reviews in
  (not sent yet)               dashboard, approves
      │                        or rejects
      ▼                              │
Recruiter approves  ─────────────────┘
      │
      ▼
Email actually sent (SendGrid) + status updated
```

Every step above — each tool the agent calls, its input, and its result — is written to a `decision_logs` table and rendered as a timeline in the dashboard. That timeline is the core of the project: it's what turns "an AI screened this candidate" into something a recruiter can actually verify.

---

## Tech stack

| Layer | Tech |
|---|---|
| Backend | Node.js, NestJS, TypeScript |
| Agent / LLM | Vercel AI SDK (`ai`), OpenAI (`gpt-4o`, `text-embedding-3-small`) |
| Database | PostgreSQL + `pgvector` (resume ↔ job similarity search) |
| ORM | Sequelize (`sequelize-typescript`) |
| Frontend | Next.js (App Router), React, Tailwind CSS |
| Email | SendGrid |
| Infra | Docker (local Postgres) |

---

## Project structure

```
autohire-ai-agent/
├── backend/
│   ├── src/
│   │   ├── candidates/     Candidate CRUD, triggers the agent on submission
│   │   ├── jobs/            Job postings CRUD + pgvector similarity search
│   │   ├── agent/            The tool-calling loop, 4 tools, decision log, approve/reject
│   │   ├── embeddings/       Shared OpenAI embeddings wrapper
│   │   ├── email/            SendGrid — draft and send are deliberately separate
│   │   └── database/         Migrations (pgvector extension, tables)
│   └── .env.example
├── frontend/
│   ├── app/                  Candidates dashboard, candidate detail, job postings
│   ├── components/           Decision log timeline, status badges, forms
│   ├── lib/api.ts             Typed client for every backend endpoint
│   └── .env.local.example
├── docker-compose.yml        Local Postgres with pgvector
└── README.md
```

---

## Getting started

### Prerequisites
- Node.js 18+
- Docker (for local Postgres with `pgvector`) — or a Postgres instance with the `vector` extension available
- An OpenAI API key
- A SendGrid API key (optional for local dev — outreach emails just won't send without it)

### 1. Clone and start the database

```bash
git clone https://github.com/<your-username>/autohire-ai-agent.git
cd autohire-ai-agent
docker compose up -d
```

### 2. Backend setup

```bash
cd backend
cp .env.example .env
```

Fill in `.env`:

```env
PORT=3002
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=root
DB_NAME=hire-agent
SENDGRID_API_KEY=
OPENAI_API_KEY=
```

```bash
npm install
npm run migrate       # enables pgvector, creates candidates/jobs/decision_logs tables
npm run start:dev     # runs on http://localhost:3002
```

### 3. Frontend setup

```bash
cd ../frontend
cp .env.local.example .env.local
```

`.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3002
```

```bash
npm install
npm run dev            # runs on http://localhost:3000
```

### 4. Try it out

1. Open `http://localhost:3000/jobs` and create a posting with a few `requiredSkills`.
2. Go to `http://localhost:3000`, submit a candidate whose resume text clearly matches (or clearly doesn't).
3. Submit a second candidate with a partial match — this is the one that should land in **Awaiting Review**.
4. Open that candidate and expand the **Agent Decision Log** to see exactly which tools ran, in what order, with what inputs and outputs.
5. Click **Approve** — the drafted email sends via SendGrid and the status moves to **Outreach Sent**.

---

## API reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/candidates` | Submit a resume; auto-triggers the agent |
| `GET` | `/candidates` | List all candidates |
| `GET` | `/candidates/:id` | Candidate detail |
| `GET` | `/candidates/:id/decision-log` | The agent's tool-call trace |
| `POST` | `/jobs` | Create a job posting (auto-embedded for matching) |
| `GET` | `/jobs` | List job postings |
| `PATCH` | `/jobs/:id/close` | Close a posting |
| `POST` | `/agent/candidates/:id/process` | Manually re-run the agent |
| `POST` | `/agent/candidates/:id/approve` | Approve a flagged candidate; sends drafted email |
| `POST` | `/agent/candidates/:id/reject` | Reject a flagged candidate |

---

## The agent's tools

| Tool | Purpose |
|---|---|
| `searchJobs` | Vector similarity search (pgvector cosine distance) between the candidate's resume embedding and open job postings |
| `gradeFit` | Scores the candidate against a specific job's required skills, returns a 0–1 fit score |
| `flagForReview` | Pauses the flow and marks the candidate `awaiting_review` on a borderline score |
| `draftOutreach` | Writes a personalized email and **saves it as a draft only** — it never sends on its own |

The split between drafting and sending is intentional: the agent can reason and write autonomously, but a human always makes the final call before anything reaches a candidate's inbox.

---

## Roadmap

- [ ] Replace dashboard polling with WebSockets/SSE for real-time status updates
- [ ] Multi-job ranking (currently grades against the single best-matched job)
- [ ] Configurable borderline-score thresholds per role
- [ ] Auth + per-recruiter views

---

## License

MIT

---

## Author

**Vijay Athiraj S**  
Full Stack Developer transitioning into AI Engineering  
[LinkedIn](https://www.linkedin.com/in/vijayathiraj/) · [Portfolio](https://vijayathiraj.vercel.app/) · [vijayathiraj99@gmail.com](mailto:vijayathiraj99@gmail.com)
