export function FieldError({ message, t }) {
  if (!message) return null
  return (
    <span style={{ display: 'block', marginTop: 5, fontSize: 12, color: 'var(--danger)' }}>
      {t(message)}
    </span>
  )
}
