export type DsaPlatform = "LeetCode" | "Codeforces";
export type DsaDifficulty = "Easy" | "Medium" | "Hard";
export type DsaPracticeQuestion = { id: string; title: string; platform: DsaPlatform; difficulty: DsaDifficulty; url: string };
export type DsaPracticeTopic = { id: string; title: string; description: string; questions: DsaPracticeQuestion[] };

type RawQuestion = [string, string, DsaDifficulty];
function lc(rows: RawQuestion[]): DsaPracticeQuestion[] {
  return rows.map(([title, slug, difficulty]) => ({ id: "lc-" + slug, title, platform: "LeetCode", difficulty, url: "https://leetcode.com/problems/" + slug + "/" }));
}
function cf(rows: [string, string, DsaDifficulty][]): DsaPracticeQuestion[] {
  return rows.map(([title, id, difficulty]) => ({ id: "cf-" + id, title, platform: "Codeforces", difficulty, url: "https://codeforces.com/problemset/problem/" + id.replace("-", "/") }));
}
function topic(id: string, title: string, description: string, leetcode: RawQuestion[], codeforces: [string, string, DsaDifficulty][]): DsaPracticeTopic {
  return { id, title, description, questions: [...lc(leetcode), ...cf(codeforces)].map((question) => ({ ...question, id: id + ":" + question.id })) };
}

