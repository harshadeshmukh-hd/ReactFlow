import dagre from 'dagre'
import { MarkerType, Position, type Edge, type Node } from 'reactflow'
export const categories = {
  web: { label: 'Web client', color: '#1d4ed8' },
  mobile: { label: 'Mobile apps', color: '#6d28d9' },
  backend: { label: 'App backends', color: '#0369a1' },
  service: { label: 'Services', color: '#0f766e' },
  database: { label: 'Databases', color: '#92400e' },
  external: { label: 'External API', color: '#c2410c' },
  event: { label: 'Events', color: '#be185d' },
} as const
export type Category = keyof typeof categories
export type FlowNodeData = {
  label: string
  category: Category
  technology: string
  description: string
  platform?: 'web' | 'ios' | 'android'
  source: boolean
  target: boolean
}
function node(id: string, label: string, category: Category, technology: string,
  description: string, platform?: FlowNodeData['platform']): Node<FlowNodeData> {
  return {
    id, type: platform ? 'client' : 'application', position: { x: 0, y: 0 },
    data: { label, category, technology, description, platform,
      source: !['database', 'external'].includes(category) && id !== 'notifications',
      target: !platform },
  }
}
const seedNodes = [
  node('web', 'Shop web app', 'web', 'React · browser', 'Browse products and check out', 'web'),
  node('ios', 'Shop for iOS', 'mobile', 'SwiftUI · iOS', 'Native shopping and checkout', 'ios'),
  node('android', 'Shop for Android', 'mobile', 'Kotlin · Android', 'Native shopping and checkout', 'android'),
  node('web-backend', 'Web backend', 'backend', 'Node.js · REST API', 'Builds page data for the storefront'),
  node('mobile-backend', 'Mobile backend', 'backend', 'Node.js · REST API', 'Serves compact responses to the apps'),
  node('catalog', 'Catalog service', 'service', 'Java · Spring Boot', 'Lists products, prices and availability'),
  node('orders', 'Order service', 'service', 'Java · Spring Boot', 'Validates checkout and creates orders'),
  node('products-db', 'Product database', 'database', 'PostgreSQL', 'Stores products, prices and stock'),
  node('orders-db', 'Order database', 'database', 'PostgreSQL', 'Stores orders and payment references'),
  node('payments', 'Payment provider', 'external', 'External HTTPS API', 'Authorizes payment with a saved token'),
  node('events', 'Order events', 'event', 'Kafka · order.created', 'Publishes confirmed orders asynchronously'),
  node('notifications', 'Notification worker', 'service', 'Node.js · consumer', 'Sends the customer an order confirmation'),
]
function edge(source: string, target: string, label: string, async = false): Edge {
  const color = async ? '#be185d' : '#52657c'
  return {
    id: `${source}-${target}`, source, target, label, type: 'smoothstep',
    animated: async,
    markerEnd: { type: MarkerType.ArrowClosed, color },
    style: { stroke: color, strokeWidth: 2, ...(async ? { strokeDasharray: '6 4' } : {}) },
    labelStyle: { fill: '#24364b', fontSize: 14, fontWeight: 600 },
    labelBgStyle: { fill: '#ffffff', fillOpacity: 1 },
    labelBgPadding: [7, 4], labelBgBorderRadius: 5,
  }
}
export const initialEdges = [
  edge('web', 'web-backend', 'HTTPS /api'),
  edge('ios', 'mobile-backend', 'HTTPS /v1'),
  edge('android', 'mobile-backend', 'HTTPS /v1'),
  edge('web-backend', 'catalog', 'GET /products'),
  edge('mobile-backend', 'catalog', 'GET /products'),
  edge('web-backend', 'orders', 'POST /orders'),
  edge('mobile-backend', 'orders', 'POST /orders'),
  edge('catalog', 'products-db', 'Read products'),
  edge('orders', 'payments', 'Authorize payment'),
  edge('orders', 'orders-db', 'Save order'),
  edge('orders', 'events', 'order.created', true),
  edge('events', 'notifications', 'Consume event', true),
]
// Keep these dimensions in sync with the device and service shapes in index.css.
export function nodeDimensions(node: Node<FlowNodeData>) {
  if (node.data.platform === 'web') return { width: 220, height: 160 }
  if (node.data.platform) return { width: 120, height: 200 }
  return { width: 220, height: 140 }
}
export function layoutNodes(nodes: Node<FlowNodeData>[], edges: Edge[], direction: 'LR' | 'TB') {
  const graph = new dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}))
  graph.setGraph({ rankdir: direction, ranksep: 120, nodesep: 40, marginx: 24, marginy: 24 })
  nodes.forEach((n) => graph.setNode(n.id, nodeDimensions(n)))
  edges.forEach((e) => graph.setEdge(e.source, e.target))
  dagre.layout(graph)
  return nodes.map((n) => {
    const point = graph.node(n.id)
    const { width, height } = nodeDimensions(n)
    return { ...n, position: { x: point.x - width / 2, y: point.y - height / 2 },
      sourcePosition: direction === 'LR' ? Position.Right : Position.Bottom,
      targetPosition: direction === 'LR' ? Position.Left : Position.Top }
  })
}
export const initialNodes = layoutNodes(seedNodes, initialEdges, 'LR')