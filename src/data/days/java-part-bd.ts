import "server-only";
// Java Parts B (object-oriented design) and D (Spring Boot), session by session.
import type { DayPlans } from "./types";
import { L, jdk } from "./links";

const HFDP = "https://www.oreilly.com/library/view/head-first-design-patterns/9781492077992/";
const hfdp = (n: number, t: string) => L(`Head First Design Patterns ch ${n}: ${t}`, `${HFDP}ch${String(n).padStart(2, "0")}.html`);
const rg = (name: string, slug: string) => L(`refactoring.guru: ${name}`, `https://refactoring.guru/design-patterns/${slug}`);
const LLD = "https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/";
const lld = (name: string, file: string) => L(`Problem statement: ${name}`, `${LLD}${file}.md`);
const boot = (label: string, path: string) => L(`Spring Boot docs: ${label}`, `https://docs.spring.io/spring-boot/${path}`);
const guide = (label: string, slug: string) => L(`spring.io guide: ${label}`, `https://spring.io/guides/gs/${slug}`);

export const DAYS_JAVA_BD: DayPlans = {
  // ---------- J37 Design patterns that matter ----------
  "J37:0": {
    learn: ["Adapter: make an incompatible interface fit", "Facade: one simple entry point to a subsystem", "Composite: treat a tree of objects and a single object the same way", "patterns vs over-engineering"],
    steps: [
      { t: "Head First Design Patterns ch 7 The Adapter and Facade Patterns, then ch 9 The Iterator and Composite Patterns (the Composite half).", links: [hfdp(7, "Adapter and Facade"), hfdp(9, "Iterator and Composite")] },
      { t: "Read refactoring.guru's Adapter, Facade and Composite pages (the Java examples and the \"Applicability\" sections).", links: [rg("Adapter", "adapter"), rg("Facade", "facade"), rg("Composite", "composite")] },
      { t: "Implement: a LegacyPrinterAdapter that lets old XML-printing code satisfy a new Printer interface; a HomeTheaterFacade with watchMovie(); and a file-system Composite (File and Directory share size()). One JUnit test each." },
    ],
  },
  "J37:1": {
    learn: ["Command: an action as an object (undo, queues, logs)", "Template Method: fixed algorithm, overridable steps", "State: behaviour that changes with internal state", "lambdas replacing single-method classes"],
    steps: [
      { t: "Head First Design Patterns ch 6 The Command Pattern, ch 8 The Template Method Pattern, ch 10 The State Pattern.", links: [hfdp(6, "Command"), hfdp(8, "Template Method"), hfdp(10, "State")] },
      { t: "Implement a remote control with on/off commands and undo (a Deque<Command> history). Then rewrite each Command class as a lambda (Runnable pairs for do/undo) and compare the line counts.", links: [rg("Command", "command"), rg("Template Method", "template-method"), rg("State", "state")] },
    ],
  },
  "J37:2": {
    learn: ["Decorator in java.io", "Iterator in your own collections", "Proxy (remote, virtual, protection)", "state machines in code"],
    steps: [
      { t: "Open BufferedReader and FilterInputStream in the JDK source and find where each wraps another Reader/InputStream (that's Decorator). Write one sentence on why java.io used Decorator instead of subclasses for every combination.", links: [jdk("BufferedReader.java", "java/io/BufferedReader.java"), jdk("FilterInputStream.java", "java/io/FilterInputStream.java")] },
      { t: "Head First Design Patterns ch 11 The Proxy Pattern (read the protection-proxy part with java.lang.reflect.Proxy).", links: [hfdp(11, "Proxy"), rg("Proxy", "proxy")] },
      { t: "Make your MyArrayList's iterator a proper Iterator<T> (if it isn't yet). Then build a vending machine as a State machine (Idle, HasMoney, Dispensing, SoldOut) with a test per transition, including an illegal one." },
    ],
  },

  // ---------- J38 Low-level design I ----------
  "J38:0": {
    learn: ["the LLD method: requirements → entities → responsibilities → class diagram → code → walk through use cases", "Open/Closed in practice", "strategy for pricing", "enums for spot sizes"],
    steps: [
      { t: "Read the awesome-low-level-design Parking Lot problem statement only (not the solution).", links: [lld("Parking Lot", "parking-lot")] },
      { t: "In 60 minutes: write requirements and assumptions, list nouns and verbs, draw the class diagram (ParkingLot, Level, Spot, SpotType, Vehicle, Ticket, PricingStrategy, Payment), then code the core: park, unpark, fee calculation." },
      { t: "Extension test: add electric-charging spots with a charging fee without editing any existing class. If you had to edit one, note which principle you broke." },
    ],
  },
  "J38:1": {
    learn: ["State pattern in a real design", "entities vs value objects", "use cases as tests"],
    steps: [
      { t: "Pick one: the Library Management System or the Vending Machine problem statement.", links: [lld("Library Management System", "library-management-system"), lld("Vending Machine", "vending-machine")] },
      { t: "Same 60-minute method. For the vending machine use the State pattern from last week; for the library, model Book (title) vs BookItem (copy), Member, Loan and a fine policy." },
      { t: "Write the main use case as a JUnit test (for example: member borrows the last copy, a second member can't, the first returns it late and owes a fine)." },
    ],
  },
  "J38:2": {
    learn: ["reviewing a design critically", "responsibility placement", "tell, don't ask"],
    steps: [
      { t: "Now open the sample solutions in the same repository's solutions/java folder for the two problems you did and compare class by class.", links: [L("awesome-low-level-design: Java solutions", "https://github.com/ashishps1/awesome-low-level-design/tree/main/solutions/java")] },
      { t: "Write down two responsibilities you put in the wrong class (for example fee calculation inside Ticket) and refactor them. Keep your tests green." },
    ],
  },

  // ---------- J39 Low-level design II ----------
  "J39:0": {
    learn: ["modelling splits as a strategy (equal, exact, percent)", "balance sheets as a graph", "simplifying debts greedily", "money as BigDecimal or long cents"],
    steps: [
      { t: "Read the Splitwise problem statement.", links: [lld("Splitwise", "splitwise")] },
      { t: "Design and code: User, Group, Expense, Split (EqualSplit, ExactSplit, PercentSplit), BalanceSheet. Validate that exact splits add up and percentages total 100." },
      { t: "Tests per split type, then implement simplifyDebts (net each person, then repeatedly settle the largest debtor against the largest creditor) and test that totals are preserved." },
    ],
  },
  "J39:1": {
    learn: ["seat holds with expiry", "making double booking impossible", "locks vs optimistic concurrency", "testing with two threads"],
    steps: [
      { t: "Read the Movie Ticket Booking System problem statement. JCiP ch 2-3 (thread safety, visibility) if you haven't yet.", links: [lld("Movie Ticket Booking System", "movie-ticket-booking-system"), L("Java Concurrency in Practice", "https://jcip.net/")] },
      { t: "Design Show, Seat, SeatHold (expiresAt from an injected Clock), Booking. Use a ConcurrentHashMap<SeatId, Hold> with putIfAbsent (or one lock per show) so a seat can't be held twice." },
      { t: "Prove it: a test starts two threads with a CountDownLatch so they book the same seat at the same moment, 1,000 times; exactly one booking must succeed each time." },
    ],
  },
  "J39:2": {
    learn: ["swappable scheduling strategies", "token bucket", "LRU behind an interface", "injecting Clock for deterministic tests"],
    steps: [
      { t: "Read the Elevator System and LRU Cache problem statements.", links: [lld("Elevator System", "elevator-system"), lld("LRU Cache", "lru-cache")] },
      { t: "Elevator: Elevator, Request, Direction, and an ElevatorScheduler interface with NearestCarScheduler and DirectionAwareScheduler. A test drives both with the same requests and compares total travel." },
      { t: "RateLimiter interface with a TokenBucketRateLimiter(capacity, refillPerSecond, Clock). Test with a fake clock: burst allowed, then refused, then allowed after time advances.", links: [L("Clock API", "https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/time/Clock.html")] },
      { t: "Cache<K, V> interface with your LRU implementation; make it thread-safe with a ReentrantLock and test it from several threads." },
    ],
  },

  // ---------- J40 Spring Boot I ----------
  "J40:0": {
    learn: ["inversion of control and the application context", "beans, @Component/@Service/@Repository", "constructor injection", "component scanning", "auto-configuration and starters", "application.yml and profiles"],
    steps: [
      { t: "Spring Framework reference, The IoC Container: Introduction, Container Overview, Bean Overview, and Dependencies → Dependency Injection.", links: [L("Spring Framework: The IoC Container", "https://docs.spring.io/spring-framework/reference/core/beans.html"), L("Spring Framework: Dependency Injection", "https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html")] },
      { t: "Spring Boot docs: the Developing Your First Spring Boot Application tutorial, then Developing with Spring Boot → Spring Beans and Dependency Injection, and Core Features → Externalized Configuration and Profiles.", links: [boot("Your first application", "tutorial/first-application/index.html"), boot("Developing with Spring Boot", "reference/using/index.html"), boot("Externalized Configuration", "reference/features/external-config.html"), boot("Profiles", "reference/features/profiles.html")] },
      { t: "Create a project with Spring Initializr in IntelliJ (Web, Validation, Actuator). Put a breakpoint in a @Service constructor and in the @RestController constructor, start in debug, and read the stack to see who creates them. Run with --debug and find your controller in the auto-configuration report.", links: [L("Spring Initializr", "https://start.spring.io/")] },
    ],
  },
  "J40:1": {
    learn: ["@RestController and request mapping", "path variables, query params, @RequestBody records", "ResponseEntity and status codes", "Bean Validation (@Valid, @NotBlank, @Positive)", "@ControllerAdvice and ProblemDetail errors"],
    steps: [
      { t: "spring.io guides: Building a RESTful Web Service, then Validating Form Input (for the annotations).", links: [guide("Building a RESTful Web Service", "rest-service"), guide("Validating Form Input", "validating-form-input")] },
      { t: "Spring Framework reference: Web MVC → Annotated Controllers (Request Mapping, Handler Methods) and Error Responses (ProblemDetail).", links: [L("Spring MVC: Annotated Controllers", "https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-controller.html"), L("Spring MVC: Error Responses", "https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html")] },
      { t: "Turn your week 38 parking lot (or library) into a REST API: POST /tickets, DELETE /tickets/{id} returning the fee, GET /levels/{id}/spots?free=true. Records for requests and responses, @Valid on input, a @RestControllerAdvice that returns ProblemDetail with 400/404/409. Data in memory." },
    ],
  },
  "J40:2": {
    learn: ["slice tests vs full-context tests", "MockMvc request building and JSON assertions", "@MockitoBean for collaborators"],
    steps: [
      { t: "Spring Boot docs: Testing → Testing Spring Boot Applications (the @WebMvcTest and @SpringBootTest sections).", links: [boot("Testing Spring Boot Applications", "reference/testing/spring-boot-applications.html")] },
      { t: "Write a @WebMvcTest per controller with MockMvc: happy path, validation failure (400 with field errors), not found (404). Then one @SpringBootTest that parks and unparks a car through the real HTTP layer." },
    ],
  },

  // ---------- J41 Spring Boot II ----------
  "J41:0": {
    learn: ["entities, @Id and generation", "the persistence context and dirty checking", "@ManyToOne / @OneToMany and the owning side", "lazy vs eager", "Spring Data repositories and derived queries", "Flyway migrations"],
    steps: [
      { t: "spring.io guide Accessing Data with JPA, then Spring Data JPA reference: Getting Started, JPA Query Methods, and Paging and Sorting.", links: [guide("Accessing Data with JPA", "accessing-data-jpa"), L("Spring Data JPA: Getting Started", "https://docs.spring.io/spring-data/jpa/reference/jpa/getting-started.html"), L("Spring Data JPA: Query Methods", "https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html")] },
      { t: "Spring Boot docs, Database Initialization → Use a Higher-level Database Migration Tool (Flyway).", links: [boot("Database initialization with Flyway", "how-to/data-initialization.html")] },
      { t: "Move your API's data to Postgres (Docker): JPA entities, V1__init.sql in db/migration, repositories, and spring.jpa.hibernate.ddl-auto=validate so Hibernate checks your schema instead of creating it." },
    ],
  },
  "J41:1": {
    learn: ["seeing Hibernate's SQL", "the N+1 problem", "fetch joins and @EntityGraph", "optimistic locking with @Version"],
    steps: [
      { t: "Read Vlad Mihalcea's N+1 query problem article and his optimistic locking article.", links: [L("Vlad Mihalcea: N+1 query problem", "https://vladmihalcea.com/n-plus-1-query-problem/"), L("Vlad Mihalcea: optimistic locking with @Version", "https://vladmihalcea.com/jpa-entity-version-property-hibernate/")] },
      { t: "Turn on spring.jpa.show-sql (or logging.level.org.hibernate.SQL=debug). Write GET /levels that returns each level with its spots and count the queries for 10 levels; fix it with a JOIN FETCH query or @EntityGraph and count again." },
      { t: "Add @Version to one entity. Load it in two transactions, update both, and show the second throws ObjectOptimisticLockingFailureException; map it to HTTP 409." },
    ],
  },
  "J41:2": {
    learn: ["@Transactional: boundaries, propagation, rollback rules", "self-invocation pitfall", "Testcontainers with @ServiceConnection"],
    steps: [
      { t: "Spring Framework reference: Declarative Transaction Management → Using @Transactional, and Transaction Propagation.", links: [L("Spring: Using @Transactional", "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/annotations.html"), L("Spring: Transaction Propagation", "https://docs.spring.io/spring-framework/reference/data-access/transaction/declarative/tx-propagation.html")] },
      { t: "Spring Boot docs: Testing → Testcontainers (service connections).", links: [boot("Testcontainers", "reference/testing/testcontainers.html")] },
      { t: "Write a @Transactional service method that books and charges (two tables). Test against real Postgres in Testcontainers that a failure in the charge rolls back the booking, and that calling the method from inside the same class skips the transaction (then fix it)." },
    ],
  },

  // ---------- J42 Spring Boot III ----------
  "J42:0": {
    learn: ["the security filter chain", "authentication vs authorization", "JWT resource server", "@PreAuthorize method security", "testing security"],
    steps: [
      { t: "Spring Security reference: Servlet Applications → Architecture, then OAuth2 Resource Server → JWT, then Authorization → Method Security.", links: [L("Spring Security: Architecture", "https://docs.spring.io/spring-security/reference/servlet/architecture.html"), L("Spring Security: JWT Resource Server", "https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html"), L("Spring Security: Method Security", "https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html")] },
      { t: "Protect your API as a JWT resource server (a symmetric key for local dev is fine), make one endpoint admin-only with @PreAuthorize(\"hasRole('ADMIN')\"), and write MockMvc tests with jwt() for 401, 403 and 200.", links: [L("Spring Security: Testing OAuth2 (jwt())", "https://docs.spring.io/spring-security/reference/servlet/test/mockmvc/oauth2.html")] },
    ],
  },
  "J42:1": {
    learn: ["KafkaTemplate and @KafkaListener", "consumer groups", "retries with backoff and dead-letter topics", "idempotent consumers"],
    steps: [
      { t: "Spring for Apache Kafka reference: Quick Tour, then Non-Blocking Retries (retry topics and DLT).", links: [L("Spring Kafka: Quick Tour", "https://docs.spring.io/spring-kafka/reference/quick-tour.html"), L("Spring Kafka: Non-Blocking Retries", "https://docs.spring.io/spring-kafka/reference/retrytopic.html")] },
      { t: "Run Kafka in Docker (apache/kafka image). Publish BookingCreated from your API, consume it in a second Spring Boot service, make the consumer fail for one specific id to see retries end in the dead-letter topic, and store processed event ids so a replayed event is ignored.", links: [L("Apache Kafka quickstart (Docker)", "https://kafka.apache.org/quickstart")] },
    ],
  },
  "J42:2": {
    learn: ["Actuator health and metrics", "Micrometer and tracing", "RestClient with timeouts", "Resilience4j circuit breaker", "container images with Buildpacks", "virtual threads in Boot"],
    steps: [
      { t: "Spring Boot docs: Production-ready Features → Enabling, Endpoints, Metrics, Tracing.", links: [boot("Production-ready features", "reference/actuator/index.html"), boot("Metrics", "reference/actuator/metrics.html"), boot("Tracing", "reference/actuator/tracing.html")] },
      { t: "Resilience4j docs: CircuitBreaker and Retry. Wrap the call from service A to service B, stop B, and watch the breaker open in /actuator/circuitbreakers (or metrics).", links: [L("Resilience4j: CircuitBreaker", "https://resilience4j.readme.io/docs/circuitbreaker"), L("Resilience4j: Retry", "https://resilience4j.readme.io/docs/retry")] },
      { t: "Build images with ./mvnw spring-boot:build-image, run both services plus Postgres and Kafka with Docker Compose, and set spring.threads.virtual.enabled=true on one service.", links: [boot("Packaging OCI images", "reference/packaging/container-images/cloud-native-buildpacks.html")] },
    ],
  },
};
