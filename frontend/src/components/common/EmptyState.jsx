import { Inbox } from 'lucide-react'

export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 14,
          background: 'var(--bg-accent-soft)',
          color: 'var(--primary)',
          display: 'grid',
          placeItems: 'center',
          margin: '0 auto 14px',
        }}
      >
        <Inbox size={22} />
      </div>
      <h3 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>
        {title}
      </h3>
      <p style={{ fontSize: 14, marginBottom: action ? 18 : 0, maxWidth: 420, marginInline: 'auto' }}>
        {description}
      </p>
      {action}
    </div>
  )
}
