import "server-only";
// Main track Phases 7-9, day by day: bundlers, React and Next.js internals, infrastructure, the cloud,
// distributed systems, system design, the capstone and getting hired.
import type { DayPlans } from "./types";
import { L, bbg, dd, k8s, pg, react, reactRef, sre, yt } from "./links";

const next = (t: string, path: string) => L(`Next.js docs: ${t}`, `https://nextjs.org/docs/app/${path}`);
const cf = (t: string, path: string) => L(`Cloudflare Learning: ${t}`, `https://www.cloudflare.com/learning/${path}/`);
const ngx = (t: string, path: string) => L(`NGINX docs: ${t}`, `https://nginx.org/en/docs/${path}.html`);
const docker = (t: string, path: string) => L(`Docker docs: ${t}`, `https://docs.docker.com/${path}/`);
const tf = (t: string, path: string) => L(`Terraform: ${t}`, `https://developer.hashicorp.com/terraform/${path}`);
const aws = (t: string, path: string) => L(`AWS docs: ${t}`, `https://docs.aws.amazon.com/${path}`);
const azp = (t: string, slug: string) => L(`Azure pattern: ${t}`, `https://learn.microsoft.com/en-us/azure/architecture/patterns/${slug}`);
const tih = (t: string, slug: string) => L(`Tech Interview Handbook: ${t}`, `https://www.techinterviewhandbook.org/${slug}/`);
const wd = (t: string, slug: string) => L(`web.dev: ${t}`, `https://web.dev/articles/${slug}`);

