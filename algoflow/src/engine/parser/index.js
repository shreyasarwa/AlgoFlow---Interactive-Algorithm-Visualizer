// ============================================================
// ALGORITHM PARSERS — All 8 Built-in Algorithms
// Each parser produces Step[] with full visualization state snapshots
// ============================================================

// Step structure:
// {
//   id: number,
//   line: number,
//   phase: string,   // 'compare' | 'swap' | 'sorted' | 'visit' | 'insert' | etc.
//   note: string,    // short description for tooltip/status
//   arrayState: number[],
//   highlights: { [index]: 'comparing'|'swapping'|'sorted'|'pivot'|'active'|'visited'|'found' },
//   variables: { [name]: value },
//   thinking: string[],  // reasoning notes
//   debugIssues: [],
//   treeState: object | null,
//   graphState: object | null,
//   stackState: any[],
//   dpState: any | null,
// }

function makeStep({ id = 0, line = -1, phase = '', note = '', arrayState = [], highlights = {}, variables = {}, thinking = [], debugIssues = [], treeState = null, graphState = null, stackState = [], dpState = null } = {}) {
  return { id, line, phase, note, arrayState: [...arrayState], highlights: { ...highlights }, variables: { ...variables }, thinking: [...thinking], debugIssues: [...debugIssues], treeState, graphState, stackState: [...stackState], dpState };
}

// ─────────────────────────────────────────────
// BUBBLE SORT
// ─────────────────────────────────────────────
export function parseBubbleSort(arr) {
  const steps = [];
  const a = [...arr];
  let id = 0;

  steps.push(makeStep({
    id: id++, line: 0, phase: 'init', note: 'Start: initial array',
    arrayState: a, thinking: ['Bubble Sort repeatedly compares adjacent elements.', 'Each pass "bubbles" the largest unsorted element to the end.'],
    variables: { n: a.length, i: 0, j: 0 },
  }));

  for (let i = 0; i < a.length - 1; i++) {
    for (let j = 0; j < a.length - i - 1; j++) {
      // Compare
      steps.push(makeStep({
        id: id++, line: 3, phase: 'compare',
        note: `Compare a[${j}]=${a[j]} and a[${j+1}]=${a[j+1]}`,
        arrayState: a,
        highlights: { [j]: 'comparing', [j+1]: 'comparing' },
        variables: { i, j, 'a[j]': a[j], 'a[j+1]': a[j+1] },
        thinking: [`Comparing index ${j} (${a[j]}) vs index ${j+1} (${a[j+1]})`, a[j] > a[j+1] ? '→ Out of order! Will swap.' : '→ Already in order, no swap needed.'],
      }));

      if (a[j] > a[j + 1]) {
        // Swap
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        steps.push(makeStep({
          id: id++, line: 5, phase: 'swap',
          note: `Swap a[${j}] ↔ a[${j+1}]`,
          arrayState: a,
          highlights: { [j]: 'swapping', [j+1]: 'swapping' },
          variables: { i, j, 'a[j]': a[j], 'a[j+1]': a[j+1] },
          thinking: [`Swapping: ${a[j+1]} and ${a[j]} are out of order`, 'After swap, the larger element moves right.'],
        }));
      }
    }
    // Mark sorted tail
    const sortedHighlights = {};
    for (let k = a.length - i - 1; k < a.length; k++) sortedHighlights[k] = 'sorted';
    steps.push(makeStep({
      id: id++, line: 2, phase: 'sorted',
      note: `Pass ${i+1} complete — element ${a[a.length-i-1]} now in final position`,
      arrayState: a, highlights: sortedHighlights,
      variables: { i, pass: i+1 },
      thinking: [`After pass ${i+1}, elements from index ${a.length-i-1} onward are fully sorted.`],
    }));
  }

  // Final: all sorted
  const allSorted = {};
  a.forEach((_, idx) => { allSorted[idx] = 'sorted'; });
  steps.push(makeStep({
    id: id++, line: -1, phase: 'complete',
    note: 'Sorting complete! ✓',
    arrayState: a, highlights: allSorted,
    variables: {},
    thinking: ['Array is now fully sorted.', 'Bubble Sort completed in O(n²) comparisons in the worst case.'],
  }));

  return steps;
}

