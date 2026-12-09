import { memo, useEffect, type CSSProperties } from 'react'
import { Handle, Position, useUpdateNodeInternals, type NodeProps } from 'reactflow'
import { categories, type FlowNodeData } from './applicationFlow'
function NodeHandles({ id, data, sourcePosition = Position.Right, targetPosition = Position.Left }: NodeProps<FlowNodeData>) {
  const updateNodeInternals = useUpdateNodeInternals()
  useEffect(() => { updateNodeInternals(id) }, [id, sourcePosition, targetPosition, updateNodeInternals])
  return <>
    {data.target && <Handle type="target" position={targetPosition} />}
    {data.source && <Handle type="source" position={sourcePosition} />}
  </>
}
function PlatformIcon({ platform }: { platform: FlowNodeData['platform'] }) {
  if (platform === 'android') {
    return <svg className="platform-icon" viewBox="0 0 48 48" aria-hidden="true" fill="#3c741f">
      <path d="M12 29c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V29zM40 29c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V29zM22 40c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V40zM30 40c0 1.1-.9 2-2 2s-2-.9-2-2v-9c0-1.1.9-2 2-2s2 .9 2 2V40zM14 18v15c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V18H14zM24 8c-6 0-9.7 3.6-10 8h20C33.7 11.6 30 8 24 8zM20 13.6c-.6 0-1-.4-1-1 0-.6.4-1 1-1s1 .4 1 1C21 13.1 20.6 13.6 20 13.6zM28 13.6c-.6 0-1-.4-1-1 0-.6.4-1 1-1s1 .4 1 1C29 13.1 28.6 13.6 28 13.6z" />
      <path d="m18 6 3 5m9-5-3 5" stroke="#3c741f" strokeWidth="2" strokeLinecap="round" />
    </svg>
  }
  return <svg className="platform-icon" viewBox="0 0 50 50" aria-hidden="true" fill="currentColor">
    <path d="M44.527 34.75c-1.078 2.395-1.598 3.465-2.985 5.578-1.941 2.953-4.679 6.641-8.062 6.664-3.012.027-3.793-1.965-7.879-1.93-4.086.02-4.938 1.969-7.953 1.938-3.387-.031-5.977-3.352-7.918-6.301-5.43-8.27-6.004-17.965-2.648-23.121 2.375-3.656 6.129-5.805 9.656-5.805 3.594 0 5.852 1.973 8.82 1.973 2.883 0 4.637-1.977 8.793-1.977 3.141 0 6.461 1.711 8.836 4.664-7.766 4.258-6.504 15.348 1.34 18.317ZM31.195 8.469c1.512-1.942 2.66-4.68 2.243-7.469-2.465.168-5.348 1.742-7.032 3.781-1.527 1.86-2.793 4.617-2.301 7.285 2.692.086 5.477-1.519 7.09-3.597Z" />
  </svg>
}
export const ClientNode = memo(function ClientNode(props: NodeProps<FlowNodeData>) {
  const { data, selected } = props
  const isWeb = data.platform === 'web'
  return <div className={`application-node device-node ${isWeb ? 'desktop-node' : `mobile-node mobile-node--${data.platform}`} ${selected ? 'is-selected' : ''}`} style={{ '--accent': categories[data.category].color } as CSSProperties}>
    <NodeHandles {...props} />
    {isWeb ? <>
      <div className="monitor-frame">
        <div className="monitor-screen">
          <span className="device-platform">Desktop / Web</span>
          <strong>{data.label}</strong>
          <span>{data.technology}</span>
          <span className="device-environment">Demo application</span>
        </div>
        <div className="monitor-bezel" aria-hidden="true"><i /></div>
      </div>
      <div className="monitor-neck" aria-hidden="true" /><div className="monitor-base" aria-hidden="true" />
    </> : <div className="phone-frame">
      <div className="phone-top" aria-hidden="true"><i className="phone-speaker" /><i className="phone-camera" /></div>
      <div className="phone-screen">
        <PlatformIcon platform={data.platform} />
        <strong>{data.label}</strong>
        <span>{data.platform === 'ios' ? 'SwiftUI · iOS' : 'Kotlin · Android'}</span>
        <span className="device-environment">Demo app</span>
      </div>
      <div className="phone-bottom" aria-hidden="true"><i /></div>
    </div>}
  </div>
})
export const ApplicationNode = memo(function ApplicationNode(props: NodeProps<FlowNodeData>) {
  const { data, selected } = props
  const category = categories[data.category]
  const symbol = { web: 'WEB', mobile: 'APP', backend: '{ }', service: 'svc', database: 'DB', external: '↗️', event: '≈' }[data.category]
  return <div className={`application-node service-card ${selected ? 'is-selected' : ''}`} style={{ '--accent': category.color } as CSSProperties}>
    <NodeHandles {...props} />
    <div className="service-heading"><span className="service-icon">{symbol}</span><span className="service-category">{category.label}</span></div>
    <strong className="service-name">{data.label}</strong>
    <p className="service-description">{data.description}</p>
    <div className="service-tech">{data.technology}</div>
  </div>
})