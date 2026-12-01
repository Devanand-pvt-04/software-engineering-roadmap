import "server-only";
// Main track Phases 4-6, day by day: Node, APIs, security, SQL, database internals, caching and queues,
// testing, the first design kata, engineering craft, Python and AI engineering.
import type { DayPlans } from "./types";
import { L, dd, ex, mdnHttp, node, owasp, pg, yt } from "./links";

const ps = (t: string, path: string) => L(`PortSwigger lab: ${t}`, `https://portswigger.net/web-security/${path}`);
const fowler = (t: string, path: string) => L(`Martin Fowler: ${t}`, `https://martinfowler.com/${path}`);
const nest = (t: string, path: string) => L(`NestJS docs: ${t}`, `https://docs.nestjs.com/${path}`);
const py = (n: number, t: string, slug: string) => L(`Python Tutorial ${n}: ${t}`, `https://docs.python.org/3/tutorial/${slug}.html`);
const fa = (t: string, path: string) => L(`FastAPI: ${t}`, `https://fastapi.tiangolo.com/tutorial/${path}/`);
const claude = (t: string, path: string) => L(`Claude docs: ${t}`, `https://platform.claude.com/docs/en/${path}`);
const gep = (t: string, path: string) => L(`Google eng practices: ${t}`, `https://google.github.io/eng-practices/review/${path}`);
const pgx = (t: string, path: string) => L(`pgexercises: ${t}`, `https://pgexercises.com/questions/${path}/`);