// ─────────────────────────────────────────────
// INSERTION SORT
// ─────────────────────────────────────────────
export function parseInsertionSort(arr) {
  const steps = [];
  const a = [...arr];
  let id = 0;

  steps.push(makeStep({ id: id++, line: 0, phase: 'init', note: 'Start: initial array', arrayState: a, variables: { n: a.length }, thinking: ['Insertion Sort builds the sorted portion one element at a time.', 'Elements to the left of current index are always sorted.'] }));

  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    steps.push(makeStep({ id: id++, line: 2, phase: 'pick', note: `Pick key = ${key} at index ${i}`, arrayState: a, highlights: { [i]: 'active' }, variables: { i, key, j: i - 1 }, thinking: [`Selected element ${key} at index ${i} to insert into sorted portion.`, 'Will find its correct position in the left sorted region.'] }));
    let j = i - 1;
    while (j >= 0 && a[j] > key) {
      steps.push(makeStep({ id: id++, line: 4, phase: 'compare', note: `a[${j}]=${a[j]} > key=${key}, shift right`, arrayState: a, highlights: { [j]: 'comparing', [j+1]: 'swapping', [i]: 'active' }, variables: { i, key, j }, thinking: [`${a[j]} > ${key}, shift ${a[j]} one position right to make room.`] }));
      a[j + 1] = a[j];
      steps.push(makeStep({ id: id++, line: 5, phase: 'shift', note: `Shifted a[${j}] to position ${j+1}`, arrayState: a, highlights: { [j+1]: 'swapping' }, variables: { i, key, j } }));
      j--;
    }
    a[j + 1] = key;
    const h = {};
    for (let k = 0; k <= i; k++) h[k] = 'sorted';
    steps.push(makeStep({ id: id++, line: 6, phase: 'insert', note: `Inserted ${key} at position ${j+1}`, arrayState: a, highlights: h, variables: { i, key, insertedAt: j + 1 }, thinking: [`Inserted ${key} at position ${j+1}. The first ${i+1} elements are now sorted.`] }));
  }

  const allSorted = {};
  a.forEach((_, idx) => { allSorted[idx] = 'sorted'; });
  steps.push(makeStep({ id: id++, line: -1, phase: 'complete', note: 'Insertion Sort complete! ✓', arrayState: a, highlights: allSorted, thinking: ['All elements inserted in correct order. Array is sorted.'] }));
  return steps;
}

// ─────────────────────────────────────────────
// SELECTION SORT
// ─────────────────────────────────────────────
export function parseSelectionSort(arr) {
  const steps = [];
  const a = [...arr];
  let id = 0;

  steps.push(makeStep({ id: id++, line: 0, phase: 'init', note: 'Start', arrayState: a, thinking: ['Selection Sort finds the minimum element and places it at the correct position each pass.'] }));

  for (let i = 0; i < a.length - 1; i++) {
    let minIdx = i;
    steps.push(makeStep({ id: id++, line: 2, phase: 'init-pass', note: `Pass ${i+1}: assume min at index ${i} (${a[i]})`, arrayState: a, highlights: { [i]: 'pivot' }, variables: { i, minIdx, minVal: a[i] }, thinking: [`Starting pass ${i+1}. Assume minimum is at index ${i} (value ${a[i]}).`] }));
    for (let j = i + 1; j < a.length; j++) {
      steps.push(makeStep({ id: id++, line: 4, phase: 'compare', note: `Compare a[${j}]=${a[j]} with min=${a[minIdx]}`, arrayState: a, highlights: { [minIdx]: 'pivot', [j]: 'comparing' }, variables: { i, j, minIdx, minVal: a[minIdx] }, thinking: [a[j] < a[minIdx] ? `Found new minimum: ${a[j]} at index ${j}` : `${a[j]} >= current min (${a[minIdx]}), no change.`] }));
      if (a[j] < a[minIdx]) { minIdx = j; }
    }
    if (minIdx !== i) {
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
      steps.push(makeStep({ id: id++, line: 7, phase: 'swap', note: `Swap min (${a[i]}) to position ${i}`, arrayState: a, highlights: { [i]: 'swapping', [minIdx]: 'swapping' }, variables: { i, minIdx, placed: a[i] }, thinking: [`Swapping minimum to its correct position at index ${i}.`] }));
    }
    const h = {};
    for (let k = 0; k <= i; k++) h[k] = 'sorted';
    steps.push(makeStep({ id: id++, line: -1, phase: 'sorted', note: `Position ${i} fixed: value ${a[i]}`, arrayState: a, highlights: h, variables: { i } }));
  }
  const allSorted = {};
  a.forEach((_, idx) => { allSorted[idx] = 'sorted'; });
  steps.push(makeStep({ id: id++, line: -1, phase: 'complete', note: 'Selection Sort complete! ✓', arrayState: a, highlights: allSorted, thinking: ['All positions filled with minimum elements. Sorted!'] }));
  return steps;
}

