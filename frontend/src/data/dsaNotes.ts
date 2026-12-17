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
,

  {
    "id": "linear-structures",
    "title": "Linear Data Structures",
    "subtitle": "Represent sequences with arrays and linked lists; use stacks and queues to control access order.",
    "outcomes": [
      "Compare arrays and linked lists.",
      "Trace insertion, deletion and traversal.",
      "Explain stack and queue invariants.",
      "Choose a structure for a given access pattern."
    ],
    "sections": [
      {
        "id": "arrays-lists",
        "title": "1. Arrays and linked lists",
        "summary": "Arrays offer fast indexed access; linked lists offer pointer-based updates when the location is known.",
        "flow": {
          "title": "Choose a representation",
          "caption": "Consider the operations the application performs most often.",
          "steps": [
            "Need fast random access?",
            "Array / dynamic array",
            "Frequent local insertion with node reference?",
            "Linked list",
            "Need compact storage and cache locality?",
            "Array is often preferable"
          ]
        },
        "blocks": [
          {
            "kind": "table",
            "title": "Operation costs",
            "headers": [
              "Operation",
              "Array",
              "Singly linked list"
            ],
            "rows": [
              [
                "Access i",
                "O(1)",
                "O(n)"
              ],
              [
                "Search unsorted",
                "O(n)",
                "O(n)"
              ],
              [
                "Insert at head",
                "O(n) shifting",
                "O(1)"
              ],
              [
                "Insert after known node",
                "O(n) shifting",
                "O(1)"
              ],
              [
                "Append",
                "O(1) amortised",
                "O(n), or O(1) with tail"
              ]
            ]
          },
          {
            "kind": "code",
            "title": "Insert at linked-list head",
            "language": "text",
            "code": "new.next = head\nhead = new",
            "explanation": "Two pointer updates. The new node becomes the first node."
          },
          {
            "kind": "example",
            "title": "Delete after predecessor p",
            "problem": "Remove q immediately after p.",
            "steps": [
              "q = p.next",
              "If q exists, set p.next = q.next.",
              "Release q if explicit deallocation is required."
            ],
            "conclusion": "Deletion is O(1) once predecessor p is known; finding p may cost O(n)."
          }
        ]
      },
      {
        "id": "stacks",
        "title": "2. Stacks",
        "summary": "A stack is LIFO: last in, first out. All normal operations occur at the top.",
        "flow": {
          "title": "Stack operations",
          "caption": "Track the top pointer or array index.",
          "steps": [
            "PUSH(x): add x at top",
            "PEEK(): inspect top",
            "POP(): remove top",
            "POP on empty stack? Underflow"
          ]
        },
        "blocks": [
          {
            "kind": "bullets",
            "title": "Core operations",
            "items": [
              "push(x): insert at top.",
              "pop(): remove and return top.",
              "peek(): read top without removing it.",
              "isEmpty(): test whether elements remain."
            ]
          },
          {
            "kind": "formula",
            "title": "Operation cost",
            "formula": "push, pop, peek = O(1)",
            "note": "With dynamic-array resizing, append is O(1) amortised."
          },
          {
            "kind": "text",
            "title": "Applications",
            "body": "Function-call stack, recursion, balanced brackets, undo, depth-first search and expression evaluation."
          },
          {
            "kind": "example",
            "title": "Balanced brackets",
            "problem": "Check {[()]}.",
            "steps": [
              "Push each opening bracket.",
              "For a closing bracket, stack must be non-empty and top must match.",
              "Pop the matching opener.",
              "At the end, stack must be empty."
            ],
            "conclusion": "The sequence is balanced."
          }
        ]
      },
      {
        "id": "queues",
        "title": "3. Queues, circular queues and deques",
        "summary": "A queue is FIFO: first in, first out. Circular indexing reuses array slots.",
        "flow": {
          "title": "Queue lifecycle",
          "caption": "Maintain front and rear indices.",
          "steps": [
            "ENQUEUE(x): insert at rear",
            "DEQUEUE(): remove front",
            "FRONT(): inspect next item",
            "Empty dequeue? Underflow"
          ]
        },
        "blocks": [
          {
            "kind": "bullets",
            "title": "Queue variants",
            "items": [
              "Circular queue: wraps indices modulo capacity.",
              "Deque: insertion and deletion at both ends.",
              "Priority queue: removes by priority, commonly implemented using a heap."
            ]
          },
          {
            "kind": "formula",
            "title": "Circular index",
            "formula": "next = (index + 1) mod capacity",
            "note": "Modulo arithmetic wraps the index to zero after the last array slot."
          },
          {
            "kind": "example",
            "title": "Wrap-around",
            "problem": "Capacity 5; rear is at index 4.",
            "steps": [
              "Compute (4+1) mod 5.",
              "The result is 0.",
              "Insert at index 0 if the queue is not full."
            ],
            "conclusion": "No shifting of all elements is needed after dequeue."
          },
          {
            "kind": "text",
            "title": "Applications",
            "body": "Breadth-first search, task scheduling, producer-consumer buffers, printers and packet handling."
          }
        ]
      }
    ],
    "examChecklist": [
      "State whether a location is already known or must be searched for.",
      "Draw pointer changes for linked-list updates.",
      "Distinguish stack LIFO from queue FIFO.",
      "Use modulo arithmetic for circular queues.",
      "Mention amortised cost for dynamic-array resizing."
    ],
    "sources": [
      {
        "label": "CLRS, Introduction to Algorithms, 4th ed.",
        "url": "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
        "use": "Primary reference for algorithm design, analysis and correctness."
      },
      {
        "label": "MIT 6.006 — Introduction to Algorithms",
        "url": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/pages/lecture-notes/",
        "use": "University lecture notes, worked examples and assignments."
      },
      {
        "label": "OpenDSA — Data Structures and Algorithms",
        "url": "https://opendsa-server.cs.vt.edu/",
        "use": "Interactive data-structure visualisations and practice."
      },
      {
        "label": "Abdul Bari — Algorithms lectures",
        "url": "https://www.youtube.com/@abdul_bari",
        "use": "Intuition-first explanations and algorithm walkthroughs."
      }
    ]
  },
  {
    "id": "trees-heaps-search",
    "title": "Trees, Heaps and Search Structures",
    "subtitle": "Use hierarchical structures for ordered search, priority access and balanced operations.",
    "outcomes": [
      "Trace tree traversals.",
      "Analyse BST search, insertion and deletion.",
      "Maintain heap shape and order.",
      "Explain balanced-tree height guarantees."
    ],
    "sections": [
      {
        "id": "traversals",
        "title": "1. Tree terminology and traversals",
        "summary": "Traversal order determines when each node is processed.",
        "flow": {
          "title": "Depth-first traversal flow",
          "caption": "For left subtree L, root N and right subtree R:",
          "steps": [
            "Preorder: N → L → R",
            "Inorder: L → N → R",
            "Postorder: L → R → N",
            "Level order: breadth-first by depth"
          ]
        },
        "blocks": [
          {
            "kind": "text",
            "title": "Vocabulary",
            "body": "Root, parent, child, sibling, leaf, internal node, depth, height, subtree and degree. A binary tree has at most two children per node."
          },
          {
            "kind": "example",
            "title": "Traversal example",
            "problem": "Root 4; left child 2 with children 1 and 3; right child 6.",
            "steps": [
              "Preorder: 4, 2, 1, 3, 6.",
              "Inorder: 1, 2, 3, 4, 6.",
              "Postorder: 1, 3, 2, 6, 4.",
              "Level order: 4, 2, 6, 1, 3."
            ],
            "conclusion": "Inorder traversal of a BST returns keys in sorted order."
          },
          {
            "kind": "formula",
            "title": "Binary-tree size",
            "formula": "Maximum nodes at height h = 2^(h+1)−1",
            "note": "A tree with n nodes has n−1 edges. A path-shaped tree can have height n−1."
          }
        ]
      },
      {
        "id": "bst",
        "title": "2. Binary search trees",
        "summary": "A BST stores smaller keys in the left subtree and larger keys in the right subtree; define a duplicate-key policy.",
        "flow": {
          "title": "BST search decision",
          "caption": "Each comparison selects one subtree.",
          "steps": [
            "Compare target with current key",
            "Equal? Return node",
            "Smaller? Move left",
            "Larger? Move right",
            "Null reached? Not found"
          ]
        },
        "blocks": [
          {
            "kind": "code",
            "title": "BST search",
            "language": "text",
            "code": "while x != NIL and key != x.key:\n    if key < x.key: x = x.left\n    else: x = x.right\nreturn x",
            "explanation": "Each step descends one level. Time is O(h), where h is tree height."
          },
          {
            "kind": "bullets",
            "title": "Deletion cases",
            "items": [
              "Leaf: remove directly.",
              "One child: link parent to the child.",
              "Two children: replace with inorder successor (minimum in right subtree) or predecessor, then delete that node from its old location."
            ]
          },
          {
            "kind": "formula",
            "title": "BST operation cost",
            "formula": "Search / insert / delete = O(h)",
            "note": "Balanced height is Θ(log n); a degenerate chain has Θ(n) height."
          },
          {
            "kind": "example",
            "title": "Sorted insertion",
            "problem": "Insert 1, 2, 3, 4 into an ordinary BST.",
            "steps": [
              "1 is root.",
              "2 goes right of 1.",
              "3 goes right of 2.",
              "4 goes right of 3."
            ],
            "conclusion": "The tree becomes a chain; operations can degrade to Θ(n)."
          }
        ]
      },
      {
        "id": "heaps",
        "title": "3. Binary heaps and priority queues",
        "summary": "A heap is a complete binary tree with a local heap-order property; it is not fully sorted.",
        "flow": {
          "title": "Extract maximum",
          "caption": "Remove root and restore heap order.",
          "steps": [
            "Save root maximum",
            "Move last leaf to root",
            "Shrink heap size",
            "Sift down the new root",
            "Return saved maximum"
          ]
        },
        "blocks": [
          {
            "kind": "bullets",
            "title": "Max-heap invariant",
            "items": [
              "Every parent key is at least as large as its children.",
              "The tree is complete: the last level fills left to right.",
              "Maximum is at root; the remaining array is not globally sorted."
            ]
          },
          {
            "kind": "formula",
            "title": "Heap costs",
            "formula": "peek O(1); insert O(log n); extract-max O(log n); build-heap O(n)",
            "note": "Sift operations travel at most the height. Bottom-up build-heap is linear because most nodes are near leaves."
          },
          {
            "kind": "table",
            "title": "Array indices (0-based)",
            "headers": [
              "Relationship",
              "Index"
            ],
            "rows": [
              [
                "Parent",
                "⌊(i−1)/2⌋"
              ],
              [
                "Left child",
                "2i+1"
              ],
              [
                "Right child",
                "2i+2"
              ]
            ]
          },
          {
            "kind": "example",
            "title": "Insert into max-heap",
            "problem": "Insert 17 where its parent is 12.",
            "steps": [
              "Place 17 at next free leaf.",
              "Compare with parent 12.",
              "Swap upward because 17 is larger.",
              "Continue until parent is larger or node becomes root."
            ],
            "conclusion": "Sift-up restores heap order."
          }
        ]
      },
      {
        "id": "balanced",
        "title": "4. AVL and red-black trees",
        "summary": "Self-balancing trees prevent the BST from becoming a long chain.",
        "flow": {
          "title": "Rebalance after update",
          "caption": "Update metadata, detect a violated invariant, then repair locally.",
          "steps": [
            "Insert / delete as in BST",
            "Update heights or colours",
            "Check balance invariant",
            "Rotate / recolour if needed",
            "Preserve logarithmic height"
          ]
        },
        "blocks": [
          {
            "kind": "table",
            "title": "AVL versus red-black",
            "headers": [
              "Feature",
              "AVL",
              "Red-black"
            ],
            "rows": [
              [
                "Balance",
                "Subtree heights differ by ≤1",
                "Colour rules constrain root-to-leaf paths"
              ],
              [
                "Height",
                "O(log n), stricter balance",
                "O(log n), looser balance"
              ],
              [
                "Typical trade-off",
                "Fast lookup",
                "Often fewer update rotations"
              ]
            ]
          },
          {
            "kind": "formula",
            "title": "AVL balance factor",
            "formula": "BF(node)=height(left)−height(right)",
            "note": "Every node must have balance factor −1, 0 or +1."
          },
          {
            "kind": "bullets",
            "title": "AVL rotation cases",
            "items": [
              "LL: right rotation at unbalanced node.",
              "RR: left rotation at unbalanced node.",
              "LR: left rotate child, then right rotate node.",
              "RL: right rotate child, then left rotate node."
            ]
          },
          {
            "kind": "bullets",
            "title": "Red-black invariants",
            "items": [
              "Every node is red or black; root black; NIL leaves black.",
              "A red node cannot have a red child.",
              "Every path from a node to descendant NIL leaves has equal black height."
            ]
          }
        ]
      }
    ],
    "examChecklist": [
      "Draw traversals in requested order.",
      "Use successor/predecessor correctly in BST deletion.",
      "State BST cost as O(h) before assuming balance.",
      "Know why sorted insertion degenerates an ordinary BST.",
      "Distinguish heap completeness from heap order.",
      "Identify AVL rotations from the first unbalanced ancestor."
    ],
    "sources": [
      {
        "label": "CLRS, Introduction to Algorithms, 4th ed.",
        "url": "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
        "use": "Primary reference for algorithm design, analysis and correctness."
      },
      {
        "label": "MIT 6.006 — Introduction to Algorithms",
        "url": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/pages/lecture-notes/",
        "use": "University lecture notes, worked examples and assignments."
      },
      {
        "label": "OpenDSA — Data Structures and Algorithms",
        "url": "https://opendsa-server.cs.vt.edu/",
        "use": "Interactive data-structure visualisations and practice."
      },
      {
        "label": "Abdul Bari — Algorithms lectures",
        "url": "https://www.youtube.com/@abdul_bari",
        "use": "Intuition-first explanations and algorithm walkthroughs."
      }
    ]
  },
  {
    "id": "hashing-dictionaries",
    "title": "Hashing and Dictionaries",
    "subtitle": "Map keys to table positions and resolve collisions while controlling load factor.",
    "outcomes": [
      "Explain hash functions and load factor.",
      "Trace chaining and open addressing.",
      "Compare probing strategies.",
      "Distinguish expected, amortised and worst-case costs."
    ],
    "sections": [
      {
        "id": "hash-basics",
        "title": "1. Hash functions and load factor",
        "summary": "A hash function maps a key to a table index; different keys may collide.",
        "flow": {
          "title": "Hash lookup flow",
          "caption": "Hashing finds a bucket or probe sequence; equality confirms the key.",
          "steps": [
            "Receive key k",
            "Compute h(k)",
            "Inspect bucket / probe sequence",
            "Key found? Return value",
            "Otherwise continue or report absent"
          ]
        },
        "blocks": [
          {
            "kind": "formula",
            "title": "Load factor",
            "formula": "α = n / m",
            "note": "n is stored keys; m is table slots. Chaining allows α>1; open addressing requires α<1."
          },
          {
            "kind": "bullets",
            "title": "Good hash function",
            "items": [
              "Deterministic for a fixed table configuration.",
              "Distributes likely keys uniformly.",
              "Fast to compute and uses relevant key information.",
              "Collisions are unavoidable when key universe exceeds table size."
            ]
          },
          {
            "kind": "example",
            "title": "Modulo hash",
            "problem": "m=11, h(k)=k mod 11; find slot for 42.",
            "steps": [
              "42 mod 11 = 9.",
              "The key maps to index 9.",
              "Check that slot for a collision."
            ],
            "conclusion": "h(42)=9; the slot may already be occupied."
          }
        ]
      },
      {
        "id": "chaining",
        "title": "2. Separate chaining",
        "summary": "Each table slot stores a collection of keys that hash to that index.",
        "flow": {
          "title": "Insert with chaining",
          "caption": "Colliding keys share a bucket.",
          "steps": [
            "Compute h(k)",
            "Go to bucket h(k)",
            "Check for existing key",
            "Update value or add entry",
            "Return"
          ]
        },
        "blocks": [
          {
            "kind": "text",
            "title": "Expected cost",
            "body": "With uniform hashing and load factor α, expected operation cost is O(1+α). If α is bounded, expected O(1). Worst case is O(n) if all keys collide."
          },
          {
            "kind": "example",
            "title": "Collision trace",
            "problem": "m=5 and h(k)=k mod 5. Insert 12, 7, 22.",
            "steps": [
              "12 maps to bucket 2.",
              "7 maps to bucket 2; chain now has 12 and 7.",
              "22 also maps to bucket 2."
            ],
            "conclusion": "All keys share one chain; searching may inspect multiple entries."
          },
          {
            "kind": "bullets",
            "title": "Deletion",
            "items": [
              "Remove the key from its bucket.",
              "Locating it takes expected O(1+α); removal is constant time once the node is located."
            ]
          }
        ]
      },
      {
        "id": "open-addressing",
        "title": "3. Open addressing and probing",
        "summary": "All keys live in the table; collisions trigger a probe sequence.",
        "flow": {
          "title": "Probe sequence",
          "caption": "Continue until key is found, an unused slot is reached, or table is exhausted.",
          "steps": [
            "Compute initial hash",
            "Slot occupied by another key?",
            "Try next probe position",
            "Repeat probe rule",
            "Empty → insert; match → found"
          ]
        },
        "blocks": [
          {
            "kind": "table",
            "title": "Probe methods",
            "headers": [
              "Method",
              "Formula",
              "Issue"
            ],
            "rows": [
              [
                "Linear",
                "(h(k)+i) mod m",
                "Primary clustering"
              ],
              [
                "Quadratic",
                "(h(k)+c₁i+c₂i²) mod m",
                "May not visit every slot"
              ],
              [
                "Double hashing",
                "(h₁(k)+i·h₂(k)) mod m",
                "Good spread with suitable parameters"
              ]
            ]
          },
          {
            "kind": "example",
            "title": "Linear probing",
            "problem": "m=7, h(k)=k mod 7. Insert 10, 17, 24.",
            "steps": [
              "10 maps to 3; place at 3.",
              "17 maps to 3, then 4; place at 4.",
              "24 probes 3, 4, then 5."
            ],
            "conclusion": "A contiguous run at 3–5 illustrates primary clustering."
          },
          {
            "kind": "bullets",
            "title": "Deletion warning",
            "items": [
              "Do not mark a deleted slot as never-used empty; a search could stop too early.",
              "Use a DELETED tombstone so searches continue through the probe chain.",
              "Resize / rehash when load factor becomes too high."
            ]
          }
        ]
      },
      {
        "id": "hash-performance",
        "title": "4. Resizing and complexity",
        "summary": "Hash operations are expected constant time under distribution assumptions, not guaranteed constant time for every input.",
        "flow": {
          "title": "Resize workflow",
          "caption": "Geometric growth spreads occasional rehash costs over many insertions.",
          "steps": [
            "Insert key",
            "Update α=n/m",
            "Threshold exceeded?",
            "Allocate larger table",
            "Rehash every stored key"
          ]
        },
        "blocks": [
          {
            "kind": "formula",
            "title": "Chaining expected cost",
            "formula": "E[operation] = O(1+α)",
            "note": "Assumes a suitably uniform hash distribution. Worst-case collision patterns remain linear."
          },
          {
            "kind": "text",
            "title": "Amortised resizing",
            "body": "Rehashing costs O(n). If capacity doubles geometrically, total cost over n insertions is O(n), so insertion is O(1) amortised."
          },
          {
            "kind": "bullets",
            "title": "Exam checklist",
            "items": [
              "Calculate every hash index first.",
              "Show the full probe sequence.",
              "Use current table size for modulo.",
              "Distinguish expected, amortised and worst-case bounds.",
              "State assumptions behind expected O(1)."
            ]
          }
        ]
      }
    ],
    "examChecklist": [
      "Calculate hash indices accurately.",
      "Trace collisions and probes in order.",
      "Know primary clustering in linear probing.",
      "Use tombstones for open-addressing deletion.",
      "Calculate α=n/m and explain its effect.",
      "Do not claim worst-case O(1) for ordinary hashing."
    ],
    "sources": [
      {
        "label": "CLRS, Introduction to Algorithms, 4th ed.",
        "url": "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
        "use": "Primary reference for algorithm design, analysis and correctness."
      },
      {
        "label": "MIT 6.006 — Introduction to Algorithms",
        "url": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/pages/lecture-notes/",
        "use": "University lecture notes, worked examples and assignments."
      },
      {
        "label": "OpenDSA — Data Structures and Algorithms",
        "url": "https://opendsa-server.cs.vt.edu/",
        "use": "Interactive data-structure visualisations and practice."
      },
      {
        "label": "Abdul Bari — Algorithms lectures",
        "url": "https://www.youtube.com/@abdul_bari",
        "use": "Intuition-first explanations and algorithm walkthroughs."
      }
    ]
  },
  {
    "id": "algorithm-design",
    "title": "Algorithm Design: Divide-and-Conquer, Greedy and Dynamic Programming",
    "subtitle": "Recognise problem structure and choose a design paradigm with a correctness argument.",
    "outcomes": [
      "Break problems into smaller instances using divide-and-conquer.",
      "Prove greedy choices using exchange arguments or cut properties.",
      "Identify optimal substructure and overlapping DP subproblems.",
      "Construct recurrences, tables and reconstruction steps."
    ],
    "sections": [
      {
        "id": "divide-conquer",
        "title": "1. Divide-and-conquer",
        "summary": "Solve smaller instances, combine their answers and analyse the recurrence.",
        "flow": {
          "title": "Divide-and-conquer template",
          "caption": "Show all three stages in the algorithm and correctness proof.",
          "steps": [
            "Divide into smaller subproblems",
            "Conquer each recursively",
            "Combine their answers",
            "Handle base case",
            "Analyse recurrence"
          ]
        },
        "blocks": [
          {
            "kind": "text",
            "title": "Examples",
            "body": "Merge sort splits and merges; binary search discards half the interval; Karatsuba and closest-pair use more advanced divide-and-conquer."
          },
          {
            "kind": "formula",
            "title": "Generic recurrence",
            "formula": "T(n)=aT(n/b)+f(n)",
            "note": "a recursive subproblems of size n/b plus f(n) non-recursive work. Include a base case."
          },
          {
            "kind": "bullets",
            "title": "Correctness proof",
            "items": [
              "Base case: prove smallest instances are correct.",
              "Induction hypothesis: assume recursive calls solve smaller instances correctly.",
              "Combine: show their answers produce the correct original answer."
            ]
          }
        ]
      },
      {
        "id": "greedy",
        "title": "2. Greedy algorithms",
        "summary": "A greedy algorithm commits to a locally best choice; correctness requires a safe-choice proof.",
        "flow": {
          "title": "Greedy reasoning",
          "caption": "A plausible local choice is not a proof of global optimality.",
          "steps": [
            "Define feasible choices",
            "Choose local candidate",
            "Prove safe-choice property",
            "Reduce remaining problem",
            "Repeat"
          ]
        },
        "blocks": [
          {
            "kind": "text",
            "title": "Required structure",
            "body": "Greedy-choice property: some optimal solution begins with the greedy choice. Optimal substructure: after that choice, the remaining problem has the same optimisation structure."
          },
          {
            "kind": "example",
            "title": "Activity selection",
            "problem": "Choose the maximum number of non-overlapping intervals.",
            "steps": [
              "Sort activities by increasing finish time.",
              "Choose the earliest-finishing compatible activity.",
              "Discard activities that overlap it.",
              "Repeat on remaining activities."
            ],
            "conclusion": "Earliest-finish-time greedy is optimal: exchange the first activity of an optimal solution for the earliest finisher without reducing the number selected."
          },
          {
            "kind": "text",
            "title": "MST connection",
            "body": "Kruskal selects the lightest edge that does not create a cycle. The cut property explains why a light edge crossing a respecting cut is safe."
          },
          {
            "kind": "bullets",
            "title": "Warning",
            "items": [
              "A local choice can block a global optimum.",
              "Test small counterexamples before trusting a rule.",
              "Use an exchange argument, cut property or explicit safe-choice theorem."
            ]
          }
        ]
      },
      {
        "id": "dynamic-programming",
        "title": "3. Dynamic programming",
        "summary": "DP stores solutions to overlapping subproblems so each state is computed once.",
        "flow": {
          "title": "DP pipeline",
          "caption": "Define the state and recurrence before coding.",
          "steps": [
            "Define state",
            "Identify transitions / choices",
            "Write recurrence and base cases",
            "Choose memoization or tabulation",
            "Compute in dependency order",
            "Reconstruct solution if needed"
          ]
        },
        "blocks": [
          {
            "kind": "bullets",
            "title": "When DP is promising",
            "items": [
              "Optimal substructure: an optimal answer is built from optimal smaller answers.",
              "Overlapping subproblems: the same states recur repeatedly.",
              "A state must contain enough information to make future decisions independent of earlier history."
            ]
          },
          {
            "kind": "formula",
            "title": "Fibonacci",
            "formula": "F(0)=0, F(1)=1; F(n)=F(n−1)+F(n−2)",
            "note": "Naive recursion repeats work exponentially. Memoization / tabulation computes each state once in O(n) time."
          },
          {
            "kind": "table",
            "title": "Memoization vs tabulation",
            "headers": [
              "Memoization",
              "Tabulation"
            ],
            "rows": [
              [
                "Top-down recursion",
                "Bottom-up iteration"
              ],
              [
                "Compute on demand",
                "Fill states in order"
              ],
              [
                "Uses call stack",
                "Usually avoids recursion stack"
              ],
              [
                "Can skip unused states",
                "May fill every table state"
              ]
            ]
          },
          {
            "kind": "example",
            "title": "0/1 knapsack state",
            "problem": "DP[i][w] = best value using first i items with capacity w.",
            "steps": [
              "If item i is too heavy: DP[i][w]=DP[i−1][w].",
              "Otherwise take max(DP[i−1][w], value[i]+DP[i−1][w−weight[i]]).",
              "Base row and capacity-zero column are 0."
            ],
            "conclusion": "There are O(nW) states and O(1) work per state: O(nW) time, pseudo-polynomial in W."
          }
        ]
      },
      {
        "id": "paradigm-choice",
        "title": "4. Choosing and proving a paradigm",
        "summary": "Problem structure guides the design technique; the choice still needs a correctness argument.",
        "flow": {
          "title": "Paradigm decision guide",
          "caption": "Use this to decide what property to investigate, not as a substitute for proof.",
          "steps": [
            "Independent smaller pieces?",
            "Consider divide-and-conquer",
            "Safe local choice?",
            "Consider greedy",
            "Overlapping states and optimal substructure?",
            "Consider dynamic programming"
          ]
        },
        "blocks": [
          {
            "kind": "table",
            "title": "Compare paradigms",
            "headers": [
              "Paradigm",
              "Subproblem relationship",
              "Proof evidence"
            ],
            "rows": [
              [
                "Divide-and-conquer",
                "Often independent recursive pieces",
                "Induction and combine step"
              ],
              [
                "Greedy",
                "Commits to safe choice",
                "Exchange argument / cut property"
              ],
              [
                "Dynamic programming",
                "Overlapping states reused",
                "State recurrence and induction"
              ]
            ]
          },
          {
            "kind": "bullets",
            "title": "Complete exam answer",
            "items": [
              "Define input and objective.",
              "Describe algorithm and state.",
              "Prove correctness with induction, exchange argument or DP proof.",
              "Analyse time and auxiliary space.",
              "Mention assumptions and edge cases."
            ]
          }
        ]
      }
    ],
    "examChecklist": [
      "For divide-and-conquer, identify a, b and f(n).",
      "For greedy, prove the safe-choice property.",
      "For DP, define state in words before recurrence.",
      "List base cases and evaluation order.",
      "Compute time from number of states × work per state.",
      "Explain reconstruction when the actual solution is required."
    ],
    "sources": [
      {
        "label": "CLRS, Introduction to Algorithms, 4th ed.",
        "url": "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
        "use": "Primary reference for algorithm design, analysis and correctness."
      },
      {
        "label": "MIT 6.006 — Introduction to Algorithms",
        "url": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/pages/lecture-notes/",
        "use": "University lecture notes, worked examples and assignments."
      },
      {
        "label": "OpenDSA — Data Structures and Algorithms",
        "url": "https://opendsa-server.cs.vt.edu/",
        "use": "Interactive data-structure visualisations and practice."
      },
      {
        "label": "Abdul Bari — Algorithms lectures",
        "url": "https://www.youtube.com/@abdul_bari",
        "use": "Intuition-first explanations and algorithm walkthroughs."
      }
    ]
  },
  {
    "id": "graph-algorithms",
    "title": "Graph Algorithms",
    "subtitle": "Represent graphs, traverse them, and solve connectivity, spanning-tree and shortest-path problems.",
    "outcomes": [
      "Choose adjacency lists or matrices based on graph density.",
      "Trace BFS and DFS.",
      "Use topological ordering on DAGs.",
      "Apply Kruskal or Prim for MSTs.",
      "Choose Dijkstra or Bellman–Ford for shortest paths."
    ],
    "sections": [
      {
        "id": "graph-model",
        "title": "1. Graph models and representations",
        "summary": "A graph G=(V,E) contains vertices and edges; directedness, weights and density affect algorithm choice.",
        "flow": {
          "title": "Choose representation",
          "caption": "Let V be vertices and E be edges.",
          "steps": [
            "Sparse: E much smaller than V²?",
            "Adjacency list O(V+E) space",
            "Dense: E near V²?",
            "Adjacency matrix O(V²) space",
            "Need O(1) edge test?",
            "Matrix is convenient"
          ]
        },
        "blocks": [
          {
            "kind": "text",
            "title": "Vocabulary",
            "body": "Directed / undirected, weighted / unweighted, path, cycle, connected component, degree, indegree, outdegree and DAG."
          },
          {
            "kind": "table",
            "title": "Representations",
            "headers": [
              "Representation",
              "Space",
              "Edge lookup",
              "Iterate neighbours"
            ],
            "rows": [
              [
                "Adjacency list",
                "O(V+E)",
                "O(deg(u))",
                "O(deg(u))"
              ],
              [
                "Adjacency matrix",
                "O(V²)",
                "O(1)",
                "O(V)"
              ]
            ]
          },
          {
            "kind": "bullets",
            "title": "Input conventions",
            "items": [
              "Undirected edge {u,v}: store in both adjacency lists.",
              "Directed edge u→v: store v in u's outgoing list.",
              "For weighted graphs, store neighbour and weight.",
              "Clarify connectedness and whether negative weights exist."
            ]
          }
        ]
      },
      {
        "id": "bfs-dfs",
        "title": "2. Breadth-first and depth-first search",
        "summary": "BFS explores distance layers using a queue; DFS follows a path deeply using recursion or a stack.",
        "flow": {
          "title": "BFS traversal",
          "caption": "BFS finds shortest paths by edge count in unweighted graphs.",
          "steps": [
            "Mark source visited and enqueue",
            "Dequeue vertex u",
            "Visit each unvisited neighbour v",
            "Set dist[v]=dist[u]+1 and parent[v]=u",
            "Enqueue v and repeat"
          ]
        },
        "blocks": [
          {
            "kind": "formula",
            "title": "Traversal complexity",
            "formula": "BFS = O(V+E); DFS = O(V+E)",
            "note": "With adjacency lists, each vertex is discovered once and each edge entry is examined a constant number of times."
          },
          {
            "kind": "example",
            "title": "BFS distances",
            "problem": "Edges A-B, A-C, B-D, C-E. Start at A.",
            "steps": [
              "A has distance 0.",
              "B and C are discovered at distance 1.",
              "D and E are discovered at distance 2."
            ],
            "conclusion": "BFS returns shortest edge-count distances because it processes nondecreasing distance layers."
          },
          {
            "kind": "text",
            "title": "DFS applications",
            "body": "Connected components, cycle detection, topological sorting, strongly connected components and discovery/finish-time reasoning."
          },
          {
            "kind": "bullets",
            "title": "Common mistakes",
            "items": [
              "Mark visited when enqueued / discovered.",
              "BFS shortest paths apply to unweighted or equal-weight edges.",
              "A traversal from one source may not visit disconnected components."
            ]
          }
        ]
      },
      {
        "id": "topological",
        "title": "3. Topological sorting and DAGs",
        "summary": "A topological order places each vertex before all vertices it points to; it exists iff a directed graph is acyclic.",
        "flow": {
          "title": "Kahn's algorithm",
          "caption": "Repeatedly remove a vertex with indegree zero.",
          "steps": [
            "Compute indegrees",
            "Queue all zero-indegree vertices",
            "Remove one and append to order",
            "Decrease outgoing neighbours' indegrees",
            "Enqueue newly-zero vertices",
            "Fewer than V outputs? Cycle exists"
          ]
        },
        "blocks": [
          {
            "kind": "text",
            "title": "DFS alternative",
            "body": "Run DFS and push each vertex onto a stack when it finishes. Reverse finishing order to obtain a topological order for a DAG."
          },
          {
            "kind": "formula",
            "title": "Complexity",
            "formula": "O(V+E)",
            "note": "Both Kahn's algorithm and DFS-based methods examine vertices and edges linearly."
          },
          {
            "kind": "bullets",
            "title": "Applications",
            "items": [
              "Course prerequisite scheduling.",
              "Build systems and dependency resolution.",
              "Tasks with precedence constraints."
            ]
          }
        ]
      },
      {
        "id": "mst",
        "title": "4. Minimum spanning trees",
        "summary": "For a connected weighted undirected graph, an MST connects all vertices with minimum total weight and no cycles.",
        "flow": {
          "title": "Kruskal's algorithm",
          "caption": "Choose light edges while avoiding cycles.",
          "steps": [
            "Sort edges by weight",
            "Start each vertex in its own component",
            "Consider next lightest edge",
            "Different components? Add and union",
            "Same component? Skip",
            "Stop after V−1 edges"
          ]
        },
        "blocks": [
          {
            "kind": "text",
            "title": "Kruskal",
            "body": "Sort edges and use disjoint-set union to test whether endpoints are already connected. Typical complexity O(E log E), dominated by sorting."
          },
          {
            "kind": "text",
            "title": "Prim",
            "body": "Grow one tree from a start vertex; repeatedly add the minimum edge crossing from the tree to an unvisited vertex. With a binary heap and adjacency lists: O(E log V)."
          },
          {
            "kind": "example",
            "title": "Kruskal trace",
            "problem": "Edges AB=1, BC=2, AC=3, CD=4.",
            "steps": [
              "Take AB (1).",
              "Take BC (2).",
              "Skip AC (3): it creates a cycle.",
              "Take CD (4)."
            ],
            "conclusion": "MST edges AB, BC, CD; total weight 7."
          },
          {
            "kind": "text",
            "title": "Cut property",
            "body": "A lightest edge crossing a cut that respects already chosen edges is safe to add to some MST. This justifies the greedy step."
          }
        ]
      },
      {
        "id": "shortest-paths",
        "title": "5. Shortest paths: Dijkstra and Bellman–Ford",
        "summary": "Choose by edge-weight assumptions. Dijkstra requires nonnegative edge weights.",
        "flow": {
          "title": "Shortest-path decision tree",
          "caption": "Check edge weights before selecting an algorithm.",
          "steps": [
            "Unweighted / equal-weight edges?",
            "Use BFS",
            "Weighted and all nonnegative?",
            "Use Dijkstra",
            "Negative edges possible?",
            "Use Bellman–Ford"
          ]
        },
        "blocks": [
          {
            "kind": "text",
            "title": "Dijkstra",
            "body": "Repeatedly finalise the unvisited vertex with minimum tentative distance, then relax its outgoing edges. Correct with nonnegative weights."
          },
          {
            "kind": "text",
            "title": "Bellman–Ford",
            "body": "Relax every edge V−1 times. A further possible relaxation indicates a reachable negative-weight cycle. Supports negative edges."
          },
          {
            "kind": "formula",
            "title": "Complexities",
            "formula": "Dijkstra O((V+E) log V) with binary heap; Bellman–Ford O(VE).",
            "note": "Exact Dijkstra bound depends on priority-queue implementation."
          },
          {
            "kind": "example",
            "title": "Relaxation",
            "problem": "d[u]=4, edge u→v weight 3, current d[v]=10.",
            "steps": [
              "Candidate through u is 4+3=7.",
              "Since 7<10, update d[v]=7.",
              "Set parent[v]=u."
            ],
            "conclusion": "Relaxation improves a tentative distance when a shorter path is found."
          },
          {
            "kind": "bullets",
            "title": "Exam traps",
            "items": [
              "Dijkstra is not generally correct with negative edges.",
              "A reachable negative cycle makes shortest-path values undefined for affected vertices.",
              "Bellman–Ford uses V−1 passes plus a cycle-detection pass."
            ]
          }
        ]
      }
    ],
    "examChecklist": [
      "State graph directedness, weights and connectivity.",
      "For BFS, show queue, visited set, distance and parent.",
      "For DFS, follow specified neighbour order if given.",
      "A directed cycle prevents a topological ordering.",
      "For MST, justify accepted/rejected edges and sum weights.",
      "Never use Dijkstra when negative edges are allowed."
    ],
    "sources": [
      {
        "label": "CLRS, Introduction to Algorithms, 4th ed.",
        "url": "https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/",
        "use": "Primary reference for algorithm design, analysis and correctness."
      },
      {
        "label": "MIT 6.006 — Introduction to Algorithms",
        "url": "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/pages/lecture-notes/",
        "use": "University lecture notes, worked examples and assignments."
      },
      {
        "label": "OpenDSA — Data Structures and Algorithms",
        "url": "https://opendsa-server.cs.vt.edu/",
        "use": "Interactive data-structure visualisations and practice."
      },
      {
        "label": "Abdul Bari — Algorithms lectures",
        "url": "https://www.youtube.com/@abdul_bari",
        "use": "Intuition-first explanations and algorithm walkthroughs."
      }
    ]
  }
];
