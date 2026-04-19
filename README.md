# AlgoFlow — Interactive Algorithm Visualizer

A premium, production-ready interactive algorithm visualizer designed to combine algorithm execution, AI-assisted reasoning, debugging intelligence, and interview preparation.

**Live Demo:**  
https://algo-flow-interactive-algorithm-vis.vercel.app

## 🎯 Overview

AlgoFlow goes beyond typical visualizers by explaining *why* steps happen, not just *what* happens. It features a modern, handcrafted UI built with React, D3, Framer Motion, and Zustand.

With support for 10 core algorithms spanning Array Sorting, Graph Traversal, Tree Traversal, and Dynamic Programming, AlgoFlow helps developers build an intuitive understanding of complex data structures and algorithmic patterns.

## ✨ Core Features

*   **Intelligent Execution Engine:** Step forward, step backward, pause, and auto-play seamlessly. Time-travel debugging lets you instantly see previous execution states.
*   **High-Fidelity Visualizations:**
    *   Animated Bar Charts for Sorting Arrays
    *   SVG Force-Directed Graphs for BFS/DFS
    *   Binary Search Trees for Inorder Traversal
    *   Real-time DP Tables with Recurrence Relation overlay
*   **🧠 Thinking Mode:** Displays AI-assisted, per-step reasoning explaining the logic, pattern, and decision-making behind the current execution phase.
*   **Code ↔ Execution Sync:** A synchronized Python code panel highlights the exact active line and updates the live variable inspector on every tick.
*   **Speed Controls:** Seamlessly adjust execution speed (¼× to 4×) on the fly.
*   **Keyboard Shortcuts:** Intuitive control (`Space` for play/pause, `←`/`→` for stepping, `esc` to close panels).

## 🧩 Supported Algorithms

| Algorithm | Pattern | Space / Time Complexity |
| :--- | :--- | :--- |
| **Bubble Sort** | Comparison Sort | Time: `O(n²)` | Space: `O(1)` |
| **Insertion Sort** | Comparison Sort | Time: `O(n²)` | Space: `O(1)` |
| **Selection Sort** | Comparison Sort | Time: `O(n²)` | Space: `O(1)` |
| **Quick Sort** | Divide & Conquer | Time: `O(n log n) avg` | Space: `O(log n)` |
| **Merge Sort** | Divide & Conquer | Time: `O(n log n)` | Space: `O(n)` |
| **Binary Search** | Binary Search | Time: `O(log n)` | Space: `O(1)` |
| **Breadth-First Search (BFS)** | Graph Traversal | Time: `O(V+E)` | Space: `O(V)` |
| **Depth-First Search (DFS)** | Graph Traversal | Time: `O(V+E)` | Space: `O(V)` |
| **Inorder Traversal** | Tree Traversal | Time: `O(n)` | Space: `O(h)` |
| **Fibonacci (DP)** | Dynamic Programming | Time: `O(n)` | Space: `O(n)` |

## 🧱 Tech Stack

*   **Frontend Framework:** React 18 & Vite
*   **State Management:** Zustand
*   **Animations:** Framer Motion
*   **Styling:** Custom CSS Variables & Tokens (Zero boilerplate/framework)
*   **Architecture:** Component-based, cleanly decoupled Parsing Engine, State Machine, and Render Layer.

## 🚀 Getting Started

Ensure you have Node.js (v18+) installed.

### 1. navigate to the directory
```bash
cd algoflow
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the development server
```bash
npm run dev
```

The app will start at `http://localhost:5173` (or the next available port).

## 📂 Architecture Overview

```text
algoflow/
├── src/
│   ├── engine/                 # Parsing logic and interval execution engine
│   ├── visualizers/            # D3/SVG Rendering components (Array, Graph, Tree, DP)
│   ├── panels/                 # Floating UI panels (Input, Code, Thinking)
│   ├── controls/               # Playback scrubber and settings
│   ├── store/                  # Zustand global application state
│   └── styles/                 # Core design token system
```

---
*Architected and designed for the optimal developer learning experience.*