// ─────────────────────────────────────────────
// BINARY SEARCH
// ─────────────────────────────────────────────
export function parseBinarySearch(arr, target) {
  const steps = [];
  const a = [...arr].sort((x, y) => x - y);
  target = target ?? a[Math.floor(a.length / 2)];
  let id = 0;

  steps.push(makeStep({ id: id++, line: 0, phase: 'init', note: `Search for target=${target} in sorted array`, arrayState: a, highlights: {}, variables: { low: 0, high: a.length - 1, target }, thinking: ['Binary Search requires a sorted array.', `We will search for value ${target} by halving the search space each step.`] }));

  let low = 0, high = a.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const h = {};
    for (let k = 0; k < low; k++) h[k] = 'sorted';
    for (let k = high + 1; k < a.length; k++) h[k] = 'sorted';
    h[mid] = 'active';
    steps.push(makeStep({ id: id++, line: 3, phase: 'mid', note: `mid=${mid}, a[mid]=${a[mid]}`, arrayState: a, highlights: { ...h, [low]: 'comparing', [high]: 'comparing' }, variables: { low, high, mid, 'a[mid]': a[mid], target }, thinking: [`mid = (${low} + ${high}) / 2 = ${mid}`, `Checking a[${mid}] = ${a[mid]} against target ${target}`] }));

    if (a[mid] === target) {
      steps.push(makeStep({ id: id++, line: 5, phase: 'found', note: `Found ${target} at index ${mid}! ✓`, arrayState: a, highlights: { [mid]: 'found' }, variables: { low, high, mid, result: mid }, thinking: [`Target ${target} found at index ${mid}!`, 'Binary search completed in O(log n) time.'] }));
      return steps;
    } else if (a[mid] < target) {
      steps.push(makeStep({ id: id++, line: 7, phase: 'right', note: `${a[mid]} < ${target}, search right half`, arrayState: a, highlights: { ...h, [mid]: 'comparing' }, variables: { low: mid+1, high, mid }, thinking: [`${a[mid]} < ${target} → target is in the right half.`, `New low = ${mid+1}`] }));
      low = mid + 1;
    } else {
      steps.push(makeStep({ id: id++, line: 9, phase: 'left', note: `${a[mid]} > ${target}, search left half`, arrayState: a, highlights: { ...h, [mid]: 'comparing' }, variables: { low, high: mid-1, mid }, thinking: [`${a[mid]} > ${target} → target is in the left half.`, `New high = ${mid-1}`] }));
      high = mid - 1;
    }
  }

  steps.push(makeStep({ id: id++, line: -1, phase: 'not-found', note: `${target} not found in array.`, arrayState: a, highlights: {}, variables: { target }, thinking: [`Target ${target} is not in the array.`, 'All search space eliminated — search complete.'], debugIssues: [] }));
  return steps;
}

// ─────────────────────────────────────────────
// BFS
// ─────────────────────────────────────────────
function makeSampleGraph() {
  const nodes = [
    { id: 0, x: 300, y: 80 },
    { id: 1, x: 150, y: 200 },
    { id: 2, x: 450, y: 200 },
    { id: 3, x: 80, y: 320 },
    { id: 4, x: 220, y: 320 },
    { id: 5, x: 380, y: 320 },
    { id: 6, x: 520, y: 320 },
  ];
  const edges = [
    [0,1],[0,2],[1,3],[1,4],[2,5],[2,6],
  ];
  const adj = {};
  nodes.forEach(n => { adj[n.id] = []; });
  edges.forEach(([a,b]) => { adj[a].push(b); adj[b].push(a); });
  return { nodes, edges, adj };
}

