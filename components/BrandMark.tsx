/** A voice waveform in which one bar is a dot: the pause that the product listens for. */
export default function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" className="brand-tile" />
      <g className="brand-bars">
        <rect x="6.5" y="12" width="3.4" height="8" rx="1.7" />
        <rect x="11.7" y="7" width="3.4" height="18" rx="1.7" />
        <circle cx="18.6" cy="16" r="1.9" />
        <rect x="22.1" y="10" width="3.4" height="12" rx="1.7" />
      </g>
    </svg>
  );
}
