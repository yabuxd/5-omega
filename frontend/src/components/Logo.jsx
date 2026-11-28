export default function Logo({ size = 72, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 28 L32 8 L56 28 V54 H8 Z" fill="#E11D2E" />
      <path d="M24 34 h16 a2 2 0 0 1 2 2 v10 H22 V36 a2 2 0 0 1 2-2z" fill="#fff" />
      <circle cx="32" cy="30" r="7" fill="#fff" />
      <path
        d="M29 30 h6 M32 27 v6"
        stroke="#E11D2E"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