export function parseBFS(startNode = 0) {
  const steps = [];
  const { nodes, edges, adj } = makeSampleGraph();
  let id = 0;

  const makeGraphState = (visited, frontier, current) => ({
    nodes: nodes.map(n => ({
      ...n,
      state: n.id === current ? 'current'
           : frontier.has(n.id) ? 'frontier'
           : visited.has(n.id) ? 'visited'
           : 'default',
    })),
    edges,
  });

  const visited = new Set();
  const frontier = new Set();
  const queue = [startNode];
  frontier.add(startNode);

  steps.push(makeStep({ id: id++, line: 0, phase: 'init', note: `BFS from node ${startNode}`, graphState: makeGraphState(visited, frontier, -1), variables: { queue: [startNode], visited: '{}' }, thinking: ['BFS explores all neighbors at the current depth level before going deeper.', `Starting from node ${startNode}.`] }));

  while (queue.length > 0) {
    const curr = queue.shift();
    frontier.delete(curr);
    visited.add(curr);

    steps.push(makeStep({ id: id++, line: 3, phase: 'visit', note: `Visit node ${curr}`, graphState: makeGraphState(visited, frontier, curr), variables: { current: curr, queueSize: queue.length, visitedCount: visited.size }, thinking: [`Dequeued node ${curr} — marking as visited.`, `Neighbors: ${adj[curr].join(', ')}`] }));

    for (const neighbor of adj[curr]) {
      if (!visited.has(neighbor)) {
        queue.push(neighbor);
        frontier.add(neighbor);
        steps.push(makeStep({ id: id++, line: 6, phase: 'enqueue', note: `Enqueue neighbor ${neighbor}`, graphState: makeGraphState(visited, frontier, curr), variables: { current: curr, neighbor, queueSize: queue.length }, thinking: [`Neighbor ${neighbor} not yet visited — adding to queue.`] }));
      }
    }
  }

  steps.push(makeStep({ id: id++, line: -1, phase: 'complete', note: 'BFS complete! All reachable nodes visited. ✓', graphState: makeGraphState(visited, new Set(), -1), thinking: ['BFS finished. All reachable nodes have been visited.', 'Visited in level-order (shortest path order).'] }));
  return steps;
}

// ─────────────────────────────────────────────
// DFS
// ─────────────────────────────────────────────
export function parseDFS(startNode = 0) {
  const steps = [];
  const { nodes, edges, adj } = makeSampleGraph();
  let id = 0;
  const visited = new Set();
  const callStack = [];

  const makeGraphState = (visited, current, stack) => ({
    nodes: nodes.map(n => ({
      ...n,
      state: n.id === current ? 'current'
           : stack.includes(n.id) ? 'frontier'
           : visited.has(n.id) ? 'visited'
           : 'default',
    })),
    edges,
  });

  steps.push(makeStep({ id: id++, line: 0, phase: 'init', note: `DFS from node ${startNode}`, graphState: makeGraphState(visited, -1, []), variables: { start: startNode, visited: '{}' }, thinking: ['DFS goes as deep as possible before backtracking.', 'Uses a call stack (implicit recursion) to track path.'] }));

  function dfs(node) {
    visited.add(node);
    callStack.push(node);
    steps.push(makeStep({ id: id++, line: 2, phase: 'visit', note: `Visit node ${node}`, graphState: makeGraphState(visited, node, [...callStack]), stackState: [...callStack], variables: { node, depth: callStack.length, visited: [...visited].join(',') }, thinking: [`Visiting node ${node} (depth ${callStack.length}).`, `Current path: ${callStack.join(' → ')}`] }));

    for (const neighbor of adj[node]) {
      if (!visited.has(neighbor)) {
        steps.push(makeStep({ id: id++, line: 4, phase: 'explore', note: `Explore edge ${node}→${neighbor}`, graphState: makeGraphState(visited, node, [...callStack]), stackState: [...callStack], variables: { node, neighbor }, thinking: [`Neighbor ${neighbor} not visited — recursing deeper.`] }));
        dfs(neighbor);
      }
    }

    callStack.pop();
    steps.push(makeStep({ id: id++, line: 7, phase: 'backtrack', note: `Backtrack from node ${node}`, graphState: makeGraphState(visited, node, [...callStack]), stackState: [...callStack], variables: { node, backtrack: true }, thinking: [`All neighbors of ${node} visited — backtracking.`] }));
  }

  dfs(startNode);
  steps.push(makeStep({ id: id++, line: -1, phase: 'complete', note: 'DFS complete! ✓', graphState: makeGraphState(visited, -1, []), thinking: ['DFS traversal complete.', 'Explored entire connected component from start node.'] }));
  return steps;
}

