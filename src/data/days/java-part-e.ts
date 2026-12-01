import "server-only";
// Java Part E, day by day: advanced data structures, graphs, greedy, dynamic programming, strings,
// concurrency, and interview practice.
import type { DayPlans } from "./types";
import { L, algs, api, dj, jdk, solveSteps, yt } from "./links";

const PRINCETON_2 = L("Algorithms, Part II lectures (Coursera, free to audit)", "https://www.coursera.org/learn/algorithms-part2");
const PRINCETON_1 = L("Algorithms, Part I lectures (Coursera, free to audit)", "https://www.coursera.org/learn/algorithms-part1");
const visu = (label: string, slug: string) => L(`VisuAlgo: ${label}`, `https://visualgo.net/en/${slug}`);
const cpa = (label: string, path: string) => L(`CP-Algorithms: ${label}`, `https://cp-algorithms.com/${path}.html`);
const striver = (n: number, title: string) => yt(`Striver DP ${n}: ${title}`, `take U forward DP ${n} ${title}`);
const STRIVER_DP = L("Striver's DP series (takeuforward)", "https://takeuforward.org/dynamic-programming/striver-dp-series-dynamic-programming-problems");
const RULES = "Practice rules: plan on paper first, code it, test edge cases, and state time and space. After 30-40 minutes stuck, read one hint from the hint ladder, then try again. Log the pattern and any mistake in your patterns note.";
const JCIP = "https://jcip.net/";

