<div align="center">

<img src="frontend/public/logo.png" alt="FresherAI logo" width="110" />

# FresherAI

**Resume check, mock interview and learning roadmap, all in one place for freshers.**

![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Redux](https://img.shields.io/badge/Redux-764ABC?style=for-the-badge&logo=redux&logoColor=white)

![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-FF4438?style=for-the-badge&logo=redis&logoColor=white)

![Firebase](https://img.shields.io/badge/Firebase-DD2C00?style=for-the-badge&logo=firebase&logoColor=white)
![LangChain](https://img.shields.io/badge/LangChain-1C3C3C?style=for-the-badge&logo=langchain&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-1C3C3C?style=for-the-badge&logo=langgraph&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-F55036?style=for-the-badge)
![Razorpay](https://img.shields.io/badge/Razorpay-0C2451?style=for-the-badge&logo=razorpay&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

</div>

---

## Contents

- [Why I built this](#why-i-built-this)
- [What it does](#what-it-does)
- [Features in detail](#features-in-detail)
- [Architecture](#architecture)
- [Workflows](#workflows)
- [Database design](#database-design)
- [Sessions and caching](#sessions-and-caching)
- [API reference](#api-reference)
- [Folder structure](#folder-structure)
- [Running it locally](#running-it-locally)
- [Docker](#docker)
- [Troubleshooting](#troubleshooting)

## What this project is all about 

As a fresher, the same questions keep coming back: *Is my resume good enough? Can I actually get through an interview? What should I learn next?*
FresherAI is my attempt at answering all three in a single app.

## What it does

-  **Resume Scorer**: upload a PDF and get an ATS score, strengths, weak spots and missing skills.
-  **Resume Builder**: fill in your details, preview an ATS-style template and save it as PDF.
-  **Mock Interview**: HR or technical, 6 timed questions, voice input and a code editor.
-  **Feedback Report**: per-answer scores plus an overall summary.
-  **Roadmap Generator**: a module-wise plan for your target role and package, with articles and YouTube videos.
-  **Interview Coins**: 150 free on signup, more through Razorpay.

## Tech stack

| Layer | Used |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4, Redux Toolkit, Motion, Recharts, Monaco Editor |
| Backend | Node.js, Express 5, microservices behind an API gateway |
| AI | Groq (`llama-3.3-70b-versatile`), LangChain, LangGraph |
| Data | MongoDB (Mongoose), Redis |
| Auth & payments | Firebase Google Sign-In, Razorpay |

---

## Features in detail

### A typical user journey

```mermaid
flowchart LR
    L["Google login"] --> D["Dashboard"]
    D --> S["Score resume"]
    S --> B["Improve it in the builder"]
    S --> R["Get a roadmap"]
    S --> I["Give a mock interview"]
    I --> RP["Read the report"]
    RP --> R
```

### Resume Scorer
Upload a PDF (up to 20 MB). The text is extracted and sent to the LLM, which returns:

- an ATS score out of 100 and a suggested job role
- skills, projects, education and experience
- strengths, weaknesses, missing skills and recommendations

The result is saved per user, so it can be reused for interviews and roadmaps without explaining yourself again. A new upload replaces the old analysis.

### Mock Interview
Choose **HR** or **Technical**, type the role, and optionally let the questions be based on your resume.

- 6 questions per interview, each with its own timer
- an on-screen interviewer that reads the question aloud
- answer by typing or speaking; coding questions open a Monaco editor
- `Ctrl + Enter` submits the answer

Every answer is scored on these:

| Correctness | Clarity | Relevance | Detail |
|---|---|---|---|
| **Efficiency** | **Communication** | **Problem solving** | **Creativity** |

At the end you get an overall score, summary, strengths, weaknesses and recommendations. The dashboard averages these separately for HR and technical rounds.

### Roadmap Generator
Give a target role and package. The first agent plans 8 to 15 modules with duration and difficulty, skipping what your resume already shows you know well. The second agent adds an article link and a YouTube video to each module. Old roadmaps stay saved.

### Interview Coins

| Action | Coins |
|---|---|
| Signup bonus | **+150** |
| Resume score / resume upload | -10 |
| Resume PDF download | -10 |
| Roadmap generation | -20 |
| Mock interview | -50 |
| Starter pack (₹199) | **+300** |

---

## Architecture

The browser only talks to the gateway. The gateway checks the session and forwards the request to the right service.

```mermaid
flowchart LR
    U["React app"] --> G["API Gateway :8000"]
    G --> A["Auth :8001"]
    G --> R["Resume :8002"]
    G --> I["Interview :8003"]
    G --> M["Roadmap :8004"]
    G --> B["Billing :8005"]
    G <--> RD[("Redis")]
    A & R & I & M & B --> DB[("MongoDB")]
    R & I & M --> LLM["Groq LLM"]
    M --> YT["YouTube API"]
    B --> RZ["Razorpay"]
```

## Workflows

### 1. Login

```mermaid
sequenceDiagram
    actor U as User
    participant F as Frontend
    participant FB as Firebase
    participant A as Auth service
    participant R as Redis
    U->>F: Sign in with Google
    F->>FB: Google popup
    FB-->>F: ID token
    F->>A: POST /api/auth/login (via gateway)
    A->>FB: Verify token
    A->>A: Find or create user
    A->>R: Save session (7 days)
    A-->>F: httpOnly session cookie
```

### 2. Resume Scorer (10 coins)

```mermaid
flowchart TD
    A["Upload PDF"] --> B["Multer saves the file"]
    B --> C["pdf-parse extracts text"]
    C --> D["Resume agent (LLM)"]
    D --> E["JSON: score, skills, gaps, tips"]
    E --> F[("Save to MongoDB")]
    F --> G[("Cache in Redis")]
    G --> H["Delete temp file"]
    H --> I["Show report"]
```

### 3. Resume Builder (10 coins per download)

```mermaid
flowchart LR
    A["Fill the form"] --> B["Live preview"] --> C["ATS template"] --> D["Print / Save as PDF"]
```

### 4. Mock Interview (50 coins)

```mermaid
flowchart TD
    S["Pick role and type<br/>(resume optional)"] --> Q["Interview agent<br/>creates 6 questions"]
    Q --> A["Answer by typing, voice or code"]
    A --> FB["Feedback agent<br/>scores the answer"]
    FB --> C{"Last question?"}
    C -- No --> A
    C -- Yes --> SM["Summary agent"]
    SM --> RP["Final report"]
```

Inside the interview service, LangGraph routes each call by its `action`:

```mermaid
flowchart LR
    ST(("START")) -- start --> IA["interviewAgent"] --> E(("END"))
    ST -- feedback --> FA["feedbackAgent"]
    FA -- more questions --> E
    FA -- completed --> SA["summaryAgent"] --> E
```

### 5. Roadmap Generator (20 coins)

```mermaid
flowchart LR
    A["Role + target package<br/>(resume optional)"] --> B["roadmapAgent<br/>8 to 15 modules"]
    B --> C["resourceAgent<br/>articles + YouTube"]
    C --> D[("MongoDB + Redis")]
    D --> E["Roadmap on screen"]
```

### 6. Buying coins

```mermaid
sequenceDiagram
    actor U as User
    participant F as Frontend
    participant B as Billing service
    participant RZ as Razorpay
    participant A as Auth service
    U->>F: Buy Starter plan (₹199)
    F->>B: Create order
    B->>RZ: orders.create
    B-->>F: Order details
    F->>RZ: Checkout
    RZ-->>F: Payment ID + signature
    F->>B: Verify signature
    B-->>F: Verified
    F->>A: Add 300 coins
```

### 7. One interview answer, end to end

```mermaid
sequenceDiagram
    actor U as Candidate
    participant F as Frontend
    participant G as Gateway
    participant I as Interview service
    participant L as Groq
    participant DB as MongoDB
    U->>F: Submit answer
    F->>G: POST /api/interview/answer
    G->>G: Check session in Redis
    G->>I: Forward with x-user-id
    I->>DB: Load interview
    I->>L: Score the answer
    L-->>I: Feedback JSON
    opt Last question
        I->>L: Summarise the interview
        L-->>I: Report JSON
    end
    I->>DB: Save
    I-->>F: Next question or final report
```

### 8. How a request is protected

```mermaid
flowchart TD
    A["Request to the gateway"] --> B{"Session cookie?"}
    B -- No --> X["401 Unauthorized"]
    B -- Yes --> C{"Found in Redis?"}
    C -- No --> Y["401 Session Expired"]
    C -- Yes --> D["Add x-user-id header"]
    D --> E["Forward to the service"]
```

---

## Database design

```mermaid
erDiagram
    USER ||--o| RESUME : has
    USER ||--o{ INTERVIEW : takes
    USER ||--o{ ROADMAP : generates
    USER ||--o{ BILLING : pays
    INTERVIEW ||--|{ QUESTION : contains
    ROADMAP ||--|{ MODULE : contains
    USER {
        string firebaseUid
        string email
        string name
        number interviewCoin
    }
    RESUME {
        number score
        array skills
        array missingSkills
        string suggestedRole
    }
    INTERVIEW {
        string type
        string role
        string status
        number overallScore
    }
    QUESTION {
        string question
        string userAnswer
        string difficulty
        number timer
    }
    ROADMAP {
        string title
        string targetPackage
        string level
    }
    MODULE {
        string title
        string difficulty
        string article
        string youtube
    }
    BILLING {
        number amount
        number interviewCoins
        string status
    }
```

## Sessions and caching

| Redis key | Holds | Expiry |
|---|---|---|
| `session:{sessionId}` | logged-in user | 7 days |
| `resume:{userId}` | latest resume analysis | none |
| `interviews:{userId}` | dashboard history and stats | 10 minutes |
| `roadmap:{roadmapId}` | one roadmap | 1 hour |
| `userRoadmaps:{userId}` | roadmap list | 1 hour |

## API reference

All routes go through the gateway. Everything except `/api/auth/*` passes the gateway session check.

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Log in with a Firebase token |
| GET | `/api/auth/logout` | End the session |
| POST | `/api/auth/use-coins` | Spend coins |
| POST | `/api/auth/add-coins` | Add coins |
| GET | `/api/me` | Current user |
| POST | `/api/resume/upload` | Upload and analyse a PDF (field: `resume`) |
| GET | `/api/resume/get-resume` | Saved analysis |
| POST | `/api/interview/start` | `{ type, role, useResume, resume }` |
| POST | `/api/interview/answer` | `{ interviewId, answer }` |
| GET | `/api/interview/all` | History and stats |
| GET | `/api/interview/:id` | One interview |
| POST | `/api/roadmap/generate` | `{ role, targetPackage, useResume, resume }` |
| GET | `/api/roadmap/all` | All your roadmaps |
| GET | `/api/roadmap/:id` | One roadmap |
| POST | `/api/billing/create` | `{ planId: "starter" }` |
| POST | `/api/billing/verify` | Verify the Razorpay signature |

---

## Folder structure

```
.
├── frontend/              # React + Vite
│   └── src/
│       ├── apis/
│       ├── components/
│       ├── pages/
│       └── redux/
└── backend/
    ├── gateway/           # routing + session check
    ├── services/
    │   ├── auth/
    │   ├── resume/
    │   ├── interview/     # agents, graph, prompts
    │   ├── roadmap/       # agents, graph
    │   └── billing/
    └── shared/redis/
```

## Running it locally

**You need:** Node.js (recent LTS), MongoDB, Redis on `localhost:6379`, and keys for Firebase, Groq, YouTube Data API and Razorpay.

```bash
git clone https://github.com/<your-username>/fresherAI.git
cd fresherAI

# shared backend dependency
cd backend && npm install

# repeat for gateway and every service
cd gateway && npm install && npm run dev
# e.g. in a new terminal: cd backend/services/auth && npm install && npm run dev

# frontend, in a new terminal
cd frontend && npm install && npm run dev
```

### Environment variables

Create a `.env` file inside each folder.

| Folder | Variables |
|---|---|
| `backend/gateway` | `PORT=8000`, `REDIS_URL`, `FRONTEND_URL`, `AUTH_SERVICE_URL`, `RESUME_SERVICE_URL`, `INTERVIEW_SERVICE_URL`, `ROADMAP_SERVICE_URL`, `BILLING_SERVICE_URL` |
| `backend/services/auth` | `PORT=8001`, `MONGODB_URL`, `REDIS_URL` |
| `backend/services/resume` | `PORT=8002`, `MONGODB_URL`, `REDIS_URL`, `GROQ_API_KEY` |
| `backend/services/interview` | `PORT=8003`, `MONGODB_URL`, `REDIS_URL`, `GROQ_API_KEY` |
| `backend/services/roadmap` | `PORT=8004`, `MONGODB_URL`, `REDIS_URL`, `GROQ_API_KEY`, `YOUTUBE_API_KEY` |
| `backend/services/billing` | `PORT=8005`, `MONGODB_URL`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` |
| `frontend` | `VITE_BACKEND_URL`, `VITE_FIREBASE_APIKEY`, `VITE_RAZORPAY_KEY_ID` |

For Firebase Admin, download your service account key and save it as `backend/services/auth/serviceAccountKey.json`. Keep it out of git.

> Voice input uses the Web Speech API, so Chrome works best.

## Docker

Each backend service has its own Dockerfile. Build from inside `backend/`, because every image also needs `shared/`.

```bash
cd backend
docker build -f gateway/Dockerfile -t fresherai-gateway .
docker build -f services/auth/Dockerfile -t fresherai-auth .
# same pattern for resume, interview, roadmap and billing
```

Inside a container, `localhost` means the container itself, so point `REDIS_URL` and the service URLs to reachable hosts. The auth image includes your service account key, so don't push it to a public registry.

## Troubleshooting

| Problem | Check |
|---|---|
| Login works but you're logged out right away | `FRONTEND_URL` must match the frontend address exactly; the cookie is `Secure` |
| `Session Expired` | Gateway and auth must use the same Redis |
| Redis connection errors | Is Redis running on `localhost:6379`? |
| Mic does nothing | Use Chrome and allow microphone access |
| "Failed to generate" errors | Check `GROQ_API_KEY` and rate limits |
| No videos in the roadmap | Check `YOUTUBE_API_KEY` and its quota |

## What's next

- [ ] `docker-compose` to start everything with one command
- [ ] Tests
- [ ] Better error handling
- [ ] Deployment

---

<div align="center">

If this helped you, drop a ⭐ on the repo.

</div>