// ─────────────────────────────────────────────
// INORDER TRAVERSAL
// ─────────────────────────────────────────────
function makeSampleBST() {
  return {
    val: 4,
    left: { val: 2, left: { val: 1, left: null, right: null }, right: { val: 3, left: null, right: null } },
    right: { val: 6, left: { val: 5, left: null, right: null }, right: { val: 7, left: null, right: null } },
  };
}

function assignTreePositions(node, depth = 0, pos = 0, spacing = 80) {
  if (!node) return null;
  const x = 300 + pos * spacing;
  const y = 60 + depth * 80;
  return {
    ...node,
    x, y,
    left: assignTreePositions(node.left, depth+1, pos*2-1, spacing/1.5),
    right: assignTreePositions(node.right, depth+1, pos*2+1, spacing/1.5),
  };
}

export function parseInorderTraversal() {
  const steps = [];
  let id = 0;
  const root = makeSampleBST();
  const treeWithPos = assignTreePositions(root);
  const result = [];
  const callStack = [];

  const cloneTreeWithState = (node, currentVal, visitedVals) => {
    if (!node) return null;
    return {
      ...node,
      state: node.val === currentVal ? 'current'
           : visitedVals.includes(node.val) ? 'visited'
           : 'default',
      left: cloneTreeWithState(node.left, currentVal, visitedVals),
      right: cloneTreeWithState(node.right, currentVal, visitedVals),
    };
  };

  steps.push(makeStep({ id: id++, line: 0, phase: 'init', note: 'Start Inorder Traversal (Left → Root → Right)', treeState: cloneTreeWithState(treeWithPos, -1, []), thinking: ['Inorder traversal visits: Left subtree → Root → Right subtree.', 'For a BST, this yields a sorted sequence!'] }));

  function inorder(node) {
    if (!node) return;
    callStack.push(node.val);
    steps.push(makeStep({ id: id++, line: 2, phase: 'go-left', note: `At node ${node.val}, recurse LEFT`, treeState: cloneTreeWithState(treeWithPos, node.val, [...result]), stackState: [...callStack], variables: { current: node.val, result: [...result] }, thinking: [`At node ${node.val} — go left first (inorder rule).`] }));
    inorder(node.left);

    result.push(node.val);
    steps.push(makeStep({ id: id++, line: 4, phase: 'visit', note: `Visit node ${node.val} → result: [${result.join(', ')}]`, treeState: cloneTreeWithState(treeWithPos, node.val, [...result]), stackState: [...callStack], variables: { current: node.val, result: [...result] }, thinking: [`Visited node ${node.val}. Added to result.`, `Result so far: [${result.join(', ')}]`] }));

    steps.push(makeStep({ id: id++, line: 5, phase: 'go-right', note: `At node ${node.val}, recurse RIGHT`, treeState: cloneTreeWithState(treeWithPos, node.val, [...result]), stackState: [...callStack], variables: { current: node.val }, thinking: [`Now traversing right subtree of ${node.val}.`] }));
    inorder(node.right);
    callStack.pop();
  }

  inorder(root);
  steps.push(makeStep({ id: id++, line: -1, phase: 'complete', note: `Traversal complete! Result: [${result.join(', ')}] ✓`, treeState: cloneTreeWithState(treeWithPos, -1, result), thinking: ['Inorder traversal complete!', `Result: [${result.join(', ')}] — sorted ascending, as expected for a BST.`] }));
  return steps;
}

