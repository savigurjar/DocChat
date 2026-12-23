# DocChat

Chat with your documents. Upload a PDF, Word or text file, ask questions in plain language, and get answers that cite the pages they came from. If the answer is not in the file, DocChat says so instead of guessing.

It also has a **job match** tool: paste a job description and compare it with your resume to see which keywords you cover, which are missing, and how to reword your bullet points.

<!-- > Live demo: _coming soon_

## Screenshots

![Chat with page-level sources](docs/chat.png)

![Job match](docs/job-match.png) -->

## Features

- **Chat with a document.** Answers come from the file and cite numbered passages with page numbers. Open "sources" under an answer to read the exact text that was used.
- **Honest refusals.** For lookup questions, the model is told to answer only from the document and to say "I couldn't find that in your document" otherwise. For requests like "summarize" or "review", it can add general advice and marks which points come from the document.
- **Suggested questions and new chats.** One click for "Summarise this document", and a New chat button per document.
- **Job match.** Pick a document, paste a job description, and get an estimated match score, covered and missing keywords (with importance), strengths, improvement tips and suggested bullet rewrites. Rewrites use placeholders like `[X%]` instead of invented numbers.
- **Accounts.** Email and password sign-up and login with a JWT in an httpOnly cookie. Each user only sees their own documents.
- **Landing page, navbar and protected routes.**
- **Resilience.** Requests to Gemini are retried and fall back to a second model when Google reports high demand (503) or a quota error (429).
- **Rate limits** on login, sign-up, upload, chat and job match.

## How it works

1. **Upload.** `multer` keeps the file in memory (max 10 MB).
2. **Parse.** `pdf-parse` reads PDFs page by page, `mammoth` reads DOCX, and TXT and MD are read as plain text.
3. **Chunk.** Text is split into passages of about 800 characters with 150 characters of overlap, cut at sentence ends where possible.
4. **Embed.** Each passage is turned into a vector with Gemini embeddings (`gemini-embedding-001`, 768 dimensions) and stored in MongoDB.
5. **Retrieve.** The question is embedded, then cosine similarity picks the 5 closest passages of that document. Short documents (12 passages or fewer, like a resume) are sent whole.
6. **Answer.** Gemini receives the numbered passages and the question, and replies with citations like `[1]`.

Job match skips retrieval, because a resume is short: the whole document and the job description go to Gemini, which returns structured JSON. The server validates and cleans that JSON before the page shows it.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Redux Toolkit, React Router 7, Tailwind CSS 4, React Hook Form, React Markdown, Lucide icons |
| Backend | Node.js, Express 5, Mongoose (MongoDB), Redis, JWT in httpOnly cookies, bcrypt, multer, helmet, express-rate-limit |
| AI | Google Gemini through `@google/genai` (embeddings and answers) |

## Project structure

```
DocChat/
├── Backend/
│   └── src/
│       ├── index.js            # Express app, CORS, rate limits, routes, startup
│       ├── config/             # MongoDB and Redis connections
│       ├── controllers/        # auth, documents, chat, job match
│       ├── middleware/         # login check, file upload
│       ├── models/             # users, document, chunk
│       ├── routes/             # one router per feature
│       └── utils/              # parseFile, chunkText, embed, retrieve, generateWithRetry, jobMatch
└── frontend/
    └── src/
        ├── App.jsx             # routes and auth guards
        ├── features/           # Redux store and auth slice
        ├── Components/         # Navbar
        ├── pages/              # Landing, Auth, DocChat, JobMatch
        └── utils/axiosClient.js
```

## Prerequisites

- Node.js 20.19 or newer
- A MongoDB database (local or Atlas)
- A Redis instance (optional, it is only used to block tokens after logout)
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

## Setup

### 1. Clone

```bash
git clone https://github.com/savigurjar/DocChat.git
cd DocChat
```

### 2. Backend

```bash
cd Backend
npm install
cp .env.example .env
```

Fill in `Backend/.env`:

| Variable | Purpose |
|---|---|
| `PORT` | Server port, default `3000` |
| `NODE_ENV` | `development` or `production` |
| `FRONTEND_URL` | Allowed frontend origin for CORS, for example `http://localhost:5173` |
| `CONNECT_DB` | MongoDB connection string |
| `REDIS_URL` | `redis://default:<password>@host:port` (optional) |
| `JWT_KEY` | Long random string used to sign tokens |
| `GEMINI_KEY` | Gemini API key |
| `EMBED_MODEL` | Embedding model, default `gemini-embedding-001` |
| `EMBED_DIM` | Embedding size, default `768` |
| `CHAT_MODEL` | Model for answers, for example `gemini-flash-lite-latest` |
| `CHAT_FALLBACK_MODELS` | Comma-separated models to try if the first is busy, for example `gemini-flash-latest` |

Model names change over time and not every model is available to every key. If you get a 404 or 429, list the models your key can use with `ai.models.list()` and set `CHAT_MODEL` to one that works.

Start the server:

```bash
npm run dev
```

The API listens on `http://localhost:3000`. `GET /` is a health check. Run the chunker test with `npm test`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs on `http://localhost:5173` and talks to `http://localhost:3000` in development. Change the production URL in `frontend/src/utils/axiosClient.js` after you deploy the backend.

## API

| Method | Route | Purpose |
|---|---|---|
| POST | `/user/register` | Create an account |
| POST | `/user/login` | Log in (sets the auth cookie) |
| POST | `/user/logout` | Log out and block the token |
| GET | `/user/check` | Current user |
| POST | `/document/upload` | Upload a file (multipart field `file`) |
| GET | `/document` | List your documents |
| DELETE | `/document/:id` | Delete a document and its passages |
| POST | `/chat/:documentId` | Body `{ question, history }`, returns `{ message, sources }` |
| POST | `/job-match/:documentId` | Body `{ jobDescription }`, returns `{ result }` |

All routes except register and login need the auth cookie. API clients must send credentials, and the frontend origin must match `FRONTEND_URL`.

## Deployment notes

- Set `NODE_ENV=production`. Cookies then use `Secure` and `SameSite=None`, which needs HTTPS on both the frontend and the backend.
- Set `FRONTEND_URL` on the backend to your deployed frontend URL.
- Set the production `baseURL` in `frontend/src/utils/axiosClient.js` to your deployed backend URL.
- Keep `.env` out of Git. It is already in `.gitignore`.

## Known limitations

- Scanned PDFs (images with no text layer) cannot be read, because there is no OCR step.
- Similarity search runs in Node over the passages of one document. This is fine for a few hundred passages per document. For large files, move it to MongoDB Atlas Vector Search (`$vectorSearch`).
- Answers are returned in one piece, not streamed.
- The job match score is an AI estimate of skill and keyword overlap. Real ATS systems score differently, and the same inputs can vary by a few points between runs.
- Logging out blocks the token only when Redis is connected. Without Redis, the token stays valid until it expires after one hour.

## Roadmap

- Stream answers token by token
- Save chat history per document
- Chat across several documents
- A small test set of questions to measure how often the right passage is retrieved

## License

No license has been added yet.