export const dsaPracticeTopics: DsaPracticeTopic[] = [
  topic("asymptotic", "Asymptotic Analysis and Recurrences", "Build implementation fluency while practising loop patterns, binary search, recursion and divide-and-conquer reasoning.", [
    ["Binary Search","binary-search","Easy"],["Search Insert Position","search-insert-position","Easy"],["Sqrt(x)","sqrtx","Easy"],["Pow(x, n)","powx-n","Medium"],["Guess Number Higher or Lower","guess-number-higher-or-lower","Easy"],["Find Peak Element","find-peak-element","Medium"],["Search a 2D Matrix","search-a-2d-matrix","Medium"],["Koko Eating Bananas","koko-eating-bananas","Medium"],["Time Based Key-Value Store","time-based-key-value-store","Medium"],["Find Minimum in Rotated Sorted Array","find-minimum-in-rotated-sorted-array","Medium"],["Search in Rotated Sorted Array","search-in-rotated-sorted-array","Medium"],["Median of Two Sorted Arrays","median-of-two-sorted-arrays","Hard"],["Count Good Numbers","count-good-numbers","Medium"],["Sort an Array","sort-an-array","Medium"],["Maximum Subarray","maximum-subarray","Medium"]
  ], [
    ["Watermelon","4-A","Easy"],["Way Too Long Words","71-A","Easy"],["Team","231-A","Easy"],["Next Round","158-A","Easy"],["Bit++","282-A","Easy"],["Beautiful Matrix","263-A","Easy"],["Petya and Strings","112-A","Easy"],["Helpful Maths","339-A","Easy"],["Stones on the Table","266-A","Easy"],["Nearly Lucky Number","110-A","Easy"],["Word Capitalization","281-A","Easy"],["Lucky Division","122-A","Easy"],["Translation","41-A","Easy"],["Queue at the School","266-B","Easy"],["Presents","136-A","Easy"]
  ]),
  topic("sorting", "Sorting and Lower Bounds", "Practise comparison sorting, custom ordering, intervals, partitioning and inversion-style reasoning.", [
    ["Sort an Array","sort-an-array","Medium"],["Merge Sorted Array","merge-sorted-array","Easy"],["Sort Colors","sort-colors","Medium"],["Insertion Sort List","insertion-sort-list","Medium"],["Largest Number","largest-number","Medium"],["Kth Largest Element in an Array","kth-largest-element-in-an-array","Medium"],["Top K Frequent Elements","top-k-frequent-elements","Medium"],["Meeting Rooms","meeting-rooms","Easy"],["Meeting Rooms II","meeting-rooms-ii","Medium"],["Merge Intervals","merge-intervals","Medium"],["Non-overlapping Intervals","non-overlapping-intervals","Medium"],["Minimum Number of Arrows to Burst Balloons","minimum-number-of-arrows-to-burst-balloons","Medium"],["Relative Sort Array","relative-sort-array","Easy"],["Sort List","sort-list","Medium"],["Reverse Pairs","reverse-pairs","Hard"]
  ], [
    ["Helpful Maths","339-A","Easy"],["Twins","160-A","Easy"],["Dragons","230-A","Easy"],["Gravity Flip","405-A","Easy"],["Puzzles","337-A","Easy"],["Business Trip","149-A","Easy"],["Vanya and Lanterns","492-B","Easy"],["Sort the Array","451-B","Medium"],["Little Elephant and Bits","258-A","Easy"],["Array","300-A","Medium"],["Wrong Subtraction","977-A","Easy"],["Sereja and Suffixes","368-B","Medium"],["Sorting Railway Cars","605-A","Medium"],["Fox and Sorting","212-E","Hard"],["Inna and Dima","374-B","Medium"]
  ]),
  topic("selection", "Selection and Order Statistics", "Find kth elements, medians, quantiles and top-k results without fully sorting whenever possible.", [
    ["Kth Largest Element in an Array","kth-largest-element-in-an-array","Medium"],["Kth Smallest Element in a BST","kth-smallest-element-in-a-bst","Medium"],["Median of Two Sorted Arrays","median-of-two-sorted-arrays","Hard"],["Find K Pairs with Smallest Sums","find-k-pairs-with-smallest-sums","Medium"],["Top K Frequent Elements","top-k-frequent-elements","Medium"],["K Closest Points to Origin","k-closest-points-to-origin","Medium"],["Find Median from Data Stream","find-median-from-data-stream","Hard"],["Wiggle Sort II","wiggle-sort-ii","Medium"],["Smallest K LCCI","smallest-k-lcci","Medium"],["Kth Largest Element in a Stream","kth-largest-element-in-a-stream","Easy"],["Sort Characters By Frequency","sort-characters-by-frequency","Medium"],["Find Kth Bit in Nth Binary String","find-kth-bit-in-nth-binary-string","Medium"],["The K Weakest Rows in a Matrix","the-k-weakest-rows-in-a-matrix","Easy"],["Kth Missing Positive Number","kth-missing-positive-number","Easy"],["Random Pick with Weight","random-pick-with-weight","Medium"]
  ], [
    ["Queries about less or equal elements","600-B","Medium"],["K-th Not Divisible by n","1352-C","Easy"],["Ternary XOR","1328-C","Medium"],["K-th One","1520-F1","Hard"],["Kefa and Company","580-B","Medium"],["Interesting Drink","706-B","Easy"],["Median Smoothing","590-A","Medium"],["Worms","474-B","Easy"],["Books","279-B","Medium"],["Number of Ways","466-C","Medium"],["K-th Divisor","762-A","Easy"],["Consecutive Subsequence","977-F","Medium"],["Maximum Increase","702-A","Easy"],["Wrong Subtraction","977-A","Easy"],["Vanya and Lanterns","492-B","Easy"]
  ]),
  topic("linear", "Stacks, Queues, Linked Lists and Heaps", "Cover stack/queue operations, monotonic structures, linked-list manipulation and priority queues.", [
    ["Valid Parentheses","valid-parentheses","Easy"],["Min Stack","min-stack","Medium"],["Implement Queue using Stacks","implement-queue-using-stacks","Easy"],["Implement Stack using Queues","implement-stack-using-queues","Easy"],["Evaluate Reverse Polish Notation","evaluate-reverse-polish-notation","Medium"],["Daily Temperatures","daily-temperatures","Medium"],["Next Greater Element I","next-greater-element-i","Easy"],["Largest Rectangle in Histogram","largest-rectangle-in-histogram","Hard"],["Sliding Window Maximum","sliding-window-maximum","Hard"],["Reverse Linked List","reverse-linked-list","Easy"],["Merge Two Sorted Lists","merge-two-sorted-lists","Easy"],["Linked List Cycle","linked-list-cycle","Easy"],["Remove Nth Node From End of List","remove-nth-node-from-end-of-list","Medium"],["LRU Cache","lru-cache","Medium"],["Find Median from Data Stream","find-median-from-data-stream","Hard"]
  ], [
    ["Queue at the School","266-B","Easy"],["Police Recruits","427-A","Easy"],["Deque","1366-A","Medium"],["Pashmak and Flowers","459-B","Easy"],["Dreamoon and WiFi","476-B","Medium"],["Little Elephant and Array","220-B","Medium"],["T-primes","230-B","Easy"],["Books","279-B","Medium"],["Queue","91-B","Medium"],["Heap Operations","681-C","Medium"],["Kefa and First Steps","580-A","Easy"],["Petr and Book","139-A","Easy"],["Sereja and Dima","381-A","Easy"],["Fence","363-B","Easy"],["Propagating Tree","383-C","Hard"]
  ]),
  topic("hashing", "Hash Tables and Dictionaries", "Practise hash maps, sets, collision-style reasoning, frequency counting and lookup optimisation.", [
    ["Two Sum","two-sum","Easy"],["Contains Duplicate","contains-duplicate","Easy"],["Valid Anagram","valid-anagram","Easy"],["Group Anagrams","group-anagrams","Medium"],["Top K Frequent Elements","top-k-frequent-elements","Medium"],["Longest Consecutive Sequence","longest-consecutive-sequence","Medium"],["Subarray Sum Equals K","subarray-sum-equals-k","Medium"],["Isomorphic Strings","isomorphic-strings","Easy"],["Word Pattern","word-pattern","Easy"],["4Sum II","4sum-ii","Medium"],["Design HashMap","design-hashmap","Easy"],["Design HashSet","design-hashset","Easy"],["LRU Cache","lru-cache","Medium"],["Insert Delete GetRandom O(1)","insert-delete-getrandom-o1","Medium"],["Ransom Note","ransom-note","Easy"]
  ], [
    ["Registration System","4-C","Easy"],["Interesting Drink","706-B","Easy"],["Boy or Girl","236-A","Easy"],["Amusing Joke","141-A","Easy"],["Jeff and Periods","352-A","Easy"],["Wrong Subtraction","977-A","Easy"],["Sereja and Suffixes","368-B","Medium"],["Consecutive Subsequence","977-F","Medium"],["Little Elephant and Numbers","221-B","Medium"],["Pashmak and Flowers","459-B","Easy"],["Fox And Names","510-C","Medium"],["Good Number","365-A","Easy"],["Vanya and Lanterns","492-B","Easy"],["Dreamoon and WiFi","476-B","Medium"],["Powerful Array","86-D","Hard"]
  ]),
  topic("trees", "BST, AVL and Balanced Search Trees", "Work through tree traversals, BST operations, balanced-tree patterns, heaps and range-query structures.", [
    ["Maximum Depth of Binary Tree","maximum-depth-of-binary-tree","Easy"],["Invert Binary Tree","invert-binary-tree","Easy"],["Same Tree","same-tree","Easy"],["Binary Tree Level Order Traversal","binary-tree-level-order-traversal","Medium"],["Validate Binary Search Tree","validate-binary-search-tree","Medium"],["Kth Smallest Element in a BST","kth-smallest-element-in-a-bst","Medium"],["Lowest Common Ancestor of a BST","lowest-common-ancestor-of-a-binary-search-tree","Medium"],["Construct Binary Tree from Preorder and Inorder","construct-binary-tree-from-preorder-and-inorder-traversal","Medium"],["Binary Tree Right Side View","binary-tree-right-side-view","Medium"],["Serialize and Deserialize Binary Tree","serialize-and-deserialize-binary-tree","Hard"],["Balanced Binary Tree","balanced-binary-tree","Easy"],["Diameter of Binary Tree","diameter-of-binary-tree","Easy"],["Path Sum","path-sum","Easy"],["Implement Trie","implement-trie-prefix-tree","Medium"],["Find Median from Data Stream","find-median-from-data-stream","Hard"]
  ], [
    ["Xenia and Bit Operations","339-D","Medium"],["SUM and REPLACE","920-F","Hard"],["Heap Operations","681-C","Medium"],["Iva and Pav","1878-E","Medium"],["Equal Tree","1656-E","Medium"],["Circular RMQ","52-C","Hard"],["Sereja and Brackets","380-C","Hard"],["Powerful Array","86-D","Hard"],["Multiset","1354-D","Hard"],["Pashmak and Parmida's Problem","459-D","Hard"],["Lomsat gelral","600-E","Hard"],["Kefa and Company","580-B","Medium"],["Kuriyama Mirai's Stones","433-B","Easy"],["Xenia and Tree","342-E","Hard"],["Array and Operations","498-C","Hard"]
  ]),
  topic("greedy-dp", "Greedy Algorithms and Dynamic Programming", "Practise greedy-choice reasoning, interval scheduling, knapsack-style states, sequence DP and optimisation.", [
    ["Climbing Stairs","climbing-stairs","Easy"],["House Robber","house-robber","Medium"],["Coin Change","coin-change","Medium"],["Longest Increasing Subsequence","longest-increasing-subsequence","Medium"],["Longest Common Subsequence","longest-common-subsequence","Medium"],["Word Break","word-break","Medium"],["Unique Paths","unique-paths","Medium"],["Partition Equal Subset Sum","partition-equal-subset-sum","Medium"],["Maximum Product Subarray","maximum-product-subarray","Medium"],["Decode Ways","decode-ways","Medium"],["Jump Game","jump-game","Medium"],["Jump Game II","jump-game-ii","Medium"],["Gas Station","gas-station","Medium"],["Non-overlapping Intervals","non-overlapping-intervals","Medium"],["Burst Balloons","burst-balloons","Hard"]
  ], [
    ["Cut Ribbon","189-A","Easy"],["Worms","474-B","Easy"],["Kefa and Dishes","580-D","Hard"],["Vacations","698-A","Medium"],["Boredom","455-A","Medium"],["Hard Problem","706-C","Medium"],["Planar Reflections","1498-C","Medium"],["The Values You Can Make","687-C","Hard"],["Books","279-B","Medium"],["Petr and Book","139-A","Easy"],["Little Girl and Maximum Sum","276-C","Medium"],["Number of Ways","466-C","Medium"],["Sum of Round Numbers","1352-A","Easy"],["Fence","363-B","Easy"],["Consecutive Subsequence","977-F","Medium"]
  ]),
  topic("graphs", "Graphs, BFS/DFS, MST and Shortest Paths", "Practise graph representations, traversals, components, topological ordering, spanning trees and shortest paths.", [
    ["Number of Islands","number-of-islands","Medium"],["Clone Graph","clone-graph","Medium"],["Course Schedule","course-schedule","Medium"],["Course Schedule II","course-schedule-ii","Medium"],["Pacific Atlantic Water Flow","pacific-atlantic-water-flow","Medium"],["Rotting Oranges","rotting-oranges","Medium"],["Word Ladder","word-ladder","Hard"],["Network Delay Time","network-delay-time","Medium"],["Cheapest Flights Within K Stops","cheapest-flights-within-k-stops","Medium"],["Path With Minimum Effort","path-with-minimum-effort","Medium"],["Min Cost to Connect All Points","min-cost-to-connect-all-points","Medium"],["Redundant Connection","redundant-connection","Medium"],["Graph Valid Tree","graph-valid-tree","Medium"],["Accounts Merge","accounts-merge","Medium"],["Critical Connections in a Network","critical-connections-in-a-network","Hard"]
  ], [
    ["Fox And Two Dots","510-B","Medium"],["Two Buttons","520-B","Easy"],["Learning Languages","277-A","Easy"],["Cyclic Components","977-E","Medium"],["Kefa and Park","580-C","Medium"],["Party","115-A","Easy"],["Dijkstra?","20-C","Medium"],["Roads not only in Berland","25-D","Medium"],["Checkposts","427-C","Hard"],["Shortest Path","59-E","Hard"],["Fox And Names","510-C","Medium"],["Shichikuji and Power Grid","1245-D","Hard"],["Ice Skating","217-A","Easy"],["Duff in the Army","587-C","Hard"],["Journey","839-C","Medium"]
  ])
];