// ─────────────────────────────────────────────
// FIBONACCI DP
// ─────────────────────────────────────────────
export function parseFibDP(n = 8) {
  const steps = [];
  let id = 0;
  const dp = new Array(n + 1).fill(null);

  steps.push(makeStep({ id: id++, line: 0, phase: 'init', note: `Compute Fibonacci(${n}) using DP table`, dpState: { n, dp: [...dp], current: -1 }, variables: { n }, thinking: [`We build the DP table bottom-up to avoid redundant subproblem computation.`, `We need Fibonacci(${n}).`] }));

  dp[0] = 0;
  steps.push(makeStep({ id: id++, line: 2, phase: 'base', note: 'Base case: F(0) = 0', dpState: { n, dp: [...dp], current: 0 }, variables: { 'F(0)': 0 }, thinking: ['Base case: F(0) = 0 by definition.'] }));
  dp[1] = 1;
  steps.push(makeStep({ id: id++, line: 3, phase: 'base', note: 'Base case: F(1) = 1', dpState: { n, dp: [...dp], current: 1 }, variables: { 'F(0)': 0, 'F(1)': 1 }, thinking: ['Base case: F(1) = 1 by definition.'] }));

  for (let i = 2; i <= n; i++) {
    steps.push(makeStep({ id: id++, line: 5, phase: 'compute', note: `F(${i}) = F(${i-1}) + F(${i-2}) = ${dp[i-1]} + ${dp[i-2]}`, dpState: { n, dp: [...dp], current: i }, variables: { i, 'F(i-1)': dp[i-1], 'F(i-2)': dp[i-2] }, thinking: [`F(${i}) = F(${i-1}) + F(${i-2}) = ${dp[i-1]} + ${dp[i-2]}`, 'Reusing previously computed values from the table — no redundant work!'] }));
    dp[i] = dp[i-1] + dp[i-2];
    steps.push(makeStep({ id: id++, line: 5, phase: 'fill', note: `Set dp[${i}] = ${dp[i]}`, dpState: { n, dp: [...dp], current: i }, variables: { i, result: dp[i] }, thinking: [`Stored F(${i}) = ${dp[i]} in the table.`] }));
  }

  steps.push(makeStep({ id: id++, line: -1, phase: 'complete', note: `F(${n}) = ${dp[n]} ✓`, dpState: { n, dp: [...dp], current: n }, variables: { result: dp[n] }, thinking: [`Fibonacci(${n}) = ${dp[n]}`, 'DP approach: O(n) time, O(n) space — dramatically better than exponential recursion!'] }));
  return steps;
}

// ─────────────────────────────────────────────
// QUICK SORT
// ─────────────────────────────────────────────
export function parseQuickSort(arr) {
  const steps = [];
  const a = [...arr];
  let id = 0;

  steps.push(makeStep({ id: id++, line: 0, phase: 'init', note: 'Start Quick Sort', arrayState: a, thinking: ['Quick Sort selects a pivot and partitions the array around it.', 'Elements less than pivot go left; greater go right.'] }));

  function quickSort(array, low, high) {
    if (low >= high) return;

    // Pivot = last element
    const pivotIdx = high;
    const pivotVal = array[pivotIdx];
    steps.push(makeStep({ id: id++, line: 2, phase: 'pivot', note: `Pivot = ${pivotVal} at index ${pivotIdx} (range ${low}..${high})`, arrayState: [...array], highlights: { [pivotIdx]: 'pivot' }, variables: { low, high, pivot: pivotVal, pivotIdx }, thinking: [`Selected pivot: ${pivotVal} (last element of current partition ${low}..${high})`, 'Will partition: < pivot → left, > pivot → right.'] }));

    let i = low - 1;
    for (let j = low; j < high; j++) {
      steps.push(makeStep({ id: id++, line: 5, phase: 'compare', note: `Compare ${array[j]} with pivot ${pivotVal}`, arrayState: [...array], highlights: { [j]: 'comparing', [pivotIdx]: 'pivot', [i+1]: 'active' }, variables: { i, j, 'arr[j]': array[j], pivot: pivotVal }, thinking: [array[j] <= pivotVal ? `${array[j]} ≤ pivot — will move to left partition.` : `${array[j]} > pivot — stays in right partition.`] }));

      if (array[j] <= pivotVal) {
        i++;
        [array[i], array[j]] = [array[j], array[i]];
        if (i !== j) {
          steps.push(makeStep({ id: id++, line: 7, phase: 'swap', note: `Swap arr[${i}]=${array[i]} ↔ arr[${j}]=${array[j]}`, arrayState: [...array], highlights: { [i]: 'swapping', [j]: 'swapping', [pivotIdx]: 'pivot' }, variables: { i, j } }));
        }
      }
    }

    // Place pivot
    [array[i+1], array[pivotIdx]] = [array[pivotIdx], array[i+1]];
    const finalPivotPos = i + 1;
    steps.push(makeStep({ id: id++, line: 10, phase: 'place-pivot', note: `Pivot ${pivotVal} placed at final position ${finalPivotPos}`, arrayState: [...array], highlights: { [finalPivotPos]: 'sorted' }, variables: { pivotFinalPos: finalPivotPos, pivot: pivotVal }, thinking: [`Pivot ${pivotVal} is now at its correct sorted position (index ${finalPivotPos}).`] }));

    quickSort(array, low, finalPivotPos - 1);
    quickSort(array, finalPivotPos + 1, high);
  }

  quickSort(a, 0, a.length - 1);

  const allSorted = {};
  a.forEach((_, idx) => { allSorted[idx] = 'sorted'; });
  steps.push(makeStep({ id: id++, line: -1, phase: 'complete', note: 'Quick Sort complete! ✓', arrayState: a, highlights: allSorted, thinking: ['Quick Sort complete!', 'Average case O(n log n) time, O(log n) stack space.'] }));
  return steps;
}

