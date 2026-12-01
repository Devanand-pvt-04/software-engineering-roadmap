import "server-only";
// Java Part A, day by day: programming in Java, OOP, paradigms, the JVM and complexity.
// Exercism slugs come from the Java track's config.json (github.com/exercism/java); dev.java paths from
// the site's own tables of contents. Exercises that are still locked open in Practice Mode (track menu).
import type { DayPlans } from "./types";
import { L, algs, api, dj, exj, hfj, jdk, lc, yt } from "./links";

const EXERCISM_CLI = L("Exercism CLI: install guide", "https://exercism.org/docs/using/solving-exercises/working-locally");
const EXERCISM_JAVA_SETUP = L("Exercism Java: installation and running tests", "https://exercism.org/docs/tracks/java/installation");

export const DAYS_JAVA_A: DayPlans = {
  // ---------- J1 How Java runs; variables and types ----------
  "J1:Tue": {
    learn: ["JDK vs JRE vs JVM", "javac → .class bytecode → java", "the main method", "reading bytecode with javap", "how Exercism tests run (Gradle + JUnit)"],
    steps: [
      {
        t: "Install the latest LTS JDK (Java 25, Eclipse Temurin build) and IntelliJ IDEA (free edition). Check both with java -version and javac -version in a terminal.",
        links: [L("Adoptium Temurin downloads", "https://adoptium.net/temurin/releases/"), L("IntelliJ IDEA download", "https://www.jetbrains.com/idea/download/")],
      },
      {
        t: "Read dev.java Getting Started with Java. Type Hello.java in a plain text editor, compile it with javac Hello.java, run it with java Hello, then run it again in one step with java Hello.java (source-launch mode).",
        links: [dj("Getting Started with Java", "first-steps/first-java-code/getting-started"), dj("Launching Simple Source-Code Programs", "first-steps/first-java-code/launch-simple-source-code-programs")],
      },
      { t: "Run javap -c Hello on the class file. Find the getstatic, ldc and invokevirtual instructions that print your line and write in your notes what each does." },
      { t: "Open the same project in IntelliJ, run it with the green arrow, and set one breakpoint on the println line.", links: [dj("Using IDEs", "first-steps/using-ides")] },
      {
        t: "Install the Exercism CLI, join the Java track, then download and solve Hello World: exercism download --track=java --exercise=hello-world. Open the folder in IntelliJ as a Gradle project and run the tests until they pass, then exercism submit.",
        links: [EXERCISM_CLI, EXERCISM_JAVA_SETUP, exj("hello-world", "Hello World")],
      },
    ],
  },
  "J1:Thu": {
    learn: ["variables and naming", "the 8 primitive types and their ranges", "var", "operators and precedence", "integer division and %", "widening and narrowing casts", "String basics", "JShell"],
    steps: [
      {
        t: "dev.java Language Basics, in order: Creating Variables and Naming Them, Creating Primitive Type Variables, Using the Var Type Identifier, Using Operators, Summary of Operators. Type every example into JShell (run jshell in a terminal).",
        links: [
          dj("Variables", "language/constructs/basics/variables"),
          dj("Primitive Types", "language/constructs/basics/primitive-types"),
          dj("Using var", "language/constructs/basics/using-var"),
          dj("Using Operators", "language/constructs/basics/using-operators"),
          dj("Summary of Operators", "language/constructs/basics/all-operators"),
          dj("JShell", "first-steps/first-java-code/jshell-tool"),
        ],
      },
      { t: "In JShell, predict then check: 7 / 2, 7 % 2, -7 / 2, 7.0 / 2, (int) 3.99, (byte) 200, Integer.MAX_VALUE + 1, 0.1 + 0.2. Write the rule behind each surprise." },
      { t: "Read dev.java Strings (the first half: creating strings, length, charAt, concatenation, equals vs ==).", links: [dj("Strings", "language/constructs/numbers-strings/strings")] },
      {
        t: "Exercism concept exercises: Cook Your Lasagna (basics: methods, int arithmetic), Annalyn's Infiltration (booleans and && || !), Log Levels (String methods: substring, indexOf, trim, toLowerCase).",
        links: [exj("lasagna", "Cook Your Lasagna"), exj("annalyns-infiltration", "Annalyn's Infiltration"), exj("log-levels", "Log Levels")],
      },
      { t: "Head First Java ch 1-2 if you want a gentler second explanation (optional).", links: [hfj(1, "Breaking the Surface"), hfj(2, "A Trip to Objectville")] },
    ],
  },
  "J1:Sun": {
    learn: ["double arithmetic and rounding", "overflow", "BigDecimal for money", "reading a test file to understand a spec"],
    steps: [
      { t: "Exercism practice exercises: Two Fer (string formatting) and Space Age (double arithmetic). Read each test file before writing code; the tests are the spec.", links: [exj("two-fer", "Two Fer"), exj("space-age", "Space Age")] },
      { t: "Write TempConverter.java: read a number with Scanner and print it converted between Celsius and Fahrenheit, rounded to 1 decimal place with String.format(\"%.1f\", x).", links: [api("Scanner", "java/util/Scanner")] },
      { t: "Write Overflow.java: add 1 to Integer.MAX_VALUE, multiply two large ints, then repeat with Math.addExact and see the ArithmeticException. Add 0.1 + 0.2 with double, then with new BigDecimal(\"0.1\").", links: [api("Math", "java/lang/Math"), api("BigDecimal", "java/math/BigDecimal")] },
      { t: "Write five things you learned this week in your notes, including what javac and java each do." },
    ],
  },

  // ---------- J2 Control flow and methods ----------
  "J2:Tue": {
    learn: ["if / else if / else", "while, do-while, for, enhanced for", "break and continue", "switch statements vs switch expressions (arrow form, yield)", "the ternary operator"],
    steps: [
      {
        t: "dev.java: Expressions, Statements and Blocks, then Control Flow Statements, Branching with Switch Statements, Branching with Switch Expressions. Type each example; rewrite one switch statement as a switch expression.",
        links: [
          dj("Expressions, Statements and Blocks", "language/constructs/basics/expressions-statements-blocks"),
          dj("Control Flow Statements", "language/constructs/basics/controlling-flow"),
          dj("Switch Statements", "language/constructs/basics/switch-statement"),
          dj("Switch Expressions", "language/constructs/basics/switch-expression"),
        ],
      },
      {
        t: "Exercism concept exercises: Cars, Assemble! (if-else, numbers), Salary Calculator (ternary operator), Football Match Reports (switch).",
        links: [exj("cars-assemble", "Cars, Assemble!"), exj("salary-calculator", "Salary Calculator"), exj("football-match-reports", "Football Match Reports")],
      },
      { t: "Exercism practice exercises: Leap, Raindrops, Darts.", links: [exj("leap", "Leap"), exj("raindrops", "Raindrops"), exj("darts", "Darts")] },
    ],
  },
  "J2:Thu": {
    learn: ["declaring methods: parameters, return type, return", "pass-by-value (also for references)", "method overloading", "the call stack and stack frames", "recursion basics"],
    steps: [
      { t: "Head First Java ch 4 How Objects Behave and ch 5 Extra-Strength Methods.", links: [hfj(4, "How Objects Behave"), hfj(5, "Extra-Strength Methods")] },
      { t: "dev.java Defining Methods and Calling Methods and Constructors (the method parts; constructors come in week 4).", links: [dj("Defining Methods", "language/oop/classes-objects/defining-methods"), dj("Calling Methods and Constructors", "language/oop/classes-objects/calling-methods-constructors")] },
      {
        t: "Exercism practice exercises, each split into small methods: Difference of Squares, Armstrong Numbers, Collatz Conjecture, Sum of Multiples.",
        links: [exj("difference-of-squares", "Difference of Squares"), exj("armstrong-numbers", "Armstrong Numbers"), exj("collatz-conjecture", "Collatz Conjecture"), exj("sum-of-multiples", "Sum of Multiples")],
      },
      { t: "Write main → a() → b() and draw the call stack at the deepest point (frame per method, with its locals). Then step through it in IntelliJ's debugger and compare with the Frames panel." },
    ],
  },
  "J2:Sun": {
    learn: ["loops in practice", "nested loops for patterns", "recursion vs iteration", "tracing on paper"],
    steps: [
      { t: "Write each as its own method with a main that tests it: fizzBuzz(n), isPrime(n) (loop to √n), digitSum(n), reverse(n) (with % 10 and / 10), factorial iteratively and recursively." },
      { t: "Print patterns with nested loops: right triangle of *, inverted triangle, centered pyramid, number triangle (1, 12, 123…)." },
      { t: "Trace factorial(4) on paper: draw each stack frame as it is pushed and the value it returns as it is popped." },
      { t: "Exercism practice: Perfect Numbers and Grains (uses long and powers of two; notice why int is not enough).", links: [exj("perfect-numbers", "Perfect Numbers"), exj("grains", "Grains")] },
    ],
  },

  // ---------- J3 Arrays, strings and memory ----------
  "J3:Tue": {
    learn: ["declaring and creating arrays", "default values", "length and indexing from 0", "ArrayIndexOutOfBoundsException", "2D arrays", "for vs enhanced for", "Arrays.toString / sort / fill / copyOf"],
    steps: [
      { t: "dev.java Creating Arrays in Your Programs. Then skim the java.util.Arrays API for toString, sort, fill, copyOf, equals.", links: [dj("Creating Arrays", "language/constructs/basics/arrays"), api("Arrays", "java/util/Arrays")] },
      { t: "Head First Java ch 3 Know Your Variables (the array part: arrays are objects; an array of references).", links: [hfj(3, "Know Your Variables")] },
      { t: "Exercism concept exercise: Bird Watcher (arrays, for and for-each loops).", links: [exj("bird-watcher", "Bird Watcher")] },
      { t: "Exercism practice: Resistor Color, Hamming, Matrix (parse a string into a 2D int array).", links: [exj("resistor-color", "Resistor Color"), exj("hamming", "Hamming"), exj("matrix", "Matrix")] },
    ],
  },
  "J3:Thu": {
    learn: ["String immutability", "the string pool and == vs equals", "char and Character methods", "StringBuilder and why += in a loop is O(n²)", "wrapper classes and autoboxing", "stack vs heap"],
    steps: [
      {
        t: "dev.java Numbers and Strings, in order: Numbers, Characters, Strings, String Builders, Autoboxing and Unboxing.",
        links: [
          dj("Numbers", "language/constructs/numbers-strings/numbers"),
          dj("Characters", "language/constructs/numbers-strings/characters"),
          dj("Strings", "language/constructs/numbers-strings/strings"),
          dj("String Builders", "language/constructs/numbers-strings/string-builders"),
          dj("Autoboxing and Unboxing", "language/constructs/numbers-strings/autoboxing"),
        ],
      },
      { t: "Head First Java ch 6 Using the Java Library (the String and ArrayList parts).", links: [hfj(6, "Using the Java Library")] },
      {
        t: "Exercism: Squeaky Clean (chars), then practice exercises Reverse String (with StringBuilder), Pangram, Isogram, Acronym, Scrabble Score.",
        links: [exj("squeaky-clean", "Squeaky Clean"), exj("reverse-string", "Reverse String"), exj("pangram", "Pangram"), exj("isogram", "Isogram"), exj("acronym", "Acronym"), exj("scrabble-score", "Scrabble Score")],
      },
      { t: "Draw stack and heap for: int[] a = new int[3]; String s = \"hi\"; String t = s + \"!\"; Label which variables live in the frame and which objects on the heap, and which arrows point where." },
    ],
  },
  "J3:Sun": {
    learn: ["in-place array algorithms", "frequency counting with int[26]", "2D traversal", "first LeetCode submissions"],
    steps: [
      { t: "Without library helpers, write and test: reverse an array in place, max and min in one pass, second largest, rotate right by k (k may exceed n), isPalindrome(String), countVowels, character frequency with int[26], matrix transpose." },
      {
        t: "LeetCode easy, timing yourself (after 30 minutes stuck, read one hint): Running Sum of 1d Array, Concatenation of Array, Reverse String, Find Pivot Index.",
        links: [lc("running-sum-of-1d-array", "Running Sum of 1d Array"), lc("concatenation-of-array", "Concatenation of Array"), lc("reverse-string", "Reverse String"), lc("find-pivot-index", "Find Pivot Index")],
      },
      { t: "Log each problem in your notes: what you tried, how long it took, the bug you hit." },
    ],
  },

  // ---------- J4 Classes and objects ----------
  "J4:Tue": {
    learn: ["class vs object", "fields, methods, constructors", "this", "access modifiers and encapsulation", "getters/setters and invariants", "object references and null"],
    steps: [
      {
        t: "dev.java Classes and Objects, in order: Creating Classes, Defining Methods, Providing Constructors, Calling Methods and Constructors, Creating and Using Objects.",
        links: [
          dj("Creating Classes", "language/oop/classes-objects/creating-classes"),
          dj("Providing Constructors", "language/oop/classes-objects/defining-constructors"),
          dj("Creating and Using Objects", "language/oop/classes-objects/creating-objects"),
        ],
      },
      { t: "Head First Java ch 2 A Trip to Objectville and ch 9 Life and Death of an Object (constructors, garbage).", links: [hfj(2, "A Trip to Objectville"), hfj(9, "Life and Death of an Object")] },
      {
        t: "Exercism concept exercises: Jedlik's Toy Car (classes), Need for Speed (constructors), Tim from Marketing (null handling).",
        links: [exj("jedliks-toy-car", "Jedlik's Toy Car"), exj("need-for-speed", "Need for Speed"), exj("tim-from-marketing", "Tim from Marketing")],
      },
    ],
  },
  "J4:Thu": {
    learn: ["static vs instance members", "final fields and immutability", "nested, inner, local and anonymous classes", "enums with fields and methods", "records (compact constructors, auto-generated equals/hashCode/toString)", "primitive vs reference variables"],
    steps: [
      {
        t: "dev.java: More on Classes (static, final, this), Nested Classes, Enums, then Using Records to Model Immutable Data.",
        links: [
          dj("More on Classes", "language/oop/classes-objects/more-on-classes"),
          dj("Nested Classes", "language/oop/classes-objects/nested-classes"),
          dj("Enums", "language/oop/classes-objects/enums"),
          dj("Records", "language/oop/records"),
        ],
      },
      {
        t: "Exercism: Logs, Logs, Logs! (enums), then practice exercises Robot Name (static state, randomness) and Clock (equals/hashCode on a value object).",
        links: [exj("logs-logs-logs", "Logs, Logs, Logs!"), exj("robot-name", "Robot Name"), exj("clock", "Clock")],
      },
      { t: "Write a method that takes an int and an int[]; change both inside it and print them after the call. Explain in two sentences why only the array changed (Java passes references by value)." },
    ],
  },
  "J4:Sun": {
    learn: ["designing a class around invariants", "composition (has-a)", "immutable value types with records"],
    steps: [
      { t: "BankAccount: private balance, deposit and withdraw that throw IllegalArgumentException for negative amounts or overdrafts, and a JUnit-style main that proves the balance can never go below zero." },
      { t: "Student with a List<Course>, and a Library that adds, lends and returns Book objects (a book can't be lent twice). Keep fields private; expose only behaviour." },
      { t: "Rewrite a Point class as record Point(int x, int y) with a compact constructor that rejects negative coordinates. Compare the line count with the class version." },
      { t: "Exercism practice: Triangle (validation in a constructor) and Kindergarten Garden.", links: [exj("triangle", "Triangle"), exj("kindergarten-garden", "Kindergarten Garden")] },
    ],
  },

  // ---------- J5 Inheritance, polymorphism, abstraction, interfaces ----------
  "J5:Tue": {
    learn: ["extends and super", "overriding vs hiding", "@Override", "the Object class: equals, hashCode, toString", "the equals/hashCode contract"],
    steps: [
      {
        t: "dev.java Inheritance, in order: Inheritance, Overriding and Hiding Methods, Polymorphism, Object as a Superclass, Abstract Methods and Classes.",
        links: [
          dj("Inheritance", "language/oop/inheritance/what-is-inheritance"),
          dj("Overriding and Hiding", "language/oop/inheritance/overriding"),
          dj("Polymorphism", "language/oop/inheritance/polymorphism"),
          dj("Object as a Superclass", "language/oop/inheritance/objects"),
          dj("Abstract Classes", "language/oop/inheritance/abstract-classes"),
        ],
      },
      { t: "Head First Java ch 7 Better Living in Objectville.", links: [hfj(7, "Inheritance and Polymorphism")] },
      { t: "Exercism concept exercise: Wizards and Warriors (inheritance), then Wizards and Warriors 2 (method overloading).", links: [exj("wizards-and-warriors", "Wizards and Warriors"), exj("wizards-and-warriors-2", "Wizards and Warriors 2")] },
      { t: "Read the Object.equals and Object.hashCode API docs (the contract bullet lists).", links: [api("Object", "java/lang/Object")] },
    ],
  },
  "J5:Thu": {
    learn: ["interfaces: abstract, default and static methods", "programming to an interface", "abstract class vs interface", "sealed types", "pattern matching for instanceof and switch", "record patterns"],
    steps: [
      {
        t: "dev.java Interfaces, in order: Interfaces, Implementing an Interface, Using an Interface as a Type. Then Using Pattern Matching (instanceof, switch, record patterns).",
        links: [
          dj("Interfaces", "language/oop/interfaces/defining-interfaces"),
          dj("Implementing an Interface", "language/oop/interfaces/examples"),
          dj("Interface as a Type", "language/oop/interfaces/interfaces-as-a-type"),
          dj("Using Pattern Matching", "language/fp/pattern-matching"),
        ],
      },
      { t: "Head First Java ch 8 Serious Polymorphism.", links: [hfj(8, "Interfaces and Abstract Classes")] },
      { t: "Exercism concept exercise: Remote Control Competition (interfaces, Comparable).", links: [exj("remote-control-competition", "Remote Control Competition")] },
      { t: "Write equals and hashCode by hand for your Student class (same id = equal). Put two equal students in a HashSet and check its size is 1; then delete hashCode and watch it become 2." },
    ],
  },
  "J5:Sun": {
    learn: ["polymorphic collections", "abstract base classes", "interfaces as contracts", "Liskov substitution"],
    steps: [
      { t: "Shapes: abstract class Shape with abstract double area(); Circle, Rectangle and Triangle. Store them in a List<Shape> and sum the areas in one loop. Then redo it as sealed interface Shape permits Circle, Rectangle, Triangle with records and a switch with record patterns." },
      { t: "Payroll: interface Payable { BigDecimal pay(); } with SalariedEmployee, HourlyEmployee and Invoice. Print the total of a List<Payable>." },
      { t: "Make Square extend Rectangle, write a test that sets width 5 and height 4 and expects area 20, and watch it fail. Explain the Liskov substitution principle in your notes using this example." },
      { t: "Exercism practice: Secret Handshake (enums) and Robot Simulator (enums + switch).", links: [exj("secret-handshake", "Secret Handshake"), exj("robot-simulator", "Robot Simulator")] },
    ],
  },

  // ---------- J6 OOP design, SOLID and exceptions ----------
  "J6:Tue": {
    learn: ["the five SOLID principles", "favour composition over inheritance", "program to interfaces", "the Strategy pattern"],
    steps: [
      { t: "Read refactoring.guru's What is a Design Pattern, then the SOLID summary in your own words: one example of a violation and its fix for each letter.", links: [L("refactoring.guru: What's a design pattern?", "https://refactoring.guru/design-patterns/what-is-pattern"), L("refactoring.guru: Design principles (Features of good design)", "https://refactoring.guru/design-patterns/features-of-good-design")] },
      { t: "Head First Design Patterns (2nd ed.) ch 1 Welcome to Design Patterns: the SimUDuck Strategy example. Type the duck code and add a new FlyRocketPowered behaviour without editing Duck.", links: [L("Head First Design Patterns ch 1", "https://www.oreilly.com/library/view/head-first-design-patterns/9781492077992/ch01.html"), L("refactoring.guru: Strategy", "https://refactoring.guru/design-patterns/strategy")] },
    ],
  },
  "J6:Thu": {
    learn: ["checked vs unchecked exceptions", "try / catch / finally", "try-with-resources and AutoCloseable", "throwing and rethrowing", "custom exceptions", "UML class diagrams"],
    steps: [
      {
        t: "dev.java Exceptions, in order: What Is an Exception?, Catching and Handling Exceptions, Throwing Exceptions, Unchecked Exceptions — The Controversy.",
        links: [
          dj("What Is an Exception?", "language/annotations-exceptions/exceptions/what-is-an-exception"),
          dj("Catching and Handling", "language/annotations-exceptions/exceptions/catching-handling"),
          dj("Throwing Exceptions", "language/annotations-exceptions/exceptions/throwing"),
          dj("Unchecked Exceptions", "language/annotations-exceptions/exceptions/unchecked-exception-controversy"),
        ],
      },
      { t: "Head First Java ch 13 Risky Behavior.", links: [hfj(13, "Risky Behavior (exceptions)")] },
      { t: "Exercism: Calculator Conundrum (exceptions), then practice Error Handling and Phone Number.", links: [exj("calculator-conundrum", "Calculator Conundrum"), exj("error-handling", "Error Handling"), exj("phone-number", "Phone Number")] },
      { t: "Write InsufficientFundsException (checked) and InvalidAmountException (unchecked) for your BankAccount and decide which callers must handle which. Draw a UML class diagram of your week 5 Shape hierarchy (abstract class in italics, inheritance with hollow triangles).", links: [L("UML class diagrams (Atlassian guide)", "https://www.atlassian.com/work-management/project-management/uml-class-diagram")] },
    ],
  },
  "J6:Sun": {
    learn: ["Strategy", "Observer", "Builder", "Decorator", "Factory Method", "refactoring toward SOLID"],
    steps: [
      { t: "Head First Design Patterns ch 2 Observer, ch 3 Decorator, ch 4 Factory (read the code, skip the pizza puzzles if short on time).", links: [L("refactoring.guru: Observer", "https://refactoring.guru/design-patterns/observer"), L("refactoring.guru: Decorator", "https://refactoring.guru/design-patterns/decorator"), L("refactoring.guru: Factory Method", "https://refactoring.guru/design-patterns/factory-method"), L("refactoring.guru: Builder", "https://refactoring.guru/design-patterns/builder")] },
      { t: "Refactor your payroll: a PayCalculator strategy per employee type, a PaymentListener observer that logs and emails on each payment, and Employee.builder() for construction. Each class should have one reason to change." },
      { t: "Draw the refactored UML diagram and mark which SOLID letter each change serves." },
    ],
  },

  // ---------- J7 Generics and the Collections Framework ----------
  "J7:Tue": {
    learn: ["why generics exist (type safety without casts)", "generic classes and methods", "bounded types <T extends Comparable<T>>", "wildcards ? extends / ? super (PECS)", "type inference and the diamond", "type erasure and its restrictions"],
    steps: [
      {
        t: "dev.java Generics, in order: Introducing Generics, Type Inference, Wildcards, Type Erasure, Restriction on Generics.",
        links: [
          dj("Introducing Generics", "language/fp/generics/intro"),
          dj("Type Inference", "language/fp/generics/type-inference"),
          dj("Wildcards", "language/fp/generics/wildcards"),
          dj("Type Erasure", "language/fp/generics/type-erasure"),
          dj("Restrictions", "language/fp/generics/restrictions"),
        ],
      },
      { t: "Exercism concept exercise: Karl's Languages (List<String>, generic types). Then practice Sublist (generic comparison of two lists).", links: [exj("karls-languages", "Karl's Languages"), exj("sublist", "Sublist")] },
    ],
  },
  "J7:Thu": {
    learn: ["Collection, List, Set, Queue, Deque, Map", "ArrayList vs LinkedList", "HashSet / LinkedHashSet / TreeSet", "HashMap / LinkedHashMap / TreeMap", "iterators and fail-fast ConcurrentModificationException", "immutable factory methods List.of / Map.of", "map helpers: getOrDefault, merge, computeIfAbsent"],
    steps: [
      {
        t: "dev.java The Collections Framework, in order: Storing Data Using the Collections Framework, Getting to Know the Collection Hierarchy, Storing Elements in a Collection, Iterating, Extending Collection with List, …with Set, SortedSet and NavigableSet, Factory Methods, Stacks and Queues, Using Maps, Managing the Content of a Map, Handling Map Values with Lambdas, SortedMap and NavigableMap, Choosing Immutable Keys, ArrayList vs LinkedList.",
        links: [
          dj("Collections intro", "api/collections-and-streams/collections-framework/intro"),
          dj("Collection hierarchy", "api/collections-and-streams/collections-framework/organization"),
          dj("Lists", "api/collections-and-streams/collections-framework/lists"),
          dj("Sets", "api/collections-and-streams/collections-framework/sets"),
          dj("Stacks and Queues", "api/collections-and-streams/collections-framework/stacks-queues"),
          dj("Maps", "api/collections-and-streams/collections-framework/maps"),
          dj("Map values with lambdas", "api/collections-and-streams/collections-framework/maps-and-lambdas"),
          dj("ArrayList vs LinkedList", "api/collections-and-streams/collections-framework/arraylist-vs-linkedlist"),
        ],
      },
      { t: "Head First Java ch 11 Data Structures (Collections and Generics).", links: [hfj(11, "Collections and Generics")] },
      { t: "Make the table in your notes: for ArrayList, LinkedList, ArrayDeque, HashSet, TreeSet, HashMap, TreeMap, PriorityQueue: ordering, duplicates/nulls allowed, and the cost of add, get/contains, remove." },
      {
        t: "Exercism: Gotta Snatch 'Em All (sets), International Calling Connoisseur (maps), then practice High Scores, Word Count and Grade School.",
        links: [exj("gotta-snatch-em-all", "Gotta Snatch 'Em All"), exj("international-calling-connoisseur", "International Calling Connoisseur"), exj("high-scores", "High Scores"), exj("word-count", "Word Count"), exj("grade-school", "Grade School")],
      },
    ],
  },
  "J7:Sun": {
    learn: ["writing generic code", "Comparable vs Comparator", "chaining comparators", "HashMap/HashSet for counting and lookup"],
    steps: [
      { t: "Write record Pair<A, B>(A first, B second) and static <T extends Comparable<? super T>> T max(List<? extends T> list). Test with Integers, Strings and your own Comparable class." },
      { t: "Sort a List<Student> by grade descending, then name, then id, using Comparator.comparing(...).reversed().thenComparing(...). Read dev.java Writing and Combining Comparators first.", links: [dj("Writing and Combining Comparators", "language/fp/lambdas/writing-comparators")] },
      { t: "LeetCode easy with a HashMap or HashSet: Contains Duplicate II, Intersection of Two Arrays, Ransom Note.", links: [lc("contains-duplicate-ii", "Contains Duplicate II"), lc("intersection-of-two-arrays", "Intersection of Two Arrays"), lc("ransom-note", "Ransom Note")] },
    ],
  },

  // ---------- J8 Paradigms, functional Java, lambdas, streams ----------
  "J8:Tue": {
    learn: ["imperative vs declarative", "procedural, object-oriented and functional styles", "pure functions and immutability", "side effects", "higher-order functions"],
    steps: [
      { t: "Read dev.java Refactoring from the Imperative to the Functional Style (all of its short pages).", links: [dj("Refactoring to the Functional Style", "language/fp/refactoring-to-functional-style")] },
      { t: "Modern Java in Action ch 1 and ch 2 Passing code with behavior parameterization (the apple-filtering example).", links: [L("Modern Java in Action (Manning)", "https://www.manning.com/books/modern-java-in-action")] },
      { t: "Write sumOfSquaresOfEvens(List<Integer>) three ways: a for loop with a mutable total (imperative), a NumberList class with methods (OOP), and filter/map/reduce (functional). Note which is easiest to test and to parallelise." },
    ],
  },
  "J8:Thu": {
    learn: ["lambda syntax", "functional interfaces: Function, Predicate, Supplier, Consumer, BiFunction, UnaryOperator", "method references (4 kinds)", "composing with andThen / compose / and / negate", "streams: source → intermediate → terminal", "laziness", "map, filter, flatMap, sorted, distinct, limit", "reduce and collect", "Optional"],
    steps: [
      {
        t: "dev.java Lambda Expressions, in order: Writing Your First Lambda Expression, Using Lambdas in Your Application, Method References, Combining Lambda Expressions.",
        links: [
          dj("First Lambdas", "language/fp/lambdas/first-lambdas"),
          dj("Functional Interfaces", "language/fp/lambdas/functional-interfaces"),
          dj("Method References", "language/fp/lambdas/method-references"),
          dj("Combining Lambdas", "language/fp/lambdas/combining-chaining-composing"),
        ],
      },
      {
        t: "dev.java The Stream API, in order: Processing Data in Memory (map-filter-reduce), Intermediate Operations, Creating Streams, Reducing, Terminal Operations, Using a Collector, Using Optionals.",
        links: [
          dj("Map-filter-reduce", "api/collections-and-streams/streams/map-filter-reduce"),
          dj("Intermediate operations", "api/collections-and-streams/streams/intermediate-operation"),
          dj("Creating streams", "api/collections-and-streams/streams/creating"),
          dj("Reducing", "api/collections-and-streams/streams/reducing"),
          dj("Terminal operations", "api/collections-and-streams/streams/terminal-operations"),
          dj("Using collectors", "api/collections-and-streams/streams/using-collectors"),
          dj("Optionals", "api/collections-and-streams/streams/optionals"),
        ],
      },
      { t: "Head First Java ch 12 Lambdas and Streams: What, Not How, if you want a gentler pass.", links: [hfj(12, "Lambdas and Streams")] },
      {
        t: "Exercism has no streams exercises, so solve these practice exercises using only streams (no loops): ETL, Nucleotide Count, Anagram, Isogram (redo it).",
        links: [exj("etl", "ETL"), exj("nucleotide-count", "Nucleotide Count"), exj("anagram", "Anagram"), exj("isogram", "Isogram")],
      },
    ],
  },
  "J8:Sun": {
    learn: ["Collectors.groupingBy, averagingDouble, counting, joining, toMap", "sorting a stream with comparators", "when a loop is clearer than a stream"],
    steps: [
      { t: "Rewrite 5 earlier exercises with streams (for example High Scores, Word Count, Pangram, Acronym, Sum of Multiples). Keep the version that reads better and say why in a comment." },
      {
        t: "Given record Employee(String name, String dept, double salary), use streams to: group by department; average salary per department; the top 3 earners; all names joined by \", \"; a Map<String, Long> of headcount per department; the highest-paid employee per department (Collectors.maxBy).",
        links: [api("Collectors", "java/util/stream/Collectors")],
      },
      { t: "Modern Java in Action ch 4-6 (Introducing streams, Working with streams, Collecting data) as reference for anything that didn't click." },
    ],
  },

  // ---------- J9 The JVM, build tools and testing ----------
  "J9:Tue": {
    learn: ["class loading (bootstrap, platform, application loaders)", "runtime data areas: heap, stacks, metaspace, PC register", "bytecode interpretation and the JIT (C1, C2, tiered)", "JDK tools: javac, java, javap, jcmd, jshell"],
    steps: [
      { t: "dev.java The Core JDK Tools: read the pages for javac, java, javap and jcmd.", links: [dj("The Core JDK Tools", "jvm/core-tools")] },
      { t: "Read the JVM Specification chapter 2.5 Run-Time Data Areas (the subsections are short).", links: [L("JVMS 2.5 Run-Time Data Areas", "https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html#jvms-2.5")] },
      { t: "Run java -verbose:class Hello | head -40 and see which classes load first. Then run jcmd <pid> VM.flags against a running program." },
      { t: "Draw the runtime data areas from memory: which are per-thread and which are shared." },
    ],
  },
  "J9:Thu": {
    learn: ["generational garbage collection", "reachability and GC roots", "G1 and ZGC at a high level", "heap sizing (-Xms, -Xmx)", "OutOfMemoryError vs StackOverflowError", "profiling with JDK Mission Control or VisualVM"],
    steps: [
      { t: "dev.java JVM Memory Management and Garbage Collectors.", links: [dj("Memory Management and Garbage Collectors", "jvm/tool/garbage-collection")] },
      { t: "Write Leak.java that adds 1 MB byte arrays to a static List forever. Run it with -Xmx256m -Xlog:gc and read the log lines until OutOfMemoryError." },
      { t: "Run it again and watch the heap in VisualVM or JDK Mission Control (sawtooth, then a climbing floor). Take a heap dump and find the List that holds everything.", links: [L("VisualVM", "https://visualvm.github.io/"), L("JDK Mission Control", "https://www.oracle.com/java/technologies/jdk-mission-control.html")] },
      { t: "Java Performance (Scott Oaks, 2nd ed.) ch 5 An Introduction to Garbage Collection, for later depth (optional)." },
    ],
  },
  "J9:Sun": {
    learn: ["Maven project layout and pom.xml (or Gradle)", "dependencies and the local repository", "the build lifecycle (compile, test, package)", "JUnit 6: @Test, assertions, @ParameterizedTest, @BeforeEach", "JIT warm-up and why naive benchmarks lie"],
    steps: [
      { t: "Maven in 5 Minutes, then create your java-dsa project with mvn archetype:generate (or File → New → Project → Maven in IntelliJ). Run mvn test.", links: [L("Maven in 5 Minutes", "https://maven.apache.org/guides/getting-started/maven-in-five-minutes.html")] },
      { t: "JUnit 6 User Guide: Writing Tests (annotations, assertions, display names, @ParameterizedTest with @CsvSource). Add the junit-jupiter dependency.", links: [L("JUnit User Guide: Writing Tests", "https://docs.junit.org/6.1.3/writing-tests/intro.html")] },
      { t: "Move 5 earlier exercises into src/main/java and write tests for each, including edge cases (empty input, negative numbers, max int). Run them with mvn test and from IntelliJ's gutter icons." },
      { t: "Time a method 10 times in a loop with System.nanoTime and print each run: the first runs are slower (interpreted), later ones fast (JIT-compiled). Note that real benchmarks use JMH.", links: [L("JMH (OpenJDK)", "https://github.com/openjdk/jmh")] },
    ],
  },

  // ---------- J10 Complexity analysis ----------
  "J10:Tue": {
    learn: ["counting operations", "Big-O, Big-Ω, Big-Θ", "the common growth orders (1, log n, n, n log n, n², 2ⁿ)", "best, worst and average case", "space complexity", "reading complexity from loops"],
    steps: [
      { t: "Sedgewick & Wayne Algorithms 1.4 Analysis of Algorithms (scientific method, tilde notation, order of growth table, memory of Java objects).", links: [algs("1.4", "Analysis of Algorithms", "14analysis")] },
      { t: "Or watch Princeton Algorithms Part I, the Analysis of Algorithms lectures (free on Coursera, audit mode).", links: [L("Algorithms, Part I (Coursera)", "https://www.coursera.org/learn/algorithms-part1")] },
      { t: "Read 10 code snippets from your earlier exercises and write the Big-O of each: a single loop, nested loops, a loop that halves i, a loop inside a loop that halves, a recursive function that calls itself twice." },
    ],
  },
  "J10:Thu": {
    learn: ["recurrence relations", "recursion trees", "the Master Theorem (3 cases)", "merge sort is O(n log n)", "binary search is O(log n)", "space used by recursion"],
    steps: [
      { t: "Abdul Bari's Algorithms playlist: the videos on Asymptotic Notations, Recurrence Relations (Decreasing and Dividing Functions) and the Master Theorem.", links: [yt("Abdul Bari: asymptotic notations", "Abdul Bari asymptotic notations big oh omega theta"), yt("Abdul Bari: Master Theorem", "Abdul Bari masters theorem dividing functions")] },
      { t: "On paper: draw the recursion tree of merge sort for n = 8, label the work per level, and sum it. Do the same for binary search. Apply the Master Theorem to both and check you get the same answers." },
      { t: "Write T(n) for fib(n) done naively and explain why it's exponential; then for the memoized version." },
    ],
  },
  "J10:Sun": {
    learn: ["amortized analysis", "analysing your own code", "stating complexity before coding"],
    steps: [
      { t: "Add a // Time: O(?) Space: O(?) comment to 15 of your earlier programs. Re-check any you're unsure of by timing n = 1,000 / 10,000 / 100,000." },
      { t: "Read ArrayList.grow in the JDK source and explain in your notes why add is amortized O(1) when capacity grows by 1.5×.", links: [jdk("ArrayList.java (JDK source)", "java/util/ArrayList.java")] },
      { t: "LeetCode easy, stating the complexity before you write code: Missing Number, Fibonacci Number (solve it recursively, then with memoization, and compare), Find All Numbers Disappeared in an Array.", links: [lc("missing-number", "Missing Number"), lc("fibonacci-number", "Fibonacci Number"), lc("find-all-numbers-disappeared-in-an-array", "Find All Numbers Disappeared in an Array")] },
    ],
  },
};
