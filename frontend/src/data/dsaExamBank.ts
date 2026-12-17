export type ExamFormat = "mcq" | "blank";
export type ExamQuestion = {
  id: string;
  topicId: string;
  topic: string;
  format: ExamFormat;
  prompt: string;
  choices?: string[];
  answer: string;
  explanation: string;
  difficulty: "Hard";
};

type Draft = { prompt: string; answer: string; wrong: string[]; explanation: string };
type Builder = (v: number, i: number) => Draft;
const values = [7, 8, 9, 11, 13, 15, 17, 19, 23, 27, 31, 37, 41, 47, 53, 61, 67, 73, 79, 83, 89, 97, 101, 127, 257];
const fmt = (x: number) => String(x);
const builders: Record<string, { title: string; weight: number; build: Builder[] }> = {
  asymptotic: { title: "Asymptotic Analysis", weight: 10, build: [
    (n) => { const x=n*n+3*n, y=n*n*Math.log2(n); return {prompt:`An implementation performs ${n}^2 + 3${n} operations in one phase and n² log₂n in another. Which term determines the tight bound?`,answer:"Θ(n² log n)",wrong:["Θ(n²)","Θ(n log n)","Θ(n³)"],explanation:"The sum is dominated by n² log n; lower-order n² and n terms do not change the tight bound."}; },
    (n) => { const k=Math.ceil(Math.log2(n)); return {prompt:`A loop starts with i=1 and doubles i until i≥${n}. The body does Θ(i) work each iteration. What is the total work?`,answer:`Θ(${n})`,wrong:[`Θ(log ${n})`,`Θ(${n} log ${n})`,"Θ(n²)"],explanation:"The geometric sum 1+2+4+…+largest power below n is Θ(n), not Θ(n log n)."}; },
    (n) => { const k=Math.ceil(Math.log2(n)); return {prompt:`T(n)=2T(n/2)+n/log₂n for n>${n}, with T(1)=Θ(1). Which asymptotic class is correct?`,answer:"Θ(n log log n)",wrong:["Θ(n log n)","Θ(n)","Θ(n²)"],explanation:"At each recursion level the total non-recursive work is Θ(n/log(size)); summing over levels gives Θ(n log log n)."}; },
    (n) => ({prompt:`A binary search variant uses mid=floor((low+high)/2), but updates low=mid when A[mid]<x. For an absent x larger than every key in an array of length ${n}, what is the key defect?`,answer:"The interval may stop shrinking, causing an infinite loop",wrong:["It becomes Θ(n)","It skips the final element but always terminates","It requires a hash table"],explanation:"When mid equals low, assigning low=mid makes no progress. Use mid+1 for a half-open or closed interval invariant."}),
    (n) => ({prompt:`A recursive algorithm makes 3 calls on subproblems of size n/2 and does Θ(n) combine work. For n=${n}·2^k (k sufficiently large), what is its asymptotic time?`,answer:"Θ(n^log₂3)",wrong:["Θ(n log n)","Θ(n²)","Θ(n)"],explanation:"The recursion tree has 3^level leaves and a dominates f(n)=n because log₂3>1."})
  ]},
  sorting: { title: "Sorting", weight: 15, build: [
    (n) => ({prompt:`A stable sort is applied to records keyed by value. There are ${n} equal-key records with distinct original sequence numbers. What must stability preserve?`,answer:"The original relative order of equal-key records",wrong:["The original positions of all records","The order of unequal keys","The number of comparisons"],explanation:"Stability only constrains the relative order of records whose keys compare equal."}),
    (n) => ({prompt:`Bottom-up merge sort processes ${n} items. If n is not a power of two, what is the correct asymptotic comparison bound?`,answer:"Θ(n log n)",wrong:["Θ(n)","Θ(log² n)","Θ(n²)"],explanation:"Uneven final runs do not alter the Θ(n log n) total work."}),
    (n) => ({prompt:`A quicksort partition always chooses the first element as pivot. On already ascending distinct input of length ${n}, what happens?`,answer:"The partitions have sizes 0 and n−1 repeatedly; time is Θ(n²)",wrong:["Balanced partitions; Θ(n log n)","One partition pass; Θ(n)","It becomes stable"],explanation:"The pivot is always an extreme element, yielding maximally unbalanced recursion."}),
    (n) => ({prompt:`Counting sort receives ${n} integers, all in [−4, 6]. Which statement is correct?`,answer:"It can sort in Θ(n+k) time after offsetting keys, with k=11",wrong:["It needs Θ(n log n) comparisons","Negative keys make counting sort impossible","Its space must be Θ(n²)"],explanation:"Shift each key by the minimum value to index a count array of size max−min+1."}),
    (n) => ({prompt:`A max-heap is built from ${n} arbitrary keys using bottom-up heapify. What is the tight build time?`,answer:"Θ(n)",wrong:["Θ(n log n)","Θ(log n)","Θ(n²)"],explanation:"Most nodes are near the leaves and sift down only a few levels; the summed work is linear."})
  ]},
  selection: { title: "Selection and Order Statistics", weight: 10, build: [
    (n) => ({prompt:`Quickselect uses Lomuto partition and always chooses the last item as pivot. Input is already sorted and the requested rank is ${Math.floor(n/2)+1}. What is its worst-case time?`,answer:"Θ(n²)",wrong:["Θ(n) guaranteed","Θ(n log n)","Θ(log n)"],explanation:"Repeated extreme pivots remove only one element per partition, regardless of the target rank."}),
    (n) => ({prompt:`In a zero-indexed array, the ${n}-th smallest element is requested. Which index represents that rank?`,answer:fmt(n-1),wrong:[fmt(n),fmt(n+1),fmt(Math.floor(n/2))],explanation:"The 1-based rank r maps to zero-based index r−1."}),
    (n) => ({prompt:`A min-heap contains ${n} elements. You need the largest k elements, where k is small relative to n. Which approach gives O(n log k) time?`,answer:"Maintain a min-heap of size k while scanning all elements",wrong:["Extract-min k times","Sort the entire array","Use binary search on array indices"],explanation:"A size-k heap retains the largest k seen values; each item costs at most O(log k)."}),
    (n) => ({prompt:`A selection algorithm groups elements into groups of five, finds each group median, then recursively selects the median of medians. What does this guarantee?`,answer:"Worst-case linear-time selection",wrong:["Worst-case O(n log n) sorting","Expected linear time only","Stable partitioning"],explanation:"The pivot discards a constant fraction of elements in the worst case, yielding T(n)=T(n/5)+T(7n/10)+O(n)."}),
    (n) => ({prompt:`An array has many duplicate keys. A two-way partition sends keys equal to pivot repeatedly to one side. What is the likely consequence for quickselect?`,answer:"Severely unbalanced partitions and potentially quadratic time",wrong:["Guaranteed linear time","The algorithm becomes stable","The duplicates are automatically removed"],explanation:"Three-way partitioning separates less-than, equal-to and greater-than regions and avoids repeatedly processing equal keys."})
  ]},
  linear: { title: "Linear Data Structures", weight: 10, build: [
    (n) => ({prompt:`A stack receives PUSH(1), PUSH(2), POP(), PUSH(3), POP(), POP(). What is the returned pop sequence?`,answer:"2, 3, 1",wrong:["1, 2, 3","2, 1, 3","3, 2, 1"],explanation:"A stack is LIFO: the most recently pushed item is removed first."}),
    (n) => ({prompt:`A circular queue has capacity ${n}; front= ${n-2}, rear=${n-1}, and one item is dequeued. Where is the next enqueue position?`,answer:"Index 0 after wraparound",wrong:[fmt(n-1),"Index 1","The queue must be resized"],explanation:"Circular indexing uses (index+1) mod capacity. The freed slot at the beginning can be reused."}),
    (n) => ({prompt:`A singly linked list has ${n} nodes. You are given only a pointer to a non-tail node x. How can x be deleted in O(1)?`,answer:"Copy the successor's data into x and bypass the successor",wrong:["Find the predecessor from the head","Set x to null","Reverse the entire list"],explanation:"This trick works only when x has a successor; it cannot delete the tail node."}),
    (n) => ({prompt:`A dynamic array doubles capacity when full. Across ${n} append operations, what is the amortized cost per append?`,answer:"Θ(1)",wrong:["Θ(log n)","Θ(n)","Θ(n log n)"],explanation:"Geometric resizing makes total copied elements O(n), even though an individual resize costs Θ(n)."}),
    (n) => ({prompt:`A monotonic decreasing stack processes ${n} values to find the next greater element. What is the total time?`,answer:"Θ(n)",wrong:["Θ(n log n)","Θ(n²)","Θ(log n)"],explanation:"Each element is pushed once and popped at most once, so total stack operations are linear."})
  ]},
  trees: { title: "Trees, Heaps and Search Structures", weight: 15, build: [
    (n) => ({prompt:`A BST is built by inserting already sorted distinct keys in increasing order (${n} keys). What is its height in edges?`,answer:fmt(n-1),wrong:[fmt(Math.ceil(Math.log2(n))),fmt(n),fmt(1)],explanation:"Every key becomes the right child of the previous key, producing a chain."}),
    (n) => ({prompt:`A binary heap is stored in a zero-indexed array. For a node at index i=${n}, what is its left-child index?`,answer:fmt(2*n+1),wrong:[fmt(2*n),fmt(Math.floor((n-1)/2)),fmt(2*n+2)],explanation:"For zero-based heap arrays, left(i)=2i+1 and right(i)=2i+2."}),
    (n) => ({prompt:`A BST contains duplicate keys and the implementation sends equal keys to the right. Which invariant must search/deletion preserve?`,answer:"Left subtree keys are < node; right subtree keys are ≥ node",wrong:["Both subtrees must be strictly greater","Equal keys can appear on either side without a rule","The tree must remain complete"],explanation:"The duplicate policy is part of the BST ordering invariant and must be applied consistently."}),
    (n) => ({prompt:`An AVL node has left-subtree height ${n%2===0?4:5} and right-subtree height ${n%2===0?2:2}. What condition triggers rebalancing?`,answer:"The absolute balance factor exceeds 1",wrong:["The node has two children","The total number of nodes is odd","The root is not a leaf"],explanation:"AVL balance requires the height difference of each node's subtrees to be at most one."}),
    (n) => ({prompt:`A complete binary tree has ${n} nodes. What is the asymptotic height?`,answer:"Θ(log n)",wrong:["Θ(1)","Θ(√n)","Θ(n)"],explanation:"Completeness keeps all levels full except possibly the last, so height is logarithmic."})
  ]},
  hashing: { title: "Hashing and Dictionaries", weight: 10, build: [
    (n) => ({prompt:`A hash table has ${n} stored keys and 2n buckets. What is its load factor α?`,answer:"1/2",wrong:["2","n²","1"],explanation:"Load factor is number of stored keys divided by table capacity."}),
    (n) => ({prompt:`Linear probing inserts keys into a table of size ${n}. A deletion marks a slot as truly empty rather than a tombstone. What can break?`,answer:"A later search may stop early and miss a key beyond the deleted slot",wrong:["Insertion becomes impossible","The hash function becomes non-deterministic","All keys move automatically"],explanation:"A search must distinguish never-used slots from deleted slots; tombstones preserve probe chains."}),
    (n) => ({prompt:`With uniform hashing and separate chaining, expected search time is expressed using load factor α. Which is the usual bound?`,answer:"Θ(1+α)",wrong:["Θ(log α)","Θ(nα)","Θ(α²)"],explanation:"Expected chain length is proportional to α, plus constant hashing and bucket access."}),
    (n) => ({prompt:`A table of capacity ${n} uses h(k)=k mod ${n}. Keys are all multiples of ${n}. What happens?`,answer:"They all collide into the same initial bucket",wrong:["They distribute uniformly","The table has no collisions","The load factor becomes zero"],explanation:"A poor hash function can map structured keys to one bucket; expected O(1) assumptions no longer hold."}),
    (n) => ({prompt:`Open addressing reaches load factor α close to 1. What generally happens to probe lengths?`,answer:"They rise sharply, especially for unsuccessful searches",wrong:["They approach zero","They remain constant for every key distribution","The table behaves exactly like chaining"],explanation:"As empty slots become scarce, probe sequences grow and clustering becomes more severe."})
  ]},
  "greedy-dp": { title: "Greedy Algorithms and Dynamic Programming", weight: 15, build: [
    (n) => ({prompt:`For interval scheduling, two compatible activities have the same finish time. Why is choosing either one safe under the standard earliest-finish greedy rule?`,answer:"They leave the same remaining time boundary for later compatible activities",wrong:["The activity with longer duration is always optimal","Ties imply the entire instance has one solution","Greedy works only if all start times are distinct"],explanation:"The exchange argument depends on the finish boundary, not which tied activity is selected."}),
    (n) => ({prompt:`A knapsack instance permits taking fractions of items. Which greedy key is optimal?`,answer:"Value-to-weight ratio in descending order",wrong:["Absolute value descending","Weight ascending","Value minus weight descending"],explanation:"For fractional knapsack, exchange arguments prove that taking the best remaining value density is optimal; this fails for 0/1 knapsack."}),
    (n) => ({prompt:`A DP state dp[i][w] means best value using first i items and capacity w. For 0/1 knapsack, why must the take transition use row i−1?`,answer:"To prevent using the same item more than once",wrong:["To allow unlimited copies","To sort items by weight","To make the recurrence greedy"],explanation:"Using dp[i][w−weight] in a forward unbounded recurrence can reuse item i; 0/1 transitions come from the previous item row."}),
    (n) => ({prompt:`For LIS, the tails array stores the smallest tail for each subsequence length. Which search finds the first tail ≥ x for a strictly increasing subsequence?`,answer:"Lower bound",wrong:["Upper bound","Linear search from the end only","Hash lookup"],explanation:"Replacing the first tail ≥ x maintains strictly increasing subsequences; upper bound is used for non-decreasing variants."}),
    (n) => ({prompt:`A recursive DP has ${n} distinct states, each scanning up to n transitions. What is the time bound with memoization?`,answer:"O(n²)",wrong:["O(n)","O(2ⁿ) necessarily","O(log n)"],explanation:"Each state is evaluated once, but its transition scan still costs O(n)."})
  ]},
  graphs: { title: "Graph Algorithms", weight: 15, build: [
    (n) => ({prompt:`Dijkstra is run on a directed graph with ${n} vertices and one negative edge, but no negative cycle. Is its greedy finalization guarantee valid?`,answer:"No; a finalized distance may later improve through the negative edge",wrong:["Yes, because negative cycles are absent","Yes, if the graph is connected","Only the source distance is affected"],explanation:"Dijkstra requires non-negative edge weights. Bellman–Ford handles negative edges and detects reachable negative cycles."}),
    (n) => ({prompt:`Kahn's topological sort removes fewer than all ${n} vertices. What does that prove?`,answer:"The directed graph contains a cycle",wrong:["The graph is disconnected","The graph has a negative edge","The graph is necessarily a tree"],explanation:"A non-empty remainder with no zero-indegree vertex contains a directed cycle."}),
    (n) => ({prompt:`In Kruskal's algorithm, an edge joins two vertices already in the same DSU component. What should happen?`,answer:"Reject the edge because it creates a cycle",wrong:["Accept it if it is the lightest edge","Decrease its weight","Restart sorting"],explanation:"An MST is acyclic; DSU detects whether an edge connects distinct components."}),
    (n) => ({prompt:`BFS is used on a graph where every edge has weight ${n%3===0?0:1}. What shortest-path property holds?`,answer:"BFS finds minimum-edge-count paths when all edges have equal non-negative weight",wrong:["BFS handles arbitrary positive weights","BFS always beats Dijkstra","BFS detects all negative cycles"],explanation:"BFS minimizes number of edges; equal edge weights make this equivalent to minimum total weight."}),
    (n) => ({prompt:`Bellman–Ford performs V−1 full relaxation passes. Why can one extra pass detect a reachable negative cycle?`,answer:"A reachable negative cycle permits another distance decrease after any simple path-length bound",wrong:["Every graph must change on pass V","It detects undirected cycles only","It checks whether the graph is connected"],explanation:"Without a reachable negative cycle, a shortest simple path uses at most V−1 edges; further improvement implies a reachable negative cycle."})
  ]}
};

