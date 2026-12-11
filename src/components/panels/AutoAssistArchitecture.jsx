import React, { useMemo, useState } from 'react'

export default function AutoAssistArchitecture({ diagram }) {
  const [activeNodeId, setActiveNodeId] = useState('fastapi')

  const activeNode = useMemo(
    () => diagram.nodes.find((n) => n.id === activeNodeId) || diagram.nodes[0],
    [diagram.nodes, activeNodeId]
  )

  const connectedIds = useMemo(() => {
    const set = new Set([activeNodeId])
    diagram.edges.forEach(([a, b]) => {
      if (a === activeNodeId) set.add(b)
      if (b === activeNodeId) set.add(a)
    })
    return set
  }, [diagram.edges, activeNodeId])

  return (
    <div className="arch-explorer">
      <div className="arch-header">
        <div>
          <h4>System Architecture (Verified from Repository)</h4>
          <p className="arch-summary">{diagram.summary}</p>
        </div>
        <div className="arch-legend">
          <span className="arch-badge implemented">Implemented</span>
          <span className="arch-badge experimental">Experimental</span>
        </div>
      </div>

      <div className="arch-grid" role="list" aria-label="AutoAssist AI architecture components">
        {diagram.nodes.map((node) => {
          const isSelected = node.id === activeNodeId
          const isConnected = connectedIds.has(node.id)
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setActiveNodeId(node.id)}
              className={`arch-node ${node.status} ${isSelected ? 'selected' : ''} ${
                isConnected ? 'connected' : 'dimmed'
              }`}
              aria-pressed={isSelected}
            >
              <span className="arch-node-layer">{node.layer}</span>
              <span className="arch-node-title">{node.label}</span>
              <span className="arch-node-sub">{node.subtitle}</span>
            </button>
          )
        })}
      </div>

      {activeNode && (
        <div className="arch-detail" aria-live="polite">
          <div className="arch-detail-head">
            <strong>{activeNode.label}</strong>
            <span className={`arch-badge ${activeNode.status}`}>
              {activeNode.status === 'implemented' ? 'Implemented' : 'Experimental'}
            </span>
          </div>
          <p>{activeNode.details}</p>
        </div>
      )}
    </div>
  )
}
