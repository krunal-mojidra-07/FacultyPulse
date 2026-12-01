// Small, dependency-free helper so every faculty name gets a consistent
// "initials" avatar colour across the whole app (tables, comparison view).

const PALETTE = ['#2B4570', '#1F7A5C', '#8A6200', '#6E4C9E', '#2B7A8C', '#9E4C6E']

export function getInitials(name) {
  const cleaned = name.replace(/^(Dr\.|Prof\.)\s*/i, '')
  const parts = cleaned.split(' ').filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function getAvatarColor(id) {
  let hash = 0
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) % PALETTE.length
  }
  return PALETTE[Math.abs(hash) % PALETTE.length]
}