function makeChoices(answer: string, wrong: string[], i: number): string[] {
  const options = [answer, ...wrong.slice(0, 3)];
  const shift = (i * 7) % 4;
  return options.map((_, j) => options[(j + shift) % 4]);
}
function buildBank(): ExamQuestion[] {
  const all: ExamQuestion[] = [];
  for (const [topicId, config] of Object.entries(builders)) {
    for (let i = 0; i < 125; i++) {
      const v = values[i % values.length];
      const draft = config.build[i % config.build.length](v, i);
      const format: ExamFormat = i % 4 === 3 ? "blank" : "mcq";
      const choices = makeChoices(draft.answer, draft.wrong, i);
      all.push({
        id: topicId + "-revision-" + String(i + 1).padStart(3, "0"),
        topicId,
        topic: config.title,
        format,
        prompt: format === "blank" ? draft.prompt + " Fill in the exact result or property." : draft.prompt,
        ...(format === "mcq" ? { choices } : {}),
        answer: draft.answer,
        explanation: draft.explanation,
        difficulty: "Hard",
      });
    }
  }
  return all;
}
export const dsaExamBank: ExamQuestion[] = buildBank();
export const dsaExamWeights: Record<string, number> = Object.fromEntries(
  Object.entries(builders).map(([id, item]) => [id, item.weight])
);