// ─────────────────────────────────────────────
// MERGE SORT
// ─────────────────────────────────────────────
export function parseMergeSort(arr) {
  const steps = [];
  const a = [...arr];
  let id = 0;

  steps.push(makeStep({ id: id++, line: 0, phase: 'init', note: 'Start Merge Sort', arrayState: a, thinking: ['Merge Sort divides the array in half recursively, then merges sorted halves.', 'Guaranteed O(n log n) in all cases.'] }));

  function mergeSort(array, l, r) {
    if (l >= r) return;
    const mid = Math.floor((l + r) / 2);

    steps.push(makeStep({ id: id++, line: 2, phase: 'divide', note: `Divide [${l}..${r}] at mid=${mid}`, arrayState: [...array], highlights: { [l]: 'comparing', [r]: 'comparing', [mid]: 'active' }, variables: { l, r, mid }, thinking: [`Dividing range [${l}, ${r}] at midpoint ${mid}.`, 'Will sort each half then merge.'] }));

    mergeSort(array, l, mid);
    mergeSort(array, mid+1, r);

    // Merge
    const left = array.slice(l, mid+1);
    const right = array.slice(mid+1, r+1);
    steps.push(makeStep({ id: id++, line: 5, phase: 'merge-start', note: `Merge [${l}..${mid}] and [${mid+1}..${r}]`, arrayState: [...array], highlights: { [l]: 'comparing', [mid]: 'comparing', [mid+1]: 'comparing', [r]: 'comparing' }, variables: { left: left.join(','), right: right.join(',') }, thinking: [`Merging two sorted halves: [${left.join(',')}] and [${right.join(',')}]`] }));

    let i = 0, j = 0, k = l;
    while (i < left.length && j < right.length) {
      if (left[i] <= right[j]) { array[k] = left[i]; i++; }
      else                      { array[k] = right[j]; j++; }
      steps.push(makeStep({ id: id++, line: 8, phase: 'merge-fill', note: `Place ${array[k]} at index ${k}`, arrayState: [...array], highlights: { [k]: 'swapping' }, variables: { k, placed: array[k] } }));
      k++;
    }
    while (i < left.length  ) { array[k++] = left[i++]; }
    while (j < right.length  ) { array[k++] = right[j++]; }

    const h = {};
    for (let x = l; x <= r; x++) h[x] = 'sorted';
    steps.push(makeStep({ id: id++, line: 10, phase: 'merged', note: `Merged [${l}..${r}] successfully`, arrayState: [...array], highlights: h, thinking: [`Subarray [${l}..${r}] is now sorted: [${array.slice(l, r+1).join(', ')}]`] }));
  }

  mergeSort(a, 0, a.length - 1);

  const allSorted = {};
  a.forEach((_, idx) => { allSorted[idx] = 'sorted'; });
  steps.push(makeStep({ id: id++, line: -1, phase: 'complete', note: 'Merge Sort complete! ✓', arrayState: a, highlights: allSorted, thinking: ['Merge Sort complete! Stable sort with O(n log n) guarantee.'] }));
  return steps;
}

