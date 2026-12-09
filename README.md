# React Flow Showcase
Interactive architecture diagram of a shopping app (web, iOS and Android clients, backends, services, databases and events), built with React 19, TypeScript, Vite, [React Flow v11](https://reactflow.dev/) and Dagre. It uses demo data and isn't connected to live services.
## Application diagram

```mermaid
flowchart LR
  WEB["Shop web app<br/>React · browser"]
  IOS["Shop for iOS<br/>SwiftUI"]
  ANDROID["Shop for Android<br/>Kotlin"]

  WEB_BE["Web backend<br/>Node.js · REST"]
  MOBILE_BE["Mobile backend<br/>Node.js · REST"]

  CATALOG["Catalog service<br/>Java · Spring Boot"]
  ORDERS["Order service<br/>Java · Spring Boot"]

  PRODUCTS[("Product database<br/>PostgreSQL")]
  ORDERS_DB[("Order database<br/>PostgreSQL")]
  PAYMENTS["Payment provider<br/>External HTTPS API"]
  EVENTS{{"Order events<br/>Kafka"}}
  NOTIFICATIONS["Notification worker<br/>Node.js consumer"]

  WEB -->|HTTPS /api| WEB_BE
  IOS -->|HTTPS /v1| MOBILE_BE
  ANDROID -->|HTTPS /v1| MOBILE_BE

  WEB_BE -->|GET /products| CATALOG
  MOBILE_BE -->|GET /products| CATALOG
  WEB_BE -->|POST /orders| ORDERS
  MOBILE_BE -->|POST /orders| ORDERS

  CATALOG -->|Read products| PRODUCTS
  ORDERS -->|Authorize payment| PAYMENTS
  ORDERS -->|Save order| ORDERS_DB
  ORDERS -->|order.created| EVENTS
  EVENTS -.->|Consume event| NOTIFICATIONS

  classDef client fill:#eef4ff,stroke:#1d4ed8,stroke-width:2px,color:#17243a
  classDef backend fill:#eef6fb,stroke:#0369a1,stroke-width:2px,color:#17243a
  classDef service fill:#edf8f6,stroke:#0f766e,stroke-width:2px,color:#17243a
  classDef database fill:#faf4ec,stroke:#92400e,stroke-width:2px,color:#17243a
  classDef external fill:#fff4ed,stroke:#c2410c,stroke-width:2px,color:#17243a
  classDef event fill:#fdeef5,stroke:#be185d,stroke-width:2px,color:#17243a

  class WEB,IOS,ANDROID client
  class WEB_BE,MOBILE_BE backend
  class CATALOG,ORDERS,NOTIFICATIONS service
  class PRODUCTS,ORDERS_DB database
  class PAYMENTS external
  class EVENTS event
```

The solid arrows represent synchronous requests or database calls. The dashed arrow represents the asynchronous order event consumed by the notification worker.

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