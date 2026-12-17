import type { DsaNoteSection } from "./dsaNotes";

/**
 * Extended teaching material layered on top of the concise chapter guides.
 * Keep this separate so the core chapter map stays easy to maintain.
 */
export const dsaDeepDive: Record<string, DsaNoteSection[]> = {
  "asymptotic": [
    {
      id: "asymptotic-proof-toolkit",
      title: "8. A toolkit for proving asymptotic bounds",
      summary: "Turn a comparison into a short mathematical proof instead of relying on visual intuition.",
      flow: { title: "Proof workflow", caption: "Use the definition first; limits are a shortcut only when they are easy to evaluate.", steps: ["Write f(n) and proposed g(n)", "Identify the ratio f(n)/g(n)", "Find a constant bound for all sufficiently large n", "Choose a valid threshold n₀", "State O, Ω or Θ explicitly"] },
      blocks: [
        { kind: "text", title: "Dominant terms and inequalities", body: "To prove f(n)=O(g(n)), you need one constant c and one threshold n₀ such that f(n)≤cg(n) thereafter. The constants may be loose: the goal is a valid eventual bound, not the smallest possible c. For polynomials with nonnegative coefficients, the highest-degree term usually dominates because n^j≤n^k for n≥1 whenever j≤k. For expressions involving logarithms or exponentials, compare growth using standard limits or known hierarchy results." },
        { kind: "example", title: "A complete upper-bound proof", problem: "Prove 5n log₂n + 12n + 40 = O(n log n).", steps: ["Assume n≥2, so log₂n≥1 and therefore n≤n log₂n.", "Also n log₂n≥2, so 40≤20n log₂n.", "Thus 5n log₂n+12n+40 ≤ (5+12+20)n log₂n.", "Choose c=37 and n₀=2."], conclusion: "The expression is O(n log n). The exact constant is unimportant; the inequality and threshold are what make the proof valid." },
        { kind: "example", title: "Use a ratio to compare growth", problem: "Compare n² and n²+n log n.", steps: ["Divide the second expression by n²: 1+(log n)/n.", "Since (log n)/n tends to 0, the ratio tends to 1.", "The two functions are therefore within constant factors for sufficiently large n."], conclusion: "n²+n log n = Θ(n²). A lower-order term can matter for small inputs without changing asymptotic growth." },
        { kind: "bullets", title: "Proof habits that earn clarity", items: ["State the domain, usually n≥1 or n≥2, before using inequalities.", "Do not silently discard negative terms if doing so would invalidate an upper or lower bound.", "A limit of f/g equal to a positive finite constant proves Θ; a limit of zero proves f=o(g).", "If a limit is difficult, use algebraic inequalities or a standard growth hierarchy.", "Use little-o and little-omega only when a strict asymptotic separation is intended."] }
      ]
    },
    {
      id: "amortized-and-space",
      title: "9. Space complexity and amortized intuition",
      summary: "Distinguish memory used by one execution from the average cost over a sequence of operations.",
      blocks: [
        { kind: "text", title: "Auxiliary space", body: "Total space includes the input representation and all additional memory. Auxiliary space counts only the extra memory attributable to the algorithm. An iterative scan may use Θ(1) auxiliary space, while a recursive divide-and-conquer routine can use Θ(log n) call-stack space even if its merge buffer is counted separately. State the convention used in an answer. For recursion, count the maximum number of simultaneously active calls, not the total number of calls made." },
        { kind: "table", title: "Typical space costs", headers: ["Technique", "Typical auxiliary space", "Reason"], rows: [["Iterative array scan", "Θ(1)", "A fixed number of variables"], ["Recursive binary search", "Θ(log n)", "One active call per halving level"], ["Merge sort", "Θ(n) plus Θ(log n) stack", "Temporary merge array and recursion"], ["BFS", "O(V)", "Queue and visited/distance arrays"], ["DFS", "O(V)", "Visited array and recursion/explicit stack"]] },
        { kind: "text", title: "Amortized analysis in one idea", body: "Worst-case cost of a single operation and amortized cost over a sequence answer different questions. A dynamic array append is usually constant time, but occasionally resizing copies Θ(n) elements. If capacity doubles, expensive resizes are separated by many cheap appends. Across m appends, total copying is O(m), so the amortized cost per append is O(1). This is a guarantee over every operation sequence of the stated length, not a probabilistic average." },
        { kind: "example", title: "Why doubling gives constant amortized append", problem: "A dynamic array starts with capacity 1 and doubles when full. Append m items.", steps: ["Ordinary appends write one item each: m writes.", "Resizes copy 1+2+4+…+2^k items, where 2^k is less than or comparable to m.", "The geometric sum is less than 2m.", "Total writes plus copies are bounded by a constant multiple of m."], conclusion: "The total cost of m appends is O(m), hence O(1) amortized cost per append, although one particular append can cost Θ(n)." }
      ]
    }
  ],
  "sorting-order-statistics": [
    {
      id: "sorting-design-and-traces",
      title: "6. Sorting algorithms: mechanics, traces and invariants",
      summary: "Understand what each algorithm maintains while it sorts, not only its final complexity.",
      flow: { title: "Choose a sorting approach", caption: "Start with constraints: input size, memory, stability and worst-case guarantees.", steps: ["Need simple in-place sort for small input? Consider insertion sort", "Need guaranteed O(n log n) comparison sorting? Consider heapsort or mergesort", "Need fast average in-place sorting? Consider randomized quicksort", "Keys from a small integer range? Consider counting or radix sort", "Need stable output? Check the algorithm's stability"] },
      blocks: [
        { kind: "text", title: "The loop invariant behind insertion sort", body: "Insertion sort grows a sorted prefix. At the start of iteration i, the subarray A[0..i−1] is sorted and contains exactly the elements originally found in those positions. The algorithm stores A[i] as key, shifts larger prefix elements one position right, and inserts key into the gap. The invariant is preserved because shifting does not change the multiset of elements; after insertion the prefix is sorted and one element longer. When the loop ends, the whole array is sorted." },
        { kind: "code", title: "Insertion sort", language: "text", code: "for i = 1 to n - 1:\n    key = A[i]\n    j = i - 1\n    while j >= 0 and A[j] > key:\n        A[j + 1] = A[j]\n        j = j - 1\n    A[j + 1] = key", explanation: "Best case is Θ(n) when the array is already sorted. Worst case is Θ(n²) for reverse order because each new key shifts across the whole prefix. It is in-place and stable when the comparison is strictly > rather than ≥." },
        { kind: "example", title: "Trace insertion sort", problem: "Sort [5, 2, 4, 6, 1].", steps: ["Insert 2 into [5] → [2, 5, 4, 6, 1].", "Insert 4 into [2, 5] → [2, 4, 5, 6, 1].", "Insert 6: prefix already fits → [2, 4, 5, 6, 1].", "Insert 1 by shifting all four prefix values → [1, 2, 4, 5, 6]."], conclusion: "The sorted-prefix invariant explains both correctness and why nearly sorted arrays are efficient." },
        { kind: "table", title: "Comparison sorting summary", headers: ["Algorithm", "Best", "Average", "Worst", "Stable? / extra space"], rows: [["Insertion", "Θ(n)", "Θ(n²)", "Θ(n²)", "Stable; Θ(1) extra"], ["Merge", "Θ(n log n)", "Θ(n log n)", "Θ(n log n)", "Stable; Θ(n) extra for arrays"], ["Quicksort", "Θ(n log n)", "Θ(n log n)", "Θ(n²)", "Usually unstable; in-place partition"], ["Heapsort", "Θ(n log n)", "Θ(n log n)", "Θ(n log n)", "Unstable; Θ(1) extra"]] }
      ]
    },
    {
      id: "quicksort-and-selection-detail",
      title: "7. Quicksort, partitioning and selection",
      summary: "Partitioning is the key operation shared by quicksort and quickselect.",
      blocks: [
        { kind: "text", title: "Partition invariant", body: "A partition routine chooses a pivot and rearranges the array so that values on one side satisfy the chosen comparison with the pivot and values on the other side satisfy the opposite comparison. The pivot reaches its final sorted position in schemes such as Lomuto partition. Quicksort recursively sorts the two remaining regions. The exact inequalities depend on the partition scheme, so trace the given pseudocode rather than mixing Lomuto and Hoare conventions." },
        { kind: "code", title: "Lomuto partition (one common version)", language: "text", code: "partition(A, low, high):\n    pivot = A[high]\n    i = low - 1\n    for j = low to high - 1:\n        if A[j] <= pivot:\n            i = i + 1\n            swap(A[i], A[j])\n    swap(A[i + 1], A[high])\n    return i + 1", explanation: "After each iteration, A[low..i] contains values ≤ pivot and A[i+1..j−1] contains values > pivot. The final swap places the pivot between these regions." },
        { kind: "example", title: "Partition trace", problem: "Use the last value as pivot for [4, 2, 7, 3, 1]; pivot = 1.", steps: ["No preceding element is ≤1, so i remains low−1.", "The final swap exchanges the first value 4 with pivot 1.", "The array becomes [1, 2, 7, 3, 4] and the pivot index is the first position."], conclusion: "The pivot is fixed; quicksort now recursively processes the empty left part and the right part." },
        { kind: "text", title: "Why quicksort can become quadratic", body: "If every pivot is the smallest or largest remaining element, the subproblem sizes are 0 and n−1. The recurrence is T(n)=T(n−1)+Θ(n), which sums to Θ(n²). Balanced partitions produce T(n)=2T(n/2)+Θ(n)=Θ(n log n). Random pivot selection makes consistently bad partitions unlikely, giving expected Θ(n log n) time, but it does not remove the quadratic worst case." },
        { kind: "text", title: "Quickselect", body: "To find the kth smallest element, partition once. If the pivot's final rank is k, return it. If k lies to the left, recurse only left; otherwise recurse only right with the adjusted rank. Unlike quicksort, quickselect discards one side instead of sorting both. Randomized quickselect has expected Θ(n) time, with Θ(n²) worst case. Median-of-medians chooses a pivot with a guaranteed fraction of elements on each side and gives worst-case Θ(n) selection." }
      ]
    },
    {
      id: "sorting-lower-bound-and-stability",
      title: "8. Sorting lower bounds and non-comparison sorting",
      summary: "Know when the Ω(n log n) lower bound applies and why integer sorting can beat it.",
      blocks: [
        { kind: "text", title: "Decision-tree lower bound", body: "A comparison sort learns ordering information only through comparisons. Its possible execution paths form a binary decision tree. To distinguish all n! possible input permutations, the tree needs at least n! leaves. A binary tree of height h has at most 2^h leaves, so 2^h≥n!, giving h≥log₂(n!)=Ω(n log n). Therefore every comparison-based sorting algorithm needs Ω(n log n) comparisons in the worst case. This is not a lower bound for every conceivable sorting model." },
        { kind: "table", title: "When linear-time sorting is possible", headers: ["Method", "Key assumption", "Time", "Main idea"], rows: [["Counting sort", "Integer keys in range 0…k", "Θ(n+k)", "Count each key, then use prefix sums for stable placement"], ["Radix sort", "Keys have d digits in base b; stable digit sort", "Θ(d(n+b))", "Sort by digits from least significant to most significant"], ["Bucket sort", "Values distributed fairly uniformly over an interval", "Expected Θ(n)", "Distribute into buckets, sort each bucket, concatenate"]] },
        { kind: "example", title: "Counting-sort cost check", problem: "Sort n=1,000 integers whose keys lie in 0…99.", steps: ["The input scan costs Θ(n).", "The count array has k+1=100 entries.", "Prefix sums and output placement each cost Θ(n+k).", "Total is Θ(1,000+100), not Θ(n log n)."], conclusion: "Counting sort is attractive because the key range is small relative to n. If k is enormous, its memory and time may be worse than comparison sorting." },
        { kind: "bullets", title: "Properties to state in a sorting answer", items: ["Stable means equal keys retain their relative input order.", "In-place usually means O(1) auxiliary storage, though definitions sometimes allow a small stack.", "Adaptive means the algorithm can exploit existing order.", "Comparison lower bounds assume only pairwise comparisons reveal key order.", "For radix sort, each digit pass must be stable for the standard LSD argument to work."] }
      ]
    }
  ],
  "linear-structures": [
    {
      id: "arrays-and-linked-lists-deep",
      title: "4. Arrays and linked lists in detail",
      summary: "The representation determines which operations are cheap and which require traversal or shifting.",
      flow: { title: "Choose a sequence representation", caption: "Ask which operation dominates the workload.", steps: ["Need indexed access by position? Array / dynamic array", "Need frequent insertion at known node? Linked list", "Need compact memory and cache locality? Array", "Need frequent end operations? Dynamic array or deque", "Need predictable worst-case bounds? Inspect resizing and pointer costs"] },
      blocks: [
        { kind: "text", title: "Array representation", body: "An array stores elements in contiguous memory. If the base address is B and each element occupies w bytes, the address of A[i] is B+i·w, so indexed access takes Θ(1) time. Inserting at position i generally shifts n−i elements, giving Θ(n) time. A dynamic array reserves capacity beyond its current size and grows when full; append is Θ(1) amortized under geometric growth, but Θ(n) on a resize." },
        { kind: "text", title: "Linked-list representation", body: "A singly linked-list node stores a value and a pointer to the next node. Accessing the ith element requires following i links, so indexed access is Θ(n). Insertion after a known node is Θ(1), because only a constant number of pointers change. Finding that node may still cost Θ(n). A doubly linked list adds a previous pointer, making deletion of a known node easier but increasing memory use." },
        { kind: "table", title: "Operation comparison", headers: ["Operation", "Array / dynamic array", "Singly linked list"], rows: [["Access index i", "Θ(1)", "Θ(n)"], ["Search unsorted value", "Θ(n)", "Θ(n)"], ["Insert at front", "Θ(n)", "Θ(1) with head pointer"], ["Insert after known node", "Θ(n) due to shifts", "Θ(1)"], ["Append", "Θ(1) amortized", "Θ(n), or Θ(1) with tail pointer"], ["Memory locality", "Good", "Pointer chasing; extra link storage"]] },
        { kind: "example", title: "Find the hidden cost", problem: "An algorithm repeatedly inserts at index 0 into an array, n times.", steps: ["The first insertion may shift 0 elements.", "The next may shift 1, then 2, and so on.", "Total shifts are 0+1+…+(n−1)=n(n−1)/2."], conclusion: "The total is Θ(n²). Repeated front insertion is a natural use case for a linked list or deque." }
      ]
    },
    {
      id: "stack-queue-invariants",
      title: "5. Stacks, queues and deque implementations",
      summary: "LIFO and FIFO rules become reliable when expressed as representation invariants.",
      blocks: [
        { kind: "text", title: "Stack: last in, first out", body: "A stack supports push, pop and peek/top. Only the top element is accessible. With an array, maintain an integer top that identifies the last occupied position; initially top=−1. Push increments top then writes; pop reads then decrements. Each operation is Θ(1), provided the underlying array has capacity or resizing is amortized." },
        { kind: "code", title: "Array stack", language: "text", code: "push(x):\n    if top == capacity - 1: report overflow\n    top = top + 1\n    A[top] = x\n\npop():\n    if top == -1: report underflow\n    x = A[top]\n    top = top - 1\n    return x", explanation: "Invariant: valid stack elements occupy exactly A[0..top]. Underflow means popping an empty stack; overflow means pushing into a full fixed-capacity array." },
        { kind: "text", title: "Queue: first in, first out", body: "A queue inserts at the rear and removes from the front. A circular array avoids shifting elements after every dequeue. Maintain front, rear and size; positions wrap with modulo capacity. The size variable distinguishes full from empty when front and rear indices coincide. Enqueue and dequeue are Θ(1)." },
        { kind: "code", title: "Circular queue operations", language: "text", code: "enqueue(x):\n    if size == capacity: report overflow\n    A[rear] = x\n    rear = (rear + 1) mod capacity\n    size = size + 1\n\ndequeue():\n    if size == 0: report underflow\n    x = A[front]\n    front = (front + 1) mod capacity\n    size = size - 1\n    return x", explanation: "The modulo operation wraps the index to zero at the end of the array. The size invariant is 0 ≤ size ≤ capacity." },
        { kind: "table", title: "Where these structures appear", headers: ["Structure", "Rule", "Applications"], rows: [["Stack", "LIFO", "Function calls, undo, expression parsing, DFS"], ["Queue", "FIFO", "BFS, scheduling, buffering"], ["Deque", "Insert/remove at both ends", "Sliding windows, 0–1 BFS, task scheduling"], ["Priority queue", "Remove highest/lowest priority", "Dijkstra, event simulation, scheduling"]] }
      ]
    },
    {
      id: "linear-structure-problem-patterns",
      title: "6. Common problem patterns and edge cases",
      summary: "Translate a story into the operations the data structure must support.",
      blocks: [
        { kind: "example", title: "Balanced parentheses using a stack", problem: "Determine whether the string {[()]} is balanced.", steps: ["Scan left to right; push each opening bracket.", "On a closing bracket, the stack must be nonempty and its top must be the matching opener.", "Pop the matching opener.", "At the end, the stack must be empty."], conclusion: "The algorithm is Θ(n) time and O(n) worst-case auxiliary space. A mismatch or leftover opener means the string is invalid." },
        { kind: "example", title: "Queue simulation", problem: "A service counter receives arrivals and serves one customer at a time.", steps: ["Enqueue each arriving customer at the rear.", "When the counter becomes free, dequeue the front customer.", "If the queue is empty, the counter has nobody waiting."], conclusion: "FIFO is appropriate because earlier arrivals must be served first. State how simultaneous arrival and service events are ordered if the problem specifies times." },
        { kind: "bullets", title: "Implementation checks", items: ["Empty stack: top=−1; one-element stack: top=0.", "Empty queue should be represented unambiguously; do not rely on front==rear unless the representation reserves a slot.", "For circular arrays, use modulo capacity and handle capacity zero separately.", "Update pointers only after validating overflow or underflow.", "For a linked list, update head and tail carefully when deleting the only node."] }
      ]
    }
  ],
  "trees-heaps-search": [
    {
      id: "tree-terminology-and-traversals",
      title: "6. Tree properties and traversals",
      summary: "A traversal is an ordering rule; it is not the same thing as the shape of the tree.",
      blocks: [
        { kind: "text", title: "Basic terminology", body: "A rooted tree has one root; every other node has exactly one parent. Children are nodes directly below a parent. A leaf has no children. The depth of a node is the number of edges from the root; the height of a node is the maximum number of edges from it to a leaf. The height of a tree is the root's height. Be careful: some courses count nodes rather than edges, changing height values by one." },
        { kind: "table", title: "Binary-tree traversals", headers: ["Traversal", "Visit order", "Useful property"], rows: [["Preorder", "Root, Left, Right", "Copies / prefix expression"], ["Inorder", "Left, Root, Right", "Sorted order for a BST"], ["Postorder", "Left, Right, Root", "Delete/free tree; evaluate expression"], ["Level order", "Level by level", "Uses a queue"]] },
        { kind: "example", title: "Trace traversal orders", problem: "Tree: root A; A has left B and right C; B has children D and E.", steps: ["Preorder: visit A, then B, D, E, then C.", "Inorder: visit D, B, E, A, C.", "Postorder: visit D, E, B, C, A.", "Level order: A, B, C, D, E."], conclusion: "Write the recursive rule first, then trace left and right subtrees consistently." },
        { kind: "text", title: "Why height controls operation cost", body: "Many tree operations follow one root-to-leaf path. Their time is Θ(h), where h is tree height. A balanced tree has h=Θ(log n), but a skewed tree can have h=Θ(n). The phrase 'tree operation is logarithmic' is only justified when the data structure guarantees logarithmic height or the expected height is logarithmic under stated assumptions." }
      ]
    },
    {
      id: "bst-and-balanced-trees",
      title: "7. BST operations and balancing",
      summary: "A binary search tree maintains an ordering invariant; balancing keeps its height small.",
      flow: { title: "BST deletion cases", caption: "The replacement must preserve the ordering invariant.", steps: ["Is the target a leaf? Remove it", "Does it have one child? Link parent directly to that child", "Does it have two children? Find successor or predecessor", "Copy / transplant replacement and repair links", "Check the BST ordering on affected paths"] },
      blocks: [
        { kind: "text", title: "BST invariant", body: "For every node x, all keys in its left subtree are smaller than x.key and all keys in its right subtree are larger, assuming distinct keys. Search compares the target with the current node and follows exactly one child. Insertion follows the same path and attaches a new leaf. Search, insertion and deletion take O(h), where h is the current tree height." },
        { kind: "example", title: "Delete a node with two children", problem: "A BST node has both left and right subtrees. How can it be deleted without breaking order?", steps: ["Find its inorder successor: the minimum key in its right subtree.", "The successor has no left child, so it can be removed from its old position with at most one child to reconnect.", "Move the successor into the deleted node's position, preserving the left and right subtrees.", "If using key-copy deletion, copy the successor key and then delete the successor node."], conclusion: "The successor is the next larger key, so every key in the left subtree remains smaller and every remaining key in the right subtree remains larger." },
        { kind: "table", title: "Balanced search structures", headers: ["Structure", "Height guarantee", "Typical search/update"], rows: [["Ordinary BST", "Can be Θ(n)", "O(h), worst Θ(n)"], ["AVL tree", "Θ(log n)", "O(log n); stricter balance"], ["Red-black tree", "Θ(log n)", "O(log n); colour/black-height rules"], ["Treap (random priorities)", "Expected Θ(log n)", "Expected O(log n)"]] },
        { kind: "text", title: "AVL and red-black intuition", body: "An AVL tree keeps the heights of left and right subtrees at each node within one, repairing violations with rotations. A red-black tree uses node colours and path constraints to ensure no root-to-leaf path is more than a constant factor longer than another. Rotations preserve the inorder key sequence; they change shape, not the sorted order." }
      ]
    },
    {
      id: "heap-priority-queue-detail",
      title: "8. Heaps and priority queues",
      summary: "A heap is a partially ordered complete binary tree, ideal for repeatedly extracting an extreme key.",
      blocks: [
        { kind: "text", title: "Heap-order and shape properties", body: "A max-heap has each parent key at least as large as its children; a min-heap reverses the inequality. The tree is complete: every level except possibly the last is full, and the last is filled left to right. Completeness gives height Θ(log n). A heap is not a fully sorted tree: siblings and nodes on different branches need not be ordered relative to one another." },
        { kind: "formula", title: "Array index relationships (0-based)", formula: "parent(i)=⌊(i−1)/2⌋; left(i)=2i+1; right(i)=2i+2", note: "These formulas encode the complete-tree layout without storing explicit pointers." },
        { kind: "example", title: "Build a max-heap by bottom-up heapify", problem: "Given an array representing a complete binary tree, restore max-heap order.", steps: ["Start at the last internal node, index ⌊n/2⌋−1.", "Sift that node down by swapping with its larger child while it is smaller.", "Continue moving backward to the root.", "Leaves need no work because a one-node subtree is already a heap."], conclusion: "Bottom-up BUILD-MAX-HEAP is Θ(n), not Θ(n log n). Most nodes are near the leaves and move only a short distance." },
        { kind: "table", title: "Priority-queue operations", headers: ["Operation", "Binary heap time", "Reason"], rows: [["Peek max/min", "Θ(1)", "Extreme key is at root"], ["Insert", "O(log n)", "Append leaf then sift up"], ["Extract max/min", "O(log n)", "Move last item to root then sift down"], ["Increase/decrease key", "O(log n)", "Repair along one root path"], ["Build heap", "Θ(n)", "Bottom-up heapify"]] },
        { kind: "bullets", title: "Heap pitfalls", items: ["After extracting the root, move the final array element to index 0 before sifting down.", "For a max-heap, compare both children and swap with the larger child.", "Heap sort repeatedly extracts the maximum and places it at the end; the sorted suffix grows.", "A heap supports fast access to one extreme, not fast search for an arbitrary key."] }
      ]
    }
  ],
  "hashing-dictionaries": [
    {
      id: "hash-functions-and-analysis",
      title: "5. Hash functions, load factor and expected cost",
      summary: "Hashing is fast when keys are distributed well and the table is sized sensibly.",
      blocks: [
        { kind: "text", title: "From key to table index", body: "A hash function maps a key to an integer, and compression maps that integer into a table index 0…m−1. A good hash function is deterministic, inexpensive and spreads the expected key set broadly. It should use relevant parts of the key; simply taking a weak component such as the last digit can cluster many realistic inputs. Universal hashing chooses a function at random from a suitable family to limit the impact of adversarial key sets." },
        { kind: "formula", title: "Load factor", formula: "α = n/m", note: "n is the number of stored keys and m is the number of slots/buckets. For chaining α may exceed 1; for open addressing α must remain below 1." },
        { kind: "text", title: "Expected versus worst-case performance", body: "With simple uniform hashing, each key is equally likely to map to any slot, independently of other keys. Under this model, chaining has expected search cost Θ(1+α). Open addressing performance degrades sharply as α approaches 1 because probes encounter more occupied positions. In the worst case, many keys can collide and a search may inspect Θ(n) entries. Expected constant time is not a worst-case guarantee." },
        { kind: "example", title: "Compute a load factor", problem: "A table has m=20 buckets and stores n=13 keys.", steps: ["Compute α=n/m=13/20.", "For chaining, some buckets may contain multiple keys.", "For open addressing, 13 of 20 slots are occupied, so the table still has empty slots."], conclusion: "α=0.65. The number alone does not prove constant time; performance also depends on the hash distribution and collision strategy." }
      ]
    },
    {
      id: "collision-resolution-detail",
      title: "6. Collision resolution: chaining and probing",
      summary: "Collisions are unavoidable when more possible keys exist than table positions.",
      flow: { title: "Choose collision handling", caption: "The representation determines how insertion and deletion work.", steps: ["Allow linked bucket collections? Use separate chaining", "Require all keys inside the table array? Use open addressing", "Need deletion with probing? Use tombstones or careful cluster repair", "Load factor high? Resize and rehash"] },
      blocks: [
        { kind: "text", title: "Separate chaining", body: "Each table position stores a collection, often a linked list or dynamic array, of keys with that hash index. Insert adds to the bucket. Search computes the bucket index and scans only that bucket. Deletion removes the matching key from the bucket. Under uniform hashing, expected bucket length is α=n/m, so expected operations are Θ(1+α)." },
        { kind: "table", title: "Open-addressing probe sequences", headers: ["Method", "Probe pattern", "Important property"], rows: [["Linear probing", "(h(k)+i) mod m", "Simple; primary clustering"], ["Quadratic probing", "(h(k)+c₁i+c₂i²) mod m", "Reduces primary clustering; parameter/table constraints matter"], ["Double hashing", "(h₁(k)+i·h₂(k)) mod m", "Often better spread; step must be relatively prime to m"]] },
        { kind: "text", title: "Why deletion needs care", body: "In linear probing, a search follows the probe sequence until it finds the key or reaches a truly empty slot. If deletion simply turns a filled slot into empty, it can break the search path for a key inserted later in the same cluster. A tombstone marks a slot as deleted: searches continue through it, while insertions may reuse it. Too many tombstones can hurt performance, so periodic rebuilding is useful." },
        { kind: "example", title: "Linear probing insertion", problem: "Table size 7; h(k)=k mod 7. Insert keys 10, 17, 24.", steps: ["10 hashes to 3; place it at index 3.", "17 also hashes to 3; index 3 is occupied, so try 4.", "24 hashes to 3; indices 3 and 4 are occupied, so place it at 5."], conclusion: "The keys occupy consecutive slots 3, 4 and 5. A search for a key in this cluster must follow the same probe sequence until it finds the key or a slot that proves absence." }
      ]
    },
    {
      id: "hashing-practice-and-resizing",
      title: "7. Resizing, rehashing and dictionary operations",
      summary: "A dictionary needs a policy for growth, duplicate keys and deletion.",
      blocks: [
        { kind: "text", title: "Resizing", body: "When the load factor crosses a chosen threshold, allocate a larger table and reinsert all keys using the new table size. This is rehashing: old bucket indices cannot simply be copied because the compression step depends on m. A resize costs Θ(n) at that moment, but geometric growth makes insertion O(1) amortized under standard assumptions." },
        { kind: "table", title: "Dictionary operation contract", headers: ["Operation", "Expected goal", "Question to clarify"], rows: [["Find(k)", "Expected O(1)", "What does absence return?"], ["Insert(k,v)", "Expected O(1)", "Replace duplicate key or reject?"], ["Delete(k)", "Expected O(1)", "How is a deleted probe slot represented?"], ["Resize()", "Θ(n) rebuild", "What load threshold triggers it?"]] },
        { kind: "bullets", title: "Exam checklist", items: ["State m, n and α before analysing a table.", "Show the exact probe sequence for open addressing.", "Do not stop a search at a tombstone.", "For double hashing, ensure the step size can visit every slot.", "Distinguish expected Θ(1) from worst-case Θ(n).", "Recompute hash indices after a resize."] }
      ]
    }
  ],
  "algorithm-design": [
    {
      id: "divide-and-conquer-proof",
      title: "5. Divide-and-conquer: design and proof",
      summary: "A recursive algorithm is convincing only when its subproblems, combine step and correctness argument are explicit.",
      flow: { title: "Design recipe", caption: "A complete divide-and-conquer answer has four parts.", steps: ["Divide input into smaller instances", "Conquer each instance recursively", "Combine their answers", "Prove the result and solve its recurrence"] },
      blocks: [
        { kind: "text", title: "When the paradigm fits", body: "Divide-and-conquer is useful when a problem can be split into smaller instances whose answers can be combined efficiently. Subproblems are often independent, as in merge sort, but independence is not mandatory in every recursive technique. The base case must be small enough to solve directly, and every recursive call must make progress toward it." },
        { kind: "example", title: "Binary search", problem: "Find target x in a sorted array.", steps: ["Inspect the middle element.", "If it equals x, return its index.", "If x is smaller, continue only in the left half; otherwise continue only in the right half.", "Each iteration halves the remaining interval."], conclusion: "T(n)=T(n/2)+Θ(1)=Θ(log n). The sorted-order property justifies discarding half the candidates." },
        { kind: "text", title: "Correctness by induction", body: "A common proof structure is: (1) base case: show the algorithm is correct for the smallest input; (2) inductive hypothesis: assume recursive calls correctly solve smaller instances; (3) combine step: show that combining those correct answers yields a correct answer for the original instance. For merge sort, the merge procedure preserves all elements and returns them in sorted order, so the two recursively sorted halves become one sorted array." },
        { kind: "table", title: "Common recurrence patterns", headers: ["Pattern", "Recurrence", "Typical solution"], rows: [["Binary search", "T(n)=T(n/2)+Θ(1)", "Θ(log n)"], ["Merge sort", "T(n)=2T(n/2)+Θ(n)", "Θ(n log n)"], ["Strassen-style split", "T(n)=7T(n/2)+Θ(n²)", "Θ(n^(log₂7))"], ["Halve with linear combine", "T(n)=2T(n/2)+Θ(n)", "Θ(n log n)"]] }
      ]
    },
    {
      id: "greedy-proof-techniques",
      title: "6. Greedy algorithms and correctness proofs",
      summary: "A greedy algorithm needs a proof that its locally chosen step can belong to a global optimum.",
      blocks: [
        { kind: "text", title: "Greedy-choice property", body: "A greedy algorithm commits to a locally attractive choice and reduces the remaining problem. The key proof obligation is not that the choice looks sensible; it is that there exists an optimal solution containing that choice. An exchange argument starts with an optimal solution, replaces one of its choices with the greedy choice, and proves feasibility and objective value are not worsened." },
        { kind: "example", title: "Activity selection exchange argument", problem: "Choose the maximum number of mutually compatible activities.", steps: ["Let g be the activity with the earliest finish time.", "Take an optimal solution whose first selected activity is a.", "Because g finishes no later than a, replacing a with g cannot make any later selected activity overlap.", "The replacement preserves the number of selected activities, so an optimal solution exists that starts with g.", "Apply the same argument to the remaining activities."], conclusion: "Repeated earliest-finish-time selection is optimal. Sorting dominates the O(n log n) running time." },
        { kind: "text", title: "Greedy does not always work", body: "For coin denominations {1,3,4}, greedy change for amount 6 chooses 4+1+1 (three coins), while the optimum is 3+3 (two coins). This counterexample shows why a plausible local rule is not enough. Greedy is suitable only when a structural theorem—such as an exchange argument, cut property or matroid property—supports the choices." },
        { kind: "bullets", title: "Greedy proof checklist", items: ["Define the greedy choice precisely.", "Show it is feasible.", "Show an optimal solution can be transformed to include it.", "Show the remaining problem has the same form.", "Prove the algorithm terminates and analyse sorting/data-structure costs."] }
      ]
    },
    {
      id: "dynamic-programming-formulation",
      title: "7. Dynamic programming: state design and reconstruction",
      summary: "The hardest DP step is usually defining a state that contains exactly the information future decisions need.",
      flow: { title: "Build a DP recurrence", caption: "Write the state in words before writing symbols.", steps: ["What subproblem does one state represent?", "What are the possible final choices?", "What smaller states follow each choice?", "What are the base cases?", "In what order are dependencies computed?", "How will the chosen solution be reconstructed?"] },
      blocks: [
        { kind: "text", title: "Optimal substructure and overlapping subproblems", body: "Optimal substructure means an optimal solution can be composed from optimal solutions to suitable smaller subproblems. Overlapping subproblems means the same smaller states are reached repeatedly. Memoization stores answers on demand; tabulation fills a table in dependency order. DP is not simply recursion with a table: the state definition and recurrence must be correct." },
        { kind: "example", title: "Longest common subsequence (LCS)", problem: "Given strings X and Y, find the longest sequence appearing in both in the same relative order.", steps: ["Define L[i][j] as the LCS length of prefixes X[1..i] and Y[1..j].", "Base cases: L[0][j]=0 and L[i][0]=0.", "If X[i]=Y[j], then L[i][j]=1+L[i−1][j−1].", "Otherwise L[i][j]=max(L[i−1][j], L[i][j−1]).", "Fill the table row by row or column by column so dependencies are already known."], conclusion: "There are (m+1)(n+1) states and O(1) work per state, giving O(mn) time and O(mn) space. Store decisions or trace backwards to reconstruct an LCS." },
        { kind: "example", title: "Matrix-chain multiplication", problem: "Choose the parenthesization of matrices A₁…Aₙ that minimises scalar multiplications.", steps: ["Let m[i,j] be the minimum cost to multiply Aᵢ…Aⱼ.", "Base case: m[i,i]=0 because one matrix needs no multiplication.", "Try every final split k from i to j−1.", "Use m[i,j]=minₖ(m[i,k]+m[k+1,j]+pᵢ₋₁pₖpⱼ).", "Record the best split to reconstruct parentheses."], conclusion: "The recurrence has O(n²) states and O(n) candidate splits per state, so the standard algorithm takes O(n³) time and O(n²) space." },
        { kind: "table", title: "Memoization and tabulation", headers: ["Question", "Memoization", "Tabulation"], rows: [["Direction", "Top-down", "Bottom-up"], ["Evaluation", "On demand", "Explicit dependency order"], ["Stack", "Uses recursion stack", "Usually iterative"], ["Unused states", "May avoid computing them", "Often computes all states"], ["Main risk", "Deep recursion / missing cache", "Wrong fill order"]] }
      ]
    }
  ],
  "graph-algorithms": [
    {
      id: "graph-traversal-details",
      title: "6. BFS and DFS: trace, correctness and applications",
      summary: "Traversal order depends on neighbour order, but the central invariants explain what the algorithms guarantee.",
      blocks: [
        { kind: "text", title: "BFS invariant", body: "BFS explores vertices in nondecreasing distance from the source. When a vertex v is first discovered from u, the assigned distance dist[u]+1 is the shortest possible edge-count distance. The queue ensures all vertices at distance d are processed before vertices at distance d+1. Store parent[v]=u to reconstruct a shortest path." },
        { kind: "code", title: "BFS pseudocode", language: "text", code: "BFS(G, s):\n    for each vertex v: visited[v] = false\n    visited[s] = true\n    dist[s] = 0\n    enqueue(Q, s)\n    while Q is not empty:\n        u = dequeue(Q)\n        for each v in Adj[u]:\n            if not visited[v]:\n                visited[v] = true\n                dist[v] = dist[u] + 1\n                parent[v] = u\n                enqueue(Q, v)", explanation: "Mark a vertex visited when it is enqueued, not when it is dequeued; this prevents duplicate queue entries. With adjacency lists the running time is O(V+E)." },
        { kind: "text", title: "DFS and its timestamps", body: "DFS follows an unvisited neighbour as far as possible before backtracking. Discovery and finish times help classify directed edges and support topological sorting and strongly connected components. A recursive implementation uses the call stack; an iterative implementation uses an explicit stack. In a disconnected graph, start a DFS from every still-unvisited vertex to obtain a DFS forest." },
        { kind: "example", title: "Reconstruct a BFS shortest path", problem: "Suppose parent[D]=B, parent[B]=A and A is the source.", steps: ["Start at D and follow parents: D → B → A.", "Reverse the sequence to obtain A → B → D.", "The number of edges is dist[D], assuming parent was assigned by BFS."], conclusion: "The parent array stores a shortest-path tree rooted at the source for an unweighted graph." }
      ]
    },
    {
      id: "mst-and-disjoint-set",
      title: "7. Minimum spanning trees and disjoint sets",
      summary: "MST algorithms are greedy, but the cut property is the reason their choices are safe.",
      blocks: [
        { kind: "text", title: "MST definition and properties", body: "A spanning tree of a connected, undirected graph includes every vertex, is connected and has no cycle. It therefore has exactly V−1 edges. A minimum spanning tree minimises the sum of edge weights. If edge weights are distinct, the MST is unique; with ties, multiple MSTs may exist. Negative edge weights are allowed for MST algorithms." },
        { kind: "text", title: "Cut property", body: "A cut divides vertices into two nonempty sets. An edge crosses the cut if its endpoints lie on opposite sides. A minimum-weight edge crossing a cut is safe for an MST when the cut respects the edges already chosen. The exchange proof removes a crossing edge from an MST cycle and inserts the light edge without increasing total weight." },
        { kind: "text", title: "Disjoint-set union (DSU)", body: "DSU maintains a partition into disjoint components. MAKE-SET creates a singleton; FIND returns a representative; UNION merges two components. Kruskal accepts an edge (u,v) exactly when FIND(u) and FIND(v) differ. With union by rank/size and path compression, a sequence of operations has near-constant amortized cost, O(α(V)) per operation in the standard inverse-Ackermann bound." },
        { kind: "example", title: "Kruskal with a cycle check", problem: "Edges in increasing order: AB=1, BC=2, AC=3, CD=4, BD=5.", steps: ["Accept AB: A and B are in different components.", "Accept BC: B and C are in different components.", "Reject AC: A and C are already connected, so this edge creates a cycle.", "Accept CD: C and D are in different components.", "Stop after V−1=3 accepted edges."], conclusion: "The MST has weight 1+2+4=7. Rejected edges are not necessarily heavy; they are rejected because they would create a cycle." }
      ]
    },
    {
      id: "shortest-path-algorithms-detail",
      title: "8. Shortest paths: relaxation and algorithm choice",
      summary: "All these algorithms revolve around relaxing edges; their assumptions determine when relaxation is safe.",
      flow: { title: "Select a shortest-path algorithm", caption: "Check edge weights and the type of query.", steps: ["Unweighted graph? BFS", "Nonnegative weighted edges, single source? Dijkstra", "Negative edges possible, single source? Bellman–Ford", "Need distances between all pairs? Floyd–Warshall may fit", "Negative cycle reachable? No finite shortest path for affected destinations"] },
      blocks: [
        { kind: "formula", title: "Edge relaxation", formula: "If d[u] + w(u,v) < d[v], set d[v] = d[u] + w(u,v)", note: "Also set parent[v]=u. Distances begin at infinity except d[source]=0. Relaxation improves an upper bound on the true shortest-path distance." },
        { kind: "text", title: "Dijkstra's greedy step", body: "Dijkstra repeatedly extracts the unsettled vertex with the smallest tentative distance and finalises it. With nonnegative edge weights, no path through a not-yet-finalised vertex can later improve that distance. This proof fails with negative edges. With a binary heap and adjacency lists, a common bound is O((V+E) log V); with a simple array and matrix, O(V²) is common." },
        { kind: "text", title: "Bellman–Ford", body: "A shortest simple path contains at most V−1 edges. Repeating relaxation over every edge V−1 times therefore discovers all finite shortest-path distances when no reachable negative cycle affects them. One additional pass checks whether any edge can still be relaxed; if so, a reachable negative-weight cycle exists. The running time is O(VE)." },
        { kind: "example", title: "One Bellman–Ford relaxation pass", problem: "Current distances: d[s]=0, d[a]=5, d[b]=∞. Edges s→a (2), a→b (−4), s→b (3).", steps: ["Relax s→a: candidate 0+2=2, so d[a] becomes 2.", "Relax a→b: candidate 2−4=−2, so d[b] becomes −2.", "Relax s→b: candidate 3 is not better than −2."], conclusion: "The best discovered route to b is s→a→b with total weight −2. Negative edges are allowed; a reachable negative cycle is the issue." },
        { kind: "table", title: "Shortest-path comparison", headers: ["Algorithm", "Weights", "Problem type", "Typical time"], rows: [["BFS", "Equal / unweighted", "Single source", "O(V+E)"], ["Dijkstra", "Nonnegative", "Single source", "O((V+E) log V) with binary heap"], ["Bellman–Ford", "Negative allowed; detect negative cycles", "Single source", "O(VE)"], ["Floyd–Warshall", "Negative allowed, no negative cycle for finite all-pairs distances", "All pairs", "O(V³)"]] }
      ]
    }
  ]
};