/**
 * Additional challenge set: 15 Medium/Hard problems per topic.
 * Kept separate from the starter set so the original curated questions remain intact.
 */
const challengeQuestions: Record<string, RawQuestion[]> = {
  asymptotic: [
    ["Find the Duplicate Number","find-the-duplicate-number","Medium"],
    ["Split Array Largest Sum","split-array-largest-sum","Hard"],
    ["Kth Smallest Number in Multiplication Table","kth-smallest-number-in-multiplication-table","Hard"],
    ["Maximum Value at a Given Index in a Bounded Array","maximum-value-at-a-given-index-in-a-bounded-array","Medium"],
    ["Minimum Number of Days to Make m Bouquets","minimum-number-of-days-to-make-m-bouquets","Medium"],
    ["Capacity To Ship Packages Within D Days","capacity-to-ship-packages-within-d-days","Medium"],
    ["Find in Mountain Array","find-in-mountain-array","Hard"],
    ["Median of Two Sorted Arrays","median-of-two-sorted-arrays","Hard"],
    ["Count of Smaller Numbers After Self","count-of-smaller-numbers-after-self","Hard"],
    ["Reverse Pairs","reverse-pairs","Hard"],
    ["Maximum Running Time of N Computers","maximum-running-time-of-n-computers","Hard"],
    ["Minimum Limit of Balls in a Bag","minimum-limit-of-balls-in-a-bag","Medium"],
    ["Kth Smallest Pair Distance","find-k-th-smallest-pair-distance","Hard"],
    ["Magnetic Force Between Two Balls","magnetic-force-between-two-balls","Medium"],
    ["Minimum Speed to Arrive on Time","minimum-speed-to-arrive-on-time","Medium"]
  ],
  sorting: [
    ["Count of Smaller Numbers After Self","count-of-smaller-numbers-after-self","Hard"],
    ["Reverse Pairs","reverse-pairs","Hard"],
    ["Create Sorted Array through Instructions","create-sorted-array-through-instructions","Hard"],
    ["Count of Range Sum","count-of-range-sum","Hard"],
    ["Maximum Gap","maximum-gap","Medium"],
    ["Sort an Array","sort-an-array","Medium"],
    ["Wiggle Sort II","wiggle-sort-ii","Medium"],
    ["Frequency Sort","sort-array-by-increasing-frequency","Easy"],
    ["Minimum Number of Moves to Make Array Continuous","minimum-number-of-moves-to-make-array-continuous","Hard"],
    ["Rank Transform of an Array","rank-transform-of-an-array","Easy"],
    ["Maximum Number of Events That Can Be Attended","maximum-number-of-events-that-can-be-attended","Medium"],
    ["Car Fleet","car-fleet","Medium"],
    ["Queue Reconstruction by Height","queue-reconstruction-by-height","Medium"],
    ["Largest Number","largest-number","Medium"],
    ["H-Index","h-index","Medium"]
  ],
  selection: [
    ["Find K-th Smallest Pair Distance","find-k-th-smallest-pair-distance","Hard"],
    ["Kth Smallest Element in a Sorted Matrix","kth-smallest-element-in-a-sorted-matrix","Medium"],
    ["Kth Smallest Prime Fraction","k-th-smallest-prime-fraction","Hard"],
    ["Find the K-Sum of an Array","find-the-k-sum-of-an-array","Hard"],
    ["Smallest Range Covering Elements from K Lists","smallest-range-covering-elements-from-k-lists","Hard"],
    ["Maximum Average Subarray II","maximum-average-subarray-ii","Hard"],
    ["Find K Closest Elements","find-k-closest-elements","Medium"],
    ["Kth Largest Element in a Stream","kth-largest-element-in-a-stream","Easy"],
    ["Find the Kth Largest Integer in the Array","find-the-kth-largest-integer-in-the-array","Medium"],
    ["Kth Smallest Number in Multiplication Table","kth-smallest-number-in-multiplication-table","Hard"],
    ["Top K Frequent Words","top-k-frequent-words","Medium"],
    ["Sort Characters By Frequency","sort-characters-by-frequency","Medium"],
    ["Maximum Subsequence Score","maximum-subsequence-score","Medium"],
    ["IPO","ipo","Hard"],
    ["Find Median from Data Stream","find-median-from-data-stream","Hard"]
  ],
  linear: [
    ["Trapping Rain Water","trapping-rain-water","Hard"],
    ["Basic Calculator","basic-calculator","Hard"],
    ["Basic Calculator II","basic-calculator-ii","Medium"],
    ["Remove Duplicate Letters","remove-duplicate-letters","Medium"],
    ["Maximum Frequency Stack","maximum-frequency-stack","Hard"],
    ["Online Stock Span","online-stock-span","Medium"],
    ["Sum of Subarray Minimums","sum-of-subarray-minimums","Medium"],
    ["Asteroid Collision","asteroid-collision","Medium"],
    ["Shortest Subarray with Sum at Least K","shortest-subarray-with-sum-at-least-k","Hard"],
    ["Reverse Nodes in k-Group","reverse-nodes-in-k-group","Hard"],
    ["Merge k Sorted Lists","merge-k-sorted-lists","Hard"],
    ["LFU Cache","lfu-cache","Hard"],
    ["Design Circular Deque","design-circular-deque","Medium"],
    ["Maximum of Minimum Values in All Subarrays","maximum-of-minimum-values-in-all-subarrays","Hard"],
    ["Sliding Window Maximum","sliding-window-maximum","Hard"]
  ],
  hashing: [
    ["Longest Duplicate Substring","longest-duplicate-substring","Hard"],
    ["Substring with Concatenation of All Words","substring-with-concatenation-of-all-words","Hard"],
    ["Minimum Window Substring","minimum-window-substring","Hard"],
    ["Longest Substring Without Repeating Characters","longest-substring-without-repeating-characters","Medium"],
    ["Longest Repeating Character Replacement","longest-repeating-character-replacement","Medium"],
    ["Find All Anagrams in a String","find-all-anagrams-in-a-string","Medium"],
    ["Minimum Number of Operations to Make Array Continuous","minimum-number-of-operations-to-make-array-continuous","Hard"],
    ["Design Underground System","design-underground-system","Medium"],
    ["Time Based Key-Value Store","time-based-key-value-store","Medium"],
    ["RandomizedSet","insert-delete-getrandom-o1","Medium"],
    ["Palindrome Pairs","palindrome-pairs","Hard"],
    ["Brick Wall","brick-wall","Medium"],
    ["Equal Row and Column Pairs","equal-row-and-column-pairs","Medium"],
    ["Count Number of Nice Subarrays","count-number-of-nice-subarrays","Medium"],
    ["Continuous Subarray Sum","continuous-subarray-sum","Medium"]
  ],
  trees: [
    ["Binary Tree Maximum Path Sum","binary-tree-maximum-path-sum","Hard"],
    ["Recover Binary Search Tree","recover-binary-search-tree","Medium"],
    ["Flatten Binary Tree to Linked List","flatten-binary-tree-to-linked-list","Medium"],
    ["Binary Tree Zigzag Level Order Traversal","binary-tree-zigzag-level-order-traversal","Medium"],
    ["All Nodes Distance K in Binary Tree","all-nodes-distance-k-in-binary-tree","Medium"],
    ["Path Sum III","path-sum-iii","Medium"],
    ["Count Complete Tree Nodes","count-complete-tree-nodes","Easy"],
    ["Unique Binary Search Trees II","unique-binary-search-trees-ii","Medium"],
    ["Construct Binary Tree from Inorder and Postorder","construct-binary-tree-from-inorder-and-postorder-traversal","Medium"],
    ["Maximum Width of Binary Tree","maximum-width-of-binary-tree","Medium"],
    ["Find Duplicate Subtrees","find-duplicate-subtrees","Medium"],
    ["Vertical Order Traversal of a Binary Tree","vertical-order-traversal-of-a-binary-tree","Hard"],
    ["Binary Tree Cameras","binary-tree-cameras","Hard"],
    ["Count of Smaller Numbers After Self","count-of-smaller-numbers-after-self","Hard"],
    ["Design Add and Search Words Data Structure","design-add-and-search-words-data-structure","Medium"]
  ],
  "greedy-dp": [
    ["Edit Distance","edit-distance","Medium"],
    ["Regular Expression Matching","regular-expression-matching","Hard"],
    ["Wildcard Matching","wildcard-matching","Hard"],
    ["Minimum Cost to Merge Stones","minimum-cost-to-merge-stones","Hard"],
    ["Cherry Pickup","cherry-pickup","Hard"],
    ["Best Time to Buy and Sell Stock III","best-time-to-buy-and-sell-stock-iii","Hard"],
    ["Best Time to Buy and Sell Stock IV","best-time-to-buy-and-sell-stock-iv","Hard"],
    ["Maximum Profit in Job Scheduling","maximum-profit-in-job-scheduling","Hard"],
    ["Minimum Difficulty of a Job Schedule","minimum-difficulty-of-a-job-schedule","Hard"],
    ["Russian Doll Envelopes","russian-doll-envelopes","Hard"],
    ["Longest String Chain","longest-string-chain","Medium"],
    ["Partition Array for Maximum Sum","partition-array-for-maximum-sum","Medium"],
    ["Maximum Length of Pair Chain","maximum-length-of-pair-chain","Medium"],
    ["Candy","candy","Hard"],
    ["Minimum Number of Refueling Stops","minimum-number-of-refueling-stops","Hard"]
  ],
  graphs: [
    ["Surrounded Regions","surrounded-regions","Medium"],
    ["Is Graph Bipartite?","is-graph-bipartite","Medium"],
    ["Minimum Height Trees","minimum-height-trees","Medium"],
    ["Reconstruct Itinerary","reconstruct-itinerary","Hard"],
    ["Alien Dictionary","alien-dictionary","Hard"],
    ["Swim in Rising Water","swim-in-rising-water","Hard"],
    ["Bricks Falling When Hit","bricks-falling-when-hit","Hard"],
    ["Making a Large Island","making-a-large-island","Hard"],
    ["Shortest Path Visiting All Nodes","shortest-path-visiting-all-nodes","Hard"],
    ["Bus Routes","bus-routes","Hard"],
    ["Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree","find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree","Hard"],
    ["Number of Ways to Arrive at Destination","number-of-ways-to-arrive-at-destination","Medium"],
    ["Path With Maximum Probability","path-with-maximum-probability","Medium"],
    ["Minimum Cost to Make at Least One Valid Path in a Grid","minimum-cost-to-make-at-least-one-valid-path-in-a-grid","Hard"],
    ["Parallel Courses III","parallel-courses-iii","Hard"]
  ]
};

for (const item of dsaPracticeTopics) {
  const additions = challengeQuestions[item.id] ?? [];
  item.questions.push(...lc(additions).map((question) => ({
    ...question,
    id: item.id + ":challenge:" + question.id
  })));
}

export const dsaPracticeQuestionCount = dsaPracticeTopics.reduce((sum, item) => sum + item.questions.length, 0);
