import { useCallback, useMemo, useRef, useState } from 'react'
import {
  addEdge, Background, BackgroundVariant, ControlButton, Controls, MarkerType, MiniMap,
  ReactFlow, ReactFlowProvider, useEdgesState, useNodesState, useReactFlow,
  type Connection, type Edge, type Node,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { ApplicationNode, ClientNode } from './ApplicationNodes'
import { categories, initialEdges, initialNodes, layoutNodes, type Category, type FlowNodeData } from './applicationFlow'
const nodeTypes = { application: ApplicationNode, client: ClientNode }
const START_ZOOM = 0.9
const categoryOf = (node: Node) => categories[(node.data as FlowNodeData).category]
// Walk the graph in one direction to find every component on that side of the selected node.
function collectConnected(start: string, edges: Edge[], direction: 'upstream' | 'downstream') {
  const found = new Set<string>()
  const queue = [start]
  while (queue.length) {
    const current = queue.shift()!
    for (const edge of edges) {
      const next = direction === 'downstream'
        ? (edge.source === current ? edge.target : null)
        : (edge.target === current ? edge.source : null)
      if (next && next !== start && !found.has(next)) {
        found.add(next)
        queue.push(next)
      }
    }
  }
  return found
}
function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [search, setSearch] = useState('')
  const [showMap, setShowMap] = useState(false)
  const [hiddenCategories, setHiddenCategories] = useState(new Set<string>())
  const [exporting, setExporting] = useState(false)
  const [exportNote, setExportNote] = useState('')
  const [direction, setDirection] = useState<'LR' | 'TB'>('LR')
  const flowWrapperRef = useRef<HTMLDivElement>(null)
  const reactFlow = useReactFlow()
  const query = search.trim().toLowerCase()
  const matchesQuery = useCallback((node: Node<FlowNodeData>) =>
    Boolean(query) && `${node.data.label} ${node.data.technology} ${node.id}`.toLowerCase().includes(query), [query])
  const matchCount = nodes.filter((n) => !hiddenCategories.has(n.data.category)).filter(matchesQuery).length
  // Selecting one component traces everything that leads to it and everything it triggers.
  const trace = useMemo(() => {
    const selected = nodes.filter((node) => node.selected)
    if (selected.length !== 1) return null
    const focus = selected[0]
    const upstream = collectConnected(focus.id, edges, 'upstream')
    const downstream = collectConnected(focus.id, edges, 'downstream')
    const upstreamPath = new Set([...upstream, focus.id])
    const downstreamPath = new Set([...downstream, focus.id])
    const edgeIds = new Set(edges
      .filter((e) => (upstream.has(e.source) && upstreamPath.has(e.target)) || (downstreamPath.has(e.source) && downstream.has(e.target)))
      .map((e) => e.id))
    return { focus, upstream, downstream, nodeIds: new Set([...upstream, ...downstream, focus.id]), edgeIds }
  }, [nodes, edges])
  const displayedNodes = useMemo(() => nodes.filter((node) => !hiddenCategories.has(node.data.category)).map((node) => ({
    ...node,
    className: [matchesQuery(node) && 'search-match', trace && !trace.nodeIds.has(node.id) && 'is-dimmed'].filter(Boolean).join(' '),
  })), [nodes, hiddenCategories, matchesQuery, trace])
  const displayedEdges = useMemo(() => edges.filter((edge) => !hiddenCategories.has(nodes.find((n) => n.id === edge.source)?.data.category || '') && !hiddenCategories.has(nodes.find((n) => n.id === edge.target)?.data.category || '')).map((edge) => ({
    ...edge,
    className: trace ? (trace.edgeIds.has(edge.id) ? 'is-traced' : 'is-dimmed') : undefined,
  })), [edges, nodes, hiddenCategories, trace])
  const clearTrace = () => setNodes((current) => current.map((node) => node.selected ? { ...node, selected: false } : node))
  const isValidConnection = useCallback(({ source, target }: Connection) =>
    Boolean(source && target && source !== target &&
      nodes.find((n) => n.id === source)?.data.source &&
      nodes.find((n) => n.id === target)?.data.target &&
      !edges.some((e) => e.source === source && e.target === target)), [nodes, edges])
  const onConnect = useCallback((connection: Connection) => {
    if (!isValidConnection(connection)) return
    setEdges((current) => addEdge({ ...connection, label: 'Custom connection', type: 'smoothstep',
      markerEnd: { type: MarkerType.ArrowClosed, color: '#52657c' } }, current))
  }, [isValidConnection, setEdges])
  // Start at a legible scale; the minimap and fit-view control provide the overview.
  const showStart = useCallback((currentNodes: Node[], duration = 300) => {
    if (!currentNodes.length) return
    const x = Math.min(...currentNodes.map((node) => node.position.x))
    const y = Math.min(...currentNodes.map((node) => node.position.y))
    reactFlow.setViewport({ x: 48 - x * START_ZOOM, y: 48 - y * START_ZOOM, zoom: START_ZOOM }, { duration })
  }, [reactFlow])
  const applyLayout = (direction: 'TB' | 'LR') => {
    const nextNodes = layoutNodes(initialNodes, edges, direction)
    setNodes(nextNodes)
    setDirection(direction)
    showStart(nextNodes)
  }
  const exportImage = async () => {
    if (!flowWrapperRef.current || exporting) return
    setExporting(true)
    setExportNote('')
    try {
      const { default: html2canvas } = await import('html2canvas')
      const canvas = await html2canvas(flowWrapperRef.current, {
        backgroundColor: '#f5f7fb', scale: 2, logging: false,
        ignoreElements: (element) => ['react-flow__minimap', 'react-flow__controls'].some((name) => element.classList.contains(name)),
      })
      const link = document.createElement('a')
      link.download = `shopping-app-flow-${Date.now()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      setExportNote('PNG download requested.')
    } catch {
      setExportNote('Could not export the image. Please try again.')
    } finally { setExporting(false) }
  }
  const toggleCategory = (category: string) => {
    setHiddenCategories((prev) => {
      const next = new Set(prev)
      if (next.has(category)) {
        next.delete(category)
      } else {
        next.add(category)
      }
      return next
    })
  }
  const resetFlow = () => {
    setNodes(initialNodes)
    setEdges(initialEdges)
    setSearch('')
    setDirection('LR')
    setHiddenCategories(new Set())
    setExportNote('')
    showStart(initialNodes)
  }
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="headline-wrap"><p className="eyebrow">React Flow showcase</p><h1>Shop architecture</h1><p className="intro">Web, iOS & Android</p></div>
      <label className="search-box"><span>Find a component</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Try orders, iOS or PostgreSQL" /></label>
      {query && <p className="search-count" role="status">{matchCount} matching component{matchCount === 1 ? '' : 's'} highlighted</p>}
      <section className="trace-block" aria-live="polite">
        <h2>Trace a flow</h2>
        {trace ? <div className="trace-card">
          <span className="trace-label">Tracing</span>
          <strong>{trace.focus.data.label}</strong>
          <dl>
            <div><dt>Calls into it</dt><dd>{trace.upstream.size}</dd></div>
            <div><dt>Triggered by it</dt><dd>{trace.downstream.size}</dd></div>
          </dl>
          <button type="button" onClick={clearTrace}>Clear trace</button>
        </div> : <p>Click a component in the diagram to highlight its full path. Unrelated parts fade out.</p>}
      </section>
      <section className="legend-block"><h2>Component types</h2><ul className="legend-list">
        {(Object.keys(categories) as Category[]).map((type) => <li key={type} className="legend-item">
          <label className="legend-toggle">
            <input type="checkbox" checked={!hiddenCategories.has(type)} onChange={() => toggleCategory(type)} />
            <span className="legend-dot" style={{ background: categories[type].color }} /><span className="legend-label-text">{categories[type].label}</span>
          </label><small>{nodes.filter((n) => n.data.category === type).length}</small>
        </li>)}
      </ul></section>
      <div className="edge-key"><h2>Connections</h2><span><i />Request / database call</span><span><i className="async-line" />Asynchronous event</span></div>
      <p className="demo-note">Demo data · Not connected to live services</p>
    </aside>
    <main className="canvas-panel">
      <header className="canvas-header">
        <div className="canvas-heading"><h2>Application flow</h2><span>{nodes.length} components · {edges.length} connections</span></div>
        <div className="toolbar-panel" role="toolbar" aria-label="Diagram actions">
          <div className="layout-switch" role="group" aria-label="Layout direction">
            <button type="button" aria-pressed={direction === 'LR'} onClick={() => applyLayout('LR')}>Horizontal</button>
            <button type="button" aria-pressed={direction === 'TB'} onClick={() => applyLayout('TB')}>Vertical</button>
          </div>
          <button type="button" onClick={resetFlow}>Reset</button>
          <button type="button" className="export-button" onClick={exportImage} disabled={exporting} aria-busy={exporting}
            aria-label={exporting ? 'Exporting PNG' : 'Download PNG'} title="Download PNG">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v10m0 0-4-4m4 4 4-4M5 15v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" /></svg>
          </button>
        </div>
      </header>
      <div ref={flowWrapperRef} className="flow-canvas-shell">
      <ReactFlow nodes={displayedNodes} edges={displayedEdges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
        onConnect={onConnect} isValidConnection={isValidConnection} onInit={() => showStart(nodes, 0)} minZoom={0.1} maxZoom={2}
        defaultEdgeOptions={{ type: 'smoothstep', style: { stroke: '#52657c', strokeWidth: 2 }, labelStyle: { fill: '#24364b', fontSize: 14, fontWeight: 600 }, labelBgStyle: { fill: '#ffffff' } }}>
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="#c4cedd" />
        {showMap && <MiniMap position="bottom-right" pannable zoomable ariaLabel="Bird's-eye view of the application flow"
          nodeColor={(node) => `${categoryOf(node).color}33`} nodeStrokeColor={(node) => categoryOf(node).color}
          nodeStrokeWidth={2} nodeBorderRadius={18} maskColor="rgba(214, 223, 235, 0.65)" maskStrokeColor="#1d4ed8" maskStrokeWidth={2} />}
        <Controls showInteractive={false} fitViewOptions={{ padding: 0.12, duration: 350 }} aria-label="Zoom controls">
          <ControlButton onClick={() => setShowMap((visible) => !visible)} aria-pressed={showMap}
            aria-label={showMap ? "Hide bird's-eye view" : "Show bird's-eye view"} title={showMap ? "Hide bird's-eye view" : "Show bird's-eye view"}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4Zm1 2.1 4 1.7v10.1l-4-1.7V6.1Z" /></svg>
          </ControlButton>
        </Controls>
      </ReactFlow>
      </div>
      <footer className="canvas-footer"><span>Click a component to trace it · Drag to pan · Scroll to zoom</span><span className="export-status" role="status">{exportNote}</span></footer>
    </main>
  </div>
}
export default function AppWrapper() {
  return <ReactFlowProvider><App /></ReactFlowProvider>
}