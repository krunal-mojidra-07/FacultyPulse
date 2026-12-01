import { getInitials, getAvatarColor } from '../../utils/avatar.js'

export default function Avatar({ id, name, size = 28 }) {
  return (
    <span
      className="avatar-badge"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        backgroundColor: getAvatarColor(id),
      }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  )
}
