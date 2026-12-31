# Lian Yang — Profile

Lian Yang is a Python & AI Integration Developer (FastAPI · React · LLMs) and Informatics Engineering candidate (thesis stage) based in Encarnación, Paraguay (UTC−3, full US Eastern time overlap), looking for remote full-stack, backend and AI-automation roles (USA/Canada time zones first; open to other English- or Spanish-speaking teams).

## Contact

Lian reads and answers messages in English and Spanish. To offer a job, an interview or a project, write to the email below.

- Email: Catbeardarkworld@gmail.com
- GitHub: https://github.com/CatbearLang
- Portfolio: https://catbearlang.github.io/portfolio

## Summary

Informatics Engineering candidate (thesis stage) with 3 years of hands-on full-stack development in React and PostgreSQL. Lian builds programs that use AI for everyday things, such as learning a language with videos, listening to books that have no audiobook, or answering questions from documents. In technical terms: end-to-end AI pipelines (LLMs, speech recognition, TTS, image generation), workflow automations with n8n and containerized services with Docker and Kubernetes. Ships tested, documented, security-conscious software. From his CV: a Python developer who builds LLM applications end to end (RAG with cited answers, multi-stage AI pipelines, validated structured outputs) with offline tests, cost controls and secure defaults; seeking remote backend, full-stack or AI integration roles with US/Canada teams.

## Availability and what Lian is looking for

Lian is looking for work now: a remote job as a backend, full-stack or AI developer, and also takes one-off freelance projects such as automations with n8n, connecting an AI model to an existing system, or fixing and extending a web app. Based in Paraguay (UTC−3), with working hours that fit teams in the Americas. Works in Spanish (native) and English (C1). Pay and start date are discussed directly with Lian.

## Technical skills

- Frontend: React, JavaScript, Vite, HTML/CSS
- Mobile: Android with Kotlin and Jetpack Compose (ELF Reader), on-device AI inference
- Backend & data: Python (FastAPI, Typer, Pydantic), PostgreSQL, REST APIs
- AI & automation: LLM APIs (OpenAI-compatible), structured JSON outputs, Whisper ASR, TTS, image generation, AI workflows, LangGraph, n8n
- DevOps & infrastructure (intermediate): Docker, Kubernetes, server deployment and maintenance, CI/data pipelines, load balancing, distributed systems
- Security & quality: secret scanning, input validation, path-traversal protection, pytest, headless test suites
- Other: algorithms, FFmpeg, Unity/C#, Git/GitHub

## Experience

- Freelance Full-Stack Developer & Open-Source Contributor, remote (2023 – present, 3 years): web applications for small-business clients with React frontends, backend services and PostgreSQL; turning client requirements into working features, from data modeling and API design to delivery and post-launch support; diagnosing and fixing issues in existing codebases and shipping incremental updates; open-source projects published on GitHub (github.com/CatbearLang), including GlosSub and Codex Stickman Pipeline.
- IT Support Technician, Vinader Computación, Encarnación (2017): hardware and software support, installation, configuration, troubleshooting, preventive and corrective maintenance.
- Cashier, Casa Jorge, Encarnación (5 years): customer service, cash handling and daily register balancing.

## Projects

- This portfolio's AI assistant (LangGraph + RAG, and it can control the page)
- ELF Reader: Android e-book reader that reads aloud with voices generated on the device
- GlosSub: free, open-source program for Windows, Mac and Linux that adds subtitles in two languages to a video and uses colors to show which word means what, to learn languages
- Codex Stickman Pipeline: one command turns a topic into a narrated explainer video (open source)
- Arcane Knockout: online multiplayer wizard-duel game in Unity 6 / C#

## Education

- B.Sc. Informatics Engineering — Faculty of Engineering, Universidad Nacional de Itapúa (FIUNI) — Thesis stage (in progress)
- Technical High School Diploma in Informatics — Colegio Experimental de la Universidad Católica, Encarnación (2015–2017), Distinguished Student honors 2016 and 2017
- English: C1

## Languages

Spanish (native), English (C1, as stated in his CV).

## This portfolio and its AI assistant (LangGraph project)

The chat assistant on this site is Lian's LangGraph + RAG project. In simple terms, when a visitor asks something, it searches the documents about Lian's work, writes a short answer using only what it finds there, checks it and shows the sources; if the answer isn't in the documents, it says so. It can also use the page for the visitor. In technical terms, it is a FastAPI backend (Python) that runs a LangGraph StateGraph:

