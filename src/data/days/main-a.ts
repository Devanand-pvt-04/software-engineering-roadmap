import "server-only";
// Main track Phases 1-3, day by day: learning to program, computers, OS, Linux, Git, networks, HTTP,
// the browser, HTML, CSS, JavaScript and TypeScript.
import type { DayPlans } from "./types";
import { L, a11y, cs50, css, ex, git, hp, html, ji, mdn, mdnHttp, ms, os, pz, yd, yt } from "./links";

const CRASH = "https://www.youtube.com/playlist?list=PL8dPuuaLjXtNlUrzyH5r6jN9ulIgZBpdo";
const inside = (n: number, t: string) => L(`Inside look at modern web browser, part ${n}: ${t}`, `https://developer.chrome.com/blog/inside-browser-part${n}`);
const comeau = (t: string, path: string) => L(`Josh Comeau: ${t}`, `https://www.joshwcomeau.com/${path}/`);
const tsh = (t: string, slug: string) => L(`TypeScript Handbook: ${t}`, `https://www.typescriptlang.org/docs/handbook/2/${slug}.html`);

export const DAYS_MAIN_A: DayPlans = {
  // ---------- M37 Learn to program: Scratch to C ----------
  "M37:0": {
    learn: ["what a program is", "sequence, loops, conditions, variables", "events", "breaking a problem into steps", "abstraction (custom blocks)"],
    steps: [
      { t: "Watch CS50x Week 0 Scratch lecture (about 2 hours; pause and take notes on binary, ASCII/Unicode, algorithms, pseudocode and Scratch).", links: [cs50("Week 0 Scratch", "weeks/0")] },
      { t: "Read the Week 0 notes to fill gaps.", links: [cs50("Notes 0", "notes/0")] },
      { t: "Problem Set 0, Starting from Scratch: build a project at scratch.mit.edu with at least two sprites, three scripts, one condition, one loop, one variable and one custom block. Submit it as the page describes.", links: [cs50("Problem Set 0: Scratch", "psets/0/scratch"), L("Scratch editor", "https://scratch.mit.edu/projects/editor/")] },
    ],
  },
  "M37:1": {
    learn: ["source code → compiler → machine code", "main, printf, get_string", "types: int, float, char, string, bool", "conditions and loops in C", "functions with parameters and return values", "integer overflow and floating-point imprecision"],
    steps: [
      { t: "Watch CS50x Week 1 C lecture, then read the Week 1 notes.", links: [cs50("Week 1 C", "weeks/1"), cs50("Notes 1", "notes/1")] },
      { t: "Open cs50.dev (sign in with GitHub). Do Problem Set 1 Hello, World: write hello.c, compile with make hello, run ./hello. Then delete a semicolon and a closing brace and read each compiler error from the top line down.", links: [L("cs50.dev (browser IDE)", "https://cs50.dev/"), cs50("Problem Set 1: Hello, World", "psets/1/world")] },
      { t: "Problem Set 1 Hello, It's Me: read a name with get_string and greet it.", links: [cs50("Problem Set 1: Hello, It's Me", "psets/1/me")] },
      { t: "If Week 1 moved fast, watch the shorts on the Week 1 page (Data Types, Operators, Conditional Statements, Loops, Command Line).", links: [cs50("Week 1 page (shorts)", "weeks/1")] },
    ],
  },
  "M37:2": {
    learn: ["pseudocode first", "nested loops", "greedy algorithms (making change)", "checking work with check50 and style50"],
    steps: [
      { t: "Write pseudocode for Mario before any C. Then solve Mario (less comfortable), or Mario (more comfortable) if it felt easy.", links: [cs50("Mario (less)", "psets/1/mario/less"), cs50("Mario (more)", "psets/1/mario/more")] },
      { t: "Solve Cash (less comfortable), or Credit (more comfortable, Luhn's algorithm).", links: [cs50("Cash", "psets/1/cash"), cs50("Credit", "psets/1/credit")] },
      { t: "Run check50 and style50 for each until every check is green, then submit50." },
    ],
  },
  "M37:3": {
    learn: ["the four steps of compiling: preprocess, compile, assemble, link", "debug50 and stepping through code", "arrays and indexing", "strings as arrays of char ending in \\0", "command-line arguments argc / argv", "exit codes"],
    steps: [
      { t: "Watch CS50x Week 2 Arrays lecture and read the notes.", links: [cs50("Week 2 Arrays", "weeks/2"), cs50("Notes 2", "notes/2")] },
      { t: "Section and shorts for Week 2 if needed: Arrays, Command-Line Arguments, Functions, Variable Scope, Debugging.", links: [cs50("Week 2 page (section and shorts)", "weeks/2")] },
      { t: "Write a program that prints each command-line argument and its length, then each character of argv[1] with its ASCII code." },
    ],
  },
  "M37:4": {
    learn: ["string processing with arrays", "ASCII arithmetic", "functions you write and test", "reading a spec carefully"],
    steps: [
      { t: "Problem Set 2: Scrabble, then Readability (Coleman-Liau index).", links: [cs50("Scrabble", "psets/2/scrabble"), cs50("Readability", "psets/2/readability")] },
      { t: "Then Caesar (less comfortable) or Substitution (more comfortable).", links: [cs50("Caesar", "psets/2/caesar"), cs50("Substitution", "psets/2/substitution")] },
      { t: "When one program misbehaves, set a breakpoint and step through it with debug50 instead of adding printf; write the bug and the fix in your notes." },
      { t: "Optional extra practice: Exercism C track, Hello World, Leap, Difference of Squares, Resistor Color, Hamming, Isogram.", links: [ex("c", "hello-world", "Hello World"), ex("c", "leap", "Leap"), ex("c", "difference-of-squares", "Difference of Squares"), ex("c", "hamming", "Hamming"), ex("c", "isogram", "Isogram")] },
    ],
  },

  // ---------- M1 How a computer works ----------
  "M1:Mon": {
    learn: ["positional number systems", "binary, octal, hexadecimal", "bits and bytes", "converting between bases by hand", "ASCII and Unicode"],
    steps: [
      { t: "Petzold, Code (2nd ed.): ch 9 Our Ten Digits, 10 Alternative 10s, 11 Bit by Bit by Bit, 12 Bytes and Hexadecimal, 13 From ASCII to Unicode.", links: [pz(9, "Our Ten Digits"), pz(10, "Alternative 10s"), pz(11, "Bit by Bit by Bit"), pz(12, "Bytes and Hexadecimal"), pz(13, "From ASCII to Unicode")] },
      { t: "Crash Course Computer Science episode 4 Representing Numbers and Letters with Binary.", links: [L("Crash Course CS playlist", CRASH)] },
      { t: "By hand: convert 13, 100, 255, 256, 1000 to binary and hex; 0b101101, 0b11111111 and 0x2A, 0xFF, 0x400 to decimal. Check with a calculator only after." },
    ],
  },
  "M1:Wed": {
    learn: ["switches as logic", "AND, OR, NOT, NAND, NOR, XOR gates", "truth tables", "half adder and full adder", "ripple-carry addition"],
    steps: [
      { t: "Petzold ch 6 Logic with Switches, 8 Relays and Gates, 14 Adding with Logic Gates (16 But What About Subtraction? if time).", links: [pz(6, "Logic with Switches"), pz(8, "Relays and Gates"), pz(14, "Adding with Logic Gates"), pz(16, "But What About Subtraction?")] },
      { t: "Crash Course CS episode 3 Boolean Logic & Logic Gates and episode 5 How Computers Calculate: the ALU.", links: [L("Crash Course CS playlist", CRASH)] },
      { t: "On paper: write the truth table for XOR, draw a half adder (XOR + AND) and a full adder (two half adders + OR), then add 0110 + 0111 bit by bit through four full adders." },
    ],
  },
  "M1:Fri": {
    learn: ["flip-flops and how a circuit remembers", "RAM as addressed memory", "registers and buses", "the ALU", "fetch-decode-execute", "instructions, jumps and the program counter"],
    steps: [
      { t: "Petzold ch 17 Feedback and Flip-Flops, 19 An Assemblage of Memory, 21 The Arithmetic Logic Unit, 22 Registers and Busses, 23 CPU Control Signals, 24 Loops, Jumps, and Calls.", links: [pz(17, "Feedback and Flip-Flops"), pz(19, "An Assemblage of Memory"), pz(21, "The Arithmetic Logic Unit"), pz(22, "Registers and Busses"), pz(23, "CPU Control Signals"), pz(24, "Loops, Jumps, and Calls")] },
      { t: "Or, if short on time: Crash Course CS episodes 6 Registers and RAM, 7 The Central Processing Unit, 8 Instructions & Programs, 9 Advanced CPU Designs.", links: [L("Crash Course CS playlist", CRASH)] },
      { t: "Read Latency Numbers Every Programmer Should Know and write three comparisons in your notes (for example: main memory vs L1 cache, SSD read vs memory read).", links: [L("Interactive latency numbers", "https://colin-scott.github.io/personal_website/research/interactive_latency.html")] },
    ],
  },
  "M1:Sat": {
    learn: ["compilation to assembly", "registers and instructions in real code", "what the OS does when you run a program"],
    steps: [
      { t: "Write add.c with a function int add(int a, int b) and a main that prints add(2, 3). Run gcc -O0 -S add.c and open add.s. Find the add instruction, the call, and where the arguments are put in registers." },
      { t: "Paste the same code into Compiler Explorer and hover over each instruction to read what it does; compare -O0 with -O2.", links: [L("Compiler Explorer", "https://godbolt.org/")] },
      { t: "Write your first note: \"What happens when I run a program\" (source → compiler → machine code on disk → OS loads it into memory → CPU fetches and executes)." },
    ],
  },

  // ---------- M2 Operating systems I ----------
  "M2:Mon": {
    learn: ["the process abstraction", "process states (running, ready, blocked)", "fork, exec, wait", "PIDs and the process tree"],
    steps: [
      { t: "OSTEP ch 4 The Abstraction: The Process, and ch 5 Interlude: Process API. Do the ch 5 homework questions 1-3 (simulation) if time.", links: [os(4, "Processes", "cpu-intro.pdf"), os(5, "Process API", "cpu-api.pdf")] },
      { t: "Run ps aux, top (or htop) and pstree. Find your browser's PID and its child processes; kill a harmless one (a sleep 1000 you started) with kill PID." },
    ],
  },
  "M2:Wed": {
    learn: ["limited direct execution", "user mode vs kernel mode", "system calls and traps", "timer interrupts", "context switches", "scheduling: FIFO, SJF, round robin, MLFQ"],
    steps: [
      { t: "OSTEP ch 6 Mechanism: Limited Direct Execution and ch 7 Scheduling: Introduction.", links: [os(6, "Direct Execution", "cpu-mechanisms.pdf"), os(7, "CPU Scheduling", "cpu-sched.pdf")] },
      { t: "Write down what a context switch saves and restores, and what triggers one (timer interrupt, system call, blocking I/O)." },
      { t: "Work three ch 7 homework examples by hand: compute turnaround and response time for FIFO, SJF and RR on the same three jobs." },
    ],
  },
  "M2:Fri": {
    learn: ["address spaces: code, heap, stack", "malloc and free", "virtual vs physical addresses", "base and bounds", "segmentation", "pages, page tables and the TLB idea"],
    steps: [
      { t: "OSTEP ch 13 The Abstraction: Address Spaces, 14 Interlude: Memory API, 15 Mechanism: Address Translation, 16 Segmentation, 18 Paging: Introduction.", links: [os(13, "Address Spaces", "vm-intro.pdf"), os(14, "Memory API", "vm-api.pdf"), os(15, "Address Translation", "vm-mechanism.pdf"), os(16, "Segmentation", "vm-segmentation.pdf"), os(18, "Paging", "vm-paging.pdf")] },
      { t: "From memory, draw a process's address space (code, data, heap growing up, stack growing down). Then print the address of a global, a malloc'd pointer and a local variable in C and check they fall where you drew them." },
    ],
  },
  "M2:Sat": {
    learn: ["fork in practice", "zombie processes", "stack frames and stack overflow", "threads vs processes"],
    steps: [
      { t: "Write fork.c: fork(), print getpid() and getppid() in both branches, and wait() in the parent. Run it several times and explain why the order of output changes." },
      { t: "Write a function that recurses forever with a local array, run it, and note the segfault. Run ulimit -s and explain what you hit." },
      { t: "OSTEP ch 26 Concurrency: An Introduction (threads share an address space; the race on a shared counter).", links: [os(26, "Concurrency and Threads", "threads-intro.pdf")] },
    ],
  },

  // ---------- M3 Operating systems II ----------
  "M3:Mon": {
    learn: ["files, inodes and directories", "file descriptors", "open, read, write, close, fsync", "hard vs symbolic links", "strace"],
    steps: [
      { t: "OSTEP ch 39 Interlude: Files and Directories.", links: [os(39, "Files and Directories", "file-intro.pdf")] },
      { t: "Run strace cat somefile.txt and label every line: execve, the loader's mmap/openat calls, then the openat, read, write and close for your file." },
      { t: "Julia Evans' strace zine (free).", links: [L("Julia Evans: strace zine", "https://wizardzines.com/zines/strace/")] },
    ],
  },
  "M3:Wed": {
    learn: ["race conditions and critical sections", "mutual exclusion and locks", "spin vs blocking locks", "locked data structures", "condition variables"],
    steps: [
      { t: "OSTEP ch 28 Locks, 29 Lock-based Concurrent Data Structures, 30 Condition Variables.", links: [os(28, "Locks", "threads-locks.pdf"), os(29, "Locked Data Structures", "threads-locks-usage.pdf"), os(30, "Condition Variables", "threads-cv.pdf")] },
      { t: "Write a race condition example in your own words: two threads, counter++ compiled to load/add/store, and the interleaving that loses an update." },
    ],
  },
  "M3:Fri": {
    learn: ["semaphores", "deadlock and its four conditions", "atomicity and order violations", "event-based concurrency: select/poll/epoll", "why Node.js is single-threaded with an event loop"],
    steps: [
      { t: "OSTEP ch 31 Semaphores, 32 Common Concurrency Problems, 33 Event-based Concurrency (read ch 33 twice: it describes Node.js).", links: [os(31, "Semaphores", "threads-sema.pdf"), os(32, "Concurrency Bugs", "threads-bugs.pdf"), os(33, "Event-based Concurrency", "threads-events.pdf")] },
      { t: "In your notes, a table: threads vs event loop — how each waits for I/O, what blocks everything, and how each uses multiple cores." },
    ],
  },
  "M3:Sat": {
    learn: ["seeing a race happen", "fixing it with a lock", "syscalls of a real runtime", "file system layout (inodes, data blocks)"],
    steps: [
      { t: "Two threads increment a shared counter 1,000,000 times each without a lock (in Java, C with pthreads, or Python): run it 5 times and record the wrong totals. Add a lock and confirm 2,000,000 every time." },
      { t: "Write a 5-line Node.js script that reads a file with fs.readFile, run strace -f node script.js, and find the openat/read for your file and the epoll calls." },
      { t: "OSTEP ch 40 File System Implementation (the vsfs example: inodes, bitmaps, data blocks).", links: [os(40, "FS Implementation", "file-implementation.pdf")] },
    ],
  },

  // ---------- M4 Linux and the shell ----------
  "M4:Mon": {
    learn: ["the shell, paths and navigation", "permissions", "pipes and redirection", "shell scripting: variables, conditionals, loops, functions", "finding files and code"],
    steps: [
      { t: "On Windows, install WSL2 with Ubuntu first.", links: [L("Install WSL", "https://learn.microsoft.com/en-us/windows/wsl/install")] },
      { t: "Missing Semester (2020) Lecture 1 Course Overview + The Shell: watch or read, then do all its exercises (the semester file, chmod, the last-modified script).", links: [ms(1, "The Shell", "course-shell")] },
      { t: "Missing Semester Lecture 2 Shell Tools and Scripting: do exercises 1-4 (ls flags, marco/polo, the failing-script loop, find + xargs + tar).", links: [ms(2, "Shell Tools and Scripting", "shell-tools")] },
    ],
  },
  "M4:Wed": {
    learn: ["grep and regular expressions", "sed substitutions", "awk fields", "sort | uniq -c | sort -nr", "building pipelines step by step"],
    steps: [
      { t: "Missing Semester Lecture 4 Data Wrangling, including exercise 1 (regex tutorial) and exercise 2 (the words-with-three-a's question).", links: [ms(4, "Data Wrangling", "data-wrangling"), L("RegexOne interactive tutorial", "https://regexone.com/")] },
      { t: "Download a real log (for example the NASA HTTP access log sample, or journalctl output on your machine) and answer with one pipeline each: the top 10 IPs, requests per hour, and the 5 most common 404 paths." },
    ],
  },
  "M4:Fri": {
    learn: ["job control and signals", "terminal multiplexers (tmux)", "dotfiles and aliases", "ssh and keys", "/proc as a window into the kernel"],
    steps: [
      { t: "Missing Semester Lecture 5 Command-line Environment: job control, tmux, aliases, dotfiles, ssh. Do the job control and tmux exercises.", links: [ms(5, "Command-line Environment", "command-line")] },
      { t: "Start sleep 1000 &, then look in /proc/<pid>/: status, cmdline, environ, fd/ and maps. Write down what each shows. Read man 5 proc for two of them.", links: [L("man 5 proc", "https://man7.org/linux/man-pages/man5/proc.5.html")] },
      { t: "Optional deeper reading: The Linux Command Line (Shotts, free PDF) Part 1 chapters on permissions and processes.", links: [L("The Linux Command Line (free)", "https://linuxcommand.org/tlcl.php")] },
    ],
  },
  "M4:Sat": {
    learn: ["Linux by doing (ssh, find, file, permissions, grep, sort, uniq, base64, tr, tar, gzip)", "robust scripts: set -euo pipefail, quoting, trap"],
    steps: [
      { t: "OverTheWire Bandit levels 0 → 15. Keep a note of each level's command and why it worked.", links: [L("Bandit level 0", "https://overthewire.org/wargames/bandit/bandit0.html")] },
      { t: "Write backup.sh: takes a directory, creates backup-YYYY-MM-DD-HHMMSS.tar.gz, keeps only the newest 5, and uses set -euo pipefail, quoted variables and a usage message. Check it with ShellCheck.", links: [L("ShellCheck", "https://www.shellcheck.net/")] },
    ],
  },

  // ---------- M5 Git from the inside ----------
  "M5:Mon": {
    learn: ["plumbing vs porcelain", "blobs, trees, commits, tags", "content addressing with SHA hashes", "refs and HEAD"],
    steps: [
      { t: "Pro Git 10.1 Plumbing and Porcelain, 10.2 Git Objects, 10.3 Git References.", links: [git("10.1", "Plumbing and Porcelain", "Git-Internals-Plumbing-and-Porcelain"), git("10.2", "Git Objects", "Git-Internals-Git-Objects"), git("10.3", "Git References", "Git-Internals-Git-References")] },
      { t: "In a repo, run cat .git/HEAD, find the commit hash it points to, and git cat-file -p that commit, then its tree, then a blob. Draw the graph of objects you found." },
      { t: "Read Mary Rose Cook's essay Git from the inside out.", links: [L("Git from the inside out", "https://maryrosecook.com/blog/post/git-from-the-inside-out")] },
    ],
  },
  "M5:Wed": {
    learn: ["commits as a graph", "branches as movable pointers", "HEAD and detached HEAD", "merge vs rebase", "cherry-pick"],
    steps: [
      { t: "Learn Git Branching, Main tab: Introduction Sequence (1-4), Ramping Up (1-4), Moving Work Around (1-2), A Mixed Bag (1-5). Then the Remote tab's Push & Pull levels 1-8.", links: [L("Learn Git Branching", "https://learngitbranching.js.org/")] },
    ],
  },
  "M5:Fri": {
    learn: ["fast-forward vs three-way merges", "merge conflicts", "remote-tracking branches", "rebase and the golden rule"],
    steps: [
      { t: "Pro Git 3.1 Branches in a Nutshell, 3.2 Basic Branching and Merging, 3.5 Remote Branches, 3.6 Rebasing.", links: [git("3.1", "Branches in a Nutshell", "Git-Branching-Branches-in-a-Nutshell"), git("3.2", "Branching and Merging", "Git-Branching-Basic-Branching-and-Merging"), git("3.5", "Remote Branches", "Git-Branching-Remote-Branches"), git("3.6", "Rebasing", "Git-Branching-Rebasing")] },
      { t: "Pro Git ch 2 Git Basics if anything there is new to you (2.2 Recording Changes, 2.3 Viewing History, 2.4 Undoing Things).", links: [git("2.2", "Recording Changes", "Git-Basics-Recording-Changes-to-the-Repository"), git("2.4", "Undoing Things", "Git-Basics-Undoing-Things")] },
      { t: "On a toy repo: make two branches that edit the same line, merge one way and resolve the conflict; reset and rebase instead. Draw git log --graph --oneline --all after each." },
    ],
  },
  "M5:Sat": {
    learn: ["building a commit with plumbing commands", "the index", "binary search for bugs with bisect"],
    steps: [
      { t: "Create a commit by hand: echo hi | git hash-object -w --stdin, git update-index --add --cacheinfo 100644 <hash> hi.txt, git write-tree, echo msg | git commit-tree <tree>, git update-ref refs/heads/main <commit>. Then git log shows it.", links: [git("10.2", "Git Objects", "Git-Internals-Git-Objects")] },
      { t: "Pro Git 7.10 Debugging with Git. Make 20 commits on a toy repo with a bug planted at commit 13, then find it with git bisect start / good / bad, and again with git bisect run and a test script.", links: [git("7.10", "Debugging with Git", "Git-Tools-Debugging-with-Git")] },
    ],
  },

  // ---------- M6 Networking ----------
  "M6:Mon": {
    learn: ["the layered model (application, transport, network, link)", "packets and encapsulation", "IP addresses, subnets and CIDR", "routing and default gateways", "delay, loss and throughput"],
    steps: [
      { t: "Kurose & Ross ch 1 Computer Networks and the Internet, or Jim Kurose's free chapter 1 lecture videos.", links: [L("Kurose & Ross lecture videos and slides", "https://gaia.cs.umass.edu/kurose_ross/lectures.php")] },
      { t: "Run ip addr, ip route and traceroute google.com (tracert on Windows). Write what each line means: your interface and IP, the subnet mask as CIDR, your default gateway, and each hop." },
    ],
  },
  "M6:Wed": {
    learn: ["latency vs bandwidth", "propagation and the speed of light", "the TCP three-way handshake", "flow control and congestion control", "slow start", "head-of-line blocking"],
    steps: [
      { t: "High Performance Browser Networking ch 1 Primer on Latency and Bandwidth and ch 2 Building Blocks of TCP.", links: [hp(1, "Latency and Bandwidth", "primer-on-latency-and-bandwidth"), hp(2, "Building Blocks of TCP", "building-blocks-of-tcp")] },
      { t: "Draw the TCP handshake (SYN, SYN-ACK, ACK with sequence numbers) and the congestion window doubling during slow start over 4 round trips." },
      { t: "HPBN ch 3 Building Blocks of UDP: note what UDP doesn't give you.", links: [hp(3, "Building Blocks of UDP", "building-blocks-of-udp")] },
    ],
  },
  "M6:Fri": {
    learn: ["the DNS hierarchy: root, TLD, authoritative", "recursive resolvers and caching", "record types: A, AAAA, CNAME, NS, MX, TXT", "TTLs"],
    steps: [
      { t: "Julia Evans: How updating DNS works, and her Networking! ACK! zine pages on DNS.", links: [L("Julia Evans: How updating DNS works", "https://jvns.ca/blog/how-updating-dns-works/"), L("Julia Evans: How DNS Works zine", "https://wizardzines.com/zines/dns/")] },
      { t: "Run dig +trace example.com and write down every server queried (a root, a .com server, the authoritative server). Then dig example.com A, AAAA, NS, MX, TXT, and dig @1.1.1.1 example.com and compare TTLs." },
    ],
  },
  "M6:Sat": {
    learn: ["sockets: bind, listen, accept, connect", "a server loop", "reading a packet capture"],
    steps: [
      { t: "Beej's Guide to Network Programming sections 5 System Calls or Bust (socket, bind, connect, listen, accept, send, recv) and 6 Client-Server Background, for the concepts even if you write Java or Node.", links: [L("Beej's Guide to Network Programming", "https://beej.us/guide/bgnet/html/")] },
      { t: "Build a TCP echo server and client in Java (ServerSocket, Socket) or Node (net.createServer). Handle two clients at once." },
      { t: "Capture the loopback traffic in Wireshark with the filter tcp.port == <your port>. Find the SYN, SYN-ACK, ACK, your data segments, and FIN/ACK. Screenshot and annotate it in your notes.", links: [L("Wireshark User's Guide", "https://www.wireshark.org/docs/wsug_html_chunked/")] },
    ],
  },

  // ---------- M7 HTTP and TLS ----------
  "M7:Mon": {
    learn: ["requests and responses", "methods and their safety/idempotence", "status code classes", "headers", "the message format on the wire"],
    steps: [
      { t: "MDN: Overview of HTTP, then HTTP Messages.", links: [mdnHttp("Overview of HTTP", "Overview"), mdnHttp("HTTP Messages", "Messages")] },
      { t: "Run curl -v on 5 sites (an API, a big news site, your router page, a redirecting domain, example.com) and annotate every request and response header in your notes." },
    ],
  },
  "M7:Wed": {
    learn: ["Cache-Control: max-age, no-cache, no-store, private/public", "ETag and conditional requests (304)", "cookies: Secure, HttpOnly, SameSite, Domain, Path", "same-origin policy and CORS preflight"],
    steps: [
      { t: "MDN: HTTP caching, Conditional requests, Using HTTP cookies, Cross-Origin Resource Sharing (CORS).", links: [mdnHttp("HTTP caching", "Caching"), mdnHttp("Conditional requests", "Conditional_requests"), mdnHttp("Cookies", "Cookies"), mdnHttp("CORS", "CORS")] },
      { t: "Explain no-cache vs no-store in your notes, with an example response for each. Then in DevTools, find a 304 response and the If-None-Match header that caused it." },
      { t: "MDN Redirections (301 vs 302 vs 307 vs 308).", links: [mdnHttp("Redirections", "Redirections")] },
    ],
  },
  "M7:Fri": {
    learn: ["TLS goals: confidentiality, integrity, authentication", "the TLS 1.3 handshake", "certificates, chains and CAs", "ALPN and SNI", "HTTP/2 multiplexing and HTTP/3 over QUIC"],
    steps: [
      { t: "HPBN ch 4 Transport Layer Security, then The Illustrated TLS 1.3 Connection (click through every record).", links: [hp(4, "TLS", "transport-layer-security-tls"), L("The Illustrated TLS 1.3 Connection", "https://tls13.xargs.org/")] },
      { t: "In your browser, open a site's certificate viewer: trace leaf → intermediate → root and note the validity dates and the Subject Alternative Names. Do the same with openssl s_client -connect example.com:443 -showcerts." },
      { t: "HPBN ch 11 HTTP/1.X and 12 HTTP/2, then HTTP/3 explained chapters on QUIC.", links: [hp(11, "HTTP/1.X", "http1x"), hp(12, "HTTP/2", "http2"), L("HTTP/3 explained (Daniel Stenberg)", "https://http3-explained.haxx.se/")] },
    ],
  },
  "M7:Sat": {
    learn: ["parsing HTTP by hand", "Content-Type and MIME types", "keep-alive", "ETag and If-None-Match"],
    steps: [
      { t: "MDN MIME types and Connection management in HTTP/1.x (for keep-alive).", links: [mdnHttp("MIME types", "MIME_types"), mdnHttp("Connection management in HTTP/1.x", "Connection_management_in_HTTP_1.x")] },
      { t: "Build an HTTP/1.1 server on raw TCP: parse the request line and headers, serve files from a folder with the right Content-Type, return 404, keep connections alive, and return 304 when If-None-Match matches your ETag. Test with curl -v and a browser." },
      { t: "Optional guided version: CodeCrafters' Build your own HTTP server.", links: [L("CodeCrafters: HTTP server", "https://app.codecrafters.io/courses/http-server/overview")] },
    ],
  },

  // ---------- M8 How the browser renders ----------
  "M8:Mon": {
    learn: ["browser process architecture (browser, renderer, GPU, network processes)", "site isolation", "what happens in a navigation"],
    steps: [
      { t: "Inside look at modern web browser, parts 1 and 2.", links: [inside(1, "CPU, GPU, memory and multi-process architecture"), inside(2, "What happens in navigation")] },
      { t: "Open Chrome's Task Manager (Shift+Esc) and match what you see to the processes in part 1." },
    ],
  },
  "M8:Wed": {
    learn: ["parsing HTML into the DOM", "CSSOM", "style, layout, paint", "layers and compositing", "the compositor thread and input"],
    steps: [
      { t: "Inside look at modern web browser, parts 3 and 4.", links: [inside(3, "Inner workings of a renderer process"), inside(4, "Input is coming to the compositor")] },
      { t: "Draw the pipeline from memory: bytes → tokens → DOM; CSS → CSSOM; render tree → layout → paint → composite. Mark where JavaScript can block it." },
      { t: "MDN Critical rendering path.", links: [mdn("Critical rendering path", "Web/Performance/Guides/Critical_rendering_path")] },
    ],
  },
  "M8:Fri": {
    learn: ["the HTML parser and speculative parsing", "render tree construction", "reflow vs repaint"],
    steps: [
      { t: "How browsers work (Tali Garsiel, on web.dev): read the HTML Parser, CSS parsing, Render tree construction and Layout sections. Skim the rest.", links: [L("web.dev: How browsers work", "https://web.dev/articles/howbrowserswork")] },
      { t: "MDN Populating the page: how browsers work (a shorter, current companion).", links: [mdn("How browsers work", "Web/Performance/Guides/How_browsers_work")] },
    ],
  },
  "M8:Sat": {
    learn: ["reading a Performance trace", "parser-blocking scripts", "defer and async"],
    steps: [
      { t: "Chrome DevTools: Analyze runtime performance (the Performance panel tutorial).", links: [L("Chrome DevTools: Performance panel", "https://developer.chrome.com/docs/devtools/performance")] },
      { t: "Serve a page from your Week 7 server. Record a Performance trace and label Parse HTML, Recalculate Style, Layout, Paint and Composite. Add a blocking <script> that loops for 500 ms, record again; then add defer and compare. Put the three screenshots in your notes." },
    ],
  },

  // ---------- M9 HTML and accessibility ----------
  "M9:Mon": {
    learn: ["document structure and <head> metadata", "semantic elements (header, nav, main, article, aside, footer)", "headings and sections", "attributes", "text basics"],
    steps: [
      { t: "web.dev Learn HTML modules 1-8: Welcome, Overview, Document structure, Metadata, Semantic HTML, Headings and sections, Attributes, Text basics.", links: [html(2, "Overview", "overview"), html(3, "Document structure", "document-structure"), html(4, "Metadata", "metadata"), html(5, "Semantic HTML", "semantic-html"), html(6, "Headings and sections", "headings-and-sections"), html(7, "Attributes", "attributes"), html(8, "Text basics", "text-basics")] },
      { t: "Then modules 9 Links, 10 Lists, 11 Navigation, 12 Tables.", links: [html(9, "Links", "links"), html(10, "Lists", "lists"), html(11, "Navigation", "navigation"), html(12, "Tables", "tables")] },
    ],
  },
  "M9:Wed": {
    learn: ["form controls and labels", "built-in validation", "GET vs POST forms", "application/x-www-form-urlencoded", "responsive images: srcset, sizes, alt text"],
    steps: [
      { t: "web.dev Learn HTML module 13 Forms and module 14 Images.", links: [html(13, "Forms", "forms"), html(14, "Images", "images")] },
      { t: "Build a form with text, email, select, radio, checkbox and textarea, each with a <label>, required fields and a pattern. Submit it to httpbin.org/post and read what the browser sent.", links: [L("httpbin /post", "https://httpbin.org/#/HTTP_Methods/post_post")] },
    ],
  },
  "M9:Fri": {
    learn: ["why accessibility matters", "the accessibility tree", "ARIA vs native HTML", "keyboard focus", "alt text", "color contrast"],
    steps: [
      { t: "web.dev Learn Accessibility modules 1-10: Welcome through Color and contrast.", links: [a11y(2, "Why it matters", "why"), a11y(3, "Measuring", "measure"), a11y(4, "ARIA and HTML", "aria-html"), a11y(5, "Content structure", "structure"), a11y(6, "The Document", "more-html"), a11y(7, "Keyboard focus", "focus"), a11y(8, "JavaScript", "javascript"), a11y(9, "Images", "images"), a11y(10, "Color and contrast", "color-contrast")] },
      { t: "Turn on your screen reader (VoiceOver: Cmd+F5 on macOS; Narrator: Ctrl+Win+Enter on Windows; Orca on Linux) and use a news site for 10 minutes with the keyboard only. Write three things that got in your way." },
    ],
  },
  "M9:Sat": {
    learn: ["building semantic pages", "handling a form on your own server", "auditing with Lighthouse"],
    steps: [
      { t: "Build a 3-page site in pure HTML: home, an article page, and a contact form. Use landmarks, one h1 per page, and labelled controls." },
      { t: "Make the form POST to your Week 7 server; parse the URL-encoded body (split on &, then =, then decodeURIComponent with + as space) and echo it back." },
      { t: "Run Lighthouse's accessibility audit in DevTools and fix issues until it scores 100. Validate the HTML with the W3C validator.", links: [L("Lighthouse overview", "https://developer.chrome.com/docs/lighthouse/overview"), L("W3C Markup Validator", "https://validator.w3.org/")] },
    ],
  },

  // ---------- M10 CSS I ----------
  "M10:Mon": {
    learn: ["the box model and box-sizing", "selectors", "the cascade: origin, layers, specificity, order", "calculating specificity (a, b, c)"],
    steps: [
      { t: "web.dev Learn CSS: Box Model, Selectors, The cascade, Specificity.", links: [css("Box Model", "box-model"), css("Selectors", "selectors"), css("The cascade", "the-cascade"), css("Specificity", "specificity")] },
      { t: "Calculate the specificity of 10 selectors by hand (for example #nav .item a, ul li:first-child, :is(.a, #b) p, a:not(.x)) and check them with the specificity calculator.", links: [L("Specificity calculator", "https://specificity.keegan.st/")] },
    ],
  },
  "M10:Wed": {
    learn: ["inheritance and inherit/initial/unset", "color formats (hex, rgb, hsl, oklch)", "absolute and relative units (px, em, rem, %, vw, ch)", "normal flow and display types"],
    steps: [
      { t: "web.dev Learn CSS: Inheritance, Color, Sizing Units, Layout.", links: [css("Inheritance", "inheritance"), css("Color", "color"), css("Sizing Units", "sizing"), css("Layout", "layout")] },
      { t: "Josh Comeau: Understanding Layout Algorithms (why the same property behaves differently in flow, flex and grid).", links: [comeau("Understanding Layout Algorithms", "css/understanding-layout-algorithms")] },
    ],
  },
  "M10:Fri": {
    learn: ["position: static, relative, absolute, fixed, sticky", "containing blocks", "z-index and stacking contexts", "what creates a new stacking context"],
    steps: [
      { t: "MDN position (all five values, with the containing-block rules).", links: [mdn("position", "Web/CSS/Reference/Properties/position")] },
      { t: "web.dev Learn CSS: Z-index and stacking contexts. Then Josh Comeau: What The Heck, z-index??", links: [css("Z-index and stacking contexts", "z-index"), comeau("What The Heck, z-index??", "css/stacking-contexts")] },
      { t: "Josh Comeau: The Rules of Margin Collapse.", links: [comeau("The Rules of Margin Collapse", "css/rules-of-margin-collapse")] },
    ],
  },
  "M10:Sat": {
    learn: ["styling a real site without a framework", "debugging layout in DevTools", "reasoning about stacking contexts"],
    steps: [
      { t: "Style your Week 9 site with plain CSS: a CSS reset, a type scale with rem, a header and footer, readable article width (max-width in ch). Use DevTools' Computed and Layout panels while you work.", links: [comeau("A Modern CSS Reset", "css/custom-css-reset")] },
      { t: "Make a sticky header and a modal; give the modal z-index: 9999 inside a parent with transform and watch it go under the header. Fix it by reasoning about stacking contexts, and write the explanation in your notes." },
    ],
  },

  // ---------- M11 CSS II ----------
  "M11:Mon": {
    learn: ["flex container vs items", "main and cross axis", "justify-content, align-items, gap", "flex-grow, flex-shrink, flex-basis", "wrapping"],
    steps: [
      { t: "Flexbox Froggy, all 24 levels.", links: [L("Flexbox Froggy", "https://flexboxfroggy.com/")] },
      { t: "Josh Comeau: An Interactive Guide to Flexbox, then web.dev Learn CSS: Flexbox.", links: [comeau("An Interactive Guide to Flexbox", "css/interactive-guide-to-flexbox"), css("Flexbox", "flexbox")] },
    ],
  },
  "M11:Wed": {
    learn: ["grid tracks and the fr unit", "grid-template-areas", "repeat, minmax, auto-fill/auto-fit", "implicit grid", "placing items by line"],
    steps: [
      { t: "Grid Garden, all 28 levels.", links: [L("Grid Garden", "https://cssgridgarden.com/")] },
      { t: "Josh Comeau: An Interactive Guide to CSS Grid, then web.dev Learn CSS: Grid.", links: [comeau("An Interactive Guide to CSS Grid", "css/interactive-guide-to-grid"), css("Grid", "grid")] },
    ],
  },
  "M11:Fri": {
    learn: ["media queries and mobile-first breakpoints", "container queries", "logical properties", "transitions and keyframe animations", "animating only transform and opacity"],
    steps: [
      { t: "MDN Using media queries.", links: [mdn("Using media queries", "Web/CSS/Guides/Media_queries/Using")] },
      { t: "web.dev Learn CSS: Container queries, Logical Properties, Transitions, Animations.", links: [css("Container queries", "container-queries"), css("Logical Properties", "logical-properties"), css("Transitions", "transitions"), css("Animations", "animations")] },
      { t: "Build a card grid that goes 1 → 2 → 3 columns with media queries, then make each card switch its own layout with a container query." },
    ],
  },
  "M11:Sat": {
    learn: ["translating a design into layout", "responsive testing", "checking performance of animations"],
    steps: [
      { t: "Pick 2 real landing pages you like. Clone each pixel-close with only HTML and CSS: flex for components, grid for page layout, fully responsive from 320 px to 1440 px. Test in DevTools device mode." },
      { t: "Record a Performance trace while hovering animated elements; make sure only Composite runs (no Layout or Paint) by animating transform and opacity." },
    ],
  },

  // ---------- M12 JavaScript I ----------
  "M12:Mon": {
    learn: ["let, const and types", "type conversions and == vs ===", "operators, ?? and ?.", "loops and functions", "function expressions and arrows", "objects, references and copying", "methods and this", "garbage collection basics"],
    steps: [
      { t: "javascript.info Part 1, section 2 JavaScript Fundamentals: every article from Hello, world! to JavaScript specials. Do the tasks at the end of each article.", links: [ji("2 JavaScript Fundamentals", "first-steps"), ji("Type Conversions", "type-conversions"), ji("Comparisons", "comparison"), ji("Nullish coalescing", "nullish-coalescing-operator"), ji("Arrow functions, the basics", "arrow-functions-basics")] },
      { t: "javascript.info section 4 Objects: the basics: Objects, Object references and copying, Garbage collection, Object methods \"this\", Constructor \"new\", Optional chaining.", links: [ji("4 Objects: the basics", "object-basics"), ji("Object references and copying", "object-copy"), ji("Object methods, \"this\"", "object-methods")] },
      { t: "Skim section 5 Data types (Arrays, Array methods, Map and Set, Destructuring, JSON); you'll use them all week.", links: [ji("5 Data types", "data-types"), ji("Array methods", "array-methods"), ji("Destructuring assignment", "destructuring-assignment")] },
    ],
  },
  "M12:Wed": {
    learn: ["what scope is", "lexical scope and the scope chain", "compilation vs execution in JS", "shadowing", "the global scope"],
    steps: [
      { t: "You Don't Know JS Yet (2nd ed.), Scope & Closures ch 1 What's the Scope?, 2 Illustrating Lexical Scope, 3 The Scope Chain, 4 Around the Global Scope.", links: [yd("scope-closures", 1, "What's the Scope?"), yd("scope-closures", 2, "Illustrating Lexical Scope"), yd("scope-closures", 3, "The Scope Chain"), yd("scope-closures", 4, "Around the Global Scope")] },
      { t: "For three short snippets of your own with nested functions, draw the scope \"bubbles\" (the book's colored marbles) and label which scope each variable reference resolves to." },
    ],
  },
  "M12:Fri": {
    learn: ["hoisting and the TDZ", "block scope", "closures and what they capture", "the module pattern", "setTimeout and scheduling", "call, apply and bind", "decorators"],
    steps: [
      { t: "Scope & Closures ch 5 The (Not So) Secret Lifecycle of Variables, 6 Limiting Scope Exposure, 7 Using Closures.", links: [yd("scope-closures", 5, "Lifecycle of Variables"), yd("scope-closures", 6, "Limiting Scope Exposure"), yd("scope-closures", 7, "Using Closures")] },
      { t: "javascript.info section 6 Advanced working with functions: Recursion, Rest and spread, Variable scope and closure, The old \"var\", Function object and NFE, Scheduling: setTimeout and setInterval, Decorators and forwarding (call/apply), Function binding, Arrow functions revisited.", links: [ji("6 Advanced functions", "advanced-functions"), ji("Closure", "closure"), ji("Decorators and forwarding", "call-apply-decorators"), ji("Function binding", "bind")] },
    ],
  },
  "M12:Sat": {
    learn: ["closures in practice", "higher-order functions", "deep vs shallow equality and copying", "testing with node:test"],
    steps: [
      { t: "Node.js test runner docs: describe/it, assert, running with node --test.", links: [L("Node.js: Test runner (node:test)", "https://nodejs.org/api/test.html")] },
      { t: "Implement from scratch, each with tests: debounce(fn, ms), throttle(fn, ms) (use mock timers from node:test), once(fn), memoize(fn) (with a Map key strategy), curry(fn), deepClone(value) (objects, arrays, Dates, cycles) and deepEqual(a, b)." },
    ],
  },

  // ---------- M13 JavaScript II + the runtime ----------
  "M13:Mon": {
    learn: ["[[Prototype]] and the prototype chain", "F.prototype and constructors", "native prototypes", "class syntax as sugar", "extends and super", "static and private (#) members", "instanceof"],
    steps: [
      { t: "javascript.info section 8 Prototypes, inheritance: Prototypal inheritance, F.prototype, Native prototypes, Prototype methods.", links: [ji("Prototypal inheritance", "prototype-inheritance"), ji("F.prototype", "function-prototype"), ji("Native prototypes", "native-prototypes")] },
      { t: "javascript.info section 9 Classes: Class basic syntax, Class inheritance, Static properties and methods, Private and protected, Extending built-in classes, instanceof, Mixins.", links: [ji("Class basic syntax", "class"), ji("Class inheritance", "class-inheritance"), ji("Private and protected", "private-protected-properties-methods"), ji("instanceof", "instanceof")] },
      { t: "Draw the prototype chain of new Dog() where class Dog extends Animal: dog → Dog.prototype → Animal.prototype → Object.prototype → null, plus Dog.__proto__ === Animal. Verify each arrow in the console with Object.getPrototypeOf." },
      { t: "YDKJSY Objects & Classes ch 3 Classy Objects and ch 4 This Works.", links: [yd("objects-classes", 3, "Classy Objects"), yd("objects-classes", 4, "This Works")] },
    ],
  },
  "M13:Wed": {
    learn: ["the call stack", "Web APIs and task queues", "microtasks vs macrotasks", "rendering steps in the loop", "requestAnimationFrame"],
    steps: [
      { t: "Watch Philip Roberts: What the heck is the event loop anyway? (JSConf EU), then Jake Archibald: In The Loop (JSConf.Asia).", links: [yt("Philip Roberts: What the heck is the event loop anyway?", "Philip Roberts What the heck is the event loop anyway JSConf EU"), yt("Jake Archibald: In The Loop", "Jake Archibald In The Loop JSConf.Asia")] },
      { t: "javascript.info Event loop: microtasks and macrotasks.", links: [ji("Event loop: microtasks and macrotasks", "event-loop")] },
      { t: "Write 10 snippets mixing console.log, setTimeout(0), Promise.resolve().then, queueMicrotask and async/await. Predict each output order on paper, then run them and explain every miss." },
    ],
  },
  "M13:Fri": {
    learn: ["callbacks → promises", "chaining and error propagation", "Promise.all / allSettled / race / any", "async/await", "generators and iteration", "ES modules: import/export, dynamic import", "V8: Ignition, TurboFan, hidden classes"],
    steps: [
      { t: "javascript.info section 11 Promises, async/await: all 8 articles (Introduction: callbacks through Async/await).", links: [ji("11 Promises, async/await", "async"), ji("Promise API", "promise-api"), ji("Microtasks", "microtask-queue"), ji("Async/await", "async-await")] },
      { t: "javascript.info section 12 Generators (Generators; Async iteration) and section 13 Modules (Introduction, Export and Import, Dynamic imports).", links: [ji("Generators", "generators"), ji("13 Modules", "modules"), ji("Export and Import", "import-export")] },
      { t: "Read one V8 blog post: Launching Ignition and TurboFan, or Fast properties in V8.", links: [L("V8: Launching Ignition and TurboFan", "https://v8.dev/blog/launching-ignition-and-turbofan"), L("V8: Fast properties", "https://v8.dev/blog/fast-properties")] },
    ],
  },
  "M13:Sat": {
    learn: ["how bind, new and instanceof work underneath", "the Promise/A+ algorithm", "thenables and microtask scheduling"],
    steps: [
      { t: "Implement myBind(fn, thisArg, ...args), myNew(Ctor, ...args) (create from prototype, call, return object rule), and myInstanceOf(obj, Ctor) (walk the chain). Test against the built-ins." },
      { t: "Implement MyPromise with then/catch/finally, chaining, adopting returned thenables, and MyPromise.all. Schedule callbacks with queueMicrotask. Read the Promises/A+ spec's \"The then Method\" section while you do.", links: [L("Promises/A+ spec", "https://promisesaplus.com/")] },
    ],
  },

  // ---------- M14 DOM, Web APIs and TypeScript ----------
  "M14:Mon": {
    learn: ["the DOM tree and node types", "navigation and searching (querySelector)", "attributes vs properties", "creating and inserting nodes", "classes and styles", "sizes, scrolling and coordinates"],
    steps: [
      { t: "javascript.info Part 2, Document: all 11 articles, from Browser environment, specs to Coordinates.", links: [ji("Document", "document"), ji("Searching: querySelector", "searching-elements-dom"), ji("Attributes and properties", "dom-attributes-and-properties"), ji("Modifying the document", "modifying-document"), ji("Styles and classes", "styles-and-classes")] },
      { t: "In DevTools on any page, use only the console to: count all links, highlight every h2, and insert a banner at the top of <body>." },
    ],
  },
  "M14:Wed": {
    learn: ["addEventListener and handlers", "bubbling and capturing", "event delegation", "default actions and preventDefault", "custom events", "form events: input, change, submit"],
    steps: [
      { t: "javascript.info Part 2, Introduction to Events: Introduction to browser events, Bubbling and capturing, Event delegation, Browser default actions, Dispatching custom events.", links: [ji("Introduction to Events", "events"), ji("Bubbling and capturing", "bubbling-and-capturing"), ji("Event delegation", "event-delegation"), ji("Browser default actions", "default-browser-action")] },
      { t: "javascript.info Forms, controls: Form properties, Focusing, Events: change/input, Forms: submit.", links: [ji("Forms, controls", "forms-controls")] },
      { t: "Build three nested divs that log \"capture: outer/middle/inner\" and \"bubble: inner/middle/outer\" on click; then call stopPropagation in the middle one and record what changes." },
    ],
  },
  "M14:Fri": {
    learn: ["static types and why", "primitive types, arrays, unions, literal types", "interfaces vs type aliases", "narrowing (typeof, in, discriminated unions)", "generics", "strict mode"],
    steps: [
      { t: "TypeScript Handbook: The Basics, Everyday Types, Narrowing, More on Functions, Object Types, then Type Manipulation → Generics.", links: [tsh("The Basics", "basic-types"), tsh("Everyday Types", "everyday-types"), tsh("Narrowing", "narrowing"), tsh("Object Types", "objects"), tsh("Generics", "generics")] },
      { t: "Type five of your Week 12 functions (memoize, curry, debounce, deepClone, deepEqual) with generics; run tsc --strict until it's clean without any `any`." },
    ],
  },
  "M14:Sat": {
    learn: ["state in plain JS", "event delegation for dynamic lists", "localStorage", "migrating JS to strict TypeScript", "CI with GitHub Actions"],
    steps: [
      { t: "Build a vanilla JS todo app: add, edit (double-click), delete, filter (all/active/done) and persist to localStorage, using one delegated listener on the list." },
      { t: "Convert it to TypeScript with strict: true (a Todo type, typed DOM queries with null checks, no any)." },
      { t: "GitHub Actions: read the Quickstart and Building and testing Node.js, then add a workflow to your foundations repo that runs ESLint, tsc --noEmit and node --test on every push.", links: [L("GitHub Actions: Quickstart", "https://docs.github.com/en/actions/get-started/quickstart"), L("GitHub Actions: Building and testing Node.js", "https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs")] },
    ],
  },
};