export const DAYS_MAIN_C: DayPlans = {
  // ---------- M22 Modules, bundlers and chunks ----------
  "M22:Mon": {
    learn: ["why bundlers exist", "native ES modules in the browser", "dev server vs production build", "the module graph", "parsing to an AST"],
    steps: [
      { t: "Vite docs: Why Vite, then Features (skim).", links: [L("Vite: Why Vite", "https://vite.dev/guide/why"), L("Vite: Features", "https://vite.dev/guide/features")] },
      { t: "webpack docs: Concepts (entry, output, loaders, plugins, mode) for the vocabulary every bundler shares.", links: [L("webpack: Concepts", "https://webpack.js.org/concepts/")] },
      { t: "Paste an ES module with two imports into AST Explorer (parser: @babel/parser) and inspect the ImportDeclaration nodes: find source.value and the specifiers.", links: [L("AST Explorer", "https://astexplorer.net/")] },
    ],
  },
  "M22:Wed": {
    learn: ["dependency graph construction", "transpiling each module", "wrapping modules in functions with require/exports", "the bundle runtime"],
    steps: [
      { t: "Watch Ronen Amiel's talk Build Your Own Webpack.", links: [yt("Ronen Amiel: Build Your Own Webpack", "Ronen Amiel Build Your Own Webpack")] },
      { t: "Read minipack's src/minipack.js top to bottom (it's ~200 heavily commented lines): createAsset, createGraph, bundle.", links: [L("minipack (GitHub)", "https://github.com/ronami/minipack")] },
    ],
  },
  "M22:Fri": {
    learn: ["code splitting with import()", "chunks and chunk loading", "content hashes and caching", "tree shaking"],
    steps: [
      { t: "webpack Guides: Code Splitting. Vite docs: Building for Production.", links: [L("webpack: Code Splitting", "https://webpack.js.org/guides/code-splitting/"), L("Vite: Building for Production", "https://vite.dev/guide/build")] },
      { t: "Create a Vite project with a button that does await import('./heavy.js'). Run vite build, open dist/assets and match each file to a module. In DevTools Network, watch the chunk load only on click." },
    ],
  },
  "M22:Sat": {
    learn: ["building a bundler", "Babel parser and transform APIs", "emitting a runtime"],
    steps: [
      { t: "Babel docs: @babel/parser and @babel/traverse (just enough to find imports), and @babel/core transformFromAst.", links: [L("Babel: @babel/parser", "https://babeljs.io/docs/babel-parser"), L("Babel: @babel/traverse", "https://babeljs.io/docs/babel-traverse")] },
      { t: "Write your own mini bundler (~200 lines) without copying minipack: parse, build the graph with unique ids, transpile ESM to CommonJS, wrap each module, emit one bundle that runs in Node and the browser. Test it on a 5-module app." },
      { t: "Stretch: support import() by emitting a second chunk and a tiny loader that fetches and evaluates it." },
    ],
  },

  // ---------- M23 React internals I ----------
  "M23:Mon": {
    learn: ["components and JSX", "props and pure rendering", "the UI tree", "trigger → render → commit", "state is tied to position in the tree", "keys and resetting state"],
    steps: [
      { t: "react.dev Describing the UI (all pages: Your First Component through Your UI as a Tree).", links: [react("Describing the UI", "describing-the-ui"), react("Keeping Components Pure", "keeping-components-pure"), react("Your UI as a Tree", "understanding-your-ui-as-a-tree")] },
      { t: "react.dev Render and Commit, then Preserving and Resetting State.", links: [react("Render and Commit", "render-and-commit"), react("Preserving and Resetting State", "preserving-and-resetting-state")] },
    ],
  },
  "M23:Wed": {
    learn: ["React as a runtime for a tree", "host instances vs elements", "reconciliation", "fibers as units of work", "interruptible rendering and priorities"],
    steps: [
      { t: "Dan Abramov: React as a UI Runtime.", links: [L("overreacted: React as a UI Runtime", "https://overreacted.io/react-as-a-ui-runtime/")] },
      { t: "Andrew Clark's React Fiber Architecture notes.", links: [L("acdlite/react-fiber-architecture", "https://github.com/acdlite/react-fiber-architecture")] },
    ],
  },
  "M23:Fri": {
    learn: ["createElement", "render to the DOM", "concurrent mode with requestIdleCallback", "fibers", "render and commit phases"],
    steps: [
      { t: "Rodrigo Pombo: Build your own React, steps 0 Review, I createElement, II render, III Concurrent Mode, IV Fibers. Type every line yourself.", links: [L("Build your own React", "https://pomb.us/build-your-own-react/")] },
    ],
  },
  "M23:Sat": {
    learn: ["reconciliation and effect tags", "function components", "useState with a hook queue"],
    steps: [
      { t: "Build your own React steps V Render and Commit Phases, VI Reconciliation, VII Function Components, VIII Hooks.", links: [L("Build your own React", "https://pomb.us/build-your-own-react/")] },
      { t: "Rebuild your Week 14 todo app on your own React with useState. Write down one bug in your React that real React avoids." },
    ],
  },

  // ---------- M24 React internals II ----------
  "M24:Mon": {
    learn: ["event handlers", "state as a snapshot", "batching and updater functions", "updating objects and arrays immutably", "structuring state", "lifting state up", "reducers and context"],
    steps: [
      { t: "react.dev Adding Interactivity (all 7 pages: Responding to Events through Updating Arrays in State).", links: [react("Adding Interactivity", "adding-interactivity"), react("State as a Snapshot", "state-as-a-snapshot"), react("Queueing a Series of State Updates", "queueing-a-series-of-state-updates")] },
      { t: "react.dev Managing State (all 7 pages: Reacting to Input with State through Scaling Up with Reducer and Context).", links: [react("Managing State", "managing-state"), react("Choosing the State Structure", "choosing-the-state-structure"), react("Extracting State Logic into a Reducer", "extracting-state-logic-into-a-reducer")] },
    ],
  },
  "M24:Wed": {
    learn: ["refs", "effects as synchronisation", "you might not need an effect", "the lifecycle of reactive effects", "effect events", "removing dependencies", "custom hooks"],
    steps: [
      { t: "react.dev Escape Hatches (all 8 pages), slowly on You Might Not Need an Effect and Lifecycle of Reactive Effects.", links: [react("Escape Hatches", "escape-hatches"), react("Synchronizing with Effects", "synchronizing-with-effects"), react("You Might Not Need an Effect", "you-might-not-need-an-effect"), react("Lifecycle of Reactive Effects", "lifecycle-of-reactive-effects"), react("Reusing Logic with Custom Hooks", "reusing-logic-with-custom-hooks")] },
    ],
  },
  "M24:Fri": {
    learn: ["effects capture each render's values", "dependency arrays honestly", "cleanup"],
    steps: [
      { t: "Dan Abramov: A Complete Guide to useEffect.", links: [L("overreacted: A Complete Guide to useEffect", "https://overreacted.io/a-complete-guide-to-useeffect/")] },
      { t: "Add useEffect to your mini React: store deps and cleanup on the hook, compare deps after commit, run cleanup then the effect. Test with an interval that must be cleared." },
    ],
  },
  "M24:Sat": {
    learn: ["server state vs client state", "query keys, caching and invalidation", "optimistic updates with rollback", "profiling re-renders"],
    steps: [
      { t: "TkDodo: Practical React Query, then TanStack Query docs: Optimistic Updates.", links: [L("TkDodo: Practical React Query", "https://tkdodo.eu/blog/practical-react-query"), L("TanStack Query: Optimistic Updates", "https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates")] },
      { t: "Build a Vite + React front end for your Phase 4 API: login, a paginated list, a create/edit form, and optimistic updates with TanStack Query." },
      { t: "Profile with React Developer Tools' Profiler, find one unnecessary re-render, and remove it (move state down, memo, or split context).", links: [react("React Developer Tools", "react-developer-tools")] },
    ],
  },

  // ---------- M25 Next.js ----------
  "M25:0": {
    learn: ["CSR, SSR, SSG, ISR", "streaming SSR", "islands", "trade-offs: TTFB, LCP, JS cost, freshness"],
    steps: [
      { t: "patterns.dev rendering patterns: Client-side Rendering, Server-side Rendering, Static Rendering, Incremental Static Generation, Progressive Hydration, Streaming Server-Side Rendering, Islands Architecture.", links: [L("patterns.dev: Rendering patterns", "https://www.patterns.dev/react/")] },
      { t: "Make a table: for each strategy, when HTML is produced, what JS ships, and one page type it fits." },
    ],
  },
  "M25:1": {
    learn: ["renderToString / renderToPipeableStream", "hydrateRoot", "hydration mismatches"],
    steps: [
      { t: "react.dev reference: renderToPipeableStream and hydrateRoot (read Usage and Troubleshooting).", links: [reactRef("renderToPipeableStream", "react-dom/server/renderToPipeableStream"), reactRef("hydrateRoot", "react-dom/client/hydrateRoot")] },
      { t: "An Express (or node:http) server renders your app to HTML; a client bundle from Vite calls hydrateRoot. Then render Date.now() in a component to cause a hydration mismatch and read the error." },
    ],
  },
  "M25:2": {
    learn: ["file-system routing, layouts and pages", "Server Components vs Client Components", "'use client' boundaries", "fetching on the server", "the RSC payload"],
    steps: [
      { t: "Next.js docs, Getting Started: Project Structure, Layouts and Pages, Linking and Navigating, Server and Client Components, Fetching Data.", links: [next("Layouts and Pages", "getting-started/layouts-and-pages"), next("Linking and Navigating", "getting-started/linking-and-navigating"), next("Server and Client Components", "getting-started/server-and-client-components"), next("Fetching Data", "getting-started/fetching-data")] },
      { t: "Josh Comeau: Making Sense of React Server Components.", links: [L("Josh Comeau: Making Sense of React Server Components", "https://www.joshwcomeau.com/react/server-components/")] },
    ],
  },
  "M25:3": {
    learn: ["server actions and mutations", "caching and revalidation", "keeping client components small"],
    steps: [
      { t: "Next.js docs, Getting Started: Mutating Data, Caching, Revalidating, Error Handling.", links: [next("Mutating Data", "getting-started/mutating-data"), next("Caching", "getting-started/caching"), next("Revalidating", "getting-started/revalidating"), next("Error Handling", "getting-started/error-handling")] },
      { t: "Rebuild your Week 24 front end in the App Router: fetch from your API on the server, mutate with server actions, and keep 'use client' only on interactive leaves." },
    ],
  },
  "M25:4": {
    learn: ["first load vs client navigation", "the RSC payload request", "prefetching", "Core Web Vitals: LCP, INP, CLS"],
    steps: [
      { t: "web.dev: Web Vitals, then Optimize LCP.", links: [wd("Web Vitals", "vitals"), wd("Optimize Largest Contentful Paint", "optimize-lcp")] },
      { t: "In DevTools Network, record a first load, a <Link> navigation (find the request with the RSC payload and read it) and a hover prefetch. Write How this page loads, explaining every request." },
      { t: "Measure Core Web Vitals (Lighthouse or the Performance panel) and improve one; check bundle sizes with the Next.js bundle analysis guide.", links: [next("Package bundling", "guides/package-bundling")] },
    ],
  },
  "M25:5": {
    learn: ["end-to-end tests", "locators and auto-waiting", "running in CI"],
    steps: [
      { t: "Playwright docs: Installation, Writing tests, Locators, Setting up CI.", links: [L("Playwright: Installation", "https://playwright.dev/docs/intro"), L("Playwright: Writing tests", "https://playwright.dev/docs/writing-tests"), L("Playwright: Locators", "https://playwright.dev/docs/locators"), L("Playwright: CI", "https://playwright.dev/docs/ci-intro")] },
      { t: "Write tests for your app's three main journeys (sign in, create, list and edit) and run them in GitHub Actions." },
    ],
  },

  // ---------- M47 Design kata 2: news site ----------
  "M47:0": {
    learn: ["choosing rendering per page", "CDN caching and stale-while-revalidate", "personalisation without killing the cache", "invalidation paths"],
    steps: [
      { t: "90 minutes, only your Weeks 22-25 notes. Design the news site: requirements, traffic estimate (50M views/day → peak requests/s), per-page rendering and caching (home, article, 'for you' rail), the path from an editor fixing a typo to every reader seeing it, and how a breaking-news spike is absorbed." },
    ],
  },
  "M47:1": {
    learn: ["learning from real front-end architectures"],
    steps: [
      { t: "Read a public engineering write-up of a large news or content site's front end (search the publisher's engineering blog; The Guardian, BBC and the New York Times all publish them). Then web.dev's Core Web Vitals articles and patterns.dev for anything you guessed at.", links: [L("The Guardian engineering blog", "https://www.theguardian.com/info/series/engineering-blog"), L("patterns.dev", "https://www.patterns.dev/")] },
      { t: "Write three differences from your design and which you'd adopt." },
    ],
  },
  "M47:2": {
    learn: ["measuring on a throttled mobile profile", "JS bytes vs LCP"],
    steps: [
      { t: "Build one article page your way in your Next.js app. Measure LCP and JS bytes with Lighthouse on mobile throttling, change one caching or rendering decision, and measure again." },
    ],
  },

  // ---------- M27 The edge stack ----------
  "M27:0": {
    learn: ["forward vs reverse proxies", "L4 vs L7 load balancing", "round robin, least connections, consistent hashing", "health checks"],
    steps: [
      { t: "Cloudflare Learning Center: What is a reverse proxy?, What is load balancing?", links: [cf("Reverse proxy", "cdn/glossary/reverse-proxy"), cf("Load balancing", "performance/what-is-load-balancing")] },
      { t: "Sam Rose's interactive Load Balancing essay.", links: [L("Sam Rose: Load Balancing", "https://samwho.dev/load-balancing/")] },
    ],
  },
  "M27:1": {
    learn: ["nginx.conf structure", "proxy_pass and upstream blocks", "passive health checks", "TLS termination", "gzip and static caching", "limit_req"],
    steps: [
      { t: "NGINX Beginner's Guide, then the reference for ngx_http_upstream_module, ngx_http_proxy_module and ngx_http_limit_req_module.", links: [ngx("Beginner's Guide", "beginners_guide"), ngx("upstream module", "http/ngx_http_upstream_module"), ngx("proxy module", "http/ngx_http_proxy_module"), ngx("limit_req module", "http/ngx_http_limit_req_module")] },
      { t: "Put NGINX in front of 3 copies of your API: upstream with max_fails, TLS with a mkcert certificate, gzip, caching headers for static files, and limit_req returning 429. Verify each with curl.", links: [L("mkcert", "https://github.com/FiloSottile/mkcert")] },
    ],
  },
  "M27:2": {
    learn: ["what a reverse proxy does per request", "X-Forwarded-For", "marking backends down", "502 vs 504"],
    steps: [
      { t: "Write a reverse proxy in Node (~100 lines): round robin over 3 backends, forward method/headers/body with streams, add X-Forwarded-For, mark a backend down after 3 failures for 30 s." },
      { t: "In NGINX, trigger a 502 (stop a backend) and a 504 (a backend that sleeps longer than proxy_read_timeout). Read the error log line for each." },
    ],
  },
  "M27:3": {
    learn: ["how CDNs cache", "cache keys and TTLs", "API gateways", "WAFs", "DDoS mitigation"],
    steps: [
      { t: "Cloudflare Learning Center: What is a CDN?, What is an API gateway?, What is a WAF?, What is a DDoS attack?", links: [cf("CDN", "cdn/what-is-a-cdn"), cf("API gateway", "security/api/what-is-an-api-gateway"), cf("WAF", "ddos/glossary/web-application-firewall-waf"), cf("DDoS", "ddos/what-is-a-ddos-attack")] },
      { t: "curl -I five real sites and record cf-cache-status / age / x-cache / cache-control. Explain each HIT and MISS." },
    ],
  },
  "M27:4": {
    learn: ["gateway plugins: auth, rate limiting", "rule-based WAFs", "false positives and tuning"],
    steps: [
      { t: "Kong Gateway: get started with Docker, then the JWT and Rate Limiting plugins. Put it in front of two services.", links: [L("Kong Gateway: Get started", "https://developer.konghq.com/gateway/get-started/")] },
      { t: "Coraza with the OWASP Core Rule Set in front of your API (the coraza-proxy-wasm or Caddy integration). Fire ' OR 1=1-- and <script> payloads with curl and watch them blocked; then find one legitimate request that's blocked and tune the rule.", links: [L("Coraza docs", "https://coraza.io/docs/"), L("OWASP CRS docs", "https://coreruleset.org/docs/")] },
    ],
  },

  // ---------- M29 Containers and Docker ----------
  "M29:Mon": {
    learn: ["containers are processes", "namespaces (pid, mount, uts, net, user)", "cgroups", "chroot / pivot_root", "images as layered filesystems"],
    steps: [
      { t: "Watch Liz Rice: Containers From Scratch.", links: [yt("Liz Rice: Containers From Scratch", "Liz Rice Containers From Scratch")] },
      { t: "Julia Evans: How Containers Work zine.", links: [L("Julia Evans: How Containers Work", "https://wizardzines.com/zines/containers/")] },
      { t: "In a Linux terminal: sudo unshare --pid --fork --mount-proc --uts bash, change the hostname, run ps, then from another terminal find the process and enter it with nsenter.", links: [L("man unshare", "https://man7.org/linux/man-pages/man1/unshare.1.html"), L("man nsenter", "https://man7.org/linux/man-pages/man1/nsenter.1.html")] },
    ],
  },
  "M29:Wed": {
    learn: ["Dockerfile instructions", "build context and .dockerignore", "layers and caching", "images vs containers", "ports and volumes"],
    steps: [
      { t: "Docker docs: Get started (What is a container?, What is an image?, Build and push your first image) and the Dockerfile reference for FROM, COPY, RUN, CMD, ENTRYPOINT.", links: [docker("Get started", "get-started"), docker("Dockerfile reference", "reference/dockerfile")] },
      { t: "Containerize your API; run it with Postgres via docker run --network. Inspect layers with docker history and explain which change invalidates which layer." },
    ],
  },
  "M29:Fri": {
    learn: ["multi-stage builds", "small base images", "non-root users", "PID 1 and signals (--init / tini)", "image scanning"],
    steps: [
      { t: "Docker docs: Multi-stage builds and Building best practices.", links: [docker("Multi-stage builds", "build/building/multi-stage"), docker("Best practices", "build/building/best-practices")] },
      { t: "Shrink your image with a multi-stage build (record size before/after), run as a non-root user, and fix SIGTERM handling with --init. Scan with Trivy and fix one finding.", links: [L("Trivy: Getting started", "https://trivy.dev/docs/latest/getting-started/")] },
    ],
  },
  "M29:Sat": {
    learn: ["a container runtime in code", "Docker Compose services, networks and volumes", "healthchecks and depends_on"],
    steps: [
      { t: "Follow Liz Rice's talk and type her mini container runtime in Go line by line (her repo has the code). Stretch: add a cgroup memory limit.", links: [L("lizrice/containers-from-scratch", "https://github.com/lizrice/containers-from-scratch")] },
      { t: "Docker Compose your whole stack: Next.js + API + Postgres + Redis + NGINX, with healthchecks and depends_on: condition: service_healthy.", links: [docker("Compose: Getting started", "compose/gettingstarted")] },
    ],
  },

  // ---------- M30 Kubernetes I ----------
  "M30:Mon": {
    learn: ["desired state and controllers", "control plane: API server, etcd, scheduler, controller manager", "nodes: kubelet, kube-proxy, container runtime", "objects and kubectl"],
    steps: [
      { t: "Kubernetes docs: Overview, Kubernetes Components, Objects In Kubernetes, then Cluster Architecture (Nodes, Controllers).", links: [k8s("Overview", "concepts/overview"), k8s("Components", "concepts/overview/components"), k8s("Objects", "concepts/overview/working-with-objects"), k8s("Cluster Architecture", "concepts/architecture"), k8s("Controllers", "concepts/architecture/controller")] },
      { t: "Draw the control plane and one worker node, and trace kubectl apply of a Deployment through each component." },
      { t: "Optional gentle intro: Google Cloud's Kubernetes comic.", links: [L("Kubernetes comic", "https://cloud.google.com/kubernetes-engine/kubernetes-comic")] },
    ],
  },
  "M30:Wed": {
    learn: ["Pods, ReplicaSets, Deployments", "labels and selectors", "self-healing", "scaling"],
    steps: [
      { t: "kind Quick Start: install and create a cluster. Load your image with kind load docker-image.", links: [L("kind: Quick Start", "https://kind.sigs.k8s.io/docs/user/quick-start/")] },
      { t: "Kubernetes docs: Pods and Deployments. Write a Deployment for your API, scale it to 3, delete a pod and watch it come back with kubectl get pods -w.", links: [k8s("Pods", "concepts/workloads/pods"), k8s("Deployments", "concepts/workloads/controllers/deployment")] },
    ],
  },
  "M30:Fri": {
    learn: ["Services and stable networking", "ConfigMaps and Secrets", "liveness, readiness and startup probes"],
    steps: [
      { t: "Kubernetes docs: Service, ConfigMaps, Secrets, and Configure Liveness, Readiness and Startup Probes.", links: [k8s("Service", "concepts/services-networking/service"), k8s("ConfigMaps", "concepts/configuration/configmap"), k8s("Secrets", "concepts/configuration/secret"), k8s("Probes", "tasks/configure-pod-container/configure-liveness-readiness-startup-probes")] },
      { t: "Expose your API with a ClusterIP Service, move config to a ConfigMap and the DB password to a Secret. Break the readiness probe on one pod and watch it leave the Service's endpoints (kubectl get endpointslices)." },
    ],
  },
  "M30:Sat": {
    learn: ["StatefulSets for databases", "resource requests and limits", "rolling updates and rollbacks"],
    steps: [
      { t: "Kubernetes docs: StatefulSets, and Resource Management for Pods and Containers.", links: [k8s("StatefulSets", "concepts/workloads/controllers/statefulset"), k8s("Resource Management", "concepts/configuration/manage-resources-containers")] },
      { t: "Deploy the full stack to kind: API Deployment, Postgres StatefulSet with a volume, Redis. Set requests/limits and probes. Roll out a new image version, then kubectl rollout undo." },
    ],
  },

  // ---------- M31 Kubernetes II ----------
  "M31:Mon": {
    learn: ["Service types", "cluster DNS", "Ingress and Ingress controllers", "the Gateway API: GatewayClass, Gateway, HTTPRoute"],
    steps: [
      { t: "Kubernetes docs: DNS for Services and Pods, Ingress, Ingress Controllers, Gateway API.", links: [k8s("DNS for Services and Pods", "concepts/services-networking/dns-pod-service"), k8s("Ingress", "concepts/services-networking/ingress"), k8s("Ingress Controllers", "concepts/services-networking/ingress-controllers"), k8s("Gateway API", "concepts/services-networking/gateway")] },
      { t: "Draw a request's path from outside the cluster to a container: load balancer → Gateway/Ingress controller → Service → kube-proxy rules → Pod." },
    ],
  },
  "M31:Wed": {
    learn: ["installing a Gateway API implementation", "routing by path", "mapping Ingress fields to Gateway API"],
    steps: [
      { t: "Envoy Gateway Quickstart, then Gateway API docs: HTTP routing.", links: [L("Envoy Gateway: Quickstart", "https://gateway.envoyproxy.io/docs/tasks/quickstart/"), L("Gateway API: HTTP routing", "https://gateway-api.sigs.k8s.io/guides/http-routing/")] },
      { t: "On kind, route /api to your API Service and / to your Next.js Service with a Gateway and two HTTPRoutes. Then take one Ingress manifest and map each field to its Gateway API equivalent (the ingress2gateway project helps).", links: [L("ingress2gateway", "https://github.com/kubernetes-sigs/ingress2gateway")] },
    ],
  },
  "M31:Fri": {
    learn: ["cert-manager issuers", "PersistentVolumes and claims", "StorageClasses", "the Horizontal Pod Autoscaler"],
    steps: [
      { t: "cert-manager: install, then a CA issuer; issue a certificate for your Gateway.", links: [L("cert-manager: CA issuer", "https://cert-manager.io/docs/configuration/ca/")] },
      { t: "Kubernetes docs: Persistent Volumes; then the HorizontalPodAutoscaler Walkthrough. Install metrics-server on kind, add an HPA on CPU, and drive it with k6 until it scales out.", links: [k8s("Persistent Volumes", "concepts/storage/persistent-volumes"), k8s("HPA walkthrough", "tasks/run-application/horizontal-pod-autoscale-walkthrough")] },
    ],
  },
  "M31:Sat": {
    learn: ["Helm charts and values", "NetworkPolicies (default deny)", "VPCs, subnets, route tables, NAT"],
    steps: [
      { t: "Helm: Chart Template Guide, Getting Started. Package your app as a chart with values for image tag and replicas.", links: [L("Helm: Chart Template Guide", "https://helm.sh/docs/chart_template_guide/getting_started/")] },
      { t: "Kubernetes docs: Network Policies. Add a default-deny policy and allow only the API to reach Postgres; prove it with a test pod. (kind's default CNI doesn't enforce policies: install Calico or Cilium.)", links: [k8s("Network Policies", "concepts/services-networking/network-policies")] },
      { t: "AWS docs: How Amazon VPC works. Draw how your cluster would sit in a VPC (public and private subnets, NAT gateway, load balancer).", links: [aws("How Amazon VPC works", "vpc/latest/userguide/how-it-works.html")] },
    ],
  },

  // ---------- M32 CI/CD, IaC and observability ----------
  "M32:Mon": {
    learn: ["workflows, jobs, steps, runners", "caching dependencies", "building and pushing images", "image scanning, SBOMs and signing"],
    steps: [
      { t: "GitHub Actions docs: Understanding GitHub Actions, then Publishing Docker images.", links: [L("GitHub Actions: Understanding GitHub Actions", "https://docs.github.com/en/actions/get-started/understand-github-actions"), L("GitHub Actions: Publishing Docker images", "https://docs.github.com/en/actions/tutorials/publish-packages/publish-docker-images")] },
      { t: "Build the CI workflow: install, lint, type-check, test, build and push the image to GHCR, scan it with Trivy, generate an SBOM (docker buildx --sbom or Syft), and sign it with cosign keyless.", links: [L("Sigstore: cosign quickstart", "https://docs.sigstore.dev/quickstart/quickstart-cosign/")] },
    ],
  },
  "M32:Wed": {
    learn: ["SLIs, SLOs and SLAs", "error budgets", "the four golden signals", "symptom vs cause alerting"],
    steps: [
      { t: "Google SRE book ch 4 Service Level Objectives and ch 6 Monitoring Distributed Systems.", links: [sre(4, "Service Level Objectives", "service-level-objectives"), sre(6, "Monitoring Distributed Systems", "monitoring-distributed-systems")] },
      { t: "Define 2 SLOs for your API (for example 99.5% of GET /notes under 300 ms over 28 days) with the SLI query for each." },
    ],
  },
  "M32:Fri": {
    learn: ["traces, spans and context propagation", "metrics types: counter, gauge, histogram", "Prometheus scraping and PromQL", "RED dashboards"],
    steps: [
      { t: "OpenTelemetry docs: Concepts (Signals, Context propagation). Prometheus docs: Overview and Metric types.", links: [L("OpenTelemetry: Concepts", "https://opentelemetry.io/docs/concepts/"), L("Prometheus: Overview", "https://prometheus.io/docs/introduction/overview/"), L("Prometheus: Metric types", "https://prometheus.io/docs/concepts/metric_types/")] },
      { t: "Add OpenTelemetry tracing and a Prometheus /metrics endpoint (prom-client) to your API. Run Prometheus and Grafana in your cluster (kube-prometheus-stack) and build a RED dashboard: rate, errors, duration p50/p95/p99.", links: [L("Grafana: The RED method", "https://grafana.com/blog/2018/08/02/the-red-method-how-to-instrument-your-services/")] },
    ],
  },
  "M32:Sat": {
    learn: ["continuous delivery", "GitOps", "canary and blue-green", "infrastructure as code: providers, resources, state, plan/apply"],
    steps: [
      { t: "CD: on merge to main, build and push, then deploy to kind (or install Argo CD and point it at your Helm chart).", links: [L("Argo CD: Getting started", "https://argo-cd.readthedocs.io/en/stable/getting_started/")] },
      { t: "Do a canary by hand: two Deployments with the Gateway API splitting traffic 90/10 by weight; watch the dashboard, then shift to 100." },
      { t: "Terraform tutorial: Get Started (Docker), then read SRE book ch 15 Postmortem Culture.", links: [tf("Get Started - Docker", "tutorials/docker-get-started"), sre(15, "Postmortem Culture", "postmortem-culture")] },
    ],
  },

  // ---------- M48 Real cloud: AWS with Terraform ----------
  "M48:0": {
    learn: ["the root user and MFA", "IAM Identity Center users", "budgets and alarms", "the shared responsibility model"],
    steps: [
      { t: "Create an AWS account. Enable MFA on the root user, then stop using it.", links: [aws("Root user MFA", "IAM/latest/UserGuide/enable-mfa-for-root.html")] },
      { t: "Create a $5 monthly budget with an email alert at 80%.", links: [aws("Creating a budget", "cost-management/latest/userguide/budgets-create.html")] },
      { t: "Enable IAM Identity Center and create your daily admin user; sign in with aws sso login.", links: [aws("IAM Identity Center: Getting started", "singlesignon/latest/userguide/getting-started.html")] },
      { t: "Read the shared responsibility model page.", links: [L("AWS shared responsibility model", "https://aws.amazon.com/compliance/shared-responsibility-model/")] },
    ],
  },
  "M48:1": {
    learn: ["regions and AZs", "VPC, subnets, security groups", "EC2 vs ECS vs Lambda", "RDS, S3, SQS", "CloudFront, Route 53, ALB"],
    steps: [
      { t: "AWS Skill Builder: AWS Cloud Practitioner Essentials (free), the core modules on compute, networking, storage and databases, and security.", links: [L("AWS Skill Builder", "https://skillbuilder.aws/")] },
      { t: "Draw where VPC, public/private subnets, ALB, ECS, RDS, S3, SQS and CloudFront sit relative to each other, with a request's path from a browser to the database." },
    ],
  },
  "M48:2": {
    learn: ["Terraform with the AWS provider", "remote state in S3 with locking", "modules", "plan in CI"],
    steps: [
      { t: "Terraform tutorials: AWS Get Started (all steps), then the S3 backend docs.", links: [tf("Get Started - AWS", "tutorials/aws-get-started"), tf("S3 backend", "language/backend/s3")] },
      { t: "In Terraform with remote state: a VPC with public and private subnets across 2 AZs, an RDS Postgres in the private subnets, and an S3 bucket. Add a GitHub Actions workflow that runs terraform plan on every PR (OIDC to AWS, no stored keys).", links: [L("GitHub: Configuring OIDC in AWS", "https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-aws")] },
    ],
  },
  "M48:3": {
    learn: ["ECS on Fargate: task definitions and services", "ALB target groups and health checks", "ACM certificates and DNS", "secrets injection", "CloudWatch logs", "S3 presigned URLs"],
    steps: [
      { t: "AWS docs: Amazon ECS on AWS Fargate, Passing Secrets Manager secrets to ECS containers, and Sharing objects with presigned URLs.", links: [aws("ECS on Fargate", "AmazonECS/latest/developerguide/AWS_Fargate.html"), aws("ECS secrets", "AmazonECS/latest/developerguide/specifying-sensitive-data-secrets.html"), aws("S3 presigned URLs", "AmazonS3/latest/userguide/using-presigned-url.html")] },
      { t: "With Terraform: deploy your API to ECS Fargate behind an ALB with an ACM certificate on a real domain, secrets from Secrets Manager, logs to CloudWatch. Add file uploads via presigned PUT URLs." },
    ],
  },
  "M48:4": {
    learn: ["reading the bill", "Cost Explorer", "tearing down safely"],
    steps: [
      { t: "Open Cost Explorer, group by service, find the most expensive line (often NAT gateway or the ALB) and explain why.", links: [aws("Cost Explorer", "cost-management/latest/userguide/ce-what-is.html")] },
      { t: "terraform destroy, then confirm in the console (and with the Resource Groups tag editor) that nothing is left running." },
    ],
  },

  // ---------- M49 Design kata 3 ----------
  "M49:0": {
    learn: ["availability math", "deploy and migration strategies", "defence in depth", "SLO-based alerting", "cost estimation"],
    steps: [
      { t: "Write a design doc for running your API for 100k daily users at 99.9%: diagram, deploy strategy, expand/contract DB migrations, security layers, SLOs and alerts, and a monthly cost estimate with the AWS Pricing Calculator.", links: [L("AWS Pricing Calculator", "https://calculator.aws/")] },
    ],
  },
  "M49:1": {
    learn: ["Well-Architected reliability and cost pillars"],
    steps: [
      { t: "Check your doc against the Well-Architected Reliability pillar and Cost Optimization pillar (the design principles and best-practice lists). Write every gap and fix the doc.", links: [aws("Reliability pillar", "wellarchitected/latest/reliability-pillar/welcome.html"), aws("Cost Optimization pillar", "wellarchitected/latest/cost-optimization-pillar/welcome.html")] },
    ],
  },
  "M49:2": {
    learn: ["logical vs physical backups", "point-in-time recovery", "RPO and RTO"],
    steps: [
      { t: "PostgreSQL docs: SQL Dump and Continuous Archiving and Point-in-Time Recovery (PITR).", links: [pg("SQL Dump", "backup-dump"), pg("Continuous Archiving and PITR", "continuous-archiving")] },
      { t: "Take a backup, destroy the database, restore it, and time it. Write the RPO and RTO you actually achieved." },
    ],
  },

  // ---------- M33 Distributed data ----------
  "M33:Mon": {
    learn: ["single-leader, multi-leader, leaderless replication", "sync vs async", "replication lag and its anomalies", "read-your-writes, monotonic reads", "quorums"],
    steps: [{ t: "DDIA (2nd ed.) ch 6 Replication.", links: [dd(6, "Replication")] }, { t: "Write one example for each replication-lag anomaly from a product you use." }],
  },
  "M33:Wed": {
    learn: ["key-range vs hash partitioning", "hot spots", "secondary indexes by document or by term", "rebalancing", "request routing"],
    steps: [
      { t: "DDIA (2nd ed.) ch 7 Sharding.", links: [dd(7, "Sharding")] },
      { t: "Draw hash vs range partitioning for a timeline table, with a celebrity hot-spot example and a fix." },
      { t: "System Design Interview Vol. 1 ch 5 Design Consistent Hashing.", links: [bbg("Design Consistent Hashing", "design-consistent-hashing")] },
    ],
  },
  "M33:Fri": {
    learn: ["partial failures", "unreliable networks and timeouts", "unreliable clocks", "process pauses", "knowledge, truth and lies: quorums, fencing"],
    steps: [{ t: "DDIA (2nd ed.) ch 9 The Trouble with Distributed Systems.", links: [dd(9, "The Trouble with Distributed Systems")] }],
  },
  "M33:Sat": {
    learn: ["streaming replication setup", "measuring lag", "stale reads", "back-of-the-envelope estimation"],
    steps: [
      { t: "PostgreSQL docs: Log-Shipping Standby Servers (streaming replication). Set up a primary and replica with Docker Compose; load writes and measure lag from pg_stat_replication; reproduce a stale read from the replica.", links: [pg("Log-Shipping Standby Servers", "warm-standby")] },
      { t: "System Design Interview Vol. 1 ch 1 Scale From Zero To Millions Of Users and ch 2 Back-of-the-envelope Estimation. Then do 3 estimates (for example storage for a photo app with 10M users).", links: [bbg("Scale From Zero To Millions", "scale-from-zero-to-millions-of-users"), bbg("Back-of-the-envelope Estimation", "back-of-the-envelope-estimation")] },
    ],
  },

  // ---------- M34 Consistency, consensus and messaging ----------
  "M34:Mon": {
    learn: ["linearizability", "ordering and causality", "consensus and why it's hard", "Raft: leader election, log replication, terms"],
    steps: [
      { t: "DDIA (2nd ed.) ch 10 Consistency and Consensus, first half (through linearizability and ordering).", links: [dd(10, "Consistency and Consensus")] },
      { t: "The Secret Lives of Data: Raft visualization, and the Raft site's interactive cluster (kill the leader and watch an election).", links: [L("Raft visualization", "https://thesecretlivesofdata.com/raft/"), L("The Raft Consensus Algorithm", "https://raft.github.io/")] },
    ],
  },
  "M34:Wed": {
    learn: ["distributed transactions and 2PC", "sagas and compensation", "circuit breakers", "retries with backoff and jitter", "CQRS"],
    steps: [
      { t: "DDIA ch 10, second half (distributed transactions and consensus in practice).", links: [dd(10, "Consistency and Consensus")] },
      { t: "Azure Architecture Center patterns: Saga, Circuit Breaker, Retry, CQRS.", links: [azp("Saga", "saga"), azp("Circuit Breaker", "circuit-breaker"), azp("Retry", "retry"), azp("CQRS", "cqrs")] },
    ],
  },
  "M34:Fri": {
    learn: ["event logs as the source of truth", "change data capture", "the outbox again", "idempotent consumers", "the fallacies of distributed computing", "schema evolution"],
    steps: [
      { t: "DDIA (2nd ed.) ch 12 Stream Processing and ch 13 A Philosophy of Streaming Systems; ch 5 Encoding and Evolution as reference.", links: [dd(12, "Stream Processing"), dd(13, "A Philosophy of Streaming Systems"), dd(5, "Encoding and Evolution")] },
      { t: "Re-read the outbox pattern (Week 20) and the idempotent consumer pattern; then the fallacies of distributed computing.", links: [L("Transactional outbox", "https://microservices.io/patterns/data/transactional-outbox.html"), L("Idempotent consumer", "https://microservices.io/patterns/communication-style/idempotent-consumer.html"), L("Fallacies of distributed computing", "https://en.wikipedia.org/wiki/Fallacies_of_distributed_computing")] },
    ],
  },
  "M34:Sat": {
    learn: ["splitting a service", "outbox + relay", "idempotency in consumers", "durable workflows"],
    steps: [
      { t: "Split one feature into a separate service talking over a queue: outbox table + relay, idempotent consumer (processed-message table), retries with jittered backoff, and a circuit breaker (opossum) on the one synchronous call.", links: [L("opossum (circuit breaker)", "https://nodeshift.dev/opossum/")] },
      { t: "Temporal 101 course, then rebuild the saga as a Temporal workflow; kill the worker halfway and watch it resume.", links: [L("Temporal 101", "https://learn.temporal.io/courses/temporal_101/")] },
    ],
  },

  // ---------- M50 Data systems ----------
  "M50:0": {
    learn: ["batch processing with Unix tools", "MapReduce and dataflow engines", "joins in batch", "outputs of batch jobs"],
    steps: [{ t: "DDIA (2nd ed.) ch 11 Batch Processing.", links: [dd(11, "Batch Processing")] }, { t: "Draw how a nightly batch job turns raw request logs into a daily report (inputs, map, shuffle, reduce, output table)." }],
  },
  "M50:1": {
    learn: ["columnar storage", "Parquet", "OLAP vs OLTP", "embedded analytics with DuckDB"],
    steps: [
      { t: "DuckDB docs: Installation, then Reading and Writing Parquet Files.", links: [L("DuckDB: Installation", "https://duckdb.org/docs/installation/"), L("DuckDB: Parquet", "https://duckdb.org/docs/stable/data/parquet/overview")] },
      { t: "Export your API's events to Parquet and answer five analytics questions in DuckDB; compare one query's time with Postgres." },
    ],
  },
  "M50:2": {
    learn: ["topics and partitions in practice", "consumer groups and rebalancing", "offsets and replay"],
    steps: [
      { t: "DDIA ch 12, focusing on what's new since Week 34. Then the Kafka Quickstart.", links: [dd(12, "Stream Processing"), L("Kafka: Quickstart", "https://kafka.apache.org/quickstart")] },
      { t: "Run Kafka in Docker, produce events from your API (kafkajs), and consume them in two different consumer groups; kill a consumer and watch the rebalance.", links: [L("KafkaJS", "https://kafka.js.org/")] },
    ],
  },
  "M50:3": {
    learn: ["change data capture with logical decoding", "Debezium connectors", "keeping derived views in sync", "schema changes in CDC"],
    steps: [
      { t: "Debezium tutorial, then the PostgreSQL connector docs (logical decoding, pgoutput).", links: [L("Debezium tutorial", "https://debezium.io/documentation/reference/stable/tutorial.html"), L("Debezium PostgreSQL connector", "https://debezium.io/documentation/reference/stable/connectors/postgresql.html")] },
      { t: "Stream Postgres changes to Kafka with Debezium; build a consumer that keeps a Redis view (or a search index) in sync. Rename a column and record what breaks." },
    ],
  },

  // ---------- M35 System design practice I ----------
  "M35:Mon": {
    learn: ["the 4-step framework: scope, high-level design, deep dive, wrap-up", "hashing vs base62 counters", "redirect status codes"],
    steps: [
      { t: "System Design Interview Vol. 1 ch 3 A Framework For System Design Interviews.", links: [bbg("A Framework For System Design Interviews", "a-framework-for-system-design-interviews")] },
      { t: "Design a URL shortener in 60 minutes on paper, then compare with Vol. 1 ch 8 Design A URL Shortener.", links: [bbg("Design A URL Shortener", "design-a-url-shortener")] },
    ],
  },
  "M35:Wed": {
    learn: ["rate limiting algorithms at scale", "where to put the limiter", "notification fan-out", "third-party providers and retries"],
    steps: [
      { t: "Design a rate limiter (you built one in Week 20), then compare with Vol. 1 ch 4 Design A Rate Limiter.", links: [bbg("Design A Rate Limiter", "design-a-rate-limiter")] },
      { t: "Design a notification system, then compare with Vol. 1 ch 10 Design A Notification System.", links: [bbg("Design A Notification System", "design-a-notification-system")] },
    ],
  },
  "M35:Fri": {
    learn: ["WebSockets at scale", "presence", "message storage and ordering", "service discovery for chat servers"],
    steps: [
      { t: "Design a chat application, then compare with Vol. 1 ch 12 Design A Chat System.", links: [bbg("Design A Chat System", "design-a-chat-system")] },
      { t: "Read Discord's How Discord Stores Trillions of Messages.", links: [L("Discord: How Discord Stores Trillions of Messages", "https://discord.com/blog/how-discord-stores-trillions-of-messages")] },
    ],
  },
  "M35:Sat": {
    learn: ["fan-out on write vs read", "feed ranking and caching", "reading real engineering decisions"],
    steps: [
      { t: "Design a news feed, then compare with Vol. 1 ch 11 Design A News Feed System.", links: [bbg("Design A News Feed System", "design-a-news-feed-system")] },
      { t: "Read 2 engineering blog posts (for example Stripe's Designing robust and predictable APIs with idempotency, and a Netflix or Uber architecture post) and summarise their design decisions.", links: [L("Stripe: Idempotency", "https://stripe.com/blog/idempotency"), L("Netflix Tech Blog", "https://netflixtechblog.com/")] },
    ],
  },

  // ---------- M51 System design practice II ----------
  "M51:0": {
    learn: ["chunking and deduplication", "sync conflicts", "metadata vs block storage", "notifications of changes"],
    steps: [{ t: "Design a file storage and sync service in 60 minutes, then compare with Vol. 1 ch 15 Design Google Drive.", links: [bbg("Design Google Drive", "design-google-drive")] }],
  },
  "M51:1": {
    learn: ["geohash and quadtrees", "location update rates", "pub/sub for live locations"],
    steps: [
      { t: "Design ride matching (nearby drivers, live updates every few seconds). Compare with Vol. 2 ch 1 Proximity Service and ch 2 Nearby Friends.", links: [bbg("Proximity Service", "proximity-service"), bbg("Nearby Friends", "nearby-friends")] },
    ],
  },
  "M51:2": {
    learn: ["double-entry ledgers", "idempotency keys end to end", "reconciliation", "exactly-once effects with at-least-once delivery"],
    steps: [
      { t: "Design a payment system with a ledger; compare with Vol. 2 ch 11 Payment System (and ch 12 Digital Wallet). Write exactly where idempotency keys and reconciliation stop double charges.", links: [bbg("Payment System", "payment-system"), bbg("Digital Wallet", "digital-wallet")] },
    ],
  },
  "M51:3": {
    learn: ["distributed scheduling and leases", "time-series storage", "aggregation and downsampling", "alerting pipelines"],
    steps: [
      { t: "Design a distributed job scheduler (one hour). Then a metrics system (one hour) and compare with Vol. 2 ch 5 Metrics Monitoring and Alerting System.", links: [bbg("Metrics Monitoring and Alerting System", "metrics-monitoring-and-alerting-system")] },
    ],
  },
  "M51:4": {
    learn: ["consistent hashing, vector clocks and sloppy quorums in Dynamo", "how real outages happen"],
    steps: [
      { t: "Read the Dynamo paper sections 1-4 (and the Kafka paper if time).", links: [L("Dynamo paper (SOSP 2007)", "https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf")] },
      { t: "Read two public postmortems: GitHub's October 21 2018 incident analysis and Cloudflare's July 2 2019 outage. For each, write which design choice caused the outage and what you'd change.", links: [L("GitHub: October 21 post-incident analysis", "https://github.blog/news-insights/company-news/oct21-post-incident-analysis/"), L("Cloudflare: July 2 2019 outage", "https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/")] },
    ],
  },

  // ---------- M36 Capstone ----------
  "M36:Mon": {
    learn: ["choosing scope", "writing requirements"],
    steps: [
      { t: "Pick the capstone: one real system end to end (a product you use daily, or a feature from a job or internship). Write the requirements doc: users, use cases, non-functional requirements with numbers, and explicit non-goals." },
    ],
  },
  "M36:Wed": {
    learn: ["design docs with options", "threat models", "API and schema specs", "design review"],
    steps: [
      { t: "Write the design doc (context, options, decision, risks) using the Design Docs at Google structure, a STRIDE threat model, the schema and an OpenAPI spec.", links: [L("Design Docs at Google", "https://www.industrialempathy.com/posts/design-docs-at-google/")] },
      { t: "Get it reviewed (a friend on the plan, or a recorded self-review against the Week 35 framework) and revise before building." },
    ],
  },
  "M36:Fri": {
    learn: ["reusing your own building blocks", "integration over invention"],
    steps: [
      { t: "Build it by reusing your work: Next.js front end, Node (or Spring Boot) API, Postgres, Redis, a queue, Docker, Kubernetes with Gateway API, CI/CD, metrics and tracing, deployed to AWS with Terraform. Track the work on your GitHub Projects board." },
    ],
  },
  "M36:Sat": {
    learn: ["explaining a system end to end"],
    steps: [
      { t: "Finish, then give a 20-minute talk (to a friend, colleague or recorded) on What happens when I type a URL, using your URL note and your capstone as the example." },
    ],
  },

  // ---------- M52 Operating the capstone ----------
  "M52:0": {
    learn: ["embracing risk and error budgets", "burn-rate alerts", "runbooks"],
    steps: [
      { t: "SRE book ch 3 Embracing Risk; SRE workbook Alerting on SLOs (multiwindow, multi-burn-rate alerts).", links: [sre(3, "Embracing Risk", "embracing-risk"), L("SRE workbook: Alerting on SLOs", "https://sre.google/workbook/alerting-on-slos/")] },
      { t: "Define two SLOs for the capstone, build burn-rate alerts in Prometheus/Alertmanager, and write a runbook per alert." },
    ],
  },
  "M52:1": {
    learn: ["load testing to failure", "saturation and the first bottleneck"],
    steps: [{ t: "Load test the capstone with k6 ramping until it fails. Record which component failed first, at what load, and why." }],
  },
  "M52:2": {
    learn: ["on-call", "incident response roles", "fault injection"],
    steps: [
      { t: "SRE book ch 11 Being On-Call, ch 13 Emergency Response, ch 14 Managing Incidents.", links: [sre(11, "Being On-Call", "being-on-call"), sre(13, "Emergency Response", "emergency-response"), sre(14, "Managing Incidents", "managing-incidents")] },
      { t: "Run a game day with at least three failures: kill a node or pods, add latency to the database (Toxiproxy), fill a disk or break a dependency. Respond with your runbooks and keep a timeline.", links: [L("Toxiproxy", "https://github.com/Shopify/toxiproxy")] },
    ],
  },
  "M52:3": {
    learn: ["blameless postmortems", "action items that stick"],
    steps: [
      { t: "SRE book ch 15 Postmortem Culture and the Example Postmortem.", links: [sre(15, "Postmortem Culture", "postmortem-culture"), L("SRE book: Example Postmortem", "https://sre.google/sre-book/example-postmortem/")] },
      { t: "Write a blameless postmortem for the worst failure with action items; fix at least one." },
    ],
  },

  // ---------- M53 Getting hired ----------
  "M53:0": {
    learn: ["what reviewers look for in a repo"],
    steps: [{ t: "Polish three repos: README with a diagram, how to run it, design decisions and tests passing in CI. Pin them on your GitHub profile and add a profile README.", links: [L("GitHub: Managing your profile README", "https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme")] }],
  },
  "M53:1": {
    learn: ["one-page resumes", "impact bullets with numbers", "ATS-friendly formatting"],
    steps: [{ t: "Tech Interview Handbook: Resume section. Write a one-page resume from your portfolio; get two reviews and fix every comment.", links: [tih("Resume", "resume")] }],
  },
  "M53:2": {
    learn: ["STAR stories", "common behavioural questions"],
    steps: [{ t: "Tech Interview Handbook: Behavioral interview section. Write 8 STAR stories from the plan, work or college; practise each in two minutes out loud.", links: [tih("Behavioral interviews", "behavioral-interview")] }],
  },
  "M53:3": {
    learn: ["a full interview loop", "negotiation basics"],
    steps: [
      { t: "Do a full mock loop with a friend or online: one DSA, one LLD, one system design, one behavioural round. Write what to fix from each.", links: [L("interviewing.io", "https://interviewing.io/")] },
      { t: "Read the Tech Interview Handbook's negotiation section before your first offer.", links: [tih("Negotiation", "negotiation")] },
    ],
  },
};
