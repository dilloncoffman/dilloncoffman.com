export default function SunMark({
  className = "h-5 w-5",
}: {
  className?: string
}) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <circle
        cx="16"
        cy="16"
        r="7"
        fill="#FFDFA9"
        stroke="#332E26"
        strokeWidth="2"
      />
      <circle
        cx="16"
        cy="16"
        r="3"
        fill="#FFA23E"
        stroke="#332E26"
        strokeWidth="1.5"
      />
      <g stroke="#332E26" strokeWidth="2" strokeLinecap="round">
        <path d="M16 2.5 V6.5 M16 25.5 V29.5 M2.5 16 H6.5 M25.5 16 H29.5" />
        <path d="M6.2 6.2 L9 9 M23 23 L25.8 25.8 M25.8 6.2 L23 9 M9 23 L6.2 25.8" />
      </g>
    </svg>
  )
}
