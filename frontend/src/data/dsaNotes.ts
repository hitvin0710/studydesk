export type DsaNoteBlock =
  | { kind: "text"; title?: string; body: string }
  | { kind: "bullets"; title?: string; items: string[] }
  | { kind: "formula"; title: string; formula: string; note: string }
  | { kind: "example"; title: string; problem: string; steps: string[]; conclusion: string }
  | { kind: "table"; title: string; headers: string[]; rows: string[][] }
  | { kind: "code"; title: string; language: string; code: string; explanation: string };

export type DsaFlow = { title: string; caption: string; steps: string[] };

export type DsaNoteSection = {
  id: string;
  title: string;
  summary: string;
  blocks: DsaNoteBlock[];
  flow?: DsaFlow;
  videos?: { label: string; url: string; use: string }[];
};

export type DsaNoteChapter = {
  id: string;
  title: string;
  subtitle: string;
  outcomes: string[];
  sections: DsaNoteSection[];
  examChecklist: string[];
  sources: { label: string; url: string; use: string }[];
};

export const dsaNotes: DsaNoteChapter[] = [
  {
    id: "asymptotic",
    title: "Asymptotic Analysis and Recurrences",
    subtitle: "Measure algorithm growth, compare approaches, and analyse recursive programs.",
    outcomes: [
      "Describe running time as a function of input size.",
      "Use O, Ω and Θ precisely, including constants and thresholds.",
      "Compare common growth rates and simplify expressions.",
      "Count loops and derive recurrences from recursive code.",
      "Solve standard recurrences and identify when the Master theorem applies."
    ],
    sections: [
      {
        id: "algorithm-analysis",
        title: "1. What algorithm analysis measures",
        summary: "We study how resource use grows as the input gets larger—not how many seconds one particular laptop takes.",
        flow: { title: "The algorithm-analysis workflow", caption: "Use this sequence whenever a question asks you to analyse an algorithm.", steps: ["Identify the input size n", "Choose the basic operation to count", "Count how often it executes", "Write the total cost T(n)", "Keep the dominant growth term", "State the asymptotic bound"] },
        videos: [{"label":"MIT 6.006 — Recitation 1: Asymptotic Complexity and Peak Finding","url":"https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/recitation-1-asymptotic-complexity-peak-finding/","use":"A university problem-solving session connecting asymptotic complexity with algorithm analysis."}],
        blocks: [
          { kind: "text", title: "Input size and cost model", body: "An algorithm is a finite sequence of well-defined steps that transforms an input into an output. Analysis chooses a measure of input size n (for example, number of array elements or graph vertices and edges) and counts a basic operation as a function of n. The RAM model treats primitive operations such as comparison, assignment and arithmetic as constant-time operations. This is an abstraction: it lets us compare algorithms independently of a particular processor." },
          { kind: "bullets", title: "Keep these distinctions clear", items: [
            "Time complexity counts an operation or estimates total work; it is not an exact wall-clock time.",
            "Auxiliary space is extra memory used by the algorithm, excluding the input unless the question says otherwise.",
            "Best case is the least work over inputs of size n; worst case is the most; average case requires a stated input distribution.",
            "For a fair comparison, use the same input-size measure and the same cost model."
          ]},
          { kind: "example", title: "A simple count", problem: "Consider: for i = 1 to n, perform one comparison and one assignment.", steps: [
            "The loop body executes exactly n times.",
            "If each iteration costs a constant c, total body cost is cn.",
            "Initialisation and final loop test add only constant or linear overhead."
          ], conclusion: "T(n) = an + b for constants a,b, so the running time is Θ(n)." }
        ]
      },
      {
        id: "asymptotic-notation",
        title: "2. O, Ω and Θ notation",
        summary: "These notations describe eventual growth using constants; they are not informal synonyms for 'time complexity'.",
        flow: { title: "Which asymptotic notation should I use?", caption: "Decide what relationship you need to prove between f(n) and g(n).", steps: ["Need an eventual upper bound? Use O(g(n))", "Need an eventual lower bound? Use Ω(g(n))", "Need both upper and lower bounds? Use Θ(g(n))"] },
        videos: [{"label":"Abdul Bari — Asymptotic Notations: Big-O, Omega and Theta","url":"https://www.youtube.com/watch?v=A03oI0znAoc","use":"Build intuition for upper, lower and tight bounds; then return to the formal definitions in the notes."},{"label":"MIT 6.006 — Problem Session 1: Asymptotic Behaviour of Functions","url":"https://www.youtube.com/watch?v=IPSaG9RRc-k","use":"Practise comparing asymptotic growth after learning the definitions."}],
        blocks: [
          { kind: "formula", title: "Big-O: asymptotic upper bound", formula: "f(n) = O(g(n)) iff ∃ c > 0, n₀ ≥ 0 such that 0 ≤ f(n) ≤ c g(n) for all n ≥ n₀.", note: "Beyond some threshold n₀, f stays at or below a constant multiple of g. It does not have to be a tight bound." },
          { kind: "formula", title: "Big-Omega: asymptotic lower bound", formula: "f(n) = Ω(g(n)) iff ∃ c > 0, n₀ ≥ 0 such that 0 ≤ c g(n) ≤ f(n) for all n ≥ n₀.", note: "Eventually, f is at least a constant multiple of g." },
          { kind: "formula", title: "Big-Theta: tight asymptotic bound", formula: "f(n) = Θ(g(n)) iff ∃ c₁,c₂ > 0, n₀ ≥ 0 such that 0 ≤ c₁g(n) ≤ f(n) ≤ c₂g(n) for all n ≥ n₀.", note: "Θ means both O and Ω hold. It captures the same asymptotic growth rate up to constant factors." },
          { kind: "table", title: "How to interpret the notation", headers: ["Notation", "Meaning", "Think of it as"], rows: [
            ["O(g(n))", "Upper bound", "No faster than g, up to a constant"],
            ["Ω(g(n))", "Lower bound", "At least as fast as g, up to a constant"],
            ["Θ(g(n))", "Tight bound", "Same order of growth as g"]
          ]},
          { kind: "example", title: "Prove a tight bound", problem: "Show that f(n) = 3n² + 10n + 4 is Θ(n²).", steps: [
            "For n ≥ 1, 10n ≤ 10n² and 4 ≤ 4n².",
            "Therefore f(n) ≤ 3n² + 10n² + 4n² = 17n².",
            "Also f(n) ≥ 3n² for every n ≥ 1.",
            "Choose c₁ = 3, c₂ = 17 and n₀ = 1."
          ], conclusion: "3n² ≤ f(n) ≤ 17n² for n ≥ 1; hence f(n) = Θ(n²)." },
          { kind: "bullets", title: "Common logical traps", items: [
            "O does not mean worst case, and Ω does not mean best case. Case analysis and asymptotic notation are separate ideas.",
            "If f = Θ(g), then f = O(g) and f = Ω(g). The converse O and Ω statements must refer to the same g.",
            "If f = O(g), it does not follow that g = O(f). For example, n = O(n²), but n² is not O(n).",
            "Constants and lower-order terms may be dropped only for asymptotic growth, not when an exact count is requested."
          ]}
        ]
      },
      {
        id: "growth-rates",
        title: "3. Comparing common growth rates",
        summary: "Know the hierarchy and use ratios, logarithms or dominant terms to justify comparisons.",
        videos: [{"label":"MIT 6.006 — Problem Session 1: Asymptotic Behaviour of Functions","url":"https://www.youtube.com/watch?v=IPSaG9RRc-k","use":"Work through examples comparing the growth of functions."}],
        blocks: [
          { kind: "table", title: "Typical increasing growth order", headers: ["Growth class", "Example", "Typical interpretation"], rows: [
            ["Constant", "1", "Does not grow with n"],
            ["Logarithmic", "log n", "Repeated halving / balanced search"],
            ["Polylogarithmic", "(log n)²", "A power of a logarithm"],
            ["Linear", "n", "One pass over the input"],
            ["Linearithmic", "n log n", "Efficient comparison sorting"],
            ["Quadratic", "n²", "All pairs / simple nested loops"],
            ["Polynomial", "n³, nᵏ", "Fixed-degree polynomial work"],
            ["Exponential", "2ⁿ", "Often infeasible as n grows"],
            ["Factorial", "n!", "Enumerating permutations"]
          ]},
          { kind: "bullets", title: "Rules that simplify comparisons", items: [
            "Ignore constant factors: 7n and n have the same Θ growth.",
            "Keep the highest-degree polynomial term: 4n³ + 2n² + 9 = Θ(n³).",
            "For fixed a > 1, aⁿ eventually grows faster than every fixed polynomial nᵏ.",
            "For fixed k > 0, (log n)ᵏ grows slower than nᵉ for every fixed e > 0.",
            "The base of a logarithm changes it only by a constant factor: logₐ n = Θ(log_b n)."
          ]},
          { kind: "example", title: "Compare n log n and n²", problem: "Determine which grows faster as n tends to infinity.", steps: [
            "Form the ratio (n log n) / n² = (log n)/n.",
            "The ratio tends to 0 as n tends to infinity.",
            "Thus n log n is asymptotically smaller than n²."
          ], conclusion: "n log n = o(n²), and therefore n log n = O(n²) but n² is not O(n log n)." }
        ]
      },
      {
        id: "loop-analysis",
        title: "4. Analysing iterative code",
        summary: "Count how many times each loop body runs. Nested loops do not automatically mean n².",
        videos: [{"label":"Neso Academy — Guidelines for Asymptotic Analysis (Part 1)","url":"https://www.youtube.com/watch?v=BpiMRyWoDu0","use":"Worked analysis of single loops, nested loops and consecutive statements."}],
        blocks: [
          { kind: "code", title: "Two independent nested loops", language: "text", code: "for i = 1 to n:\n    for j = 1 to n:\n        constant_work()", explanation: "The inner loop runs n times for each of n outer iterations: n × n = n² executions, so Θ(n²)." },
          { kind: "code", title: "A logarithmic inner loop", language: "text", code: "for i = 1 to n:\n    j = 1\n    while j < n:\n        j = 2 * j", explanation: "The values of j are 1, 2, 4, 8, …, so the while loop runs Θ(log n) times. Repeated for n values of i gives Θ(n log n)." },
          { kind: "code", title: "A triangular loop", language: "text", code: "for i = 1 to n:\n    for j = 1 to i:\n        constant_work()", explanation: "The total number of executions is 1 + 2 + … + n = n(n+1)/2 = Θ(n²)." },
          { kind: "example", title: "A loop that halves its input", problem: "How many times does while (n > 1) { n = floor(n/2); } execute?", steps: [
            "After k iterations, the value is approximately n/2ᵏ.",
            "Stop when n/2ᵏ ≤ 1.",
            "This gives 2ᵏ ≥ n, so k ≥ log₂ n."
          ], conclusion: "The loop executes Θ(log n) times." },
          { kind: "bullets", title: "A reliable exam method", items: [
            "Identify the variable that controls each loop.",
            "Write the exact sequence of values when the update is unusual.",
            "Convert repeated doubling or halving into a logarithm.",
            "For dependent bounds, write a summation before simplifying.",
            "State whether you are counting body executions, comparisons or all primitive operations."
          ]}
        ]
      },
      {
        id: "recurrences",
        title: "5. Forming recurrences from recursive algorithms",
        summary: "A recurrence describes total work in terms of the work on smaller inputs.",
        videos: [{"label":"MIT 6.006 — Recitation 5: Recursion Trees and Binary Search Trees","url":"https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/recitation-5-recursion-trees-binary-search-trees/","use":"Visualise recursion trees, recurrence expansion and work at each level."}],
        blocks: [
          { kind: "formula", title: "Divide-and-conquer template", formula: "T(n) = aT(n/b) + f(n)", note: "a = number of recursive subproblems; n/b = size of each subproblem; f(n) = work outside recursive calls. Include a base case such as T(1) = Θ(1)." },
          { kind: "table", title: "Recognising the recurrence", headers: ["Algorithm pattern", "Recurrence", "Intuition"], rows: [
            ["One half-size call + linear scan", "T(n) = T(n/2) + Θ(n)", "Work shrinks geometrically"],
            ["Two half-size calls + linear merge", "T(n) = 2T(n/2) + Θ(n)", "Merge sort"],
            ["Two half-size calls + constant combine", "T(n) = 2T(n/2) + Θ(1)", "Work per level depends on subproblem count"],
            ["Two calls on n−1", "T(n) = 2T(n−1) + Θ(1)", "Can lead to exponential growth"]
          ]},
          { kind: "example", title: "Derive merge sort's recurrence", problem: "Merge sort splits an array into two halves, sorts each half, then merges the sorted halves.", steps: [
            "There are two recursive calls, each on approximately n/2 elements.",
            "Merging the two sorted halves takes Θ(n) time.",
            "The base case for one element takes Θ(1)."
          ], conclusion: "T(n) = 2T(n/2) + Θ(n), with T(1) = Θ(1)." },
          { kind: "bullets", title: "Before solving, check", items: [
            "How many recursive calls are made?",
            "What is the size of each subproblem?",
            "What work happens before, between and after the calls?",
            "What is the base case?",
            "If subproblem sizes differ, do not force the recurrence into an equal-size template."
          ]}
        ]
      },
      {
        id: "master-theorem",
        title: "6. Master theorem",
        summary: "A fast method for recurrences with equal-sized subproblems; it has conditions and does not solve every recurrence.",
        videos: [{"label":"MIT 6.006 — Recitation 5: Recursion Trees","url":"https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/recitation-5-recursion-trees-binary-search-trees/","use":"Use the recursion-tree perspective to understand why divide-and-conquer recurrence cases behave differently."}],
        blocks: [
          { kind: "formula", title: "Compare against the critical term", formula: "T(n) = aT(n/b) + f(n),   p = log_b(a)", note: "The critical term is nᵖ. Compare f(n) with nᵖ." },
          { kind: "table", title: "The three standard cases", headers: ["Case", "Condition", "Result"], rows: [
            ["1 — recursion dominates", "f(n) = O(nᵖ⁻ᵋ) for some ε > 0", "T(n) = Θ(nᵖ)"],
            ["2 — balanced", "f(n) = Θ(nᵖ logᵏ n), k ≥ 0", "T(n) = Θ(nᵖ logᵏ⁺¹ n)"],
            ["3 — combine work dominates", "f(n) = Ω(nᵖ⁺ᵋ) plus regularity condition", "T(n) = Θ(f(n))"]
          ]},
          { kind: "example", title: "Apply Master theorem", problem: "Solve T(n) = 3T(n/2) + n log n.", steps: [
            "a = 3 and b = 2, so n^(log₂3) is the critical term.",
            "The non-recursive work is f(n) = n log n.",
            "Since log₂3 > 1, n log n = O(n^(log₂3 − ε)) for some ε > 0.",
            "This is Case 1."
          ], conclusion: "T(n) = Θ(n^(log₂3))." },
          { kind: "bullets", title: "When not to apply it blindly", items: [
            "T(n) = 2T(n/2) + n/log n is not covered by the three basic cases in this form.",
            "T(n) = T(n−1) + n is not a divide-by-b recurrence.",
            "Unequal subproblem sizes may need a recursion tree, substitution or Akra–Bazzi.",
            "For Case 3, verify the regularity condition; being polynomially larger is not the only requirement."
          ]}
        ]
      },
      {
        id: "recurrence-methods",
        title: "7. Other recurrence-solving methods",
        summary: "Use the method that matches the recurrence; always show enough working to justify the bound.",
        videos: [{"label":"MIT 6.006 — Recitation 5: Recursion Trees","url":"https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/recitation-5-recursion-trees-binary-search-trees/","use":"Reinforces expansion and level-by-level recurrence analysis."}],
        blocks: [
          { kind: "table", title: "Method selection", headers: ["Method", "Best use", "What to show"], rows: [
            ["Expansion / recursion tree", "Visualising level-by-level work", "Cost per level, depth and leaf cost"],
            ["Substitution / induction", "Proving a guessed bound", "Induction hypothesis, base and inductive step"],
            ["Master theorem", "Equal subproblems of size n/b", "a, b, f(n), critical term and case"],
            ["Akra–Bazzi", "Unequal fractional subproblems", "Equation for exponent and regularity assumptions"]
          ]},
          { kind: "example", title: "Expansion example", problem: "Solve T(n) = T(n/2) + n, with T(1) = 1.", steps: [
            "Expand: T(n) = n + T(n/2).",
            "Expand again: T(n) = n + n/2 + T(n/4).",
            "After k levels: T(n) = n(1 + 1/2 + … + 1/2ᵏ) + T(n/2ᵏ).",
            "There are Θ(log n) levels, but the geometric sum is bounded by 2n."
          ], conclusion: "T(n) = Θ(n)." },
          { kind: "bullets", title: "Proof-writing checklist", items: [
            "State the guessed or theorem-derived asymptotic bound.",
            "Show the recurrence and base condition.",
            "Justify why the chosen method applies.",
            "Do not omit the induction constants or regularity condition when required.",
            "Finish with Θ only when both upper and lower bounds have been established."
          ]}
        ]
      }
    ],
    examChecklist: [
      "Define n and the operation being counted before analysing code.",
      "For O, Ω and Θ proofs, state constants c (or c₁,c₂) and a threshold n₀.",
      "Do not confuse best/worst case with O/Ω notation.",
      "For loops, show the iteration count or summation, especially for nested dependent bounds.",
      "For recurrences, identify a, b, f(n) and the base case before solving.",
      "For Master theorem, calculate log_b(a), compare f(n) to n^(log_b a), and check the case conditions.",
      "If Master theorem does not apply, name and use an appropriate alternative method."
    ],
    sources: [
      { label: "CLRS, Introduction to Algorithms, 4th ed. — Chapters 2 and 4", url: "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/", use: "Formal definitions, algorithm analysis, divide-and-conquer and recurrence methods." },
      { label: "Abdul Bari — Algorithms lectures", url: "https://www.youtube.com/@abdul_bari", use: "Intuitive explanations and visual walkthroughs before reading formal proofs." },
      { label: "MIT 6.006 — Lecture notes and assignments", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/pages/lecture-notes/", use: "Alternative lecture explanations, worked examples and practice." },
      { label: "NPTEL — Data Structures and Algorithms", url: "https://www.nptel.ac.in/courses/106102064", use: "Structured university-level lecture sequence and supplementary explanations." },
      { label: "Kleinberg and Tardos — Algorithm Design", url: "https://www.pearson.com/en-us/subject-catalog/p/algorithm-design/P200000003259/9780321295354", use: "Proof intuition and problem-solving perspectives." }
    ]
  }
,

  {
    "id": "sorting-order-statistics",
    "title": "Sorting and Order Statistics",
    "subtitle": "Comparison sorting, partitioning, heapsort, linear-time sorting and selection.",
    "outcomes": [
      "Trace insertion sort, merge sort, quicksort and heapsort.",
      "Derive best, average and worst-case bounds.",
      "Explain stability, in-place sorting and comparison lower bounds.",
      "Choose a sorting method from input constraints.",
      "Find the kth smallest element without fully sorting."
    ],
    "sections": [
      {
        "id": "sort-choice",
        "title": "1. Choosing a sorting algorithm",
        "summary": "Start with input constraints; no algorithm is best in every situation.",
        "flow": {
          "title": "Sorting choice flowchart",
          "caption": "Check stability and memory requirements before deciding.",
          "steps": [
            "Need guaranteed O(n log n)?",
            "Merge sort or heapsort",
            "Need in-place average O(n log n)?",
            "Quicksort with safeguards",
            "Keys in a small integer range?",
            "Consider counting or radix sort"
          ]
        },
        "blocks": [
          {
            "kind": "table",
            "title": "Properties at a glance",
            "headers": [
              "Algorithm",
              "Best",
              "Average",
              "Worst",
              "Stable?",
              "Extra space"
            ],
            "rows": [
              [
                "Insertion",
                "Θ(n)",
                "Θ(n²)",
                "Θ(n²)",
                "Yes",
                "O(1)"
              ],
              [
                "Merge",
                "Θ(n log n)",
                "Θ(n log n)",
                "Θ(n log n)",
                "Yes",
                "O(n)"
              ],
              [
                "Quicksort",
                "Θ(n log n)",
                "Θ(n log n)",
                "Θ(n²)",
                "Usually no",
                "O(log n) average stack"
              ],
              [
                "Heapsort",
                "Θ(n log n)",
                "Θ(n log n)",
                "Θ(n log n)",
                "No",
                "O(1)"
              ],
              [
                "Counting",
                "Θ(n+k)",
                "Θ(n+k)",
                "Θ(n+k)",
                "Can be",
                "O(n+k)"
              ]
            ]
          },
          {
            "kind": "bullets",
            "title": "Questions to ask",
            "items": [
              "Must equal keys retain their original relative order? Require stability.",
              "Is auxiliary memory limited? Heapsort and in-place quicksort use little extra array space.",
              "Are keys integers in a known small range? Counting sort may be efficient.",
              "Is worst-case performance required? Prefer heapsort or merge sort."
            ]
          }
        ],
        "videos": [
          {
            "label": "Sorting algorithms comparison — Abdul Bari",
            "url": "https://www.youtube.com/results?search_query=Abdul+Bari+sorting+algorithms+comparison",
            "use": "Compare stability, memory and time complexity visually."
          }
        ]
      },
      {
        "id": "insertion-merge",
        "title": "2. Insertion sort and merge sort",
        "summary": "Insertion sort maintains a sorted prefix; merge sort recursively sorts halves and merges them.",
        "flow": {
          "title": "Merge sort flow",
          "caption": "Split until single elements remain, then merge sorted pieces upward.",
          "steps": [
            "Split input into two halves",
            "Recursively sort left half",
            "Recursively sort right half",
            "Merge both sorted halves",
            "Return sorted sequence"
          ]
        },
        "blocks": [
          {
            "kind": "code",
            "title": "Insertion sort pseudocode",
            "language": "text",
            "code": "for i = 1 to n-1:\n    key = A[i]\n    j = i - 1\n    while j >= 0 and A[j] > key:\n        A[j+1] = A[j]\n        j = j - 1\n    A[j+1] = key",
            "explanation": "At the start of iteration i, A[0..i-1] is sorted. Insert key into its correct place. Nearly sorted input is efficient; reverse order causes Θ(n²) shifts."
          },
          {
            "kind": "formula",
            "title": "Merge sort recurrence",
            "formula": "T(n) = 2T(n/2) + Θ(n)",
            "note": "Two half-size recursive calls plus linear merge work. Master theorem gives Θ(n log n)."
          },
          {
            "kind": "example",
            "title": "Trace insertion sort",
            "problem": "Sort [5, 2, 4, 1].",
            "steps": [
              "Insert 2 → [2,5,4,1].",
              "Insert 4 → [2,4,5,1].",
              "Insert 1 → [1,2,4,5]."
            ],
            "conclusion": "The sorted-prefix invariant is preserved after each pass."
          }
        ],
        "videos": [
          {
            "label": "Merge sort recursion and merge — visual walkthrough",
            "url": "https://www.youtube.com/results?search_query=merge+sort+recursion+merge+visual+walkthrough",
            "use": "Trace splitting and merging level by level."
          }
        ]
      },
      {
        "id": "quick-heap",
        "title": "3. Quicksort and heapsort",
        "summary": "Quicksort partitions around a pivot; heapsort repeatedly extracts the maximum from a max-heap.",
        "flow": {
          "title": "Quicksort partition",
          "caption": "The pivot reaches its final sorted position; recurse only on the two sides.",
          "steps": [
            "Choose a pivot",
            "Partition smaller and larger keys",
            "Pivot is now in final position",
            "Recurse on left partition",
            "Recurse on right partition"
          ]
        },
        "blocks": [
          {
            "kind": "formula",
            "title": "Quicksort recurrence",
            "formula": "T(n)=T(k)+T(n−k−1)+Θ(n)",
            "note": "Balanced partitions give Θ(n log n); repeated extreme partitions give Θ(n²). Random pivots give expected Θ(n log n)."
          },
          {
            "kind": "text",
            "title": "Heap representation",
            "body": "A binary heap is a complete binary tree stored in an array. For zero-based indexing: parent(i)=⌊(i−1)/2⌋, left(i)=2i+1, right(i)=2i+2. In a max-heap every parent is at least as large as its children."
          },
          {
            "kind": "code",
            "title": "Heapsort outline",
            "language": "text",
            "code": "BUILD-MAX-HEAP(A)\nfor end = n-1 down to 1:\n    swap A[0], A[end]\n    heap_size -= 1\n    MAX-HEAPIFY(A, 0)",
            "explanation": "Bottom-up BUILD-MAX-HEAP is Θ(n). Each extraction costs O(log n), so heapsort is Θ(n log n)."
          }
        ],
        "videos": [
          {
            "label": "Quicksort partition and heapsort heapify",
            "url": "https://www.youtube.com/results?search_query=quicksort+partition+heapsort+heapify+animation",
            "use": "Trace pivot placement, sift-up and sift-down."
          }
        ]
      },
      {
        "id": "linear-sort-lower-bound",
        "title": "4. Linear sorting and comparison lower bound",
        "summary": "Non-comparison sorts exploit key representation; comparison sorts have a general lower bound.",
        "flow": {
          "title": "Can we beat n log n?",
          "caption": "The comparison lower bound does not apply to every key model.",
          "steps": [
            "Does the algorithm only compare keys?",
            "Yes: worst-case Ω(n log n)",
            "Can keys be represented as bounded integers or digits?",
            "Exploit that structure",
            "Counting / radix / bucket sort may be linear"
          ]
        },
        "blocks": [
          {
            "kind": "table",
            "title": "Non-comparison sorting",
            "headers": [
              "Method",
              "Assumption",
              "Time",
              "Idea"
            ],
            "rows": [
              [
                "Counting",
                "Integer keys in 0..k",
                "Θ(n+k)",
                "Count occurrences and positions"
              ],
              [
                "Radix",
                "d digits; stable digit sort",
                "Θ(d(n+k))",
                "Sort digit by digit"
              ],
              [
                "Bucket",
                "Suitable input distribution",
                "Expected Θ(n)",
                "Sort within buckets"
              ]
            ]
          },
          {
            "kind": "formula",
            "title": "Decision-tree lower bound",
            "formula": "⌈log₂(n!)⌉ = Ω(n log n)",
            "note": "A comparison decision tree must distinguish n! input permutations; a binary tree of height h has at most 2^h leaves."
          },
          {
            "kind": "example",
            "title": "Why the lower bound holds",
            "problem": "Show why comparison sorting needs Ω(n log n).",
            "steps": [
              "There are n! possible permutations of distinct keys.",
              "A comparison tree needs at least n! leaves.",
              "Thus height h ≥ log₂(n!).",
              "Stirling's approximation gives log₂(n!)=Θ(n log n)."
            ],
            "conclusion": "Every comparison sort has worst-case Ω(n log n) comparisons."
          }
        ]
      },
      {
        "id": "selection",
        "title": "5. Selection and kth order statistics",
        "summary": "Selection finds the kth smallest key without sorting every element.",
        "flow": {
          "title": "Select a strategy",
          "caption": "Choose based on whether expected or guaranteed worst-case time is required.",
          "steps": [
            "Practical expected linear time?",
            "Randomized Quickselect",
            "Deterministic worst-case linear time?",
            "Median of medians",
            "Many order-statistic queries?",
            "Sort once or preprocess"
          ]
        },
        "blocks": [
          {
            "kind": "text",
            "title": "Quickselect",
            "body": "Partition around a pivot as in quicksort, but recurse only into the side containing rank k. Expected Θ(n); worst case Θ(n²)."
          },
          {
            "kind": "formula",
            "title": "Median of medians",
            "formula": "T(n) ≤ T(⌈n/5⌉)+T(7n/10+O(1))+Θ(n) = Θ(n)",
            "note": "Group keys in fives, find group medians, select their median as pivot, partition, and recurse into at most about 7n/10 elements."
          },
          {
            "kind": "example",
            "title": "Selection rank update",
            "problem": "After partition, the pivot is at one-based rank r.",
            "steps": [
              "If r=k, return the pivot.",
              "If r>k, recurse left with k unchanged.",
              "If r<k, recurse right with new rank k−r."
            ],
            "conclusion": "Always update k when elements before the target are discarded."
          }
        ]
      }
    ],
    "examChecklist": [
      "Trace insertion sort and merge levels.",
      "For quicksort, show pivot and partition result.",
      "Know heap indices, heapify, build-heap and extraction.",
      "Compare stability, space and best/average/worst bounds.",
      "State assumptions for counting, radix and bucket sort.",
      "For selection, update target rank after partition."
    ],
    "sources": [
      {
        "label": "CLRS, Introduction to Algorithms, 4th ed.",
        "url": "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
        "use": "Primary reference for sorting, selection and analysis."
      },
      {
        "label": "MIT 6.006 — Introduction to Algorithms",
        "url": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/pages/lecture-notes/",
        "use": "University lecture notes, worked examples and assignments."
      },
      {
        "label": "OpenDSA — Data Structures and Algorithms",
        "url": "https://opendsa-server.cs.vt.edu/",
        "use": "Interactive sorting and data-structure visualisations."
      }
    ]
  }
];
