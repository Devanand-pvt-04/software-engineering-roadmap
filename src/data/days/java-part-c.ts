import "server-only";
// Java Part C, day by day: core data structures and algorithms. Each week: learn it, build it yourself,
// then solve the week's problems. Problem steps come from the week's own list (solveSteps).
import type { DayPlans } from "./types";
import { L, algs, api, jdk, solveSteps, yt } from "./links";

const PRINCETON_1 = L("Algorithms, Part I lectures (Coursera, free to audit)", "https://www.coursera.org/learn/algorithms-part1");
const visu = (label: string, slug: string) => L(`VisuAlgo: ${label}`, `https://visualgo.net/en/${slug}`);
const cpa = (label: string, path: string) => L(`CP-Algorithms: ${label}`, `https://cp-algorithms.com/${path}.html`);
const RULES = "Practice rules: plan on paper first, code it, test edge cases, and state time and space. After 30-40 minutes stuck, read one hint from the hint ladder, then try again. Log the pattern and any mistake in your patterns note.";

export const DAYS_JAVA_C: DayPlans = {
  // ---------- J11 Arrays and dynamic arrays ----------
  "J11:Tue": {
    learn: ["contiguous memory and address = base + i × size", "O(1) access, O(n) insert in the middle", "capacity vs size", "growth factor and amortized O(1) append", "shrinking without thrashing"],
    steps: [
      { t: "Sedgewick 1.3, the Resizing array implementation of a stack (ResizingArrayStack): read why the array doubles when full and halves at one-quarter full.", links: [algs("1.3", "Bags, Queues, and Stacks", "13stacks")] },
      { t: "Read java.util.ArrayList in the JDK source: add(E), the private grow(int) and newLength in ArraysSupport. Write down the growth factor and where the old array is copied.", links: [jdk("ArrayList.java", "java/util/ArrayList.java"), jdk("ArraysSupport.java", "jdk/internal/util/ArraysSupport.java")] },
      { t: "On paper, add 17 items to an array starting at capacity 1 that doubles. Count the total copies, divide by 17, and explain amortized O(1) in your notes." },
      { t: "See it animated: VisuAlgo Array.", links: [visu("Array", "array")] },
    ],
  },
  "J11:Thu": {
    learn: ["implementing a generic container", "Iterator and Iterable", "fail-fast iteration", "testing a data structure"],
    steps: [
      { t: "Build MyArrayList<T> implements Iterable<T>: add, add(index), get, set, remove(index), size, isEmpty. Grow ×2 when full, shrink ×½ at a quarter full. Use (T[]) new Object[cap] and @SuppressWarnings(\"unchecked\").", links: [api("Iterable", "java/lang/Iterable")] },
      { t: "JUnit tests: empty list, add past capacity, remove from front/middle/end, index out of bounds throws, iterator visits in order, a list of 1,000,000 Integers." },
      { t: "Stretch: make the iterator throw ConcurrentModificationException if the list changes mid-iteration (keep a modCount, as ArrayList does)." },
    ],
  },
  "J11:Sun": {
    learn: ["one-pass scans", "Kadane's algorithm", "in-place two-pointer writes", "reversal trick", "Dutch national flag", "Boyer-Moore voting"],
    steps: [{ t: RULES }, ...solveSteps("J11")],
  },

  // ---------- J12 Strings, two pointers, sliding window ----------
  "J12:Tue": {
    learn: ["two pointers from opposite ends", "fast and slow pointers in the same direction", "fixed-size sliding window", "variable-size window: expand right, shrink left", "window state with counts", "the signals: sorted, pair, contiguous, longest/shortest"],
    steps: [
      { t: "NeetCode roadmap, Two Pointers topic: watch the videos for Valid Palindrome and Two Sum II (the two easiest), focusing on why each pointer moves.", links: [L("NeetCode roadmap", "https://neetcode.io/roadmap"), yt("NeetCode: Two Sum II", "NeetCode Two Sum II Input Array Is Sorted")] },
      { t: "NeetCode roadmap, Sliding Window topic: watch Best Time to Buy and Sell Stock (as a window) and Longest Substring Without Repeating Characters.", links: [yt("NeetCode: Longest Substring Without Repeating Characters", "NeetCode Longest Substring Without Repeating Characters")] },
      { t: "Write both templates in your own words in your patterns note: opposite-ends two pointers, and the variable window loop (for right…; while (invalid) shrink left; update answer)." },
    ],
  },
  "J12:Thu": {
    learn: ["char[] and StringBuilder", "int[26] / int[128] frequency arrays", "Character.isLetterOrDigit / toLowerCase"],
    steps: [
      { t: "Implement isPalindrome(String) (ignoring non-alphanumerics), reverseWords(String) (\"  the sky  is blue \" → \"blue is sky the\") and int[] freq(String) with tests." },
      ...solveSteps("J12", ["valid-palindrome", "two-sum-ii-input-array-is-sorted"]),
    ],
  },
  "J12:Sun": {
    learn: ["sort + two pointers", "move the shorter side", "window with a last-seen map", "shrinkable window for a minimum", "fixed window with matching counts"],
    steps: [{ t: RULES }, ...solveSteps("J12", ["3sum", "container-with-most-water", "longest-substring-without-repeating-characters", "minimum-size-subarray-sum", "permutation-in-string"])],
  },

  // ---------- J13 Hashing and hash maps ----------
  "J13:Tue": {
    learn: ["hash functions and uniformity", "hash → bucket index", "separate chaining vs linear probing", "load factor and resizing", "the equals/hashCode contract again"],
    steps: [
      { t: "Sedgewick 3.4 Hash Tables: hash functions, SeparateChainingHashST, LinearProbingHashST, and the resizing discussion.", links: [algs("3.4", "Hash Tables", "34hash")] },
      { t: "Or the Princeton Algorithms I Hash Tables lecture (Week 6).", links: [PRINCETON_1] },
      { t: "See both collision strategies animated in VisuAlgo Hash Table.", links: [visu("Hash Table", "hashtable")] },
    ],
  },
  "J13:Thu": {
    learn: ["building a hash map", "rehashing on resize", "power-of-two sizes and bit masking"],
    steps: [
      { t: "Build MyHashMap<K, V> with separate chaining: an array of Node<K,V> lists, put/get/remove/containsKey/size, index = (hash ^ (hash >>> 16)) & (capacity - 1), resize ×2 at load factor 0.75." },
      { t: "Tests: null-safe keys or a clear exception, overwriting a value, removing from the middle of a chain, 100,000 random keys against java.util.HashMap as the oracle, and a key class with a deliberately terrible hashCode (always 1) to see the slowdown." },
      { t: "Stretch: a second version with linear probing and tombstones for delete." },
    ],
  },
  "J13:Sun": {
    learn: ["HashMap internals: putVal, resize, treeifyBin", "complement lookup", "grouping by key", "counting", "prefix sum + hash map"],
    steps: [
      { t: "Read HashMap.putVal, resize and treeifyBin in the JDK source. Note when a bucket turns into a red-black tree (TREEIFY_THRESHOLD = 8, MIN_TREEIFY_CAPACITY = 64).", links: [jdk("HashMap.java", "java/util/HashMap.java")] },
      { t: RULES },
      ...solveSteps("J13"),
    ],
  },

  // ---------- J14 Prefix sums, matrices, bit manipulation ----------
  "J14:Tue": {
    learn: ["prefix sums and O(1) range queries", "difference arrays for range updates", "2D prefix sums", "&, |, ^, ~, <<, >>, >>>", "two's complement", "XOR tricks", "x & (x - 1) and x & -x"],
    steps: [
      { t: "CP-Algorithms Bit manipulation: read the sections on setting, clearing and checking bits, the power-of-two check and counting set bits.", links: [cpa("Bit manipulation", "algebra/bit-manipulation")] },
      { t: "On paper: write 13, -13 (two's complement, 8 bits), 13 & 6, 13 | 6, 13 ^ 6, 13 << 2, -13 >> 1 and -13 >>> 28. Check each in JShell with Integer.toBinaryString." },
      { t: "On paper: build the prefix array of [3, -1, 4, 1, 5], answer sum(1..3) from it, then use a difference array to add 2 to indices 1..3." },
      { t: "Watch NeetCode's Product of Array Except Self video (prefix and suffix products).", links: [yt("NeetCode: Product of Array Except Self", "NeetCode Product of Array Except Self")] },
    ],
  },
  "J14:Thu": {
    learn: ["writing reusable utilities", "testing bit code with edge values (0, -1, MIN_VALUE)"],
    steps: [
      { t: "Build PrefixSum (constructor + rangeSum(l, r)), PrefixSum2D (rectangle sum), and Bits (getBit, setBit, clearBit, countBits, isPowerOfTwo, lowestSetBit). Test each against a brute-force version on random inputs." },
      { t: "Compare your countBits with Integer.bitCount, and isPowerOfTwo with Integer.bitCount(x) == 1.", links: [api("Integer", "java/lang/Integer")] },
    ],
  },
  "J14:Sun": {
    learn: ["prefix products", "matrix traversal by layers", "transpose + reverse", "marking with the first row/column", "XOR cancellation", "DP over bits"],
    steps: [{ t: RULES }, ...solveSteps("J14"), ...solveSteps("J13", ["subarray-sum-equals-k"]).map((s) => ({ ...s, t: "Re-solve Subarray Sum Equals K from last week without looking at your old solution." }))],
  },

  // ---------- J15 Linked lists ----------
  "J15:Tue": {
    learn: ["nodes and references", "singly vs doubly vs circular", "head and tail pointers", "sentinel (dummy) nodes", "fast/slow pointers", "in-place reversal", "why arrays usually win (cache locality)"],
    steps: [
      { t: "Sedgewick 1.3, the Linked lists section (building, inserting at the beginning, removing from the beginning, inserting at the end, traversal) and the linked-list Stack and Queue.", links: [algs("1.3", "Linked lists", "13stacks")] },
      { t: "VisuAlgo Linked List: step through insert and remove for singly and doubly linked lists.", links: [visu("Linked List", "list")] },
      { t: "On paper, draw every pointer change for: insert after a node, delete a node, and reverse a 4-node list iteratively (prev, curr, next)." },
      { t: "Skim java.util.LinkedList's linkLast and unlink in the JDK source.", links: [jdk("LinkedList.java", "java/util/LinkedList.java")] },
    ],
  },
  "J15:Thu": {
    learn: ["implementing singly and doubly linked lists", "edge cases: empty, one node, head, tail"],
    steps: [
      { t: "Build MySinglyLinkedList<T> (addFirst, addLast with a tail pointer, removeFirst, remove(value), contains, iterator) and MyDoublyLinkedList<T> (same, plus removeLast in O(1)) using sentinel head and tail nodes." },
      { t: "Tests for every operation on an empty list, a one-element list and a long list; check size and that iterating forwards and backwards gives the same elements reversed." },
    ],
  },
  "J15:Sun": {
    learn: ["reversal", "merging with a dummy head", "Floyd's cycle detection", "middle with fast/slow", "gap of n pointers", "split + reverse + merge", "carry arithmetic"],
    steps: [{ t: RULES + " Draw the pointers for each problem before coding." }, ...solveSteps("J15")],
  },

  // ---------- J16 Stacks, queues, deques, monotonic stack ----------
  "J16:Tue": {
    learn: ["stack (LIFO) and queue (FIFO)", "array vs linked implementations", "circular buffer", "Deque and ArrayDeque", "Dijkstra's two-stack expression evaluation", "queue with two stacks (amortized)"],
    steps: [
      { t: "Sedgewick 1.3: Stacks and Queues APIs, Dijkstra's two-stack algorithm for expression evaluation (Evaluate.java), and the linked-list Queue.", links: [algs("1.3", "Stacks and Queues", "13stacks")] },
      { t: "Princeton Algorithms I, Stacks and Queues lecture (Week 2).", links: [PRINCETON_1] },
      { t: "Trace Dijkstra's algorithm by hand on ( 1 + ( ( 2 + 3 ) * ( 4 * 5 ) ) ), showing both stacks after each token." },
      { t: "Read the ArrayDeque class docs and note why it's preferred over Stack and LinkedList.", links: [api("ArrayDeque", "java/util/ArrayDeque")] },
    ],
  },
  "J16:Thu": {
    learn: ["circular buffer index math (head + size) % capacity", "amortized analysis of two-stack queue", "O(1) min tracking"],
    steps: [
      { t: "Build MyStack<T> (resizing array), MyQueue<T> (circular buffer that grows), QueueWithTwoStacks<T>, and MinStack (push, pop, top, getMin all O(1)). Test wrap-around in the circular buffer explicitly." },
    ],
  },
  "J16:Sun": {
    learn: ["matching brackets with a stack", "RPN evaluation", "monotonic decreasing stack for next greater", "histogram with a monotonic stack", "monotonic deque for window maximum"],
    steps: [
      { t: "Learn the monotonic stack: watch NeetCode's Daily Temperatures video, then write the template (for each i: while stack not empty and a[i] > a[top]: pop and record) in your patterns note.", links: [yt("NeetCode: Daily Temperatures", "NeetCode Daily Temperatures")] },
      { t: RULES },
      ...solveSteps("J16"),
    ],
  },

  // ---------- J17 Recursion and backtracking ----------
  "J17:Tue": {
    learn: ["base case and progress", "trusting the recursive call", "call stack and recursion depth", "linear, tail, tree and mutual recursion", "recursion trees for cost"],
    steps: [
      { t: "Kunal Kushwaha's recursion series: Introduction to Recursion, then Recursion Level 1 questions (print 1 to n, factorial, sum and product of digits, reverse a number, palindrome).", links: [yt("Kunal Kushwaha: Introduction to Recursion", "Kunal Kushwaha introduction to recursion"), yt("Kunal Kushwaha: Recursion Level 1 questions", "Kunal Kushwaha recursion level 1 questions")] },
      { t: "Draw the call stack and the recursion tree for fib(5), power(2, 5) done as x^(n/2) squared, and a recursive palindrome check. Count the calls in each." },
      { t: "Run a recursion with no base case and read the StackOverflowError trace; then raise the stack with -Xss and see how much deeper it goes." },
    ],
  },
  "J17:Thu": {
    learn: ["subsets, permutations, combinations", "choose → explore → un-choose", "pruning", "turning recursion into an explicit stack"],
    steps: [
      { t: "Kunal Kushwaha: the Subsets/Subsequences and Permutations videos.", links: [yt("Kunal Kushwaha: subset and subsequence", "Kunal Kushwaha recursion subset subsequence string questions"), yt("Kunal Kushwaha: permutations", "Kunal Kushwaha recursion permutations")] },
      { t: "Build recursive power, sumOfDigits, reverse(String), allSubsets(int[]), allPermutations(int[]), combinations(n, k); then an iterative allSubsets using an explicit Deque as the stack." },
      { t: "Write the backtracking template in your patterns note: state, choices, constraint check, goal, undo." },
    ],
  },
  "J17:Sun": {
    learn: ["decision trees", "skipping duplicates after sorting", "used[] for permutations", "reusing elements in combination sum", "counting open/close", "N-Queens constraints with sets"],
    steps: [{ t: RULES + " Draw the decision tree for each before coding." }, ...solveSteps("J17")],
  },

  // ---------- J18 Sorting I ----------
  "J18:Tue": {
    learn: ["bubble, selection, insertion sort", "invariants of each", "why insertion sort wins on small or nearly sorted input", "merge sort: divide, sort, merge", "stability", "the Ω(n log n) comparison bound"],
    steps: [
      { t: "Sedgewick 2.1 Elementary Sorts (selection, insertion, shellsort) and 2.2 Mergesort (top-down, bottom-up, the lower bound).", links: [algs("2.1", "Elementary Sorts", "21elementary"), algs("2.2", "Mergesort", "22mergesort")] },
      { t: "Princeton Algorithms I lectures: Elementary Sorts and Mergesort (Weeks 2-3).", links: [PRINCETON_1] },
      { t: "Trace merge sort on [38, 27, 43, 3, 9, 82, 10, 5] by hand, showing every split and merge. Animate it in VisuAlgo to check.", links: [visu("Sorting", "sorting")] },
    ],
  },
  "J18:Thu": {
    learn: ["partitioning (Lomuto and Hoare)", "pivot choice and shuffling", "worst case O(n²)", "3-way partition for duplicates", "generic sorting over Comparable"],
    steps: [
      { t: "Sedgewick 2.3 Quicksort (partitioning, the shuffle, 3-way quicksort) and the Princeton Quicksort lecture.", links: [algs("2.3", "Quicksort", "23quicksort"), PRINCETON_1] },
      { t: "Implement bubble, selection, insertion, merge and quick sort as static <T extends Comparable<T>> void sort(T[] a). One parameterized JUnit test runs all five on random, sorted, reversed, all-equal and empty arrays and compares with Arrays.sort." },
    ],
  },
  "J18:Sun": {
    learn: ["empirical timing", "quickselect", "merge sort on lists", "counting inversions with merge sort", "custom comparators"],
    steps: [
      { t: "Time all five sorts on 10⁵ random Integers, then on already-sorted input. Put the table in your notes and explain the two surprises (insertion on sorted input; naive quicksort on sorted input)." },
      { t: RULES },
      ...solveSteps("J18"),
    ],
  },

  // ---------- J19 Sorting II and binary search ----------
  "J19:Tue": {
    learn: ["counting sort, radix sort (LSD), bucket sort", "dual-pivot quicksort for primitives, TimSort for objects", "binary search invariant", "mid = lo + (hi - lo) / 2", "lower and upper bound"],
    steps: [
      { t: "Sedgewick 2.5 Sorting Applications (which sort to use, stability, Comparator) and 3.1 Elementary Symbol Tables (the BinarySearchST rank() method).", links: [algs("2.5", "Sorting Applications", "25applications"), algs("3.1", "Symbol Tables", "31elementary")] },
      { t: "Skim the header comments of DualPivotQuicksort.java and TimSort.java in the JDK to see what Arrays.sort really does.", links: [jdk("DualPivotQuicksort.java", "java/util/DualPivotQuicksort.java"), jdk("TimSort.java", "java/util/TimSort.java")] },
      { t: "NeetCode roadmap, Binary Search: watch the Binary Search video. Write the invariant for lo/hi in your notes and the lowerBound template.", links: [yt("NeetCode: Binary Search", "NeetCode binary search 704")] },
    ],
  },
  "J19:Thu": {
    learn: ["non-comparison sorts in code", "binary search edge cases"],
    steps: [
      { t: "Implement countingSort(int[] a, int maxValue) and LSD radix sort for non-negative ints (base 256)." },
      { t: "Implement exact, lowerBound, upperBound, firstOccurrence, lastOccurrence. Test each on empty, one element, all equal, target smaller than all, larger than all, and against a linear scan on 1,000 random arrays." },
    ],
  },
  "J19:Sun": {
    learn: ["binary search variants", "rotated arrays: which half is sorted", "2D matrix as a flat array", "bucket sort by frequency"],
    steps: [{ t: RULES }, ...solveSteps("J19")],
  },

  // ---------- J20 Binary search on the answer ----------
  "J20:Tue": {
    learn: ["monotonic feasibility: false…false true…true", "choosing lo and hi for the answer", "the greedy feasible(x) check", "O(n log range)"],
    steps: [
      { t: "Striver's A2Z sheet, Binary Search on Answers: watch his Koko Eating Bananas video.", links: [L("Striver's A2Z DSA sheet", "https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet"), yt("Striver: Koko Eating Bananas", "take U forward Koko Eating Bananas binary search")] },
      ...solveSteps("J20", ["koko-eating-bananas"]).map((s) => ({ ...s, t: "Solve Koko Eating Bananas slowly: write feasible(speed) first and test it alone on the examples, then binary search over speed in [1, max(piles)]." })),
    ],
  },
  "J20:Thu": {
    learn: ["writing one generic helper", "IntPredicate / LongPredicate", "integer and real-valued search"],
    steps: [
      { t: "Build static int firstTrue(int lo, int hi, IntPredicate feasible). Use it for integer square root, then write a double version (loop 100 times or until hi - lo < 1e-9) for cube root.", links: [api("IntPredicate", "java/util/function/IntPredicate")] },
      ...solveSteps("J20", ["capacity-to-ship-packages-within-d-days"]).map((s) => ({ ...s, t: "Solve Capacity To Ship Packages Within D Days using your helper." })),
    ],
  },
  "J20:Sun": {
    learn: ["minimise the maximum", "maximise the minimum", "binary search on partitions"],
    steps: [
      { t: RULES },
      ...solveSteps("J20", ["find-the-smallest-divisor-given-a-threshold", "split-array-largest-sum", "magnetic-force-between-two-balls", "median-of-two-sorted-arrays"]),
      ...solveSteps("J19", ["search-in-rotated-sorted-array"]).map((s) => ({ ...s, t: "Re-solve Search in Rotated Sorted Array from last week, from a blank file." })),
    ],
  },

  // ---------- J21 Binary trees ----------
  "J21:Tue": {
    learn: ["root, leaf, depth, height, subtree", "full, complete, perfect, balanced", "preorder, inorder, postorder", "level order with a queue", "array representation of complete trees"],
    steps: [
      { t: "NeetCode roadmap, Trees: watch Invert Binary Tree and Maximum Depth of Binary Tree (it shows recursive DFS, iterative DFS and BFS).", links: [yt("NeetCode: Maximum Depth of Binary Tree", "NeetCode Maximum Depth of Binary Tree 3 ways")] },
      { t: "Draw one 7-node tree and write its preorder, inorder, postorder and level order by hand. Then check each by stepping through VisuAlgo's binary tree traversal.", links: [visu("Binary Search Tree (traversals)", "bst")] },
    ],
  },
  "J21:Thu": {
    learn: ["iterative traversals with a stack", "computing values bottom-up", "serialisation with null markers"],
    steps: [
      { t: "Build BinaryTree<T> with recursive and iterative preorder/inorder/postorder, levelOrder (List<List<T>>), height, size, isBalanced, and serialize/deserialize (preorder with \"#\" for null). Test that deserialize(serialize(t)) gives an equal tree." },
    ],
  },
  "J21:Sun": {
    learn: ["returning values up the tree", "passing state down", "level-by-level BFS", "LCA by recursion", "building from two traversals"],
    steps: [{ t: RULES + " Label each solution \"returns up\" or \"passes down\"." }, ...solveSteps("J21")],
  },

  // ---------- J22 BSTs and balanced trees ----------
  "J22:Tue": {
    learn: ["the BST property", "search and insert", "delete: leaf, one child, two children (successor)", "inorder = sorted", "degenerate trees"],
    steps: [
      { t: "Sedgewick 3.2 Binary Search Trees (get, put, min, max, floor, ceiling, rank, select, deleteMin, Hibbard deletion) and the Princeton BST lecture.", links: [algs("3.2", "Binary Search Trees", "32bst"), PRINCETON_1] },
      { t: "Insert 50, 30, 70, 20, 40, 60, 80, 35 by hand; then delete 20 (a leaf), then 30 (now one child), then 50 (two children: replace it with its successor). Check each in VisuAlgo BST.", links: [visu("BST and AVL", "bst")] },
    ],
  },
  "J22:Thu": {
    learn: ["ordered symbol-table operations", "rotations", "2-3 trees and left-leaning red-black trees", "TreeMap's navigation methods"],
    steps: [
      { t: "Build MyBST<K extends Comparable<K>, V>: put, get, delete, min, max, floor, ceiling, rank, and inorder keys(). Test against TreeMap on 10,000 random operations." },
      { t: "Read Sedgewick 3.3 Balanced Search Trees (2-3 trees, then red-black BSTs: rotateLeft, rotateRight, flipColors).", links: [algs("3.3", "Balanced Search Trees", "33balanced")] },
      { t: "Stretch: add AVL rotations to your BST and check height stays ≤ 1.44 log₂ n on sorted inserts." },
    ],
  },
  "J22:Sun": {
    learn: ["BST search/insert/delete on LeetCode", "validating with bounds", "inorder k-th smallest", "LCA using ordering", "building balanced from sorted"],
    steps: [{ t: RULES + " Use TreeMap's floorKey/ceilingKey in at least one solution.", links: [api("TreeMap", "java/util/TreeMap")] }, ...solveSteps("J22")],
  },

  // ---------- J23 Heaps and priority queues ----------
  "J23:Tue": {
    learn: ["priority queue ADT", "binary heap in an array: parent = (i-1)/2, children 2i+1, 2i+2", "sift up and sift down", "O(n) bottom-up heapify", "heap sort"],
    steps: [
      { t: "Sedgewick 2.4 Priority Queues (binary heap, swim and sink, heapsort) and the Princeton Priority Queues lecture.", links: [algs("2.4", "Priority Queues", "24pq"), PRINCETON_1] },
      { t: "On paper, insert 5, 3, 8, 1, 9, 2 into a min-heap drawn both as a tree and as an array, then extract-min twice. Check in VisuAlgo Binary Heap.", links: [visu("Binary Heap", "heap")] },
    ],
  },
  "J23:Thu": {
    learn: ["implementing a heap", "Comparator-based max-heaps", "testing against an oracle"],
    steps: [
      { t: "Build MyMinHeap<T extends Comparable<T>>: insert, extractMin, peek, size, a heapify(T[]) constructor, and static heapSort(T[]). Test against java.util.PriorityQueue on 10,000 random operations.", links: [api("PriorityQueue", "java/util/PriorityQueue")] },
    ],
  },
  "J23:Sun": {
    learn: ["top-k with a heap of size k", "k-way merge", "max-heap simulation", "two heaps for a running median", "greedy scheduling with a heap"],
    steps: [{ t: RULES }, ...solveSteps("J23")],
  },
};