export const DAYS_JAVA_E: DayPlans = {
  // ---------- J24 Tries, segment trees and Fenwick trees ----------
  "J24:Tue": {
    learn: ["trie nodes: children + end-of-word", "insert / search / startsWith in O(length)", "array vs map children", "segment tree: build, query, point update", "when prefix sums are enough"],
    steps: [
      { t: "Sedgewick 5.2 Tries: R-way tries (TrieST) and ternary search tries; read the get, put and keysWithPrefix code.", links: [algs("5.2", "Tries", "52trie")] },
      { t: "Draw a trie by hand for: car, cart, care, cat, dog, do. Mark end-of-word nodes and count the nodes." },
      { t: "CP-Algorithms Segment Tree: read up to and including \"Sum queries\" with point updates (the simplest form).", links: [cpa("Segment Tree", "data_structures/segment_tree"), visu("Segment Tree", "segmenttree")] },
    ],
  },
  "J24:Thu": {
    learn: ["autocomplete with DFS from a prefix node", "recursive segment tree", "Fenwick tree with i & -i"],
    steps: [
      { t: "CP-Algorithms Fenwick Tree: the one-based implementation (sum and add using i & -i).", links: [cpa("Fenwick Tree", "data_structures/fenwick"), visu("Fenwick Tree", "fenwicktree")] },
      { t: "Build Trie (insert, search, startsWith, delete that prunes empty nodes, autocomplete(prefix) returning words in sorted order), SegmentTree (range sum, point update) and FenwickTree. Test both trees against a brute-force array on 10,000 random operations." },
    ],
  },
  "J24:Sun": {
    learn: ["trie design problems", "wildcard search with DFS", "trie + backtracking on a grid", "binary trie for XOR"],
    steps: [{ t: RULES }, ...solveSteps("J24")],
  },

  // ---------- J25 Graphs I ----------
  "J25:Tue": {
    learn: ["vertices, edges, directed, weighted, degree, path, cycle, components", "adjacency list vs matrix vs edge list", "implicit graphs (grids)", "BFS with a queue and levels", "DFS recursive and iterative", "mark visited when enqueuing"],
    steps: [
      { t: "Sedgewick 4.1 Undirected Graphs: Graph API, DepthFirstSearch, BreadthFirstPaths, connected components (CC).", links: [algs("4.1", "Undirected Graphs", "41graph")] },
      { t: "Princeton Algorithms II, Undirected Graphs lecture (Week 1).", links: [PRINCETON_2] },
      { t: "Draw a 7-node graph and trace BFS and DFS from node 0 by hand: write the queue/stack contents after each step and the order nodes are visited. Check with VisuAlgo.", links: [visu("Graph Traversal (DFS/BFS)", "dfsbfs")] },
    ],
  },
  "J25:Thu": {
    learn: ["Graph class with adjacency lists", "BFS distances and parent pointers", "path reconstruction", "iterative DFS with a Deque"],
    steps: [
      { t: "Build Graph (directed or undirected, adjacency List<List<Integer>>), bfs(source) returning dist[] and parent[], pathTo(target), recursive and iterative dfs, and countComponents(). Test on a disconnected graph and a grid converted to a graph." },
    ],
  },
  "J25:Sun": {
    learn: ["flood fill on grids", "counting islands", "cloning with a visited map", "multi-source BFS", "reverse search from the borders", "two-colouring"],
    steps: [{ t: RULES }, ...solveSteps("J25")],
  },

  // ---------- J26 Graphs II ----------
  "J26:Tue": {
    learn: ["directed graphs and DAGs", "cycle detection with three colours", "topological sort by reversed postorder", "Kahn's algorithm with in-degrees"],
    steps: [
      { t: "Sedgewick 4.2 Directed Graphs: Digraph, DirectedCycle, DepthFirstOrder, Topological.", links: [algs("4.2", "Directed Graphs", "42digraph")] },
      { t: "Princeton Algorithms II, Directed Graphs lecture.", links: [PRINCETON_2] },
      { t: "By hand: topologically sort a 6-course prerequisite graph both ways (DFS postorder reversed, and Kahn's queue), and show the cycle check failing after you add one back edge." },
    ],
  },
  "J26:Thu": {
    learn: ["union-find: find, union", "path compression", "union by size/rank", "near-constant amortized time"],
    steps: [
      { t: "Sedgewick 1.5 Union-Find (quick-find, quick-union, weighted quick-union with path compression) and the Princeton Union-Find lecture.", links: [algs("1.5", "Union-Find", "15uf"), PRINCETON_1, visu("Union-Find DS", "ufds")] },
      { t: "Build topoSortDfs, topoSortKahn, hasCycleDirected, and UnionFind (find with path compression, union by size, connected, count). Test topo sort by checking every edge u→v has u before v." },
    ],
  },
  "J26:Sun": {
    learn: ["topo sort for prerequisites", "union-find for components and redundant edges", "tree = connected with n-1 edges", "graph from string ordering"],
    steps: [{ t: RULES }, ...solveSteps("J26")],
  },

  // ---------- J27 Graphs III ----------
  "J27:Tue": {
    learn: ["edge relaxation", "Dijkstra with a priority queue", "why negative edges break Dijkstra", "Bellman-Ford and negative cycles", "shortest paths in DAGs"],
    steps: [
      { t: "Sedgewick 4.4 Shortest Paths: edge relaxation, DijkstraSP, AcyclicSP, BellmanFordSP.", links: [algs("4.4", "Shortest Paths", "44sp")] },
      { t: "Abdul Bari's Dijkstra and Bellman-Ford videos.", links: [yt("Abdul Bari: Dijkstra Algorithm", "Abdul Bari Dijkstra algorithm single source shortest path greedy"), yt("Abdul Bari: Bellman Ford", "Abdul Bari Bellman Ford algorithm single source shortest path dynamic programming")] },
      { t: "Trace Dijkstra by hand on a 6-node weighted graph: the distance table and the priority queue after each extraction. Check it in VisuAlgo SSSP.", links: [visu("Single-Source Shortest Paths", "sssp")] },
    ],
  },
  "J27:Thu": {
    learn: ["Floyd-Warshall", "minimum spanning trees: cut property", "Kruskal (sort + union-find)", "Prim (priority queue)"],
    steps: [
      { t: "Sedgewick 4.3 Minimum Spanning Trees (cut property, KruskalMST, LazyPrimMST) and the Princeton MST and Shortest Paths lectures.", links: [algs("4.3", "Minimum Spanning Trees", "43mst"), PRINCETON_2, visu("Minimum Spanning Tree", "mst")] },
      { t: "CP-Algorithms Floyd-Warshall (the three nested loops and why k is outermost).", links: [cpa("Floyd-Warshall", "graph/all-pair-shortest-path-floyd-warshall")] },
      { t: "Build Dijkstra (PriorityQueue<int[]> with lazy deletion, path reconstruction), Bellman-Ford (returns null on a negative cycle), Floyd-Warshall, Kruskal and Prim. Test Kruskal and Prim give the same total weight on random graphs." },
    ],
  },
  "J27:Sun": {
    learn: ["Dijkstra on grids", "Bellman-Ford with a hop limit", "all-pairs with Floyd-Warshall", "MST on points", "binary search or Dijkstra on max-edge paths"],
    steps: [{ t: RULES }, ...solveSteps("J27")],
  },

  // ---------- J28 Greedy ----------
  "J28:Tue": {
    learn: ["greedy-choice property", "optimal substructure", "exchange argument", "greedy stays ahead", "activity selection proof", "when greedy fails (0/1 knapsack, odd coin systems)"],
    steps: [
      { t: "Tim Roughgarden's Stanford lectures on greedy algorithms: the introduction, the scheduling application and its exchange-argument correctness proof (free on YouTube, from Algorithms Illuminated Part 3).", links: [yt("Roughgarden: Introduction to greedy algorithms", "Tim Roughgarden introduction to greedy algorithms scheduling"), L("Algorithms Illuminated", "https://www.algorithmsilluminated.org/")] },
      { t: "Write the activity selection proof in your own words: sort by finish time, take the earliest-finishing compatible activity, and show by exchange that some optimal solution starts with it." },
      { t: "Find a coin system where greedy change fails (coins 1, 3, 4 and amount 6) and explain why in one paragraph." },
    ],
  },
  "J28:Thu": {
    learn: ["sorting then scanning", "fractional knapsack by value/weight", "Huffman trees with a priority queue", "prefix-free codes"],
    steps: [
      { t: "Roughgarden's Huffman codes lectures.", links: [yt("Roughgarden: Huffman codes", "Tim Roughgarden Huffman codes introduction and motivation")] },
      { t: "Build activitySelection, fractionalKnapsack, and Huffman (build the tree from character counts with a PriorityQueue, encode a string to bits, decode it back). Test that decode(encode(s)) == s and print the compression ratio." },
    ],
  },
  "J28:Sun": {
    learn: ["greedy on intervals", "reachability greedy", "circular tour reasoning", "grouping with a TreeMap"],
    steps: [{ t: RULES + " For each, write one sentence on why greedy is correct." }, ...solveSteps("J28")],
  },

  // ---------- J29 DP I ----------
  "J29:Tue": {
    learn: ["overlapping subproblems + optimal substructure", "the 5-step method: state, recurrence, base cases, order, answer", "memoization vs tabulation", "space optimisation"],
    steps: [
      { t: "Striver's DP series, lectures 1-5: DP 1 Introduction (Fibonacci three ways), DP 2 Climbing Stairs, DP 3 Frog Jump, DP 4 Frog Jump with K distances, DP 5 Maximum sum of non-adjacent elements.", links: [STRIVER_DP, striver(1, "Introduction to Dynamic Programming"), striver(2, "Climbing Stairs"), striver(3, "Frog Jump"), striver(5, "Maximum sum of non adjacent elements")] },
      { t: "Write the 5-step method in your patterns note, with Fibonacci as the worked example: dp[i] means…, recurrence, base cases, loop direction, where the answer is." },
    ],
  },
  "J29:Thu": {
    learn: ["recursion → memo → table → O(1) space", "measuring the speed-up"],
    steps: [
      { t: "For Fibonacci, Climbing Stairs and Coin Change (min coins), write all four versions: plain recursion, memoized (HashMap or int[] filled with -1), tabulated, space-optimised. Time each on n = 40 (Fibonacci) and amount = 10,000 (coin change; skip plain recursion)." },
      { t: "Striver DP 6 House Robber 2 (the circular version) to prepare for the problem session.", links: [striver(6, "House Robber 2")] },
    ],
  },
  "J29:Sun": {
    learn: ["take/skip DP", "circular arrays as two linear runs", "counting decodings", "unbounded coin DP", "LIS in O(n²) and O(n log n)"],
    steps: [
      { t: RULES + " Write the state definition in words before every solution." },
      ...solveSteps("J29"),
      { t: "After Longest Increasing Subsequence, watch Striver DP 41 and DP 43 (LIS, and LIS with binary search).", links: [striver(41, "Longest Increasing Subsequence"), striver(43, "Longest Increasing Subsequence Binary Search")] },
    ],
  },

  // ---------- J30 DP II ----------
  "J30:Tue": {
    learn: ["grid DP", "two-sequence DP tables", "LCS and reconstruction", "edit distance operations"],
    steps: [
      { t: "Striver DP 8 Grid Unique Paths, DP 10 Minimum Path Sum, DP 25 Longest Common Subsequence, DP 26 Print LCS, DP 33 Edit Distance.", links: [striver(8, "Grid Unique Paths"), striver(10, "Minimum Path Sum in Grid"), striver(25, "Longest Common Subsequence"), striver(33, "Edit Distance")] },
      { t: "Fill the LCS table for \"ABCBDAB\" and \"BDCABA\" by hand and trace the answer back. Fill the edit-distance table for \"horse\" → \"ros\"." },
    ],
  },
  "J30:Thu": {
    learn: ["0/1 knapsack 2D → 1D (iterate capacity downwards)", "unbounded knapsack (iterate upwards)", "subset sum as boolean knapsack"],
    steps: [
      { t: "Striver DP 14 Subset Sum Equal to Target, DP 19 0/1 Knapsack, DP 23 Unbounded Knapsack.", links: [striver(14, "Subset sum equal to target"), striver(19, "0 1 Knapsack"), striver(23, "Unbounded Knapsack")] },
      { t: "Implement LCS with reconstruction, edit distance, 0/1 knapsack (2D, then 1D), and unbounded knapsack. Fill a small table by hand for each and assert your code produces the same table." },
    ],
  },
  "J30:Sun": {
    learn: ["grid paths", "string alignment", "knapsack variants: partition, target sum, counting coin combinations"],
    steps: [{ t: RULES }, ...solveSteps("J30")],
  },

  // ---------- J31 DP III ----------
  "J31:Tue": {
    learn: ["interval DP over dp[i][j]", "trying every split point k", "DP on trees returning pairs", "matrix chain multiplication"],
    steps: [
      { t: "Striver DP 48 Matrix Chain Multiplication, DP 49 MCM bottom-up, DP 51 Burst Balloons, DP 53 Palindrome Partitioning II.", links: [striver(48, "Matrix Chain Multiplication"), striver(51, "Burst Balloons"), striver(53, "Palindrome Partitioning II")] },
      { t: "Tree DP: watch NeetCode's House Robber III video and write the (rob, skip) pair-return template in your patterns note.", links: [yt("NeetCode: House Robber III", "NeetCode House Robber III")] },
    ],
  },
  "J31:Thu": {
    learn: ["state-machine DP (holding / not holding / cooldown)", "bitmask DP: dp[mask][i]", "travelling salesman for n ≤ 15", "word break with reconstruction"],
    steps: [
      { t: "Striver DP 35-40: the stock series (Buy and Sell Stock I-IV, with cooldown, with transaction fee). Draw the state machine for the cooldown version.", links: [striver(35, "Best Time to Buy and Sell Stock"), striver(39, "Buy and Sell Stocks With Cooldown")] },
      { t: "Bitmask DP: read CP-Algorithms on enumerating submasks, then implement TSP with dp[mask][last] for n ≤ 15.", links: [cpa("Submask enumeration", "algebra/all-submasks")] },
      { t: "Implement matrix chain multiplication, the stock state machine, TSP, and word break that returns one valid segmentation." },
    ],
  },
  "J31:Sun": {
    learn: ["palindromic expansions", "word break", "state machines", "tree DP", "interval DP", "regex DP"],
    steps: [{ t: RULES + " Classify each into a DP family (1D, grid, two-sequence, knapsack, interval, tree, state machine, bitmask)." }, ...solveSteps("J31")],
  },

  // ---------- J32 Intervals, sweep line and math ----------
  "J32:Tue": {
    learn: ["sort by start, then merge", "insert an interval", "meeting rooms with a min-heap of end times", "sweep line with +1/-1 events"],
    steps: [
      { t: "NeetCode roadmap, Intervals: watch Merge Intervals and Meeting Rooms II.", links: [yt("NeetCode: Merge Intervals", "NeetCode Merge Intervals"), yt("NeetCode: Meeting Rooms II", "NeetCode Meeting Rooms II")] },
      { t: "Implement merge(int[][]) and maxOverlap(int[][]) with a sweep line (events sorted by time, end before start at ties). Test that both agree with brute force on random intervals." },
      ...solveSteps("J32", ["merge-intervals", "insert-interval"]),
    ],
  },
  "J32:Thu": {
    learn: ["Euclid's GCD and LCM", "Sieve of Eratosthenes", "modular arithmetic", "binary exponentiation", "nCr mod p with Fermat inverses", "Fisher-Yates and reservoir sampling"],
    steps: [
      { t: "CP-Algorithms: Euclidean algorithm, Sieve of Eratosthenes, Binary Exponentiation, Modular Inverse.", links: [cpa("Euclidean algorithm", "algebra/euclid-algorithm"), cpa("Sieve of Eratosthenes", "algebra/sieve-of-eratosthenes"), cpa("Binary Exponentiation", "algebra/binary-exp"), cpa("Modular Inverse", "algebra/module-inverse")] },
      { t: "Build gcd, lcm, sieve(n), modPow(a, b, m), nCr(n, r, p) with factorial tables, shuffle (Fisher-Yates) and reservoirSample(Iterator, k). Test that shuffle produces each of the 6 orderings of 3 items about equally often over 60,000 runs." },
    ],
  },
  "J32:Sun": {
    learn: ["interval greedy", "sieve", "fast power with negatives", "cycle detection in number sequences"],
    steps: [{ t: RULES }, ...solveSteps("J32", ["meeting-rooms-ii", "minimum-number-of-arrows-to-burst-balloons", "count-primes", "powx-n", "happy-number"])],
  },

  // ---------- J33 String algorithms and system-style structures ----------
  "J33:Tue": {
    learn: ["naive matching is O(n·m)", "KMP prefix function (LPS)", "Rabin-Karp rolling hash", "Z-function idea"],
    steps: [
      { t: "Sedgewick 5.3 Substring Search: brute force, KMP (as a DFA), Boyer-Moore, Rabin-Karp.", links: [algs("5.3", "Substring Search", "53substring")] },
      { t: "Abdul Bari's KMP video, then CP-Algorithms Prefix function and String Hashing.", links: [yt("Abdul Bari: KMP", "Abdul Bari KMP string matching algorithm"), cpa("Prefix function (KMP)", "string/prefix-function"), cpa("String Hashing", "string/string-hashing")] },
      { t: "Compute the LPS array for \"AABAACAABAA\" and \"ABABCABAB\" by hand, then check with code." },
    ],
  },
  "J33:Thu": {
    learn: ["LRU with a hash map + doubly linked list", "consistent hashing with virtual nodes", "Bloom filters: k hashes, false positives, no deletes"],
    steps: [
      { t: "Build LRUCache<K, V> from scratch (HashMap<K, Node> + your own doubly linked list, O(1) get/put). Then compare with a 5-line LinkedHashMap version using removeEldestEntry.", links: [api("LinkedHashMap", "java/util/LinkedHashMap")] },
      { t: "Build a consistent hashing ring with TreeMap<Integer, String>, 100 virtual nodes per server and ceilingKey for lookup. Add a 4th server and measure what fraction of 10,000 keys moved (≈ 1/4).", links: [L("Consistent hashing (Tom White)", "https://tom-e-white.com/2007/11/consistent-hashing.html")] },
      { t: "Build a Bloom filter over a BitSet with k hash functions; insert 10,000 strings and measure the false-positive rate against the formula.", links: [api("BitSet", "java/util/BitSet")] },
    ],
  },
  "J33:Sun": {
    learn: ["substring search", "rolling hash for repeated matches", "LRU and LFU designs", "binary search over timestamps", "expand around centre"],
    steps: [{ t: RULES }, ...solveSteps("J33")],
  },

  // ---------- J34 Concurrency in Java ----------
  "J34:Tue": {
    learn: ["threads, Runnable, join, interrupt", "race conditions and atomicity", "synchronized and intrinsic locks", "visibility and happens-before", "volatile", "immutability and safe publication"],
    steps: [
      { t: "Java Concurrency in Practice ch 1 Introduction, ch 2 Thread Safety, ch 3 Sharing Objects.", links: [L("Java Concurrency in Practice (book site)", JCIP)] },
      { t: "Jenkov's tutorials as a free companion: Race Conditions and Critical Sections, Java Memory Model, synchronized, volatile.", links: [L("Jenkov: Java Concurrency tutorial", "https://jenkov.com/tutorials/java-concurrency/index.html")] },
      { t: "Write a counter incremented 1,000,000 times by 4 threads with no lock and print the (wrong) total; then a stop flag that a loop never sees without volatile." },
    ],
  },
  "J34:Thu": {
    learn: ["ExecutorService and thread pools", "Future and CompletableFuture", "ReentrantLock, ReadWriteLock", "CountDownLatch, Semaphore", "AtomicInteger and CAS", "ConcurrentHashMap and BlockingQueue", "deadlock and lock ordering", "virtual threads"],
    steps: [
      { t: "JCiP ch 4 Composing Objects and ch 5 Building Blocks (concurrent collections, BlockingQueue, synchronizers).", links: [L("Java Concurrency in Practice (book site)", JCIP)] },
      { t: "dev.java Virtual Threads (why they exist, creating them, pinning).", links: [dj("Virtual Threads", "api/virtual-threads")] },
      { t: "Build: a thread-safe counter three ways (synchronized, AtomicInteger, ReentrantLock); a producer-consumer with ArrayBlockingQueue; your own BoundedBlockingQueue with wait/notifyAll in a while loop; and a two-lock deadlock that you diagnose with jstack and then fix with a global lock order.", links: [api("ArrayBlockingQueue", "java/util/concurrent/ArrayBlockingQueue"), jdk("ConcurrentHashMap.java", "java/util/concurrent/ConcurrentHashMap.java")] },
    ],
  },
  "J34:Sun": {
    learn: ["ordering threads with latches or semaphores", "alternation", "barrier-style coordination", "avoiding deadlock in dining philosophers"],
    steps: [
      { t: RULES },
      ...solveSteps("J34"),
      { t: "Benchmark: submit 10,000 tasks that each sleep 100 ms to Executors.newFixedThreadPool(200) and to Executors.newVirtualThreadPerTaskExecutor(). Record wall time for each and explain the difference.", links: [api("Executors", "java/util/concurrent/Executors")] },
    ],
  },

  // ---------- J35 Mixed practice and mock interviews ----------
  "J35:Tue": {
    learn: ["recognising the pattern without a topic label", "the interview loop: clarify, examples, brute force, optimise, code, test, complexity"],
    steps: [
      { t: "Pick 2 random mediums you haven't solved from the NeetCode 150 list (use its shuffle) and solve each in 45 minutes, talking out loud. Write the pattern you recognised and how long recognition took.", links: [L("NeetCode 150", "https://neetcode.io/practice")] },
      { t: "Read the Tech Interview Handbook coding interview cheatsheet (the before / during / after checklist).", links: [L("Tech Interview Handbook: coding interview cheatsheet", "https://www.techinterviewhandbook.org/coding-interview-cheatsheet/")] },
    ],
  },
  "J35:Thu": {
    learn: ["one note that maps signals → pattern → template"],
    steps: [
      { t: "Finish your patterns note: for every pattern from weeks 11-34 (two pointers, sliding window, prefix sum, hashing, monotonic stack, binary search on answer, tree DFS/BFS, backtracking, heap top-k, graph BFS/DFS, topo sort, union-find, Dijkstra, greedy, each DP family, intervals), write the trigger signals, the template, and 2 example problems you solved." },
      { t: "1 timed medium from the NeetCode 150 you haven't solved.", links: [L("NeetCode 150", "https://neetcode.io/practice")] },
    ],
  },
  "J35:Sun": {
    learn: ["performing under observation", "mistake logging"],
    steps: [
      { t: "Two mock interviews (45 minutes each, one medium per interview) with a friend, Aced (formerly Pramp/Exponent), or interviewing.io's free peer practice. Use a plain editor with no autocomplete.", links: [L("Aced (formerly Exponent/Pramp) peer mocks", "https://www.aced.io/practice"), L("interviewing.io", "https://interviewing.io/")] },
      { t: "Two more mediums on your own. For every mistake in this session, log: what went wrong, the category (understanding, pattern, edge case, bug, time), and the fix." },
    ],
  },

  // ---------- J36 Review and gap filling ----------
  "J36:Tue": {
    learn: ["recall from a blank file"],
    steps: [
      { t: "From a blank file with no notes, time yourself implementing: a hash map with chaining, a min-heap, BST delete, a trie, union-find, Dijkstra, an LRU cache. Mark any that took over 20 minutes or needed a peek." },
    ],
  },
  "J36:Thu": {
    learn: ["targeted re-study"],
    steps: [
      { t: "Pick your two weakest patterns from your mistakes note. Re-read your notes and the matching Sedgewick or NeetCode material for each, then solve 3 new problems per pattern from the NeetCode 150 list.", links: [L("NeetCode 150", "https://neetcode.io/practice")] },
    ],
  },
  "J36:Sun": {
    learn: ["spaced re-solving", "summarising"],
    steps: [
      { t: "Re-solve 10 problems you marked \"Needed help\" (the Problems page lists them), without help. Re-mark any you still couldn't do." },
      { t: "Write a one-page summary of the whole track for your future self: each part's key idea, the 5 patterns you use most, and the 3 you'd revise first before an interview." },
      { t: "Optional for later: the Phase 2 harder problem sets on the Problems page.", links: [L("LeetCode problem set", "https://leetcode.com/problemset/")] },
    ],
  },
};
