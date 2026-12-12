/**
 * Agustina Flamenco case study: a dark, cinematic browser mock-up of agustinaflamenco.com —
 * a video-style opening with a red flamenco fan, the title and buttons, and a row of photo
 * cards. Fills its container like the other pieces in Art.tsx (use a sized, overflow-hidden parent).
 */
type ArtProps = { className?: string };

const fill = "absolute inset-0 h-full w-full";

// The fan: panels between two angles around a pivot, with a scalloped (lace) edge.
const PIVOT = { x: 470, y: 262 };
const R = 80;
const PANELS = 10;
const FROM = 200;
const TO = 340;
const rad = (d: number) => (d * Math.PI) / 180;
const pt = (deg: number, r = R) => {
  const x = PIVOT.x + r * Math.cos(rad(deg));
  const y = PIVOT.y + r * Math.sin(rad(deg));
  return `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;
};
const step = (TO - FROM) / PANELS;
const FAN = Array.from({ length: PANELS }, (_, i) => {
  const a = FROM + i * step;
  const b = a + step;
  return { d: `M${PIVOT.x} ${PIVOT.y}L${pt(a)}A${R} ${R} 0 0 1 ${pt(b)}Z`, fill: i % 2 ? "#8E1A20" : "#B8242B", lace: pt(a + step / 2, R + 3) };
});

export function AgustinaArt({ className = fill }: ArtProps) {
  return (
    <svg className={className} viewBox="0 0 716 420" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="agustina-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#120C0C" />
          <stop offset="0.6" stopColor="#0D0A0A" />
          <stop offset="1" stopColor="#2A0E10" />
        </linearGradient>
        <radialGradient id="agustina-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#B8242B" stopOpacity="0.38" />
          <stop offset="1" stopColor="#B8242B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="agustina-hero" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0E0909" />
          <stop offset="0.55" stopColor="#1C0E0F" />
          <stop offset="1" stopColor="#3A1013" />
        </linearGradient>
        <linearGradient id="agustina-c1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9E2027" />
          <stop offset="1" stopColor="#2A0D0F" />
        </linearGradient>
        <linearGradient id="agustina-c2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7A5A48" />
          <stop offset="1" stopColor="#241815" />
        </linearGradient>
        <linearGradient id="agustina-c3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3B2A2A" />
          <stop offset="1" stopColor="#140E0E" />
        </linearGradient>
        <clipPath id="agustina-hero-clip">
          <rect x="162" y="104" width="392" height="168" rx="8" />
        </clipPath>
      </defs>

      <rect width="716" height="420" fill="url(#agustina-bg)" />
      <circle cx="560" cy="300" r="240" fill="url(#agustina-glow)" />

      {/* browser window */}
      <rect x="150" y="62" width="416" height="300" rx="12" fill="#120D0D" stroke="#33262A" />
      <path d="M150 74a12 12 0 0 1 12-12h392a12 12 0 0 1 12 12v22H150z" fill="#1C1415" />
      <circle cx="172" cy="79" r="4" fill="#4A3A3C" />
      <circle cx="186" cy="79" r="4" fill="#4A3A3C" />
      <circle cx="200" cy="79" r="4" fill="#4A3A3C" />
      <rect x="292" y="72" width="132" height="14" rx="7" fill="#2A1F21" />

      {/* video-style opening with the fan */}
      <g clipPath="url(#agustina-hero-clip)">
        <rect x="162" y="104" width="392" height="168" fill="url(#agustina-hero)" />
        <path d="M162 262c40-10 70 6 110-4s72-8 112 2 66 4 170-6v18H162z" fill="#5E1216" opacity="0.55" />
        {FAN.map(({ d, fill: f }) => (
          <path key={d} d={d} fill={f} />
        ))}
        {FAN.map(({ lace }) => {
          const [x, y] = lace.split(" ");
          return <circle key={lace} cx={x} cy={y} r="4.2" fill="#D9474E" />;
        })}
        <circle cx={PIVOT.x} cy={PIVOT.y} r="5" fill="#EFE6D8" />
      </g>
      <rect x="182" y="132" width="132" height="22" rx="4" fill="#EFE6D8" />
      <rect x="196" y="162" width="86" height="12" rx="6" fill="#C9363D" />
      <rect x="182" y="186" width="150" height="6" rx="3" fill="#8F7F79" />
      <rect x="182" y="198" width="118" height="6" rx="3" fill="#8F7F79" />
      <rect x="182" y="218" width="92" height="24" rx="12" fill="#B8242B" />
      <rect x="282" y="218" width="76" height="24" rx="12" fill="none" stroke="#EFE6D8" strokeOpacity="0.5" />
      <circle cx="534" cy="252" r="10" fill="#0D0A0A" fillOpacity="0.55" stroke="#EFE6D8" strokeOpacity="0.35" />
      <rect x="530.5" y="247.5" width="2.5" height="9" rx="1" fill="#EFE6D8" />
      <rect x="535.5" y="247.5" width="2.5" height="9" rx="1" fill="#EFE6D8" />

      {/* photo cards */}
      <rect x="162" y="284" width="122" height="56" rx="6" fill="url(#agustina-c1)" />
      <rect x="297" y="284" width="122" height="56" rx="6" fill="url(#agustina-c2)" />
      <rect x="432" y="284" width="122" height="56" rx="6" fill="url(#agustina-c3)" />
      <rect x="162" y="347" width="64" height="5" rx="2.5" fill="#5F5254" />
      <rect x="297" y="347" width="54" height="5" rx="2.5" fill="#5F5254" />
      <rect x="432" y="347" width="70" height="5" rx="2.5" fill="#5F5254" />
    </svg>
  );
}
