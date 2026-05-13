// Logo component - SVG inline matching the Vana brand
// Supports dark mode via the `light` prop (for dark backgrounds)
export default function VanaLogo({ className = '', showTagline = false, dark = false }) {
  return (
    <svg
      className={className}
      viewBox="0 0 280 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Vana Bookstore"
    >
      {/* Book pages / wings on the V */}
      <g>
        {/* Red line (outermost) */}
        <path d="M28 28 L44 8" stroke="#e53e3e" strokeWidth="3.5" strokeLinecap="round"/>
        {/* Orange line (middle) */}
        <path d="M32 30 L50 10" stroke="#ed8936" strokeWidth="3" strokeLinecap="round"/>
        {/* Amber line (innermost) */}
        <path d="M36 32 L54 13" stroke="#f6b53f" strokeWidth="2.5" strokeLinecap="round"/>
      </g>

      {/* V letter - dark charcoal */}
      <path
        d="M18 20 L34 60 L50 20"
        stroke={dark ? '#f1f5f9' : '#2d3748'}
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* "ana" text */}
      <text
        x="62"
        y="60"
        fontFamily="'Inter', 'Arial', sans-serif"
        fontWeight="800"
        fontSize="46"
        fill={dark ? '#f1f5f9' : '#2d3748'}
        letterSpacing="-1"
      >
        ana
      </text>

      {/* Tagline */}
      {showTagline && (
        <text
          x="18"
          y="76"
          fontFamily="'Inter', 'Arial', sans-serif"
          fontWeight="500"
          fontSize="10"
          fill={dark ? '#94a3b8' : '#718096'}
          letterSpacing="2"
        >
          SÁCH CHO MỌI NGƯỜI
        </text>
      )}
    </svg>
  );
}
