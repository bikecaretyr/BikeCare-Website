import { useId } from 'react'

function Wheel({ cx }: { cx: number }) {
  return (
    <g>
      <circle cx={cx} cy="250" r="72" stroke="#3a4154" strokeWidth="18" />
      <circle cx={cx} cy="250" r="56" stroke="currentColor" strokeWidth="3" />
      {[0, 30, 60, 90, 120, 150].map(angle => (
        <line
          key={angle}
          x1={cx - 56}
          y1="250"
          x2={cx + 56}
          y2="250"
          stroke="#596178"
          strokeWidth="2"
          transform={`rotate(${angle} ${cx} 250)`}
        />
      ))}
      <circle cx={cx} cy="250" r="14" fill="#090b10" stroke="currentColor" strokeWidth="5" />
    </g>
  )
}

/** A line drawing of a motorcycle */
export function BikeArt({ className = '' }: { className?: string }) {
  const paint = `paint-${useId()}`
  return (
    <svg viewBox="0 0 560 340" fill="none" className={`text-brand ${className}`} aria-hidden>
      <defs>
        <linearGradient id={paint} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbbf24" />
          <stop offset="1" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      {/* Speed lines and floor */}
      <g stroke="currentColor" strokeLinecap="round" strokeWidth="4" opacity="0.45">
        <path d="M4 120h74M28 150h42M0 182h54" />
      </g>
      <path d="M30 325h500" stroke="#3a4154" strokeWidth="3" strokeDasharray="28 14" />
      <Wheel cx={128} />
      <Wheel cx={436} />
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* Swing arm, frame and forks */}
        <path d="M128 250l110-12M238 238l-46-92M238 238l112-102" stroke="#8a92a8" strokeWidth="12" />
        <path d="M436 250L372 112" stroke="#c7ccd9" strokeWidth="14" />
        <path d="M372 112l-14-30M358 82l-34-8M358 82l30-10" stroke="#c7ccd9" strokeWidth="9" />
        {/* Tank, seat and tail */}
        <path d="M232 130c22-42 74-52 130-22l-18 40-92 8z" fill={`url(#${paint})`} />
        <path
          d="M232 130l-20 26-66-10c-20-4-38-16-52-34 26-4 46-2 70 6z"
          fill="#232838"
          stroke="#596178"
          strokeWidth="4"
        />
        <path d="M94 112l60 8 14 24-50-8z" fill={`url(#${paint})`} />
        {/* Engine and exhaust */}
        <path d="M222 168h92l22 34-34 52h-56l-32-40z" fill="#1a1e29" stroke="#8a92a8" strokeWidth="5" />
        <path d="M236 190h70M236 206h74M240 222h60" stroke="currentColor" strokeWidth="4" />
        <path d="M318 214c22 34 2 64-34 64H176" stroke="#8a92a8" strokeWidth="9" />
        <path d="M178 278H86" stroke="#c7ccd9" strokeWidth="18" />
        {/* Headlight and mudguard */}
        <path d="M382 116c26-10 46 2 46 22-20 14-38 10-50-4z" fill={`url(#${paint})`} />
        <path d="M376 196c36-30 92-28 122 14" stroke={`url(#${paint})`} strokeWidth="14" />
      </g>
    </svg>
  )
}
