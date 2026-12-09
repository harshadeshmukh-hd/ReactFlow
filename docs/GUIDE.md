# Building it from scratch
## 1. Set up
```bash
npm create vite@latest react-flow-showcase -- --template react-ts
cd react-flow-showcase
npm install reactflow dagre html2canvas
npm install -D @types/dagre
```
Delete the starter files: `src/App.css`, `src/assets/` and `public/`. Also remove the favicon `<link>` from `index.html`.
## 2. Data model: `src/applicationFlow.ts`
- `categories`: label and colour for each component type.
- `node()` and `edge()` helpers. A node with a `platform` gets the `client` type; all other nodes get the `application` type. Async edges are dashed and animated.
- `layoutNodes()`: runs Dagre and converts each node's centre point to its top-left position:
```ts
graph.setGraph({ rankdir: direction, ranksep: 120, nodesep: 40 })
nodes.forEach((n) => graph.setNode(n.id, nodeDimensions(n)))
edges.forEach((e) => graph.setEdge(e.source, e.target))
dagre.layout(graph)
// position = { x: point.x - width / 2, y: point.y - height / 2 }
```
## 3. Nodes: `src/ApplicationNodes.tsx`
- `ClientNode` draws a monitor or a phone. `ApplicationNode` draws a service card. Wrap both in `memo`.
- When the layout direction changes, call `updateNodeInternals(id)` so the edges follow the moved handles.
- Pass the category colour to CSS through a `--accent` CSS variable.
## 4. App: `src/App.tsx`
- Define `nodeTypes` outside the component, and wrap `App` in `ReactFlowProvider`.
- Keep nodes and edges in `useNodesState` and `useEdgesState`. Derive search, trace and filters with `useMemo`.
- **Trace:** run a breadth-first search over the edges, upstream and downstream from the selected node. Add `is-dimmed` and `is-traced` classes.
- **Connections:** `isValidConnection` blocks self-loops, duplicate edges and invalid source/target roles.
- **Export:** `await import('html2canvas')` and render at 2× scale. Leave out the minimap and controls.
- **Viewport:** open at 90% zoom instead of using `fitView`, so labels stay readable.
## 5. Styles: `src/index.css`
Keep `.desktop-node`, `.mobile-node` and `.service-card` the same size as `nodeDimensions()`.
## Troubleshooting
| Problem | Fix |
| --- | --- |
| Blank canvas | Give the React Flow parent element a height |
| Nodes and edges are unstyled | Import `reactflow/dist/style.css` |
| `useReactFlow` throws an error | Render the component inside `ReactFlowProvider` |
| Edges attach to the wrong side | Call `updateNodeInternals` when handle positions change |
| Nodes overlap | Make the CSS sizes match `nodeDimensions()` |