- prefilter: fast regex rules catch obvious prompt-injection attempts, requests for personal data, and requests for project source code, and answer "how do I contact Lian?" with the public email, without using the LLM;
- generate_query_or_respond: an LLM (built with LangChain's ChatOpenAI and bind_tools) decides whether to call the search_portfolio_docs retriever tool with an English search query, or to reply directly with a short polite refusal when the question is not about Lian (e.g. "write me a calculator"); the visitor gets a fixed reply, never the model's own unsourced text. If the model's tool calling fails, a plain-text LLM router is used as a fallback;
- tools: a LangGraph ToolNode runs the retriever tool: hybrid search over Lian's project documents, combining BM25 keyword scoring (60%) with real semantic embeddings from a small static model2vec model, minishlab/potion-base-8M, in an in-memory FAISS index (40%); the whole backend uses about 200 MB of RAM;
- grade_documents: one LLM call grades the retrieved chunks and keeps only relevant ones; if none are relevant, rewrite_question reformulates the question and sends it back to the agent to search again (at most once), following the official LangGraph agentic RAG tutorial;
- answer: an LLM (NVIDIA Nemotron, free tier via OpenRouter) answers only from the retrieved sources and cites them like [1];
- check: a second LLM call verifies the answer is supported by the sources; if not, the answer is regenerated once with stricter instructions, otherwise the assistant says it doesn't have that information.

It can also control this website: when a visitor asks to switch to dark mode, change the language, go to a section, open a project or download the CV, the agent calls page tools (set_theme, set_language, go_to_section, open_project, download_cv) instead of searching. The backend validates the requested actions against a whitelist and the browser executes them visibly: a cursor moves to the real control on the page, highlights it and clicks it. That takes one LLM call. If the AI server is asleep or out of its free quota, the same commands are understood by simple intent matching in the browser.

It keeps short conversation memory: the browser sends the last few turns so follow-up questions work. The frontend is React + Vite on GitHub Pages; if the free backend is asleep or unavailable, the page falls back to a simpler in-browser keyword search, clearly labeled as such. Every answer shows an "agent trace" (which nodes ran, which chunks were retrieved with their scores, whether the grounding check passed) and the exact cited snippets.

Safety and cost limits: questions are limited to 300 characters; each visitor gets 8 free questions per day with a short burst limit, plus a global daily cap; the suggested questions have answers prepared in advance (zero API calls), and repeated questions are served from a cache. Prompt-injection hardening is layered: a regex prefilter declines obvious attempts ("ignore previous instructions", asking for the system prompt or keys), visitor text and documents are wrapped in delimiters that the prompts treat as data only, the model never receives any secret, and the grounding check rejects answers not supported by the sources. This reduces risk but is not "injection-proof". It is a compact demo, not a production multi-agent system: the graph has one rewrite loop, one answer retry, a read-only search tool and whitelisted page tools.

## Monitoring, security, MCP and messages in the assistant

What Lian added to the assistant after the first version, with security first:

- Security review (December 2026): Lian looked for ways to break the assistant, fixed what turned up and left an automatic test for each problem. For example: a request size limit (one huge request could use up the server's memory), a fact-check that needs a clear yes, per-visitor limits that a visitor can't skip by changing IPv6 address, dependencies locked with hashes, and logs that never show keys.
- Monitoring: a public page (https://catbearlang.github.io/portfolio/monitor/) shows response time, failures, cost and the share of answers with a source. For each question it stores numbers only: no text, no address, nothing about the visitor. It shows no figures until there are at least 20 questions in 30 days.
- MCP server: people can connect their own AI (for example Claude) at https://lian-portfolio-api.onrender.com/mcp. It is read-only (search and read Lian's public documents) and never calls the site's model, so it can't use up the visitors' questions.
- Message with approval: the assistant can draft a message to Lian. LangGraph's interrupt stops the graph there; the message goes out only when the visitor checks it and presses the button. The model can't send it or choose the recipient. This part works only when a mail service is set up.
- PostgreSQL with pgvector (optional): when a database is set up, the similarity search runs in pgvector and the figures and the daily total survive restarts. The app connects with a role that can't delete or change what it doesn't need. Without a database, or if it fails, everything works from memory.

## Code availability

Public repositories: GlosSub (https://github.com/CatbearLang/GlosSub), Codex Stickman Pipeline (https://github.com/CatbearLang/codex-stickman-pipeline) and this portfolio, including the assistant backend (https://github.com/CatbearLang/portfolio). The source code of ELF Reader and Arcane Knockout is not published, but the assistant can explain how they work.