export const DAYS_MAIN_B: DayPlans = {
  // ---------- M15 Node.js internals ----------
  "M15:Mon": {
    learn: ["libuv and the thread pool", "event loop phases: timers, pending, poll, check, close", "process.nextTick vs setImmediate vs setTimeout", "what blocks the loop (CPU, sync I/O, big JSON, ReDoS)", "partitioning and offloading work"],
    steps: [
      { t: "Node.js Learn: The Node.js Event Loop (phases, setImmediate vs setTimeout, process.nextTick).", links: [node("The Node.js Event Loop", "learn/asynchronous-work/event-loop-timers-and-nexttick")] },
      { t: "Node.js Learn: Don't Block the Event Loop (or the Worker Pool).", links: [node("Don't Block the Event Loop", "learn/asynchronous-work/dont-block-the-event-loop")] },
      { t: "Draw the six phases in a circle with what runs in each, and where nextTick and promise microtasks run between them. Predict and run: setTimeout(0) vs setImmediate inside and outside an I/O callback." },
    ],
  },
  "M15:Wed": {
    learn: ["the reactor pattern", "CommonJS vs ES modules and how resolution works", "callbacks and the Node error-first convention", "EventEmitter", "Zalgo (sync vs async callbacks)"],
    steps: [
      { t: "Node.js Design Patterns (Casciaro & Mammino): ch 1 The Node.js Platform, ch 2 The Module System, ch 3 Callbacks and Events.", links: [L("Node.js Design Patterns (book site)", "https://www.nodejsdesignpatterns.com/")] },
      { t: "Node.js docs: Modules: ECMAScript modules (the Resolution and Interoperability with CommonJS sections).", links: [node("ECMAScript modules", "api/esm.html")] },
      { t: "Write an EventEmitter subclass that emits progress events while reading a directory recursively, with error-first callbacks, and a test that it never calls back synchronously." },
    ],
  },
  "M15:Fri": {
    learn: ["readable, writable, duplex, transform streams", "pipe and stream.pipeline", "backpressure and highWaterMark", "object mode", "async iteration over streams"],
    steps: [
      { t: "Node.js Design Patterns ch 6 Coding with Streams.", links: [L("Node.js Design Patterns (book site)", "https://www.nodejsdesignpatterns.com/")] },
      { t: "Node.js Learn: Backpressuring in Streams, then the Stream API docs sections on stream.pipeline and Readable[Symbol.asyncIterator].", links: [node("Backpressuring in Streams", "learn/modules/backpressuring-in-streams"), node("Stream API", "api/stream.html")] },
      { t: "Write a Transform that uppercases text and a pipeline file → gzip → transform → file. Then make the writable artificially slow and log when write() returns false and when 'drain' fires." },
    ],
  },
  "M15:Sat": {
    learn: ["constant-memory streaming", "measuring memory (process.memoryUsage)", "blocking the loop on purpose", "worker_threads"],
    steps: [
      { t: "Node.js docs: worker_threads (Worker, parentPort, workerData).", links: [node("worker_threads", "api/worker_threads.html")] },
      { t: "Create a 1 GB file (fallocate or dd). Serve it with http + fs.createReadStream + pipeline; log process.memoryUsage().rss every second while you curl it and confirm it stays flat. Compare with fs.readFile (watch it climb)." },
      { t: "Add GET /fib/45 computed synchronously; show with a second curl that /health hangs while it runs. Move the computation into a Worker and show /health now answers immediately." },
    ],
  },

  // ---------- M16 HTTP APIs and API design ----------
  "M16:Mon": {
    learn: ["config, logs and processes the twelve-factor way", "resources and URIs", "methods, status codes and errors (RFC 9457 problem details)", "pagination: offset vs cursor", "versioning", "idempotency keys"],
    steps: [
      { t: "The Twelve-Factor App: all twelve factors (each is one short page).", links: [L("The Twelve-Factor App", "https://12factor.net/")] },
      { t: "Zalando RESTful API Guidelines: the sections on REST Basics (resources, URLs), HTTP requests, HTTP status codes and errors, and Pagination.", links: [L("Zalando RESTful API Guidelines", "https://opensource.zalando.com/restful-api-guidelines/")] },
      { t: "Read RFC 9457 Problem Details for HTTP APIs (sections 3 and 4) so your errors have a standard shape.", links: [L("RFC 9457", "https://www.rfc-editor.org/rfc/rfc9457.html")] },
    ],
  },
  "M16:Wed": {
    learn: ["routing with path parameters", "the middleware chain (next())", "request and response objects", "composing handlers"],
    steps: [
      { t: "Node.js docs: http.createServer, IncomingMessage and ServerResponse (just the methods you'll use).", links: [node("http", "api/http.html")] },
      { t: "Start your mini framework on node:http: app.use(middleware), app.get/post(path, handler) with :params matched by a compiled RegExp, and a next() that runs the chain in order. Tests with node:test that hit a real server on a random port." },
    ],
  },
  "M16:Fri": {
    learn: ["JSON body parsing with size limits", "error-handling middleware", "validation at the edge", "how Express's router works"],
    steps: [
      { t: "Add a JSON body parser (reject over 1 MB with 413 and bad JSON with 400), an error middleware that turns thrown errors into problem+json, and schema validation with Zod.", links: [L("Zod docs", "https://zod.dev/")] },
      { t: "Read Express 5's router (it lives in the pillarjs/router package): index.js handle(), lib/layer.js match(), lib/route.js dispatch(). Write three differences from your version.", links: [L("pillarjs/router source", "https://github.com/pillarjs/router")] },
    ],
  },
  "M16:Sat": {
    learn: ["designing a resource API", "cursor pagination", "idempotency keys for POST", "OpenAPI specs", "WebSockets for push", "GraphQL and gRPC in one page each"],
    steps: [
      { t: "OpenAPI: read the Getting Started pages of learn.openapis.org, then write openapi.yaml for your API.", links: [L("OpenAPI Learn", "https://learn.openapis.org/")] },
      { t: "Build a notes (or bookmarks) REST API in strict TypeScript on your framework, in memory: CRUD, cursor pagination (opaque base64 cursor), validation, and an Idempotency-Key header that replays the first response for repeated POSTs." },
      { t: "Add a WebSocket endpoint with the ws library that pushes note-created events to connected clients.", links: [L("ws library", "https://github.com/websockets/ws")] },
      { t: "Write tests (node:test or Vitest) and keep CI green. Then read graphql.org Learn (Introduction, Queries) and grpc.io Introduction to gRPC, and note when you'd pick each over REST.", links: [L("graphql.org Learn", "https://graphql.org/learn/"), L("Introduction to gRPC", "https://grpc.io/docs/what-is-grpc/introduction/")] },
    ],
  },

  // ---------- M17 Authentication and web security ----------
  "M17:Mon": {
    learn: ["password hashing: Argon2id, bcrypt, salts, work factors", "login flows and rate limiting", "MFA", "session IDs, cookie flags, rotation and expiry"],
    steps: [
      { t: "OWASP cheat sheets: Password Storage, Authentication, Session Management.", links: [owasp("Password Storage", "Password_Storage_Cheat_Sheet"), owasp("Authentication", "Authentication_Cheat_Sheet"), owasp("Session Management", "Session_Management_Cheat_Sheet")] },
      { t: "Hash a password with Argon2id (the argon2 npm package) and time it; tune the parameters until a hash takes ~250 ms on your machine." },
    ],
  },
  "M17:Wed": {
    learn: ["OAuth 2.0 roles", "the authorization code flow", "PKCE", "access vs refresh tokens", "OpenID Connect ID tokens", "JWT structure and validation"],
    steps: [
      { t: "oauth.com (OAuth 2.0 Simplified): Authorization Code flow, PKCE, and OpenID Connect pages.", links: [L("oauth.com: Authorization Code", "https://www.oauth.com/oauth2-servers/server-side-apps/authorization-code/"), L("oauth.com: PKCE", "https://www.oauth.com/oauth2-servers/pkce/"), L("oauth.com: OpenID Connect", "https://www.oauth.com/oauth2-servers/openid-connect/")] },
      { t: "Walk through the OAuth 2.0 Playground's Authorization Code + PKCE and OpenID Connect flows step by step.", links: [L("oauth.com Playground", "https://www.oauth.com/playground/")] },
      { t: "Draw the authorization code + PKCE flow with all four parties (user, browser, client app, authorization server, resource server) and every redirect and request. Read the OWASP JWT cheat sheet.", links: [owasp("JSON Web Token", "JSON_Web_Token_for_Java_Cheat_Sheet")] },
    ],
  },
  "M17:Fri": {
    learn: ["SQL injection", "reflected and stored XSS", "CSRF", "broken access control"],
    steps: [
      { t: "Create a free PortSwigger account. SQL injection: Retrieving hidden data, and Login bypass.", links: [ps("SQLi retrieving hidden data", "sql-injection/lab-retrieve-hidden-data"), ps("SQLi login bypass", "sql-injection/lab-login-bypass")] },
      { t: "XSS: Reflected XSS into HTML context with nothing encoded, and Stored XSS into HTML context with nothing encoded.", links: [ps("Reflected XSS", "cross-site-scripting/reflected/lab-html-context-nothing-encoded"), ps("Stored XSS", "cross-site-scripting/stored/lab-html-context-nothing-encoded")] },
      { t: "CSRF vulnerability with no defenses; Unprotected admin functionality (access control).", links: [ps("CSRF with no defenses", "csrf/lab-no-defenses"), ps("Unprotected admin functionality", "access-control/lab-unprotected-admin-functionality")] },
      { t: "Read the matching OWASP prevention cheat sheets: XSS Prevention and CSRF Prevention.", links: [owasp("XSS Prevention", "Cross_Site_Scripting_Prevention_Cheat_Sheet"), owasp("CSRF Prevention", "Cross-Site_Request_Forgery_Prevention_Cheat_Sheet")] },
    ],
  },
  "M17:Sat": {
    learn: ["cookie sessions vs JWTs in practice", "refresh token rotation", "RBAC", "social login with OIDC", "security headers and CSP", "STRIDE threat modelling"],
    steps: [
      { t: "Add auth to your Week 16 API: first server-side sessions in HttpOnly, Secure, SameSite=Lax cookies; then JWT access tokens (15 min) + rotating refresh tokens. Add roles (user, admin) checked in middleware." },
      { t: "Add Sign in with Google using an OIDC library (for example openid-client), with state and PKCE.", links: [L("Google Identity: OpenID Connect", "https://developers.google.com/identity/openid-connect/openid-connect")] },
      { t: "Add security headers and a CSP using the OWASP HTTP Headers and CSP cheat sheets; check with MDN's CSP guide.", links: [owasp("HTTP Security Response Headers", "HTTP_Headers_Cheat_Sheet"), owasp("Content Security Policy", "Content_Security_Policy_Cheat_Sheet"), mdnHttp("Content Security Policy", "CSP")] },
      { t: "Write a one-page STRIDE threat model of your API using the OWASP Threat Modeling cheat sheet. Tests for every auth rule; keep CI green.", links: [owasp("Threat Modeling", "Threat_Modeling_Cheat_Sheet")] },
    ],
  },

  // ---------- M18 SQL and data modelling ----------
  "M18:Mon": {
    learn: ["SELECT, WHERE, ORDER BY, LIMIT", "joins (inner, left, right, full)", "NULL handling", "aggregates and GROUP BY / HAVING", "INSERT, UPDATE, DELETE", "CREATE TABLE and constraints"],
    steps: [
      { t: "SQLBolt: all 18 lessons, doing every exercise.", links: [L("SQLBolt", "https://sqlbolt.com/")] },
      { t: "Install PostgreSQL (or run postgres in Docker) and work through the official tutorial chapters 2 The SQL Language and 3 Advanced Features in psql.", links: [pg("Tutorial", "tutorial"), pg("The SQL Language", "tutorial-sql"), pg("Advanced Features", "tutorial-advanced")] },
    ],
  },
  "M18:Wed": {
    learn: ["joins in practice", "self joins", "subqueries", "aggregation with filters"],
    steps: [
      { t: "pgexercises: every question in Basic, Joins and Subqueries, and Aggregates. Write your answer before looking at theirs.", links: [pgx("Basic", "basic"), pgx("Joins and Subqueries", "joins"), pgx("Aggregates", "aggregates")] },
    ],
  },
  "M18:Fri": {
    learn: ["window functions (ROW_NUMBER, RANK, LAG, running totals)", "CTEs and recursive CTEs", "normal forms 1NF-3NF and when to denormalise"],
    steps: [
      { t: "PostgreSQL docs: Window Functions (tutorial) and WITH Queries (CTEs), including WITH RECURSIVE.", links: [pg("Window Functions", "tutorial-window"), pg("WITH Queries", "queries-with")] },
      { t: "pgexercises: Recursive, and the window-function questions at the end of Aggregates.", links: [pgx("Recursive", "recursive")] },
      { t: "Read about normalisation (1NF, 2NF, 3NF) and write one example table that violates each and its fix.", links: [L("Database normalization (Wikipedia)", "https://en.wikipedia.org/wiki/Database_normalization")] },
      { t: "SQL Antipatterns (Bill Karwin): Jaywalking, Naive Trees, ID Required, Keyless Entry chapters (optional reference)." },
    ],
  },
  "M18:Sat": {
    learn: ["schema design from requirements", "ER diagrams", "migrations", "raw SQL with parameters vs an ORM", "the N+1 query problem"],
    steps: [
      { t: "Design the schema: users, roles (M:N via user_roles), notes, tags (M:N). Draw the ER diagram (dbdiagram.io or Mermaid).", links: [L("dbdiagram.io", "https://dbdiagram.io/")] },
      { t: "Write migrations (node-pg-migrate or plain numbered .sql files), then replace the in-memory store with Postgres using the pg driver and parameterised queries only.", links: [L("node-postgres (pg)", "https://node-postgres.com/")] },
      { t: "Port the data layer to an ORM (Drizzle or Prisma). Write an endpoint that lists notes with tags, log the queries, find the N+1, and fix it with a join or the ORM's include.", links: [L("Drizzle ORM", "https://orm.drizzle.team/docs/overview"), L("Prisma", "https://www.prisma.io/docs")] },
      { t: "Integration tests against a real test database; keep CI green (a postgres service container in GitHub Actions)." },
    ],
  },

  // ---------- M19 Database internals ----------
  "M19:Mon": {
    learn: ["B-tree index structure: leaf nodes and the search tree", "index range scans", "concatenated indexes and column order", "functions on columns defeat indexes", "when an index isn't used"],
    steps: [
      { t: "Use The Index, Luke: chapter 1 Anatomy of an Index, then chapter 2 The Where Clause (equality, concatenated keys, functions, bind parameters, ranges, LIKE).", links: [L("Use The Index, Luke: Anatomy of an Index", "https://use-the-index-luke.com/sql/anatomy"), L("Use The Index, Luke: The Where Clause", "https://use-the-index-luke.com/sql/where-clause")] },
      { t: "PostgreSQL docs: Using EXPLAIN. Run EXPLAIN on three of your queries and name the scan type of each.", links: [pg("Using EXPLAIN", "using-explain")] },
    ],
  },
  "M19:Wed": {
    learn: ["log-structured storage and SSTables", "LSM trees and compaction", "B-trees and page splits", "write amplification", "row vs column storage"],
    steps: [
      { t: "DDIA (2nd ed.) ch 4 Storage and Retrieval.", links: [dd(4, "Storage and Retrieval")] },
      { t: "CMU 15-445 (Andy Pavlo): the lectures on database storage and B+trees (watch at 1.25×).", links: [yt("CMU 15-445: Database Storage", "CMU 15-445 database storage lecture Andy Pavlo"), yt("CMU 15-445: B+Tree Indexes", "CMU 15-445 B+Tree index lecture Andy Pavlo")] },
      { t: "Draw a B+tree of order 4 after inserting 1-12, and an LSM tree: memtable → flushed SSTables → one compaction." },
    ],
  },
  "M19:Fri": {
    learn: ["ACID", "dirty reads/writes, read skew, lost updates, write skew, phantoms", "read committed, snapshot isolation, serializable", "MVCC in Postgres", "SELECT … FOR UPDATE"],
    steps: [
      { t: "DDIA (2nd ed.) ch 8 Transactions.", links: [dd(8, "Transactions")] },
      { t: "PostgreSQL docs: Concurrency Control (MVCC): Introduction, Transaction Isolation, Explicit Locking.", links: [pg("Concurrency Control", "mvcc"), pg("Transaction Isolation", "transaction-iso"), pg("Explicit Locking", "explicit-locking")] },
      { t: "Write one concrete example of each anomaly (two transactions, step by step) in your notes." },
    ],
  },
  "M19:Sat": {
    learn: ["generating realistic data", "EXPLAIN ANALYZE", "composite and partial indexes", "reproducing a lost update", "fixing with locks or isolation"],
    steps: [
      { t: "Load 1M+ rows with generate_series. Write 5 slow queries (filter, sort + limit, join, LIKE prefix, aggregate), record EXPLAIN (ANALYZE, BUFFERS) for each, add the right index, and record before/after timings in a table.", links: [pg("generate_series", "functions-srf")] },
      { t: "In two psql windows, reproduce a lost update on a counter (read, compute, write in both). Fix it with SELECT … FOR UPDATE, then reset and fix it with SERIALIZABLE and a retry on serialization failure." },
      { t: "Add tests for the fixed code path; keep CI green." },
    ],
  },

  // ---------- M20 Caching, Redis, queues and NoSQL ----------
  "M20:Mon": {
    learn: ["reliability, scalability, maintainability as trade-offs", "describing load and performance (percentiles)", "relational, document and graph models", "query languages"],
    steps: [
      { t: "DDIA (2nd ed.) ch 1 Trade-Offs in Data Systems Architecture, ch 2 Defining Nonfunctional Requirements, ch 3 Data Models and Query Languages.", links: [dd(1, "Trade-Offs in Data Systems Architecture"), dd(2, "Defining Nonfunctional Requirements"), dd(3, "Data Models and Query Languages")] },
      { t: "Write in your notes how you'd describe your API's load (requests/s, read:write ratio) and its p50/p95/p99 latency target." },
    ],
  },
  "M20:Wed": {
    learn: ["strings, hashes, lists, sets, sorted sets, streams", "TTLs and eviction", "cache-aside, write-through, write-behind", "invalidation", "cache stampedes and how to prevent them"],
    steps: [
      { t: "Redis docs: Understand Redis data types. Try each type's main commands in redis-cli (SET/GET/EXPIRE, HSET, LPUSH/BRPOP, SADD, ZADD/ZRANGE, XADD/XREAD).", links: [L("Redis data types", "https://redis.io/docs/latest/develop/data-types/")] },
      { t: "AWS whitepaper Database Caching Strategies Using Redis: the Caching patterns page. Then read about cache stampedes and the fixes (locking, early recompute, jitter).", links: [L("AWS: Caching patterns", "https://docs.aws.amazon.com/whitepapers/latest/database-caching-strategies-using-redis/caching-patterns.html"), L("Cache stampede (Wikipedia)", "https://en.wikipedia.org/wiki/Cache_stampede")] },
    ],
  },
  "M20:Fri": {
    learn: ["logs, topics, partitions, consumer groups", "at-most-once, at-least-once, effectively-once", "the transactional outbox", "distributed locks and fencing tokens"],
    steps: [
      { t: "Apache Kafka docs: Introduction.", links: [L("Kafka: Introduction", "https://kafka.apache.org/intro")] },
      { t: "microservices.io: Transactional outbox pattern.", links: [L("Transactional outbox", "https://microservices.io/patterns/data/transactional-outbox.html")] },
      { t: "Martin Kleppmann: How to do distributed locking (fencing tokens, why Redlock is risky).", links: [L("Kleppmann: How to do distributed locking", "https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html")] },
      { t: "DDIA (2nd ed.) ch 12 Stream Processing, first half (up to and including the section on databases and streams).", links: [dd(12, "Stream Processing")] },
    ],
  },
  "M20:Sat": {
    learn: ["cache-aside in code", "measuring latency percentiles", "token-bucket rate limiting with atomic Lua", "job queues with retries and dead letters"],
    steps: [
      { t: "Add Redis cache-aside to your two hottest GET endpoints with TTLs and invalidation on writes. Measure p50/p95 with autocannon or k6 before and after.", links: [L("autocannon", "https://github.com/mcollina/autocannon")] },
      { t: "Write a token-bucket rate limiter in Redis yourself using a Lua script (EVAL) so refill + take is atomic; return 429 with Retry-After.", links: [L("Redis: Scripting with Lua", "https://redis.io/docs/latest/develop/programmability/eval-intro/")] },
      { t: "Move email/notification sending to a BullMQ queue with attempts, exponential backoff, and failed jobs moved to a dead-letter queue you can inspect.", links: [L("BullMQ docs", "https://docs.bullmq.io/")] },
      { t: "Tests for each; keep CI green." },
    ],
  },

  // ---------- M21 Testing, logging, real-time and the Phase 4 project ----------
  "M21:Mon": {
    learn: ["the test pyramid", "unit vs integration vs end-to-end", "test doubles: dummy, fake, stub, spy, mock", "classical vs mockist testing"],
    steps: [
      { t: "Martin Fowler's site: The Practical Test Pyramid (Ham Vocke) and Mocks Aren't Stubs.", links: [fowler("The Practical Test Pyramid", "articles/practical-test-pyramid.html"), fowler("Mocks Aren't Stubs", "articles/mocksArentStubs.html")] },
      { t: "Unit Testing: Principles, Practices, and Patterns (Khorikov) Part 1 (ch 1-3) and Part 2 (ch 4-7), at your own pace this week." },
    ],
  },
  "M21:Wed": {
    learn: ["testing against a real Postgres", "test isolation (transactions or truncation)", "fixtures and factories", "testing HTTP handlers"],
    steps: [
      { t: "Testcontainers for Node.js: Quickstart and the PostgreSQL module.", links: [L("Testcontainers for Node.js", "https://node.testcontainers.org/")] },
      { t: "Write unit tests for your domain rules and integration tests that start the API against a Testcontainers Postgres, wrapping each test in a transaction that rolls back. Aim to cover every endpoint's happy path and one failure each." },
    ],
  },
  "M21:Fri": {
    learn: ["structured JSON logs", "request IDs and correlation", "liveness vs readiness", "graceful shutdown on SIGTERM"],
    steps: [
      { t: "Pino docs: getting started and child loggers. Add a request-ID middleware (accept X-Request-Id or generate one) that puts the ID on every log line.", links: [L("Pino", "https://getpino.io/")] },
      { t: "Add GET /livez (process is up) and GET /readyz (DB and Redis reachable). On SIGTERM: stop accepting connections, finish in-flight requests, close DB/Redis, exit. Test it with kill -TERM during a slow request." },
    ],
  },
  "M21:Sat": {
    learn: ["load testing", "finding a bottleneck", "architecture diagrams", "architecture decision records"],
    steps: [
      { t: "k6 docs: Get started (write and run your first test, thresholds).", links: [L("k6: Get started", "https://grafana.com/docs/k6/latest/get-started/")] },
      { t: "Load test the API with k6 at increasing virtual users; find the first bottleneck (CPU, a pool size, a missing index), fix it, and record before/after." },
      { t: "Write the README: an architecture diagram (C4 container level), how to run it, and 3 ADRs using Michael Nygard's template.", links: [L("Nygard: Documenting Architecture Decisions", "https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions"), L("C4 model", "https://c4model.com/")] },
    ],
  },

  // ---------- M38 Design kata 1: pastebin ----------
  "M38:0": {
    learn: ["functional and non-functional requirements", "back-of-the-envelope estimates", "API and schema design", "ID generation", "read-heavy caching"],
    steps: [
      { t: "Timer on for 90 minutes, only your Phase 4 notes open. Write: requirements, estimates (10M pastes/month → writes/s, reads/s at 10:1, storage per year with an average paste size), the API, the schema, and a diagram (client → API → Postgres + Redis + blob storage)." },
      { t: "Decide and justify in one paragraph each: how short IDs are generated, where paste bodies live, how expiry is enforced, and what gets cached." },
    ],
  },
  "M38:1": {
    learn: ["comparing with a reference design", "spotting missing requirements"],
    steps: [
      { t: "Read the System Design Primer's Pastebin solution (and skim the URL shortener solution, which uses the same ideas).", links: [L("System Design Primer: Pastebin", "https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/pastebin/README.md")] },
      { t: "Write down three things you missed and why, then revise your diagram." },
    ],
  },
  "M38:2": {
    learn: ["testing a design decision empirically", "the birthday paradox", "cache hit rate"],
    steps: [
      { t: "Pick the riskiest decision. Either: generate 1M IDs your way and count collisions (and compute the expected number with the birthday bound), or run k6 against your Phase 4 API with a Zipf-like key distribution and measure the cache hit rate via Redis INFO stats.", links: [L("Birthday problem (Wikipedia)", "https://en.wikipedia.org/wiki/Birthday_problem")] },
      { t: "Write the result and whether you'd keep the decision." },
    ],
  },

  // ---------- M39 Writing code people can change ----------
  "M39:0": {
    learn: ["complexity: change amplification, cognitive load, unknown unknowns", "strategic vs tactical programming", "deep vs shallow modules", "information hiding and leakage", "general-purpose modules"],
    steps: [
      { t: "A Philosophy of Software Design (Ousterhout, 2nd ed.) ch 1 Introduction, 2 The Nature of Complexity, 3 Working Code Isn't Enough, 4 Modules Should Be Deep, 5 Information Hiding (and Leakage), 6 General-Purpose Modules are Deeper.", links: [L("A Philosophy of Software Design (book site)", "https://web.stanford.edu/~ouster/cgi-bin/book.php")] },
      { t: "List three shallow modules in your Phase 4 API (lots of interface, little behaviour) and sketch a deeper replacement for one." },
    ],
  },
  "M39:1": {
    learn: ["different layer, different abstraction", "pass-through methods", "pull complexity downwards", "better together or apart", "define errors out of existence", "comments that say why"],
    steps: [
      { t: "A Philosophy of Software Design ch 7 Different Layer, Different Abstraction, 8 Pull Complexity Downwards, 9 Better Together Or Better Apart?, 10 Define Errors Out Of Existence. Then ch 12-13 on comments." },
      { t: "Rewrite the comments in one file of your API so each says why (or what's not obvious), and delete those that repeat the code." },
    ],
  },
  "M39:2": {
    learn: ["refactoring as small behaviour-preserving steps", "tests first", "code smells", "the refactoring catalog"],
    steps: [
      { t: "Refactoring (Fowler, 2nd ed.) ch 1 Refactoring: A First Example: type along in JavaScript, running tests after every step.", links: [L("Refactoring (book site)", "https://martinfowler.com/books/refactoring.html")] },
      { t: "Refactoring ch 2 Principles in Refactoring and ch 3 Bad Smells in Code. Match each smell to refactoring.guru's catalog page.", links: [L("refactoring.guru: Code smells", "https://refactoring.guru/refactoring/smells"), L("refactoring.guru: Refactoring techniques", "https://refactoring.guru/refactoring/techniques")] },
    ],
  },
  "M39:3": {
    learn: ["characterisation tests", "small safe commits", "mutation testing and surviving mutants"],
    steps: [
      { t: "Characterise your Phase 3 todo app and one module of your Phase 4 API with tests first, then remove three smells in separate small commits." },
      { t: "Stryker Mutator: Getting started for JavaScript/TypeScript. Run it on that module and kill at least three surviving mutants by improving tests.", links: [L("StrykerJS: Getting started", "https://stryker-mutator.io/docs/stryker-js/getting-started/")] },
    ],
  },

  // ---------- M40 Debugging, real codebases, open source and code review ----------
  "M40:0": {
    learn: ["Agans's 9 rules: understand the system, make it fail, quit thinking and look, divide and conquer, change one thing at a time, keep an audit trail, check the plug, get a fresh view, if you didn't fix it it ain't fixed"],
    steps: [
      { t: "Debugging: The 9 Indispensable Rules (David Agans): the whole book; at minimum the nine rule chapters.", links: [L("Debugging Rules (book site)", "https://debuggingrules.com/")] },
      { t: "Take one real bug from your earlier builds and write how each rule would have found it faster." },
    ],
  },
  "M40:1": {
    learn: ["breakpoints, conditional breakpoints, logpoints", "stepping and the call stack", "watching variables"],
    steps: [
      { t: "VS Code docs: Node.js debugging (launch configs, attach, breakpoints, logpoints). Set a conditional breakpoint in your API and walk the call stack.", links: [L("VS Code: Node.js debugging", "https://code.visualstudio.com/docs/nodejs/nodejs-debugging")] },
      { t: "IntelliJ IDEA docs: Debug code. Do the same in one of your Java DSA solutions, then use Evaluate Expression and Drop Frame.", links: [L("IntelliJ IDEA: Debug code", "https://www.jetbrains.com/help/idea/debugging-code.html")] },
    ],
  },
  "M40:2": {
    learn: ["reading an unfamiliar codebase", "running its tests", "tracing a feature end to end", "seams and characterisation tests"],
    steps: [
      { t: "Clone a mid-size open-source project in a language you know (a Node library you use is ideal). Get its tests running locally by following CONTRIBUTING." },
      { t: "Pick one feature and trace it from the public API to the lowest layer with the debugger. Draw the map of files and calls." },
      { t: "Working Effectively with Legacy Code (Feathers): ch 2 Working with Feedback, ch 4 The Seam Model, ch 13 I Need to Make a Change, but I Don't Know What Tests to Write (characterisation tests)." },
    ],
  },
  "M40:3": {
    learn: ["finding a good first issue", "forks, branches and pull requests", "following CONTRIBUTING"],
    steps: [
      { t: "Read GitHub's first-contributions guide, then find an issue labelled good first issue (or a docs or test gap) in the project you mapped.", links: [L("first-contributions", "https://github.com/firstcontributions/first-contributions"), L("goodfirstissue.dev", "https://goodfirstissue.dev/")] },
      { t: "Fix it, run the project's tests and linters, and open a PR with a clear description following its template." },
    ],
  },
  "M40:4": {
    learn: ["what reviewers look for", "writing useful, kind comments", "small CLs"],
    steps: [
      { t: "Google's Engineering Practices: How to do a code review (all pages) and The CL author's guide.", links: [gep("How to do a code review", "reviewer/"), gep("The CL author's guide", "developer/")] },
      { t: "Review one open PR in that project (or a friend's): at least three useful comments, each saying what and why, marking nits as nits." },
    ],
  },

  // ---------- M41 Application architecture, then NestJS ----------
  "M41:0": {
    learn: ["presentation, domain and data layers", "ports and adapters (hexagonal architecture)", "dependency direction", "the dependency rule"],
    steps: [
      { t: "Martin Fowler: Presentation Domain Data Layering. Alistair Cockburn: Hexagonal Architecture.", links: [fowler("Presentation Domain Data Layering", "bliki/PresentationDomainDataLayering.html"), L("Cockburn: Hexagonal Architecture", "https://alistair.cockburn.us/hexagonal-architecture/")] },
      { t: "Draw your Phase 4 API as it is (which modules import express, pg, redis), then as it should be (domain in the middle, adapters outside)." },
    ],
  },
  "M41:1": {
    learn: ["ubiquitous language", "bounded contexts", "subdomains", "context mapping", "entities vs value objects", "aggregates and their boundaries"],
    steps: [
      { t: "Domain-Driven Design Distilled (Vernon) ch 1 DDD for Me, 2 Strategic Design with Bounded Contexts and the Ubiquitous Language, 3 Strategic Design with Subdomains, 4 Strategic Design with Context Mapping, then ch 5 Tactical Design with Aggregates (for the aggregate exercise)." },
      { t: "In your domain, name one entity, one value object and one aggregate with its invariant." },
    ],
  },
  "M41:2": {
    learn: ["restructuring into layers", "constructor injection by hand", "keeping frameworks at the edges"],
    steps: [
      { t: "Restructure the API: domain/ (pure rules, no imports of express, pg or redis), application/ (use cases), adapters/ (HTTP, Postgres, Redis), and a composition root that wires them with constructor injection. Keep every test green; add an ESLint no-restricted-imports rule that enforces the dependency rule.", links: [L("ESLint: no-restricted-imports", "https://eslint.org/docs/latest/rules/no-restricted-imports")] },
    ],
  },
  "M41:3": {
    learn: ["Nest modules, controllers, providers", "dependency injection in Nest", "pipes for validation", "guards for auth", "exception filters", "custom providers and scopes", "testing modules"],
    steps: [
      { t: "NestJS docs Overview in order: First steps, Controllers, Providers, Modules, Middleware, Exception filters, Pipes, Guards, Interceptors.", links: [nest("First steps", "first-steps"), nest("Controllers", "controllers"), nest("Providers", "providers"), nest("Modules", "modules"), nest("Pipes", "pipes"), nest("Guards", "guards"), nest("Exception filters", "exception-filters")] },
      { t: "NestJS Fundamentals: Custom providers, Injection scopes, Testing.", links: [nest("Custom providers", "fundamentals/custom-providers"), nest("Injection scopes", "fundamentals/injection-scopes"), nest("Testing", "fundamentals/testing")] },
      { t: "Port two modules of your API to Nest with a ValidationPipe and an auth guard. Write a table: each Nest concept → the piece you built by hand." },
    ],
  },

  // ---------- M42 Working on a team ----------
  "M42:0": {
    learn: ["Scrum roles, events and artefacts", "Kanban: WIP limits and flow", "when each fits"],
    steps: [
      { t: "Read the Scrum Guide (2020) and the Kanban Guide.", links: [L("The Scrum Guide", "https://scrumguides.org/scrum-guide.html"), L("The Kanban Guide", "https://kanbanguides.org/english/")] },
      { t: "Write half a page on what each is for and when you'd use which." },
    ],
  },
  "M42:1": {
    learn: ["epics, stories, tasks", "acceptance criteria", "relative estimation"],
    steps: [
      { t: "GitHub Docs: About Projects and the quickstart. Create a board for your capstone idea.", links: [L("GitHub Projects", "https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects")] },
      { t: "Break the capstone into one epic, 6-10 stories with acceptance criteria, and tasks. Estimate each S/M/L with a reason." },
    ],
  },
  "M42:2": {
    learn: ["writing CL descriptions", "design docs: context, goals, non-goals, options, decision", "the staff engineer's map of a role"],
    steps: [
      { t: "Google eng practices: Writing good CL descriptions. Rewrite the descriptions of three of your past PRs.", links: [gep("Writing good CL descriptions", "developer/cl-descriptions.html")] },
      { t: "Malte Ubl: Design Docs at Google. Then write a one-page design doc for a small feature of your API.", links: [L("Design Docs at Google", "https://www.industrialempathy.com/posts/design-docs-at-google/")] },
      { t: "The Staff Engineer's Path (Tanya Reilly) ch 1 What Would You Say You Do Here?" },
    ],
  },
  "M42:3": {
    learn: ["running a retrospective", "turning feedback into one change"],
    steps: [
      { t: "Atlassian Team Playbook: Retrospective play (and Project kickoff for later).", links: [L("Atlassian: Retrospective", "https://www.atlassian.com/team-playbook/plays/retrospective"), L("Atlassian: Project kickoff", "https://www.atlassian.com/team-playbook/plays/project-kickoff")] },
      { t: "Run a retro on your last month of the plan: what went well, what didn't, one change. Keep it in your notes." },
    ],
  },

  // ---------- M43 Python as a second language ----------
  "M43:0": {
    learn: ["numbers, strings, lists", "control flow, functions, default and keyword args", "lists, tuples, sets, dicts, comprehensions", "modules and packages", "unpacking"],
    steps: [
      { t: "The Python Tutorial sections 3 An Informal Introduction, 4 More Control Flow Tools, 5 Data Structures, 6 Modules.", links: [py(3, "An Informal Introduction", "introduction"), py(4, "More Control Flow Tools", "controlflow"), py(5, "Data Structures", "datastructures"), py(6, "Modules", "modules")] },
      { t: "Exercism Python, the Pythonic way: Guido's Gorgeous Lasagna, Little Sister's Vocabulary (strings), Card Games (lists), Inventory Management (dicts), Cater Waiter (sets and comprehensions).", links: [ex("python", "guidos-gorgeous-lasagna", "Guido's Gorgeous Lasagna"), ex("python", "little-sisters-vocab", "Little Sister's Vocabulary"), ex("python", "card-games", "Card Games"), ex("python", "inventory-management", "Inventory Management"), ex("python", "cater-waiter", "Cater Waiter")] },
    ],
  },
  "M43:1": {
    learn: ["input/output and f-strings", "exceptions and context managers", "classes, dataclasses", "iterators and generators", "uv projects, ruff, pytest, pyright"],
    steps: [
      { t: "The Python Tutorial sections 7 Input and Output, 8 Errors and Exceptions, 9 Classes; then the dataclasses docs.", links: [py(7, "Input and Output", "inputoutput"), py(8, "Errors and Exceptions", "errors"), py(9, "Classes", "classes"), L("dataclasses docs", "https://docs.python.org/3/library/dataclasses.html")] },
      { t: "Exercism Python: Ellen's Alien Game (classes) and Plane Tickets (generators).", links: [ex("python", "ellens-alien-game", "Ellen's Alien Game"), ex("python", "plane-tickets", "Plane Tickets")] },
      { t: "uv docs: Getting started and Working on projects. Create a uv project with pyproject.toml, add ruff and pytest, and type-check with pyright.", links: [L("uv: Getting started", "https://docs.astral.sh/uv/getting-started/"), L("uv: Working on projects", "https://docs.astral.sh/uv/guides/projects/"), L("Ruff", "https://docs.astral.sh/ruff/"), L("pytest: Get started", "https://docs.pytest.org/en/stable/getting-started.html")] },
    ],
  },
  "M43:2": {
    learn: ["pathlib, json, csv, argparse", "HTTP with httpx", "regular expressions", "writing a CLI"],
    steps: [
      { t: "Write a script that does a chore of yours: rename files with pathlib, call an API with httpx and save JSON, or parse your Phase 4 API's JSON logs and print the 10 slowest endpoints. Use argparse and type hints.", links: [L("pathlib", "https://docs.python.org/3/library/pathlib.html"), L("argparse tutorial", "https://docs.python.org/3/howto/argparse.html"), L("HTTPX", "https://www.python-httpx.org/")] },
    ],
  },
  "M43:3": {
    learn: ["FastAPI path operations", "Pydantic models", "dependency injection", "SQL databases with SQLModel", "testing with TestClient", "pandas DataFrames"],
    steps: [
      { t: "FastAPI Tutorial - User Guide: First Steps, Path Parameters, Query Parameters, Request Body, Response Model, Handling Errors, Dependencies, SQL (Relational) Databases, Testing.", links: [fa("First Steps", "first-steps"), fa("Request Body", "body"), fa("Dependencies", "dependencies"), fa("SQL Databases", "sql-databases"), fa("Testing", "testing")] },
      { t: "Build a small FastAPI service with typed models, a SQLite or Postgres table, a dependency for the DB session, and pytest tests. Load a CSV with pandas and serve one aggregate (group-by) from it.", links: [L("pandas: 10 minutes to pandas", "https://pandas.pydata.org/docs/user_guide/10min.html")] },
    ],
  },

  // ---------- M44 Engineering with AI coding tools ----------
  "M44:0": {
    learn: ["what coding agents can and can't do", "project instruction files", "permissions and sandboxes"],
    steps: [
      { t: "Install one AI coding tool. Read its best-practices and security pages. For Claude Code: Best practices and Security.", links: [L("Claude Code: Best practices", "https://www.anthropic.com/engineering/claude-code-best-practices"), L("Claude Code: Security", "https://code.claude.com/docs/en/security"), L("GitHub Copilot docs", "https://docs.github.com/en/copilot")] },
      { t: "Write a project instructions file (for example CLAUDE.md or AGENTS.md) for your foundations repo: conventions, the test command, and what not to touch." },
    ],
  },
  "M44:1": {
    learn: ["plan → approve → implement → test loops", "keeping changes small", "catching agent mistakes"],
    steps: [
      { t: "Simon Willison: Here's how I use LLMs to help me write code.", links: [L("Simon Willison: using LLMs for code", "https://simonwillison.net/2025/Mar/11/using-llms-for-code/")] },
      { t: "Add one feature to your Phase 4 API with the agent: ask for a plan first, approve each step, run tests after each change. Log every mistake it made and how you caught it." },
    ],
  },
  "M44:2": {
    learn: ["reviewing generated code", "property-based and adversarial tests", "owning the result"],
    steps: [
      { t: "Ask the tool for a retry helper with exponential backoff and full jitter. Review it line by line against the AWS Architecture Blog post on backoff and jitter, write tests that break it (zero retries, abort signal, non-retryable errors), then fix it yourself.", links: [L("AWS: Exponential Backoff And Jitter", "https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/")] },
    ],
  },
  "M44:3": {
    learn: ["prompt injection", "supply chain risks of agents", "guardrails: sandbox, least privilege, no secrets"],
    steps: [
      { t: "OWASP Top 10 for LLM Applications: LLM01 Prompt Injection and LLM03 Supply Chain. Skim Simon Willison's prompt-injection posts.", links: [L("OWASP LLM01 Prompt Injection", "https://genai.owasp.org/llmrisk/llm01-prompt-injection/"), L("OWASP Top 10 for LLM Applications", "https://genai.owasp.org/llm-top-10/"), L("Simon Willison: prompt injection", "https://simonwillison.net/tags/prompt-injection/")] },
      { t: "Put a hidden instruction in a README (for example in an HTML comment) and see whether your agent follows it. Write down the guardrails you'll keep." },
    ],
  },

  // ---------- M45 Building with LLMs I ----------
  "M45:0": {
    learn: ["messages: system, user, assistant", "tokens and pricing", "streaming", "model choice"],
    steps: [
      { t: "Your provider's quickstart. For Claude: Get started, then Streaming Messages, then Pricing.", links: [claude("Get started", "get-started"), claude("Streaming", "build-with-claude/streaming"), claude("Pricing", "about-claude/pricing")] },
      { t: "From your Phase 4 API (TypeScript) or a Python script: make a call, stream a response to the client, and log input/output tokens and cost per request." },
    ],
  },
  "M45:1": {
    learn: ["JSON schemas for output", "validation and retries", "measuring failure rates"],
    steps: [
      { t: "Claude docs: Structured outputs.", links: [claude("Structured outputs", "build-with-claude/structured-outputs")] },
      { t: "Add POST /triage that turns a free-text bug report into a validated object (title, severity enum, component, steps[]) with Zod. Reject and retry on invalid output; count the rate over 50 varied inputs." },
    ],
  },
  "M45:2": {
    learn: ["tool definitions", "the tool-use loop", "step limits", "human approval before side effects"],
    steps: [
      { t: "Claude docs: Tool use overview (how tool use works, the loop, returning tool_result blocks). Then Anthropic's Building effective agents.", links: [claude("Tool use", "agents-and-tools/tool-use/overview"), L("Anthropic: Building effective agents", "https://www.anthropic.com/engineering/building-effective-agents")] },
      { t: "Give the model two tools backed by your API (search_notes, create_note). Write the loop yourself with a step limit of 8 and an approval prompt before any create." },
    ],
  },
  "M45:3": {
    learn: ["MCP hosts, clients and servers", "tools, resources and prompts", "transports (stdio, HTTP)"],
    steps: [
      { t: "Model Context Protocol docs: Introduction, Architecture overview, then Build an MCP server.", links: [L("MCP: Introduction", "https://modelcontextprotocol.io/docs/getting-started/intro"), L("MCP: Build a server", "https://modelcontextprotocol.io/docs/develop/build-server")] },
      { t: "Expose the same two tools as an MCP server (TypeScript or Python SDK) and use it from an MCP-capable client. Write what MCP standardises and what it doesn't." },
    ],
  },

  // ---------- M46 Building with LLMs II ----------
  "M46:0": {
    learn: ["embeddings and vector similarity", "cosine vs inner product", "exact vs approximate search", "HNSW vs IVFFlat"],
    steps: [
      { t: "pgvector README: Getting Started, Querying, Indexing (HNSW and IVFFlat).", links: [L("pgvector README", "https://github.com/pgvector/pgvector")] },
      { t: "Your provider's embeddings guide (Claude docs: Embeddings).", links: [claude("Embeddings", "build-with-claude/embeddings")] },
      { t: "Embed 10k+ chunks (your notes or a docs set), run top-k queries with and without an HNSW index, and record recall and latency for both." },
    ],
  },
  "M46:1": {
    learn: ["chunking", "retrieve → generate", "grounded answers with citations", "saying I don't know"],
    steps: [
      { t: "Claude docs: Citations (or your provider's equivalent).", links: [claude("Citations", "build-with-claude/citations")] },
      { t: "Build POST /ask: retrieve the top chunks above a similarity threshold, answer only from them, return citations (chunk ids), and answer \"I don't know\" when nothing clears the threshold." },
    ],
  },
  "M46:2": {
    learn: ["eval cases and assertions", "LLM-graded rubrics", "regression testing in CI"],
    steps: [
      { t: "Promptfoo docs: Getting started and Configuration guide (assertions, providers, test cases).", links: [L("Promptfoo: Getting started", "https://www.promptfoo.dev/docs/getting-started/"), L("Promptfoo: Configuration guide", "https://www.promptfoo.dev/docs/configuration/guide/")] },
      { t: "Write 25+ cases (good answers, required refusals, injection attempts hidden in retrieved text). Run them in CI and make one change that measurably improves the score.", links: [claude("Define success and build evals", "test-and-evaluate/develop-tests")] },
    ],
  },
  "M46:3": {
    learn: ["indirect prompt injection", "sensitive data disclosure", "excessive agency", "tracing and cost per request"],
    steps: [
      { t: "OWASP Top 10 for LLM Applications: LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, LLM06 Excessive Agency.", links: [L("OWASP Top 10 for LLM Applications", "https://genai.owasp.org/llm-top-10/")] },
      { t: "Plant a hidden instruction in one stored note and confirm /ask ignores it. Trace retrieve and generate as spans with OpenTelemetry (or structured logs) including tokens and cost.", links: [L("OpenTelemetry: Node.js getting started", "https://opentelemetry.io/docs/languages/js/getting-started/nodejs/")] },
    ],
  },
};
