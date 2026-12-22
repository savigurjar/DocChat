# DocChat

Chat with your documents. Upload a PDF, DOCX or TXT file and ask questions. Answers come only from the document and cite the pages they were found on.

## How it works

1. **Upload**: `multer` keeps the file in memory.
2. **Parse**: `pdf-parse` (per page), `mammoth` (DOCX) or plain text.
3. **Chunk**: ~800 character passages with 150 characters of overlap, cut at sentence ends.
4. **Embed**: Gemini embeddings (`gemini-embedding-001`, 768 dimensions), stored in MongoDB.
5. **Retrieve**: the question is embedded, then cosine similarity picks the top 5 chunks of that document.
6. **Answer**: Gemini gets the numbered passages and must answer only from them, with citations.

## Run it

```bash
# Backend
cd Backend
cp .env.example .env     # fill in JWT_KEY and GEMINI_KEY
npm install
npm test                 # chunker unit test
npm run dev              # http://localhost:3000

# Frontend: create a Vite + React app, then copy in the two files
npm create vite@latest frontend -- --template react
cd frontend
npm install axios react-hook-form lucide-react react-router tailwindcss @tailwindcss/vite
# copy src/utils/axiosClient.js and src/pages/DocChat.jsx, add a route, add the
# Login/Signup pages and authSlice from CodeClan.
```

Needs MongoDB and (optionally) Redis running. Redis is only used to block logged-out tokens.

## API

| Method | Route | Purpose |
|---|---|---|
| POST | `/user/register`, `/user/login` | sign up, log in (JWT cookie) |
| POST | `/user/logout` | log out, blocklist token in Redis |
| GET | `/user/check` | current user |
| POST | `/document/upload` | multipart field `file` |
| GET | `/document` | your documents |
| DELETE | `/document/:id` | delete document and its chunks |
| POST | `/chat/:documentId` | body `{ question, history }`, returns `{ message, sources }` |

## Next steps

- Move retrieval into MongoDB Atlas Vector Search (`$vectorSearch`) once documents get large. Right now similarity runs in Node, which is fine for a few hundred chunks per document.
- Stream answers token by token.
- Chat across several documents at once.
- Add a small set of test questions and measure how often the right passage is retrieved.
