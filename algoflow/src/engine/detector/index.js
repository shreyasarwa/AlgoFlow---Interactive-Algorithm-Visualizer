// ============================================================
// ALGORITHM DETECTOR
// Identifies algorithm type from code or problem statement
// ============================================================

const ALGORITHM_SIGNATURES = [
  {
    id: 'bubbleSort',
    name: 'Bubble Sort',
    pattern: 'Comparison Sort',
    complexity: { time: 'O(n²)', space: 'O(1)' },
    vizType: 'array',
    keywords: ['bubble', 'swap', 'adjacent'],
    description: 'Repeatedly steps through the list, compares adjacent elements and swaps them if out of order.',
  },
  {
    id: 'mergeSort',
    name: 'Merge Sort',
    pattern: 'Divide & Conquer',
    complexity: { time: 'O(n log n)', space: 'O(n)' },
    vizType: 'array',
    keywords: ['merge', 'divide', 'conquer', 'mid'],
    description: 'Divides array in half recursively, then merges sorted halves.',
  },
  {
    id: 'quickSort',
    name: 'Quick Sort',
    pattern: 'Divide & Conquer',
    complexity: { time: 'O(n log n) avg', space: 'O(log n)' },
    vizType: 'array',
    keywords: ['pivot', 'partition', 'quick'],
    description: 'Selects a pivot element and partitions the array around it.',
  },
  {
    id: 'binarySearch',
    name: 'Binary Search',
    pattern: 'Binary Search',
    complexity: { time: 'O(log n)', space: 'O(1)' },
    vizType: 'array',
    keywords: ['binary', 'mid', 'low', 'high', 'sorted'],
    description: 'Halves the search space on each iteration in a sorted array.',
  },
  {
    id: 'bfs',
    name: 'Breadth-First Search',
    pattern: 'Graph Traversal',
    complexity: { time: 'O(V + E)', space: 'O(V)' },
    vizType: 'graph',
    keywords: ['bfs', 'queue', 'level', 'breadth'],
    description: 'Explores all neighbors at the current depth before moving deeper.',
  },
  {
    id: 'dfs',
    name: 'Depth-First Search',
    pattern: 'Graph Traversal',
    complexity: { time: 'O(V + E)', space: 'O(V)' },
    vizType: 'graph',
    keywords: ['dfs', 'stack', 'depth', 'recurse'],
    description: 'Explores as far as possible down each branch before backtracking.',
  },
  {
    id: 'inorderTraversal',
    name: 'Inorder Traversal',
    pattern: 'Tree Traversal',
    complexity: { time: 'O(n)', space: 'O(h)' },
    vizType: 'tree',
    keywords: ['inorder', 'left', 'right', 'root', 'tree'],
    description: 'Visits left subtree → root → right subtree, yielding sorted output for BST.',
  },
  {
    id: 'fibDP',
    name: 'Fibonacci (DP)',
    pattern: 'Dynamic Programming',
    complexity: { time: 'O(n)', space: 'O(n)' },
    vizType: 'dp',
    keywords: ['fibonacci', 'fib', 'dp', 'memo', 'dynamic'],
    description: 'Computes Fibonacci numbers bottom-up using a DP table, avoiding redundant computation.',
  },
  {
    id: 'insertionSort',
    name: 'Insertion Sort',
    pattern: 'Comparison Sort',
    complexity: { time: 'O(n²)', space: 'O(1)' },
    vizType: 'array',
    keywords: ['insertion', 'insert', 'shift', 'key'],
    description: 'Builds the sorted array one element at a time by inserting each into the correct position.',
  },
  {
    id: 'selectionSort',
    name: 'Selection Sort',
    pattern: 'Comparison Sort',
    complexity: { time: 'O(n²)', space: 'O(1)' },
    vizType: 'array',
    keywords: ['selection', 'minimum', 'min_idx'],
    description: 'Finds the minimum element and places it at the correct sorted position.',
  },
];

/**
 * Detect algorithm type from code string or preset id
 * @param {string} input - code string or preset algorithm id
 * @returns {object} algorithm metadata
 */
export function detectAlgorithm(input) {
  if (!input) return ALGORITHM_SIGNATURES[0];

  // Direct match by id
  const byId = ALGORITHM_SIGNATURES.find((a) => a.id === input);
  if (byId) return byId;

  const lower = input.toLowerCase();

  // Score each algorithm by keyword matches
  const scores = ALGORITHM_SIGNATURES.map((algo) => ({
    algo,
    score: algo.keywords.filter((kw) => lower.includes(kw)).length,
  }));

  scores.sort((a, b) => b.score - a.score);
  return scores[0]?.score > 0 ? scores[0].algo : ALGORITHM_SIGNATURES[0];
}

export function getAllAlgorithms() {
  return ALGORITHM_SIGNATURES;
}

export default { detectAlgorithm, getAllAlgorithms };
