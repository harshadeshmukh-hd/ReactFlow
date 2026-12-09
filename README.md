# React Flow Showcase
<img width="944" height="391" alt="image" src="https://github.com/user-attachments/assets/6785e9cd-0226-4431-bd8b-2c9bab99b8fd" />

Interactive architecture diagram of a shopping app (web, iOS and Android clients, backends, services, databases and events), built with React 19, TypeScript, Vite, [React Flow v11](https://reactflow.dev/) and Dagre. It uses demo data and isn't connected to live services.
## Quick start
Requires Node.js 20+.
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run lint
```
## Features
- Device-shaped client nodes and colour-coded service cards
- Solid arrows for calls, animated dashed arrows for async events
- Dagre auto layout, switchable between horizontal and vertical
- Search highlighting, click-to-trace (upstream and downstream), category filters
- Drag nodes and add connections; invalid connections are blocked
- Zoom controls, a toggleable minimap, PNG export and reset
## Structure
| File | Purpose |
| --- | --- |
| [src/applicationFlow.ts](src/applicationFlow.ts) | Graph data and Dagre layout. Edit this file to change the diagram |
| [src/ApplicationNodes.tsx](src/ApplicationNodes.tsx) | Custom node components |
| [src/App.tsx](src/App.tsx) | State, sidebar, toolbar and canvas |
| [src/index.css](src/index.css) | Styles. Node sizes must match `nodeDimensions()` |
To rebuild the project step by step, see [docs/from-scratch-guide.md](docs/from-scratch-guide.md).
