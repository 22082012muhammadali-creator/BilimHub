export function formatPrice(amount) {
  return `${Number(amount || 0).toLocaleString('uz-UZ')} so‘m`
}

export function getInitials(fullName = '') {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}

export function getStatusBadgeClass(status) {
  const map = {
    Tasdiqlangan: 'badge badge-success',
    Kutilmoqda: 'badge badge-warning',
    'Bekor qilindi': 'badge badge-danger',
  }
  return map[status] || 'badge badge-muted'
}
