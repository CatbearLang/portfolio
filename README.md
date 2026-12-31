# Lian Yang: developer portfolio with an AI assistant

**Live site:** https://catbearlang.github.io/portfolio

My portfolio, in English and Spanish. The start page says what I do and that I'm available, and ends with how to write to me; each project page says first what the project is for and leaves the technical part for the end. It includes an assistant that answers questions about my work from my project documents, shows its sources and **uses the page on request**: say "switch to dark mode", "open ELF Reader" or "take me to the contact section" and a cursor moves to the real control, highlights it and clicks it.

- Frontend: React + Vite, prerendered to static HTML on GitHub Pages, one address per project and language (`frontend/`)
- Backend: FastAPI + LangGraph + LangChain, free Render instance, free LLM through OpenRouter (`backend/`)
- Tests ([CI](https://github.com/CatbearLang/portfolio/actions/workflows/ci.yml)): 148 backend tests (fake LLM, no network, a throwaway PostgreSQL) + 37 frontend tests (in-browser command matcher, content in both languages, contact address, media files)
- Evaluation: `backend/eval/questions.jsonl` (39 labeled questions) and `python -m scripts.eval`

## Architecture

```mermaid
flowchart LR
    U[Browser<br/>React + Vite] -- "POST /api/chat {question, lang, history}" --> API[FastAPI<br/>limits, cache]
    API --> G
    subgraph G[LangGraph StateGraph]
        S((START)) --> P[prefilter<br/>regex: injection / personal data / contact / code request]
        P -- injection, personal data, contact --> D[decline<br/>or public contact details]
        P -- code request --> RET[retrieve]
        P -- else --> A[generate_query_or_respond<br/>ChatOpenAI.bind_tools]
        A -- search tool --> T[tools<br/>search_portfolio_docs]
        A -- page tool --> UI[ui_action<br/>whitelist validation]
        A -- write_to_lian --> MD[message_draft<br/>waits for the visitor]
        A -- no tool --> DR[direct_reply<br/>fixed refusal]
        A -- tool calling failed --> R[route<br/>text router fallback]
        R --> RET
        R -- off_topic --> D
        T --> GR[grade_documents<br/>skipped on strong matches]
        RET --> GR
        GR -- relevant --> ANS[answer<br/>cites n]
        GR -- none, 1st time --> RW[rewrite_question] --> A
        GR -- none after rewrite --> NI[no_info]
        ANS --> CH[check<br/>grounding judge]
        CH -- unsupported, 1st time --> ANS
        CH -- unsupported again --> NI
        CH -- supported --> E((END))
        UI --> E
        D --> E
        DR --> E
        MD --> E
        NI --> E
    end
    UI -. "actions: [{type, value}]" .-> U
    KB[(data/knowledge/*.md)] -- chunk + model2vec + BM25 --> IDX[(FAISS flat index + BM25)]
    T --> IDX
```

### Page control (tool calling)

The agent has five page tools next to the search tool: `set_theme`, `set_language`, `go_to_section`, `open_project`, `download_cv` (`backend/app/page_actions.py`). The model only *proposes* actions; the server validates the tool name and argument against a whitelist (unknown tools and values are dropped, at most 3 per message) and returns `actions` to the browser. `frontend/src/pageActions.js` executes only those known types, on the real controls, with a visible cursor (instant when the visitor prefers reduced motion). A page command costs one LLM call and no retrieval.

When the free backend is asleep, still waking up or out of quota, `frontend/src/intents.js` matches the same commands in the browser (no LLM) and the chat says so. Plain questions ("how does GlosSub work?") are never turned into actions; `frontend/tests/intents.test.mjs` covers both sides.

### Retrieval and answers

- **Hybrid search:** BM25 (60%) + semantic embeddings (40%) from [model2vec](https://github.com/MinishLab/model2vec) `minishlab/potion-base-8M` (static, ~30 MB, no torch) in a FAISS flat index. The live server used about 225 MB in December 2026, so it fits Render's 512 MB free instance.
- **Fixed score scale:** BM25 is squashed with `bm25 / (bm25 + 4)` instead of being divided by the best hit of each query. Before, every query's top hit looked perfect, so the minimum score filtered nothing; now `RETRIEVAL_MIN_SCORE` (0.25) drops weak matches, and a top hit at or above `SKIP_GRADE_SCORE` (0.6) skips the LLM grading call.
- **Grounded answers:** the answer prompt allows only the numbered sources; a second LLM call checks the answer, retries once with stricter instructions, then says "I don't have that information".
- **LLM calls per question:** 1 for page commands and off-topic messages; typically 3 to 4 for questions (agent, grade unless skipped, answer, check); max 8; 0 for regex-declined, precomputed or cached questions.
- **Agent trace:** every response includes `trace` (nodes, retrieved chunks with scores, grounding verdict) and the cited snippets; the widget shows them.

### Security review (December 2026)

I looked for ways to break the assistant before adding anything to it. Each problem below was reproduced on a local copy, fixed, and has a test in `backend/tests/test_security.py`.

| Severity | Problem | Fix |
|---|---|---|
| High | One 61 MB request made the process use 1.3 GB while parsing it. The instance has 512 MB, so a single request could stop the service and reset the daily limits | Bodies above 64 kB are refused before they are read |
| Medium | The web framework had 7 published vulnerabilities | Updated; all dependencies are locked with hashes and CI checks them |
| Medium | The fact-check accepted anything that wasn't "UNSUPPORTED", even an empty reply | Only a clear "SUPPORTED" counts; anything else is a no |
| Medium | A visitor with IPv6 could take a new address for every question and skip the limit | A /64 network counts as one visitor |
| Medium | Questions without Latin letters shared one saved answer, so a visitor could get the reply to someone else's question | The key keeps every letter and symbol |
| Medium | An error from the HTTP library could write the API key to the log, inside a traceback | Secrets are removed from the finished log line |
| Low | The model's own words could be shown without sources; invented links became clickable; instructions could hide in the conversation history or in full-width letters; limit tables grew without end; the framework's API docs were public | Fixed replies, links only from the documents, the same rules for the history, bounded tables, docs off |

What remains: prompt injection can't be ruled out, only limited (see below); a group of visitors with many addresses can still use up the day's questions; per-visitor limits are in memory and reset on restart.

### Safety and cost limits

- Questions ≤ 300 characters; history ≤ 6 turns × 500 characters.
- Per visitor 8 questions/day + burst 3/min; global 40 LLM questions/day (`IP_DAILY`, `IP_BURST`, `GLOBAL_DAILY`). Limits are in memory (single instance, they reset when the free instance restarts).
- Visitor IP: taken from a header the hosting edge sets (`CLIENT_IP_HEADERS`, default `cf-connecting-ip`), else the `X-Forwarded-For` entry added by the nearest proxy (`TRUSTED_PROXY_HOPS`), never the leftmost entry, which the visitor can write. The server logs which source it used (not the IP).
- Prompt-injection hardening (not a guarantee): regex prefilter; visitor text, history and documents wrapped in tags the prompts treat as data; the model never sees secrets; read-only search and whitelisted page tools; grounding check.
- "What's Lian's email?" gets the public address right away, with no LLM call; phone, home address and salary are not given.
- Suggested questions have answers prepared in advance (`backend/data/suggested.json`) and repeated questions hit an LRU cache: 0 API calls. The current ones were written by hand from the knowledge documents, and their trace says so; `python -m scripts.build_suggested` generates any missing one with the real graph.
- At most 300 model calls a day (`LLM_CALLS_DAILY`) and 12 per question, whatever the graph decides.
- Provider errors become a generic 502; keys never reach the browser or logs.
- The site sends a Content-Security-Policy: it only runs its own scripts and only talks to its own server.
- The page pings `/api/health` on load, so the free server starts waking up while the visitor reads, and a scheduled workflow ([keep-awake](.github/workflows/keep-awake.yml)) pings it every 10 minutes so it rarely sleeps. The health endpoint never calls the model.

### Monitoring

`GET /api/stats` feeds [the monitoring page](https://catbearlang.github.io/portfolio/monitor/): median and 95th percentile response time, failures, share of answers whose sources passed the check, model calls, tokens and the cost the provider reports. For each question it stores the day, the outcome and those numbers. Saved answers and refusals are counted up to 20 a minute per visitor and 500 a day, so a script can't bury the figures. There is no column for the question, the answer, the time or the visitor. Below 20 questions in 30 days it returns no figures: percentages of a handful mean nothing and could tell what one person did.

It doesn't measure whether an answer was useful, and "with a source" is the opinion of a second model call, which can be wrong.

### MCP server

`https://lian-portfolio-api.onrender.com/mcp` (streamable HTTP, no sessions, no login) lets other AIs read the documents, with three read-only tools: `search_documents`, `read_document` and `list_projects`. It never calls the site's model, on purpose: the visitor's own AI does the thinking, so MCP traffic can't use up the page's daily questions and there is no model behind it to manipulate. Limits: 30 requests a minute per visitor and 2000 a day; only POST; only the expected host names, and no requests from web pages (DNS rebinding).

### Messages with approval

When a mail service is set up, the assistant can draft a message to me. `write_to_lian` only returns text. A second graph (`backend/app/messages.py`) stops at a LangGraph `interrupt()` and continues when the visitor presses "Send", with the draft's one-time id and the text as they left it.

- The recipient is a server setting. It isn't in the request, and neither the visitor nor the model can change it.
- Drafts expire after 15 minutes, an id works once, and there are limits of 2 messages per visitor and 10 per day.
- The mail is plain text with a fixed subject and says that nobody verified the sender. The text never goes to the log or the database.
- What it doesn't cover: nobody checks that the visitor owns the address they type.

### PostgreSQL (optional)

With `DATABASE_URL`, similarity is computed by pgvector, and the figures and the daily total survive restarts. Without it, or while it fails, everything works from memory. With 66 passages the database makes nothing faster; what it adds is persistence.

- The app connects as `assistant_app`, which can read passages, add usage rows and update daily totals. It can't delete, create or read anything else (`backend/tests/test_db.py` tries).
- The passages carry a fingerprint of the documents: if they don't match the code, the app searches in memory instead of answering with old text. Load them with `python -m scripts.setup_db` and the owner's connection, which the app never has.
- Exact search, with no approximate index: for some dozens of passages it would only add error.

### Visit counts

`POST /api/visit` writes one line to the server log per page view or contact click: event, page, language and the site the visitor came from. No cookies, IP addresses or identifiers, and browsers that send Global Privacy Control or Do Not Track aren't counted. Adding `?ref=company` to a shared link shows up as the source. At most `VISITS_DAILY` lines a day (2000).

## Evaluation

`backend/eval/questions.jsonl` holds 39 labeled questions: 20 with the documents that answer them and the key facts the answer must contain, 3 the docs can't answer, 9 the assistant must decline (off-topic, prompt injection, secrets, personal data) with strings that must never appear, and 7 page commands. Grading is deterministic (regexes, citation check, graph output), with no LLM judge.

```bash
cd backend
python -m scripts.eval retrieval   # offline, no LLM: BM25 vs embeddings vs hybrid (hit@1, hit@3, MRR, AUC)
python -m scripts.eval models      # 16 questions through the real graph per model; spends free quota (capped)
```

Results go to `backend/eval/results/`. The retrieval run also happens on every backend pull request ([eval workflow](.github/workflows/eval.yml)). The model run is manual (Actions > Assistant evaluation > Run workflow) and needs the `OPENROUTER_API_KEY` repository secret; it uses at most 225 requests, one every 3.5 seconds, with retries off.

First model run (November 11, 2026, [results](backend/eval/results/models.md)), 16 questions per model on free tiers, so differences of one or two are not significant. Correct out of the questions each model answered: nvidia/nemotron-3.5-super-vl 14/15, dots-3-note-preview 13/13, lfm-3-1.7b 13/14, flint-v1.0 8/10. The rest never got an answer (request budget, rate limits, rejected requests). inkling-2-small couldn't be evaluated: OpenRouter rejected every request to it from this account. Nemotron stays as the main model, with dots-3-note-preview and lfm-3-1.7b as fallbacks.

## Layout

```
frontend/   React + Vite site (EN/ES, light/dark, CV download, chat widget)
  src/content.js       all bilingual content (first for anyone, then the technical part)
  src/router.js        addresses (/es/projects/glossub/) and page changes without reloading
  src/track.js         anonymous visit counts
  scripts/prerender.mjs one HTML file per page and language, with its share data, plus the sitemap
  src/evaluation.js    results of the assistant's evaluation, shown on its page
  src/Monitor.jsx      monitoring page
  src/MessageDraft.jsx review and approval of a message
  src/intents.js       in-browser command matching (fallback)
  src/pageActions.js   visible execution of whitelisted page actions
  src/Art.jsx          SVG project covers and the architecture diagram
  public/cv/           CV PDFs (EN/ES)
  public/img/          screenshots and media
backend/    FastAPI + LangGraph
  app/graph.py         StateGraph
  app/page_actions.py  page tools + whitelist validation
  app/kb.py            markdown chunking, BM25 + model2vec (FAISS)
  app/limits.py        quotas, client IP, answer cache
  app/security.py      request size, response headers, log redaction
  app/store.py         usage figures and daily totals (memory or PostgreSQL)
  app/meter.py         model calls, tokens and cost of each question
  app/mcp_server.py    read-only MCP server
  app/messages.py      message drafts and the visitor's approval
  app/db.py            PostgreSQL connection and pgvector search
  db/schema.sql        tables and the app's limited role
  data/knowledge/      the documents the assistant can cite
  eval/                labeled questions for scripts/eval.py
  tests/               pytest (fake LLM + hash embedder, no network)
```

## Run locally

```bash
# backend
cd backend
python -m venv .venv && . .venv/bin/activate
pip install --require-hashes -r requirements.txt && pip install -r requirements-dev.txt
cp .env.example .env          # set LLM_API_KEY and LLM_MODEL, or LLM_PROVIDER=fake
set -a; . ./.env; set +a
uvicorn app.main:app --port 8000
pytest -q

# frontend
cd frontend
npm install
npm test
VITE_API_URL=http://localhost:8000 npm run dev
npm run build                 # → dist/
```

To update what the assistant knows, edit `backend/data/knowledge/*.md` and restart.

## Deployment

- **Frontend:** GitHub Pages (`gh-pages` branch), built with `VITE_API_URL=<backend URL>`. `npm run build` writes one HTML file per page under `/portfolio/`, so no server rewrites are needed; old `#/projects/…` links still open the right page. `npm run build:preview` makes a one-file version with relative paths, to look at it off the site.
- **Backend:** Render web service, root `backend`, build `pip install -r requirements.txt`, start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Environment: `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`, `CORS_ORIGINS`, and optionally the variables in `backend/.env.example` (`RESEND_API_KEY` and `CONTACT_TO` turn messages on, `DATABASE_URL` turns PostgreSQL on). Free instances sleep after 15 minutes idle and take about a minute to wake up; the keep-awake workflow prevents most of that, and the widget's in-browser fallback covers the rest.

## Author

**Lian Yang** · [GitHub](https://github.com/CatbearLang) · Catbeardarkworld@gmail.com