// ─────────────────────────────────────────────
// CODE SNIPPETS for each algorithm
// ─────────────────────────────────────────────
export const CODE_SNIPPETS = {
  bubbleSort: [
    'def bubble_sort(arr):',
    '    n = len(arr)',
    '    for i in range(n - 1):',
    '        for j in range(n - i - 1):',
    '            if arr[j] > arr[j+1]:',
    '                arr[j], arr[j+1] = arr[j+1], arr[j]',
    '    return arr',
  ],
  insertionSort: [
    'def insertion_sort(arr):',
    '    for i in range(1, len(arr)):',
    '        key = arr[i]',
    '        j = i - 1',
    '        while j >= 0 and arr[j] > key:',
    '            arr[j+1] = arr[j]',
    '            j -= 1',
    '        arr[j+1] = key',
    '    return arr',
  ],
  selectionSort: [
    'def selection_sort(arr):',
    '    n = len(arr)',
    '    for i in range(n):',
    '        min_idx = i',
    '        for j in range(i+1, n):',
    '            if arr[j] < arr[min_idx]:',
    '                min_idx = j',
    '        arr[i], arr[min_idx] = arr[min_idx], arr[i]',
    '    return arr',
  ],
  binarySearch: [
    'def binary_search(arr, target):',
    '    low, high = 0, len(arr) - 1',
    '    while low <= high:',
    '        mid = (low + high) // 2',
    '        if arr[mid] == target:',
    '            return mid',
    '        elif arr[mid] < target:',
    '            low = mid + 1',
    '        else:',
    '            high = mid - 1',
    '    return -1',
  ],
  bfs: [
    'def bfs(graph, start):',
    '    visited = set()',
    '    queue = [start]',
    '    while queue:',
    '        node = queue.pop(0)',
    '        visited.add(node)',
    '        for neighbor in graph[node]:',
    '            if neighbor not in visited:',
    '                queue.append(neighbor)',
    '    return visited',
  ],
  dfs: [
    'def dfs(graph, node, visited=None):',
    '    if visited is None: visited = set()',
    '    visited.add(node)',
    '    for neighbor in graph[node]:',
    '        if neighbor not in visited:',
    '            dfs(graph, neighbor, visited)',
    '    return visited',
    '',
    '    # Backtrack implicitly',
  ],
  inorderTraversal: [
    'def inorder(root):',
    '    result = []',
    '    def traverse(node):',
    '        if not node: return',
    '        traverse(node.left)',
    '        result.append(node.val)',
    '        traverse(node.right)',
    '    traverse(root)',
    '    return result',
  ],
  fibDP: [
    'def fibonacci_dp(n):',
    '    if n <= 1: return n',
    '    dp[0] = 0',
    '    dp[1] = 1',
    '    for i in range(2, n+1):',
    '        dp[i] = dp[i-1] + dp[i-2]',
    '    return dp[n]',
  ],
  quickSort: [
    'def quick_sort(arr, low, high):',
    '    if low < high:',
    '        pivot = arr[high]',
    '        i = low - 1',
    '        for j in range(low, high):',
    '            if arr[j] <= pivot:',
    '                i += 1',
    '                arr[i], arr[j] = arr[j], arr[i]',
    '        arr[i+1], arr[high] = arr[high], arr[i+1]',
    '        pi = i + 1',
    '        quick_sort(arr, low, pi - 1)',
    '        quick_sort(arr, pi + 1, high)',
  ],
  mergeSort: [
    'def merge_sort(arr):',
    '    if len(arr) <= 1: return arr',
    '    mid = len(arr) // 2',
    '    left = merge_sort(arr[:mid])',
    '    right = merge_sort(arr[mid:])',
    '    return merge(left, right)',
    '',
    'def merge(left, right):',
    '    result = []',
    '    i = j = 0',
    '    while i < len(left) and j < len(right):',
    '        if left[i] <= right[j]:',
    '            result.append(left[i]); i += 1',
    '        else:',
    '            result.append(right[j]); j += 1',
    '    return result + left[i:] + right[j:]',
  ],
};

// ─────────────────────────────────────────────
// MASTER PARSE FUNCTION
// ─────────────────────────────────────────────
export function parseAlgorithm(algorithmId, inputArray) {
  const arr = inputArray && inputArray.length > 0 ? [...inputArray] : [64, 34, 25, 12, 22, 11, 90];
  switch (algorithmId) {
    case 'bubbleSort':      return parseBubbleSort(arr);
    case 'insertionSort':   return parseInsertionSort(arr);
    case 'selectionSort':   return parseSelectionSort(arr);
    case 'binarySearch':    return parseBinarySearch(arr);
    case 'bfs':             return parseBFS(0);
    case 'dfs':             return parseDFS(0);
    case 'inorderTraversal':return parseInorderTraversal();
    case 'fibDP':           return parseFibDP(8);
    case 'quickSort':       return parseQuickSort(arr);
    case 'mergeSort':       return parseMergeSort(arr);
    default:                return parseBubbleSort(arr);
  }
}
